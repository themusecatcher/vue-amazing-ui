<script setup lang="ts">
import { ref, computed, onMounted, onScopeDispose, watch } from 'vue'
import type { CSSProperties } from 'vue'
import { formatNumber, log, transition } from 'components/utils'
import type { LiteralUnion } from 'components/utils/type'
import type {
  CubicBezierPoints,
  EasingDefinition,
  EasingFunction,
  EasingPreset as BaseEasingPreset
} from 'components/utils'
/** 缓动预设名，派生自组件库导出的 EASING_PRESETS */
export type EasingPreset = BaseEasingPreset
export interface Props {
  from?: number // 数值动画起始数值，未播放时展示值同步跟随该值
  to?: number // 数值目标值，autoplay 为 true 时变更即重播，否则在下次播放时生效
  duration?: number // 数值动画持续时间，单位 ms
  autoplay?: boolean // 是否自动开始动画（由 false 变为 true 时重新播放）
  precision?: number // 精度，保留小数点后几位
  prefix?: string // 前缀
  suffix?: string // 后缀
  separator?: string // 千分位分隔符
  decimal?: string // 小数点字符
  valueStyle?: CSSProperties // 数值文本样式
  // 经 `LiteralUnion` 补 `String` 分支（见 components/utils/type.ts），否则发布包会把预设名误判为非法值
  easing?: LiteralUnion<EasingPreset> | CubicBezierPoints | EasingFunction // 动画缓动曲线
}
const props = withDefaults(defineProps<Props>(), {
  from: 0,
  to: 1000,
  duration: 3000,
  autoplay: true,
  precision: 0,
  prefix: undefined,
  suffix: undefined,
  separator: ',',
  decimal: '.',
  valueStyle: () => ({}),
  easing: 'easeInOutCubic'
})
const emits = defineEmits(['started', 'finished'])
const displayedValue = ref(props.from)
let animating = false
let activeController: AbortController | null = null
function animate(from: number = props.from, to: number = props.to) {
  // 重播 / 参数变化时立即取消上一段过渡（取消待执行帧并 resolve，不写终值）
  activeController?.abort()
  activeController = null
  displayedValue.value = from
  if (from === to) {
    animating = false
    return
  }
  animating = true
  emits('started')
  const controller = new AbortController()
  activeController = controller
  const { duration, easing } = props
  const finish = () => {
    activeController = null
    displayedValue.value = to
    animating = false
    emits('finished')
  }
  transition(displayedValue, from, to, {
    duration,
    // 预设名 / 贝塞尔 / 函数统一交给 transition 解析；非法预设名退化为线性
    easing: easing as EasingDefinition,
    signal: controller.signal
  }).then(
    () => {
      // 已被新一次播放 / 卸载中止（signal 会立即 resolve，需由 controller 身份判当前性）
      if (controller !== activeController) {
        return
      }
      finish()
    },
    (error) => {
      if (controller !== activeController) {
        return
      }
      log('error', 'NumberAnimation', '缓动函数执行出错，已直接落位到目标值', error)
      finish()
    }
  )
}
function play() {
  if (animating) {
    return
  }
  animate()
}
watch(
  () => props.autoplay,
  (autoplay) => {
    if (autoplay) {
      animate()
    }
  }
)
watch([() => props.from, () => props.to], () => {
  if (props.autoplay) {
    animate()
  }
})
// 未播放时展示值跟随 from：静态展示场景（如 autoplay 为 false，仅外部改写 from）下改 from 应立即反映，
// 而不是停留在旧值；播放中不打断动画，新的 from 留到下次播放时生效
watch(
  () => props.from,
  (from) => {
    if (!animating) {
      displayedValue.value = from
    }
  }
)
onMounted(() => {
  if (props.autoplay) {
    animate()
  }
})
onScopeDispose(() => {
  activeController?.abort()
  activeController = null
})
const showValue = computed(() => {
  const { precision, separator, decimal, prefix, suffix } = props
  return formatNumber(displayedValue.value, precision, separator, decimal, prefix, suffix)
})
defineExpose({
  play
})
</script>
<template>
  <span :style="valueStyle">
    {{ showValue }}
  </span>
</template>
