<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, useSlots, watch } from 'vue'
import type { VNode, VNodeChild } from 'vue'
import {
  FLOATING_LAYER_Z_INDEX,
  injectFromChain,
  siderCollapsedKey,
  useControlledModel,
  useSlotsExist
} from 'components/utils'
import MenuNodes from './MenuNodes'
import { getItemKey, menuContextKey } from './context'
import type { MenuContext } from './context'
import { splitOverflowItems } from './overflow'
import { parseSlotItems } from './slotItems'
import type {
  ItemType,
  MenuExpandIconInfo,
  MenuInfo,
  MenuKey,
  MenuMode,
  MenuSelectInfo,
  MenuTheme,
  SubMenuType
} from './interface'

/**
 * 导航菜单
 *
 * 以 `items` 配置描述菜单结构：`children` 表示子菜单、`type: 'group'` 表示分组、`type: 'divider'` 表示分割线。
 * 展开与选中状态受控（`v-model:openKeys` / `v-model:selectedKeys`）与非受控均可使用。
 */
export interface Props {
  // 双向绑定
  openKeys?: MenuKey[] // 当前展开的子菜单 key 数组
  selectedKeys?: MenuKey[] // 当前选中的菜单项 key 数组
  // 内容数据
  items?: ItemType[] // 菜单内容
  // 形态外观
  mode?: MenuMode // 菜单类型
  theme?: MenuTheme // 主题颜色
  inlineCollapsed?: boolean // inline 模式下是否收起（收起时子菜单改为浮层展开）；外层为 LayoutSider 时以其收起态为准
  inlineIndent?: number // inline 模式每一级菜单项的缩进宽度
  expandIcon?: (info: MenuExpandIconInfo) => VNodeChild // 自定义子菜单的展开收起图标
  // 状态反馈
  disabled?: boolean // 是否禁用整个菜单
  selectable?: boolean // 是否允许选中
  multiple?: boolean // 是否允许多选
  // 行为交互
  triggerSubMenuAction?: 'click' | 'hover' // 子菜单的展开触发方式
  subMenuOpenDelay?: number // 鼠标进入子菜单后开启的延时，单位秒
  subMenuCloseDelay?: number // 鼠标离开子菜单后关闭的延时，单位秒
  forceSubMenuRender?: boolean // 是否在子菜单展示之前就渲染进 DOM（首次展开因而无需等待挂载）
}

export interface MenuSlots {
  default?: () => VNode[] // 子组件式菜单内容（MenuItem / MenuSubMenu / MenuItemGroup / MenuDivider）
  expandIcon?: (info: MenuExpandIconInfo) => VNode[]
  overflowedIndicator?: () => VNode[] // 水平空间不足时收进省略子菜单的指示器，缺省为内置三点图标
}

const props = withDefaults(defineProps<Props>(), {
  openKeys: undefined,
  selectedKeys: undefined,
  items: () => [],
  mode: 'vertical',
  theme: 'light',
  inlineCollapsed: false,
  inlineIndent: 24,
  expandIcon: undefined,
  disabled: false,
  selectable: true,
  multiple: false,
  triggerSubMenuAction: 'hover',
  subMenuOpenDelay: 0,
  subMenuCloseDelay: 0.1,
  forceSubMenuRender: false
})
defineSlots<MenuSlots>()

const emit = defineEmits<{
  click: [info: MenuInfo] // 点击菜单项时调用
  deselect: [info: MenuSelectInfo] // 取消选中时调用，仅在 multiple 生效
  openChange: [openKeys: MenuKey[]] // 子菜单展开 / 收起时调用
  select: [info: MenuSelectInfo] // 被选中时调用
  'update:openKeys': [openKeys: MenuKey[]] // 展开的子菜单 key 数组变化
  'update:selectedKeys': [selectedKeys: MenuKey[]] // 选中的菜单项 key 数组变化
}>()

const EMPTY_KEYS: MenuKey[] = [] // 稳定的空数组：避免每次渲染都产生新引用而触发子组件更新
// 显式标注插槽类型：`useSlots()` 的返回值参与 `menuItems` / `displayItems` 的推导，构成推断环
// （构建期的 dts 程序会报 TS7022 / TS7024），标注后即断开；类型与 `defineSlots<MenuSlots>()` 一致
const slots: MenuSlots = useSlots()
// 溢出指示器无作用域参数：按「是否渲染内容」判定，空插槽回落到内置三点图标
const slotsExist = useSlotsExist(['overflowedIndicator'])
// 强调色与选中底色：皮肤 CSS 直接消费公开令牌 `--va-menu-primary-*`（未配置时回落到全局主色）。
// 组件级主色由 ConfigProvider 写在作用域节点上；浮层面板经 Teleport 脱离作用域时，
// Provider 的边界转发会把这些令牌一并带到面板根节点，因此不再需要把私有变量随节点下发。

