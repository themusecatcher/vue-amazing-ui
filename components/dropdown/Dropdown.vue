<script setup lang="ts">
/*
 * 下拉菜单：由「触发器 + 触发语义 + 浮层 + 菜单内容」四层职责构成。
 * 浮层的定位 / Teleport / 动画承载由 Popup 承担，触发语义（hover / click / contextmenu）由本组件自持。
 */
import { computed, onBeforeUnmount, onMounted, provide, ref, useSlots, watch } from 'vue'
import type { CSSProperties, TransitionProps, VNode } from 'vue'
import Popup from 'components/popup'
import {
  FLOATING_LAYER_Z_INDEX,
  useContainerClose,
  useControlledModel,
  useResizeObserver,
  useSlotsExist
} from 'components/utils'
import type { FloatingPlacement, FloatingVirtualAnchor, MountElement } from 'components/utils'
import { dropdownMenuContextKey, DropdownMenu } from './DropdownMenu'
export type Key = string | number
export interface MenuOption {
  key?: Key // 菜单项唯一标识
  label?: string // 菜单项显示文本，插槽形态请用 #label
  icon?: VNode // 菜单项图标
  disabled?: boolean // 是否禁用
  danger?: boolean // 是否为危险项（红色文本）
  loading?: boolean // 是否加载中
  href?: string // 链接地址，存在时菜单项渲染为 a 标签
  target?: '_self' | '_blank' // 链接打开方式，href 存在时生效
  type?: 'item' | 'divider' | 'group' // 菜单项类型：菜单项 | 分割线 | 分组
  children?: MenuOption[] // 子菜单（多级菜单）或分组子项
  [propName: string]: any // 允许携带任意自定义字段，会随原始对象透传
}
/** 箭头配置（arrow 传对象可控制箭头是否指向触发器中心） */
export interface DropdownArrowOptions {
  pointAtCenter?: boolean // 箭头是否指向触发器中心
}
/** 触发方式 */
export type DropdownTrigger = 'hover' | 'click' | 'contextmenu'
export interface Props {
  open?: boolean // (v-model) 下拉菜单是否展开
  menus?: MenuOption[] // 菜单项配置数据 (配置式)，与 overlay 插槽二选一；菜单支持任意层级（children 递归）
  placement?: 'topLeft' | 'top' | 'topRight' | 'bottomLeft' | 'bottom' | 'bottomRight' // 下拉菜单弹出位置
  arrow?: boolean | DropdownArrowOptions // 是否显示下拉箭头；传 { pointAtCenter: true } 时箭头指向触发器中心
  disabled?: boolean // 菜单是否禁用
  trigger?: DropdownTrigger | DropdownTrigger[] // 触发下拉行为的方式，可传多个组合
  flip?: boolean // 下拉菜单被浏览器窗口或最近可滚动父元素遮挡时自动调整弹出位置
  mouseEnterDelay?: number // 移入触发器显示下拉菜单的延迟时间，单位 ms，仅当 trigger 含 'hover' 时生效
  mouseLeaveDelay?: number // 移出触发器隐藏下拉菜单的延迟时间，单位 ms，仅当 trigger 含 'hover' 时生效
  transitionDuration?: number // 下拉菜单动画的过渡持续时间，单位 ms
  destroyOnHide?: boolean // 隐藏后是否卸载下拉菜单 DOM：离开动画结束后卸载，再次显示时重新创建并重新定位；false 时元素常驻、仅切换显示
  to?: string | MountElement | false // 下拉菜单挂载的容器节点，可选：元素标签名 (例如 'body') 或者元素本身，false 会待在原地；不传时就近挂载到 Modal / Drawer / Dialog 等承载层内容容器（无承载层则 body）
  overlayClassName?: string // 下拉菜单根元素的类名
  overlayStyle?: CSSProperties // 下拉菜单根元素的样式
  zIndex?: number // 下拉菜单层级，优先级最高（未传时使用默认层级或 ConfigProvider 的 baseZIndex 分配）
}
export interface DropdownSlots {
  default?: () => VNode[]
  overlay?: () => VNode[]
  label?: (props: { option: MenuOption }) => VNode[]
}
const props = withDefaults(defineProps<Props>(), {
  open: undefined,
  menus: () => [],
  placement: 'bottomLeft',
  arrow: false,
  disabled: false,
  // 默认值写成返回数组的工厂函数：trigger 为「单值 | 数组」联合，规则要求含数组形态的 prop 默认值
  // 必须是函数且返回数组（裸值 / 返回字符串均会被 vue/require-valid-default-prop 判为非法）
  trigger: () => ['hover'],
  flip: true,
  mouseEnterDelay: 100,
  mouseLeaveDelay: 100,
  transitionDuration: 200,
  destroyOnHide: false,
  to: undefined,
  overlayClassName: undefined,
  overlayStyle: () => ({}),
  zIndex: undefined
})
defineSlots<DropdownSlots>()
const emits = defineEmits<{
  (e: 'update:open', open: boolean): void
  (e: 'openChange', open: boolean): void
  (e: 'menuClick', key: Key | undefined, option: MenuOption): void
}>()
const slots = useSlots()
const slotsExist = useSlotsExist(['overlay'])
const triggerRef = ref<HTMLElement | null>(null) // 触发器元素：浮层锚点与触发事件的落点
const popupRef = ref<InstanceType<typeof Popup> | null>(null) // 浮层宿主引用：读回实际方位（翻转 / 自适应结果）
// contextmenu 触发时右键点相对触发器左上角的偏移（**内容坐标**，不是视口坐标）。
// 若直接记录鼠标的 clientX / clientY，滚动后该点描述的就不再是同一处内容：内核按视口点重算，
// 浮层会钉在屏幕上、内容从底下滑走。记相对偏移 + 每次求解时从触发器当前 rect 折算，
// 浮层便随触发区（也就是随内容）一起移动，页面滚动与容器内滚动同样成立
const contextOffset = ref<{ x: number; y: number } | null>(null)
// 合成锚点：宽高为 0 的矩形，位置 = 触发器当前视口矩形 + 记录时的相对偏移
const contextAnchor = computed<FloatingVirtualAnchor | null>(() => {
  const offset = contextOffset.value
  const trigger = triggerRef.value
  if (!offset || !trigger) return null
  return {
    getBoundingClientRect() {
      const rect = trigger.getBoundingClientRect()
      const left = rect.left + offset.x
      const top = rect.top + offset.y
      return { left, top, right: left, bottom: top, width: 0, height: 0 }
    }
  }
})
// (v-model) 展开态：传值即受控（内部写入不生效，需外部更新），未传时组件自持
const openModel = useControlledModel<boolean>('open', false)
// 触发方式归一为数组后逐项判定
const triggerTypes = computed<DropdownTrigger[]>(() => {
  return Array.isArray(props.trigger) ? props.trigger : [props.trigger]
})
const useHover = computed<boolean>(() => triggerTypes.value.includes('hover'))
const useClick = computed<boolean>(() => triggerTypes.value.includes('click'))
const useContextMenu = computed<boolean>(() => triggerTypes.value.includes('contextmenu'))
// 是否需要「点击外部关闭」：click / contextmenu 触发时补齐（hover 由移出延迟收起承担）
const needOutsideClick = computed<boolean>(() => useClick.value || useContextMenu.value)
// 浮层内容来源：overlay 插槽优先，其次配置式 menus；两者皆空时不可展开（无浮层内容时不弹出）
const showOverlay = computed<boolean>(() => Boolean(slotsExist.overlay) || props.menus.length > 0)
const canOpen = computed<boolean>(() => !props.disabled && showOverlay.value)
// 箭头是否显示（arrow 传入对象时同样视为显示）
const showArrow = computed<boolean>(() => {
  return typeof props.arrow === 'boolean' ? props.arrow : true
})
// 箭头是否指向触发器中心
const arrowPointAtCenter = computed<boolean>(() => {
  return typeof props.arrow === 'object' && props.arrow?.pointAtCenter === true
})
// 实际方向：定位内核翻转 / 次轴自适应后的结果（宿主未挂载时退回期望方向）
const actualPlacement = computed<FloatingPlacement>(() => {
  return popupRef.value?.actualPlacement ?? props.placement ?? 'bottomLeft'
})
// 次轴对齐方式：Left 为 start，Right 为 end，无后缀为 center
const crossAlign = computed<'start' | 'center' | 'end'>(() => {
  const place = actualPlacement.value
  if (place.endsWith('Left')) {
    return 'start'
  }
  if (place.endsWith('Right')) {
    return 'end'
  }
  return 'center'
})
// 箭头中心距浮层对齐边的距离（px）：箭头元素边缘距边 6px + 箭头半宽 8px
const ARROW_CENTER_OFFSET = 14
// 触发器宽度：仅用于箭头指向中心时计算面板让位量
const anchorWidth = ref<number>(0)
// 箭头指向中心：移动**面板**（而非箭头）使箭头中心落在触发器中心 ——
// 箭头中心距面板对齐边固定为 ARROW_CENTER_OFFSET，故面板需沿次轴让位「锚点半宽 − 该距离」
const arrowCenterShift = computed<CSSProperties>(() => {
  if (!arrowPointAtCenter.value || crossAlign.value === 'center') {
    return {}
  }
  const shifted = anchorWidth.value / 2 - ARROW_CENTER_OFFSET
  return { marginLeft: `${crossAlign.value === 'start' ? shifted : -shifted}px` }
})
// 浮层面板的内联样式：动画时长变量（动画配置归皮肤层，见下方全局样式）+ 箭头让位位移；
// 使用者的 overlayStyle 最后合并，可覆盖定位与上述皮肤值（层级不受其影响，始终由 zIndex prop / 分配器决定）
const panelStyle = computed<CSSProperties>(() => ({
  '--dropdown-transition-duration': `${props.transitionDuration}ms`,
  ...arrowCenterShift.value,
  ...props.overlayStyle
}))
// 面板类名：方向类由宿主落在面板上，箭头 / 菜单皮肤以方向类 + 父子嵌套表达，无需解析方向字符串
const panelClass = computed<string>(() => {
  return ['va-dropdown-overlay', showArrow.value ? 'va-dropdown-has-arrow' : '', props.overlayClassName]
    .filter(Boolean)
    .join(' ')
})
// 面板与锚点的尺寸关系：菜单宽度不小于触发器宽度
// contextmenu 触发时浮层跟随鼠标定位，不做拉伸
const matchTriggerWidth = computed<'minWidth' | false>(() => {
  return useContextMenu.value ? false : 'minWidth'
})
// 过渡动画配置：宿主不含皮肤，动画名 / 各阶段类名由本组件提供（关键帧见下方全局样式）。
// 过渡类名统一带 `va-dropdown-` 前缀，避免全局裸名与宿主页面 / animate.css 撞名。
const panelTransitionProps: TransitionProps = {
  name: 'va-dropdown-slide',
  enterFromClass: 'va-dropdown-slide-enter',
  enterActiveClass: 'va-dropdown-slide-enter',
  enterToClass: 'va-dropdown-slide-enter va-dropdown-slide-enter-active',
  leaveFromClass: 'va-dropdown-slide-leave',
  leaveActiveClass: 'va-dropdown-slide-leave va-dropdown-slide-leave-active',
  leaveToClass: 'va-dropdown-slide-leave va-dropdown-slide-leave-active'
}
/** label 插槽透传给菜单渲染模块（菜单为渲染函数实现，无法在模板内直接消费插槽） */
function renderLabel(option: MenuOption): VNode[] | undefined {
  return slots.label?.({ option })
}
// 菜单上下文：任意层级的菜单项 / 子菜单据此回调，避免逐层透传 props
provide(dropdownMenuContextKey, {
  renderLabel,
  onSelect: onMenuSelect,
  isOpen: openModel
})
let showTimer: ReturnType<typeof setTimeout> | null = null // 延迟展开的定时器
let hideTimer: ReturnType<typeof setTimeout> | null = null // 延迟收起的定时器
/** 测量触发器宽度（箭头指向中心时面板需按此让位） */
function measureAnchor(): void {
  anchorWidth.value = triggerRef.value?.offsetWidth ?? 0
}
function clearShowTimer(): void {
  if (showTimer !== null) {
    clearTimeout(showTimer)
    showTimer = null
  }
}
function clearHideTimer(): void {
  if (hideTimer !== null) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}
