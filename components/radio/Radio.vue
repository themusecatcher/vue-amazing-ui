<script setup lang="ts">
import { computed, ref, watch, watchEffect } from 'vue'
import type { VNode } from 'vue'
import { injectFromChain, useSlotsExist, useWave } from 'components/utils'
import { radioGroupContextKey } from './context'
import type { RadioButtonStyle, RadioChangeEvent, RadioSize, RadioValue } from './context'

export interface Props {
  checked?: boolean // (v-model) 当前是否选中
  value?: RadioValue // 本项的值；脱离组时随 change 事件回传，置于 RadioGroup 内时作为本项的身份标识，与组内当前值比较得出选中态
  button?: boolean // 是否启用按钮样式；置于 RadioGroup 内时该形态由组的 button 决定
  buttonStyle?: RadioButtonStyle // 按钮样式风格；置于 RadioGroup 内时以组的配置为准
  size?: RadioSize // 尺寸，仅当按钮形态时生效；置于 RadioGroup 内时以组的配置为准，组未指定时回落自身尺寸
  disabled?: boolean // 是否禁用
  autofocus?: boolean // 是否自动聚焦原生 input
  name?: string // 原生 input 的表单字段名；置于 RadioGroup 内时以组的配置为准
  id?: string // 原生 input 的 id
}
export interface RadioSlots {
  default?: () => VNode[] // 选项名
}

const props = withDefaults(defineProps<Props>(), {
  checked: false,
  value: undefined,
  button: false,
  buttonStyle: 'outline',
  size: 'middle',
  disabled: false,
  autofocus: false,
  name: undefined,
  id: undefined
})
defineSlots<RadioSlots>()
const radioChecked = ref<boolean>(false)
const { wave, startWave, endWave } = useWave()
const emits = defineEmits(['update:checked', 'change'])
const slotsExist = useSlotsExist(['default'])
// 所在单选组：置入组内时选中态、禁用态与按钮形态改由组统一下发，脱离组时不读取
const groupContext = injectFromChain(radioGroupContextKey)
const singleInput = ref<HTMLInputElement>()
// 程序化聚焦不匹配 :focus-visible（调用时最近的交互通常是鼠标），另置标志驱动焦点环，使 focus() 调用有可见反馈
const exposedSingleFocused = ref<boolean>(false)
// 组内是否选中：以自身 value 与组内当前值比较；未提供 value 时无从比较
const groupChecked = computed(() => {
  if (!groupContext || props.value === undefined) {
    return false
  }
  return groupContext.value.value === props.value
})
// 选中态：组内由组决定，组外读自身 checked
// 组内外合并后的选中态：组内取组的选中集合，组外取自身的内部选中态。
// 与「受控 / 非受控」无关 —— 那是 v-model:checked 的职责，这里只回答「视觉上是否选中」
const groupAwareChecked = computed(() => (groupContext ? groupChecked.value : radioChecked.value))
// 禁用态：组内叠加组的禁用，组外读自身 disabled
const mergedDisabled = computed(() => (groupContext ? groupContext.disabled.value || props.disabled : props.disabled))
// 按钮形态：显式声明 button，或所在组为按钮形态时，按按钮渲染
const mergedButton = computed(() => {
  if (props.button) {
    return true
  }
  return groupContext ? groupContext.button.value : false
})
// 按钮风格与尺寸：组内以组的配置为准，保证同组外观统一
const mergedButtonStyle = computed(() => (groupContext ? groupContext.buttonStyle.value : props.buttonStyle))
// 尺寸：组内以组的配置为准，组未指定时回落自身
const mergedSize = computed(() => (groupContext ? (groupContext.size.value ?? props.size) : props.size))
// 表单字段名：组内以组的配置为准
const mergedName = computed(() => (groupContext ? groupContext.name.value : props.name))
watchEffect(() => {
  radioChecked.value = props.checked
})
// 选中扩散环由选中态驱动：程序化改变选中值（受控回写 / 组内切换）同样播放，与点击来源无关
watch(groupAwareChecked, (checked) => {
  if (checked) {
    startWave()
  }
})
// 禁用时扩散环节点被移除，`animationend` 不会再回来复位，重新启用时环会凭空播一次，故禁用即复位
watch(mergedDisabled, (disabled) => {
  if (disabled) {
    endWave()
  }
})
/** 状态快照取本组件 props，原生事件与方法附在其上，与原生 input 的 change 同形态 */
function buildChangeEvent(nativeEvent: Event, checked: boolean, value?: RadioValue): RadioChangeEvent {
  return {
    target: {
      checked,
      value,
      name: mergedName.value,
      disabled: mergedDisabled.value
    },
    stopPropagation: () => nativeEvent.stopPropagation(),
    preventDefault: () => nativeEvent.preventDefault(),
    nativeEvent
  }
}
/**
 * 受控模式下浏览器已先行切换原生选中态，需按组件状态回写，避免二者不一致；
 * 选项模式下点击 label 时事件目标是 label，只有落到原生 input 才写回
 */
