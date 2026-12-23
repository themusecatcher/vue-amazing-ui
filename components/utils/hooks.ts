import {
  ref,
  getCurrentInstance,
  onMounted,
  onBeforeUpdate,
  computed,
  reactive,
  useSlots,
  Text,
  Comment,
  onScopeDispose,
  getCurrentScope
} from 'vue'
import type { InjectionKey, Ref, ComputedRef, Reactive, VNode } from 'vue'
import { log } from './log'

/**
 * 通用组合式函数集合（与具体组件解耦，可独立复用）
 *
 * 覆盖挂载态查询、浏览器能力探测、事件监听托管、FPS / 媒体查询 / 视口宽度、插槽存在性判定、
 * 注入链解析、主题注入与波纹动画状态；带外部资源的副作用在调用时注册、随 effect scope 停止
 * （组件卸载 / effectScope().stop()）清理。
 */

/**
 * 作用域守卫：需要随 effect scope 自动清理的副作用只能建立在 active scope 内
 *
 * 组件 setup 与 effectScope().run() / Pinia setup store 均存在 active scope；
 * 无 scope 时跳过副作用注册并告警，避免注册后无人清理造成泄漏。
 *
 * @param name - 工具名（用于告警前缀）
 * @returns 当前是否存在 active scope
 */
export function ensureActiveScope(name: string): boolean {
  if (getCurrentScope()) {
    return true
  }
  log('warn', name, '需在组件 setup 或 effectScope() 内调用，已跳过副作用注册')
  return false
}

/**
 * 组合式函数：判断组件是否已挂载
 *
 * 用于需要区分「挂载前 / 挂载后」的场景（如依赖真实 DOM 的测量、异步分支）。
 *
 * @returns 挂载完成标志（初始 false，`onMounted` 后为 true）
 */
export function useMounted(): Ref<boolean> {
  const isMounted = ref(false)
  // 获取当前组件的实例
  const instance = getCurrentInstance()
  if (instance) {
    onMounted(() => {
      isMounted.value = true
    }, instance)
  }
  return isMounted
}
/**
 * 组合式函数：探测某项能力是否可用
 *
 * 直接对 `callback` 结果求值并转为布尔值，不等待挂载；调用方仍需自行判断浏览器对象存在性
 * （SSR / Node 下无 `window` / `document`，callback 应返回 `false` 而非裸访问抛错）。
 *
 * @param callback - 探测函数，返回是否可用
 * @returns 探测结果的计算属性
 */
export function useSupported(callback: () => unknown): ComputedRef<boolean> {
  return computed(() => Boolean(callback()))
}
/**
 * 组合式函数：随 effect scope 自动管理事件监听
 *
 * 调用时 `addEventListener`，作用域销毁（组件卸载 / `effectScope().stop()`）时 `removeEventListener`，
 * 避免监听残留导致内存泄漏；无 active scope 时告警并跳过注册。
 * 注意：入参须为监听目标对象本身，不支持 CSS 选择器字符串。
 *
 * @param target - 事件目标（DOM 元素 / Window / Document 等）
 * @param event - 事件名
 * @param listener - 事件监听函数（同 `addEventListener` 的 `listener` 回调形态）
 * @param options - `addEventListener` 的第三个参数（`AddEventListenerOptions | boolean`），如 `{ passive: true }` / `{ capture: true }`；注册与注销共用同一份参数，默认 `undefined`
 * @remarks 目标为 `Window` / `Document` / `HTMLElement` 且事件名命中映射表时推导事件对象类型；映射表外的自定义事件可按回调参数类型显式标注
 */
