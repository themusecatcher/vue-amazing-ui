<script setup lang="ts">
import { computed, h, onBeforeUnmount, provide, ref, watch } from 'vue'
import type { CSSProperties, TransitionProps, VNode } from 'vue'
import { themeTeleportKey } from 'components/config-provider/context'
import {
  injectFromChain,
  raiseFloatingOrder,
  useFloating,
  useFloatingTeleportTarget,
  useInheritAnchorFont,
  useOptionsSupported,
  useZIndex,
  zIndexContainerOpenKey
} from 'components/utils'
import type {
  FloatingBoundary,
  FloatingPlacement,
  FloatingPoint,
  FloatingVirtualAnchor,
  MountElement
} from 'components/utils'
/**
 * 浮层宿主
 *
 * 只管「弹层」中与内容、皮肤无关的宿主机制，供 `Tooltip` / `Popover` / `Popconfirm` / `Dropdown` /
 * `Menu` / `Select` / `AutoComplete` 等复用。关键约定：
 * - **两层 DOM**：定位参照容器（`absolute` + 零高度 + `pointer-events: none`，不参与布局、不产生层叠
 *   上下文，只作面板 `top` / `left` 的坐标原点）+ 面板（定位样式落点）。容器按实时测量，故 Teleport
 *   到 body 与 `to: false` 就地渲染共用同一套求解；
 * - **渲染与卸载**：首次展示前不渲染 DOM（`forceRender` 为真时改为挂载即渲染，面板保持不可见），
 *   之后 `v-show` 复用同一元素、动画期间不卸载。`destroyOnHide` 为真时改在离开过渡结束后卸载整棵子树
 *   （内部组件状态随之重置），重新展示按「首次展示」路径重建；`show` 变假的
 *   当帧不卸载（否则离开动画会直接消失），离开被打断时 Vue 不发 `afterLeave`，同样不卸载；
 * - **Teleport**：`to === false` 就地渲染（picker 面板的内层浮层需要），否则挂到 `to` 或就近的承载层；
 * - **Transition**：动画配置由皮肤层经 `transitionProps` 传入，缓动 / 关键帧属皮肤层（Tooltip 的 zoom）；
 * - **触发语义留在消费组件**：宿主只按 `show` 渲染，动画结束发 `animationend` / `afterLeave`；
 *   `closeOnOutsideClick` 为真时额外上报 `outsideClick`（判定口径：**面板之外 且 锚点之外**）——
 *   只监听与上报，「是否真的关闭」仍由消费组件决定，hover / click / focus / 延迟 / esc 一律不管；
 *   判定挂 `mousedown` / `touchstart`（不是 `click`）；
 * - **层级**：消费 `useZIndex`，每次「出现」重新领取，保证后出现者在上；
 * - **承载层契约**：面板带 `data-va-floating-mount`，插槽里的浮层会挂进面板；宿主经
 *   `zIndexContainerOpenKey` 下发开合状态，面板关闭（`v-show` 隐藏）时内部浮层随之收起；
 * - **箭头 + 方向类**：箭头 DOM 由宿主渲染，几何由皮肤层用方向类选择器驱动 —— 面板上落
 *   `va-popup-placement-{实际方向}`（对外命名，如 `va-popup-placement-bottomLeft`），内核不向 JS
 *   输出箭头几何。
 */

