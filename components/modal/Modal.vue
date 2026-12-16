<script lang="ts">
// 本块为模块级作用域（仅在模块加载时执行一次），用于创建跨组件实例共享的单例。
// 鼠标点击位置必须在模块加载时就开始捕获：createDiscreteApi（setup 外调用）的首次点击，
// 组件实例尚未 mount，若把监听放在 onMounted 中，该次点击会丢失、展开动画退回中心。
// 该变量仅在事件回调与动画钩子中读写，不参与渲染，故无需响应式。
let mousePosition: { x: number; y: number } | null = null
// 点击时效窗口 100ms：仅点击后短窗口内打开才从鼠标位置展开，
// 异步 / 代码方式打开（窗口已过期）退化为中心展开，避免沿用早已失效的点击坐标
const CLICK_EXPIRE = 100
let expireTimer: ReturnType<typeof setTimeout> | null = null
function getClickPosition(e: MouseEvent): void {
  mousePosition = {
    x: e.clientX, // 相对于浏览器视口左上角的 X 坐标，不随页面滚动而改变
    y: e.clientY // 相对于浏览器视口左上角的 Y 坐标，不随页面滚动而改变
  }
  // 以最后一次点击为准重启计时
  if (expireTimer) {
    clearTimeout(expireTimer)
  }
  expireTimer = setTimeout(() => {
    mousePosition = null
    expireTimer = null
  }, CLICK_EXPIRE)
}
// 第三参用布尔值 true，等价于 { capture: true }：省去 options 特性检测且兼容旧浏览器
if (typeof document !== 'undefined') {
  document.addEventListener('click', getClickPosition, true)
}
</script>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick, createTextVNode, h, Fragment, provide } from 'vue'
import type { VNode, CSSProperties } from 'vue'
import { themeTeleportKey } from 'components/config-provider/context'
import Button, { type ButtonProps } from 'components/button'
import Scrollbar, { type ScrollbarProps } from 'components/scrollbar'
import ModalRenderHost from './ModalRenderHost'
import {
  createKeyGenerator,
  injectFromChain,
  lockScroll,
  renderContentToVNode,
  trapTabFocus,
  useZIndex,
  zIndexContainerOpenKey,
  FLOATING_LAYER_Z_INDEX,
  log
} from 'components/utils'
import type { MountElement } from 'components/utils'
/** 内容支持的三种形态：纯文本、已构造的 VNode、返回 VNode 的渲染函数 */
export type ContentType = string | VNode | (() => VNode)
/** 按钮回调：返回 false 或 Promise reject 时阻止关闭，其余情况（含 Promise resolve）自动关闭 */
export type ModalCallback = () => unknown | Promise<unknown>
export interface Props {
  width?: string | number // 模态框宽度，单位 px
  height?: string | number // 内容区高度，单位 px，默认自适应内容高度
  icon?: VNode | (() => VNode) // 自定义图标；插槽形态请用 #icon
  title?: ContentType // 模态框标题
  titleClass?: string // 自定义标题类名
  titleStyle?: CSSProperties // 自定义标题样式
  content?: ContentType // 模态框内容
  contentClass?: string // 自定义内容类名
  contentStyle?: CSSProperties // 自定义内容样式
  scrollbarProps?: ScrollbarProps // Scrollbar 组件属性配置，用于设置内容滚动条的样式
  bodyClass?: string // 自定义弹窗卡片（.va-modal-body-wrap）类名，用于定制背景 / 圆角 / 阴影等外观
  bodyStyle?: CSSProperties // 自定义弹窗卡片（.va-modal-body-wrap）样式，用于定制背景 / 圆角 / 阴影等外观
  cancelText?: string // 取消按钮文字
  cancelProps?: ButtonProps // 取消按钮 props 配置，参考 Button 组件 Props
  okText?: string // 确认按钮文字
  okType?: 'default' | 'reverse' | 'primary' | 'danger' | 'dashed' | 'text' | 'link' // 确认按钮类型
  okProps?: ButtonProps // 确认按钮 props 配置，优先级高于 okType，参考 Button 组件 Props
  noticeText?: string // 通知按钮文字
  noticeProps?: ButtonProps // 通知按钮 props 配置，参考 Button 组件 Props
  footer?: boolean | (() => VNode) // 是否显示底部按钮区：false 隐藏；true 渲染内置按钮组；函数则完全自定义；插槽形态请用 #footer
  closable?: boolean // 是否显示右上角关闭按钮
  closeIcon?: VNode | (() => VNode) // 自定义关闭图标，prop 支持 VNode / 渲染函数；插槽形态请用 #closeIcon
  closeFocusable?: boolean // 关闭按钮是否可聚焦，关闭后不参与 Tab 序列
  renderBeforeOpen?: boolean // 首次打开前是否渲染内容（关闭懒渲染）
  destroyOnClose?: boolean // 关闭时是否销毁 Modal 里的子元素
  centered?: boolean // 是否水平垂直居中，否则固定高度水平居中
  top?: string | number // 固定高度水平居中时，距顶部高度，仅当 center: false 时生效，单位 px
  transformOrigin?: 'mouse' | 'center' // 模态框动画出现的位置
  confirmLoading?: boolean // 确认按钮 loading
  blockScroll?: boolean // 是否在打开模态框时禁用背景滚动
  keyboard?: boolean // 是否支持键盘 esc 关闭
  mask?: boolean // 是否展示遮罩
  maskClosable?: boolean // 点击蒙层是否允许关闭
  maskClass?: string // 自定义蒙层类名
  maskStyle?: CSSProperties // 自定义蒙层样式
  wrapClass?: string // 自定义外层容器（.va-modal-wrap）类名，多实例同时打开时以栈顶为准
  wrapStyle?: CSSProperties // 自定义外层容器（.va-modal-wrap）样式，多实例同时打开时以栈顶为准
  containerClass?: string // 自定义弹窗定位层（.va-modal-container）类名，用于覆盖 width / top / zIndex 等定位表现
  containerStyle?: CSSProperties // 自定义弹窗定位层（.va-modal-container）样式，优先级高于 width / top / zIndex 等内置样式；定制背景 / 圆角 / 阴影等卡片外观请用 bodyClass / bodyStyle
  zIndex?: number // 模态框层级，遮罩取该值，弹窗取该值 + 10；未传时使用默认层级（遮罩 1000 / 弹窗 1010），或由 ConfigProvider 的 baseZIndex 分配
  autoFocusButton?: 'ok' | 'cancel' // 打开时自动聚焦的按钮。Esc 监听绑定在弹窗主体上，必须聚焦到弹窗内才会响应
  focusTriggerAfterClose?: boolean // 关闭后是否将焦点归还给触发元素
  modalRender?: (arg: { originVNode: VNode }) => VNode // 自定义渲染弹窗内容，常用于包裹拖拽逻辑
  afterClose?: () => void // 完全关闭（离场动画结束）后的回调
  onEsc?: (e: KeyboardEvent) => void // 按下 Esc 键的回调，无论是否允许关闭都会触发
  onMaskClick?: (e: MouseEvent) => void // 点击遮罩的回调，无论是否允许关闭都会触发
  to?: string | MountElement // 弹窗容器挂载的节点，可选：元素标签名 (例如 'body') 或者元素本身
  open?: boolean // (v-model) 模态框是否可见，声明式用法下生效
}
export interface ModalSlots {
  icon?: () => VNode[] // 自定义图标
  title?: () => VNode[] // 自定义标题
  default?: () => VNode[] // 自定义内容
  footer?: () => VNode[] // 自定义底部区域
  closeIcon?: () => VNode[] // 自定义关闭图标
  // #modalRender 在模板中没有对应的 <slot> 渲染位：内容经脚本读取后作为渲染
  // 回调注入 ModalRenderHost，故必须在此声明，使用方模板才能获得 { originVNode } 参数类型
  modalRender?: (arg: { originVNode: VNode }) => VNode[]
}

