# 过渡 transition

<GlobalElement />

_按缓动曲线将响应式值从起始值逐帧过渡到目标值的工具函数_

## 何时使用

- 需要命令式驱动一个 `Ref` 从 `from` 到 `to` 并 `await` 完成（如数字滚动、位置回弹、链式动画）时
- 需要把过渡过程接入组件内部编排（拖拽回弹、切页动画、令牌中止）时
- 需要自定义插值（对象 / 颜色 / 任意结构）或监听进度时
- 需要响应式自动跟随另一个源值过渡时，可在 `watch` 中调用本函数组合实现

::: details Show Source Code

```ts
import { toValue, unref } from 'vue'
import type { MaybeRef, MaybeRefOrGetter, Ref } from 'vue'

/**
 * 过渡工具
 *
 * 25 个缓动预设及三次贝塞尔求值、逐帧过渡实现参考 VueUse（MIT License）的 TransitionPresets / transition，
 * 保持与原实现在预设数值、过冲回弹、精确落位与收尾时序上的行为一致。
 *
 * 作为公开底层原语，在既有能力上补齐：泛型插值（数字 / 数组 / 自定义 interpolation）、
 * 支持 Ref / getter 的 from / to / duration 与支持 Ref 的 easing 参数、预设名 easing 直接传入、
 * AbortSignal 中止、进度回调与可配置 rAF 窗口；不依赖组件 setup / effectScope，可在任意上下文独立调用。
 */

/** 三次贝塞尔控制点 [x1, y1, x2, y2]，y1 / y2 可超出 [0, 1] 以产生过冲回弹 */
export type CubicBezierPoints = [number, number, number, number]
/** 缓动函数：入参为 0~1 的归一化进度，返回缓动后的进度 */
export type EasingFunction = (t: number) => number
/** 内置缓动预设键集合 */
type EasingPresetKey =
  | 'linear'
  | 'easeInSine'
  | 'easeOutSine'
  | 'easeInOutSine'
  | 'easeInQuad'
  | 'easeOutQuad'
  | 'easeInOutQuad'
  | 'easeInCubic'
  | 'easeOutCubic'
  | 'easeInOutCubic'
  | 'easeInQuart'
  | 'easeOutQuart'
  | 'easeInOutQuart'
  | 'easeInQuint'
  | 'easeOutQuint'
  | 'easeInOutQuint'
  | 'easeInExpo'
  | 'easeOutExpo'
  | 'easeInOutExpo'
  | 'easeInCirc'
  | 'easeOutCirc'
  | 'easeInOutCirc'
  | 'easeInBack'
  | 'easeOutBack'
  | 'easeInOutBack'
/** 内置缓动预设表类型：linear 为缓动函数，其余 24 个为三次贝塞尔控制点 */
type EasingPresetMap = { linear: EasingFunction } & Record<Exclude<EasingPresetKey, 'linear'>, CubicBezierPoints>

/** 内置缓动预设表：`linear` 为恒等线性，其余 24 个为三次贝塞尔控制点 */
export const EASING_PRESETS: EasingPresetMap = {
  linear: (t) => t,
  easeInSine: [0.12, 0, 0.39, 0],
  easeOutSine: [0.61, 1, 0.88, 1],
  easeInOutSine: [0.37, 0, 0.63, 1],
  easeInQuad: [0.11, 0, 0.5, 0],
  easeOutQuad: [0.5, 1, 0.89, 1],
  easeInOutQuad: [0.45, 0, 0.55, 1],
  easeInCubic: [0.32, 0, 0.67, 0],
  easeOutCubic: [0.33, 1, 0.68, 1],
  easeInOutCubic: [0.65, 0, 0.35, 1],
  easeInQuart: [0.5, 0, 0.75, 0],
  easeOutQuart: [0.25, 1, 0.5, 1],
  easeInOutQuart: [0.76, 0, 0.24, 1],
  easeInQuint: [0.64, 0, 0.78, 0],
  easeOutQuint: [0.22, 1, 0.36, 1],
  easeInOutQuint: [0.83, 0, 0.17, 1],
  easeInExpo: [0.7, 0, 0.84, 0],
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeInOutExpo: [0.87, 0, 0.13, 1],
  easeInCirc: [0.55, 0, 1, 0.45],
  easeOutCirc: [0, 0.55, 0.45, 1],
  easeInOutCirc: [0.85, 0, 0.15, 1],
  easeInBack: [0.36, 0, 0.66, -0.56],
  easeOutBack: [0.34, 1.56, 0.64, 1],
  easeInOutBack: [0.68, -0.6, 0.32, 1.6]
}

/** 缓动预设名 */
export type EasingPreset = keyof typeof EASING_PRESETS
/** 缓动定义：预设名、三次贝塞尔控制点四元组或自定义缓动函数 */
export type EasingDefinition = EasingPreset | CubicBezierPoints | EasingFunction
/** 自定义插值函数：按缓动后的进度 t 在起始值与目标值之间插值 */
export type InterpolationFunction<T> = (from: T, to: T, t: number) => T

/** `transition` 的配置项 */
export interface TransitionOptions<T> {
  /** 过渡时长（ms），支持 MaybeRefOrGetter（调用期求值一次），默认 1000；<= 0 或非有限值时直接落位 */
  duration?: MaybeRefOrGetter<number>
  /** 缓动定义（预设名 / 贝塞尔控制点 / 缓动函数），支持 Ref（调用期求值一次）；未指定或非法预设名退化为线性 */
  easing?: MaybeRef<EasingDefinition>
  /** 自定义插值函数；默认支持数字与等长数字数组（数组元素可为 Ref / getter） */
  interpolation?: InterpolationFunction<T>
  /** 拉取式中止判定：调用时与每帧检查，返回真值时立即中止且不写终值 */
  abort?: () => unknown
  /** 标准中止信号（AbortController.signal）：触发时取消待执行帧并立即 resolve，不写终值 */
  signal?: AbortSignal
  /** 覆盖默认全局 window（测试 / 多窗口）；传 null 表示无 requestAnimationFrame 环境 */
  window?: Window | null
  /** 每次写入值时回调：`value` 为当前值，`progress` 为 0~1 的线性时间进度 */
  onProgress?: (value: T, progress: number) => void
}

/** 恒等线性缓动：未指定缓动或非法预设名查表得到 undefined 时的退化实现 */
const identityEasing: EasingFunction = (t) => t

/**
 * 由三次贝塞尔控制点创建缓动函数
 *
 * 采用牛顿迭代由 x 反解曲线参数 t，再求 y；支持 y 超出 [0, 1] 以保留过冲回弹。
 *
 * @param points - 三次贝塞尔控制点 [x1, y1, x2, y2]
 * @returns 缓动函数
 */
function createEasingFunction([p0, p1, p2, p3]: CubicBezierPoints): EasingFunction {
  const a = (a1: number, a2: number): number => 1 - 3 * a2 + 3 * a1
  const b = (a1: number, a2: number): number => 3 * a2 - 6 * a1
  const c = (a1: number): number => 3 * a1
  const calcBezier = (t: number, a1: number, a2: number): number => ((a(a1, a2) * t + b(a1, a2)) * t + c(a1)) * t
  const getSlope = (t: number, a1: number, a2: number): number => 3 * a(a1, a2) * t * t + 2 * b(a1, a2) * t + c(a1)
  const getTForX = (x: number): number => {
    let aGuessT = x
    for (let i = 0; i < 4; i++) {
      const currentSlope = getSlope(aGuessT, p0, p2)
      if (currentSlope === 0) return aGuessT
      const currentX = calcBezier(aGuessT, p0, p2) - x
      aGuessT -= currentX / currentSlope
    }
    return aGuessT
  }
  return (x: number) => (p0 === p1 && p2 === p3 ? x : calcBezier(getTForX(x), p1, p3))
}

/**
 * 归一化缓动定义
 *
 * 缓动函数直接使用；预设名字符串查表取对应缓动定义（非法名退化为线性）；
 * 控制点四元组转为贝塞尔函数；其余（含 undefined）退化为线性。
 *
 * @param easing - 缓动定义（可为 Ref；注意不能是 getter，避免与缓动函数形态混淆）
 * @returns 可调用的缓动函数
 */
function normalizeEasing(easing?: MaybeRef<EasingDefinition>): EasingFunction {
  // 用 unref 而非 toValue：缓动函数本身就是函数，不能被当作 getter 调用
  const raw = unref(easing)
  if (typeof raw === 'function') return raw
  if (typeof raw === 'string') {
    // 只认预设表自身键：避免 'toString' / 'constructor' 等原型属性被误当成缓动函数
    const preset = Object.prototype.hasOwnProperty.call(EASING_PRESETS, raw)
      ? (EASING_PRESETS[raw as EasingPreset] as EasingDefinition)
      : undefined
    if (typeof preset === 'function') return preset
    if (Array.isArray(preset)) return createEasingFunction(preset as CubicBezierPoints)
    return identityEasing
  }
  if (Array.isArray(raw)) return createEasingFunction(raw as CubicBezierPoints)
  return identityEasing
}

/** 数值线性插值 */
function lerp(from: number, to: number, alpha: number): number {
  return from + alpha * (to - from)
}

/**
 * 校验默认插值的入参是否受支持
 *
 * 仅接受数字与等长数字数组；其他类型、数组长度不一致或数组元素非数字时抛出 `TypeError`，
 * 让错误在调用期统一以 Promise reject 暴露，而不是在帧回调中静默产生 NaN 或挂起。
 *
 * @param from - 已解包的起始值
 * @param to - 已解包的目标值
 */
function validateDefaultValues<T>(from: T, to: T): void {
  if (typeof from === 'number' && typeof to === 'number') return
  if (Array.isArray(from) && Array.isArray(to)) {
    if (from.length !== to.length) {
      throw new TypeError(`Array length mismatch in transition: ${from.length} and ${to.length}.`)
    }
    for (let index = 0; index < from.length; index += 1) {
      if (typeof from[index] !== 'number' || typeof to[index] !== 'number') {
        throw new TypeError(
          'Default interpolation only supports numbers and arrays of numbers, specify an interpolation function.'
        )
      }
    }
    return
  }
  throw new TypeError('Unknown transition type, specify an interpolation function.')
}

/**
 * 默认插值：数字按线性插值，等长数字数组逐项线性插值
 *
 * 数组元素允许为 Ref / getter（已在调用期逐项解包）；其他类型需传入自定义 `interpolation`。
 *
 * @param from - 起始值
 * @param to - 目标值
 * @param t - 缓动后的进度
 * @returns 插值结果
 */
function defaultInterpolation<T>(from: T, to: T, t: number): T {
  if (typeof from === 'number' && typeof to === 'number') {
    return lerp(from, to, t) as T
  }
  if (Array.isArray(from) && Array.isArray(to)) {
    const fromList = from as number[]
    const toList = to as number[]
    return fromList.map((item, index) => lerp(item, toList[index], t)) as T
  }
  throw new TypeError('Unknown transition type, specify an interpolation function.')
}

/**
 * 默认插值下解包数组元素中的 Ref / getter，保证终值写入的也是解包后的值
 *
 * @param value - 起始值或目标值
 * @returns 解包后的值（非数组原样返回）
 */
function resolveDefaultValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => toValue(item as MaybeRefOrGetter<number>)) as T
  }
  return value
}

/**
 * 将响应式值从起始值过渡到目标值
 *
 * 调用时同步写入起始值并触发初始进度回调，随后检查 `abort` / `signal`；此后每帧写入前再检查，
 * 触发中止时立即 resolve 且不再写后续帧与目标值（`signal` 会同时取消待执行帧）。
 * 默认插值仅支持数字与等长数字数组，不匹配时以 `TypeError` reject；`abort` 判定、逐帧插值、缓动或
 * 进度回调抛错时同样取消待执行帧并以原错误 reject。
 * 时长 <= 0 / 非有限值或 SSR / 无 requestAnimationFrame 环境直接落位，避免除零产生 NaN 或 Promise 挂起。
 *
 * @param source - 待驱动的响应式值
 * @param from - 起始值（可为 Ref / getter，调用期求值一次）
 * @param to - 目标值（可为 Ref / getter，调用期求值一次）
 * @param options - 过渡配置：时长、缓动、插值、中止、窗口与进度回调
 * @returns 过渡结束（含中止与兜底落位）时 resolve、插值或回调抛错时 reject 的 Promise
 */
export function transition<T>(
  source: Ref<T>,
  from: MaybeRefOrGetter<T>,
  to: MaybeRefOrGetter<T>,
  options: TransitionOptions<T> = {}
): Promise<void> {
  const { easing, interpolation, abort, signal, onProgress, window: customWindow } = options
  const fromValue = toValue(from)
  const toValueTarget = toValue(to)
  const duration = toValue(options.duration ?? 1000)
  const ease = normalizeEasing(easing)
  const useDefaultInterpolation = typeof interpolation !== 'function'
  const interpolate = interpolation ?? defaultInterpolation
  // 默认插值支持数组内 Ref / getter：统一解包起始值与目标值，终值写入同样使用解包结果
  const startValue = useDefaultInterpolation ? resolveDefaultValue(fromValue) : fromValue
  const targetValue = useDefaultInterpolation ? resolveDefaultValue(toValueTarget) : toValueTarget
  // 未显式传 window 时使用全局窗口；传 null 表示无 rAF 环境（SSR / 测试兜底）
  const win =
    customWindow === undefined ? (typeof window !== 'undefined' ? window : undefined) : (customWindow ?? undefined)
  return new Promise<void>((resolve, reject) => {
    let settled = false
    let rafId: number | null = null
    const cancelFrame = (): void => {
      if (rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(rafId)
      }
      rafId = null
    }
    const settle = (): void => {
      if (settled) return
      settled = true
      signal?.removeEventListener('abort', handleAbort)
      resolve()
    }
    const fail = (error: unknown): void => {
      cancelFrame()
      if (settled) return
      settled = true
      signal?.removeEventListener('abort', handleAbort)
      reject(error)
    }
    function handleAbort(): void {
      cancelFrame()
      settle()
    }
    const isAborted = (): boolean => Boolean(signal?.aborted || abort?.())
    const finish = (): void => {
      try {
        source.value = targetValue
        onProgress?.(targetValue, 1)
      } catch (error) {
        fail(error)
        return
      }
      settle()
    }
    if (useDefaultInterpolation) {
      try {
        validateDefaultValues(startValue, targetValue)
      } catch (error) {
        fail(error)
        return
      }
    }
    try {
      source.value = startValue
      onProgress?.(startValue, 0)
    } catch (error) {
      fail(error)
      return
    }
    try {
      if (isAborted()) {
        settle()
        return
      }
    } catch (error) {
      fail(error)
      return
    }
    // 时长为 0 / 负值 / 非有限值，或 SSR / 无 requestAnimationFrame 环境：直接精确落位
    if (!Number.isFinite(duration) || duration <= 0 || !win || typeof win.requestAnimationFrame !== 'function') {
      finish()
      return
    }
    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true })
      if (signal.aborted) {
        handleAbort()
        return
      }
    }
    const startedAt = Date.now()
    const endAt = startedAt + duration
    const tick = (): void => {
      rafId = null
      if (settled) return
      try {
        if (isAborted()) {
          handleAbort()
          return
        }
        const now = Date.now()
        if (now >= endAt) {
          finish()
          return
        }
        const rawProgress = (now - startedAt) / duration
        const progress = rawProgress < 0 ? 0 : rawProgress > 1 ? 1 : rawProgress
        const value = interpolate(startValue, targetValue, ease(progress))
        source.value = value
        onProgress?.(value, progress)
      } catch (error) {
        fail(error)
        return
      }
      // 回调中可能同步触发 abort / 重入，已结束后不再调度下一帧
      if (settled) return
      rafId = win.requestAnimationFrame(tick)
    }
    rafId = win.requestAnimationFrame(tick)
  })
}
```

