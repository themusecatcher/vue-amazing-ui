<script setup lang="ts">
import { computed, watch } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import { useWave } from 'components/utils'

export interface Props {
  checked?: string // 选中时的内容
  checkedValue?: boolean | string | number // 选中时的值
  unchecked?: string // 未选中时的内容
  uncheckedValue?: boolean | string | number // 未选中时的值
  loading?: boolean // 是否加载中
  disabled?: boolean // 是否禁用
  size?: 'small' | 'middle' | 'large' // 开关大小
  rippleColor?: string // 点击时的波纹颜色，当自定义选中颜色时需要设置
  circleStyle?: CSSProperties // 圆点样式
  value?: boolean | string | number // (v-model) 指定当前是否选中
}
export interface SwitchSlots {
  checked?: () => VNode[]
  unchecked?: () => VNode[]
  node?: (props: { checked: boolean | string | number }) => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  checked: undefined,
  checkedValue: true,
  unchecked: undefined,
  uncheckedValue: false,
  loading: false,
  disabled: false,
  size: 'middle',
  rippleColor: undefined,
  circleStyle: () => ({}),
  value: false
})
defineSlots<SwitchSlots>()
const { wave, waveKey, startWave, endWave } = useWave()
// 禁用时波纹节点被移除，`animationend` 不会再回来复位；淡出有 2s，不主动复位会让重新启用时凭空播一次
watch(
  () => props.disabled,
  (disabled: boolean) => {
    if (disabled) {
      endWave()
    }
  }
)
// 仅在传入 rippleColor 时写实例变量，默认值交给样式回落链，避免每次渲染都塞一份等价默认值
const rippleStyle = computed<CSSProperties>(() =>
  props.rippleColor ? { '--switch-ripple-color': props.rippleColor } : {}
)
const emit = defineEmits(['update:value', 'change'])
function onSwitch(): void {
  if (props.value === props.checkedValue) {
    emit('update:value', props.uncheckedValue)
    emit('change', props.uncheckedValue)
  } else {
    emit('update:value', props.checkedValue)
    emit('change', props.checkedValue)
  }
  startWave()
}
</script>
<template>
  <div
    class="va-switch-wrap"
    :class="{
      'va-switch-loading': loading,
      'va-switch-small': size === 'small',
      'va-switch-large': size === 'large',
      'va-switch-checked': value === checkedValue,
      'va-switch-disabled': disabled
    }"
    :style="rippleStyle"
    @click="disabled || loading ? () => false : onSwitch()"
  >
    <div class="va-switch-inner">
      <span class="va-switch-inner-checked">
        <slot name="checked">{{ checked }}</slot>
      </span>
      <span class="va-switch-inner-unchecked">
        <slot name="unchecked">{{ unchecked }}</slot>
      </span>
    </div>
    <div class="va-switch-circle" :style="circleStyle">
      <svg v-if="loading" class="va-switch-circular" viewBox="0 0 50 50">
        <circle class="va-switch-path" cx="25" cy="25" r="20" fill="none"></circle>
      </svg>
      <slot name="node" :checked="value"></slot>
    </div>
    <div
      v-if="!disabled"
      :key="waveKey"
      class="va-switch-wave"
      :class="{ 'va-switch-wave-active': wave }"
      @animationend="endWave"
    ></div>
  </div>