export interface ModalOptions {
  width?: string | number // 模态框宽度，单位 px
  height?: string | number // 内容区高度，单位 px，默认自适应内容高度
  icon?: VNode | (() => VNode) // 自定义图标
  title?: ContentType // 模态框标题
  titleClass?: string // 自定义标题类名
  titleStyle?: CSSProperties // 自定义标题样式
  content?: ContentType // 模态框内容
  contentClass?: string // 自定义内容类名
  contentStyle?: CSSProperties // 自定义内容样式
  scrollbarProps?: ScrollbarProps // Scrollbar 组件属性配置，用于设置内容滚动条的样式
  bodyClass?: string // 自定义弹窗卡片（.va-modal-body-wrap）类名，用于定制背景 / 圆角 / 阴影等外观
  bodyStyle?: CSSProperties // 自定义弹窗卡片（.va-modal-body-wrap）样式，用于定制背景 / 圆角 / 阴影等外观
  showCancel?: boolean // 是否显示取消按钮，仅 confirm / erase 双按钮形态生效，默认 true；其余形态该配置不生效
  cancelText?: string // 取消按钮文字
  cancelProps?: ButtonProps // 取消按钮 props 配置，参考 Button 组件 Props
  okText?: string // 确认按钮文字
  okType?: 'default' | 'reverse' | 'primary' | 'danger' | 'dashed' | 'text' | 'link' // 确认按钮类型
  okProps?: ButtonProps // 确认按钮 props 配置，优先级高于 okType，参考 Button 组件 Props
  noticeText?: string // 通知按钮文字
  noticeProps?: ButtonProps // 通知按钮 props 配置，参考 Button 组件 Props
  footer?: boolean | (() => VNode) // 底部按钮区，false 隐藏，传函数则完全自定义；create() 调用默认 false，其余默认 true
  closable?: boolean // 是否显示右上角关闭按钮，默认 false，需要时显式开启
  closeIcon?: VNode | (() => VNode) // 自定义关闭图标
  closeFocusable?: boolean // 关闭按钮是否可聚焦，关闭后不参与 Tab 序列
  destroyOnClose?: boolean // 关闭时是否销毁 Modal 里的子元素，命令式调用默认 true
  centered?: boolean // 是否水平垂直居中，否则固定高度水平居中
  top?: string | number // 固定高度水平居中时，距顶部高度，仅当 center: false 时生效，单位 px
  transformOrigin?: 'mouse' | 'center' // 模态框动画出现的位置
  blockScroll?: boolean // 是否在打开模态框时禁用背景滚动
  keyboard?: boolean // 是否支持键盘 esc 关闭
  mask?: boolean // 是否展示遮罩
  maskClosable?: boolean // 点击蒙层是否允许关闭
  maskClass?: string // 自定义蒙层类名
  maskStyle?: CSSProperties // 自定义蒙层样式
  wrapClass?: string // 自定义外层容器（.va-modal-wrap）类名，多实例同时打开时以栈顶为准
  wrapStyle?: CSSProperties // 自定义外层容器（.va-modal-wrap）样式，多实例同时打开时以栈顶为准
  containerClass?: string // 自定义弹窗定位层（.va-modal-container）类名，用于覆盖 width / top / zIndex 等定位表现
  containerStyle?: CSSProperties // 自定义弹窗定位层（.va-modal-container）样式，优先级高于 width / top / zIndex 等内置样式；定制背景 / 圆角 / 阴影等卡片外观请用 bodyClass / bodyStyle
  zIndex?: number // 单实例层级，遮罩取该值，弹窗取该值 + 10；未传时回退到组件级 zIndex，再回退到默认层级（1000 / 1010）或 ConfigProvider 的 baseZIndex 分配
  autoFocusButton?: 'ok' | 'cancel'
  focusTriggerAfterClose?: boolean // 关闭后是否将焦点归还给触发元素
  modalRender?: (arg: { originVNode: VNode }) => VNode // 自定义渲染弹窗内容
  afterClose?: () => void // 完全关闭（离场动画结束）后的回调
  // 下列回调返回 false 或 Promise reject 时阻止关闭，其余情况（含 Promise resolve）自动关闭
  onKnow?: ModalCallback // 点击知道了按钮的回调，返回 Promise 时按钮保持 loading 直至其结束
  onOk?: ModalCallback // 点击确认按钮的回调，返回 Promise 时按钮保持 loading 直至其结束
  onCancel?: ModalCallback // 点击遮罩层、Esc 键或取消按钮的回调
  onEsc?: (e: KeyboardEvent) => void // 按下 Esc 键的回调，无论是否允许关闭都会触发
  onMaskClick?: (e: MouseEvent) => void // 点击遮罩的回调，无论是否允许关闭都会触发
}
export interface ModalUpdate extends ModalOptions {
  mode?: Mode // 切换弹窗类型，进而决定内置图标与按钮组
  loading?: boolean // 手动控制按钮 loading，供外部异步流程驱动
}
export interface ModalReactive extends ModalOptions {
  readonly key: string // 该弹窗的唯一标识
  destroy: () => void // 关闭该弹窗
  update: (options: ModalUpdate) => void // 更新该弹窗；mode 可切换弹窗类型与内置图标
  show: () => void // 重新打开该弹窗；实例已被销毁（destroyOnClose: true 且离场结束）时调用无效
}
/** custom 为完全自定义形态：不渲染内置图标与按钮组，交由 icon / footer 自行组合 */
export type Mode = 'info' | 'success' | 'error' | 'warning' | 'confirm' | 'erase' | 'custom'