:::

<script setup lang="ts">
import { ref } from 'vue'
import { EASING_PRESETS, transition } from 'vue-amazing-ui'
import type { EasingPreset, SelectOption } from 'vue-amazing-ui'

const progressValue = ref(0)
const linearProgress = ref(0)
const ease = ref<EasingPreset>('easeInOutCubic')
const duration = ref(1000)
const easingOptions: SelectOption[] = (Object.keys(EASING_PRESETS) as EasingPreset[]).map((preset) => ({
  label: preset,
  value: preset
}))
const basicStatus = ref<'idle' | 'running' | 'done'>('idle')
const basicStatusText = {
  idle: '待开始',
  running: '过渡中',
  done: '已完成'
}
let transitionId = 0
function formatProgress(percent: number) {
  return `${percent.toFixed(1)}%`
}
function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value))
}
async function run() {
  const id = ++transitionId
  progressValue.value = 0
  linearProgress.value = 0
  basicStatus.value = 'running'
  await transition(progressValue, 0, 100, {
    duration,
    easing: ease,
    onProgress: (_value, progress) => {
      linearProgress.value = progress
    },
    abort: () => id !== transitionId
  })
  if (id === transitionId) {
    basicStatus.value = 'done'
  }
}
function reset() {
  transitionId++
  progressValue.value = 0
  linearProgress.value = 0
  basicStatus.value = 'idle'
}

