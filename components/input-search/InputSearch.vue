<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { VNode } from 'vue'
import Button, { type ButtonProps } from 'components/button'
import { useSlotsExist } from 'components/utils'

export interface Props {
  width?: string | number // 搜索框宽度，单位 px
  icon?: boolean // 搜索图标
  search?: string // 搜索按钮，默认时为搜索图标
  searchProps?: ButtonProps // 设置搜索按钮的属性，参考 Button Props
  size?: 'small' | 'middle' | 'large' // 搜索框大小
  allowClear?: boolean // 可以点击清除图标删除搜索框内容
  addonBefore?: string // 设置前置标签
  prefix?: string // 前缀图标
  suffix?: string // 后缀图标
  loading?: boolean // 是否搜索中
  disabled?: boolean // 是否禁用
  placeholder?: string // 搜索框输入的占位符
  maxlength?: number // 文本最大长度
  showCount?: boolean // 是否展示字数
  value?: string // (v-model) 搜索框内容
  defaultValue?: string // 非受控初始值，未绑 v-model:value 时生效
  valueModifiers?: object // 用于访问组件的 v-model 上添加的修饰符
}
export interface InputSearchSlots {
  addonBefore?: () => VNode[]
  prefix?: () => VNode[]
  suffix?: () => VNode[]
  search?: () => VNode[]
  icon?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  icon: true,
  search: undefined,
  searchProps: () => ({}),
  size: 'middle',
  addonBefore: undefined,
  prefix: undefined,
  suffix: undefined,
  allowClear: false,
  loading: false,
  disabled: false,
  placeholder: undefined,
  maxlength: undefined,
  showCount: false,
  value: undefined,
  defaultValue: undefined,
  valueModifiers: () => ({})
})
defineSlots<InputSearchSlots>()
const inputRef = ref<HTMLElement | null>(null) // input 元素引用
const isComposing = ref<boolean>(false) // 是否正在使用文本合成系统输入中
// 渲染镜像：唯一用途是给模板 :value 提供值，必须无条件追随 DOM（落后一次就会被重渲染写回旧值）
const innerValue = ref<string | undefined>(props.defaultValue)
// 字数计数：合成期冻结，仅供展示，不参与写入判定、不上报
const countValue = ref<string | undefined>(props.defaultValue)
const emits = defineEmits(['update:value', 'compositionstart', 'compositionend', 'change', 'search', 'focus', 'blur'])
const slotsExist = useSlotsExist(['prefix', 'suffix', 'addonBefore'])
const inputSearchWidth = computed(() => {
  if (typeof props.width === 'number') {
    return `${props.width}px`
  }
  return props.width
})
const showClear = computed(() => {
  return !props.disabled && props.allowClear
})
const showCountNum = computed(() => {
  if (props.maxlength) {
    return `${countValue.value ? countValue.value.length : 0} / ${props.maxlength}`
  }
  return countValue.value ? countValue.value.length : 0
})
const showPrefix = computed(() => {
  return slotsExist.prefix || props.prefix
})
const showSuffix = computed(() => {
  return slotsExist.suffix || props.suffix
})
const showInputSuffix = computed(() => {
  return showClear.value || props.showCount || showSuffix.value
})
const showBefore = computed(() => {
  return slotsExist.addonBefore || props.addonBefore
})
const lazyInput = computed(() => {
  return 'lazy' in props.valueModifiers
})
watch(
  () => props.value,
  (to) => {
    if (to === undefined) {
      return // 非受控：保留 defaultValue 与用户输入，不回写
    }
    innerValue.value = to
    countValue.value = to
  },
  {
    immediate: true
  }
)
/** 文本合成系统即输入法编辑器开始新的输入合成时会触发 */
function onCompositionStart(e: CompositionEvent): void {
  isComposing.value = true
  emits('compositionstart', e)
}
/** 当文本段落的组成完成或取消时触发 (具有特殊字符的触发，需要一系列键和其他输入，如语音识别或移动中的字词建议) */
function onCompositionEnd(e: CompositionEvent): void {
  isComposing.value = false
  const target = e.target as HTMLInputElement | null
  // 选词后 DOM 已是最终文本：镜像与计数都要同步（只同步计数的话，镜像仍停在拼音上）
  if (target) {
    innerValue.value = target.value
    countValue.value = target.value
  }
  emits('compositionend', e)
  const changeEvent = new Event('change')
  e.target?.dispatchEvent(changeEvent)
}
function onInput(e: Event): void {
  const target = e.target as HTMLInputElement
  // 含合成期间的文本也要回写镜像，否则任一次重渲染都会把 DOM 值写回旧值
  innerValue.value = target.value
  if (isComposing.value) {
    return // 合成期间只回写镜像：字数冻结、不对外上报，待合成结束补发的 change 统一派发
  }
  countValue.value = target.value
  if (!lazyInput.value) {
    emits('update:value', target.value) // 保证在 change 回调时能获取到最新数据
    emits('change', e)
  }
}
function onChange(e: Event): void {
  const target = e.target as HTMLInputElement
  // 同 onInput：change 路径同样回写，避免镜像落后于 DOM
  innerValue.value = target.value
  countValue.value = target.value
  if (target.value !== props.value) {
    emits('update:value', target.value) // 保证在 change 回调时能获取到最新数据
    emits('change', e)
  }
}
function onClear(): void {
  innerValue.value = ''
  countValue.value = ''
  emits('update:value', '')
  inputRef.value?.focus()
}
function onInputSearch(e: KeyboardEvent): void {
  if (isComposing.value || props.loading) {
    return
  }
  onSearch(e)
  if (lazyInput.value) {
    const changeEvent = new Event('change')
    e.target?.dispatchEvent(changeEvent)
  }
}
function onSearch(e: MouseEvent | KeyboardEvent): void {
  emits('search', innerValue.value, e)
}
/**
 * 原生 focus / blur 从内部 input 转发：两者都不冒泡，挂在根节点上的监听收不到；同步带上 relatedTarget 供宿主判断焦点去向
 * 注意口径：事件只对应内部 input，视觉聚焦态由容器的 :focus-within 驱动，搜索按钮获得焦点时不会上报
 */