function clearTimers(): void {
  clearShowTimer()
  clearHideTimer()
}
/**
 * 请求变更展开态
 *
 * notify 为假时不派发 openChange —— 菜单项点击导致的收起走此路径（onMenuSelect），
 * 文档约定「点击菜单项导致的收起不触发 openChange」
 */
function requestOpen(val: boolean, notify = true): void {
  if (val && !canOpen.value) {
    return
  }
  if (openModel.value === val) {
    return
  }
  // 写模型即完成两种路径：受控时只上报（显示以父侧回写为准），非受控时本地生效
  openModel.value = val
  if (val) {
    measureAnchor()
  }
  if (notify) {
    emits('openChange', val)
  }
}
/** 触发器移入：hover 触发时按 mouseEnterDelay 延迟展开 */
function onTriggerEnter(): void {
  if (!useHover.value) return
  clearHideTimer()
  if (openModel.value || !canOpen.value) return
  clearShowTimer()
  showTimer = setTimeout(() => {
    showTimer = null
    requestOpen(true)
  }, props.mouseEnterDelay)
}
/**
 * 触发器移出：无论是否已展开都先取消「待展开」定时器，再按 mouseLeaveDelay 延迟收起（移入浮层会取消）。
 * ⚠️ 取消必须先于「是否已展开」判定：若未展开就早返回，快速划过触发器时鼠标已离开、
 * 延迟展开仍会照常触发
 */