const bounceEase = ref<EasingPreset>('easeInOutBack')
const bounceOptions: SelectOption[] = (['easeInBack', 'easeOutBack', 'easeInOutBack'] as EasingPreset[]).map(
  (preset) => ({
    label: preset,
    value: preset
  })
)
const bounceValue = ref(0)
let bounceId = 0
function bouncePercent(value: number) {
  return ((Math.min(115, Math.max(-15, value)) + 15) / 130) * 100
}
function runBounce() {
  const id = ++bounceId
  void transition(bounceValue, 0, 100, {
    duration: 1000,
    easing: bounceEase,
    abort: () => id !== bounceId
  })
}
function resetBounce() {
  bounceId++
  bounceValue.value = 0
}

const chainValue = ref(0)
const chainStatus = ref<'idle' | 'running' | 'done' | 'aborted'>('idle')
const chainStatusText = {
  idle: '待开始',
  running: '过渡中',
  done: '往返完成',
  aborted: '已中止'
}
let chainId = 0
let chainController: AbortController | null = null
async function runChain() {
  const id = ++chainId
  chainController?.abort()
  const controller = new AbortController()
  chainController = controller
  chainStatus.value = 'running'
  await transition(chainValue, 0, 100, { duration: 1500, easing: 'easeInOutCubic', signal: controller.signal })
  if (id !== chainId) return
  if (controller.signal.aborted) {
    chainStatus.value = 'aborted'
    return
  }
  await transition(chainValue, 100, 0, { duration: 1500, easing: 'easeInOutCubic', signal: controller.signal })
  if (id !== chainId) return
  chainStatus.value = controller.signal.aborted ? 'aborted' : 'done'
  if (chainController === controller) chainController = null
}
function abortChain() {
  chainController?.abort()
  chainController = null
}