// (v-model:openKeys) 展开的子菜单 key 集合：传值即受控，未传时组件自持
// (v-model:selectedKeys) 选中的菜单项 key 集合：传值即受控，未传时组件自持
// 注：两个模型读到的都可能是父级数组本体，写入必须整体替换（禁止 push / splice）
const openKeysModel = useControlledModel<MenuKey[]>('openKeys', [])
const selectedKeysModel = useControlledModel<MenuKey[]>('selectedKeys', [])

// 当前激活路径：悬浮或焦点所在项的完整 key 链（含祖先）。子菜单浮层经 Teleport 脱离 DOM 树，
// 浮层内的项被悬浮时父级标题无法用 `:hover` 感知，故统一由这条路径驱动高亮
const activeKeys = ref<MenuKey[]>([])
function changeActiveKeys(keys: MenuKey[]): void {
  activeKeys.value = keys
}

// 模式归一：inline 收起后菜单退化为 vertical（子菜单改用浮层承载），样式与布局随之为同一套
// 外层侧边栏下发的收起态优先：此时菜单宽度由侧边栏决定，自身 inlineCollapsed 不再参与
const siderCollapsed = injectFromChain(siderCollapsedKey) ?? null
const collapsed = computed(() => Boolean(siderCollapsed?.value ?? props.inlineCollapsed))
const mergedInlineCollapsed = computed(() => (props.mode === 'inline' || props.mode === 'vertical') && collapsed.value)
const mergedMode = computed<MenuMode>(() => (mergedInlineCollapsed.value ? 'vertical' : props.mode))
const isInlineMode = computed(() => mergedMode.value === 'inline')
const theme = computed(() => props.theme)

// 菜单内容：组件式写法（default 插槽）存在时以插槽为准，否则取 items（项目统一约定：插槽优先于 prop）
// 子组件只承载配置描述，这里读回为与 items 同构的配置树，两条数据源因此共用后续全部逻辑
const menuItems = computed<ItemType[]>(() => (slots.default ? parseSlotItems(slots.default()) : props.items))

// 水平溢出：放不下的菜单项收进「…」子菜单。起点由内核测量后回传，切分后的配置树参与
// 渲染与下方索引，故溢出子菜单对 keyPath、父级高亮、后代收起也与用户配置等价
const overflowStart = ref<number>(Number.POSITIVE_INFINITY)
const displayItems = computed<ItemType[]>(() =>
  props.mode === 'horizontal'
    ? splitOverflowItems(
        menuItems.value,
        overflowStart.value,
        slotsExist.overflowedIndicator ? slots.overflowedIndicator : undefined
      )
    : menuItems.value
)

// 结构索引：key → 祖先链与是否为子菜单，供 keyPath、父级高亮、后代收起使用
// 索引建立在切分后的配置树上：溢出子菜单合成于根组件，其子项因此与平铺时同源
const keyMetaMap = computed(() => {
  const map = new Map<MenuKey, { parents: MenuKey[]; isSubMenu: boolean }>()
  const walk = (nodes: ItemType[], parents: MenuKey[]): void => {
    nodes.forEach((node, index) => {
      if (!node || ('type' in node && node.type === 'divider')) {
        return
      }
      if ('type' in node && node.type === 'group') {
        walk(node.children ?? [], parents)
        return
      }
      const isSubMenu = 'children' in node && Array.isArray(node.children)
      // key 的取法与渲染内核同源（`getItemKey`）：配置未提供 key 时同样按下标兜底，
      // 否则本索引存下的 key 与内核渲染出的 key 对不上，父级高亮与后代收起都会失准
      const key = getItemKey(node, index)
      map.set(key, { parents, isSubMenu })
      if (isSubMenu) {
        walk((node as SubMenuType).children, [...parents, key])
      }
    })
  }
  walk(displayItems.value, [])
  return map
})
// 含选中项的子菜单整链高亮：父级被选中态需要它（内嵌与浮层两种形态共用）
const selectedSubMenuKeys = computed(() => {
  const keys = new Set<MenuKey>()
  selectedKeysModel.value.forEach((key) => {
    keyMetaMap.value.get(key)?.parents.forEach((parent) => keys.add(parent))
  })
  return [...keys]
})

function isSameKeys(current: MenuKey[], next: MenuKey[]): boolean {
  return current.length === next.length && next.every((key) => current.includes(key))
}

/** 后代 key：浮层型子菜单关闭时须一并收起，否则后代留在展开集合中形成「幽灵展开」 */
function collectDescendantKeys(key: MenuKey): MenuKey[] {
  const keys: MenuKey[] = []
  keyMetaMap.value.forEach((meta, itemKey) => {
    if (meta.parents.includes(key)) {
      keys.push(itemKey)
    }
  })
  return keys
}

function triggerOpenKeys(keys: MenuKey[]): void {
  openKeysModel.value = keys
  emit('openChange', keys)
}