function onTriggerLeave(): void {
  if (!useHover.value) return
  clearShowTimer()
  if (!openModel.value) return
  scheduleHide()
}
/** 浮层移入：取消待执行的收起（鼠标从触发器移到浮层时必经此处） */
function onPanelEnter(): void {
  if (useHover.value) {
    clearHideTimer()
  }
}
/** 浮层移出：hover 触发时延迟收起 */
function onPanelLeave(): void {
  if (useHover.value) {
    scheduleHide()
  }
}
function scheduleHide(): void {
  clearHideTimer()
  hideTimer = setTimeout(() => {
    hideTimer = null
    requestOpen(false)
  }, props.mouseLeaveDelay)
}
/**
 * 触发器点击：click 触发时切换展开态；contextmenu 触发时左键点击收起 —— 右键唤起的菜单没有
 * 左键 toggle 语义，但「点触发器关掉它」是最直觉的关闭动作
 */
function onTriggerClick(): void {
  if (useClick.value) {
    clearTimers()
    requestOpen(!openModel.value)
    return
  }
  if (useContextMenu.value && openModel.value) {
    clearTimers()
    requestOpen(false)
  }
}
/**
 * 触发器右键：contextmenu 触发时阻止默认菜单，并以「右键点相对触发器的偏移」为锚点展开
 * （展开状态下重复右键只更新偏移，面板保持打开、平滑跟随，不经历收起再展开）
 */