interface Point {
  x: number
  y: number
}
const pointValue = ref<Point>({ x: 0, y: 0 })
let pointId = 0
function pointLeft(x: number) {
  return x * 0.9 + 5
}
function pointTop(y: number) {
  return 95 - y * 0.9
}
function runPoint() {
  const id = ++pointId
  void transition(pointValue, { x: 0, y: 0 }, { x: 100, y: 100 }, {
    duration: 1000,
    easing: 'easeInOutCubic',
    interpolation: (from, to, t) => ({
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t
    }),
    abort: () => id !== pointId
  })
}
function resetPoint() {
  pointId++
  pointValue.value = { x: 0, y: 0 }
}

const paramFrom = ref(0)
const paramTo = ref(100)
const paramDuration = ref(1000)
const paramValue = ref(0)
const paramProgress = ref(0)
const paramCallbacks = ref(0)
let paramId = 0
async function runParams() {
  const id = ++paramId
  paramValue.value = paramFrom.value
  paramProgress.value = 0
  paramCallbacks.value = 0
  await transition(paramValue, paramFrom, paramTo, {
    duration: paramDuration,
    easing: 'easeInOutCubic',
    onProgress: (_value, progress) => {
      paramProgress.value = progress
      paramCallbacks.value += 1
    },
    abort: () => id !== paramId
  })
}
function resetParams() {
  paramId++
  paramValue.value = paramFrom.value
  paramProgress.value = 0
  paramCallbacks.value = 0
}
</script>

## 基本使用

_点击按钮将数值从 `0` 过渡到 `100`，可切换缓动曲线与过渡时长；进度条直接绑定逐帧写入的值、不额外叠加 `CSS` 过渡，能如实呈现缓动曲线；再次点击会中止上一次过渡_

<br/>

<va-card class="transition-demo" title="缓动过渡" :width="460">
  <template #extra>
    <va-tag color="processing">{{ ease }}</va-tag>
  </template>
  <va-flex vertical gap="large">
    <va-space align="center" wrap>
      <va-select v-model:value="ease" :options="easingOptions" :width="200" />
      <va-button type="primary" @click="run">开始过渡</va-button>
      <va-button @click="reset">重置</va-button>
    </va-space>
    <va-flex vertical gap="small">
      <span class="transition-demo-label">过渡时长：{{ duration }} ms</span>
      <va-slider v-model:value="duration" :min="200" :max="3000" :step="100" :width="340" />
    </va-flex>
    <va-flex vertical gap="small">
      <div class="demo-progress-track">
        <div class="demo-progress-fill" :style="{ width: `${clampPercent(progressValue)}%` }"></div>
      </div>
      <div class="demo-row">
        <span class="transition-demo-label">缓动值：{{ progressValue.toFixed(1) }}</span>
        <span class="transition-demo-label">线性进度：{{ formatProgress(linearProgress * 100) }}</span>
        <va-tag>{{ basicStatusText[basicStatus] }}</va-tag>
      </div>
    </va-flex>
  </va-flex>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { EASING_PRESETS, transition } from 'vue-amazing-ui'
