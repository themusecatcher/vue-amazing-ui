import { describe, it, expect, expectTypeOf, vi, afterEach } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import type { Ref } from 'vue'
import {
  useEventListener,
  useFps,
  useMediaQuery,
  useMutationObserver,
  useResizeObserver,
  useIntersectionObserver,
  useScroll,
  useScrollParent,
  useFloating
} from 'components/utils'
import type { UseScrollReturn } from 'components/utils'

/*
 * 组合式函数作用域生命周期契约测试
 *
 * 覆盖：
 * ① 在 effectScope 中调用即可建立副作用，scope.stop() 后无监听 / Observer / 定时器 / rAF 残留；
 * ② 无 active scope 时开发期输出 `[vue-amazing-ui] {工具名}: ...` 告警且不建立需要自动清理的副作用；
 * ③ SSR（无 window）下 Observer 不实例化。
 */

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const appendedElements: HTMLElement[] = []
const restorers: Array<() => void> = []

/** 追加到 body 并在用例结束后统一移除 */
function appendToBody(element: HTMLElement): HTMLElement {
  document.body.appendChild(element)
  appendedElements.push(element)
  return element
}

/** 同时写入 globalThis 与 window，保证 `new XxxObserver` 与 `'Xxx' in window` 探测都命中 */
function stubWindowValue(key: string, value: unknown): void {
  const globalRecord = globalThis as unknown as Record<string, unknown>
  const windowRecord = window as unknown as Record<string, unknown>
  const globalHasOwn = Object.prototype.hasOwnProperty.call(globalRecord, key)
  const windowHasOwn = Object.prototype.hasOwnProperty.call(windowRecord, key)
  const previousGlobal = globalRecord[key]
  const previousWindow = windowRecord[key]
  restorers.push(() => {
    if (globalHasOwn) {
      globalRecord[key] = previousGlobal
    } else {
      Reflect.deleteProperty(globalRecord, key)
    }
    if (windowHasOwn) {
      windowRecord[key] = previousWindow
    } else {
      Reflect.deleteProperty(windowRecord, key)
    }
  })
  globalRecord[key] = value
  windowRecord[key] = value
}

/** 记录 observe / disconnect 调用的观察器构造器桩 */
function createObserverMock(): {
  instances: Array<{ observe: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> }>
  MockObserver: new (...args: unknown[]) => unknown
} {
  const instances: Array<{ observe: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> }> = []
  class MockObserver {
    observe = vi.fn()
    disconnect = vi.fn()
    constructor() {
      instances.push(this)
    }
  }
  return { instances, MockObserver }
}

/** 记录 change 监听注册与移除的 MediaQueryList 桩 */
function createMediaQueryList(initial: boolean): {
  list: {
    matches: boolean
    addEventListener: ReturnType<typeof vi.fn>
    removeEventListener: ReturnType<typeof vi.fn>
  }
  emit: (matches: boolean) => void
} {
  let listener: ((event: MediaQueryListEvent) => void) | null = null
  const list = {
    matches: initial,
    addEventListener: vi.fn((type: string, cb: (event: MediaQueryListEvent) => void) => {
      if (type === 'change') {
        listener = cb
      }
    }),
    removeEventListener: vi.fn((type: string, cb: (event: MediaQueryListEvent) => void) => {
      if (type === 'change' && listener === cb) {
        listener = null
      }
    })
  }
  return {
    list,
    emit: (matches: boolean) => {
      listener?.({ matches } as MediaQueryListEvent)
    }
  }
}

/** 构造「可滚动容器 > 内容元素」结构 */
function createScrollableContent(): { container: HTMLElement; content: HTMLElement } {
  const container = document.createElement('div')
  container.style.overflow = 'auto'
  const content = document.createElement('div')
  container.appendChild(content)
  appendToBody(container)
  return { container, content }
}