export interface Props {
  show?: boolean // 面板是否显示，由消费组件控制（宿主不接管触发语义）
  /* 是否上报「外部按下」：为真时在展示期间监听 document 的 mousedown / touchstart（capture），
     命中「面板之外 且 锚点之外」即发 `outsideClick`（未传 anchor 时退化判「面板之外」）。
     宿主不会自行关闭，是否收起由消费组件在监听里决定；未传 anchor 的消费方必须自行再判触发器范围 */
  closeOnOutsideClick?: boolean
  /* 隐藏后是否卸载浮层 DOM：true 时在离开过渡结束后卸载整棵子树，重新展示时
     元素与内部状态均为新建；false（默认）时元素常驻、仅切换 display。运行中切换只影响其后发生的隐藏 */
  destroyOnHide?: boolean
  /* 是否在首次展示前就渲染面板 DOM：true 时面板随组件挂载即创建（保持不可见，与 `show` 无关），供需要
     弹层 DOM 提前存在的场景使用（如子菜单的预热渲染）；false（默认）时按首次展示懒渲染。与
     `destroyOnHide` 组合时后者仍生效（离开过渡结束后照样卸载） */
  forceRender?: boolean
  to?: string | MountElement | false // 面板挂载的容器节点：元素标签名（如 body）或元素本身；false 则在原地渲染
  // 锚点三选一，同时传入时按 point → virtualAnchor → anchor 取第一个可用者：
  anchor?: MountElement | null // DOM 锚点
  virtualAnchor?: FloatingVirtualAnchor | null // 虚拟锚点：非 DOM 元素，只要实现 getBoundingClientRect，用于指向任意矩形
  point?: FloatingPoint | null // x-y 手动定位（视口坐标，通常取自鼠标事件的 clientX / clientY）
  // 期望方向（12 向对外命名，主轴 + 次轴对齐后缀，如 bottomLeft = 主轴在下、次轴贴左）；
  // 翻转 / 自适应后的实际方向见面板上的 va-popup-placement-* 类名
  placement?: FloatingPlacement
  flip?: boolean // 主轴空间不足时是否同轴翻转
  shift?: boolean // 次轴溢出时是否做对齐自适应与微调
  offset?: number // 主轴方向面板与锚点之间的间距，单位 px
  // 遮挡边界口径：scrollParent（默认，仅当浮层真被最近可滚动父元素裁剪时以它为界，否则自动退化为视口）
  // 或 viewport（始终以视口为界）
  boundary?: FloatingBoundary
  /*
    面板与锚点的尺寸关系，由内核在测量前直接写到面板元素上（仅此 prop 会触发尺寸写入）：
    - width：面板宽 = 锚点宽，且最小宽同值 —— 内容超宽也不会把面板压窄（如 Select）；
    - minWidth：面板最小宽 = 锚点宽，实际宽度仍由内容决定（如 AutoComplete 默认、Dropdown 菜单）；
    - number：面板宽固定为该像素值，最小宽 = 锚点宽（AutoComplete 的 dropdownMatchSelectWidth 传数值时）；
    - false（默认）：不写任何宽度样式，面板宽度由内容决定（如 Dropdown 的 contextmenu 触发，浮层跟随鼠标定位、不做拉伸）
  */
  matchTriggerWidth?: 'width' | 'minWidth' | number | false
  arrow?: boolean // 是否渲染箭头 DOM（几何由皮肤层的方向类选择器驱动）
  arrowClass?: string // 箭头的自定义类名（皮肤层挂载点）
  defaultZIndex: number // 默认层级（必传）：未传 zIndex 且未注入层级管理器时使用，取值统一登记在 FLOATING_LAYER_Z_INDEX
  zIndex?: number // 显式层级，优先级最高
  panelClass?: string // 面板的类名（皮肤层挂载点）
  panelStyle?: CSSProperties // 面板自定义样式：在内核输出之后合并，可覆盖定位 / 缩放原点；层级不受其影响（始终由 zIndex prop / 分配器决定）
  transitionProps?: TransitionProps // 过渡动画配置（动画名 / 各阶段类名 / 时长等），由皮肤层提供
}
const props = withDefaults(defineProps<Props>(), {
  show: false,
  closeOnOutsideClick: false,
  destroyOnHide: false,
  forceRender: false,
  to: undefined,
  anchor: null,
  virtualAnchor: null,
  point: null,
  placement: 'bottom',
  flip: true,
  shift: true,
  offset: 0,
  boundary: 'scrollParent',
  matchTriggerWidth: false,
  arrow: false,
  arrowClass: undefined,
  zIndex: undefined,
  panelClass: undefined,
  panelStyle: () => ({}),
  transitionProps: () => ({})
})
// 根节点是 Teleport，属性无法自动透传（Vue 会丢弃），故关闭自动继承并显式绑到面板上：
// 消费组件的面板级监听（如 mouseenter / mouseleave / keydown）与 class / style 由此落到面板
defineOptions({ inheritAttrs: false })
const emits = defineEmits<{
  animationend: [] // 面板自身动画（进入 / 离开）结束
  afterLeave: [] // 离开动画结束，面板已完全隐藏
  outsideClick: [e: MouseEvent | TouchEvent] // 外部按下（面板外 && 锚点外），是否关闭由消费组件决定
}>()
// 承载层契约（与 Modal / Drawer / Dialog 同一语义，见 z-index.ts 的 zIndexContainerOpenKey）：
// 面板携带 data-va-floating-mount 后，内部浮层会挂进面板 —— 面板关闭只是 v-show 隐藏，既不给
// 内部浮层的触发元素派发 mouseleave 也不派发 blur，浮层会停在打开态并在面板重新打开时闪现；
// 由宿主下发开合状态，内部浮层经 z-index.ts 的 useContainerClose 订阅后收起自身。
// 宿主只提供、不订阅：`injectFromChain` 自当前实例起查，同时 provide 同一键会读到自己下发的值。
provide(
  zIndexContainerOpenKey,
  computed<boolean>(() => props.show)
)
const initialDisplay = ref<boolean>(props.show) // 首帧优化：首次展示前不渲染，之后用 v-show 复用
const destroyed = ref<boolean>(false) // 面板子树已被卸载（仅 destroyOnHide 模式会置真；重新展示时复位）
// 面板子树是否存在：默认模式首次展示后常驻，销毁模式在离开过渡结束后移除整棵子树；
// forceRender 时与「是否展示过」解耦（挂载即渲染，面板由 v-show 保持不可见）
const shouldRender = computed<boolean>(() => (initialDisplay.value || props.forceRender) && !destroyed.value)
// 离开动画进行中：此间面板不接管指针事件。该状态由宿主自持（面板的 pointer-events 同样由宿主声明，
// 见文件尾样式块），皮肤层无需为表达状态再提高选择器优先级
const leaving = ref<boolean>(false)
const panelRef = ref<HTMLElement | null>(null) // 面板元素引用：定位样式的落点与测量的对象
const containerRef = ref<HTMLElement | null>(null) // 定位参照容器引用：面板 top / left 的坐标原点
// 层级：未传 zIndex 时回退到 defaultZIndex，ConfigProvider 传了 baseZIndex 则由它分配；挂进承载层后只在
// 承载层内部表达相对顺序。领取时机完全由「出现」驱动（allocateOnMount: false）：隐藏的浮层不该持有槽位，
// 否则会持续抬高后续分配点
const {
  zIndex: layerZIndex,
  allocate: allocateZIndex,
  release: releaseZIndex
} = useZIndex(props.defaultZIndex, undefined, { allocateOnMount: false })
const popupZIndex = computed(() => props.zIndex ?? layerZIndex.value)
// 挂载点：显式 to 优先，否则就近取承载层内容容器（Modal / Drawer / Dialog / 外层 Popup 面板），都没有则回落 body
const resolvedTo = useFloatingTeleportTarget(
  () => props.anchor,
  () => props.to
)
// 定位内核：只做「算 + 输出 + 同步」，宿主负责把输出声明式地绑到 DOM 上
const {
  panelStyle: floatingPanelStyle,
  actualPlacement,
  transformOrigin,
  update,
  sync
} = useFloating(panelRef, {
  anchor: () => props.anchor,
  virtualAnchor: () => props.virtualAnchor,
  point: () => props.point,
  offsetContainer: containerRef,
  placement: () => props.placement,
  flip: () => props.flip,
  shift: () => props.shift,
  offset: () => props.offset,
  boundary: () => props.boundary,
  matchTriggerWidth: () => props.matchTriggerWidth,
  enabled: () => props.show // 隐藏时停止测量与监听
})
// 面板内联样式：内核输出（定位 + 缩放原点）+ 皮肤层样式 + 层级。
// 层级放在最后：panelStyle 允许覆盖定位 / 缩放原点，但**层级始终由宿主接管** ——
// 否则使用者经 popupStyle / dropdownMenuStyle 传 zIndex 就能绕开 zIndex prop 与分配器。
// 主题转发：作用域变量写在包裹元素上时（abstract: false），Teleport 到 body 的面板拿不到继承，
// 由 Provider 经此通道下发当前作用域的全量令牌；写在 `<html>` 上时为 null，无需重复内联
const teleportTheme = injectFromChain(themeTeleportKey) ?? null
const teleportThemeVars = computed<CSSProperties>(() => (teleportTheme?.value?.vars as CSSProperties) ?? {})
const teleportThemeMode = computed(() => teleportTheme?.value?.mode)
const mergedPanelStyle = computed<CSSProperties>(() => ({
  ...floatingPanelStyle.value,
  transformOrigin: transformOrigin.value,
  ...props.panelStyle,
  zIndex: popupZIndex.value
}))
// 箭头节点：宿主只渲染结构，几何交给皮肤层的 CSS（同级的方向类选择器）
const arrowVNode = computed<VNode | null>(() =>
  props.arrow ? h('div', { class: ['va-popup-arrow', props.arrowClass] }) : null
)
/*
 * 面板类名：宿主基础类 + 皮肤类（panelClass）+ 实际方向类 + 离开态类
 *
 * 方向以**类名**落地（与 `notification-${placement}` / `drawer-${placement}` 同一约定）：皮肤层用
 * 「方向类 + 父子嵌套」即可写出箭头几何，不必解析方向字符串。
 */