function onTriggerContextMenu(e: MouseEvent): void {
  if (!useContextMenu.value || !canOpen.value) return
  e.preventDefault()
  clearTimers()
  const rect = triggerRef.value?.getBoundingClientRect()
  contextOffset.value = rect ? { x: e.clientX - rect.left, y: e.clientY - rect.top } : null
  requestOpen(true)
}
/** 面板 / 触发器 esc：click / contextmenu 触发时关闭 */
function onEscKeydown(): void {
  if (!needOutsideClick.value || !openModel.value) return
  requestOpen(false)
}
/**
 * 外部点击 / 承载层关闭：两种「非用户主动切换」的收起，统一清理定时器后关闭。
 * 「面板外 && 触发器外」的判定与监听挂卸已下沉到宿主（Popup），此处只接收上报结果
 */
function closeFromOutside(): void {
  clearTimers()
  requestOpen(false)
}
// 承载层（Modal / Drawer / Dialog / 外层浮层面板）关闭时同样收起：承载层内容常驻不卸载，浮层不会随
// 容器消失，若保持打开，容器重开时会以「仍打开」的状态冒出来；Esc / 程序化关闭都不产生 document click，
// 故必须显式收起（订阅实现见 utils/z-index.ts 的 useContainerClose）
useContainerClose(closeFromOutside)
/** 菜单项点击：触发 menuClick；无子项的菜单项点击后收起浮层（任意菜单项点击即关闭，含链接项） */
function onMenuSelect(option: MenuOption): void {
  if (option.disabled || option.loading) return
  emits('menuClick', option.key, option)
  if (option.children?.length) return
  requestOpen(false, false)
}
// 展开态变化时同步锚点：收起清除鼠标锚点（外部点击监听的挂卸由宿主按 show 负责）
watch(
  openModel,
  (visible) => {
    if (visible) return
    contextOffset.value = null
  },
  { immediate: true }
)
// 触发器宽度变化时刷新让位量（如按钮 loading 文案变化导致宽度变化）
useResizeObserver(triggerRef, () => {
  measureAnchor()
})
// 受控 open 初始为真时，挂载后再测一次锚点宽度，避免首帧以 0 计算让位量
onMounted(measureAnchor)
// 卸载时清理定时器，避免回调在组件卸载后仍触发（外部点击监听由宿主自行移除）
onBeforeUnmount(clearTimers)
</script>
<template>
  <!-- 触发器与浮层为**兄弟节点**：浮层在 to: false 就地渲染时会落进根容器内，
       若与触发器同体，浮层内的点击会冒泡到触发器的 click 监听而误触发「切换展开态」 -->
  <div class="va-dropdown-wrap">
    <span
      ref="triggerRef"
      class="va-dropdown-trigger"
      :class="{ 'va-dropdown-trigger-disabled': disabled }"
      @mouseenter="onTriggerEnter"
      @mouseleave="onTriggerLeave"
      @click="onTriggerClick"
      @contextmenu="onTriggerContextMenu"
      @keydown.esc="onEscKeydown"
    >
      <slot></slot>
    </span>
    <!-- 浮层宿主承担 Teleport / 首帧优化 / Transition / 关闭语义 / 层级 / 箭头 DOM；
         面板级监听经宿主的 $attrs 落到面板上（宿主根节点是 Teleport，需显式透传） -->
    <Popup
      ref="popupRef"
      :show="openModel && showOverlay"
      :to="to"
      :destroy-on-hide="destroyOnHide"
      :anchor="triggerRef"
      :virtual-anchor="contextAnchor"
      :placement="placement"
      :flip="flip"
      :shift="flip"
      :offset="4"
      :match-trigger-width="matchTriggerWidth"
      :arrow="showArrow"
      arrow-class="va-dropdown-arrow"
      :panel-class="panelClass"
      :panel-style="panelStyle"
      :z-index="zIndex"
      :default-z-index="FLOATING_LAYER_Z_INDEX.select"
      :transition-props="panelTransitionProps"
      :close-on-outside-click="needOutsideClick"
      @mouseenter="onPanelEnter"
      @mouseleave="onPanelLeave"
      @keydown.esc="onEscKeydown"
      @outside-click="closeFromOutside"
    >
      <!-- 菜单皮肤承载层：面板只做定位盒与箭头槽位，皮肤（背景 / 圆角 / 阴影 / 内边距）落在此层 -->
      <div class="va-dropdown-content">
        <slot name="overlay">
          <DropdownMenu :options="menus" />
        </slot>
      </div>
    </Popup>
  </div>