afterEach(() => {
  appendedElements.splice(0).forEach((element) => element.remove())
  restorers.splice(0).forEach((restore) => restore())
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useEventListener 作用域生命周期', () => {
  it('effectScope 中调用时立即注册，scope.stop() 后移除', () => {
    const callback = vi.fn()
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const scope = effectScope()

    scope.run(() => {
      useEventListener(window, 'click', callback)
    })

    expect(addSpy.mock.calls.filter((call) => call[0] === 'click')).toHaveLength(1)
    window.dispatchEvent(new Event('click'))
    expect(callback).toHaveBeenCalledTimes(1)

    scope.stop()
    expect(removeSpy.mock.calls.filter((call) => call[0] === 'click')).toHaveLength(1)
    window.dispatchEvent(new Event('click'))
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('透传 options 给 addEventListener，scope.stop() 时以同一份 options 移除', () => {
    const callback = vi.fn()
    const options: AddEventListenerOptions = { capture: true, passive: true }
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const scope = effectScope()

    scope.run(() => {
      useEventListener(window, 'click', callback, options)
    })

    expect(addSpy.mock.calls.find((call) => call[0] === 'click')?.[2]).toBe(options)
    scope.stop()
    expect(removeSpy.mock.calls.find((call) => call[0] === 'click')?.[2]).toBe(options)
  })

  it('支持 options.once：首次触发后自动移除，scope.stop() 无害', () => {
    const callback = vi.fn()
    const scope = effectScope()

    scope.run(() => {
      useEventListener(window, 'click', callback, { once: true })
    })

    window.dispatchEvent(new Event('click'))
    window.dispatchEvent(new Event('click'))
    expect(callback).toHaveBeenCalledTimes(1)
    expect(() => scope.stop()).not.toThrow()
  })

  it('支持 useCapture 布尔简写', () => {
    const callback = vi.fn()
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const scope = effectScope()

    scope.run(() => {
      useEventListener(window, 'click', callback, true)
    })

    expect(addSpy.mock.calls.find((call) => call[0] === 'click')?.[2]).toBe(true)
    scope.stop()
    expect(removeSpy.mock.calls.find((call) => call[0] === 'click')?.[2]).toBe(true)
  })

  it('按目标与事件名推导事件对象类型，自定义事件按回调参数推导', () => {
    const el = document.createElement('div')
    const scope = effectScope()

    scope.run(() => {
      useEventListener(window, 'scroll', (ev) => {
        expectTypeOf(ev).toEqualTypeOf<Event>()
      })
      useEventListener(document, 'visibilitychange', (ev) => {
        expectTypeOf(ev).toEqualTypeOf<Event>()
      })
      useEventListener(el, 'click', (ev) => {
        expectTypeOf(ev).toEqualTypeOf<PointerEvent>()
      })
      useEventListener(el, 'custom-event', (ev: CustomEvent<{ id: number }>) => {
        expectTypeOf(ev).toEqualTypeOf<CustomEvent<{ id: number }>>()
      })
    })

    scope.stop()
  })
})

describe('useFps 作用域生命周期', () => {
  it('effectScope 中启动帧循环，scope.stop() 后不再注册新帧', async () => {
    const rafSpy = vi.spyOn(globalThis, 'requestAnimationFrame')
    const scope = effectScope()

    scope.run(() => {
      const { fps } = useFps()
      expect(fps.value).toBe(0)
    })
    expect(rafSpy.mock.calls.length).toBeGreaterThan(0)

    await sleep(20)
    scope.stop()
    const countAtStop = rafSpy.mock.calls.length
    await sleep(80)
    expect(rafSpy.mock.calls.length).toBe(countAtStop)
  })
})

describe('useMediaQuery 作用域生命周期', () => {
  it('effectScope 中立即订阅 change，scope.stop() 后取消订阅', () => {
    const { list, emit } = createMediaQueryList(false)
    vi.spyOn(window, 'matchMedia').mockReturnValue(list as unknown as MediaQueryList)
    const scope = effectScope()
    let match!: Ref<boolean>

    scope.run(() => {
      match = useMediaQuery('(max-width: 768px)').match
    })

    expect(match.value).toBe(false)
    expect(list.addEventListener).toHaveBeenCalledTimes(1)
    expect(list.addEventListener.mock.calls[0][0]).toBe('change')

    emit(true)
    expect(match.value).toBe(true)

    scope.stop()
    expect(list.removeEventListener).toHaveBeenCalledTimes(1)
    expect(list.removeEventListener.mock.calls[0][0]).toBe('change')
    emit(false)
    expect(match.value).toBe(true)
  })
})

describe('useScroll 作用域生命周期', () => {
  it('effectScope + window：scope.stop() 后移除 scroll 监听且回调不再触发', () => {
    const onScroll = vi.fn()
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const scope = effectScope()
    let state!: UseScrollReturn

    scope.run(() => {
      state = useScroll(undefined, { onScroll })
    })

    expect(addSpy.mock.calls.filter((call) => call[0] === 'scroll')).toHaveLength(1)
    window.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)

    scope.stop()
    expect(removeSpy.mock.calls.filter((call) => call[0] === 'scroll').length).toBeGreaterThan(0)
    window.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)
    expect(state.isScrolling.value).toBe(false)
  })

  it('effectScope：scope.stop() 清理静默期定时器且不派发 onStop', () => {
    vi.useFakeTimers()
    const clearSpy = vi.spyOn(globalThis, 'clearTimeout')
    const onStop = vi.fn()
    const scope = effectScope()
    let state!: UseScrollReturn

    scope.run(() => {
      state = useScroll(undefined, { onStop })
    })

    window.dispatchEvent(new Event('scroll'))
    expect(state.isScrolling.value).toBe(true)

    scope.stop()
    expect(state.isScrolling.value).toBe(false)
    expect(state.direction.value).toBeNull()
    expect(clearSpy).toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    expect(onStop).not.toHaveBeenCalled()
  })

  it('effectScope + 元素目标：scope.stop() 后从元素上解绑 scroll 监听', () => {
    const scroller = appendToBody(document.createElement('div'))
    const addSpy = vi.spyOn(scroller, 'addEventListener')
    const removeSpy = vi.spyOn(scroller, 'removeEventListener')
    const onScroll = vi.fn()
    const scope = effectScope()

    scope.run(() => {
      useScroll(scroller, { onScroll })
    })

    expect(addSpy.mock.calls.filter((call) => call[0] === 'scroll')).toHaveLength(1)
    scroller.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)

    scope.stop()
    expect(removeSpy.mock.calls.filter((call) => call[0] === 'scroll').length).toBeGreaterThan(0)
    scroller.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)
  })
})