import type { EasingPreset, SelectOption } from 'vue-amazing-ui'
const progressValue = ref(0)
const linearProgress = ref(0)
const ease = ref<EasingPreset>('easeInOutCubic')
const duration = ref(1000)
const easingOptions: SelectOption[] = (Object.keys(EASING_PRESETS) as EasingPreset[]).map((preset) => ({
  label: preset,
  value: preset
}))
const basicStatus = ref<'idle' | 'running' | 'done'>('idle')
const basicStatusText = {
  idle: '待开始',
  running: '过渡中',
  done: '已完成'
}
let transitionId = 0
function formatProgress(percent: number) {
  return `${percent.toFixed(1)}%`
}
function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value))
}
async function run() {
  const id = ++transitionId
  progressValue.value = 0
  linearProgress.value = 0
  basicStatus.value = 'running'
  await transition(progressValue, 0, 100, {
    duration,
    easing: ease,
    onProgress: (_value, progress) => {
      linearProgress.value = progress
    },
    abort: () => id !== transitionId
  })
  if (id === transitionId) {
    basicStatus.value = 'done'
  }
}
function reset() {
  transitionId++
  progressValue.value = 0
  linearProgress.value = 0
  basicStatus.value = 'idle'
}
</script>

<template>
  <va-card class="transition-demo" title="缓动过渡" :width="460">
    <template #extra>
      <va-tag color="processing">{{ ease }}</va-tag>
    </template>
    <va-flex vertical gap="large">
      <va-space align="center" wrap>
        <va-select v-model:value="ease" :options="easingOptions" :width="200" />
        <va-button type="primary" @click="run">开始过渡</va-button>
        <va-button @click="reset">重置</va-button>
      </va-space>
      <va-flex vertical gap="small">
        <span class="transition-demo-label">过渡时长：{{ duration }} ms</span>
        <va-slider v-model:value="duration" :min="200" :max="3000" :step="100" :width="340" />
      </va-flex>
      <va-flex vertical gap="small">
        <div class="demo-progress-track">
          <div class="demo-progress-fill" :style="{ width: `${clampPercent(progressValue)}%` }"></div>
        </div>
        <div class="demo-row">
          <span class="transition-demo-label">缓动值：{{ progressValue.toFixed(1) }}</span>
          <span class="transition-demo-label">线性进度：{{ formatProgress(linearProgress * 100) }}</span>
          <va-tag>{{ basicStatusText[basicStatus] }}</va-tag>
        </div>
      </va-flex>
    </va-flex>
  </va-card>
</template>
<style lang="less" scoped>
.transition-demo-label {
  font-size: 13px;
  color: var(--va-text-color-2, rgba(0, 0, 0, 0.65));
}
.demo-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.demo-progress-track {
  width: 100%;
  height: 10px;
  overflow: hidden;
  border-radius: 100px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.demo-progress-fill {
  height: 100%;
  border-radius: 100px;
  background: var(--va-primary-color, #1677ff);
}
</style>
```

:::

## 过冲回弹

_轨道范围 `-15 ~ 115`，`easeInBack` 会先回撤到负值、`easeOutBack` 会冲过 `100` 再回落、`easeInOutBack` 两者兼具；终帧仍精确停在 `100`_

<br/>

<va-card class="transition-demo" title="过冲回弹" :width="460">
  <template #extra>
    <va-tag color="processing">{{ bounceEase }}</va-tag>
  </template>
  <va-flex vertical gap="large">
    <va-space align="center" wrap>
      <va-select v-model:value="bounceEase" :options="bounceOptions" :width="200" />
      <va-button type="primary" @click="runBounce">开始回弹</va-button>
      <va-button @click="resetBounce">重置</va-button>
    </va-space>
    <va-flex vertical gap="small">
      <div class="bounce-track">
        <span class="bounce-tick" :style="{ left: `${bouncePercent(0)}%` }"></span>
        <span class="bounce-tick" :style="{ left: `${bouncePercent(100)}%` }"></span>
        <span class="bounce-dot" :style="{ left: `${bouncePercent(bounceValue)}%` }"></span>
      </div>
      <div class="demo-row">
        <span class="transition-demo-label">当前值：{{ bounceValue.toFixed(1) }}</span>
        <span class="transition-demo-label">轨道 -15 ~ 115</span>
      </div>
    </va-flex>
  </va-flex>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { transition } from 'vue-amazing-ui'
import type { EasingPreset, SelectOption } from 'vue-amazing-ui'
const bounceEase = ref<EasingPreset>('easeInOutBack')
const bounceOptions: SelectOption[] = (['easeInBack', 'easeOutBack', 'easeInOutBack'] as EasingPreset[]).map(
  (preset) => ({
    label: preset,
    value: preset
  })
)
const bounceValue = ref(0)
let bounceId = 0
function bouncePercent(value: number) {
  return ((Math.min(115, Math.max(-15, value)) + 15) / 130) * 100
}
function runBounce() {
  const id = ++bounceId
  void transition(bounceValue, 0, 100, {
    duration: 1000,
    easing: bounceEase,
    abort: () => id !== bounceId
  })
}
function resetBounce() {
  bounceId++
  bounceValue.value = 0
}
</script>

<template>
  <va-card class="transition-demo" title="过冲回弹" :width="460">
    <template #extra>
      <va-tag color="processing">{{ bounceEase }}</va-tag>
    </template>
    <va-flex vertical gap="large">
      <va-space align="center" wrap>
        <va-select v-model:value="bounceEase" :options="bounceOptions" :width="200" />
        <va-button type="primary" @click="runBounce">开始回弹</va-button>
        <va-button @click="resetBounce">重置</va-button>
      </va-space>
      <va-flex vertical gap="small">
        <div class="bounce-track">
          <span class="bounce-tick" :style="{ left: `${bouncePercent(0)}%` }"></span>
          <span class="bounce-tick" :style="{ left: `${bouncePercent(100)}%` }"></span>
          <span class="bounce-dot" :style="{ left: `${bouncePercent(bounceValue)}%` }"></span>
        </div>
        <div class="demo-row">
          <span class="transition-demo-label">当前值：{{ bounceValue.toFixed(1) }}</span>
          <span class="transition-demo-label">轨道 -15 ~ 115</span>
        </div>
      </va-flex>
    </va-flex>
  </va-card>
</template>
<style lang="less" scoped>
.transition-demo-label {
  font-size: 13px;
  color: var(--va-text-color-2, rgba(0, 0, 0, 0.65));
}
.demo-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.bounce-track {
  position: relative;
  width: 100%;
  height: 10px;
  margin: 8px 0;
  border-radius: 100px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.bounce-tick {
  position: absolute;
  top: -4px;
  width: 1px;
  height: 18px;
  background: var(--va-text-color-3, rgba(0, 0, 0, 0.25));
}
.bounce-dot {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--va-primary-color, #1677ff);
  transform: translate(-50%, -50%);
}
</style>
```

:::

## 链式过渡与中止

_`await` 串联两段过渡实现往返（单程 1500 ms）；`AbortSignal` 触发后立即取消待执行帧并 `resolve`，且不会写入终值_

<br/>

<va-card class="transition-demo" title="链式过渡与中止" :width="460">
  <template #extra>
    <va-tag>{{ chainStatusText[chainStatus] }}</va-tag>
  </template>
  <va-flex vertical gap="large">
    <va-space align="center" wrap>
      <va-button type="primary" @click="runChain">开始往返</va-button>
      <va-button @click="abortChain">中止</va-button>
    </va-space>
    <va-flex vertical gap="small">
      <div class="demo-progress-track">
        <div class="demo-progress-fill" :style="{ width: `${clampPercent(chainValue)}%` }"></div>
      </div>
      <div class="demo-row">
        <span class="transition-demo-label">当前值：{{ chainValue.toFixed(1) }}</span>
        <span class="transition-demo-label">0 → 100 → 0</span>
      </div>
    </va-flex>
  </va-flex>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { transition } from 'vue-amazing-ui'
const chainValue = ref(0)
const chainStatus = ref<'idle' | 'running' | 'done' | 'aborted'>('idle')
const chainStatusText = {
  idle: '待开始',
  running: '过渡中',
  done: '往返完成',
  aborted: '已中止'
}
let chainId = 0
let chainController: AbortController | null = null
function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value))
}
async function runChain() {
  const id = ++chainId
  chainController?.abort()
  const controller = new AbortController()
  chainController = controller
  chainStatus.value = 'running'
  await transition(chainValue, 0, 100, { duration: 1500, easing: 'easeInOutCubic', signal: controller.signal })
  if (id !== chainId) return
  if (controller.signal.aborted) {
    chainStatus.value = 'aborted'
    return
  }
  await transition(chainValue, 100, 0, { duration: 1500, easing: 'easeInOutCubic', signal: controller.signal })
  if (id !== chainId) return
  chainStatus.value = controller.signal.aborted ? 'aborted' : 'done'
  if (chainController === controller) chainController = null
}
function abortChain() {
  chainController?.abort()
  chainController = null
}
</script>