</template>
<style lang="less">
.va-switch-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  min-width: 44px;
  height: 22px;
  color: var(--va-text-color-1);
  font-size: 14px;
  line-height: 22px;
  background: var(--va-text-color-disabled);
  border-radius: 100px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
  &:hover:not(.va-switch-disabled) {
    background: var(--va-text-color-3);
  }
  .va-switch-inner {
    display: block;
    overflow: hidden;
    border-radius: 100px;
    height: 100%;
    padding-left: 24px;
    padding-right: 9px;
    transition:
      padding-left 0.2s ease-in-out,
      padding-right 0.2s ease-in-out;
    .va-switch-inner-checked {
      margin-left: calc(-100% + 22px - 48px);
      margin-right: calc(100% - 22px + 48px);
      display: block;
      text-align: center;
      color: var(--va-text-color-solid);
      font-size: 14px;
      transition:
        margin-left 0.2s ease-in-out,
        margin-right 0.2s ease-in-out;
      pointer-events: none;
    }
    .va-switch-inner-unchecked {
      margin-top: -22px;
      margin-left: 0;
      margin-right: 0;
      display: block;
      text-align: center;
      color: var(--va-text-color-solid);
      font-size: 14px;
      transition:
        margin-left 0.2s ease-in-out,
        margin-right 0.2s ease-in-out;
      pointer-events: none;
    }
  }
  .va-switch-circle {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    top: 2px;
    left: 2px;
    width: 18px;
    height: 18px;
    background: var(--va-text-color-solid);
    border-radius: 100%;
    transition: all 0.2s ease-in-out;
    .va-switch-circular {
      position: absolute;
      inset: 0;
      margin: auto;
      width: 14px;
      height: 14px;
      animation: va-switch-loading-rotate 2s linear infinite;
      -webkit-animation: va-switch-loading-rotate 2s linear infinite;
      @keyframes va-switch-loading-rotate {
        100% {
          transform: rotate(360deg);
        }
      }
      .va-switch-path {
        stroke-dasharray: 90, 150;
        stroke-dashoffset: 0;
        stroke: var(--va-cp-switch-primary-color, var(--va-primary-color));
        stroke-width: 5;
        stroke-linecap: round;
        animation: va-switch-loading-dash 1.5s ease-in-out infinite;
        -webkit-animation: va-switch-loading-dash 1.5s ease-in-out infinite;
        @keyframes va-switch-loading-dash {
          0% {
            stroke-dasharray: 1, 200;
            stroke-dashoffset: 0;
          }
          50% {
            stroke-dasharray: 90, 150;
            stroke-dashoffset: -40px;
          }
          100% {
            stroke-dasharray: 90, 150;
            stroke-dashoffset: -120px;
          }
        }
      }
    }
  }
}
.va-switch-loading {
  cursor: not-allowed;
  opacity: 0.65;
  .va-switch-inner,
  .va-switch-circle {
    box-shadow: none;
    cursor: not-allowed;
  }
}
.va-switch-small {
  min-width: 28px;
  height: 16px;
  line-height: 16px;
  .va-switch-inner {
    padding-left: 18px;
    padding-right: 6px;
    .va-switch-inner-checked {
      font-size: 12px;
      margin-left: calc(-100% + 16px - 36px);
      margin-right: calc(100% - 16px + 36px);
    }
    .va-switch-inner-unchecked {
      font-size: 12px;
      margin-top: -16px;
    }
  }
  .va-switch-circle {
    width: 12px;
    height: 12px;
    .va-switch-circular {
      width: 10px;
      height: 10px;
      .va-switch-path {
        stroke-width: 4;
      }
    }
  }
}
.va-switch-large {
  min-width: 60px;
  height: 28px;
  line-height: 28px;
  .va-switch-inner {
    padding-left: 30px;
    padding-right: 12px;
    .va-switch-inner-checked {
      font-size: 18px;
      margin-left: calc(-100% + 28px - 60px);
      margin-right: calc(100% - 28px + 60px);
    }
    .va-switch-inner-unchecked {
      font-size: 18px;
      margin-top: -28px;
    }
  }
  .va-switch-circle {
    width: 24px;
    height: 24px;
    .va-switch-circular {
      width: 20px;
      height: 20px;
      .va-switch-path {
        stroke-width: 6;
      }
    }
  }
}
.va-switch-checked {
  background: var(--va-cp-switch-primary-color, var(--va-primary-color));
  &:hover:not(.va-switch-disabled) {
    background: var(--va-cp-switch-primary-color-hover, var(--va-primary-color-hover));
  }
  .va-switch-inner {
    padding-left: 9px;
    padding-right: 24px;
    .va-switch-inner-checked {
      margin-left: 0;
      margin-right: 0;
    }
    .va-switch-inner-unchecked {
      margin-left: calc(100% - 22px + 48px);
      margin-right: calc(-100% + 22px - 48px);
    }
  }
  .va-switch-circle {
    left: calc(100% - 20px);
  }
}
.va-switch-small.va-switch-checked {
  .va-switch-inner {
    padding-left: 6px;
    padding-right: 18px;
    .va-switch-inner-unchecked {
      margin-left: calc(100% - 16px + 36px);
      margin-right: calc(-100% + 16px - 36px);
    }
  }
  .va-switch-circle {
    left: calc(100% - 14px);
  }
}
.va-switch-large.va-switch-checked {
  .va-switch-inner {
    padding-left: 12px;
    padding-right: 30px;
    .va-switch-inner-unchecked {
      margin-left: calc(100% - 28px + 60px);
      margin-right: calc(-100% + 28px - 60px);
    }
  }
  .va-switch-circle {
    left: calc(100% - 26px);
  }
}
.va-switch-disabled {
  cursor: not-allowed;
  opacity: 0.65;
  .va-switch-circle {
    cursor: not-allowed;
  }
}
.va-switch-wave {
  position: absolute;
  pointer-events: none;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  animation-iteration-count: 1;
  animation-duration: 0.4s, 2s;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1), cubic-bezier(0.08, 0.82, 0.17, 1);
  animation-fill-mode: forwards;
  border-radius: inherit;
}
.va-switch-wave-active {
  z-index: 1;
  animation-name: va-switch-wave-spread, va-switch-wave-opacity;
  @keyframes va-switch-wave-spread {
    from {
      box-shadow: 0 0 0 0 var(--switch-ripple-color, var(--va-cp-switch-primary-color, var(--va-primary-color)));
    }
    to {
      box-shadow: 0 0 0 6px var(--switch-ripple-color, var(--va-cp-switch-primary-color, var(--va-primary-color)));
    }
  }
  @keyframes va-switch-wave-opacity {
    from {
      opacity: 0.2;
    }
    to {
      opacity: 0;
    }
  }
}
</style>
