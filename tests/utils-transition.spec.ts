import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ref } from 'vue'
import { transition, EASING_PRESETS } from 'components/utils'
import type { CubicBezierPoints, EasingDefinition, EasingFunction, EasingPreset } from 'components/utils'

const PRESET_KEYS = [
  'linear',
  'easeInSine',
  'easeOutSine',
  'easeInOutSine',
  'easeInQuad',
  'easeOutQuad',
  'easeInOutQuad',
  'easeInCubic',
  'easeOutCubic',
  'easeInOutCubic',
  'easeInQuart',
  'easeOutQuart',
  'easeInOutQuart',
  'easeInQuint',
  'easeOutQuint',
  'easeInOutQuint',
  'easeInExpo',
  'easeOutExpo',
  'easeInOutExpo',
  'easeInCirc',
  'easeOutCirc',
  'easeInOutCirc',
  'easeInBack',
  'easeOutBack',
  'easeInOutBack'
]

const frames: FrameRequestCallback[] = []
let now = 1000

function mockRaf(): void {
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
    frames.push(cb)
    return frames.length
  })
}

function flushFrame(): void {
  const cb = frames.shift()
  if (!cb) throw new Error('没有已调度的过渡帧')
  cb(now)
}

beforeEach(() => {
  frames.length = 0
  now = 1000
  vi.spyOn(Date, 'now').mockImplementation(() => now)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('缓动预设表', () => {
  it('包含完整 25 个预设且关键四元组数值正确', () => {
    expect(Object.keys(EASING_PRESETS)).toEqual(PRESET_KEYS)
    expect(EASING_PRESETS.linear(0.37)).toBe(0.37)
    expect(EASING_PRESETS.easeInOutCubic).toEqual([0.65, 0, 0.35, 1])
    expect(EASING_PRESETS.easeOutBack).toEqual([0.34, 1.56, 0.64, 1])
    expect(EASING_PRESETS.easeInOutBack).toEqual([0.68, -0.6, 0.32, 1.6])
    // 除 linear 为函数外，其余 24 个预设均为四元组
    const bezierPresets = PRESET_KEYS.filter((key) => key !== 'linear')
    expect(bezierPresets).toHaveLength(24)
    bezierPresets.forEach((key) => {
      expect(Array.isArray(EASING_PRESETS[key as keyof typeof EASING_PRESETS])).toBe(true)
    })
  })
})

describe('transition', () => {
  it('线性缓动按进度插值并精确落位，Promise 异步收尾', async () => {
    mockRaf()
    const source = ref(0)
    let resolved = false
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: EASING_PRESETS.linear
    }).then(() => {
      resolved = true
    })
    // 调用时同步写入起始值并调度下一帧
    expect(source.value).toBe(0)
    expect(frames).toHaveLength(1)

    now = 1050
    flushFrame()
    expect(source.value).toBeCloseTo(50)

    now = 1100
    flushFrame()
    expect(source.value).toBe(100)
    expect(resolved).toBe(false)
    await promise
    expect(resolved).toBe(true)
    expect(frames).toHaveLength(0)
  })

  it('自定义缓动函数与三次贝塞尔数组按各自曲线求值', async () => {
    mockRaf()
    const fnSource = ref(0)
    const fnPromise = transition(fnSource, 0, 200, {
      duration: 100,
      easing: (t) => t * t
    })
    now = 1050
    flushFrame()
    expect(fnSource.value).toBeCloseTo(50)
    now = 1100
    flushFrame()
    expect(fnSource.value).toBe(200)
    await fnPromise

    frames.length = 0
    now = 1000
    const bezierSource = ref(0)
    const bezier: CubicBezierPoints = [0.65, 0, 0.35, 1]
    const bezierPromise = transition(bezierSource, 0, 100, {
      duration: 100,
      easing: bezier
    })
    now = 1025
    flushFrame()
    expect(bezierSource.value).toBeCloseTo(7.079670392122975)
    now = 1100
    flushFrame()
    expect(bezierSource.value).toBe(100)
    await bezierPromise
  })

  it('过冲缓动中间进度可越过 1，终帧精确落位', async () => {
    mockRaf()
    const source = ref(0)
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: EASING_PRESETS.easeOutBack
    })
    now = 1050
    flushFrame()
    expect(source.value).toBeCloseTo(108.74006702186978)
    expect(source.value).toBeGreaterThan(100)
    now = 1100
    flushFrame()
    expect(source.value).toBe(100)
    await promise
  })

  it('abort 中途生效时立即 resolve，不再写后续帧与目标值', async () => {
    mockRaf()
    const source = ref(0)
    let aborted = false
    let resolved = false
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: EASING_PRESETS.linear,
      abort: () => aborted
    }).then(() => {
      resolved = true
    })
    now = 1050
    flushFrame()
    expect(source.value).toBeCloseTo(50)
    expect(frames).toHaveLength(1)

    aborted = true
    now = 1100
    flushFrame()
    expect(source.value).toBeCloseTo(50)
    expect(frames).toHaveLength(0)
    await promise
    expect(resolved).toBe(true)
  })

  it('duration <= 0 时直接落位目标值并 resolve', async () => {
    mockRaf()
    for (const duration of [0, -100, Number.NaN, Number.POSITIVE_INFINITY]) {
      const source = ref(0)
      const promise = transition(source, 0, 100, {
        duration,
        easing: EASING_PRESETS.linear
      })
      expect(source.value).toBe(100)
      expect(frames).toHaveLength(0)
      await expect(promise).resolves.toBeUndefined()
    }
  })

  it('非法或缺失缓动退化为线性', async () => {
    mockRaf()
    const lookupPreset = (preset: string): CubicBezierPoints | EasingFunction | undefined =>
      (EASING_PRESETS as Record<string, CubicBezierPoints | EasingFunction | undefined>)[preset]
    const invalidEasing = lookupPreset('notExist')
    expect(invalidEasing).toBeUndefined()
    for (const easing of [undefined, invalidEasing]) {
      frames.length = 0
      now = 1000
      const source = ref(0)
      const promise = transition(source, 0, 100, {
        duration: 100,
        easing
      })
      now = 1050
      flushFrame()
      expect(source.value).toBeCloseTo(50)
      now = 1100
      flushFrame()
      expect(source.value).toBe(100)
      await promise
    }
  })

  it('无 requestAnimationFrame 环境直接落位且不挂起', async () => {
    const original = window.requestAnimationFrame
    Object.defineProperty(window, 'requestAnimationFrame', { configurable: true, writable: true, value: undefined })
    try {
      const source = ref(0)
      const promise = transition(source, 0, 100, {
        duration: 100,
        easing: EASING_PRESETS.linear
      })
      expect(source.value).toBe(100)
      await expect(promise).resolves.toBeUndefined()
    } finally {
      Object.defineProperty(window, 'requestAnimationFrame', {
        configurable: true,
        writable: true,
        value: original
      })
    }
  })

  it('easing 支持预设名字符串，非法预设名退化为线性', async () => {
    mockRaf()
    const source = ref(0)
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: 'easeOutBack'
    })
    now = 1050
    flushFrame()
    expect(source.value).toBeCloseTo(108.74006702186978)
    now = 1100
    flushFrame()
    expect(source.value).toBe(100)
    await promise

    frames.length = 0
    now = 1000
    const linearSource = ref(0)
    const linearPromise = transition(linearSource, 0, 100, {
      duration: 100,
      easing: 'notExist' as EasingPreset
    })
    now = 1050
    flushFrame()
    expect(linearSource.value).toBeCloseTo(50)
    now = 1100
    flushFrame()
    expect(linearSource.value).toBe(100)
    await linearPromise

    // 原型链上的属性名不能被当成缓动预设
    for (const invalid of ['toString', 'constructor', '__proto__']) {
      frames.length = 0
      now = 1000
      const prototypeSource = ref(0)
      const prototypePromise = transition(prototypeSource, 0, 100, {
        duration: 100,
        easing: invalid as EasingPreset
      })
      now = 1050
      flushFrame()
      expect(prototypeSource.value).toBeCloseTo(50)
      now = 1100
      flushFrame()
      expect(prototypeSource.value).toBe(100)
      await prototypePromise
    }
  })

  it('onProgress 中同步触发 abort 时不再调度下一帧', async () => {
    mockRaf()
    const controller = new AbortController()
    const source = ref(0)
    let calls = 0
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: 'linear',
      signal: controller.signal,
      onProgress: () => {
        calls += 1
        if (calls === 2) controller.abort()
      }
    })
    expect(calls).toBe(1)
    expect(frames).toHaveLength(1)
    now = 1050
    flushFrame()
    expect(frames).toHaveLength(0)
    expect(source.value).toBeCloseTo(50)
    await promise
  })

  it('from / to / duration / easing 支持 Ref 与 getter，默认 duration 为 1000', async () => {
    mockRaf()
    const source = ref(0)
    const fromRef = ref(10)
    const durationRef = ref(100)
    const easingRef = ref<EasingDefinition>('linear')
    const progress: Array<[number, number]> = []
    const promise = transition(source, fromRef, () => 210, {
      duration: durationRef,
      easing: easingRef,
      onProgress: (value, p) => progress.push([value, p])
    })
    // 调用期仅触发一次初始进度回调（不重复写入首帧）
    expect(progress).toEqual([[10, 0]])
    now = 1050
    flushFrame()
    expect(source.value).toBeCloseTo(110)
    expect(progress).toHaveLength(2)
    expect(progress[progress.length - 1]).toEqual([source.value, 0.5])
    now = 1100
    flushFrame()
    expect(source.value).toBe(210)
    expect(progress).toHaveLength(3)
    expect(progress[progress.length - 1]).toEqual([210, 1])
    await promise

    // 不传 duration 时默认 1000ms
    frames.length = 0
    now = 1000
    const defaultDurationSource = ref(0)
    const defaultDurationPromise = transition(defaultDurationSource, 0, 100, {
      easing: 'linear'
    })
    now = 1500
    flushFrame()
    expect(defaultDurationSource.value).toBeCloseTo(50)
    now = 2000
    flushFrame()
    expect(defaultDurationSource.value).toBe(100)
    await defaultDurationPromise
  })

  it('默认插值支持数字数组（含 Ref / getter 元素），自定义 interpolation 支持任意类型', async () => {
    mockRaf()
    const listSource = ref<unknown[]>([])
    const endRef = ref(30)
    const listPromise = transition(listSource, [0, ref(10)], [100, endRef], {
      duration: 100,
      easing: 'linear'
    })
    now = 1050
    flushFrame()
    expect(listSource.value).toEqual([50, 20])
    now = 1100
    flushFrame()
    expect(listSource.value).toEqual([100, 30])
    await listPromise

    frames.length = 0
    now = 1000
    interface Point {
      x: number
      y: number
    }
    const pointSource = ref<Point>({ x: 0, y: 0 })
    const pointPromise = transition(
      pointSource,
      { x: 0, y: 0 },
      { x: 10, y: 20 },
      {
        duration: 100,
        easing: 'linear',
        interpolation: (from, to, t) => ({
          x: from.x + (to.x - from.x) * t,
          y: from.y + (to.y - from.y) * t
        })
      }
    )
    now = 1050
    flushFrame()
    expect(pointSource.value).toEqual({ x: 5, y: 10 })
    now = 1100
    flushFrame()
    expect(pointSource.value).toEqual({ x: 10, y: 20 })
    await pointPromise
  })

  it('默认插值类型不匹配或数组长度不一致时以 TypeError reject', async () => {
    mockRaf()
    const objectSource = ref<unknown>(0)
    await expect(transition(objectSource, { x: 0 }, { x: 1 }, { duration: 100, easing: 'linear' })).rejects.toThrow(
      TypeError
    )
    const mismatchSource = ref<number[]>([])
    await expect(transition(mismatchSource, [0, 1], [100], { duration: 100, easing: 'linear' })).rejects.toThrow(
      TypeError
    )
    const nonNumberSource = ref<unknown[]>([])
    await expect(
      transition(nonNumberSource, [0, '1'], [100, 200], { duration: 100, easing: 'linear' })
    ).rejects.toThrow(TypeError)
    // 稀疏数组的空洞同样视为非数字，避免 map 跳过空洞后写入稀疏数组
    const sparseValues: number[] = [0]
    sparseValues.length = 2
    const sparseSource = ref<unknown[]>([])
    await expect(
      transition(sparseSource, sparseValues, [100, 200], { duration: 100, easing: 'linear' })
    ).rejects.toThrow(TypeError)
    expect(frames).toHaveLength(0)
  })

  it('逐帧插值或进度回调抛错时取消待执行帧并 reject', async () => {
    mockRaf()
    const interpolationSource = ref(0)
    const interpolationPromise = transition(interpolationSource, 0, 100, {
      duration: 100,
      easing: 'linear',
      interpolation: () => {
        throw new Error('interpolate boom')
      }
    })
    now = 1050
    flushFrame()
    await expect(interpolationPromise).rejects.toThrow('interpolate boom')
    expect(frames).toHaveLength(0)

    now = 1000
    const progressSource = ref(0)
    const progressPromise = transition(progressSource, 0, 100, {
      duration: 100,
      easing: 'linear',
      onProgress: (value) => {
        if (value > 0) throw new Error('progress boom')
      }
    })
    now = 1050
    flushFrame()
    await expect(progressPromise).rejects.toThrow('progress boom')
    expect(frames).toHaveLength(0)
  })

  it('abort 判定抛错时取消待执行帧并 reject', async () => {
    mockRaf()
    const source = ref(0)
    let shouldThrow = false
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: 'linear',
      abort: () => {
        if (shouldThrow) throw new Error('abort boom')
      }
    })
    now = 1050
    shouldThrow = true
    const assertion = expect(promise).rejects.toThrow('abort boom')
    flushFrame()
    await assertion
    expect(frames).toHaveLength(0)
  })

  it('AbortSignal 触发时取消待执行帧并立即 resolve，不写终值', async () => {
    mockRaf()
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
    const controller = new AbortController()
    const source = ref(0)
    let resolved = false
    const promise = transition(source, 0, 100, {
      duration: 100,
      easing: 'linear',
      signal: controller.signal
    }).then(() => {
      resolved = true
    })
    now = 1050
    flushFrame()
    expect(source.value).toBeCloseTo(50)
    expect(frames).toHaveLength(1)

    controller.abort()
    expect(cancelSpy).toHaveBeenCalled()
    await promise
    expect(resolved).toBe(true)
    expect(source.value).toBeCloseTo(50)
    // 后续帧不再写入
    frames.length = 0

    const preAborted = new AbortController()
    preAborted.abort()
    const preSource = ref(0)
    const prePromise = transition(preSource, 0, 100, {
      duration: 100,
      easing: 'linear',
      signal: preAborted.signal
    })
    await prePromise
    expect(preSource.value).toBe(0)
    expect(frames).toHaveLength(0)
  })

  it('window 选项支持注入自定义 rAF 环境，传 null 时直接落位', async () => {
    const rafCallbacks: FrameRequestCallback[] = []
    const customWindow = {
      requestAnimationFrame: vi.fn((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb)
        return rafCallbacks.length
      }),
      cancelAnimationFrame: vi.fn()
    } as unknown as Window
    const customSource = ref(0)
    const customPromise = transition(customSource, 0, 100, {
      duration: 100,
      easing: 'linear',
      window: customWindow
    })
    expect(customWindow.requestAnimationFrame).toHaveBeenCalledTimes(1)
    expect(customSource.value).toBe(0)
    now = 1050
    rafCallbacks.shift()?.(now)
    expect(customSource.value).toBeCloseTo(50)
    now = 1100
    rafCallbacks.shift()?.(now)
    expect(customSource.value).toBe(100)
    await customPromise

    const nullSource = ref(0)
    const nullPromise = transition(nullSource, 0, 100, {
      duration: 100,
      easing: 'linear',
      window: null
    })
    expect(nullSource.value).toBe(100)
    await nullPromise
  })
})