<template>
  <va-card class="transition-demo" title="链式过渡与中止" :width="460">
    <template #extra>
      <va-tag>{{ chainStatusText[chainStatus] }}</va-tag>
    </template>
    <va-flex vertical gap="large">
      <va-space align="center" wrap>
        <va-button type="primary" @click="runChain">开始往返</va-button>
        <va-button @click="abortChain">中止</va-button>
      </va-space>
      <va-flex vertical gap="small">
        <div class="demo-progress-track">
          <div class="demo-progress-fill" :style="{ width: `${clampPercent(chainValue)}%` }"></div>
        </div>
        <div class="demo-row">
          <span class="transition-demo-label">当前值：{{ chainValue.toFixed(1) }}</span>
          <span class="transition-demo-label">0 → 100 → 0</span>
        </div>
      </va-flex>
    </va-flex>
  </va-card>
</template>
<style lang="less" scoped>
.transition-demo-label {
  font-size: 13px;
  color: var(--va-text-color-2, rgba(0, 0, 0, 0.65));
}
.demo-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.demo-progress-track {
  width: 100%;
  height: 10px;
  overflow: hidden;
  border-radius: 100px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.demo-progress-fill {
  height: 100%;
  border-radius: 100px;
  background: var(--va-primary-color, #1677ff);
}
</style>
```

:::

## 自定义插值

_默认插值支持数字与等长数字数组（数组元素可为 `Ref` / getter）；对象等其它类型需传入 `interpolation`，这里驱动一个 `{ x, y }` 点移动到右上角_

<br/>

<va-card class="transition-demo" title="自定义插值" :width="460">
  <va-flex vertical gap="large">
    <va-space align="center" wrap>
      <va-button type="primary" @click="runPoint">开始移动</va-button>
      <va-button @click="resetPoint">重置</va-button>
    </va-space>
    <div class="point-stage">
      <span
        class="point-dot"
        :style="{ left: `${pointLeft(pointValue.x)}%`, top: `${pointTop(pointValue.y)}%` }"
      ></span>
    </div>
    <div class="demo-row">
      <span class="transition-demo-label">x：{{ pointValue.x.toFixed(1) }}</span>
      <span class="transition-demo-label">y：{{ pointValue.y.toFixed(1) }}</span>
    </div>
  </va-flex>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { transition } from 'vue-amazing-ui'
interface Point {
  x: number
  y: number
}
const pointValue = ref<Point>({ x: 0, y: 0 })
let pointId = 0
function pointLeft(x: number) {
  return x * 0.9 + 5
}
function pointTop(y: number) {
  return 95 - y * 0.9
}
function runPoint() {
  const id = ++pointId
  void transition(pointValue, { x: 0, y: 0 }, { x: 100, y: 100 }, {
    duration: 1000,
    easing: 'easeInOutCubic',
    interpolation: (from, to, t) => ({
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t
    }),
    abort: () => id !== pointId
  })
}
function resetPoint() {
  pointId++
  pointValue.value = { x: 0, y: 0 }
}
</script>

<template>
  <va-card class="transition-demo" title="自定义插值" :width="460">
    <va-flex vertical gap="large">
      <va-space align="center" wrap>
        <va-button type="primary" @click="runPoint">开始移动</va-button>
        <va-button @click="resetPoint">重置</va-button>
      </va-space>
      <div class="point-stage">
        <span
          class="point-dot"
          :style="{ left: `${pointLeft(pointValue.x)}%`, top: `${pointTop(pointValue.y)}%` }"
        ></span>
      </div>
      <div class="demo-row">
        <span class="transition-demo-label">x：{{ pointValue.x.toFixed(1) }}</span>
        <span class="transition-demo-label">y：{{ pointValue.y.toFixed(1) }}</span>
      </div>
    </va-flex>
  </va-card>
</template>
<style lang="less" scoped>
.transition-demo-label {
  font-size: 13px;
  color: var(--va-text-color-2, rgba(0, 0, 0, 0.65));
}
.demo-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.point-stage {
  position: relative;
  width: 100%;
  height: 140px;
  border-radius: 8px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.point-dot {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--va-primary-color, #1677ff);
  transform: translate(-50%, -50%);
}
</style>
```

:::

## 进度回调与响应式参数

_`from` / `to` / `duration` 直接传入 `Ref`，在调用时解包一次；`onProgress` 每帧回调 `(value, progress)`，其中 `progress` 是没有缓动的线性时间进度_

<br/>

<va-card class="transition-demo" title="进度回调与响应式参数" :width="460">
  <template #extra>
    <va-tag>{{ paramCallbacks }} 次回调</va-tag>
  </template>
  <va-flex vertical gap="large">
    <va-space align="center" wrap>
      <va-button type="primary" @click="runParams">开始过渡</va-button>
      <va-button @click="resetParams">重置</va-button>
    </va-space>
    <va-flex vertical gap="small">
      <span class="transition-demo-label">起点 from：{{ paramFrom }}</span>
      <va-slider v-model:value="paramFrom" :min="0" :max="100" :step="10" :width="340" />
    </va-flex>
    <va-flex vertical gap="small">
      <span class="transition-demo-label">终点 to：{{ paramTo }}</span>
      <va-slider v-model:value="paramTo" :min="0" :max="100" :step="10" :width="340" />
    </va-flex>
    <va-flex vertical gap="small">
      <span class="transition-demo-label">时长 duration：{{ paramDuration }} ms</span>
      <va-slider v-model:value="paramDuration" :min="200" :max="3000" :step="100" :width="340" />
    </va-flex>
    <va-flex vertical gap="small">
      <div class="demo-progress-track">
        <div class="demo-progress-fill" :style="{ width: `${clampPercent(paramValue)}%` }"></div>
      </div>
      <div class="demo-row">
        <span class="transition-demo-label">当前值：{{ paramValue.toFixed(1) }}</span>
        <span class="transition-demo-label">线性进度：{{ formatProgress(paramProgress * 100) }}</span>
      </div>
    </va-flex>
  </va-flex>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { transition } from 'vue-amazing-ui'
const paramFrom = ref(0)
const paramTo = ref(100)
const paramDuration = ref(1000)
const paramValue = ref(0)
const paramProgress = ref(0)
const paramCallbacks = ref(0)
let paramId = 0
function formatProgress(percent: number) {
  return `${percent.toFixed(1)}%`
}
function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value))
}
async function runParams() {
  const id = ++paramId
  paramValue.value = paramFrom.value
  paramProgress.value = 0
  paramCallbacks.value = 0
  await transition(paramValue, paramFrom, paramTo, {
    duration: paramDuration,
    easing: 'easeInOutCubic',
    onProgress: (_value, progress) => {
      paramProgress.value = progress
      paramCallbacks.value += 1
    },
    abort: () => id !== paramId
  })
}
function resetParams() {
  paramId++
  paramValue.value = paramFrom.value
  paramProgress.value = 0
  paramCallbacks.value = 0
}
</script>

