<script setup lang="ts">
import { computed } from 'vue'
import type { VNode } from 'vue'
import { useSlotsExist } from 'components/utils'
export interface Gradient {
  '0%'?: string
  '100%'?: string
  from?: string
  to?: string
  direction?: 'left' | 'right' // 默认 'right'
}

export interface Props {
  width?: number | string // 进度条宽度，单位 px；type: 'line' 时，为进度条宽度，默认值 '100%'；type: 'circle' 时，为进度圈宽高，默认值 120
  percent?: number // 当前进度百分比
  lineSize?: number // 进度条的尺寸，单位 px；type: 'line' 时，为进度条线高，默认值 8；type: 'circle' 时，单位是进度圈画布宽度的百分比，默认值 6
  lineColor?: string | Gradient // 进度条的色彩，支持纯色或渐变；进度圈时 direction: 'left' 为逆时针，direction: 'right' 为顺时针
  lineCap?: 'round' | 'butt' // 进度条边缘的形状
  showInfo?: boolean // 是否显示进度数值或状态图标
  infoSize?: number // 进度数值或状态图标的尺寸，单位 px；type: 'line' 时，默认值 14；type: 'circle' 时，默认值 24
  success?: string // 进度完成时的信息
  format?: (percent: number) => string | number // 内容的模板函数
  type?: 'line' | 'circle' // 进度条类型
}
export interface ProgressSlots {
  success?: () => VNode[]
  format?: (props: { percent: number }) => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  width: undefined,
  percent: 0,
  lineSize: undefined,
  lineColor: undefined,
  lineCap: 'round',
  showInfo: true,
  infoSize: undefined,
  success: undefined,
  format: (percent: number) => percent + '%',
  type: 'line'
})
defineSlots<ProgressSlots>()
const slotsExist = useSlotsExist(['success'])
// 进度条宽度/进度圈宽高
const progressSize = computed(() => {
  if (props.width === undefined) {
    if (props.type === 'line') {
      return '100%'
    }
    if (props.type === 'circle') {
      return '120px'
    }
  }
  return typeof props.width === 'number' ? `${props.width}px` : props.width
})
// 进度条高度；进度圈线宽
const progressLineSize = computed(() => {
  if (props.lineSize === undefined) {
    if (props.type === 'line') {
      return 8
    }
    if (props.type === 'circle') {
      return 6
    }
  }
  return props.lineSize as number
})
// 进度条/圈进度数值或状态图标尺寸
const progressInfoSize = computed(() => {
  if (props.infoSize === undefined) {
    if (props.type === 'line') {
      return '14px'
    }
    if (props.type === 'circle') {
      return '24px'
    }
  }
  return `${props.infoSize}px`
})
// 圆条周长
const perimeter = computed(() => {
  return (100 - progressLineSize.value) * Math.PI
})
// 圆条轨道路径指令
const path = computed(() => {
  const long = 100 - progressLineSize.value
  return `M 50,50 m 0,-${long / 2}
   a ${long / 2},${long / 2} 0 1 1 0,${long}
   a ${long / 2},${long / 2} 0 1 1 0,-${long}`
})
// 是否为渐变色
const isGradientColor = computed(() => {
  if (props.lineColor !== undefined && typeof props.lineColor !== 'string') {
    return true
  }
  return false
})
// 进度条/圈颜色：未传 lineColor 时取组件级主色桥 → 全局主色
const lineColorComputed = computed(() => {
  if (props.lineColor === undefined) {
    return 'var(--va-cp-progress-primary-color, var(--va-primary-color))'
  } else if (typeof props.lineColor === 'string') {
    return props.lineColor
  } else {
    return `linear-gradient(to ${props.lineColor.direction || 'right'}, ${props.lineColor['0%'] || props.lineColor.from}, ${props.lineColor['100%'] || props.lineColor.to})`
  }
})
// 进度圈渐变色 id
const circleGradient = computed(() => {
  if (isGradientColor.value) {
    const gradientColor = props.lineColor as Gradient
    if (gradientColor.direction === undefined || gradientColor.direction === 'right') {
      return `va-progress-right-${gradientColor['0%'] || gradientColor.from}-${gradientColor['100%'] || gradientColor.to}`
    }
    return `va-progress-left-${gradientColor['100%'] || gradientColor.to}-${gradientColor['0%'] || gradientColor.from}`
  }
  return null
})
const circleColorFrom = computed(() => {
  if (isGradientColor.value) {
    const gradientColor = props.lineColor as Gradient
    if (gradientColor.direction === undefined || gradientColor.direction === 'right') {
      return gradientColor['0%'] || gradientColor.from
    } else {
      return gradientColor['100%'] || gradientColor.to
    }
  }
  return undefined
})
const circleColorTo = computed(() => {
  if (isGradientColor.value) {
    const gradientColor = props.lineColor as Gradient
    if (!gradientColor.direction || gradientColor.direction === 'right') {
      return gradientColor['100%'] || gradientColor.to
    } else {
      return gradientColor['0%'] || gradientColor.from
    }
  }
  return undefined
})
// 进度值钳制：负数 / 非数按 0 处理，超过 100 按 100 处理。
// 否则 `width: -20%` / `width: NaN%` 会被浏览器整条丢弃，进度条退化成满格。
const validPercent = computed(() => {
  const percent = Number(props.percent)
  if (!Number.isFinite(percent) || percent < 0) {
    return 0
  }
  return percent > 100 ? 100 : percent
})
const showPercent = computed(() => {
  return props.format(validPercent.value)
})
const showSuccess = computed(() => {
  return slotsExist.success || props.success
})
</script>
<template>
  <div
    v-if="type === 'line'"
    class="va-progress-line-wrap"
    :style="`
      --progress-size: ${progressSize};
      --progress-primary-color: ${lineColorComputed};
      --progress-font-size: ${progressInfoSize};
      --progress-border-radius: ${lineCap === 'round' ? '100px' : 0};
    `"
  >
    <div class="va-progress-inner">
      <div
        :class="['va-progress-bg', { 'va-progress-line-success': validPercent >= 100 && !isGradientColor }]"
        :style="`width: ${validPercent}%; height: ${progressLineSize}px;`"
      ></div>
    </div>
    <template v-if="showInfo">
      <Transition name="va-progress-fade" mode="out-in">
        <span v-if="validPercent >= 100" class="va-progress-success">
          <svg
            v-if="showSuccess === undefined"
            class="va-progress-icon-svg"
            focusable="false"
            data-icon="check-circle"
            width="1em"
            height="1em"
            fill="currentColor"
            aria-hidden="true"
            viewBox="64 64 896 896"
          >
            <path
              d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm193.5 301.7l-210.6 292a31.8 31.8 0 01-51.7 0L318.5 484.9c-3.8-5.3 0-12.7 6.5-12.7h46.9c10.2 0 19.9 4.9 25.9 13.3l71.2 98.8 157.2-218c6-8.3 15.6-13.3 25.9-13.3H699c6.5 0 10.3 7.4 6.5 12.7z"
            ></path>
          </svg>
          <p v-else class="va-progress-success-info">
            <slot name="success">{{ success }}</slot>
          </p>
        </span>
        <p v-else class="va-progress-text">
          <slot name="format" :percent="validPercent">{{ showPercent }}</slot>
        </p>
      </Transition>
    </template>
  </div>
  <div
    v-else
    class="va-progress-circle-wrap"
    :style="`
      --progress-size: ${progressSize};
      --progress-primary-color: ${isGradientColor ? `url(#${circleGradient})` : lineColorComputed};
      --progress-font-size: ${progressInfoSize};
    `"
  >
    <svg class="va-progress-circle" viewBox="0 0 100 100">
      <defs v-if="isGradientColor">
        <linearGradient :id="`${circleGradient}`" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" :stop-color="circleColorFrom"></stop>
          <stop offset="100%" :stop-color="circleColorTo"></stop>
        </linearGradient>
      </defs>
      <path
        :d="path"
        :stroke-linecap="lineCap"
        class="va-progress-circle-trail"
        :stroke-width="progressLineSize"
        :style="`stroke-dasharray: ${perimeter}px, ${perimeter}px;`"
        fill-opacity="0"
      ></path>
      <path
        :d="path"
        :stroke-linecap="lineCap"
        class="va-progress-circle-path"
        :class="{ 'va-progress-circle-path-success': validPercent >= 100 && !isGradientColor }"
        :stroke-width="progressLineSize"
        :style="`stroke-dasharray: ${(validPercent / 100) * perimeter}px, ${perimeter}px;`"
        :opacity="validPercent === 0 ? 0 : 1"
        fill-opacity="0"
      ></path>
    </svg>
    <template v-if="showInfo">
      <Transition name="va-progress-fade" mode="out-in">
        <svg
          v-if="showSuccess === undefined && validPercent >= 100"
          class="va-progress-icon-svg"
          focusable="false"
          data-icon="check"
          width="1em"
          height="1em"
          fill="currentColor"
          aria-hidden="true"
          viewBox="64 64 896 896"
        >
          <path
            d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 00-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z"
          ></path>
        </svg>
        <p v-else-if="validPercent >= 100" class="va-progress-success-info">
          <slot name="success">{{ success }}</slot>
        </p>
        <p v-else class="va-progress-text">
          <slot name="format" :percent="validPercent">{{ showPercent }}</slot>
        </p>
      </Transition>
    </template>
  </div>
</template>
<style lang="less">
.va-progress-fade-enter-active,
.va-progress-fade-leave-active {
  transition: opacity 0.2s;
}
.va-progress-fade-enter-from,
.va-progress-fade-leave-to {
  opacity: 0;
}
.va-progress-line-wrap {
  display: flex;
  align-items: center;
  width: var(--progress-size);
  height: calc(var(--progress-font-size) * 1.5714285714285714);
  font-size: var(--progress-font-size);
  line-height: 1.5714285714285714;
  .va-progress-inner {
    width: 100%;
    background: var(--va-fill-color-2);
    border-radius: 100px;
    overflow: hidden;
    .va-progress-bg {
      position: relative;
      background: var(--progress-primary-color);
      border-radius: var(--progress-border-radius);
      transition: all 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86);
      &::after {
        content: '';
        background-image: linear-gradient(90deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.5) 100%);
        animation: va-progress-ripple 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @keyframes va-progress-ripple {
        0% {
          position: absolute;
          inset: 0;
          right: 100%;
          opacity: 1;
        }
        66% {
          position: absolute;
          inset: 0;
          opacity: 0;
        }
        100% {
          position: absolute;
          inset: 0;
          opacity: 0;
        }
      }
    }
    .va-progress-line-success {
      background: var(--va-success-color) !important;
    }
  }
  .va-progress-success {
    /* 与 .va-progress-text 一致用 min-width：自定义 success 文案较长时随内容撑开，而不是溢出固定 40px */
    min-width: 40px;
    text-align: center;
    display: inline-flex;
    align-items: center;
    padding-left: 8px;
    flex-shrink: 0; // 默认 1，即空间不足时项目将缩小
    .va-progress-icon-svg {
      display: inline-block;
      font-size: var(--progress-font-size);
      color: var(--va-success-color);
    }
    .va-progress-success-info {
      flex-shrink: 0; // 默认 1，即空间不足时项目将缩小
      min-width: 40px;
      margin: 0;
      font-size: var(--progress-font-size);
      padding-left: 8px;
      color: var(--va-success-color);
    }
  }
  .va-progress-text {
    /*
      如果所有项目的 flex-shrink 属性都为 1，当空间不足时，都将等比例缩小
      如果一个项目的 flex-shrink 属性为 0，其他项目都为 1，则空间不足时，前者不缩小。
    */
    flex-shrink: 0; // 默认 1，即空间不足时项目将缩小
    min-width: 40px;
    margin: 0;
    font-size: var(--progress-font-size);
    padding-left: 8px;
    color: var(--va-text-color-1);
  }
}
.va-progress-circle-wrap {
  display: inline-block;
  position: relative;
  width: var(--progress-size);
  height: var(--progress-size);
  .va-progress-circle {
    .va-progress-circle-trail {
      stroke: var(--va-fill-color-2);
      stroke-dashoffset: 0;
      transition:
        stroke-dashoffset 0.3s ease 0s,
        stroke-dasharray 0.3s ease 0s,
        stroke 0.3s ease 0s,
        stroke-width 0.06s ease 0.3s,
        opacity 0.3s ease 0s;
    }
    .va-progress-circle-path {
      stroke: var(--progress-primary-color);
      stroke-dashoffset: 0;
      transition:
        stroke-dashoffset 0.3s ease 0s,
        stroke-dasharray 0.3s ease 0s,
        stroke 0.3s ease 0s,
        stroke-width 0.06s ease 0.3s,
        opacity 0.3s ease 0s;
    }
    .va-progress-circle-path-success {
      stroke: var(--va-success-color) !important;
    }
  }
  .va-progress-icon-svg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: inline-block;
    width: 30%;
    height: 30%;
    fill: currentColor;
    color: var(--va-success-color);
  }
  .va-progress-success-info {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100%;
    margin: 0;
    font-size: var(--progress-font-size);
    line-height: 1;
    text-align: center;
    color: var(--va-success-color);
  }
  .va-progress-text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100%;
    margin: 0;
    font-size: var(--progress-font-size);
    line-height: 1;
    text-align: center;
    color: var(--va-text-color-1);
  }
}
</style>