// 主题转发：弹窗 Teleport 到 body，作用域变量写在包裹元素上时由 Provider 下发过来
const teleportTheme = injectFromChain(themeTeleportKey) ?? null
const teleportThemeVars = computed<CSSProperties>(() => (teleportTheme?.value?.vars as CSSProperties) ?? {})
const teleportThemeMode = computed(() => teleportTheme?.value?.mode)
const props = withDefaults(defineProps<Props>(), {
  width: 420,
  height: 'auto',
  icon: undefined,
  title: undefined,
  titleClass: undefined,
  titleStyle: () => ({}),
  content: undefined,
  contentClass: undefined,
  contentStyle: () => ({}),
  scrollbarProps: () => ({}),
  bodyClass: undefined,
  bodyStyle: () => ({}),
  cancelText: '取消',
  cancelProps: () => ({}),
  okText: '确定',
  okType: 'primary',
  okProps: () => ({}),
  noticeText: '知道了',
  noticeProps: () => ({}),
  footer: true,
  closable: false,
  closeIcon: undefined,
  closeFocusable: true,
  renderBeforeOpen: false,
  destroyOnClose: false,
  centered: false,
  top: 100,
  transformOrigin: 'mouse',
  confirmLoading: false,
  blockScroll: true,
  keyboard: true,
  mask: true,
  maskClosable: true,
  maskClass: undefined,
  maskStyle: () => ({}),
  wrapClass: undefined,
  wrapStyle: () => ({}),
  containerClass: undefined,
  containerStyle: () => ({}),
  zIndex: undefined,
  autoFocusButton: 'ok',
  focusTriggerAfterClose: true,
  modalRender: undefined,
  afterClose: undefined,
  onEsc: undefined,
  onMaskClick: undefined,
  to: 'body',
  open: false
})
// 仅 `#modalRender` 需在渲染期产出 vnode（渲染委托型作用域插槽），故保留 `defineSlots` 返回值
const slots = defineSlots<ModalSlots>()

// 根节点是 Teleport，属性无法自动透传（Vue 会对 teleport 根告警并丢弃 class / style），
// 故关闭自动继承并显式绑定到最外层容器，保持与 2.7.0 之前一致的行为
defineOptions({ inheritAttrs: false })
// 声明式实例的固定标识：由 props.open 驱动，与命令式实例共用同一渲染管线
const DECLARATIVE_KEY = 'modal_declarative'
// 声明式固定双按钮形态，与 Dialog 一致
const DECLARATIVE_MODE: Mode = 'confirm'
/**
 * update 可更新的字段：ModalOptions 的全部属性 + mode（用于切换弹窗类型，进而决定内置图标与按钮组）
 * key 是身份标识，创建后不可变更；ModalOptions 本就不含 key，故无需额外剔除
 * 弹窗栈中的单个实例：开关状态、loading 与动画原点各自持有，避免多实例互相覆盖
 */
interface ModalItem extends ModalOptions {
  readonly key: string // 唯一标识，作为身份与 :key
  mode: Mode
  open: boolean
  loading: boolean
  origin: string // 解析后的动画原点（区别于 transformOrigin 配置项）
  displayed: boolean // 动画期间保持内容渲染，离场结束后置 false
}
// 单个弹窗的句柄，用于编程式关闭与更新
const modalWrapRef = ref<HTMLElement | null>(null) // modal DOM 引用
// 打开前的焦点元素，关闭后用于归还焦点；弹窗栈归零时统一处理，避免多开时被内层弹窗覆盖
let triggerElement: HTMLElement | null = null
// 是否有实例在关闭时要求归还焦点
let pendingFocusRestore = false
// 各实例确定 / 取消按钮的 DOM，用于打开时按 autoFocusButton 聚焦
const okBtnEls = new Map<string, HTMLElement>()
const cancelBtnEls = new Map<string, HTMLElement>()
/** Button 的 ref 拿到的是组件实例，需取出其根 DOM */
function resolveEl(el: unknown): HTMLElement | null {
  if (!el) {
    return null
  }
  const inner = (el as { $el?: unknown }).$el
  if (inner instanceof HTMLElement) {
    return inner
  }
  return el instanceof HTMLElement ? el : null
}
/** 用函数 ref 按 key 收集按钮 DOM；卸载时传 null，需同步清理以免泄漏 */
function setOkBtnEl(key: string, el: unknown): void {
  const dom = resolveEl(el)
  if (dom) {
    okBtnEls.set(key, dom)
  } else {
    okBtnEls.delete(key)
  }
}
function setCancelBtnEl(key: string, el: unknown): void {
  const dom = resolveEl(el)
  if (dom) {
    cancelBtnEls.set(key, dom)
  } else {
    cancelBtnEls.delete(key)
  }
}
// 各实例弹窗容器的 DOM，用于焦点锁定时圈定可聚焦范围
const containerEls = new Map<string, HTMLElement>()
function setContainerEl(key: string, el: unknown): void {
  const dom = resolveEl(el)
  if (dom) {
    containerEls.set(key, dom)
  } else {
    containerEls.delete(key)
  }
}
const showModalWrap = ref<boolean>(false)
// 层级：ConfigProvider 传入 baseZIndex 时按「后出现者在上」自增分配，未传则沿用既有默认层级 1000；
// 本层需连续占用 2 段（遮罩取起始值、弹窗取 +10）
// 领取时机完全由「出现」驱动（allocateOnMount: false）、层整体隐藏后归还（见 onAfterLeave）：
// 不可见的层不该持有槽位，否则挂载但未打开的弹窗会持续抬高后续分配点
const {
  zIndex: layerZIndex,
  allocate: allocateZIndex,
  release: releaseZIndex
} = useZIndex(FLOATING_LAYER_Z_INDEX.overlay, 2, {
  allocateOnMount: false
})
const modalZIndex = computed(() => props.zIndex ?? layerZIndex.value)
const emits = defineEmits(['update:open', 'cancel', 'ok', 'know', 'change', 'ready'])
// 声明式用法下暴露的具名插槽：除 modalRender 外均有模板 <slot> 出口；
// 显式声明用于稳定 d.ts 导出，不依赖 Volar 对模板实现的推断

