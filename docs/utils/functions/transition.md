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
 * 保持与原实现在预设数值、过冲回弹、精确落位与事件时序上的行为一致。
 *
 * 作为公开底层原语，在既有能力上补齐：泛型插值（数字 / 数组 / 自定义 interpolation）、
 * 响应式 from / to / duration / easing 参数、预设名 easing 直接传入、AbortSignal 中止、
 * 进度回调与可配置 rAF 窗口；不依赖组件 setup / effectScope，可在任意上下文独立调用。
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
  /** 过渡时长（ms），支持响应式，默认 1000；<= 0 或非有限值时直接落位 */
  duration?: MaybeRefOrGetter<number>
  /** 缓动定义（预设名 / 贝塞尔控制点 / 缓动函数），支持 Ref；未指定或非法预设名退化为线性 */
  easing?: MaybeRef<EasingDefinition>
  /** 自定义插值函数；默认支持数字与数字数组（数组元素可为 Ref / getter） */
  interpolation?: InterpolationFunction<T>
  /** 拉取式中止判定：每帧检查，返回真值时立即中止且不写终值 */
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
    const preset = EASING_PRESETS[raw as EasingPreset] as EasingDefinition | undefined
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
 * 默认插值：数字按线性插值，数字数组逐项线性插值
 *
 * 数组元素允许为 Ref / getter（逐项 `toValue` 解包）；其他类型需传入自定义 `interpolation`。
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
    const fromList = from as unknown[]
    const toList = to as unknown[]
    return fromList.map((item, index) =>
      lerp(toValue(item as MaybeRefOrGetter<number>), toValue(toList[index] as MaybeRefOrGetter<number>), t)
    ) as T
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
 * 首帧同步写入起始值并按当前进度刷新，此后逐帧写入；到达时长后精确写入目标值再 resolve。
 * 每帧先检查 `abort` / `signal`，触发时立即中止且不再写后续帧与目标值（`signal` 会同时取消待执行帧）。
 * 时长 <= 0 / 非有限值或 SSR / 无 requestAnimationFrame 环境直接落位，避免除零产生 NaN 或 Promise 挂起。
 *
 * @param source - 待驱动的响应式值
 * @param from - 起始值（可为 Ref / getter，调用期求值一次）
 * @param to - 目标值（可为 Ref / getter，调用期求值一次）
 * @param options - 过渡配置：时长、缓动、插值、中止、窗口与进度回调
 * @returns 过渡结束（含中止与兜底落位）时 resolve 的 Promise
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
  return new Promise<void>((resolve) => {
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
    function handleAbort(): void {
      cancelFrame()
      settle()
    }
    const isAborted = (): boolean => Boolean(signal?.aborted || abort?.())
    const finish = (): void => {
      source.value = targetValue
      onProgress?.(targetValue, 1)
      settle()
    }
    source.value = startValue
    onProgress?.(startValue, 0)
    if (isAborted()) {
      settle()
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
      if (settled) return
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
      rafId = win.requestAnimationFrame(tick)
    }
    tick()
  })
}
```

:::

<script setup lang="ts">
import { ref } from 'vue'
import { EASING_PRESETS, transition } from 'vue-amazing-ui'
import type { EasingPreset } from 'vue-amazing-ui'
const progress = ref(0)
const easing = ref<EasingPreset>('easeInOutCubic')
let transitionId = 0
function run() {
  const id = ++transitionId
  progress.value = 0
  void transition(progress, 0, 100, {
    duration: 1000,
    easing: easing.value,
    abort: () => id !== transitionId
  })
}
</script>

## 基本使用

_点击按钮将数值从 0 过渡到 100，可切换缓动曲线；再次点击会中止上一次过渡_

<div class="transition-demo">
  <select v-model="easing">
    <option v-for="preset in Object.keys(EASING_PRESETS)" :key="preset" :value="preset">{{ preset }}</option>
  </select>
  <button @click="run">开始过渡</button>
  <progress :value="progress" max="100"></progress>
  <span>{{ progress.toFixed(1) }}</span>
</div>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { transition } from 'vue-amazing-ui'
const value = ref(0)
async function run() {
  await transition(value, 0, 100, {
    duration: 1000,
    easing: 'easeInOutCubic'
  })
  console.log('过渡完成', value.value)
}
</script>
<template>
  <button @click="run">开始过渡</button>
  <progress :value="value" max="100"></progress>
  <span>{{ value.toFixed(1) }}</span>
</template>
```