function handleOpenChange(key: MenuKey, open: boolean): void {
  let keys = openKeysModel.value.filter((item) => item !== key)
  if (open) {
    keys.push(key)
  } else if (!isInlineMode.value) {
    const descendants = collectDescendantKeys(key)
    keys = keys.filter((item) => !descendants.includes(item))
  }
  if (!isSameKeys(keys, openKeysModel.value)) {
    triggerOpenKeys(keys)
  }
}

function handleItemClick(info: MenuInfo): void {
  emit('click', info)
  if (props.selectable) {
    const { key } = info
    const existed = selectedKeysModel.value.includes(key)
    const nextKeys = props.multiple
      ? existed
        ? selectedKeysModel.value.filter((item) => item !== key)
        : [...selectedKeysModel.value, key]
      : [key]
    if (!isSameKeys(nextKeys, selectedKeysModel.value)) {
      // 写模型即完成两种路径：受控时只回传（等外部更新后生效），非受控直接生效
      selectedKeysModel.value = nextKeys
      const menuSelectInfo: MenuSelectInfo = { ...info, selectedKeys: nextKeys }
      if (existed && props.multiple) {
        emit('deselect', menuSelectInfo)
      } else {
        emit('select', menuSelectInfo)
      }
    }
  }
  // 浮层型子菜单在选中后收起；多选不收起，便于连续勾选
  if (!isInlineMode.value && !props.multiple && openKeysModel.value.length) {
    triggerOpenKeys([])
  }
}

function handleTitleClick(item: SubMenuType, domEvent: MouseEvent): void {
  item.onTitleClick?.({ key: item.key, domEvent })
  if (isInlineMode.value) {
    handleOpenChange(item.key, !openKeysModel.value.includes(item.key))
  } else if (props.triggerSubMenuAction === 'click') {
    // 点击触发时同级只保留一个展开项，与「点击外部即收起」的语义一致
    triggerOpenKeys(openKeysModel.value.includes(item.key) ? [] : [item.key])
  }
}

// 展开集合在 inline 与浮层形态之间不可直接沿用（浮层态无处表达「内嵌展开」），故缓存后还原
const cachedOpenKeys = ref<MenuKey[]>([...openKeysModel.value])
let modeInitialized = false
watch(
  openKeysModel,
  (keys) => {
    if (isInlineMode.value) {
      cachedOpenKeys.value = [...keys]
    }
  },
  { immediate: true }
)
// 收起瞬间保留内嵌渲染：子菜单列表的收起动画要一个动画时长才播完，若当即换成浮层形态，
// 列表会整块消失、收起过程少一段「内容收拢」的动作（时长与样式表里的折叠过渡同源）
const INLINE_COLLAPSE_DURATION = 200
const retainingInline = ref(false)
let retainInlineTimer: ReturnType<typeof setTimeout> | undefined

function setRetainingInline(retaining: boolean): void {
  if (retainInlineTimer !== undefined) {
    clearTimeout(retainInlineTimer)
    retainInlineTimer = undefined
  }
  retainingInline.value = retaining
  if (retaining) {
    retainInlineTimer = setTimeout(() => {
      retainingInline.value = false
      retainInlineTimer = undefined
    }, INLINE_COLLAPSE_DURATION)
  }
}

watch(
  isInlineMode,
  (inline) => {
    if (!modeInitialized) {
      modeInitialized = true
      return
    }
    if (inline) {
      setRetainingInline(false)
      openKeysModel.value = [...cachedOpenKeys.value]
    } else if (openKeysModel.value.length) {
      setRetainingInline(true)
      triggerOpenKeys([])
    }
  },
  { immediate: true }
)

// 展开图标：插槽优先于属性（项目统一约定）；图标类名由渲染内核统一补，与子菜单级 expandIcon 同源
const expandIcon = computed<MenuContext['expandIcon']['value']>(() => {
  const fromSlot = slots.expandIcon
  const fromProp = props.expandIcon
  if (!fromSlot && !fromProp) {
    return undefined
  }
  return (info: MenuExpandIconInfo): VNodeChild => (fromSlot ? fromSlot(info) : fromProp?.(info))
})

/** 点击触发模式下，浮层需在点击菜单外部时收起 */
function handleDocumentMouseDown(event: MouseEvent): void {
  if (props.triggerSubMenuAction !== 'click' || isInlineMode.value || !openKeysModel.value.length) {
    return
  }
  const target = event.target as HTMLElement | null
  if (target?.closest('.va-menu-wrap') || target?.closest('.va-menu-submenu-popup')) {
    return
  }
  triggerOpenKeys([])
}
onMounted(() => {
  // 文档级监听在挂载后挂接：SSR 环境下没有 document
  if (typeof document !== 'undefined') {
    document.addEventListener('mousedown', handleDocumentMouseDown, true)
  }
})
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('mousedown', handleDocumentMouseDown, true)
  }
  if (retainInlineTimer !== undefined) {
    clearTimeout(retainInlineTimer)
  }
})