<template>
  <va-card class="transition-demo" title="进度回调与响应式参数" :width="460">
    <template #extra>
      <va-tag>{{ paramCallbacks }} 次回调</va-tag>
    </template>
    <va-flex vertical gap="large">
      <va-space align="center" wrap>
        <va-button type="primary" @click="runParams">开始过渡</va-button>
        <va-button @click="resetParams">重置</va-button>
      </va-space>
      <va-flex vertical gap="small">
        <span class="transition-demo-label">起点 from：{{ paramFrom }}</span>
        <va-slider v-model:value="paramFrom" :min="0" :max="100" :step="10" :width="340" />
      </va-flex>
      <va-flex vertical gap="small">
        <span class="transition-demo-label">终点 to：{{ paramTo }}</span>
        <va-slider v-model:value="paramTo" :min="0" :max="100" :step="10" :width="340" />
      </va-flex>
      <va-flex vertical gap="small">
        <span class="transition-demo-label">时长 duration：{{ paramDuration }} ms</span>
        <va-slider v-model:value="paramDuration" :min="200" :max="3000" :step="100" :width="340" />
      </va-flex>
      <va-flex vertical gap="small">
        <div class="demo-progress-track">
          <div class="demo-progress-fill" :style="{ width: `${clampPercent(paramValue)}%` }"></div>
        </div>
        <div class="demo-row">
          <span class="transition-demo-label">当前值：{{ paramValue.toFixed(1) }}</span>
          <span class="transition-demo-label">线性进度：{{ formatProgress(paramProgress * 100) }}</span>
        </div>
      </va-flex>
    </va-flex>
  </va-card>