// 弹窗实例栈：每次命令式调用入栈一个实例，关闭时仅弹出自身
const modalList = ref<ModalItem[]>([])
// 每个弹窗实例的唯一标识生成器
const createKey = createKeyGenerator('modal')
// 栈尾实例：可能已关闭（destroyOnClose / renderBeforeOpen 的实例关闭后会滞留栈中）
const topItem = computed<ModalItem | undefined>(() => modalList.value[modalList.value.length - 1])
// 栈顶的「打开中」实例：Esc / 遮罩点击 / 焦点锁定 / 共享表现必须作用于它，
// 直接用 topItem 会命中已关闭的滞留实例，导致上述交互静默失效
const topOpenItem = computed<ModalItem | undefined>(() => {
  for (let index = modalList.value.length - 1; index >= 0; index -= 1) {
    const item = modalList.value[index]
    if (item.open) {
      return item
    }
  }
  return undefined
})
// 栈中处于打开状态的实例数，用于滚动锁的引用计数
const openCount = computed(() => modalList.value.filter((item) => item.open).length)
// 本组件持有的滚动锁释放函数：加锁后保存返回值、释放后置空，存在即代表本组件持锁；
// 多实例共用一个持锁配额，卸载兜底据此精确释放，避免未持锁时误解锁他人
let scrollLockRelease: (() => void) | null = null
function findItem(key: string): ModalItem | undefined {
  return modalList.value.find((item) => item.key === key)
}
/** 取某项配置的最终生效值：per-item 优先级高于组件 Props */
function getComputedValue<K extends keyof Props>(item: ModalItem | undefined, key: K): Props[K] {
  if (item && item[key as keyof ModalOptions] !== undefined) {
    return item[key as keyof ModalOptions] as unknown as Props[K]
  }
  return props[key]
}
/** 单个实例的层级：遮罩取 zIndex，弹窗取 zIndex + 10，保持两者的层叠关系 */
function itemZIndex(item: ModalItem): number {
  return getComputedValue(item, 'zIndex') ?? modalZIndex.value
}
function itemStyle(item: ModalItem): CSSProperties {
  const width = getComputedValue(item, 'width')
  const style: CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    transformOrigin: item.origin,
    zIndex: itemZIndex(item) + 10
  }
  if (!getComputedValue(item, 'centered')) {
    const top = getComputedValue(item, 'top')
    style.top = typeof top === 'number' ? `${top}px` : top
  }
  return style
}
function itemIconClass(item: ModalItem): string {
  return `va-modal-icon-${item.mode}`
}
/** 内置双按钮组形态：仅 confirm / erase 具备；notice 为单按钮形态，custom 无内置按钮组，二者均不参与 */
function isConfirmMode(item: ModalItem): boolean {
  return ['confirm', 'erase'].includes(item.mode)
}
/** 取消按钮：仅在双按钮组形态下由 showCancel 控制，默认显示；其余形态该配置不生效，避免与单按钮 / 自定义底部冲突 */
function showCancelBtn(item: ModalItem): boolean {
  return isConfirmMode(item) && item.showCancel !== false
}
function isNoticeMode(item: ModalItem): boolean {
  return ['info', 'success', 'error', 'warning'].includes(item.mode)
}
/** 底部区域：传函数时完全自定义，false 时整块隐藏 */
function isFooterFn(item: ModalItem): boolean {
  return typeof getComputedValue(item, 'footer') === 'function'
}
function footerNode(item: ModalItem): VNode {
  const footer = getComputedValue(item, 'footer')
  return typeof footer === 'function' ? footer() : createTextVNode('')
}
/**
 * 底部容器：仅在存在内置按钮组或自定义底部节点时渲染；
 * 否则仅因 footer 默认为 true 就会渲染出一个无内容的空壳（custom 形态与 update 切形态均会命中）
 */
function showFooter(item: ModalItem): boolean {
  if (isFooterFn(item)) {
    return true
  }
  return getComputedValue(item, 'footer') !== false && (isConfirmMode(item) || isNoticeMode(item))
}
/**
 * 自定义图标：未配置时返回 null，由模板按弹窗类型渲染内置图标
 * 走 renderContentToVNode 而非直接把配置交给 <component :is>，避免渲染函数被当成函数式组件：
 * 函数式组件以函数引用为 type，声明式内联箭头函数每次渲染都是新引用，会导致图标被反复销毁重建
 */
function iconNode(item: ModalItem): VNode | null {
  const icon = getComputedValue(item, 'icon')
  if (icon === undefined || icon === null) {
    return null
  }
  return renderContentToVNode(icon as ContentType)
}
/** 关闭图标：未配置时返回 null，由模板渲染默认图标 */
function closeIconNode(item: ModalItem): VNode | null {
  const icon = getComputedValue(item, 'closeIcon')
  if (icon === undefined || icon === null) {
    return null
  }
  return renderContentToVNode(icon as ContentType)
}
/** 内容区高度：height 为 'auto' 时不约束，由内容自然撑开 */
function contentHeightStyle(item: ModalItem): CSSProperties {
  const height = getComputedValue(item, 'height')
  if (height === undefined || height === 'auto') {
    return {}
  }
  return { height: typeof height === 'number' ? `${height}px` : height }
}
/** 标题元素 id，供 aria-labelledby 关联（无标题时不设置该属性） */
function titleId(item: ModalItem): string {
  return `va-modal-title-${item.key}`
}
/**
 * 内容渲染判定：renderBeforeOpen 为 true 时常驻；destroyOnClose 为 false 时内容常驻（DOM 保留）
 * 为 true 时保留至离场动画结束后再销毁
 */
function shouldRenderBody(item: ModalItem): boolean {
  if (getComputedValue(item, 'renderBeforeOpen')) {
    return true
  }
  return !getComputedValue(item, 'destroyOnClose') || item.open || item.displayed
}
/**
 * modalRender 的 prop 与 #modalRender 插槽双通道：两者签名一致，prop 优先，未配置时回退插槽
 * 包装函数引用稳定，插槽留到调用时再读取，避免每次渲染都生成新函数触发多余更新
 * 插槽缺省（如命令式实例）或返回空时回退原始 VNode，保证 h 的 children 始终为有效节点
 */
const slotModalRender = (arg: { originVNode: VNode }): VNode =>
  h(Fragment, null, slots.modalRender?.(arg) ?? [arg.originVNode])
function resolveModalRender(item: ModalItem): Props['modalRender'] {
  const render = getComputedValue(item, 'modalRender')
  if (render) {
    return render
  }
  // #modalRender 是渲染委托型作用域插槽（需真实 originVNode 才能产出 vnode），按「是否提供」判断
  return slots.modalRender ? slotModalRender : undefined
}
/** 从离场/入场元素上取回实例标识 */
function getKey(el: Element): string {
  return (el as HTMLElement).dataset.key ?? ''
}
// 只要栈中存在「打开且要求锁滚动」的实例就持锁：先开的锁、后开的不锁（或反之）时按当前栈重算，
// 避免首个实例的 blockScroll 一直决定锁状态。lockScroll 内部为引用计数，重复加锁 / 释放均安全
const needScrollLock = computed(() =>
  modalList.value.some((item) => item.open && getComputedValue(item, 'blockScroll'))
)
watch(needScrollLock, async (to) => {
  if (!to) {
    // 无需锁时释放本组件持有的锁（未持锁时为空调用，幂等无副作用）
    scrollLockRelease?.()
    scrollLockRelease = null
    return
  }
  await nextTick()
  // 等待期间可能已全部关闭或已持锁，需再次确认，避免重复加锁或锁残留
  if (!needScrollLock.value || scrollLockRelease) {
    return
  }
  scrollLockRelease = lockScroll()
})
// 弹窗数量在「0 ↔ 非 0」之间变化时记录 / 归还触发元素焦点
watch(openCount, (to, from) => {
  if (to > 0) {
    // 首个弹窗打开时记录触发元素，供全部关闭后归还焦点
    if (from === 0) {
      triggerElement = document.activeElement as HTMLElement | null
    }
    return
  }
  // 关闭后焦点归还触发元素，避免键盘用户从页面顶部重新开始 Tab
  if (pendingFocusRestore && triggerElement?.isConnected) {
    triggerElement.focus({ preventScroll: true })
  }
  pendingFocusRestore = false
  triggerElement = null
})
onUnmounted(() => {
  // 卸载兜底：本组件仍持锁时释放，否则滚动锁随组件销毁而残留，页面滚动永久锁死；
  // 以 scrollLockRelease 而非 openCount 判定，避免 blockScroll=false 从未加锁却误解锁他人
  scrollLockRelease?.()
})
/** 动画原点按实例持有，避免后开弹窗改写先开弹窗的动画原点 */
async function onBeforeEnter(el: Element) {
  showModalWrap.value = true
  await nextTick()
  const item = findItem(getKey(el))
  if (!item) {
    return
  }
  const transOrigin = getComputedValue(item, 'transformOrigin')
  if (transOrigin === 'mouse' && mousePosition) {
    const rect = el.getBoundingClientRect()
    item.origin = `${mousePosition.x - rect.left}px ${mousePosition.y - rect.top}px`
  } else {
    item.origin = '50% 50%'
  }
}
/**
 * 入场动画结束后按 autoFocusButton 聚焦：默认聚焦确定按钮（autoFocusButton: 'ok'）；
 * 未指定或按钮不存在时聚焦弹窗主体，保证焦点进入弹窗内（Esc 监听绑定在主体上）
 */