describe('Observer 组合式函数作用域生命周期', () => {
  it('useMutationObserver：effectScope 中建立观察，scope.stop() 断开', () => {
    const { instances, MockObserver } = createObserverMock()
    stubWindowValue('MutationObserver', MockObserver)
    const element = document.createElement('div')
    const scope = effectScope()

    scope.run(() => {
      useMutationObserver(element, () => {}, { childList: true })
    })

    expect(instances).toHaveLength(1)
    expect(instances[0].observe).toHaveBeenCalledTimes(1)
    expect(instances[0].observe).toHaveBeenCalledWith(element, { childList: true })

    scope.stop()
    expect(instances[0].disconnect).toHaveBeenCalledTimes(1)
  })

  it('useResizeObserver：effectScope 中建立观察，scope.stop() 断开；start / stop 手动控制可重复调用', () => {
    const { instances, MockObserver } = createObserverMock()
    stubWindowValue('ResizeObserver', MockObserver)
    const element = document.createElement('div')
    const scope = effectScope()
    let api!: ReturnType<typeof useResizeObserver>

    scope.run(() => {
      api = useResizeObserver(element, () => {})
    })

    expect(instances).toHaveLength(1)
    expect(instances[0].observe).toHaveBeenCalledWith(element, {})

    api.stop()
    api.stop()
    expect(instances[0].disconnect).toHaveBeenCalledTimes(1)

    api.start()
    expect(instances).toHaveLength(2)
    expect(instances[1].observe).toHaveBeenCalledWith(element, {})

    api.stop()
    expect(instances[1].disconnect).toHaveBeenCalledTimes(1)

    scope.stop()
    expect(instances[1].disconnect).toHaveBeenCalledTimes(1)
  })

  it('useIntersectionObserver：effectScope 中建立观察，scope.stop() 断开', () => {
    const { instances, MockObserver } = createObserverMock()
    stubWindowValue('IntersectionObserver', MockObserver)
    const element = document.createElement('div')
    const scope = effectScope()

    scope.run(() => {
      useIntersectionObserver(element, () => {}, { rootMargin: '0px' })
    })

    expect(instances).toHaveLength(1)
    expect(instances[0].observe).toHaveBeenCalledWith(element)

    scope.stop()
    expect(instances[0].disconnect).toHaveBeenCalledTimes(1)
  })

  it('SSR 无 window 时不实例化观察器', async () => {
    const { instances, MockObserver } = createObserverMock()
    stubWindowValue('ResizeObserver', MockObserver)
    vi.stubGlobal('window', undefined)
    const scope = effectScope()

    scope.run(() => {
      useResizeObserver(document.createElement('div'), () => {})
    })
    await nextTick()
    expect(instances).toHaveLength(0)
    scope.stop()
  })
})