</template>
<style lang="less" scoped>
.transition-demo-label {
  font-size: 13px;
  color: var(--va-text-color-2, rgba(0, 0, 0, 0.65));
}
.demo-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.demo-progress-track {
  width: 100%;
  height: 10px;
  overflow: hidden;
  border-radius: 100px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.demo-progress-fill {
  height: 100%;
  border-radius: 100px;
  background: var(--va-primary-color, #1677ff);
}
</style>
```

:::

<style lang="less" scoped>
.transition-demo-label {
  font-size: 13px;
  color: var(--va-text-color-2, rgba(0, 0, 0, 0.65));
}
.demo-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.demo-progress-track {
  width: 100%;
  height: 10px;
  overflow: hidden;
  border-radius: 100px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.demo-progress-fill {
  height: 100%;
  border-radius: 100px;
  background: var(--va-primary-color, #1677ff);
}
.bounce-track {
  position: relative;
  width: 100%;
  height: 10px;
  margin: 8px 0;
  border-radius: 100px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.bounce-tick {
  position: absolute;
  top: -4px;
  width: 1px;
  height: 18px;
  background: var(--va-text-color-3, rgba(0, 0, 0, 0.25));
}
.bounce-dot {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--va-primary-color, #1677ff);
  transform: translate(-50%, -50%);
}
.point-stage {
  position: relative;
  width: 100%;
  height: 140px;
  border-radius: 8px;
  background: var(--va-fill-color-2, rgba(0, 0, 0, 0.06));
}
.point-dot {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--va-primary-color, #1677ff);
  transform: translate(-50%, -50%);
}
</style>

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| source | 待驱动的响应式值，过渡结果逐帧写回该 `Ref` | Ref&lt;T&gt; | — |
| from | 起始值，可为 `Ref` 或 getter，调用期求值一次 | MaybeRefOrGetter&lt;T&gt; | — |
| to | 目标值，可为 `Ref` 或 getter，调用期求值一次 | MaybeRefOrGetter&lt;T&gt; | — |
| options | 过渡配置项 | [TransitionOptions](#transitionoptions) | {} |

### TransitionOptions

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| duration | 过渡时长，单位 `ms`，支持 `MaybeRefOrGetter`，调用期求值一次；`<= 0` 或非有限值直接落位 | MaybeRefOrGetter&lt;number&gt; | 1000 |
| easing | 缓动定义：预设名（`EASING_PRESETS` 的键）、三次贝塞尔控制点数组或缓动函数；支持 `Ref`（不能传 `getter`，避免与缓动函数混淆）；未指定或非法预设名退化为线性 | MaybeRef&lt;EasingDefinition&gt; | undefined |
| interpolation | 自定义插值函数；默认支持数字与等长数字数组（数组元素可为 `Ref` / `getter`） | InterpolationFunction&lt;T&gt; | undefined |
| abort | 拉取式中止判定，调用时与每帧检查，返回真值时立即中止且不写终值 | () => unknown | undefined |
| signal | 标准中止信号，触发时取消待执行帧并立即 `resolve`，不写终值 | AbortSignal | undefined |
| window | 覆盖默认全局窗口（测试 / 多窗口），未传时使用全局 `window`；传 `null` 表示无 `requestAnimationFrame` 环境 | Window &#124; null | undefined |
| onProgress | 每次写入值时回调，`progress` 为 `0~1` 的线性时间进度 | (value: T, progress: number) => void | undefined |

## Return

| 类型 | 说明 |
| :-- | :-- |
| Promise&lt;void&gt; | 过渡自然结束（到达时长、中止或兜底落位）时 `resolve`；默认插值入参不匹配、`abort` / 插值 / 缓动 / 进度回调抛错时以对应错误 `reject` |

## 注意事项

- 调用时同步写入 `from`，结束到达时长后精确写入 `to`（过冲缓动也不会停在越界值）；`onProgress` 初始为 `(from, 0)`，结束为 `(to, 1)`
- `easing` 可直接传 `EASING_PRESETS` 中的预设名字符串，也可传三次贝塞尔控制点或缓动函数；非法预设名与未指定时均退化为线性
- `easing` 不接受 `getter`（函数形态与缓动函数冲突），需要响应式请用 `Ref`
- `abort` 为拉取式判定，调用时与每帧检查到返回真值时 `resolve` 且不写终值；`signal` 触发时会立即取消待执行帧并 `resolve`
- `duration <= 0` / 非有限值、`SSR` / 无 `requestAnimationFrame` 环境直接精确落位到目标值，`Promise` 不会挂起
- 默认插值仅支持数字与等长数字数组（数组元素可为 `Ref` / `getter`）：其他类型、数组长度不一致或数组元素非数字时 Promise 以 `TypeError` reject，此类场景须传入 `interpolation`；使用自定义 `interpolation` 时仅对 `from` / `to` 顶层做一次 `toValue` 解包，数组元素中的 `Ref` / `getter` 不会解包
- `abort` 判定、逐帧插值、缓动函数或 `onProgress` 抛错时取消待执行帧并以原错误 reject，Promise 不会一直挂起
- 本函数不依赖组件 `setup` / `effectScope`，可在任意上下文独立调用；组件卸载时若需中止在飞过渡，请传入 `AbortSignal` 或 `abort` 判定
- `transition`、`EASING_PRESETS` 与类型 `TransitionOptions` / `EasingDefinition` / `EasingPreset` / `EasingFunction` / `CubicBezierPoints` / `InterpolationFunction` 均从 `vue-amazing-ui` 主入口具名导出