function onAfterEnter(el: Element): void {
  const item = findItem(getKey(el))
  if (!item) {
    return
  }
  const container = el as HTMLElement
  const defaultTarget = container.querySelector<HTMLElement>('.va-modal-body-wrap') ?? modalWrapRef.value ?? container
  const autoFocusButton = getComputedValue(item, 'autoFocusButton')
  if (autoFocusButton === undefined) {
    defaultTarget.focus({ preventScroll: true })
    return
  }
  const btnEl = autoFocusButton === 'cancel' ? cancelBtnEls.get(item.key) : okBtnEls.get(item.key)
  if (btnEl) {
    btnEl.focus({ preventScroll: true })
    return
  }
  defaultTarget.focus({ preventScroll: true })
}
/**
 * 弹窗主体的键盘处理：keydown 绑定在弹窗主体上，
 * 由「焦点是否在弹窗内」决定由哪个弹窗响应，无需跨实例仲裁；
 * 代价是焦点移出弹窗后（如 mask: false 时点击背景）Esc 不再响应。
 */
function onKeydown(item: ModalItem, e: KeyboardEvent): void {
  if (e.key === 'Tab') {
    trapTab(item, e)
    return
  }
  if (e.key === 'Escape') {
    handleEsc(item, e)
  }
}
/** Tab 焦点锁定：Tab / Shift + Tab 在弹窗内循环，避免键盘焦点跑到背景页面 */
function trapTab(item: ModalItem, e: KeyboardEvent): void {
  trapTabFocus(e, containerEls.get(item.key), modalWrapRef.value)
}
function onAfterLeave(el: Element): void {
  const item = findItem(getKey(el))
  if (item) {
    // 离场结束后才允许销毁内容，避免关闭瞬间内容闪空
    item.displayed = false
    getComputedValue(item, 'afterClose')?.()
    if (getComputedValue(item, 'destroyOnClose')) {
      removeItem(item.key)
    }
  }
  // 栈中仍有打开实例时保持显示，否则其余弹窗会被一起隐藏
  if (openCount.value === 0) {
    showModalWrap.value = false
    // 层整体隐藏后归还槽位：数值随「同时可见层数」增长，不随挂载过的弹窗数增长
    releaseZIndex()
  }
}
function push(modal: ModalOptions, mode: Mode): ModalReactive {
  const key = createKey()
  modalList.value.push({
    ...modal,
    key,
    mode,
    open: true,
    // loading 在实例创建时初始化，不再随 props 持续同步，避免覆盖 per-instance loading
    loading: props.confirmLoading,
    origin: '50% 50%',
    displayed: true,
    // 命令式弹窗默认销毁（一次性调用），避免关闭后实例无限累积；需要保留内容时可显式传 destroyOnClose: false
    destroyOnClose: modal.destroyOnClose ?? true,
    // 命令式弹窗默认不显示关闭按钮，需要时可显式传 closable: true；
    // 该默认值固化到实例，与 destroyOnClose 一致，ModalProvider 上的 :closable 不会覆盖命令式
    closable: modal.closable ?? false,
    // 命令式弹窗默认不响应遮罩点击；
    // 同样固化到实例，需要时显式传 maskClosable: true
    maskClosable: modal.maskClosable ?? false
  })
  // 创建即打开同样视为一次打开状态变化，保证 change 可完整追踪弹窗开关生命周期
  emits('change', true, key)
  return {
    key,
    destroy: () => closeItem(key),
    update: (options: ModalUpdate) => updateItem(key, options),
    show: () => openItem(key)
  }
}
function info(data: ModalOptions): ModalReactive {
  return push(data, 'info')
}
function success(data: ModalOptions): ModalReactive {
  return push(data, 'success')
}
function error(data: ModalOptions): ModalReactive {
  return push(data, 'error')
}
function warning(data: ModalOptions): ModalReactive {
  return push(data, 'warning')
}
function confirm(data: ModalOptions): ModalReactive {
  return push(data, 'confirm')
}
function erase(data: ModalOptions): ModalReactive {
  return push(data, 'erase')
}
/** 完全自定义弹窗：不渲染内置图标与按钮组，内容、图标、底部均由调用方自行组合 */
function create(data: ModalOptions): ModalReactive {
  return push(data, 'custom')
}
function updateItem(key: string, options: ModalUpdate): void {
  const item = findItem(key)
  if (!item) {
    return
  }
  Object.assign(item, options)
}
/** 重新打开实例：实例仍留在栈中时（destroyOnClose: false）可复用 */
function openItem(key: string): void {
  const item = findItem(key)
  if (!item || item.open) {
    return
  }
  item.open = true
  item.displayed = true
  if (key === DECLARATIVE_KEY) {
    emits('update:open', true)
  }
  emits('change', true, key)
}
/** 关闭实例：仅标记 open: false 并触发离场动画；实际移除（销毁）在离场结束后由 removeItem 完成 */
function closeItem(key: string): void {
  const item = findItem(key)
  if (!item || !item.open) {
    return
  }
  item.open = false
  // 记录该实例的焦点归还偏好，待弹窗栈归零后统一归还
  if (getComputedValue(item, 'focusTriggerAfterClose')) {
    pendingFocusRestore = true
  }
  // v-model:open 仅反映声明式实例的状态
  if (key === DECLARATIVE_KEY) {
    emits('update:open', false)
  }
  emits('change', false, key)
}
/** 从栈中彻底移除实例（DOM 随之销毁） */
function removeItem(key: string): void {
  const index = modalList.value.findIndex((item) => item.key === key)
  if (index === -1) {
    return
  }
  modalList.value.splice(index, 1)
  // 同步清理按钮与容器 DOM 缓存，避免实例销毁后仍被引用
  okBtnEls.delete(key)
  cancelBtnEls.delete(key)
  containerEls.delete(key)
}
/** 关闭所有弹窗：逐实例走正常关闭流程以保留离场动画，离场结束后统一从栈中移除 */
function destroyAll(): void {
  modalList.value.forEach((item) => {
    if (!item.open) {
      return
    }
    // 统一置为销毁，避免 destroyOnClose: false 的实例关闭后仍滞留栈中
    item.destroyOnClose = true
    closeItem(item.key)
  })
}
/**
 * 声明式实例：由 props.open 驱动，具体配置经 getComputedValue 回落到组件 Props
 * 不设 destroyOnClose 与 closable：回落组件 Props 默认 false / false（保留内容 DOM、默认不显示关闭按钮）
 */