function syncInputChecked(event: Event, checked: boolean): void {
  const { target } = event
  if (target instanceof HTMLInputElement) {
    target.checked = checked
  }
}
/** 组外单选：已选中时不再重复上报 */
function onChecked(event: Event): void {
  if (!radioChecked.value) {
    radioChecked.value = true
    emits('update:checked', true)
    emits('change', true, buildChangeEvent(event, true, props.value))
  }
  syncInputChecked(event, true)
}
/**
 * 单项点击：组内选中态由组维护，本项只上报自身 value；组外走自身的受控切换。
 * 两个分支的原生 input 均以 `@click.stop` 拦掉「label → input」的转发点击，否则使用方绑在组件根上的
 * click 会收到两次（转发点击的选中逻辑已由本函数承载）
 */
function onSingleClick(event: Event): void {
  if (mergedDisabled.value) {
    return
  }
  if (groupContext) {
    const { value } = props
    if (value === undefined) {
      // 未提供 value 时组内无从比较，原生选中态仍需按组件状态回写，避免 DOM 与视觉状态不一致
      syncInputChecked(event, false)
      return
    }
    if (groupChecked.value) {
      syncInputChecked(event, true)
      return
    }
    groupContext.onChange(value, buildChangeEvent(event, true, value))
    syncInputChecked(event, true)
    return
  }
  onChecked(event)
}
/** 清除程序化聚焦标志：焦点真正离开原生 input 时（原生 blur）一并收尾，避免焦点环残留 */
function clearExposedFocus(): void {
  exposedSingleFocused.value = false
}
/**
 * 键盘聚焦：:focus-visible 无 JS 可读状态，在 focus 事件当下用 matches 判定后置位；
 * 鼠标点击与脚本调用 focus() 均不匹配该伪类，与 CSS 路径同口径（圆点形态另有一条 :focus-visible CSS 兜底）
 */
function onInputFocus(event: Event): void {
  const { target } = event
  if (target instanceof HTMLInputElement && target.matches(':focus-visible')) {
    exposedSingleFocused.value = true
  }
}
/**
 * 鼠标按下即撤销焦点环：浏览器对鼠标按下（含已聚焦元素被再次点击）不再给 :focus-visible，
 * 纯 CSS 方案下焦点环随之消失，class 方案需对齐该行为，避免 Tab 聚焦后点鼠标残留焦点环
 */
function onMouseDown(): void {
  clearExposedFocus()
}
/** 聚焦原生 input */
function focus(): void {
  singleInput.value?.focus()
  exposedSingleFocused.value = true
}
/** 失焦原生 input */
function blur(): void {
  clearExposedFocus()
  singleInput.value?.blur()
}
defineExpose({ focus, blur })
</script>
<template>
  <label
    v-if="!mergedButton"
    class="va-radio-container"
    :class="{ 'va-radio-disabled': mergedDisabled, 'va-radio-focused': exposedSingleFocused }"
    @click="onSingleClick($event)"
    @mousedown="onMouseDown"
    v-bind="$attrs"
  >
    <input
      ref="singleInput"
      class="va-radio-input"
      type="radio"
      :id="id"
      :value="value"
      :name="mergedName"
      :checked="groupAwareChecked"
      :disabled="mergedDisabled"
      :autofocus="autofocus"
      @click.stop
      @change="onSingleClick($event)"
      @focus="onInputFocus"
      @blur="clearExposedFocus"
    />
    <span class="va-radio-handle" :class="{ 'va-radio-checked': groupAwareChecked }">
      <span
        v-if="!mergedDisabled"
        class="va-radio-wave"
        :class="{ 'va-radio-wave-active': wave && groupAwareChecked }"
        @animationend="endWave"
      ></span>
    </span>
    <span v-if="slotsExist.default" class="va-radio-label">
      <slot></slot>
    </span>
  </label>
  <label
    v-else
    class="va-radio-button-wrap"
    :class="{
      'va-radio-button-single': !groupContext,
      'va-radio-button-checked': groupAwareChecked,
      'va-radio-button-disabled': mergedDisabled,
      'va-radio-button-solid': mergedButtonStyle === 'solid',
      'va-radio-button-small': mergedSize === 'small',
      'va-radio-button-large': mergedSize === 'large',
      'va-radio-focused': exposedSingleFocused
    }"
    @click="onSingleClick($event)"
    @mousedown="onMouseDown"
    v-bind="$attrs"
  >
    <input
      ref="singleInput"
      class="va-radio-input"
      type="radio"
      :id="id"
      :value="value"
      :name="mergedName"
      :checked="groupAwareChecked"
      :disabled="mergedDisabled"
      :autofocus="autofocus"
      @click.stop
      @change="onSingleClick($event)"
      @focus="onInputFocus"
      @blur="clearExposedFocus"
    />
    <span class="va-radio-label">
      <slot></slot>
    </span>
    <span
      v-if="!mergedDisabled"
      class="va-radio-wave"
      :class="{ 'va-radio-wave-active': wave && groupAwareChecked }"
      @animationend="endWave"
    ></span>
  </label>
