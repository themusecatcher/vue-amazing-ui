<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { VNode } from 'vue'
import { useSlotsExist } from 'components/utils'

export interface Props {
  width?: string | number // 输入框宽度，单位 px
  size?: 'small' | 'middle' | 'large' // 输入框大小
  addonBefore?: string // 设置前置标签
  addonAfter?: string // 设置后置标签
  prefix?: string // 前缀图标
  suffix?: string // 后缀图标
  allowClear?: boolean // 可以点击清除图标删除内容
  password?: boolean // 是否启用密码框
  disabled?: boolean // 是否禁用
  placeholder?: string // 文本输入的占位符
  maxlength?: number // 最大长度
  showCount?: boolean // 是否展示字数
  value?: string // (v-model) 输入框内容
  defaultValue?: string // 非受控初始值，未绑 v-model:value 时生效
  valueModifiers?: object // 用于访问组件的 v-model 上添加的修饰符
}
export interface InputSlots {
  addonBefore?: () => VNode[]
  prefix?: () => VNode[]
  suffix?: () => VNode[]
  addonAfter?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  size: 'middle',
  addonBefore: undefined,
  addonAfter: undefined,
  prefix: undefined,
  suffix: undefined,
  allowClear: false,
  password: false,
  disabled: false,
  placeholder: undefined,
  maxlength: undefined,
  showCount: false,
  value: undefined,
  defaultValue: undefined,
  valueModifiers: () => ({})
})
defineSlots<InputSlots>()
const inputRef = ref<HTMLElement | null>(null) // input 元素引用
const inputWrapHover = ref<boolean>(false) // 鼠标是否悬浮
const inputFocus = ref<boolean>(false) // input 元素是否聚焦
const isComposing = ref<boolean>(false) // 是否正在使用文本合成系统输入中
// 渲染镜像：唯一用途是给模板 :value 提供值，必须无条件追随 DOM（落后一次就会被重渲染写回旧值）
const innerValue = ref<string | undefined>(props.defaultValue)
// 字数计数：合成期冻结，仅供展示，不参与写入判定、不上报
const countValue = ref<string | undefined>(props.defaultValue)
const showPassword = ref<boolean>(false) // 是否显示密码
const emits = defineEmits(['update:value', 'compositionstart', 'compositionend', 'change', 'enter', 'focus', 'blur'])
const slotsExist = useSlotsExist(['prefix', 'suffix', 'addonBefore', 'addonAfter'])
const inputWidth = computed(() => {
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
  return showClear.value || props.password || props.showCount || showSuffix.value
})
const showBefore = computed(() => {
  return slotsExist.addonBefore || props.addonBefore
})
const showAfter = computed(() => {
  return slotsExist.addonAfter || props.addonAfter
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
function onMouseEnter(): void {
  inputWrapHover.value = true
}
function onMouseLeave(): void {
  inputWrapHover.value = false
}
function onFocus(e: FocusEvent): void {
  inputFocus.value = true
  // 原生 focus 带上 relatedTarget：宿主可据此区分「从哪来」（如 Tab 正向 / 反向进入）
  emits('focus', e)
}
function onBlur(e: FocusEvent): void {
  inputFocus.value = false
  // 原生 blur 带上 relatedTarget：宿主可据此区分「失焦到哪」，如分页跳转框失焦到页码时不必再跳一次
  emits('blur', e)
}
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
  // 含合成期间的文本也要回写镜像，否则任一次重渲染（悬浮 / 聚焦态变化都会触发）都会把 DOM 值写回旧值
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
function onEnter(e: KeyboardEvent): void {
  if (isComposing.value) {
    return
  }
  emits('enter', e)
  if (lazyInput.value) {
    const changeEvent = new Event('change')
    e.target?.dispatchEvent(changeEvent)
  }
}
function onClear(): void {
  innerValue.value = ''
  countValue.value = ''
  emits('update:value', '')
  inputRef.value?.focus()
}
function onPassword(): void {
  showPassword.value = !showPassword.value
}
/** 程序化控制焦点：走原生 input 的 focus / blur，聚焦态由原生 focus / blur 事件驱动，无需另行同步 */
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
    class="va-input-wrap"
    :style="`
      --input-width: ${inputWidth};
    `"
  >
    <span v-if="showBefore" class="va-input-addon" :class="{ 'va-input-addon-before': showBefore }">
      <slot name="addonBefore">{{ addonBefore }}</slot>
    </span>
    <div
      class="va-input-container"
      :class="[
        `va-input-${size}`,
        {
          'va-input-before': showBefore,
          'va-input-after': showAfter,
          'va-input-disabled': disabled
        }
      ]"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <div class="va-input-border"></div>
      <div
        class="va-input-border-state"
        :class="{ 'va-input-hover': inputWrapHover, 'va-input-focus': inputFocus }"
      ></div>
      <span v-if="showPrefix" class="va-input-prefix">
        <slot name="prefix">{{ prefix }}</slot>
      </span>
      <input
        ref="inputRef"
        class="va-input-item"
        :type="password && !showPassword ? 'password' : 'text'"
        :value="innerValue"
        :placeholder="placeholder"
        :maxlength="maxlength"
        :disabled="disabled"
        @focus="onFocus"
        @blur="onBlur"
        @compositionstart="onCompositionStart"
        @compositionend="onCompositionEnd"
        @input="onInput"
        @change="onChange"
        @keydown.enter.prevent="onEnter"
      />
      <span v-if="showInputSuffix" class="va-input-suffix">
        <span
          v-if="showClear"
          class="va-input-actions"
          :class="{ 'va-input-clear-hidden': !innerValue }"
          @click="onClear"
        >
          <svg
            class="va-input-clear-svg"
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
        <span v-if="password" class="va-input-actions" @click="onPassword">
          <svg
            v-show="showPassword"
            class="va-input-eye-svg"
            focusable="false"
            data-icon="eye"
            width="1em"
            height="1em"
            fill="currentColor"
            aria-hidden="true"
            viewBox="64 64 896 896"
          >
            <path
              d="M942.2 486.2C847.4 286.5 704.1 186 512 186c-192.2 0-335.4 100.5-430.2 300.3a60.3 60.3 0 000 51.5C176.6 737.5 319.9 838 512 838c192.2 0 335.4-100.5 430.2-300.3 7.7-16.2 7.7-35 0-51.5zM512 766c-161.3 0-279.4-81.8-362.7-254C232.6 339.8 350.7 258 512 258c161.3 0 279.4 81.8 362.7 254C791.5 684.2 673.4 766 512 766zm-4-430c-97.2 0-176 78.8-176 176s78.8 176 176 176 176-78.8 176-176-78.8-176-176-176zm0 288c-61.9 0-112-50.1-112-112s50.1-112 112-112 112 50.1 112 112-50.1 112-112 112z"
            ></path>
          </svg>
          <svg
            v-show="!showPassword"
            class="va-input-eye-svg"
            focusable="false"
            data-icon="eye-invisible"
            width="1em"
            height="1em"
            fill="currentColor"
            aria-hidden="true"
            viewBox="64 64 896 896"
          >
            <path
              d="M942.2 486.2Q889.47 375.11 816.7 305l-50.88 50.88C807.31 395.53 843.45 447.4 874.7 512 791.5 684.2 673.4 766 512 766q-72.67 0-133.87-22.38L323 798.75Q408 838 512 838q288.3 0 430.2-300.3a60.29 60.29 0 000-51.5zm-63.57-320.64L836 122.88a8 8 0 00-11.32 0L715.31 232.2Q624.86 186 512 186q-288.3 0-430.2 300.3a60.3 60.3 0 000 51.5q56.69 119.4 136.5 191.41L112.48 835a8 8 0 000 11.31L155.17 889a8 8 0 0011.31 0l712.15-712.12a8 8 0 000-11.32zM149.3 512C232.6 339.8 350.7 258 512 258c54.54 0 104.13 9.36 149.12 28.39l-70.3 70.3a176 176 0 00-238.13 238.13l-83.42 83.42C223.1 637.49 183.3 582.28 149.3 512zm246.7 0a112.11 112.11 0 01146.2-106.69L401.31 546.2A112 112 0 01396 512z"
            ></path>
            <path
              d="M508 624c-3.46 0-6.87-.16-10.25-.47l-52.82 52.82a176.09 176.09 0 00227.42-227.42l-52.82 52.82c.31 3.38.47 6.79.47 10.25a111.94 111.94 0 01-112 112z"
            ></path>
          </svg>
        </span>
        <span v-if="showCount" class="va-input-count">{{ showCountNum }}</span>
        <span v-if="showSuffix" class="va-input-suffix-item">
          <slot name="suffix">{{ suffix }}</slot>
        </span>
      </span>
    </div>
    <span v-if="showAfter" class="va-input-addon" :class="{ 'va-input-addon-after': showAfter }">
      <slot name="addonAfter">{{ addonAfter }}</slot>
    </span>
  </div>
</template>
<style lang="less">
.va-input-wrap {
  width: var(--input-width);
  text-align: start;
  position: relative;
  display: inline-table;
  border-collapse: separate;
  border-spacing: 0;
  .va-input-addon {
    position: relative;
    padding: 0 11px;
    color: var(--va-input-text-color, var(--va-text-color-1));
    font-weight: normal;
    font-size: 14px;
    text-align: center;
    background-color: var(--va-fill-color-1);
    border: 1px solid var(--va-border-color);
    border-radius: 6px;
    line-height: 1;
    display: table-cell;
    width: 1px;
    white-space: nowrap;
    vertical-align: middle;
    transition: all 0.3s;
    svg {
      fill: currentColor;
    }
  }
  .va-input-addon-before {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    border-right: 0;
  }
  .va-input-addon-after {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-left: 0;
  }
  .va-input-container {
    position: relative;
    font-size: 14px;
    color: var(--va-input-text-color, var(--va-text-color-1));
    line-height: 1.5714285714285714;
    position: relative;
    display: inline-flex;
    width: 100%;
    min-width: 0;
    background-color: var(--va-input-bg-color, var(--va-bg-container-color));
    transition:
      padding 0.2s,
      font-size 0.2s,
      line-height 0.2s,
      border-radius 0.2s;
    .va-input-border {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      pointer-events: none;
      border-radius: inherit;
      border: 1px solid var(--va-input-border-color, var(--va-border-color));
    }
    .va-input-border-state {
      position: absolute;
      z-index: 1;
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      pointer-events: none;
      border-radius: inherit;
      border: 1px solid var(--va-input-border-color, var(--va-border-color));
      border-color: transparent;
      transition: all 0.2s;
    }
    .va-input-hover {
      border: 1px solid var(--va-cp-input-primary-color-hover, var(--va-primary-color-hover));
    }
    .va-input-focus {
      border: 1px solid var(--va-cp-input-primary-color-hover, var(--va-primary-color-hover));
      box-shadow: var(--va-cp-input-focus-shadow, var(--va-focus-shadow));
    }
    .va-input-prefix {
      margin-right: 4px;
      display: inline-flex;
      flex: none;
      align-items: center;
      svg {
        fill: currentColor;
      }
    }
    .va-input-item {
      margin: 0;
      padding: 0;
      font-size: 14px;
      color: var(--va-input-text-color, var(--va-text-color-1));
      line-height: 1.5714285714285714;
      position: relative;
      display: inline-block;
      width: 100%;
      min-width: 0;
      background-color: var(--va-input-bg-color, var(--va-bg-container-color));
      border: none;
      outline: none;
      text-overflow: ellipsis;
      transition: all 0.2s;
    }
    .va-input-item:-webkit-autofill,
    .va-input-item:-webkit-autofill:hover,
    .va-input-item:-webkit-autofill:focus {
      -webkit-text-fill-color: var(--va-input-text-color, var(--va-text-color-1));
      caret-color: var(--va-input-text-color, var(--va-text-color-1));
      box-shadow: 0 0 0 1000px var(--va-input-bg-color, var(--va-bg-container-color)) inset;
      transition: background-color 9999s ease-out 0s;
    }
    input::-webkit-input-placeholder {
      color: var(--va-input-placeholder-color, var(--va-text-color-disabled));
    }
    input:-moz-placeholder {
      color: var(--va-input-placeholder-color, var(--va-text-color-disabled));
    }
    input::-moz-placeholder {
      color: var(--va-input-placeholder-color, var(--va-text-color-disabled));
    }
    input:-ms-input-placeholder {
      color: var(--va-input-placeholder-color, var(--va-text-color-disabled));
    }
    .va-input-suffix {
      margin-left: 4px;
      display: inline-flex;
      flex: none;
      gap: 8px;
      align-items: center;
      .va-input-actions {
        display: inline-flex;
        align-items: center;
        cursor: pointer;
        .va-input-clear-svg {
          display: inline-block;
          font-size: 12px;
          color: var(--va-text-color-disabled);
          transition: color 0.3s;
          &:hover {
            color: var(--va-text-color-3);
          }
        }
        .va-input-eye-svg {
          display: inline-block;
          font-size: 14px;
          color: var(--va-text-color-3);
          transition: color 0.3s;
          &:hover {
            color: var(--va-text-color-1);
          }
        }
      }
      .va-input-clear-hidden {
        visibility: hidden;
      }
      .va-input-count {
        color: var(--va-text-color-3);
      }
      .va-input-suffix-item {
        display: flex;
        flex: none;
        align-items: center;
        svg {
          fill: currentColor;
        }
      }
    }
  }
  .va-input-small {
    padding: 1px 7px;
    border-radius: 4px;
  }
  .va-input-middle {
    padding: 5px 11px;
    border-radius: 6px;
  }
  .va-input-large {
    padding: 8px 11px;
    font-size: 16px;
    line-height: 1.5;
    border-radius: 8px;
    .va-input-item {
      font-size: 16px;
      line-height: 1.5;
    }
  }
  .va-input-before {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }
  .va-input-after {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  .va-input-disabled {
    color: var(--va-text-color-disabled);
    background-color: var(--va-fill-color-1);
    cursor: not-allowed;
    .va-input-hover {
      border-color: var(--va-border-color);
    }
    .va-input-focus {
      border-color: var(--va-border-color);
      box-shadow: none;
    }
    .va-input-item {
      color: var(--va-text-color-disabled);
      background-color: transparent;
      cursor: not-allowed;
    }
  }
}
</style>