const panelClassName = computed(() =>
  [
    'va-popup-panel',
    props.panelClass,
    `va-popup-placement-${actualPlacement.value}`,
    leaving.value ? 'va-popup-leaving' : ''
  ]
    .filter(Boolean)
    .join(' ')
)
// 浮层字体承接：Teleport 到 body 后脱离宿主字体继承链，把锚点字体族复制到容器（见 utils/inherit-font.ts）
useInheritAnchorFont(
  () => props.anchor,
  () => containerRef.value,
  () => props.show
)
watch(
  () => props.show,
  (show) => {
    if (!show) return
    // 首次展示后转入 v-show，元素不再卸载（动画期间同样如此）
    initialDisplay.value = true
    // 重新展示：复位卸载标记，面板子树按「首次展示」路径重建（重新测量、重播进入动画）
    destroyed.value = false
    // 每次「出现」重新领取层级：保证重新打开的浮层位于其它已打开层之上（未注入管理器时为空操作）
    allocateZIndex()
    // 无分配器时同层级浮层的上下关系靠 DOM 顺序决定，故每次出现都把容器移到目标末尾，使顺序等于
    // 「最近一次打开的顺序」（就地渲染时容器在组件自身 DOM 内，不能移动）
    if (resolvedTo.value !== false) {
      raiseFloatingOrder(containerRef.value)
    }
  },
  // 初始即为显示态（受控 show / 默认展开）时也要领取一次，故立即执行
  { immediate: true }
)
// 外部点击：只判「面板之外 且 锚点之外」并上报，不决定是否关闭（决策留在消费组件）。
// 未传 anchor（如仅 point / virtualAnchor 定位）时无法排除触发器，口径退化为「面板之外」，消费方须自行再判触发器。
// 判定挂 mousedown / touchstart 而非 click：click 的 target 在「面板内按下、面板外松开」时会退化为
// 两者的最近共同祖先（通常是 body），「不在面板内 && 不在锚点内」便独立成立而误关（面板内拖选文本、
// 拖滚动条都会踩到）；mousedown 的 target 恒为真实按下的元素，从事件模型上消除该退化。
// 监听挂在 document 的 capture 阶段、按 show 挂卸（面板可按需挂载 / 可整棵卸载），注册幂等
const { isSupported: captureSupported } = useOptionsSupported('capture')
// capture 保证不被面板 / 锚点内部的 stopPropagation 截断。
// 本监听只判定「是否落在面板 / 锚点之外」并上报，从不 preventDefault：
// touchstart 声明 passive，触摸滚动不必等主线程；mousedown 不属于滚动阻断事件，passive 无意义。
// 将来若需要阻止默认行为（例如压掉底层元素的点击），必须显式改回非 passive 并补用例。
const mouseListenerOptions = computed<AddEventListenerOptions | boolean>(() =>
  captureSupported.value ? { capture: true } : false
)
const touchListenerOptions = computed<AddEventListenerOptions | boolean>(() =>
  captureSupported.value ? { capture: true, passive: true } : false
)
let outsideListenerAttached = false
function handleOutsideDown(e: MouseEvent | TouchEvent): void {
  const target = e.target as Node | null
  if (!target) return
  if (panelRef.value?.contains(target)) return
  if (props.anchor?.contains(target)) return
  emits('outsideClick', e)
}
function attachOutsideListener(): void {
  if (outsideListenerAttached || typeof document === 'undefined') return
  document.addEventListener('mousedown', handleOutsideDown, mouseListenerOptions.value)
  // 触屏设备不产生 mousedown，故补一条 touchstart
  document.addEventListener('touchstart', handleOutsideDown, touchListenerOptions.value)
  outsideListenerAttached = true
}
function detachOutsideListener(): void {
  if (!outsideListenerAttached || typeof document === 'undefined') return
  document.removeEventListener('mousedown', handleOutsideDown, mouseListenerOptions.value)
  document.removeEventListener('touchstart', handleOutsideDown, touchListenerOptions.value)
  outsideListenerAttached = false
}
watch(
  () => props.show && props.closeOnOutsideClick,
  (enabled) => {
    if (enabled) {
      attachOutsideListener()
      return
    }
    detachOutsideListener()
  },
  { immediate: true }
)
// 卸载时移除监听，避免回调在组件卸载后仍触发
onBeforeUnmount(detachOutsideListener)
/** 仅响应面板自身的动画结束：插槽内容中的嵌套动画冒泡上来时 target 不是面板，需忽略 */
function onAnimationEnd(e: AnimationEvent): void {
  if (e.target !== panelRef.value) return
  emits('animationend')
}
/** 离开动画开始：面板在动画期间不再接管指针事件（避免「正在消失的面板」仍可点击 / 悬浮） */
function onBeforeLeave(): void {
  leaving.value = true
}
/** 进入动画开始：复位离开态 —— 离开被中途取消（动画未结束就重新 show）时不会走 afterLeave，需在此兜底 */
function onBeforeEnter(): void {
  leaving.value = false
}
function onAfterLeave(): void {
  leaving.value = false
  // 此刻面板才真正 display: none，故在此归还槽位：若在 show 变 false 时就归还，新出现的层会拿到腾出的
  // 槽位、被这个仍在淡出的旧面板反超
  releaseZIndex()
  // 卸载只在离开过渡真正结束时发生（此时面板已不可见，移除子树不会截断动画）；再判一次 show 作兜底，
  // 防御「可见面板被卸载」这一最坏结果（离开被打断时 Vue 本就不发 afterLeave）
  destroyed.value = props.destroyOnHide && !props.show
  emits('afterLeave')
}
defineExpose({
  panelRef, // 面板元素（消费组件用于判定外部点击范围等）
  actualPlacement, // 翻转 / 自适应后的实际方向（皮肤层据此冻结动画原点、做箭头几何）
  update, // 主动重算一次位置
  sync // 帧级强制重对齐（锚点持续移动场景）
})
</script>
<template>
  <!-- 条件放在 Teleport 上（而非容器 div 上）：Teleport 随「首次展示」才挂载，容器因而按**打开顺序**
       append 到目标末尾，同族同层级浮层（如承载层内两个 Tooltip）的上下关系等于「后打开者在上」；
       若 Teleport 常驻，该顺序会退化为模板源码顺序，与打开先后无关 -->
  <Teleport v-if="shouldRender" :disabled="resolvedTo === false" :to="resolvedTo === false ? null : resolvedTo">
    <!-- 主题转发落在容器（Teleport 根）：定位样式仍归面板，变量与模式由子树继承 -->
    <div ref="containerRef" class="va-popup-container" :style="teleportThemeVars" :data-va-mode="teleportThemeMode">
      <!-- appear：首次插入也要播放进入动画。容器的 v-if 首帧优化让「首次展示」等同于初次渲染，
           不加 appear 时 Vue 不触发 enter，面板会生硬出现（只有第二次起才有过渡） -->
      <Transition
        appear
        v-bind="transitionProps"
        @before-enter="onBeforeEnter"
        @before-leave="onBeforeLeave"
        @animationend="onAnimationEnd"
        @after-leave="onAfterLeave"
      >
        <div
          v-show="show"
          ref="panelRef"
          v-bind="$attrs"
          :class="panelClassName"
          :style="mergedPanelStyle"
          data-va-floating-mount=""
        >
          <slot></slot>
          <component :is="arrowVNode" v-if="arrowVNode" />
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
<style lang="less" scoped>
.va-popup-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: auto;
  height: 0;
  pointer-events: none;
}
.va-popup-panel {
  position: absolute;
  pointer-events: auto;
}
.va-popup-panel.va-popup-leaving {
  pointer-events: none;
}
.va-popup-arrow {
  position: absolute;
  pointer-events: none;
}
</style>