describe('useScrollParent 作用域生命周期', () => {
  it('effectScope + contentRef 初始已有元素：nextTick 后绑定滚动父元素，scope.stop() 后清理', async () => {
    const { container, content } = createScrollableContent()
    const contentRef = ref<HTMLElement | null>(content)
    const onScroll = vi.fn()
    const onCleanup = vi.fn()
    const addSpy = vi.spyOn(container, 'addEventListener')
    const removeSpy = vi.spyOn(container, 'removeEventListener')
    const scope = effectScope()
    let api!: ReturnType<typeof useScrollParent>

    scope.run(() => {
      api = useScrollParent(contentRef, onScroll, { onCleanup })
    })
    await nextTick()

    expect(api.scrollTarget.value).toBe(container)
    expect(addSpy.mock.calls.filter((call) => call[0] === 'scroll')).toHaveLength(1)
    container.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)

    scope.stop()
    expect(removeSpy.mock.calls.filter((call) => call[0] === 'scroll').length).toBeGreaterThan(0)
    expect(onCleanup).toHaveBeenCalled()
    container.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)
  })

  it('effectScope + contentRef 调用后设置：初始 null 不触发 onCleanup，就位绑定、切换重建、置空清理', async () => {
    const first = createScrollableContent()
    const second = createScrollableContent()
    const contentRef = ref<HTMLElement | null>(null)
    const onScroll = vi.fn()
    const onCleanup = vi.fn()
    const scope = effectScope()
    let api!: ReturnType<typeof useScrollParent>

    scope.run(() => {
      api = useScrollParent(contentRef, onScroll, { onCleanup })
    })
    await nextTick()
    expect(onCleanup).not.toHaveBeenCalled()
    expect(api.scrollTarget.value).toBeNull()

    contentRef.value = first.content
    await nextTick()
    expect(api.scrollTarget.value).toBe(first.container)
    expect(onCleanup).toHaveBeenCalledTimes(1)
    first.container.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)

    contentRef.value = second.content
    await nextTick()
    expect(api.scrollTarget.value).toBe(second.container)
    expect(onCleanup).toHaveBeenCalledTimes(2)
    first.container.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(1)
    second.container.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(2)

    contentRef.value = null
    await nextTick()
    expect(api.scrollTarget.value).toBeNull()
    expect(onCleanup).toHaveBeenCalledTimes(3)
    second.container.dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalledTimes(2)

    scope.stop()
  })
})