</template>
<style lang="less">
.va-radio-input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  white-space: nowrap;
  clip-path: inset(50%);
  pointer-events: none;
}
.va-radio-container {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  cursor: pointer;
  color: var(--va-text-color-1);
  font-size: 14px;
  line-height: 1.5714285714285714;
  &::after {
    display: inline-block;
    width: 0;
    overflow: hidden;
    content: '\a0';
  }
  .va-radio-input:focus-visible + .va-radio-handle,
  &.va-radio-focused .va-radio-handle {
    box-shadow: var(--va-cp-radio-focus-shadow, var(--va-focus-shadow));
  }
  &:not(.va-radio-disabled):hover {
    .va-radio-handle {
      border-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
    }
  }
  .va-radio-handle {
    /*
      如果所有项目的 flex-shrink 属性都为 1，当空间不足时，都将等比例缩小
      如果一个项目的 flex-shrink 属性为 0，其他项目都为 1，则空间不足时，前者不缩小。
    */
    flex-shrink: 0; // 默认 1，即空间不足时项目将缩小
    align-self: center;
    position: relative;
    width: 16px;
    height: 16px;
    background: transparent;
    border: 1px solid var(--va-border-color);
    border-radius: 50%;
    transition: all 0.3s;
    &::after {
      box-sizing: border-box;
      position: absolute;
      top: 50%;
      left: 50%;
      display: block;
      width: 16px;
      height: 16px;
      margin-top: -8px;
      margin-left: -8px;
      background-color: var(--va-text-color-solid);
      border-top: 0;
      border-left: 0;
      border-radius: 16px;
      transform: scale(0);
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86);
      content: '';
    }
    .va-radio-wave {
      box-sizing: border-box;
      animation-duration: 0.3s;
      animation-timing-function: cubic-bezier(0.645, 0.045, 0.355, 1);
    }
    .va-radio-wave-active {
      visibility: hidden;
      border: 1px solid var(--va-cp-radio-primary-color, var(--va-primary-color));
      animation-name: va-radio-effect;
      animation-fill-mode: both;
      @keyframes va-radio-effect {
        from {
          transform: scale(1);
          opacity: 0.5;
        }
        to {
          transform: scale(1.6);
          opacity: 0;
        }
      }
    }
  }
  &:hover .va-radio-handle .va-radio-wave-active {
    visibility: visible;
  }
  .va-radio-checked {
    border-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
    background-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
    &::after {
      transform: scale(0.375);
      opacity: 1;
      transition: all 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86);
    }
  }
  .va-radio-label {
    word-break: break-word;
    padding: 0 8px;
  }
}
.va-radio-disabled {
  color: var(--va-text-color-disabled);
  cursor: not-allowed;
  .va-radio-handle {
    background-color: var(--va-fill-color-1);
    border-color: var(--va-border-color);
    cursor: not-allowed;
    &::after {
      transform: scale(0.5);
      background-color: var(--va-text-color-disabled);
    }
  }
}
.va-radio-button-wrap {
  position: relative;
  display: inline-block;
  height: 32px;
  padding-inline: 15px;
  line-height: 30px;
  background: var(--va-bg-container-color);
  border: 1px solid var(--va-border-color);
  border-top-width: 1px;
  border-left-width: 0;
  border-right-width: 1px;
  cursor: pointer;
  outline: none;
  transition:
    all 0.2s,
    box-shadow 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  &.va-radio-focused {
    z-index: 1;
    border-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
    box-shadow: var(--va-cp-radio-focus-shadow, var(--va-focus-shadow));
  }
  &:first-child {
    border-left-width: 1px;
    border-start-start-radius: 6px;
    border-end-start-radius: 6px;
  }
  &:not(:first-child) {
    margin-inline-start: calc(-1 * var(--radio-group-button-overlap, 0px));
  }
  &:not(:first-child):not(.va-radio-button-single)::before {
    position: absolute;
    top: -1px;
    left: -1px;
    display: block;
    width: 1px;
    height: 100%;
    padding-block: 1px;
    box-sizing: content-box;
    background-color: var(--va-border-color);
    transition: background-color 0.3s;
    content: '';
  }
  /* 非首项的左边框以分隔线呈现，聚焦时同步着色，避免焦点边框缺一边 */
  &.va-radio-focused:not(:first-child):not(.va-radio-button-single)::before {
    background-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  }
  &:last-child {
    border-start-end-radius: 6px;
    border-end-end-radius: 6px;
  }
  &:not(.va-radio-button-disabled):hover {
    color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  }
}
.va-radio-button-single {
  border-left-width: 1px;
  border-radius: 6px;
}
.va-radio-button-wrap.va-radio-button-checked:not(.va-radio-button-disabled) {
  z-index: 1;
  color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  background-color: var(--va-bg-container-color);
  border-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  &::before {
    background-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  }
}
.va-radio-button-wrap.va-radio-button-checked:not(.va-radio-button-disabled):hover {
  color: var(--va-cp-radio-primary-color-hover, var(--va-primary-color-hover));
  border-color: var(--va-cp-radio-primary-color-hover, var(--va-primary-color-hover));
  &::before {
    background-color: var(--va-cp-radio-primary-color-hover, var(--va-primary-color-hover));
  }
}
.va-radio-button-wrap.va-radio-button-checked:not(.va-radio-button-disabled):active {
  color: var(--va-cp-radio-primary-color-active, var(--va-primary-color-active));
  border-color: var(--va-cp-radio-primary-color-active, var(--va-primary-color-active));
  &::before {
    background-color: var(--va-cp-radio-primary-color-active, var(--va-primary-color-active));
  }
}
.va-radio-button-disabled {
  color: var(--va-text-color-disabled);
  background-color: var(--va-fill-color-1);
  border-color: var(--va-border-color);
  cursor: not-allowed;
}
.va-radio-button-disabled.va-radio-button-checked {
  background-color: var(--va-fill-color-2);
}
.va-radio-button-solid.va-radio-button-checked:not(.va-radio-button-disabled) {
  color: var(--va-text-color-solid);
  background-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  border-color: var(--va-cp-radio-primary-color, var(--va-primary-color));
  &:hover {
    color: var(--va-text-color-solid);
    background-color: var(--va-cp-radio-primary-color-hover, var(--va-primary-color-hover));
    border-color: var(--va-cp-radio-primary-color-hover, var(--va-primary-color-hover));
  }
  &:active {
    color: var(--va-text-color-solid);
    background-color: var(--va-cp-radio-primary-color-active, var(--va-primary-color-active));
    border-color: var(--va-cp-radio-primary-color-active, var(--va-primary-color-active));
  }
}
.va-radio-button-small {
  &.va-radio-button-wrap {
    height: 24px;
    padding-inline: 7px;
    line-height: 22px;
    &:first-child {
      border-start-start-radius: 4px;
      border-end-start-radius: 4px;
    }
    &:last-child {
      border-start-end-radius: 4px;
      border-end-end-radius: 4px;
    }
  }
  &.va-radio-button-single {
    border-radius: 4px;
  }
}
.va-radio-button-large {
  &.va-radio-button-wrap {
    height: 40px;
    font-size: 16px;
    line-height: 38px;
    &:first-child {
      border-start-start-radius: 8px;
      border-end-start-radius: 8px;
    }
    &:last-child {
      border-start-end-radius: 8px;
      border-end-end-radius: 8px;
    }
  }
  &.va-radio-button-single {
    border-radius: 8px;
  }
}
.va-radio-wave {
  position: absolute;
  pointer-events: none;
  top: -1px;
  right: -1px;
  bottom: -1px;
  left: -1px;
  animation-iteration-count: 1;
  animation-duration: 0.4s, 2s;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1), cubic-bezier(0.08, 0.82, 0.17, 1);
  animation-fill-mode: forwards;
  border-radius: inherit;
}
.va-radio-wave-active {
  z-index: 1;
  animation-name: va-radio-wave-spread, va-radio-wave-opacity;
  @keyframes va-radio-wave-spread {
    from {
      box-shadow: 0 0 0 0 var(--va-cp-radio-primary-color, var(--va-primary-color));
    }
    to {
      box-shadow: 0 0 0 6px var(--va-cp-radio-primary-color, var(--va-primary-color));
    }
  }
  @keyframes va-radio-wave-opacity {
    from {
      opacity: 0.2;
    }
    to {
      opacity: 0;
    }
  }
}
</style>