</template>
<style lang="less">
/* 触发器：包裹用户内容并作为浮层锚点，尺寸不额外增加 */
.va-dropdown-trigger {
  display: inline-block;
}
.va-dropdown-wrap {
  position: relative;
  display: inline-block;
  font-size: 14px;
}
.va-dropdown-trigger-disabled {
  cursor: not-allowed;
  /* 按钮触发器：改用禁用配色，不再叠加整体透明度 */
  .va-btn-wrap {
    color: var(--va-text-color-disabled);
    border-color: var(--va-border-color);
    background-color: var(--va-fill-color-1);
  }
  /* 其他触发器（链接 / 文本等）：降低整体不透明度示意禁用 */
  > *:not(.va-btn-wrap) {
    opacity: 0.65;
  }
  * {
    pointer-events: none;
  }
}

/* 「面板壳 + 箭头 + 菜单内容 + 动画」的样式按命名空间收口，避免外溢到宿主页面。
   面板与箭头由 <Popup> 渲染并 Teleport 到 body，菜单内容由 DropdownMenu.ts 的渲染函数生成。
   收口口径分三类，缺一即外溢到宿主页面：
   ① 面板 / 箭头几何 —— 一律以 .va-dropdown-overlay 收口；
   ② 菜单内容 —— 一律以 .va-dropdown-overlay 收口（子菜单面板含同类名，故自动命中）；
   ③ 动画类 —— 类名由 <Transition> 落在面板上，无法用①②收口，故类名统一加 `va-dropdown-` 前缀，
      避免全局裸名与宿主页面 / animate.css 撞名 */