function pushDeclarative(open: boolean): void {
  modalList.value.push({
    key: DECLARATIVE_KEY,
    mode: DECLARATIVE_MODE,
    open,
    loading: props.confirmLoading,
    origin: '50% 50%',
    displayed: true
  })
}
function openDeclarative(): void {
  const existing = findItem(DECLARATIVE_KEY)
  if (!existing) {
    pushDeclarative(true)
  } else {
    existing.open = true
    existing.displayed = true
  }
  // 声明式实例打开同样触发 change（含 watch immediate 首次打开）
  emits('change', true, DECLARATIVE_KEY)
}
// 声明式开关：props.open 同步到栈内固定的声明式实例
watch(
  () => props.open,
  (to) => {
    if (to) {
      openDeclarative()
    } else if (findItem(DECLARATIVE_KEY)) {
      closeItem(DECLARATIVE_KEY)
    }
  },
  { immediate: true }
)
// 预渲染：开启后提前创建关闭态的声明式实例，使内容在首次打开前即完成渲染
watch(
  () => props.renderBeforeOpen,
  (to) => {
    if (to && !findItem(DECLARATIVE_KEY)) {
      pushDeclarative(false)
    }
  },
  { immediate: true }
)
/**
 * 遮罩点击作用于该遮罩所属的实例：各实例遮罩按自身 zIndex 层叠，视觉最上层的不一定是栈尾，
 * 统一按 topItem 处理会在 zIndex 与入栈顺序不一致时关闭错误的实例
 */