describe('useFloating 作用域生命周期', () => {
  it('effectScope 中建立同步监听，scope.stop() 后移除 resize 与滚动链监听', async () => {
    const scroller = document.createElement('div')
    scroller.style.overflow = 'auto'
    const panel = document.createElement('div')
    const anchor = document.createElement('span')
    scroller.appendChild(panel)
    scroller.appendChild(anchor)
    appendToBody(scroller)

    const panelRef = ref<HTMLElement | null>(panel)
    const anchorRef = ref<HTMLElement | null>(anchor)
    const containerRef = ref<HTMLElement | null>(scroller)
    const scrollerAdd = vi.spyOn(scroller, 'addEventListener')
    const scrollerRemove = vi.spyOn(scroller, 'removeEventListener')
    const winAdd = vi.spyOn(window, 'addEventListener')
    const winRemove = vi.spyOn(window, 'removeEventListener')
    const scope = effectScope()

    scope.run(() => {
      useFloating(panelRef, { anchor: anchorRef, offsetContainer: containerRef, placement: 'bottomLeft' })
    })
    await nextTick()

    expect(scrollerAdd.mock.calls.some((call) => call[0] === 'scroll')).toBe(true)
    expect(winAdd.mock.calls.some((call) => call[0] === 'resize')).toBe(true)

    scope.stop()
    expect(scrollerRemove.mock.calls.some((call) => call[0] === 'scroll')).toBe(true)
    expect(winRemove.mock.calls.some((call) => call[0] === 'resize')).toBe(true)
  })
})

describe('无 active scope 守卫', () => {
  it('不建立副作用且输出统一格式告警', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const addWinSpy = vi.spyOn(window, 'addEventListener')
    const rafSpy = vi.spyOn(globalThis, 'requestAnimationFrame')
    const mutation = createObserverMock()
    const resize = createObserverMock()
    const intersection = createObserverMock()
    stubWindowValue('MutationObserver', mutation.MockObserver)
    stubWindowValue('ResizeObserver', resize.MockObserver)
    stubWindowValue('IntersectionObserver', intersection.MockObserver)
    const { list } = createMediaQueryList(false)
    vi.spyOn(window, 'matchMedia').mockReturnValue(list as unknown as MediaQueryList)
    const element = document.createElement('div')

    useEventListener(window, 'click', () => {})
    const { fps } = useFps()
    const { match } = useMediaQuery('(max-width: 768px)')
    const mutationApi = useMutationObserver(element, () => {})
    const resizeApi = useResizeObserver(element, () => {})
    const intersectionApi = useIntersectionObserver(element, () => {})
    const scrollState = useScroll()
    const contentRef = ref<HTMLElement | null>(element)
    const onCleanup = vi.fn()
    const scrollParentApi = useScrollParent(contentRef, () => {}, { onCleanup })

    mutationApi.start()
    mutationApi.stop()
    resizeApi.start()
    resizeApi.stop()
    intersectionApi.start()
    intersectionApi.stop()
    scrollState.start()
    scrollState.stop()
    scrollParentApi.observeScroll()
    scrollParentApi.cleanup()

    expect(fps.value).toBe(0)
    expect(match.value).toBe(false)
    expect(scrollState.atLeft.value).toBe(true)
    expect(scrollState.atTop.value).toBe(true)
    expect(scrollParentApi.scrollTarget.value).toBeNull()
    expect(onCleanup).not.toHaveBeenCalled()
    expect(addWinSpy.mock.calls.filter((call) => call[0] === 'click')).toHaveLength(0)
    expect(addWinSpy.mock.calls.filter((call) => call[0] === 'scroll')).toHaveLength(0)
    expect(addWinSpy.mock.calls.filter((call) => call[0] === 'resize')).toHaveLength(0)
    expect(rafSpy).not.toHaveBeenCalled()
    expect(list.addEventListener).not.toHaveBeenCalled()
    expect(mutation.instances).toHaveLength(0)
    expect(resize.instances).toHaveLength(0)
    expect(intersection.instances).toHaveLength(0)

    const messages = warnSpy.mock.calls.map((args) => String(args[0]))
    const names = [
      'useEventListener',
      'useFps',
      'useMediaQuery',
      'useMutationObserver',
      'useResizeObserver',
      'useIntersectionObserver',
      'useScroll',
      'useScrollParent'
    ]
    names.forEach((name) => {
      expect(messages).toContain(`[vue-amazing-ui] ${name}: 需在组件 setup 或 effectScope() 内调用，已跳过副作用注册`)
    })
  })
})