.va-dropdown-overlay {
  width: max-content;
  outline: none;
  font-size: 14px;
  --dropdown-arrow-edge: 6px;
  &.va-dropdown-has-arrow.va-popup-placement-top,
  &.va-dropdown-has-arrow.va-popup-placement-topLeft,
  &.va-dropdown-has-arrow.va-popup-placement-topRight {
    padding-bottom: 12px;
  }
  &.va-dropdown-has-arrow.va-popup-placement-bottom,
  &.va-dropdown-has-arrow.va-popup-placement-bottomLeft,
  &.va-dropdown-has-arrow.va-popup-placement-bottomRight {
    padding-top: 12px;
  }
  .va-dropdown-content {
    padding: 4px;
    color: var(--va-text-color-1);
    background-color: var(--va-bg-elevated-color);
    background-clip: padding-box;
    border-radius: 8px;
    cursor: auto;
    box-shadow: var(--va-popup-shadow);
  }
  .va-dropdown-arrow {
    position: absolute;
    z-index: 9;
    display: block;
    pointer-events: none;
    width: 16px;
    height: 16px;
    overflow: hidden;
    &::before {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 16px;
      height: 8px;
      background-color: var(--va-bg-elevated-color);
      clip-path: path(
        'M 0 8 A 4 4 0 0 0 2.82842712474619 6.82842712474619 L 6.585786437626905 3.0710678118654755 A 2 2 0 0 1 9.414213562373096 3.0710678118654755 L 13.17157287525381 6.82842712474619 A 4 4 0 0 0 16 8 Z'
      );
      content: '';
    }
    &::after {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      width: 8.970562748477143px;
      height: 8.970562748477143px;
      margin: auto;
      border-radius: 0 0 2px 0;
      transform: translateY(50%) rotate(-135deg);
      box-shadow: 3px 3px 7px rgba(0, 0, 0, 0.1);
      z-index: 0;
      background: transparent;
      content: '';
    }
  }
  &.va-popup-placement-top .va-dropdown-arrow,
  &.va-popup-placement-topLeft .va-dropdown-arrow,
  &.va-popup-placement-topRight .va-dropdown-arrow {
    bottom: 12px;
    transform: translateY(100%) rotate(180deg);
  }
  &.va-popup-placement-bottom .va-dropdown-arrow,
  &.va-popup-placement-bottomLeft .va-dropdown-arrow,
  &.va-popup-placement-bottomRight .va-dropdown-arrow {
    top: 12px;
    transform: translateY(-100%);
  }
  &.va-popup-placement-top .va-dropdown-arrow,
  &.va-popup-placement-bottom .va-dropdown-arrow {
    left: 50%;
  }
  &.va-popup-placement-top .va-dropdown-arrow {
    transform: translateX(-50%) translateY(100%) rotate(180deg);
  }
  &.va-popup-placement-bottom .va-dropdown-arrow {
    transform: translateX(-50%) translateY(-100%);
  }
  &.va-popup-placement-topLeft .va-dropdown-arrow,
  &.va-popup-placement-bottomLeft .va-dropdown-arrow {
    left: var(--dropdown-arrow-edge);
  }
  &.va-popup-placement-topRight .va-dropdown-arrow,
  &.va-popup-placement-bottomRight .va-dropdown-arrow {
    right: var(--dropdown-arrow-edge);
  }
  .va-dropdown-menu {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .va-dropdown-menu-divider {
    height: 1px;
    margin: 4px 0;
    overflow: hidden;
    line-height: 0;
    background-color: var(--va-border-split-color);
  }
  .va-dropdown-menu-group-title {
    padding: 5px 12px;
    color: var(--va-text-color-3);
    font-size: 14px;
    line-height: 22px;
    transition: all 0.3s;
  }
  .va-dropdown-menu-group-list {
    margin: 0 8px;
    padding: 0;
    list-style: none;
  }
  .va-dropdown-menu-item {
    position: relative;
    color: var(--va-text-color-1);
    font-size: 14px;
    line-height: 22px;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s;
    &:not(.va-dropdown-menu-item-disabled):hover {
      background-color: var(--va-fill-color-1);
    }
  }
  .va-dropdown-menu-item-content {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 12px;
    color: inherit;
    text-decoration: none;
  }
  .va-dropdown-menu-item-label {
    flex: 1;
    white-space: nowrap;
  }
  .va-dropdown-menu-item-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 14px;
    font-size: 14px;
    .va-dropdown-menu-item-loading {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1em;
      height: 1em;
      font-size: 14px;
      animation: va-dropdown-spin 1s linear infinite;
    }
  }
  .va-dropdown-menu-item-arrow {
    position: absolute;
    top: 50%;
    right: 8px;
    display: inline-flex;
    align-items: center;
    color: var(--va-text-color-3);
    font-size: 12px;
    transform: translateY(-50%);
  }
  .va-dropdown-menu-item-disabled {
    color: var(--va-text-color-disabled);
    cursor: not-allowed;
    .va-dropdown-menu-item-content {
      pointer-events: none;
    }
  }
  .va-dropdown-menu-item-danger {
    color: var(--va-error-color);
    &:not(.va-dropdown-menu-item-disabled):hover {
      color: var(--va-text-color-solid);
      background-color: var(--va-error-color);
    }
  }
  .va-dropdown-menu-item-submenu > .va-dropdown-menu-item-content {
    padding-right: 24px;
  }
}
.va-dropdown-submenu-overlay {
  padding: 4px;
  background-color: var(--va-bg-elevated-color);
  background-clip: padding-box;
  border-radius: 8px;
  box-shadow: var(--va-popup-shadow);
}
@keyframes va-dropdown-spin {
  100% {
    transform: rotate(360deg);
  }
}
.va-dropdown-slide-enter,
.va-dropdown-slide-leave {
  animation-duration: var(--dropdown-transition-duration);
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-dropdown-slide-enter {
  scale: none;
  opacity: 0;
  animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
}
.va-dropdown-slide-enter-active {
  animation-name: va-dropdown-slide-in;
  animation-play-state: running;
}
.va-dropdown-slide-leave {
  animation-timing-function: cubic-bezier(0.755, 0.05, 0.855, 0.06);
}
.va-dropdown-slide-leave-active {
  animation-name: va-dropdown-slide-out;
  animation-play-state: running;
}
@keyframes va-dropdown-slide-in {
  0% {
    scale: 1 0.8;
    opacity: 0;
  }
  100% {
    scale: 1;
    opacity: 1;
  }
}
@keyframes va-dropdown-slide-out {
  0% {
    scale: 1;
    opacity: 1;
  }
  100% {
    scale: 1 0.8;
    opacity: 0;
  }
}
.va-dropdown-zoom-enter,
.va-dropdown-zoom-leave {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-dropdown-zoom-enter {
  scale: 0.8;
  opacity: 0;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1);
}
.va-dropdown-zoom-enter-active {
  animation-name: va-dropdown-zoom-in;
  animation-play-state: running;
}
.va-dropdown-zoom-leave {
  animation-timing-function: cubic-bezier(0.78, 0.14, 0.15, 0.86);
}
.va-dropdown-zoom-leave-active {
  animation-name: va-dropdown-zoom-out;
  animation-play-state: running;
}
@keyframes va-dropdown-zoom-in {
  0% {
    scale: 0.8;
    opacity: 0;
  }
  100% {
    scale: 1;
    opacity: 1;
  }
}
@keyframes va-dropdown-zoom-out {
  0% {
    scale: 1;
    opacity: 1;
  }
  100% {
    scale: 0.8;
    opacity: 0;
  }
}
</style>