export function useEventListener<K extends keyof WindowEventMap>(
  target: Window,
  event: K,
  listener: (this: Window, ev: WindowEventMap[K]) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener<K extends keyof DocumentEventMap>(
  target: Document,
  event: K,
  listener: (this: Document, ev: DocumentEventMap[K]) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  event: K,
  listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener<E extends Event = Event>(
  target: HTMLElement | Window | Document,
  event: string,
  listener: (ev: E) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener(
  target: HTMLElement | Window | Document,
  event: string,
  listener: Function,
  options?: AddEventListenerOptions | boolean
): void {
  if (!target || !ensureActiveScope('useEventListener')) {
    return
  }
  const eventListener = listener as EventListenerOrEventListenerObject
  target.addEventListener(event, eventListener, options)
  onScopeDispose(() => target.removeEventListener(event, eventListener, options))
}
/**
 * 组合式函数：实时统计浏览器 FPS
 *
 * 每累计 10 帧计算一次平均帧率；客户端调用时即启动帧循环（须在组件 setup 或 `effectScope` 内调用），
 * 随作用域销毁取消，避免循环永久自我续期；SSR / 无 `requestAnimationFrame` 环境不启动，`fps` 恒为 0。
 *
 * @returns 当前 FPS（初始 0）
 */
export function useFps(): { fps: Ref<number> } {
  const fps = ref<number>(0)
  const frameCount = ref<number>(0)
  let lastTime = 0
  let rafId: number | null = null // 当前帧请求 ID，用于作用域销毁时取消帧回调
  let stopped = false // 已停止标志：作用域销毁后阻止续帧
  const every = 10 // 每 10 帧统计一次，避免逐帧计算带来的抖动
  const calculateFrameRate = (currentTime: number) => {
    if (stopped) return
    frameCount.value++
    if (frameCount.value >= every) {
      // 每 every 帧进行一次 FPS 计算
      const timeDiff = currentTime - lastTime
      fps.value = Math.round(1000 / (timeDiff / every))
      lastTime = currentTime
      frameCount.value = 0
    }
    rafId = requestAnimationFrame(calculateFrameRate)
  }
  // SSR / 无 rAF 环境合法降级：不启动帧循环，fps 恒为 0
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') {
    return { fps }
  }
  if (!ensureActiveScope('useFps')) {
    return { fps }
  }
  lastTime = performance.now()
  rafId = requestAnimationFrame(calculateFrameRate)
  // 作用域销毁时取消帧回调，否则该循环会永久自我续期，并持续持有 fps / frameCount 等状态
  onScopeDispose(() => {
    stopped = true
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  })
  // 返回帧率状态
  return { fps }
}
/**
 * 组合式函数：响应式媒体查询
 *
 * 客户端调用时即订阅 `change` 事件并随作用域销毁取消订阅；SSR 下 `match` 初始为 `false` 且不订阅；
 * 客户端无 active scope 时开发期告警且不订阅。
 *
 * @param mediaQuery - 媒体查询字符串（如 `'(max-width: 768px)'`），为空或非法时抛错
 * @returns `match` 表示当前是否命中该查询条件
 */
export function useMediaQuery(mediaQuery: string): { match: Ref<boolean> } {
  // 检查传入的mediaQuery参数是否为空或非法
  if (!mediaQuery || typeof mediaQuery !== 'string' || mediaQuery.trim() === '') {
    throw new Error('Invalid mediaQuery parameter. It must be a non-empty string.')
  }
  // SSR（Node）环境无 window，mediaQueryList 为 null，match 取 false；浏览器端初始值与原来一致
  const mediaQueryList = typeof window !== 'undefined' ? window.matchMedia(mediaQuery) : null
  const match = ref(mediaQueryList?.matches ?? false)
  if (!mediaQueryList) {
    return { match }
  }
  if (!ensureActiveScope('useMediaQuery')) {
    return { match }
  }
  /** 处理媒体查询状态改变的事件 */
  const updateChange = (e: MediaQueryListEvent) => {
    match.value = e.matches // 一个布尔值，如果当前 document 与媒体查询列表相匹配，则返回 true，否则返回 false
  }
  mediaQueryList.addEventListener('change', updateChange)
  onScopeDispose(() => {
    mediaQueryList.removeEventListener('change', updateChange)
  })
  return { match }
}
/**
 * 组合式函数：响应式获取视口宽度（`window.innerWidth`）
 *
 * 供按断点切换配置的组件（如 Avatar / Row / Col）使用；SSR（Node）下初始值为 0，
 * resize 监听在调用时注册、随作用域销毁移除。
 *
 * @returns 视口宽度
 */
export function useWindowWidth(): Ref<number> {
  // SSR（Node）环境无 window，取 0；浏览器端初始值与原来一致
  const width = ref<number>(typeof window !== 'undefined' ? window.innerWidth : 0)
  const updateWidth = (): void => {
    width.value = window.innerWidth
  }
  // 实参 window 在 setup 期求值，SSR（Node）下必须先判断存在性再调用
  if (typeof window !== 'undefined') {
    useEventListener(window, 'resize', updateWidth)
  }
  return width
}
/**
 * 组合式函数：探测浏览器是否支持指定的 addEventListener 选项
 *
 * 原理：在 options 上以 getter 定义目标选项，浏览器读取该项时即置为「支持」
 * （老浏览器把第三个参数当作布尔值，不会读取选项，故保持 false）。
 *
 * SSR（`Node`）环境无 `window`，能力探测无意义，直接返回 `false`。
 *
 * @param option - 待探测的选项名：`'capture'` / `'once'` / `'passive'` / `'signal'`
 * @returns `isSupported` 表示是否支持该选项
 */
export function useOptionsSupported(option: 'capture' | 'once' | 'passive' | 'signal'): { isSupported: Ref<boolean> } {
  const isSupported = ref<boolean>(false) // 浏览器是否支持 options 参数
  // SSR（Node）环境无 window：探测无意义，显式返回 false，不靠异常兜底
  if (typeof window === 'undefined') {
    return { isSupported }
  }
  try {
    const options = {
      get [option]() {
        // 浏览器仅在真正读取该选项时才触发 getter（老浏览器只把它当布尔值），故此处置为支持
        isSupported.value = true
        return false
      }
    }
    // 注册与移除必须引用同一个监听函数，否则 removeEventListener 无法匹配，会残留空监听
    const testListener = () => null
    window.addEventListener('test', testListener, options)
    window.removeEventListener('test', testListener, options)
  } catch {
    // 老浏览器不读 getter（保持 false）；环境对 options 更严格时也不应影响调用方
    isSupported.value = false
  }
  return { isSupported }
}
/**
 * 组合式函数：判断插槽是否「真的渲染了内容」
 *
 * 判定以「实际调用插槽并检查返回的 vnode」为准，可识别「已提供但渲染为空」的插槽；
 * 探测时以空对象作为作用域参数，插槽内抛错按「已提供」处理。
 *
 * **时效性**：`slots` 与 `attrs` 同级，是官方明确不响应式的普通对象，`computed` 追踪不到
 * 它的增删（vuejs/core#6202 的结论）。故在更新前比对插槽名集合，集合变化时自增版本号让
 * 探测重算 —— 这是官方 `ref` + `onBeforeUpdate` workaround 的轻量变体，避免每次更新都重新探测。
 *
 * **边界**：
 * - 作用域插槽以空对象探测：渲染内容若依赖作用域参数（如只输出 `scope.label` 文本），
 *   可能被判为「未渲染内容」。此类插槽（含渲染委托型，如返回入参 vnode）请直接按
 *   `slots.xxx` 是否存在判断，不要经过本函数；若仍需精确判定渲染期内容，
 *   请在渲染函数里调用一次 `renderSlot` 复用同一批 vnode。
 * - 插槽内组件自身渲染为 `null` 时无法识别，按「已提供」处理。
 *
 * @param slotsName - 插槽名或插槽名数组，默认 `'default'`
 * @returns 单个名称 → 该插槽是否存在的计算属性；名称数组 → 以插槽名为键的 reactive 映射
 */
type SlotsExistResult<T extends string | string[]> = T extends string
  ? ComputedRef<boolean>
  : Reactive<Record<string, boolean>>
export function useSlotsExist<T extends string | string[] = 'default'>(slotsName: T): SlotsExistResult<T> {
  const slots = useSlots() // 获取当前组件的所有插槽
  // 插槽对象非响应式：仅在插槽名集合变化时让探测失效，避免每次更新都重新调用插槽
  const slotsVersion = ref<number>(0)
  let prevSlotKeys = Object.keys(slots).join(',')
  onBeforeUpdate(() => {
    const nextSlotKeys = Object.keys(slots).join(',')
    if (nextSlotKeys === prevSlotKeys) {
      return
    }
    prevSlotKeys = nextSlotKeys
    slotsVersion.value += 1
  })
  /** 检查特定名称的插槽是否存在且不为空 */
  const checkSlotsExist = (slotName: string): boolean => {
    slotsVersion.value // 建立依赖：插槽集合变化后重新探测
    const slot = slots[slotName]
    if (slot === undefined) {
      return false
    }
    // 必须实际调用一次插槽才能拿到 vnode，进而判断「是否真的渲染了内容」
    let slotsContent: VNode[] | undefined
    try {
      // 作用域参数在模板插槽的形参位置解构，空对象探测也可能因访问嵌套属性而抛错；
      // 能抛错即说明插槽已被提供，按「存在」处理（探测失败不等同于未提供）
      slotsContent = slot({})
    } catch {
      return true
    }
    const checkExist = (slotContent: VNode): boolean => {
      if (slotContent.type === Comment) {
        return false
      }
      if (Array.isArray(slotContent.children) && !slotContent.children.length) {
        return false
      }
      if (slotContent.type !== Text) {
        return true
      }
      return typeof slotContent.children === 'string' ? slotContent.children.trim() !== '' : false
    }
    if (slotsContent?.length) {
      return slotsContent.some((slotContent: VNode) => {
        return checkExist(slotContent)
      })
    }
    return false
  }
  if (Array.isArray(slotsName)) {
    const slotsExist: Record<string, ComputedRef<boolean>> = {}
    slotsName.forEach((slotName: string) => {
      // 将一个 ref 赋值给一个 reactive 属性时，该 ref 会自动解包，故对外类型为 boolean
      slotsExist[slotName] = computed(() => checkSlotsExist(slotName))
    })
    return reactive(slotsExist) as unknown as SlotsExistResult<T>
  } else {
    return computed(() => checkSlotsExist(slotsName)) as SlotsExistResult<T>
  }
}
/**
 * 沿组件实例链查找注入值所需的最小字段
 *
 * `provides` 属 Vue 内部实现（未出现在公开的 `ComponentInternalInstance` 类型上），
 * 但自 Vue 3.0 起结构稳定，且 `inject()` 内部正是读取该字段，故此处显式断言。
 */
interface ProvidesChainInstance {
  provides?: Record<PropertyKey, unknown> | null
  parent: ProvidesChainInstance | null
}
/**
 * 沿组件实例链解析注入值（不经过 `inject()`）
 *
 * **为什么不能直接用 `inject()`**
 *
 * `inject()` 内部是「二选一且不回退」：
 *
 * ```js
 * // @vue/runtime-core: inject()（简化示意）
 * const provides = currentApp
 *   ? currentApp._context.provides // currentApp 非空：只翻宿主 app 的 app 级 provides
 *   : instance.parent.provides     // 否则：沿组件链往上找
 * if (provides && key in provides) return provides[key]
 * return defaultValue            // 这条岔路翻不到，就到此为止，不再回头
 * ```
 *
 * 而 `currentApp` 只在 `app.runWithContext(fn)` 执行 `fn` 期间被临时指向该 app；
 * vue-router 4.6 正是用它执行导航守卫（`beforeEach` / `beforeRouteEnter` / `afterEach`）。
 * 于是官方推荐在守卫里调用的 `createDiscreteApi()` 踩中此坑：其内部提取器虽位于
 * `<XxxProvider>` 之内，`inject()` 却因 `currentApp` 非空而改道去翻**宿主 app** 的
 * **app 级** `provides`；而组件库的注入 key 由各 Provider 在**组件级** `provide`，
 * 那里没有 → 返回默认值 `null` → `useXxx()` 抛错。
 *
 * **为什么「翻错地方」等于「必定找不到」**
 *
 * ```text
 * app._context.provides      ← 全 app 唯一，Object.create(null)，只装 app.provide() 的
 *         ▲ 原型
 * 根组件实例.provides
 *         ▲ 原型
 * …中间各层组件的 provides…
 *         ▲ 原型
 * <XxxProvider>.provides     ← 组件库的注入 key 在这一层
 *         ▲ 原型
 * 提取器组件.provides         ← 查找起点
 * ```
 *
 * 组件实例的 `provides` 以 app 级 `provides` 为**最顶层原型**，可见性是单行道：
 * 组件看得见 app 级，app 级看不见任何组件级。故 `inject()` 一旦被改道到 app 级，
 * 便无法回头命中组件级 —— 与 `<XxxProvider>` 是否写在 `App.vue` 中无关。
 *
 * **本函数的做法**
 *
 * 只读 `instance.provides`（原型链已含祖先组件级与 app 级 `provides`，是 `inject()`
 * 正常路径可见范围的超集），必要时沿 `instance.parent` 兜底上溯，且**完全不看
 * `currentApp`**，从而始终命中提取器自己那条链上的 `<XxxProvider>`。
 *
 * ⚠️ 依赖 `getCurrentInstance()`：只能在 `setup` 同步执行期调用。挂载后（`onMounted` 回调、
 * 异步分支、事件处理等）调用会因当前实例为空而返回 `undefined`，且**不告警** —— 需要延迟读取时，
 * 应在 `setup` 期先取值再在闭包中使用。
 *
 * 组件库内部使用：注入协议属内部实现，不对外导出、不承诺 API 稳定性。
 *
 * @param key - 注入键
 * @returns 命中返回注入值，未命中返回 undefined
 */
export function injectFromChain<T>(key: InjectionKey<T>): T | undefined {
  let instance = getCurrentInstance() as unknown as ProvidesChainInstance | null
  while (instance) {
    const provides = instance.provides
    if (provides && key in provides) {
      return provides[key] as T
    }
    instance = instance.parent
  }
  return undefined
}
/**
 * 组合式函数：水波纹动画状态（Material 风格的点击 / 选中涟漪）
 *
 * `wave` 驱动 `va-<组件短名>-wave-active` 类；`waveKey` 作为波纹节点的 `key`，每次 `startWave` 递增一次。
 * **不能只切类名**：摘类与挂类落在同一帧，浏览器不会重启动画，连点会静默失效（靠 `key` 重建节点）。
 * 波纹由选中态驱动（无需连点重播）的组件可不绑定 `waveKey`。
 *
 * 扩散与淡出时长不同：`endWave` 只在淡出结束时复位，扩散结束即摘类会截断淡出；
 * 扩散动画名在组件内为 `va-<组件短名>-wave-spread`；同时兼容无前缀的 `waveSpread` 命名，
 * 故按后缀 / 前缀判定而非全等。
 *
 * @returns 波纹标志、节点 key 与启停方法
 */
export function useWave(): {
  wave: Ref<boolean>
  waveKey: Ref<number>
  startWave: () => void
  endWave: (e?: AnimationEvent) => void
} {
  const wave = ref<boolean>(false)
  const waveKey = ref<number>(0)
  function startWave(): void {
    wave.value = true
    waveKey.value += 1
  }
  function endWave(e?: AnimationEvent): void {
    // 扩散段先结束，此时复位会截断淡出；兼容组件作用域名与无前缀旧命名两种形态
    const animationName = e?.animationName ?? ''
    if (animationName.startsWith('waveSpread') || animationName.endsWith('-wave-spread')) {
      return
    }
    wave.value = false
  }
  return { wave, waveKey, startWave, endWave }
}