provide<MenuContext>(menuContextKey, {
  mode: mergedMode,
  theme,
  inlineCollapsed: mergedInlineCollapsed,
  retainingInline,
  inlineIndent: computed(() => props.inlineIndent),
  disabled: computed(() => props.disabled),
  triggerSubMenuAction: computed(() => props.triggerSubMenuAction),
  subMenuOpenDelay: computed(() => props.subMenuOpenDelay),
  subMenuCloseDelay: computed(() => props.subMenuCloseDelay),
  openKeys: openKeysModel,
  selectedKeys: selectedKeysModel,
  activeKeys,
  changeActiveKeys,
  overflowStart,
  onOverflowChange: (start: number) => {
    overflowStart.value = start
  },
  overflowedIndicator: computed(() => (slotsExist.overflowedIndicator ? slots.overflowedIndicator : undefined)),
  forceSubMenuRender: computed(() => props.forceSubMenuRender),
  selectedSubMenuKeys,
  subMenuZIndex: FLOATING_LAYER_Z_INDEX.select,
  expandIcon,
  onOpenChange: handleOpenChange,
  onItemClick: handleItemClick,
  onTitleClick: handleTitleClick
})
</script>

<template>
  <MenuNodes :nodes="displayItems" is-root :level="1" :parent-keys="EMPTY_KEYS" />
</template>

<style lang="less">
/**
 * 整棵菜单树由内部渲染内核（`MenuNodes`）递归生成；样式按命名空间收口，避免外溢到宿主页面。
 * 除主题变量外，其余规则一律以 `.va-menu-wrap`（根列表）
 * 与 `.va-menu-submenu-popup` / `.va-menu-tooltip-popup`（浮层面板）三个锚点收口。
 */
/* 主题变量：`<ul>` 与浮层面板都会带上主题类，故两处都能取到值。
   主色直接消费公开令牌 `--va-menu-primary-*`：ConfigProvider 写在作用域节点上，浮层由边界转发带入，
   因此不需要在组件内声明私有主色变量 */
