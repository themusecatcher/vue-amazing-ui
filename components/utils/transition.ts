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