<style lang="less" scoped>
.transition-demo {
  display: flex;
  align-items: center;
  gap: 12px;
  select,
  button {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--va-border-color, #d9d9d9);
    border-radius: 4px;
    background: var(--va-bg-elevated-color, #fff);
    color: var(--va-text-color-1, rgba(0, 0, 0, 0.88));
  }
  button {
    color: #fff;
    border-color: #1677ff;
    background: #1677ff;
    cursor: pointer;
  }
  progress {
    width: 200px;
  }
}
</style>

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| source | 待驱动的响应式值，过渡结果逐帧写回该 `Ref` | Ref&lt;T&gt; | undefined |
| from | 起始值，可为 `Ref` 或 getter，调用期求值一次 | MaybeRefOrGetter&lt;T&gt; | undefined |
| to | 目标值，可为 `Ref` 或 getter，调用期求值一次 | MaybeRefOrGetter&lt;T&gt; | undefined |
| options.duration | 过渡时长，单位 `ms`，支持 `MaybeRefOrGetter`，调用期求值一次；`<= 0` 或非有限值直接落位 | MaybeRefOrGetter&lt;number&gt; | 1000 |
| options.easing | 缓动定义：预设名（`EASING_PRESETS` 的键）、三次贝塞尔控制点数组或缓动函数；支持 `Ref`（不能传 getter，避免与缓动函数混淆）；未指定或非法预设名退化为线性 | MaybeRef&lt;EasingDefinition&gt; | undefined |
| options.interpolation | 自定义插值函数；默认支持数字与数字数组（数组元素可为 `Ref` / getter） | InterpolationFunction&lt;T&gt; | undefined |
| options.abort | 拉取式中止判定，每帧检查，返回真值时立即中止且不写终值 | () => unknown | undefined |
| options.signal | 标准中止信号，触发时取消待执行帧并立即 resolve，不写终值 | AbortSignal | undefined |
| options.window | 覆盖默认全局窗口（测试 / 多窗口）；传 `null` 表示无 `requestAnimationFrame` 环境 | Window &#124; null | 全局 window |
| options.onProgress | 每次写入值时回调，`progress` 为 0~1 的线性时间进度 | (value: T, progress: number) => void | undefined |

## Return

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| Promise | 过渡结束（自然完成、中止或兜底落位）时 resolve 的 Promise | Promise&lt;void&gt; |

## 注意事项

- 首帧同步写入 `from`，结束到达时长后精确写入 `to`（过冲缓动也不会停在越界值）；`onProgress` 初始为 `(from, 0)`，结束为 `(to, 1)`
- `easing` 可直接传 `EASING_PRESETS` 中的预设名字符串，也可传三次贝塞尔控制点或缓动函数；非法预设名与未指定时均退化为线性
- `easing` 不接受 getter（函数形态与缓动函数冲突），需要响应式请用 `Ref`
- `abort` 为拉取式判定，在下一帧检查到返回真值时 resolve 且不写终值；`signal` 触发时会立即取消待执行帧并 resolve
- `duration <= 0` / 非有限值、`SSR` / 无 `requestAnimationFrame` 环境直接精确落位到目标值，Promise 不会挂起
- 默认插值仅支持数字与数字数组，其他类型必须传入 `interpolation`，否则抛出 `TypeError`；使用自定义 `interpolation` 时终值写入传入的 `to`（不额外解包数组内 Ref）
- 本函数不依赖组件 `setup` / `effectScope`，可在任意上下文独立调用；组件卸载时若需中止在飞过渡，请传入 `AbortSignal` 或 `abort` 判定