.va-menu-light {
  --menu-background: var(--va-bg-container-color);
  /* 弹出子菜单是浮层：暗色下取 elevated，避免与页面容器同色 */
  --menu-popup-background: var(--va-bg-elevated-color);
  --menu-color: var(--va-text-color-1);
  --menu-border-color: var(--va-border-split-color);
  /* 悬浮态只换底色、不换字色（字色与常态一致） */
  --menu-item-hover-color: var(--va-text-color-1);
  --menu-item-hover-background: var(--va-fill-color-2);
  /* 选中项是「主色文字」：优先跟随组件级主色文字桥，未配置时回落 primary-text 语义位 */
  --menu-item-selected-color: var(--va-menu-primary-text-color, var(--va-primary-text-color));
  /* 选中态底色取主色的最浅一阶：组件级主色浅底桥，未配置时回落主色浅底 */
  --menu-item-selected-background: var(--va-menu-primary-palette, var(--va-primary-bg-color));
  /* 水平菜单：浅色由下划线表达选中，故不着底色 */
  --menu-horizontal-selected-background: transparent;
  /* 水平菜单状态条（下划线）粗细 */
  --menu-horizontal-active-bar-height: 2px;
  /* 水平菜单容器下边界的厚度：浅色有一条边界，水平项需上移同量，状态条才压在边界上 */
  --menu-horizontal-active-bar-border-size: 1px;
  --menu-item-danger-color: var(--va-error-color);
  /* 危险项的悬浮字色：浅色下与常态同色 */
  --menu-item-danger-hover-color: var(--va-error-color);
  /* 危险项按下 / 选中时的底色：错误色的最浅一阶 */
  --menu-item-danger-active-background: var(--va-error-bg-color);
  --menu-item-danger-selected-background: var(--va-error-bg-color);
  --menu-item-danger-selected-color: var(--va-error-color);
  --menu-item-disabled-color: var(--va-text-color-disabled);
  --menu-group-title-color: var(--va-text-color-3);
  --menu-inline-submenu-background: var(--va-fill-color-1);
}
.va-menu-dark {
  --menu-background: var(--va-cp-menu-dark-bg-color, var(--va-bg-brand-dark-color, #001529));
  --menu-popup-background: var(--va-cp-menu-dark-bg-color, var(--va-bg-brand-dark-color, #001529));
  --menu-color: rgba(255, 255, 255, 0.65);
  --menu-border-color: rgba(255, 255, 255, 0.12);
  --menu-item-hover-color: #fff;
  --menu-item-hover-background: rgba(255, 255, 255, 0.08);
  --menu-item-selected-color: #fff;
  --menu-item-selected-background: var(--va-menu-primary-color, var(--va-primary-color));
  --menu-horizontal-selected-background: var(--va-menu-primary-color, var(--va-primary-color));
  --menu-horizontal-active-bar-height: 0;
  --menu-horizontal-active-bar-border-size: 0px;
  --menu-item-danger-color: var(--va-error-color);
  --menu-item-danger-hover-color: var(--va-error-color);
  --menu-item-danger-active-background: var(--va-error-color);
  --menu-item-danger-selected-background: var(--va-error-color);
  --menu-item-disabled-color: rgba(255, 255, 255, 0.25);
  --menu-group-title-color: rgba(255, 255, 255, 0.65);
  --menu-inline-submenu-background: var(--va-cp-menu-dark-bg-deep-color, var(--va-bg-brand-dark-deep-color, #000c17));
}
.va-menu-wrap {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-size: 14px;
  line-height: 1.5714285714285714;
  color: var(--menu-color);
  background-color: var(--va-menu-background, var(--menu-background));
  list-style: none;
  outline: none;
  transition: width 0.3s cubic-bezier(0.2, 0, 0, 1);
}
.va-menu-wrap.va-menu-root {
  margin: 0;
  padding: 0;
  list-style: none;
}
.va-menu-wrap.va-menu-horizontal {
  display: flex;
  flex-wrap: nowrap;
  line-height: 46px;
  border-bottom: 1px solid var(--menu-border-color);
}
.va-menu-wrap.va-menu-vertical,
.va-menu-wrap.va-menu-inline {
  width: 100%;
}
.va-menu-wrap.va-menu-light.va-menu-vertical,
.va-menu-wrap.va-menu-light.va-menu-inline {
  border-right: 1px solid var(--menu-border-color);
}
.va-menu-wrap.va-menu-vertical,
.va-menu-wrap.va-menu-inline,
.va-menu-submenu-list {
  &::before,
  &::after {
    display: table;
    content: '';
  }
  &::after {
    clear: both;
  }
}
.va-menu-submenu-popup {
  min-width: 160px;
  font-size: 14px;
  line-height: 1.5714285714285714;
  color: var(--menu-color);
  background-color: var(--va-menu-popup-background, var(--menu-popup-background));
  border-radius: 8px;
  box-shadow:
    0 3px 6px -4px rgba(0, 0, 0, 0.12),
    0 6px 16px 0 var(--va-shadow-color),
    0 9px 28px 8px rgba(0, 0, 0, 0.05);
}
.va-menu-tooltip-popup {
  --menu-tooltip-background: var(--va-bg-spotlight-color);
  width: max-content;
  pointer-events: none;
  &.va-popup-placement-right,
  &.va-popup-placement-rightTop,
  &.va-popup-placement-rightBottom {
    padding-left: 12px;
  }
  &.va-popup-placement-left,
  &.va-popup-placement-leftTop,
  &.va-popup-placement-leftBottom {
    padding-right: 12px;
  }
  .va-menu-tooltip-card {
    max-width: 250px;
    min-height: 32px;
    padding: 6px 8px;
    font-size: 14px;
    line-height: 1.5714285714285714;
    color: #fff;
    word-break: break-word;
    background-color: var(--menu-tooltip-background);
    border-radius: 6px;
    box-shadow:
      0 6px 16px 0 var(--va-shadow-color),
      0 3px 6px -4px rgba(0, 0, 0, 0.12),
      0 9px 28px 8px rgba(0, 0, 0, 0.05);
  }
  .va-menu-tooltip-arrow {
    position: absolute;
    z-index: 9;
    display: block;
    pointer-events: none;
    width: 16px;
    height: 16px;
    overflow: hidden;
    transition: top 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
    &::before {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 16px;
      height: 8px;
      background-color: var(--menu-tooltip-background);
      clip-path: path(
        'M 0 8 A 4 4 0 0 0 2.82842712474619 6.82842712474619 L 6.585786437626905 3.0710678118654755 A 2 2 0 0 1 9.414213562373096 3.0710678118654755 L 13.17157287525381 6.82842712474619 A 4 4 0 0 0 16 8 Z'
      );
      content: '';
    }
    &::after {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      width: 8.970562748477143px;
      height: 8.970562748477143px;
      margin: auto;
      border-radius: 0 0 2px 0;
      transform: translateY(50%) rotate(-135deg);
      box-shadow: 3px 3px 7px rgba(0, 0, 0, 0.1);
      z-index: -1;
      background: transparent;
      content: '';
    }
  }
  &.va-popup-placement-right .va-menu-tooltip-arrow,
  &.va-popup-placement-rightTop .va-menu-tooltip-arrow,
  &.va-popup-placement-rightBottom .va-menu-tooltip-arrow {
    top: calc(50% - 8px);
    left: 12px;
    transform: translateX(-100%) rotate(-90deg);
  }
  &.va-popup-placement-left .va-menu-tooltip-arrow,
  &.va-popup-placement-leftTop .va-menu-tooltip-arrow,
  &.va-popup-placement-leftBottom .va-menu-tooltip-arrow {
    top: calc(50% - 8px);
    right: 12px;
    transform: translateX(100%) rotate(90deg);
  }
  &.va-popup-placement-rightTop .va-menu-tooltip-arrow {
    top: 12px;
    transform: translateX(-100%) rotate(-90deg);
  }
  &.va-popup-placement-rightBottom .va-menu-tooltip-arrow {
    top: calc(100% - 28px);
    transform: translateX(-100%) rotate(-90deg);
  }
  &.va-popup-placement-leftTop .va-menu-tooltip-arrow {
    top: 12px;
    transform: translateX(100%) rotate(90deg);
  }
  &.va-popup-placement-leftBottom .va-menu-tooltip-arrow {
    top: calc(100% - 28px);
    transform: translateX(100%) rotate(90deg);
  }
}
.va-menu-wrap,
.va-menu-submenu-popup {
  .va-menu-submenu-list,
  .va-menu-item-group-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .va-menu-submenu-list {
    transition:
      background-color 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
      padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  }
  .va-menu-submenu,
  .va-menu-item-group {
    margin: 0;
  }
  .va-menu-item-group-list {
    .va-menu-item,
    .va-menu-submenu-title {
      padding-left: 2em;
    }
  }
  .va-menu-item {
    position: relative;
    display: block;
    box-sizing: border-box;
    width: calc(100% - 8px);
    height: 40px;
    margin: 4px;
    padding: 0 16px;
    line-height: 40px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--menu-color);
    border-radius: 8px;
    cursor: pointer;
    transition:
      color 0.3s,
      background-color 0.3s,
      border-color 0.3s,
      padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
    &:hover,
    &.va-menu-item-active {
      color: var(--menu-item-hover-color);
      background-color: var(--menu-item-hover-background);
    }
    &.va-menu-item-selected {
      color: var(--va-menu-item-selected-color, var(--menu-item-selected-color));
      background-color: var(--va-menu-item-selected-background, var(--menu-item-selected-background));
    }
    &.va-menu-item-disabled {
      color: var(--menu-item-disabled-color);
      background-color: transparent;
      cursor: not-allowed;
      &:hover {
        color: var(--menu-item-disabled-color);
        background-color: transparent;
      }
    }
  }
  .va-menu-item,
  .va-menu-submenu-title {
    a,
    a:hover {
      color: inherit;
      text-decoration: none;
    }
    a::before {
      position: absolute;
      inset: 0;
      background-color: transparent;
      content: '';
    }
  }
  .va-menu-item-danger {
    color: var(--va-error-color);
  }
  .va-menu-item-danger:not(.va-menu-item-selected):not(.va-menu-item-disabled):hover,
  .va-menu-item-danger:not(.va-menu-item-selected):not(.va-menu-item-disabled).va-menu-item-active {
    color: var(--menu-item-danger-hover-color);
  }
  .va-menu-item-danger.va-menu-item-selected:not(.va-menu-item-disabled) {
    color: var(--menu-item-danger-selected-color);
    background-color: var(--menu-item-danger-selected-background);
  }
  .va-menu-item-group-title {
    padding: 8px 16px;
    font-size: 14px;
    line-height: 1.5714285714285714;
    color: var(--menu-group-title-color);
    transition: all 0.3s;
  }
  .va-menu-item-divider {
    margin: 1px 0;
    overflow: hidden;
    line-height: 0;
    border-bottom: 1px solid var(--menu-border-color);
    &.va-menu-item-divider-dashed {
      border-bottom-style: dashed;
    }
  }
  .va-menu-title-content {
    transition: color 0.3s;
  }
  .va-menu-item-icon {
    display: inline-flex;
    align-items: center;
    min-width: 14px;
    font-size: 14px;
    vertical-align: -0.125em;
    transition:
      font-size 0.2s cubic-bezier(0.215, 0.61, 0.355, 1),
      margin 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
      color 0.3s;
    + .va-menu-title-content {
      margin-left: 10px;
      opacity: 1;
      transition:
        opacity 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
        margin 0.3s,
        color 0.3s;
    }
  }
  .va-menu-submenu {
    transition:
      border-color 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
      background-color 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
      padding 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
    &::after {
      display: table;
      content: '';
    }
  }
  .va-menu-submenu-title {
    position: relative;
    display: block;
    box-sizing: border-box;
    width: calc(100% - 8px);
    height: 40px;
    margin: 4px;
    padding: 0 34px 0 16px;
    line-height: 40px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--menu-color);
    border-radius: 8px;
    cursor: pointer;
    transition:
      background-color 0.3s,
      border-color 0.3s,
      padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
    &:hover {
      color: var(--menu-item-hover-color);
      background-color: var(--menu-item-hover-background);
    }
  }
  .va-menu-submenu-selected > .va-menu-submenu-title {
    color: var(--va-menu-item-selected-color, var(--menu-item-selected-color));
  }
  .va-menu-submenu:not(.va-menu-submenu-disabled) > .va-menu-submenu-title:hover {
    color: var(--menu-item-hover-color);
    background-color: var(--menu-item-hover-background);
  }
  .va-menu-submenu-disabled > .va-menu-submenu-title {
    color: var(--menu-item-disabled-color);
    cursor: not-allowed;
  }
  .va-menu-submenu-arrow {
    position: absolute;
    top: 50%;
    right: 16px;
    width: 10px;
    color: currentColor;
    transform: translateY(-50%);
    transition:
      transform 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
      opacity 0.3s;
    &::before,
    &::after {
      position: absolute;
      width: 6px;
      height: 1.5px;
      background-color: currentColor;
      border-radius: 6px;
      transition:
        background 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
        transform 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
        top 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),
        color 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      content: '';
    }
    /* 默认指向右侧：纵向菜单与浮层内的子菜单共用 */
    &::before {
      transform: rotate(45deg) translateY(-2.5px);
    }
    &::after {
      transform: rotate(-45deg) translateY(2.5px);
    }
  }
}
.va-menu-wrap:not(.va-menu-horizontal),
.va-menu-submenu-popup {
  .va-menu-item:not(.va-menu-item-selected):not(.va-menu-item-disabled):active {
    background-color: var(--va-menu-item-selected-background, var(--menu-item-selected-background));
  }
  .va-menu-item-danger.va-menu-item:not(.va-menu-item-selected):not(.va-menu-item-disabled):active {
    background-color: var(--menu-item-danger-active-background);
  }
  .va-menu-submenu:not(.va-menu-submenu-disabled) > .va-menu-submenu-title:active {
    background-color: var(--va-menu-item-selected-background, var(--menu-item-selected-background));
  }
}
.va-menu-wrap.va-menu-vertical .va-menu-submenu-active:not(.va-menu-submenu-disabled) > .va-menu-submenu-title,
.va-menu-submenu-popup .va-menu-submenu-active:not(.va-menu-submenu-disabled) > .va-menu-submenu-title {
  color: var(--menu-item-hover-color);
  background-color: var(--menu-item-hover-background);
}
.va-menu-wrap.va-menu-inline {
  .va-menu-item,
  .va-menu-submenu-title {
    display: flex;
    align-items: center;
    transition:
      color 0.3s,
      background-color 0.3s,
      border-color 0.3s,
      padding 0.2s cubic-bezier(0.215, 0.61, 0.355, 1);
    > .va-menu-title-content {
      flex: auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    > * {
      flex: none;
    }
  }
}
.va-menu-wrap .va-menu-item.va-menu-item-selected,
.va-menu-submenu-popup .va-menu-item.va-menu-item-selected {
  transition:
    color 0.3s,
    border-color 0.3s,
    padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.va-menu-wrap.va-menu-inline .va-menu-item.va-menu-item-selected {
  transition:
    color 0.3s,
    border-color 0.3s,
    padding 0.2s cubic-bezier(0.215, 0.61, 0.355, 1);
}
.va-menu-wrap.va-menu-inline .va-menu-submenu-list {
  background-color: var(--va-menu-inline-submenu-background, var(--menu-inline-submenu-background));
}
.va-menu-wrap.va-menu-inline .va-menu-submenu .va-menu-submenu-arrow {
  &::before {
    transform: rotate(-45deg) translateX(2.5px);
  }
  &::after {
    transform: rotate(45deg) translateX(-2.5px);
  }
}
.va-menu-wrap.va-menu-inline .va-menu-submenu-open > .va-menu-submenu-title > .va-menu-submenu-arrow {
  transform: translateY(-2px);
  &::before {
    transform: rotate(45deg) translateX(2.5px);
  }
  &::after {
    transform: rotate(-45deg) translateX(-2.5px);
  }
}
.va-menu-submenu-popup {
  .va-menu-item,
  .va-menu-submenu-title {
    border-radius: 4px;
  }
}
.va-menu-wrap.va-menu-horizontal {
  > .va-menu-item,
  > .va-menu-submenu {
    position: relative;
    flex: none;
    height: auto;
    margin: calc(-1 * var(--menu-horizontal-active-bar-border-size)) 0 0;
    padding: 0 16px;
    line-height: inherit;
    width: auto;
    border-radius: 0;
    overflow: visible;
    &::after {
      position: absolute;
      display: block;
      right: 16px;
      bottom: 0;
      left: 16px;
      border-bottom: var(--menu-horizontal-active-bar-height) solid transparent;
      transition: border-color 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      content: '';
    }
  }
  > .va-menu-item {
    &:hover::after,
    &.va-menu-item-active::after,
    &.va-menu-item-selected::after {
      border-bottom-color: var(--va-menu-item-selected-color, var(--menu-item-selected-color));
    }
  }
  > .va-menu-submenu {
    &:hover::after,
    &.va-menu-submenu-active::after,
    &.va-menu-submenu-open::after,
    &.va-menu-submenu-selected::after {
      border-bottom-color: var(--va-menu-item-selected-color, var(--menu-item-selected-color));
    }
  }
  > .va-menu-item:hover,
  > .va-menu-item-active,
  > .va-menu-submenu > .va-menu-submenu-title:hover,
  > .va-menu-submenu-active > .va-menu-submenu-title {
    background-color: transparent;
  }
  > .va-menu-item.va-menu-item-selected,
  > .va-menu-submenu.va-menu-submenu-selected {
    background-color: var(--menu-horizontal-selected-background);
  }
  > .va-menu-submenu > .va-menu-submenu-title {
    height: 100%;
    margin: 0;
    padding: 0;
    line-height: inherit;
    width: auto;
    overflow: visible;
  }
  .va-menu-submenu-arrow {
    display: none;
  }
}
.va-menu-wrap.va-menu-dark.va-menu-horizontal {
  border-bottom: 0;
}
.va-menu-wrap.va-menu-horizontal > .va-menu-overflow-probe {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  pointer-events: none;
}
.va-menu-overflow-indicator {
  display: inline-block;
  vertical-align: -0.125em;
}
.va-menu-wrap.va-menu-inline-collapsed {
  width: var(--layout-sider-width, 80px);
  > .va-menu-item,
  > .va-menu-item-group > .va-menu-item-group-list > .va-menu-item,
  > .va-menu-item-group > .va-menu-item-group-list > .va-menu-submenu > .va-menu-submenu-title,
  > .va-menu-submenu > .va-menu-submenu-title {
    padding: 0 calc(50% - 12px);
    text-overflow: clip;
    .va-menu-submenu-arrow,
    .va-menu-submenu-expand-icon {
      opacity: 0;
    }
    .va-menu-item-icon {
      margin: 0;
      font-size: 16px;
      line-height: 40px;
      + .va-menu-title-content {
        display: inline-block;
        opacity: 0;
      }
    }
  }
  .va-menu-inline-collapsed-noicon {
    display: inline-block;
    font-size: 16px;
    line-height: 40px;
  }
  .va-menu-item-group-title {
    padding-inline: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.va-menu-wrap .va-menu-submenu-list.va-menu-motion-collapse-enter-active,
.va-menu-wrap .va-menu-submenu-list.va-menu-motion-collapse-leave-active {
  overflow: hidden;
  transition:
    height 0.2s cubic-bezier(0.645, 0.045, 0.355, 1),
    opacity 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.va-menu-zoom-enter,
.va-menu-zoom-leave {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-menu-zoom-fast-enter,
.va-menu-zoom-fast-leave {
  animation-duration: 0.1s;
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-menu-zoom-fast-enter {
  scale: none;
  opacity: 0;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1);
}
.va-menu-zoom-fast-enter-active {
  animation-name: va-menu-zoom-in;
  animation-play-state: running;
}
.va-menu-zoom-fast-leave {
  animation-timing-function: cubic-bezier(0.78, 0.14, 0.15, 0.86);
}
.va-menu-zoom-fast-leave-active {
  animation-name: va-menu-zoom-out;
  animation-play-state: running;
}
.va-menu-slide-enter,
.va-menu-slide-leave {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-menu-slide-enter {
  scale: 1 0.8;
  opacity: 0;
  animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
}
.va-menu-slide-enter-active {
  animation-name: va-menu-slide-in;
  animation-play-state: running;
}
.va-menu-slide-leave {
  animation-timing-function: cubic-bezier(0.755, 0.05, 0.855, 0.06);
}
.va-menu-slide-leave-active {
  animation-name: va-menu-slide-out;
  animation-play-state: running;
}
@keyframes va-menu-slide-in {
  0% {
    scale: 1 0.8;
    opacity: 0;
  }
  100% {
    scale: 1;
    opacity: 1;
  }
}
@keyframes va-menu-slide-out {
  0% {
    scale: 1;
    opacity: 1;
  }
  100% {
    scale: 1 0.8;
    opacity: 0;
  }
}
.va-menu-zoom-enter {
  scale: none;
  opacity: 0;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1);
}
.va-menu-zoom-enter-active {
  animation-name: va-menu-zoom-in;
  animation-play-state: running;
}
.va-menu-zoom-leave {
  animation-timing-function: cubic-bezier(0.78, 0.14, 0.15, 0.86);
}
.va-menu-zoom-leave-active {
  animation-name: va-menu-zoom-out;
  animation-play-state: running;
}
@keyframes va-menu-zoom-in {
  0% {
    scale: 0.8;
    opacity: 0;
  }
  100% {
    scale: 1;
    opacity: 1;
  }
}
@keyframes va-menu-zoom-out {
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
