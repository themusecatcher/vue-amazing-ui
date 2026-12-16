<script setup lang="ts">
import { ref, computed, watchEffect, watch, onMounted } from 'vue'
import type { CSSProperties, TransitionProps, VNode } from 'vue'
import Popup from 'components/popup'
import Scrollbar from 'components/scrollbar'
import {
  useContainerClose,
  useControlledModel,
  useIsControlled,
  useSlotsExist,
  FLOATING_LAYER_Z_INDEX
} from 'components/utils'
import type { MountElement } from 'components/utils'
export interface Option {
  disabled?: boolean // 是否禁用
  value: string | number // 唯一的 value 值
  label?: string // 显示的 label 值，缺失时兜底展示 value
  // 允许携带任意自定义字段：#option 插槽会透传原始数据对象，便于自定义渲染与远程数据源场景
  [propName: string]: any
}
export interface GroupOption {
  options?: (string | number | Option)[] // 子选项，存在该字段即视为分组
  label?: string // label 文本
  value?: string | number // value 值
}

export interface Props {
  allowClear?: boolean // 是否支持清除
  autofocus?: boolean // 是否自动获取焦点
  backfill?: boolean // 使用键盘选择选项的时候把选中项回填到输入框中
  bordered?: boolean // 是否有边框
  defaultActiveFirstOption?: boolean // 是否默认高亮第一个选项
  defaultOpen?: boolean // 是否默认展开下拉菜单
  disabled?: boolean // 是否禁用
  open?: boolean // 是否展开下拉菜单（受控）
  placeholder?: string // 默认占位文本
  popupClassName?: string // 下拉菜单的 className 属性
  zIndex?: number // 下拉面板层级，优先级最高（未传时使用默认层级或 ConfigProvider 的 baseZIndex 分配）
  dropdownMatchSelectWidth?: boolean | number // 下拉菜单和选择器同宽，为数字时指定下拉菜单宽度
  dropdownMenuStyle?: CSSProperties // 下拉菜单自定义样式
  to?: string | MountElement | false // 下拉面板挂载的容器节点，可选：元素标签名 (例如 'body') 或者元素本身，false 会待在原地
  options?: (string | number | Option | GroupOption)[] // 自动完成的数据源
  value?: string // (v-model) 当前输入的值，非受控时按空串处理
  width?: string | number // 自动完成宽度，单位 px
  size?: 'small' | 'middle' | 'large' // 自动完成大小
  status?: 'error' | 'warning' // 设置校验状态
  /*
    根据输入项进行筛选，默认为 false 时不筛选，显示全部数据源，由用户在 search 事件中远程更新 options
    当其为 true 时，筛选每个选项的文本字段 label 是否包含输入项，包含返回 true，反之返回 false
    当其为函数 Function 时，接受 inputValue option 两个参数，当 option 符合筛选条件时，应返回 true，反之则返回 false
  */
  filterOption?: boolean | ((inputValue: string, option: Option) => boolean) // 过滤条件函数
}
export interface AutoCompleteSlots {
  default?: () => VNode[]
  clearIcon?: (props: { clearIcon: () => void }) => VNode[]
  // option 由 v-bind 展开，结构取决于使用方数据源（Option / GroupOption / 自定义字段），无法静态收窄
  option?: (props: any) => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  allowClear: false,
  autofocus: false,
  backfill: false,
  bordered: true,
  defaultActiveFirstOption: true,
  defaultOpen: false,
  disabled: false,
  open: undefined,
  placeholder: undefined,
  popupClassName: undefined,
  zIndex: undefined,
  dropdownMatchSelectWidth: true,
  dropdownMenuStyle: undefined,
  to: undefined,
  options: () => [],
  value: undefined,
  width: '100%',
  size: 'middle',
  status: undefined,
  filterOption: false
})
// 保留返回值：`#option` 是作用域插槽，按「是否提供」判断（空作用域探测会误判为未渲染内容）
const slots = defineSlots<AutoCompleteSlots>()
const slotsExist = useSlotsExist(['default', 'clearIcon'])
const emit = defineEmits([
  'update:value',
  'search',
  'select',
  'change',
  'focus',
  'blur',
  'clear',
  'openChange',
  'dropdownVisibleChange',
  'update:open'
])
const inputRef = ref<HTMLInputElement | null>(null) // input 元素引用
const customInputRef = ref<HTMLElement | null>(null) // 自定义输入组件容器引用
const isComposing = ref<boolean>(false) // 是否处于输入法(IME)合成中，合成期间不触发 search/filter
const hoverValue = ref<string | number | null>(null) // 鼠标悬浮项的 value 值
const lastUserValue = ref<string>('') // 用户原始输入（backfill 时键盘 Esc 还原用，与 onInput 同步更新）
// (v-model:open) 面板显隐：传值即受控，未传时组件自持
const openModel = useControlledModel<boolean>('open', false)
// 面板开合是否受控：非受控时才由组件自己派发 panelChange，受控由父侧回写驱动
const isOpenControlled = useIsControlled('open')
const focused = ref<boolean>(false) // 自动完成是否聚焦
const contentRef = ref<HTMLElement | null>(null) // 内容模板引用（浮层锚点）
// 清除图标显隐：开启 allowClear、未禁用且有值时显示（与 Input 组件保持一致，有值即显示，不依赖 hover）
const showClear = computed<boolean>(() => {
  return props.allowClear && !props.disabled && Boolean(props.value)
})
const autoCompleteWidth = computed(() => {
  if (typeof props.width === 'number') {
    return `${props.width}px`
  }
  return props.width
})
const autoCompleteHeight = computed(() => {
  const heightMap = {
    small: 24,
    middle: 32,
    large: 40
  }
  return `${heightMap[props.size]}px`
})
const optionsStyle = computed(() => {
  const style: CSSProperties = {
    maxHeight: '256px'
  }
  return style
})
/** 判断是否为分组项：存在 options 字段即视为分组 */
function isGroup(item: string | number | Option | GroupOption): item is GroupOption {
  return typeof item === 'object' && Array.isArray((item as GroupOption).options)
}
/** 获取叶子选项的 value 值 */
function getValue(item: string | number | Option): string | number {
  if (typeof item === 'string' || typeof item === 'number') {
    return item
  }
  return item.value
}
/** 获取叶子选项的 label 文本，缺失时兜底 value 的字符串形式 */
function getLabel(item: string | number | Option): string {
  if (typeof item === 'string' || typeof item === 'number') {
    return String(item)
  }
  return item.label ?? String(item.value)
}
/** 判断叶子选项是否禁用 */
function isDisabled(item: string | number | Option): boolean | undefined {
  if (typeof item === 'string' || typeof item === 'number') {
    return false
  }
  return item.disabled
}
/** 选项过滤是否匹配（value 可选，非受控时按空串参与匹配，与「空输入不过滤」的行为一致） */
function matchOption(item: string | number | Option): boolean {
  const label = getLabel(item)
  const inputValue = props.value ?? ''
  if (typeof props.filterOption === 'function') {
    const option = typeof item === 'object' ? item : { value: getValue(item), label }
    return Boolean(props.filterOption(inputValue, option))
  }
  return label.includes(inputValue)
}
/** #option 插槽参数，字符串/数字包装为 Option 结构，对象透传原始数据（保留自定义字段） */
function childSlotProps(item: string | number | Option): Option {
  if (typeof item === 'string' || typeof item === 'number') {
    return { value: item, label: String(item) }
  }
  return item
}
// 过滤后的选项数据（保留分组结构，过滤后空组剔除）
const filteredData = computed<(string | number | Option | GroupOption)[]>(() => {
  // 输入法合成中不参与本地筛选，显示全部数据源，待合成结束后再按最终输入筛选
  if (props.filterOption === false || isComposing.value) {
    return props.options
  }
  const result: (string | number | Option | GroupOption)[] = []
  props.options.forEach((item) => {
    if (isGroup(item)) {
      const options = (item.options ?? []).filter(matchOption)
      if (options.length) {
        result.push({ ...item, options })
      }
    } else if (matchOption(item)) {
      result.push(item)
    }
  })
  return result
})
// 展平的叶子选项列表，用于 hover 高亮和空态判断
const flattenOptions = computed<Option[]>(() => {
  const result: Option[] = []
  filteredData.value.forEach((item) => {
    if (isGroup(item)) {
      item.options?.forEach((child) => {
        result.push({ value: getValue(child), label: getLabel(child), disabled: isDisabled(child) })
      })
    } else {
      result.push({ value: getValue(item), label: getLabel(item), disabled: isDisabled(item) })
    }
  })
  return result
})
// 面板是否可见：打开状态且有可展示的选项（无选项时隐藏），单一布尔驱动 Transition 保证隐藏动画完整
const panelVisible = computed<boolean>(() => openModel.value && flattenOptions.value.length > 0)
// 面板渲染用的选项数据（保留态）：有选项时同步 filteredData，选项变空时保留上一次内容，避免面板隐藏动画期间内容突然清空导致高度塌缩打断 leave 动画
const displayData = ref<(string | number | Option | GroupOption)[]>([])
watch(
  filteredData,
  (val) => {
    if (val.length) {
      displayData.value = val
    }
  },
  { immediate: true }
)
// 面板与内容（触发器）的尺寸关系：true 等宽、false 仅最小等宽、number 指定面板宽度（最小宽仍为触发器宽）
const matchTriggerWidth = computed<'width' | 'minWidth' | number>(() => {
  if (typeof props.dropdownMatchSelectWidth === 'number') {
    return props.dropdownMatchSelectWidth
  }
  return props.dropdownMatchSelectWidth ? 'width' : 'minWidth'
})
// 面板类名：宿主基础皮肤类 + 使用者的 popupClassName（与 ColorPicker 同一范式：皮肤类作前缀保名）
const mergedPanelClass = computed(() => ['va-auto-complete-panel', props.popupClassName].filter(Boolean).join(' '))
// 面板内联样式：使用者自定义样式 + 面板内主题变量（定位 / 缩放原点 / 层级全部由宿主接管）
// 合并顺序：自定义样式可覆盖定位，但主题变量始终由组件接管
const autoCompletePanelStyle = computed<CSSProperties>(() => ({
  ...props.dropdownMenuStyle,
  '--auto-complete-option-bg-color-active': 'var(--va-cp-auto-complete-primary-bg-color, var(--va-primary-bg-color))'
}))
// 过渡配置：面板根的进入 / 离开类与关键帧属皮肤层，故由本组件传入（宿主只负责在离开期加 va-popup-leaving）
const panelTransitionProps: TransitionProps = {
  name: 'va-auto-complete-slide',
  enterFromClass: 'va-auto-complete-slide-enter',
  enterActiveClass: 'va-auto-complete-slide-enter',
  enterToClass: 'va-auto-complete-slide-enter va-auto-complete-slide-enter-active',
  leaveFromClass: 'va-auto-complete-slide-leave',
  leaveActiveClass: 'va-auto-complete-slide-leave va-auto-complete-slide-leave-active',
  leaveToClass: 'va-auto-complete-slide-leave va-auto-complete-slide-leave-active'
}
// 承载层（Modal / Drawer / Dialog / 外层浮层面板）关闭时收起面板并归位聚焦态：容器不卸载内容，
// 本面板也不会随容器消失 —— ① 面板：停留在打开态会让它占着层级槽位，被「后出现者在上」重新打开的
// 容器反超（落到遮罩之下），同时无谓抬高后续分配点；② 聚焦态：容器关闭不派发 blur
// （focusTriggerAfterClose 归还焦点时也未必落到本 input 上），故须在此显式归位，
// 否则容器重开时 `.va-auto-complete-focused` 的描边与阴影仍在。
// 开合状态的订阅收敛在 useContainerClose（Popup 只提供状态，不自订阅）
useContainerClose(() => {
  setPanelOpen(false)
  focused.value = false
  hoverValue.value = null
})
// 非受控模式下由模型变化派发语义化开合事件；受控模式由 setPanelOpen 在「用户请求变更」时同步派发
watch(openModel, (visible) => {
  if (!isOpenControlled.value) {
    emitPanelChange(visible)
  }
})
watchEffect(() => {
  // defaultActiveFirstOption 为 true 时默认高亮第一个可用选项，否则不预高亮
  if (!props.defaultActiveFirstOption) {
    hoverValue.value = null
    return
  }
  const firstEnabled = flattenOptions.value.find((option) => !option.disabled)
  hoverValue.value = firstEnabled ? firstEnabled.value : null
})
// 打开面板时把悬浮态复位到「当前输入值对应的选项」
// 输入框无值、或值查不到对应项时**保持关闭前的悬浮项不动**（不回落首项）：否则「输入框为空 → 悬浮某项 → 关闭 → 重开」会丢失上次的悬浮项。
// 首个可用项的兜底高亮由上方 watchEffect 负责，它只在选项列表变化（含搜索过滤）时触发，与面板开合无关
watch(openModel, (to) => {
  if (!to) return
  const matched = flattenOptions.value.find((option) => !option.disabled && String(option.value) === props.value)
  if (matched) {
    hoverValue.value = matched.value
  }
})
watchEffect(() => {
  if (focused.value && !isOpenControlled.value) {
    openModel.value = true
  }
})
onMounted(() => {
  // 挂载后同步一次 value 到自定义输入组件插槽元素
  if (slotsExist.default) {
    const el = getCustomInputEl()
    if (el && el.value !== props.value) {
      el.value = props.value ?? ''
    }
  }
  // autofocus：挂载后自动获取焦点
  if (props.autofocus && !props.disabled) {
    inputFocus()
  }
  // defaultOpen：非受控时初始展开下拉面板
  if (props.defaultOpen && !isOpenControlled.value && !props.disabled) {
    openPanel()
  }
})
/**
 * 滚动跟随 / 视口 resize / 字体就绪的重对齐由定位内核统一承担（遍历锚点全链滚动祖先 + 帧合并）
 * 面板开合状态变更 / 用户开合请求的语义化上报：
 * update:open 由 useControlledModel 在写模型时派发，此处只负责 openChange（项目惯例）
 * 与 dropdownVisibleChange（对应的对外事件）
 */