function handleMaskClick(item: ModalItem, e: MouseEvent): void {
  if (!item.open) {
    return
  }
  getComputedValue(item, 'onMaskClick')?.(e)
  if (getComputedValue(item, 'maskClosable')) {
    onCancel(item.key, e)
  }
}
/** Esc 关闭：stopPropagation 避免冒泡后又被页面其他 Esc 监听处理一次 */
function handleEsc(item: ModalItem, e: KeyboardEvent): void {
  // 输入法组合态下的 Esc 用于取消候选词，不应关闭弹窗
  if (e.isComposing || e.keyCode === 229) {
    return
  }
  e.stopPropagation()
  getComputedValue(item, 'onEsc')?.(e)
  if (getComputedValue(item, 'keyboard')) {
    onCancel(item.key, e)
  }
}
/** 回调返回 false 或 Promise reject 时阻止关闭，其余情况（含 Promise resolve）自动关闭 */
async function onCancel(key: string, e?: Event): Promise<void> {
  const item = findItem(key)
  if (!item) {
    return
  }
  try {
    const result = await item.onCancel?.()
    if (result === false) {
      return
    }
  } catch (err) {
    log('error', 'Modal', 'onCancel 执行出错，取消流程已继续', err) // 避免 unhandled rejection 导致取消流程静默中断
    return
  }
  closeItem(key)
  emits('cancel', e)
}
async function onOK(key: string, e?: MouseEvent): Promise<void> {
  const item = findItem(key)
  if (!item) {
    return
  }
  item.loading = true
  try {
    const result = await item.onOk?.()
    if (result === false) {
      return
    }
  } catch (err) {
    log('error', 'Modal', 'onOk 执行出错，loading 已复位', err) // 避免 unhandled rejection 导致 loading 卡死
    return
  } finally {
    item.loading = false
  }
  // 仅关闭自身，不影响 onOk 期间新弹出的弹窗
  if (findItem(key)) {
    closeItem(key)
  }
  emits('ok', e)
}
async function onKnow(key: string, e?: MouseEvent): Promise<void> {
  const item = findItem(key)
  if (!item) {
    return
  }
  item.loading = true
  try {
    const result = await item.onKnow?.()
    if (result === false) {
      return
    }
  } catch (err) {
    log('error', 'Modal', 'onKnow 执行出错，弹窗保持打开', err)
    return
  } finally {
    item.loading = false
  }
  if (findItem(key)) {
    closeItem(key)
  }
  emits('know', e)
}
// 外层容器的层级取栈中打开实例的最大 zIndex：先开的实例可能配置了更高的 zIndex，
// 取最大值可保证整个弹窗层浮于页面之上，实例之间的先后关系由各自的 zIndex 决定
const baseZIndex = computed(() => {
  const opened = modalList.value.filter((item) => item.open)
  if (opened.length === 0) {
    return getComputedValue(topItem.value, 'zIndex') ?? modalZIndex.value
  }
  return Math.max(...opened.map((item) => itemZIndex(item)))
})
// 每次「出现」重新领取层级：保证重新打开的弹窗位于其它已打开层之上（未注入管理器时为空操作）
watch(showModalWrap, (show) => {
  if (show) {
    allocateZIndex()
  }
})
// 向下注入「本层是否处于打开态」：容器关闭时内部浮层（如已展开的 Select 下拉）需一并收起 ——
// 内容常驻不卸载，内部浮层不会随容器消失；若保持打开，它会占着层级槽位、被重新打开的弹窗反超
// （详见 z-index.ts 的 zIndexContainerOpenKey）
provide(
  zIndexContainerOpenKey,
  computed(() => openCount.value > 0)
)
// 向 <ModalProvider> 回传 api，使其无需依赖模板 ref 即可对外提供
emits('ready', { info, success, error, warning, confirm, erase, create, destroyAll })
</script>
<template>
  <Teleport :to="to">
    <div
      v-bind="$attrs"
      v-show="showModalWrap"
      tabindex="-1"
      ref="modalWrapRef"
      class="va-modal-wrap"
      :class="getComputedValue(topOpenItem, 'wrapClass')"
      :style="[
        getComputedValue(topOpenItem, 'wrapStyle'),
        {
          zIndex: baseZIndex + 10,
          '--modal-primary-color': 'var(--va-cp-modal-primary-color, var(--va-primary-color))',
          '--modal-success-color': 'var(--va-success-color)',
          '--modal-error-color': 'var(--va-error-color)',
          '--modal-warning-color': 'var(--va-warning-color)',
          '--modal-confirm-color': 'var(--va-warning-color)',
          '--modal-erase-color': 'var(--va-warning-color)'
        },
        teleportThemeVars
      ]"
      :data-va-mode="teleportThemeMode"
    >
      <template v-for="item in modalList" :key="item.key">
        <!-- layer 自身 pointer-events: none，click.self 永不触发，遮罩点击统一由 mask 处理 -->
        <div class="va-modal-layer">
          <Transition name="va-modal-fade" appear>
            <div
              v-show="item.open && getComputedValue(item, 'mask')"
              class="va-modal-mask"
              aria-hidden="true"
              :class="getComputedValue(item, 'maskClass')"
              :style="[getComputedValue(item, 'maskStyle'), { zIndex: itemZIndex(item) }]"
              @click="(e: MouseEvent) => handleMaskClick(item, e)"
            ></div>
          </Transition>
          <Transition
            name="va-modal-zoom"
            appear
            enter-from-class="va-modal-zoom-enter"
            enter-active-class="va-modal-zoom-enter"
            enter-to-class="va-modal-zoom-enter va-modal-zoom-enter-active"
            leave-from-class="va-modal-zoom-leave"
            leave-active-class="va-modal-zoom-leave va-modal-zoom-leave-active"
            leave-to-class="va-modal-zoom-leave va-modal-zoom-leave-active"
            @before-enter="onBeforeEnter"
            @after-enter="onAfterEnter"
            @after-leave="onAfterLeave"
          >
            <div
              v-show="item.open"
              :ref="(el: unknown) => setContainerEl(item.key, el)"
              :data-key="item.key"
              data-va-floating-mount=""
              class="va-modal-container"
              :class="[
                getComputedValue(item, 'containerClass'),
                { 'va-modal-is-centered': getComputedValue(item, 'centered') }
              ]"
              :style="[itemStyle(item), getComputedValue(item, 'containerStyle')]"
            >
              <ModalRenderHost v-if="shouldRenderBody(item)" :render="resolveModalRender(item)">
                <div
                  class="va-modal-body-wrap"
                  tabindex="-1"
                  role="dialog"
                  aria-modal="true"
                  :aria-labelledby="getComputedValue(item, 'title') ? titleId(item) : undefined"
                  :class="getComputedValue(item, 'bodyClass')"
                  :style="getComputedValue(item, 'bodyStyle')"
                  @keydown="(e: KeyboardEvent) => onKeydown(item, e)"
                >
                  <button
                    v-if="getComputedValue(item, 'closable')"
                    type="button"
                    class="va-modal-close-action"
                    :tabindex="getComputedValue(item, 'closeFocusable') ? 0 : -1"
                    aria-label="关闭"
                    @click="onCancel(item.key, $event)"
                  >
                    <slot name="closeIcon">
                      <component v-if="closeIconNode(item)" :is="closeIconNode(item)" class="va-modal-icon-svg" />
                      <svg
                        v-else
                        class="va-modal-icon-svg"
                        focusable="false"
                        data-icon="close"
                        width="1em"
                        height="1em"
                        fill="currentColor"
                        aria-hidden="true"
                        viewBox="64 64 896 896"
                      >
                        <path
                          d="M563.8 512l262.5-312.9c4.4-5.2.7-13.1-6.1-13.1h-79.8c-4.7 0-9.2 2.1-12.3 5.7L511.6 449.8 295.1 191.7c-3-3.6-7.5-5.7-12.3-5.7H203c-6.8 0-10.5 7.9-6.1 13.1L459.4 512 196.9 824.9A7.95 7.95 0 00203 838h79.8c4.7 0 9.2-2.1 12.3-5.7l216.5-258.1 216.5 258.1c3 3.6 7.5 5.7 12.3 5.7h79.8c6.8 0 10.5-7.9 6.1-13.1L563.8 512z"
                        ></path>
                      </svg>
                    </slot>
                  </button>
                  <div class="va-modal-body">
                    <div
                      class="va-modal-header"
                      :class="[
                        itemIconClass(item),
                        { 'va-modal-header-with-close': getComputedValue(item, 'closable') }
                      ]"
                    >
                      <slot name="icon">
                        <component v-if="iconNode(item)" :is="iconNode(item)" class="va-modal-icon-svg" />
                        <svg
                          v-else-if="isConfirmMode(item)"
                          class="va-modal-icon-svg"
                          focusable="false"
                          data-icon="exclamation-circle"
                          width="1em"
                          height="1em"
                          fill="currentColor"
                          aria-hidden="true"
                          viewBox="64 64 896 896"
                        >
                          <path
                            d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"
                          ></path>
                          <path
                            d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z"
                          ></path>
                        </svg>
                        <svg
                          v-else-if="item.mode === 'info'"
                          class="va-modal-icon-svg"
                          focusable="false"
                          data-icon="info-circle"
                          width="1em"
                          height="1em"
                          fill="currentColor"
                          aria-hidden="true"
                          viewBox="64 64 896 896"
                        >
                          <path
                            d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm32 664c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V456c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272zm-32-344a48.01 48.01 0 010-96 48.01 48.01 0 010 96z"
                          ></path>
                        </svg>
                        <svg
                          v-else-if="item.mode === 'success'"
                          class="va-modal-icon-svg"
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
                        <svg
                          v-else-if="item.mode === 'error'"
                          class="va-modal-icon-svg"
                          focusable="false"
                          data-icon="close-circle"
                          width="1em"
                          height="1em"
                          fill="currentColor"
                          aria-hidden="true"
                          fill-rule="evenodd"
                          viewBox="64 64 896 896"
                        >
                          <path
                            d="M512 64c247.4 0 448 200.6 448 448S759.4 960 512 960 64 759.4 64 512 264.6 64 512 64zm127.98 274.82h-.04l-.08.06L512 466.75 384.14 338.88c-.04-.05-.06-.06-.08-.06a.12.12 0 00-.07 0c-.03 0-.05.01-.09.05l-45.02 45.02a.2.2 0 00-.05.09.12.12 0 000 .07v.02a.27.27 0 00.06.06L466.75 512 338.88 639.86c-.05.04-.06.06-.06.08a.12.12 0 000 .07c0 .03.01.05.05.09l45.02 45.02a.2.2 0 00.09.05.12.12 0 00.07 0c.02 0 .04-.01.08-.05L512 557.25l127.86 127.87c.04.04.06.05.08.05a.12.12 0 00.07 0c.03 0 .05-.01.09-.05l45.02-45.02a.2.2 0 00.05-.09.12.12 0 000-.07v-.02a.27.27 0 00-.05-.06L557.25 512l127.87-127.86c.04-.04.05-.06.05-.08a.12.12 0 000-.07c0-.03-.01-.05-.05-.09l-45.02-45.02a.2.2 0 00-.09-.05.12.12 0 00-.07 0z"
                          ></path>
                        </svg>
                        <svg
                          v-else-if="item.mode === 'warning'"
                          class="va-modal-icon-svg"
                          focusable="false"
                          data-icon="exclamation-circle"
                          width="1em"
                          height="1em"
                          fill="currentColor"
                          aria-hidden="true"
                          viewBox="64 64 896 896"
                        >
                          <path
                            d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm-32 232c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V296zm32 440a48.01 48.01 0 010-96 48.01 48.01 0 010 96z"
                          ></path>
                        </svg>
                      </slot>
                      <div
                        :id="titleId(item)"
                        class="va-modal-title"
                        :class="getComputedValue(item, 'titleClass')"
                        :style="getComputedValue(item, 'titleStyle')"
                      >
                        <slot name="title">
                          <component :is="renderContentToVNode(getComputedValue(item, 'title'))" />
                        </slot>
                      </div>
                    </div>
                    <Scrollbar
                      class="va-modal-content-scroll"
                      :style="contentHeightStyle(item)"
                      v-bind="getComputedValue(item, 'scrollbarProps')"
                    >
                      <div
                        class="va-modal-content"
                        :class="getComputedValue(item, 'contentClass')"
                        :style="getComputedValue(item, 'contentStyle')"
                      >
                        <slot>
                          <component :is="renderContentToVNode(getComputedValue(item, 'content'))" />
                        </slot>
                      </div>
                    </Scrollbar>
                  </div>
                  <div v-if="showFooter(item)" class="va-modal-btns">
                    <component v-if="isFooterFn(item)" :is="footerNode(item)" />
                    <slot v-else name="footer">
                      <template v-if="isConfirmMode(item)">
                        <Button
                          v-if="showCancelBtn(item)"
                          class="va-modal-mr8"
                          :ref="(el: unknown) => setCancelBtnEl(item.key, el)"
                          @click="onCancel(item.key, $event)"
                          v-bind="getComputedValue(item, 'cancelProps')"
                        >
                          {{ getComputedValue(item, 'cancelText') }}
                        </Button>
                        <Button
                          :ref="(el: unknown) => setOkBtnEl(item.key, el)"
                          :type="getComputedValue(item, 'okType')"
                          :loading="item.loading"
                          @click="onOK(item.key, $event)"
                          v-bind="getComputedValue(item, 'okProps')"
                        >
                          {{ getComputedValue(item, 'okText') }}
                        </Button>
                      </template>
                      <Button
                        v-if="isNoticeMode(item)"
                        :ref="(el: unknown) => setOkBtnEl(item.key, el)"
                        type="primary"
                        :loading="item.loading"
                        @click="onKnow(item.key, $event)"
                        v-bind="getComputedValue(item, 'noticeProps')"
                      >
                        {{ getComputedValue(item, 'noticeText') }}
                      </Button>
                    </slot>
                  </div>
                </div>
              </ModalRenderHost>
            </div>
          </Transition>
        </div>
      </template>
    </div>
  </Teleport>