function onFocus(e: FocusEvent): void {
  emits('focus', e)
}
function onBlur(e: FocusEvent): void {
  emits('blur', e)
}
/** 程序化控制焦点：走原生 input 的 focus / blur，聚焦态由 CSS :focus-within 驱动，无需另行同步 */
function focus(): void {
  inputRef.value?.focus()
}
function blur(): void {
  inputRef.value?.blur()
}
defineExpose({ focus, blur })
</script>
<template>
  <div
    class="va-input-search-wrap"
    :class="`va-input-search-${size}`"
    :style="`
      --input-search-width: ${inputSearchWidth};
    `"
  >
    <span v-if="showBefore" class="va-input-search-addon-before" :class="`va-input-search-addon-before-${size}`">
      <slot name="addonBefore">{{ addonBefore }}</slot>
    </span>
    <div
      class="va-input-search-container"
      :class="[
        `va-input-search-${size}`,
        {
          'va-input-search-before': showBefore,
          'va-input-search-disabled': disabled
        }
      ]"
    >
      <span v-if="showPrefix" class="va-input-search-prefix">
        <slot name="prefix">{{ prefix }}</slot>
      </span>
      <input
        ref="inputRef"
        class="va-input-search"
        type="text"
        :value="innerValue"
        :placeholder="placeholder"
        :maxlength="maxlength"
        :disabled="disabled"
        @compositionstart="onCompositionStart"
        @compositionend="onCompositionEnd"
        @input="onInput"
        @change="onChange"
        @focus="onFocus"
        @blur="onBlur"
        @keydown.enter.prevent="onInputSearch"
      />
      <span v-if="showInputSuffix" class="va-input-search-suffix">
        <span
          v-if="showClear"
          class="va-input-search-clear"
          :class="{ 'va-input-search-clear-hidden': !innerValue }"
          @click="onClear"
        >
          <svg
            class="va-input-search-clear-svg"
            focusable="false"
            data-icon="close-circle"
            width="1em"
            height="1em"
            fill="currentColor"
            aria-hidden="true"
            viewBox="64 64 896 896"
          >
            <path
              d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm165.4 618.2l-66-.3L512 563.4l-99.3 118.4-66.1.3c-4.4 0-8-3.5-8-8 0-1.9.7-3.7 1.9-5.2l130.1-155L340.5 359a8.32 8.32 0 01-1.9-5.2c0-4.4 3.6-8 8-8l66.1.3L512 464.6l99.3-118.4 66-.3c4.4 0 8 3.5 8 8 0 1.9-.7 3.7-1.9 5.2L553.5 514l130 155c1.2 1.5 1.9 3.3 1.9 5.2 0 4.4-3.6 8-8 8z"
            ></path>
          </svg>
        </span>
        <span v-if="showCount" class="va-input-search-count">{{ showCountNum }}</span>
        <span v-if="showSuffix" class="va-input-search-suffix-item">
          <slot name="suffix">{{ suffix }}</slot>
        </span>
      </span>
    </div>
    <span class="va-input-search-button" @click="onSearch" @keydown.enter.prevent="onSearch">
      <slot name="search">
        <Button
          class="va-input-search-search-btn"
          :size="size"
          :disabled="disabled"
          :loading="loading"
          v-bind="searchProps"
        >
          <template v-if="icon" #icon>
            <slot name="icon">
              <svg
                focusable="false"
                data-icon="search"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0011.6 0l43.6-43.5a8.2 8.2 0 000-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"
                ></path>
              </svg>
            </slot>
          </template>
          {{ search }}
        </Button>
      </slot>
    </span>
  </div>
</template>
<style lang="less">
.va-input-search-wrap {
  --input-search-radius: 6px;
  width: var(--input-search-width);
  position: relative;
  display: inline-flex;
  align-items: center;
  &.va-input-search-small {
    --input-search-radius: 4px;
  }
  &.va-input-search-large {
    --input-search-radius: 8px;
  }
  .va-input-search-addon-before {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    position: relative;
    padding: 0 11px;
    color: var(--va-text-color-1);
    font-weight: normal;
    font-size: 14px;
    line-height: 1.5714285714285714;
    text-align: center;
    background-color: var(--va-fill-color-1);
    border: 1px solid var(--va-border-color);
    border-radius: var(--input-search-radius);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    border-right: 0;
    transition: all 0.3s;
    svg {
      fill: currentColor;
    }
  }
  .va-input-search-addon-before-small {
    height: 24px;
  }
  .va-input-search-addon-before-middle {
    height: 32px;
  }
  .va-input-search-addon-before-large {
    height: 40px;
  }
  .va-input-search-container {
    font-size: 14px;
    color: var(--va-text-color-1);
    line-height: 1.5714285714285714;
    position: relative;
    display: inline-flex;
    width: 100%;
    min-width: 0;
    z-index: 0;
    background-color: var(--va-bg-container-color);
    background-clip: padding-box;
    border: 1px solid var(--va-border-color);
    transition: all 0.2s;
    &:hover {
      border-color: var(--va-cp-input-search-primary-color-hover, var(--va-primary-color-hover));
    }
    &:focus-within {
      border-color: var(--va-cp-input-search-primary-color-hover, var(--va-primary-color-hover));
      z-index: 1;
      border-right-color: transparent;
      box-shadow: var(--va-cp-input-search-focus-shadow, var(--va-focus-shadow));
      outline: 0;
    }
    .va-input-search-prefix {
      margin-right: 4px;
      display: flex;
      flex: none;
      align-items: center;
      svg {
        fill: currentColor;
      }
    }
    .va-input-search {
      margin: 0;
      padding: 0;
      font-size: 14px;
      color: inherit;
      line-height: 1.5714285714285714;
      position: relative;
      display: inline-block;
      width: 100%;
      min-width: 0;
      background-color: var(--va-bg-container-color);
      border: none;
      outline: none;
      text-overflow: ellipsis;
      transition: all 0.2s;
    }
    input::-webkit-input-placeholder {
      color: var(--va-text-color-disabled);
    }
    input:-moz-placeholder {
      color: var(--va-text-color-disabled);
    }
    input::-moz-placeholder {
      color: var(--va-text-color-disabled);
    }
    input:-ms-input-placeholder {
      color: var(--va-text-color-disabled);
    }
    .va-input-search-suffix {
      margin-left: 4px;
      display: flex;
      flex: none;
      gap: 8px;
      align-items: center;
      .va-input-search-clear {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        .va-input-search-clear-svg {
          display: inline-block;
          font-size: 12px;
          color: var(--va-text-color-disabled);
          transition: color 0.3s;
          &:hover {
            color: var(--va-text-color-3);
          }
        }
      }
      .va-input-search-clear-hidden {
        visibility: hidden;
      }
      .va-input-search-count {
        color: var(--va-text-color-3);
      }
      .va-input-search-suffix-item {
        display: flex;
        flex: none;
        align-items: center;
        svg {
          fill: currentColor;
        }
      }
    }
  }
  .va-input-search-small {
    height: 24px;
    padding: 0 7px;
    border-radius: var(--input-search-radius);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  .va-input-search-middle {
    height: 32px;
    padding: 4px 11px;
    border-radius: var(--input-search-radius);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  .va-input-search-large {
    height: 40px;
    padding: 7px 11px;
    font-size: 16px;
    line-height: 1.5;
    border-radius: var(--input-search-radius);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    .va-input-search {
      font-size: 16px;
      line-height: 1.5;
    }
  }
  .va-input-search-before {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }
  .va-input-search-disabled {
    color: var(--va-text-color-disabled);
    background-color: var(--va-fill-color-1);
    cursor: not-allowed;
    &:hover {
      border-color: var(--va-border-color);
    }
    &:focus-within {
      border-color: var(--va-border-color);
      box-shadow: none;
    }
    .va-input-search {
      color: var(--va-text-color-disabled);
      background-color: transparent;
      cursor: not-allowed;
    }
  }
  &:hover,
  &:focus-within {
    .va-input-search-button .va-btn-wrap {
      &:not(.va-btn-primary):not(.va-btn-danger):not(.va-btn-link):not(.va-btn-disabled) {
        border-left-color: var(--va-cp-input-search-primary-color-hover, var(--va-primary-color-hover));
      }
    }
  }
  .va-input-search-button {
    position: relative;
    margin-left: -1px;
    border-left: 0;
    color: var(--va-text-color-1);
    font-weight: normal;
    font-size: 14px;
    text-align: center;
    background-color: var(--va-fill-color-1);
    border-top-left-radius: 0;
    border-top-right-radius: var(--input-search-radius);
    border-bottom-right-radius: var(--input-search-radius);
    border-bottom-left-radius: 0;
    transition: all 0.3s;
    line-height: 1;
    .va-btn-wrap {
      padding-top: 0;
      padding-bottom: 0;
      border-top-left-radius: 0;
      border-top-right-radius: var(--input-search-radius);
      border-bottom-right-radius: var(--input-search-radius);
      border-bottom-left-radius: 0;
      transition: all 0.2s;
      &:not(.va-btn-primary):not(.va-btn-danger):not(.va-btn-link):not(.va-btn-disabled) {
        color: var(--va-text-color-3);
      }
      &::before {
        content: '';
        position: absolute;
        top: -1px;
        bottom: -1px;
        left: -1px;
        width: 0;
        border-left: 1px solid;
        border-left-color: inherit;
        pointer-events: none;
      }
    }
  }
  .va-input-search-button > * {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-top-right-radius: var(--input-search-radius);
    border-bottom-right-radius: var(--input-search-radius);
  }
}
</style>