function emitPanelChange(nextOpen: boolean): void {
  emit('openChange', nextOpen)
  emit('dropdownVisibleChange', nextOpen)
}
/**
 * 统一控制面板显隐：写模型即完成两种路径 ——
 * - 非受控：本地生效，语义化事件由 watch(openModel) 派发
 * - 受控：实际显隐由外部 open 驱动，但必须把用户的「开合请求」上报出去 ——
 *   若受控时直接 return，用户交互（聚焦 / 点击 / 输入）既打不开面板也不派发任何事件，
 *   而 openChange / dropdownVisibleChange 只在 props 变化时回传，与文档「通过 open 控制面板显隐，
 *   配合 dropdownVisibleChange 事件使用」的用法完全相反；与目标值相同的请求不再重复上报，避免噪声
 */
function setPanelOpen(nextOpen: boolean): void {
  if (openModel.value === nextOpen) return
  const controlled = isOpenControlled.value
  openModel.value = nextOpen
  if (controlled) emitPanelChange(nextOpen)
}
function openPanel(): void {
  if (!props.disabled) {
    // 面板定位由定位内核在面板可见时自动执行（enabled 驱动），无需显式重算
    setPanelOpen(true)
  }
}
function onInput(e: Event): void {
  const input = (e.target as HTMLInputElement)?.value ?? ''
  // 记录用户原始输入，backfill 键盘 Esc 时还原（onHover/onKeydown 的回填不会触发 onInput，lastUserValue 仅由用户主动输入更新）
  lastUserValue.value = input
  // 始终同步 value 保证输入框回显（含合成中的拼音）
  emit('update:value', input)
  // 输入法合成中仅回显，不触发 search/filter，待合成结束(compositionend)统一触发
  if (isComposing.value) {
    return
  }
  emit('search', input)
  openPanel()
}
/** 输入法合成开始：标记合成中，暂停 search/filter */
function onCompositionStart(): void {
  isComposing.value = true
}
/** 输入法合成结束：清除标记并触发一次 search/filter（此时才是真正上屏的完整输入） */
function onCompositionEnd(e: Event): void {
  isComposing.value = false
  const input = (e.target as HTMLInputElement)?.value ?? ''
  // 合成结束后同步更新用户原始输入
  lastUserValue.value = input
  emit('update:value', input)
  emit('search', input)
  openPanel()
}
function onFocus(e: FocusEvent): void {
  focused.value = true
  openPanel()
  // 回传原生事件：宿主可据 relatedTarget 判断焦点来源，与 blur 及 picker 家族口径一致
  emit('focus', e)
}
function onBlur(e: FocusEvent): void {
  focused.value = false
  setPanelOpen(false)
  // 回传原生事件：宿主可据 relatedTarget 判断焦点去向，与输入类组件的 blur 口径一致
  emit('blur', e)
}
function onClick(): void {
  openPanel()
}
/**
 * 触发器 mousedown：阻止输入框以外的区域抢走焦点
 *
 * 点击触发器上的非可聚焦部分（清除图标、自定义输入插槽的空白区）会让 input 失焦 → blur 关闭面板。
 * 仅当事件目标是输入框本身（含自定义输入插槽内的 input / textarea）时放行，
 * 以保留浏览器原生的聚焦与光标定位。
 */