</template>
<style lang="less">
.va-modal-fade-enter-active,
.va-modal-fade-leave-active {
  transition: opacity 0.2s linear;
}
.va-modal-fade-enter-from,
.va-modal-fade-leave-to {
  opacity: 0;
}
.va-modal-zoom-enter {
  transform: none;
  opacity: 0;
  animation-duration: 0.3s;
  animation-fill-mode: both;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1);
  animation-play-state: paused;
}
.va-modal-zoom-enter-active {
  animation-name: va-modal-zoom-in;
  animation-play-state: running;
  @keyframes va-modal-zoom-in {
    0% {
      transform: scale(0.2);
      opacity: 0;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
}
.va-modal-zoom-leave {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
  animation-timing-function: cubic-bezier(0.78, 0.14, 0.15, 0.86);
}
.va-modal-zoom-leave-active {
  animation-name: va-modal-zoom-out;
  animation-play-state: running;
  pointer-events: none;
  @keyframes va-modal-zoom-out {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    100% {
      transform: scale(0.2);
      opacity: 0;
    }
  }
}
.va-modal-mask {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  background: var(--va-mask-color);
  pointer-events: auto;
}
.va-modal-wrap {
  position: fixed;
  inset: 0;
  overflow: hidden;
  outline: 0;
  pointer-events: none;
}
.va-modal-layer {
  position: fixed;
  inset: 0;
  overflow: auto;
  outline: 0;
  display: flex;
  flex-direction: column;
  pointer-events: none;
  .va-modal-container {
    position: relative;
    width: auto;
    max-width: calc(100vw - 32px);
    margin: 0 auto;
    color: var(--va-text-color-1);
    font-size: 14px;
    line-height: 1.5714285714285714;
    padding-bottom: 24px;
    outline: none;
    pointer-events: auto;
    &.va-modal-is-centered {
      margin-top: auto;
      margin-bottom: auto;
      padding-bottom: 0;
    }
    .va-modal-body-wrap {
      position: relative;
      outline: none;
      word-break: break-word;
      padding: 20px 24px;
      background-color: var(--va-modal-bg-color, var(--va-bg-elevated-color));
      border-radius: 8px;
      max-width: 100%;
      box-shadow: var(--va-popup-shadow);
      .va-modal-body {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        .va-modal-header {
          display: flex;
          align-items: center;
          /* 显示关闭按钮时为标题预留空间，避免被右上角按钮遮挡 */
          &.va-modal-header-with-close {
            max-width: calc(100% - 24px);
          }
          > svg,
          > :not(.va-modal-title) svg {
            flex-shrink: 0;
            align-self: flex-start;
            display: inline-block;
            margin-right: 12px;
            margin-top: 1px;
            font-size: 22px;
            fill: currentColor;
          }
          .va-modal-title {
            display: inline-block;
            font-size: 16px;
            color: var(--va-modal-title-color, var(--va-text-color-1));
            line-height: 1.5;
            font-weight: 600;
          }
        }
        .va-modal-icon-info {
          color: var(--va-cp-modal-primary-color, var(--va-primary-color));
        }
        .va-modal-icon-success {
          color: var(--va-success-color);
        }
        .va-modal-icon-error {
          color: var(--va-error-color);
        }
        .va-modal-icon-warning {
          color: var(--va-warning-color);
        }
        .va-modal-icon-confirm {
          color: var(--modal-confirm-color);
        }
        .va-modal-icon-erase {
          color: var(--modal-erase-color);
        }
        .va-modal-content-scroll {
          flex-basis: 100%;
          margin-top: 8px;
          margin-left: 34px;
          max-width: calc(100% - 34px);
        }
        .va-modal-content {
          font-size: 14px;
          color: var(--va-modal-text-color, var(--va-text-color-1));
        }
      }
      .va-modal-close-action {
        position: absolute;
        top: 20px;
        right: 18px;
        z-index: 1;
        padding: 0;
        border: none;
        outline: none;
        background: transparent;
        font-weight: 600;
        line-height: 1;
        width: 22px;
        height: 22px;
        cursor: pointer;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.2s;
        .va-modal-icon-svg {
          font-size: 16px;
          color: var(--va-text-color-3);
          fill: currentColor;
          transition: color 0.2s;
          svg {
            fill: currentColor;
          }
        }
        &:hover {
          background: var(--va-fill-color-2);
          .va-modal-icon-svg {
            color: var(--va-text-color-1);
          }
        }
        &:active {
          background: var(--va-fill-color-3);
          .va-modal-icon-svg {
            color: var(--va-text-color-1);
          }
        }
        &:focus-visible {
          outline: 2px solid var(--va-cp-modal-primary-border-color, var(--va-primary-border-color));
          outline-offset: 1px;
        }
      }
      .va-modal-btns {
        margin-top: 12px;
        text-align: right;
        .va-modal-mr8 {
          margin-right: 8px;
        }
      }
    }
  }
}
</style>