function onMousedown(e: MouseEvent): void {
  if (e.target === inputRef.value || e.target === getCustomInputEl()) {
    return
  }
  e.preventDefault()
}
/** 键盘导航：↑↓ 移动高亮（backfill 时回填到输入框），Enter 选中，Esc 还原为用户原始输入 */
function onKeydown(e: KeyboardEvent): void {
  if (props.disabled) return
  const list = flattenOptions.value
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!list.length) return
    // 面板未打开时，↑↓ 仅打开面板并保持/设置默认高亮，不修改 hoverValue
    if (!openModel.value) {
      openPanel()
      e.preventDefault()
      return
    }
    e.preventDefault()
    const currentIdx = list.findIndex((option) => !option.disabled && option.value === hoverValue.value)
    // 环形查找下一个未禁用项：从当前项的下一个开始循环一圈；无高亮时向下从第一项、向上从最后一项开始
    const start =
      e.key === 'ArrowDown'
        ? currentIdx === -1
          ? 0
          : currentIdx + 1
        : currentIdx === -1
          ? list.length - 1
          : currentIdx - 1
    let nextIdx = -1
    const direction = e.key === 'ArrowDown' ? 1 : -1
    for (let i = 0; i < list.length; i++) {
      const idx = (start + direction * i + list.length) % list.length
      if (!list[idx].disabled) {
        nextIdx = idx
        break
      }
    }
    // 无其他可用项（仅当前项未禁用或全部禁用）时保持原 hoverValue
    if (nextIdx < 0 || nextIdx === currentIdx) return
    hoverValue.value = list[nextIdx].value
    // backfill：键盘导航时回填到输入框（不触发 search），与 onHover 行为一致
    if (props.backfill) {
      emit('update:value', String(list[nextIdx].value))
    }
  } else if (e.key === 'Enter') {
    // 面板打开且有高亮未禁用项时，Enter 确认选中
    if (openModel.value && hoverValue.value !== null) {
      const target = list.find((option) => !option.disabled && option.value === hoverValue.value)
      if (target) {
        e.preventDefault()
        onSelectOption(target)
      }
    }
  } else if (e.key === 'Escape') {
    // Esc：还原用户原始输入并关闭面板
    if (openModel.value) {
      e.preventDefault()
      emit('update:value', lastUserValue.value)
      setPanelOpen(false)
    }
  }
}
function onHover(value: string | number, disabled: boolean | undefined): void {
  hoverValue.value = value
  // backfill：hover 高亮选项时把选中项 value 回填到输入框（不触发 search）
  if (props.backfill && !disabled) {
    emit('update:value', String(value))
  }
}
function onSelectOption(item: string | number | Option): void {
  const value = getValue(item)
  // 确认选项后，更新用户原始输入为选中值
  lastUserValue.value = String(value)
  emit('update:value', String(value))
  emit('select', value, childSlotProps(item))
  emit('change', value)
  setPanelOpen(false)
  // select 后保持 input 失焦，避免 watchEffect 重新打开面板
  focused.value = false
  blurInput()
}
function onClear(): void {
  if (focused.value) {
    inputFocus()
  }
  // 清除后同步重置用户原始输入
  lastUserValue.value = ''
  emit('update:value', '')
  emit('change', '')
  emit('clear')
  setPanelOpen(false)
}
function inputFocus(): void {
  const customEl = getCustomInputEl()
  if (customEl) {
    customEl.focus()
  } else {
    inputRef.value?.focus()
  }
}
function blurInput(): void {
  const customEl = getCustomInputEl()
  if (customEl) {
    customEl.blur()
  } else {
    inputRef.value?.blur()
  }
}
/** 获取自定义输入组件插槽内的 input/textarea 元素 */
function getCustomInputEl(): HTMLInputElement | HTMLTextAreaElement | null {
  return customInputRef.value?.querySelector('input, textarea') as HTMLInputElement | HTMLTextAreaElement | null
}
// 自定义输入组件模式下，同步外部 value 到插槽元素
watch(
  () => props.value,
  (val) => {
    const el = getCustomInputEl()
    if (el && el.value !== val) {
      el.value = val ?? ''
    }
  },
  { immediate: true }
)
// 暴露方法：focus() 获取焦点、blur() 移除焦点
defineExpose({
  focus: inputFocus,
  blur: blurInput
})
</script>
<template>
  <div
    class="va-auto-complete-wrap"
    :class="{
      'va-auto-complete-focused': focused,
      'va-auto-complete-small': size === 'small',
      'va-auto-complete-large': size === 'large',
      'va-auto-complete-disabled': disabled,
      'va-auto-complete-borderless': !bordered,
      'va-auto-complete-custom': slotsExist.default,
      'va-auto-complete-status-error': status === 'error',
      'va-auto-complete-status-warning': status === 'warning'
    }"
    :style="`
      --auto-complete-width: ${autoCompleteWidth};
      --auto-complete-height: ${autoCompleteHeight};
    `"
    @mousedown="onMousedown"
  >
    <div ref="contentRef" class="va-auto-complete-content">
      <div
        v-if="slotsExist.default"
        ref="customInputRef"
        class="va-auto-complete-custom-input"
        @input="onInput"
        @compositionstart="onCompositionStart"
        @compositionend="onCompositionEnd"
        @focusin="!disabled ? onFocus($event) : () => false"
        @focusout="!disabled ? onBlur($event) : () => false"
        @keydown="onKeydown"
        @click="onClick"
      >
        <slot />
      </div>
      <input
        v-else
        ref="inputRef"
        class="va-auto-complete-input"
        type="text"
        autocomplete="off"
        :disabled="disabled"
        :placeholder="placeholder"
        :value="value"
        @input="onInput"
        @compositionstart="onCompositionStart"
        @compositionend="onCompositionEnd"
        @keydown="onKeydown"
        @blur="!disabled ? onBlur($event) : () => false"
        @focus="!disabled ? onFocus($event) : () => false"
        @click="onClick"
      />
      <span
        v-if="slotsExist.clearIcon"
        class="va-auto-complete-clear-svg"
        :class="{ 'va-auto-complete-show-svg': showClear }"
        @click.stop="onClear"
      >
        <slot name="clearIcon" :clear-icon="onClear" />
      </span>
      <svg
        v-else
        class="va-auto-complete-clear-svg"
        :class="{ 'va-auto-complete-show-svg': showClear }"
        focusable="false"
        data-icon="close-circle"
        width="1em"
        height="1em"
        fill="currentColor"
        aria-hidden="true"
        fill-rule="evenodd"
        viewBox="64 64 896 896"
        @click.stop="onClear"
      >
        <path
          d="M512 64c247.4 0 448 200.6 448 448S759.4 960 512 960 64 759.4 64 512 264.6 64 512 64zm127.98 274.82h-.04l-.08.06L512 466.75 384.14 338.88c-.04-.05-.06-.06-.08-.06a.12.12 0 00-.07 0c-.03 0-.05.01-.09.05l-45.02 45.02a.2.2 0 00-.05.09.12.12 0 000 .07v.02a.27.27 0 00.06.06L466.75 512 338.88 639.86c-.05.04-.06.06-.06.08a.12.12 0 000 .07c0 .03.01.05.05.09l45.02 45.02a.2.2 0 00.09.05.12.12 0 00.07 0c.02 0 .04-.01.08-.05L512 557.25l127.86 127.87c.04.04.06.05.08.05a.12.12 0 00.07 0c.03 0 .05-.01.09-.05l45.02-45.02a.2.2 0 00.05-.09.12.12 0 000-.07v-.02a.27.27 0 00-.05-.06L557.25 512l127.87-127.86c.04-.04.05-.06.05-.08a.12.12 0 000-.07c0-.03-.01-.05-.05-.09l-45.02-45.02a.2.2 0 00-.09-.05.12.12 0 00-.07 0z"
        ></path>
      </svg>
    </div>
    <!-- 浮层宿主承担 Teleport / 定位 / 翻转自适应 / 层级 / 过渡 / 字体承接与主题转发；
         面板级监听（mousedown 阻止默认行为）经宿主的 $attrs 落到面板根上。
         定位口径显式传入：bottomLeft（左对齐）+ 间距 4，与迁移前的自持内核参数一致 -->
    <Popup
      :show="panelVisible"
      :to="to"
      :anchor="contentRef"
      placement="bottomLeft"
      :offset="4"
      :flip="true"
      :shift="true"
      boundary="scrollParent"
      :match-trigger-width="matchTriggerWidth"
      :default-z-index="FLOATING_LAYER_Z_INDEX.select"
      :z-index="zIndex"
      :panel-class="mergedPanelClass"
      :panel-style="autoCompletePanelStyle"
      :transition-props="panelTransitionProps"
      @mousedown.prevent
    >
      <Scrollbar
        :style="{ ...optionsStyle, '--scrollbar-rail-vertical-right': '2px 0 2px auto' }"
        class="va-auto-complete-options"
        @click.stop="inputFocus"
      >
        <!-- 选项上按下鼠标时阻止默认行为：否则 mousedown 会让 input 失焦触发 blur 关闭面板，
             而面板在离开动画期间已整体禁用指针事件（见宿主的 .va-popup-leaving），
             随后的 mouseup / click 便落不到选项上 —— 表现为「真实鼠标点击选项无任何反应」 -->
        <template v-for="(item, index) in displayData" :key="index">
          <template v-if="isGroup(item)">
            <p class="va-auto-complete-group-title">
              <slot v-if="slots.option" name="option" v-bind="item" />
              <template v-else>{{ item.label ?? item.value }}</template>
            </p>
            <p
              v-for="(child, childIndex) in item.options"
              :key="`${index}-${childIndex}`"
              :class="[
                'va-auto-complete-option',
                'va-auto-complete-option-grouped',
                {
                  'va-auto-complete-option-hover': !isDisabled(child) && getValue(child) === hoverValue,
                  'va-auto-complete-option-disabled': isDisabled(child)
                }
              ]"
              :title="getLabel(child)"
              @mouseenter="onHover(getValue(child), isDisabled(child))"
              @mousedown.prevent
              @click.stop="isDisabled(child) ? inputFocus() : onSelectOption(child)"
            >
              <slot v-if="slots.option" name="option" v-bind="childSlotProps(child)" />
              <template v-else>{{ getLabel(child) }}</template>
            </p>
          </template>
          <p
            v-else
            :class="[
              'va-auto-complete-option',
              {
                'va-auto-complete-option-hover': !isDisabled(item) && getValue(item) === hoverValue,
                'va-auto-complete-option-disabled': isDisabled(item)
              }
            ]"
            :title="getLabel(item)"
            @mouseenter="onHover(getValue(item), isDisabled(item))"
            @mousedown.prevent
            @click.stop="isDisabled(item) ? inputFocus() : onSelectOption(item)"
          >
            <slot v-if="slots.option" name="option" v-bind="childSlotProps(item)" />
            <template v-else>{{ getLabel(item) }}</template>
          </p>
        </template>
      </Scrollbar>
    </Popup>
  </div>
</template>
<style lang="less">
.va-auto-complete-wrap {
  position: relative;
  display: inline-block;
  width: var(--auto-complete-width);
  font-size: 14px;
  font-weight: 400;
  color: var(--va-text-color-1);
  outline: none;
  cursor: pointer;
  transition: all 0.3s;
  &:not(.va-auto-complete-disabled):hover {
    .va-auto-complete-content {
      border-color: var(--va-cp-auto-complete-primary-color-hover, var(--va-primary-color-hover));
    }
  }
  .va-auto-complete-content {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: 100%;
    min-width: 120px;
    padding: 0 11px;
    border: 1px solid var(--va-border-color);
    border-radius: 6px;
    background-color: var(--va-bg-container-color);
    height: var(--auto-complete-height);
    outline: none;
    cursor: text;
    transition: all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
    .va-auto-complete-input {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      border: none;
      outline: none;
      background: transparent;
      appearance: none;
      font-size: inherit;
      color: inherit;
      &::placeholder {
        color: var(--va-text-color-disabled);
      }
    }
    .va-auto-complete-clear-svg {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 11px;
      margin: auto 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 12px;
      height: 12px;
      font-size: 12px;
      color: var(--va-text-color-disabled);
      fill: currentColor;
      opacity: 0;
      user-select: none;
      pointer-events: none;
      background: var(--va-bg-container-color);
      cursor: pointer;
      transition:
        color 0.2s,
        opacity 0.3s;
      &:hover {
        color: var(--va-text-color-3);
      }
      /* 自定义 clearIcon 插槽内的图标统一约束尺寸，避免默认图标组件尺寸过大或垂直错位 */
      svg {
        display: block;
        width: 1em;
        height: 1em;
        fill: currentColor;
      }
    }
    .va-auto-complete-show-svg {
      opacity: 1;
      pointer-events: auto;
    }
  }
}
.va-auto-complete-focused:not(.va-auto-complete-disabled) {
  .va-auto-complete-content {
    /* 聚焦态：边框取悬停档主色（与 hover 同色），阴影取焦点环 */
    border-color: var(--va-cp-auto-complete-primary-color-hover, var(--va-primary-color-hover));
    box-shadow: var(--va-cp-auto-complete-focus-shadow, var(--va-focus-shadow));
  }
}
.va-auto-complete-small {
  .va-auto-complete-content {
    padding: 0 7px;
    border-radius: 4px;
    .va-auto-complete-clear-svg {
      right: 7px;
    }
  }
}
.va-auto-complete-large {
  font-size: 16px;
  .va-auto-complete-content {
    border-radius: 8px;
  }
}
.va-auto-complete-borderless:not(.va-auto-complete-disabled) {
  .va-auto-complete-content {
    border-color: transparent;
  }
  &:hover .va-auto-complete-content {
    border-color: transparent;
    background-color: var(--va-fill-color-1);
  }
  &.va-auto-complete-focused .va-auto-complete-content {
    border-color: transparent;
    background-color: var(--va-fill-color-1);
    box-shadow: none;
  }
}
.va-auto-complete-status-error:not(.va-auto-complete-disabled) {
  .va-auto-complete-content {
    border-color: var(--va-error-color);
  }
  &:hover .va-auto-complete-content {
    border-color: var(--va-error-color);
  }
  &.va-auto-complete-focused .va-auto-complete-content {
    border-color: var(--va-error-color);
    box-shadow: 0 0 0 2px var(--va-error-bg-color);
  }
}
.va-auto-complete-status-warning:not(.va-auto-complete-disabled) {
  .va-auto-complete-content {
    border-color: var(--va-warning-color);
  }
  &:hover .va-auto-complete-content {
    border-color: var(--va-warning-color);
  }
  &.va-auto-complete-focused .va-auto-complete-content {
    border-color: var(--va-warning-color);
    box-shadow: 0 0 0 2px var(--va-warning-bg-color);
  }
}
.va-auto-complete-custom {
  .va-auto-complete-content {
    min-width: 0;
    padding: 0;
    border: none;
    background: transparent;
    height: auto;
  }
  .va-auto-complete-custom-input {
    width: 100%;
  }
  /* 自定义输入组件模式下，边框与聚焦阴影由内部输入组件(如 InputSearch)自行渲染，外层不再叠加，避免阴影覆盖搜索按钮等附加内容 */
  &:not(.va-auto-complete-disabled):hover .va-auto-complete-content,
  &.va-auto-complete-focused .va-auto-complete-content {
    border-color: transparent;
    box-shadow: none;
  }
}
.va-auto-complete-disabled {
  .va-auto-complete-content {
    color: var(--va-text-color-disabled);
    background: var(--va-fill-color-1);
    user-select: none;
    cursor: not-allowed;
    .va-auto-complete-input {
      cursor: not-allowed;
    }
  }
}

/* 面板皮肤与动画：面板由 <Popup> 渲染并 Teleport 到 body，样式按命名空间收口，避免外溢到宿主页面。
   收口口径：① 面板几何以 .va-auto-complete-panel 收口（定位 / 指针事件 / 层级由宿主基类与内联样式承担）；
   ② 动画类统一加 `va-auto-complete-slide-` 前缀，避免与宿主页面及其它浮层撞名。
   裁剪口径：不声明 overflow —— 面板内元素均按 4px 内缩 + 8px 圆角排布（滚动条滑轨再内缩 4px），
   无元素触到裁切区；迁移为 Popup 基座后面板带 data-va-floating-mount，option 插槽内的浮层会挂进面板，
   该声明只剩「把内嵌浮层裁掉」的负面作用（与 Select 面板同一处理）。
   缩放只改独立变换属性 scale：定位由宿主内核写在独立属性 `translate` 上（复合链最外层，不受缩放影响）；
   keyframes 若改写 `transform` 会覆盖使用者经 `dropdownMenuStyle` 等样式 prop 传入的内联 transform
   （CSS 动画优先级高于内联样式，且 animation-fill-mode: both 在过渡类移除前一直生效） */
.va-auto-complete-panel {
  padding: 4px;
  border-radius: 8px;
  background-color: var(--va-bg-elevated-color);
  background-clip: padding-box;
  outline: none;
  cursor: auto;
  box-shadow: var(--va-popup-shadow);
  .va-auto-complete-options {
    /* 关闭滚动越界回弹与滚动链：否则触控板惯性滚动会带着列表冲出滚动区，面板底部露出空白
       （与 Select 面板同一处理；⚠️ 必须是 none 而非 contain —— contain 只切断向父级的滚动链，
       元素自身的弹性回弹照旧发生） */
    .va-scrollbar-container {
      overscroll-behavior: none;
    }
    .va-auto-complete-group-title {
      margin: 0;
      padding: 5px 12px;
      color: var(--va-text-color-3);
      font-size: 12px;
      line-height: 22px;
      cursor: default;
    }
    .va-auto-complete-option {
      min-height: 32px;
      display: block;
      margin: 0;
      padding: 5px 12px;
      border-radius: 4px;
      color: var(--va-text-color-1);
      font-weight: 400;
      font-size: 14px;
      line-height: 1.5714285714285714;
      cursor: pointer;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      transition: background 0.3s ease;
      /* 分组内选项相对分组标题额外缩进 12px */
      &.va-auto-complete-option-grouped {
        padding-left: 24px;
      }
      /* 自定义选项内容为 flex 布局时，允许子项收缩并对超宽文本省略号截断 */
      > div {
        min-width: 0;
        > span,
        > a {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
    }
    .va-auto-complete-option-hover {
      background: var(--va-fill-color-1);
    }
    .va-auto-complete-option-disabled {
      color: var(--va-text-color-disabled);
      cursor: not-allowed;
    }
  }
}
.va-auto-complete-slide-enter {
  scale: 0;
  opacity: 0;
  animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-auto-complete-slide-enter-active {
  animation-name: va-auto-complete-slide-in;
  animation-play-state: running;
}
.va-auto-complete-slide-leave {
  animation-timing-function: cubic-bezier(0.755, 0.05, 0.855, 0.06);
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
}
.va-auto-complete-slide-leave-active {
  animation-name: va-auto-complete-slide-out;
  animation-play-state: running;
}
@keyframes va-auto-complete-slide-in {
  0% {
    scale: 1 0.8;
    opacity: 0;
  }
  100% {
    scale: 1;
    opacity: 1;
  }
}
@keyframes va-auto-complete-slide-out {
  0% {
    scale: 1;
    opacity: 1;
  }
  100% {
    scale: 1 0.8;
    opacity: 0;
  }
}
</style>
