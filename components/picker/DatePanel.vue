<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { VNode } from 'vue'
import PickerPanel from './PickerPanel.vue'
import PickerPanelHeader from './PickerPanelHeader.vue'
import {
  addDayTimestamp,
  addMonthTimestamp,
  addYearTimestamp,
  CENTURY_YEAR_COUNT,
  formatTimestamp,
  getCenturyRange,
  getDayOfMonth,
  getDecadeLabel,
  getDecadePanelGrid,
  getMonthGrid,
  getMonthNumber,
  getMonthTimestamps,
  getQuarterNumber,
  getQuarterTimestamps,
  getRangeCellClassNames,
  getWeekLabels,
  getWeekNumber,
  getWeekStartTimestamp,
  getYearNumber,
  getYearPanelGrid,
  getYearTimestamps,
  isDecadeFullyDisabled,
  isDecadeInCentury,
  isLastDayOfMonthTimestamp,
  isMonthFullyDisabled,
  isQuarterFullyDisabled,
  isSameDayTimestamp,
  isSameDecadeTimestamp,
  isSameMonthTimestamp,
  isSameQuarterTimestamp,
  isWeekFullyDisabled,
  isYearFullyDisabled,
  startOfDayTimestamp,
  YEAR_COUNT
} from './date-utils'
import type { StartDayOfWeek } from './date-utils'
import { handlePanelKeydown } from './keyboard'
import type { PickerKeydownHandlers } from './keyboard'
import type { PickerDateRender, PickerPanelMode, PickerRangeSide, PickerRangeValue, PickerSelectSource } from './types'
export interface DatePanelProps {
  value?: number | null // 当前选中日期（当日零点时间戳）
  baseMode?: PickerPanelMode // 形态对应的面板层级：决定初始层级与「选中即提交」的层级
  startDayOfWeek?: StartDayOfWeek // 一周起始日
  disabledDate?: (timestamp: number) => boolean // 不可选择的日期
  dateRender?: PickerDateRender // 日期单元格内容定制：替换日号，单元格容器与各状态底色仍由面板提供
  defaultPickerValue?: number // 面板初始日期
  extraFooter?: () => VNode[] // 面板底部的额外页脚：渲染在操作行之上
  panelValue?: number // 受控的面板展示日期（范围形态由容器统一驱动，不传时面板自持）
  showToday?: boolean // 是否展示「今天」快捷
  datetime?: boolean // 日期时间形态：主体右侧并排时间面板，底部改由 footer 插槽提供（「此刻 / 确定」）
  range?: boolean // 范围形态：日期格叠加区间高亮
  rangeValue?: PickerRangeValue | null // 范围形态的已选区间
  hoverValue?: PickerRangeValue | null // 范围形态的悬浮预览区间
  side?: PickerRangeSide // 范围形态的面板位置：左面板隐去「下一」组、右面板隐去「上一」组
  active?: boolean // 面板是否展开：展开时把展示日期带回当前值
  panelActive?: boolean // 是否为日期时间面板的当前活动列：活动列在键盘操作期间保持原透明度
}
export interface DatePanelSlots {
  aside?: () => VNode[] // 主体右侧的附加面板（日期时间形态的时间面板）
  presets?: () => VNode[] // 主体左侧的预设侧栏
  footer?: () => VNode[] // 底部内容，默认「今天」
}
const props = withDefaults(defineProps<DatePanelProps>(), {
  value: null,
  baseMode: 'date',
  startDayOfWeek: 0,
  disabledDate: undefined,
  dateRender: undefined,
  defaultPickerValue: undefined,
  extraFooter: undefined,
  panelValue: undefined,
  showToday: true,
  datetime: false,
  range: false,
  rangeValue: null,
  hoverValue: null,
  side: undefined,
  active: false,
  panelActive: false
})
defineSlots<DatePanelSlots>()
const emits = defineEmits<{
  select: [timestamp: number, source: PickerSelectSource] // 选择来源：鼠标点击落值，键盘导航只移动光标
  panelChange: [value: number, mode: PickerPanelMode]
  panelValueChange: [value: number]
  cellHover: [timestamp: number] // 悬浮日期格：范围形态据此换算预览区间，单选形态据此在输入框展示预览文本
  cellLeave: [] // 移出日期格：清除预览
}>()
// 月面板格的列数（行数由格数除以列数得出）
const MONTH_COL_COUNT = 3
// 季面板格的列数：4 格 1 行
const QUARTER_COL_COUNT = 4
const YEAR_COL_COUNT = 3
// 十年面板格的列数（与年面板同构：3 列 × 4 行）
const DECADE_COL_COUNT = 3
// 一周天数：日期面板「上下」键的步长
const DAYS_PER_WEEK = 7
// 一个季度的月份数：季面板「左右」键的步长
const QUARTER_MONTH_COUNT = 3
/** 按列数切分为矩阵，供表格逐行渲染 */
function chunk<T>(list: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, index) =>
    list.slice(index * size, index * size + size)
  )
}
const panelMode = ref<PickerPanelMode>(props.baseMode)
// 进入当前视图前的视图：年面板选完年份后据此回层（十年面板的进出不记录来源，见 switchPanel）。
// 月面板不据此回层：它恒回形态基准层级，见 onMonthSelect
const sourceMode = ref<PickerPanelMode>(props.baseMode)
const innerViewDate = ref<number>(props.panelValue ?? props.value ?? props.defaultPickerValue ?? Date.now())
const viewDate = computed(() => props.panelValue ?? innerViewDate.value)
/**
 * 切换面板展示日期
 *
 * 受控时（传了 `panelValue`）只上报变更、等宿主回传，使范围形态的左右面板能由同一个视图驱动；
 * 非受控时直接更新自身状态。
 */
function setViewDate(next: number) {
  if (props.panelValue === undefined) {
    innerViewDate.value = next
    return
  }
  emits('panelValueChange', next)
}
// 选中值变化时把面板带过去；清空时保留当前视图，避免面板跳回今天（受控时视图归容器管理）
watch(
  () => props.value,
  (value) => {
    if (value && props.panelValue === undefined) {
      innerViewDate.value = value
    }
  }
)
/*
 * 展开时把展示日期带回当前值，并回到形态基准层级
 *
 * 面板在浮层收起后并不销毁，若不在展开时重置，上一次翻页到别的月份、或钻取到年 / 月 / 季面板
 * 都会一直留在视图里，与触发器上显示的值对不上（受控时视图归容器管理，此处不介入视图）。
 */
watch(
  () => props.active,
  (active) => {
    if (!active) {
      return
    }
    panelMode.value = props.baseMode
    sourceMode.value = props.baseMode
    if (props.panelValue === undefined) {
      innerViewDate.value = props.value ?? props.defaultPickerValue ?? Date.now()
    }
  }
)
// 形态变化（宿主动态切换 type）时回到形态基准层级
watch(
  () => props.baseMode,
  (mode) => {
    panelMode.value = mode
    sourceMode.value = mode
  }
)
watch(
  () => props.defaultPickerValue,
  (value) => {
    if (value && props.panelValue === undefined) {
      innerViewDate.value = value
    }
  }
)
// 周形态恒按 ISO 周（周一起始）排布：周序号与 `RRRR-II周` 展示格式同源，不随 `startDayOfWeek` 变化
const ISO_START_DAY_OF_WEEK: StartDayOfWeek = 0
const weekLabels = computed(() => getWeekLabels(props.startDayOfWeek))
const weekPanelLabels = computed(() => getWeekLabels(ISO_START_DAY_OF_WEEK))
const dateRows = computed(() => chunk(getMonthGrid(viewDate.value, props.startDayOfWeek), 7))
const monthRows = computed(() => chunk(getMonthTimestamps(viewDate.value), MONTH_COL_COUNT))
const quarterRows = computed(() => chunk(getQuarterTimestamps(viewDate.value), QUARTER_COL_COUNT))
const yearRows = computed(() => chunk(getYearPanelGrid(viewDate.value), YEAR_COL_COUNT))
const decadeRows = computed(() => chunk(getDecadePanelGrid(viewDate.value), DECADE_COL_COUNT))
const viewYear = computed(() => getYearNumber(viewDate.value))
const viewMonth = computed(() => getMonthNumber(viewDate.value))
const decadeYears = computed(() => {
  const years = getYearTimestamps(viewDate.value)
  return `${getYearNumber(years[0])}-${getYearNumber(years[years.length - 1])}`
})
// 十年面板的头部：世纪区间（如 2000-2099）
const centuryText = computed(() => {
  const [startYear, endYear] = getCenturyRange(viewDate.value)
  return `${startYear}-${endYear}`
})
/*
 * 周面板的日期行：除 7 个日期格外，额外携带该行的周序号（由行首日所在周得出）
 *
 * 周形态恒按 ISO 周排布（周一起始）：周序号与 `RRRR-II周` 展示格式同源，故不随 `startDayOfWeek` 变化。
 */
const weekPanelRows = computed(() =>
  chunk(getMonthGrid(viewDate.value, ISO_START_DAY_OF_WEEK), 7).map((row) => ({
    weekStart: row[0],
    weekNumber: getWeekNumber(row[0]),
    days: row
  }))
)
/*
 * 本屏各格的禁用态：按「面板层级 + 视图日期」算一次并缓存
 *
 * 月 / 季 / 年 / 十年格是「整段判定」，逐格现算的代价随层级放大，而 `class` / `aria-disabled` /
 * 点击守卫要各求一次（范围形态的悬浮预览每次重渲染都会整片重算）；一屏只算一次，三者共用。
 */
const disabledCells = computed<Map<number, boolean>>(() => {
  const result = new Map<number, boolean>()
  const { disabledDate } = props
  if (!disabledDate) {
    return result
  }
  let timestamps: number[]
  let isDisabled: (timestamp: number) => boolean
  switch (panelMode.value) {
    case 'month':
      timestamps = getMonthTimestamps(viewDate.value)
      isDisabled = isMonthDisabled
      break
    case 'quarter':
      timestamps = getQuarterTimestamps(viewDate.value)
      isDisabled = isQuarterDisabled
      break
    case 'year':
      timestamps = getYearPanelGrid(viewDate.value)
      isDisabled = isYearDisabled
      break
    case 'decade':
      timestamps = getDecadePanelGrid(viewDate.value)
      isDisabled = isDecadeDisabled
      break
    case 'week':
      // 周面板恒按 ISO 周排布，格集合的起始日口径与日期面板不同
      timestamps = getMonthGrid(viewDate.value, ISO_START_DAY_OF_WEEK)
      isDisabled = (timestamp) => disabledDate(timestamp)
      break
    default:
      timestamps = getMonthGrid(viewDate.value, props.startDayOfWeek)
      isDisabled = (timestamp) => disabledDate(timestamp)
  }
  timestamps.forEach((timestamp) => result.set(timestamp, isDisabled(timestamp)))
  return result
})
/** 某格的禁用态：class、aria-disabled 与点击守卫共用同一次求值 */
function isCellDisabled(timestamp: number): boolean {
  return disabledCells.value.get(timestamp) ?? false
}
// 周面板各行是否整周禁用：同样一屏算一次（整周判定需逐天回调）
const disabledWeekRows = computed<Map<number, boolean>>(() => {
  const result = new Map<number, boolean>()
  const { disabledDate } = props
  if (!disabledDate) {
    return result
  }
  weekPanelRows.value.forEach((row) => {
    result.set(row.weekStart, isWeekFullyDisabled(row.weekStart, disabledDate))
  })
  return result
})
/** 范围形态的格类名（非范围形态返回空对象，省去逐格的类名求值）；粒度随当前面板层级 */
function getCellRangeClasses(timestamp: number): Record<string, boolean> {
  if (!props.range) {
    return {}
  }
  return getRangeCellClassNames(timestamp, {
    value: props.rangeValue,
    hoverValue: props.hoverValue,
    viewDate: viewDate.value,
    mode: panelMode.value
  })
}
/** 当前视图是否为今天 */
function isToday(timestamp: number): boolean {
  return isSameDayTimestamp(timestamp, Date.now())
}
/**
 * 日期格的内层内容节点
 *
 * 声明 `dateRender` 时以它的返回值替换日号；未声明时返回空数组，模板渲染默认日号。
 * 返回值渲染在内层容器**之内**，故选中 / 悬浮 / 区间底色、今天圆点等既有状态样式不受影响。
 */
function getDateRenderNodes(timestamp: number): VNode[] {
  return props.dateRender ? props.dateRender({ current: timestamp, today: Date.now() }) : []
}
/** 是否为当前选中的日期 */
function isSelected(timestamp: number): boolean {
  return props.value !== null && isSameDayTimestamp(timestamp, props.value)
}
/** 是否落在当前展示的月份内 */
function isInView(timestamp: number): boolean {
  return isSameMonthTimestamp(timestamp, viewDate.value)
}
/** 是否落在当前展示的十年区间内 */
function isYearInView(timestamp: number): boolean {
  const year = getYearNumber(timestamp)
  const startYear = getYearNumber(getYearTimestamps(viewDate.value)[0])
  return year >= startYear && year < startYear + 10
}
/* ============================== 周形态 ============================== */
/** 比较两个时间戳所在 ISO 周的前后（-1 在前 / 0 同周 / 1 在后） */
function compareWeek(a: number, b: number): number {
  const weekA = getWeekStartTimestamp(a)
  const weekB = getWeekStartTimestamp(b)
  if (weekA === weekB) {
    return 0
  }
  return weekA < weekB ? -1 : 1
}
/** 某周是否与目标时间戳落在同一周 */
function isSameWeekAs(weekStart: number, target: number | null): boolean {
  return target !== null && compareWeek(weekStart, target) === 0
}
/** 该周是否整周不可选：整周都禁用时才降级（与月 / 季 / 年格「整段判定」口径一致），结果取自 {@link disabledWeekRows} */
function isWeekRowDisabled(weekStart: number): boolean {
  return disabledWeekRows.value.get(weekStart) ?? false
}
/**
 * 周面板行的类名
 *
 * 周面板以「行」为选择单位（日期面板则以「格」为单位）：单选形态高亮选中周，范围形态按周粒度叠加
 * 区间端点、区间内部与悬浮预览。行内日期格只表达「是否在本月 / 是否今天 / 是否禁用」，选中与区间
 * 一律由行承载（行底色取代格内块的底色）。
 *
 * 跨月的一周会同时出现在左右两块面板里，端点因此只在「承载该端点日期的面板」上实心（`isInView`），
 * 另一块面板里的同周行归入区间内部底色——否则同一周会亮起两处实心端点，读不出区间端点落在哪。
 */
function getWeekRowClasses(weekStart: number): Record<string, boolean> {
  const rowDisabled = isWeekRowDisabled(weekStart)
  const rangeStart = props.rangeValue?.[0] ?? null
  const rangeEnd = props.rangeValue?.[1] ?? null
  if (!props.range) {
    return {
      'va-picker-panel-week-row-selected': isSameWeekAs(weekStart, props.value),
      'va-picker-panel-week-row-disabled': rowDisabled
    }
  }
  const isRangeStart = rangeStart !== null && isInView(rangeStart) && isSameWeekAs(weekStart, rangeStart)
  const isRangeEnd = rangeEnd !== null && isInView(rangeEnd) && isSameWeekAs(weekStart, rangeEnd)
  // 含两端（端点周在另一块面板里按区间内部处理），故「实心端点」需从区间中剔除
  const isInRange =
    rangeStart !== null &&
    rangeEnd !== null &&
    compareWeek(weekStart, rangeStart) >= 0 &&
    compareWeek(weekStart, rangeEnd) <= 0
  const hoverStart = props.hoverValue?.[0] ?? null
  const hoverEnd = props.hoverValue?.[1] ?? null
  const isHovered =
    hoverStart !== null &&
    hoverEnd !== null &&
    compareWeek(weekStart, hoverStart) >= 0 &&
    compareWeek(weekStart, hoverEnd) <= 0
  return {
    'va-picker-panel-week-row-disabled': rowDisabled,
    'va-picker-panel-week-row-range-start': isRangeStart,
    'va-picker-panel-week-row-range-end': isRangeEnd,
    'va-picker-panel-week-row-in-range': isInRange && !isRangeStart && !isRangeEnd,
    // 端点周与区间内的周不再叠悬浮底色：端点已有实心底色，区间内已有静态的加深底色。
    // 端点必须显式排除：区间只有一端时 `isInRange` 为假（它要求两端都存在），
    // 否则正在待选的那一端所在行会被叠上格级浅蓝、盖掉实心底色（渲染成「周序号实心 + 日期格浅蓝」）
    'va-picker-panel-week-row-range-hover': isHovered && !isInRange && !isRangeStart && !isRangeEnd
  }
}
/* ============================== 十年面板 ============================== */
/** 十年格是否落在当前世纪区间内：世纪之外的前后各一格据此灰显 */
function isDecadeInView(timestamp: number): boolean {
  return isDecadeInCentury(timestamp, viewDate.value)
}
/**
 * 是否为当前选中的十年
 *
 * 十年不是可选值粒度，选中格因此恒为**视图日期所在十年**：值为空时也能看出当前落在
 * 哪个十年、翻页 / 键盘移动后高亮随视图一起走，而不是只在有值时才有选中态
 */
function isSelectedDecade(timestamp: number): boolean {
  return isSameDecadeTimestamp(timestamp, viewDate.value)
}
/** 十年格代表整个十年：10 年都不可选时才禁用 */
function isDecadeDisabled(timestamp: number): boolean {
  return props.disabledDate ? isDecadeFullyDisabled(timestamp, props.disabledDate) : false
}
// 底部可见性：日期时间形态的底部即「此刻 / 确定」，与「今天」的视图条件无关
const footerVisible = computed(() => props.datetime || (props.showToday && panelMode.value === 'date'))
// 范围形态两个面板并排：左面板的「下一」与右面板的「上一」指向同一个相邻月份，故各自隐去；
// 隐去仅隐本体、留占位，两个面板头部的视图区才会落在同一水平位置
const showPrevNav = computed(() => props.side !== 'end')
const showNextNav = computed(() => props.side !== 'start')
/** 月面板格代表整月：月内每一天都不可选时才禁用（与日期格的「按天判定」区分） */
function isMonthDisabled(timestamp: number): boolean {
  return props.disabledDate ? isMonthFullyDisabled(timestamp, props.disabledDate) : false
}
/** 年面板格代表整年：12 个月都不可选时才禁用 */
function isYearDisabled(timestamp: number): boolean {
  return props.disabledDate ? isYearFullyDisabled(timestamp, props.disabledDate) : false
}
/** 季面板格代表整季：季内 3 个月都不可选时才禁用 */
function isQuarterDisabled(timestamp: number): boolean {
  return props.disabledDate ? isQuarterFullyDisabled(timestamp, props.disabledDate) : false
}
/** 是否为当前选中的月份（月面板格的比较粒度为月） */
function isSelectedMonth(timestamp: number): boolean {
  return props.value !== null && isSameMonthTimestamp(timestamp, props.value)
}
/** 是否为当前选中的年份（年面板格的比较粒度为年） */
function isSelectedYear(timestamp: number): boolean {
  return props.value !== null && getYearNumber(timestamp) === getYearNumber(props.value)
}
/** 是否为当前选中的季度（季面板格的比较粒度为季） */
function isSelectedQuarter(timestamp: number): boolean {
  return props.value !== null && isSameQuarterTimestamp(timestamp, props.value)
}
/** 「今天」是否不可选（与日期格同为当日零点口径） */
function isTodayDisabled(): boolean {
  return props.disabledDate ? props.disabledDate(startOfDayTimestamp(Date.now())) : false
}
function onDateSelect(timestamp: number) {
  if (isCellDisabled(timestamp)) {
    return
  }
  // 选中跨月补齐日时把面板视图带到该月（范围形态下视图由容器统一驱动，两侧面板因此一起翻页）
  if (!isInView(timestamp)) {
    setViewDate(timestamp)
  }
  emits('select', timestamp, 'mouse')
}
/**
 * 键盘导航选中：只把光标与视图带过去，不落值
 *
 * 与鼠标选择分径的原因：键按一次即落值会让单选形态「按一下方向键就选完并收起」；键盘的光标
 * 与「已选值」不是一回事，落值统一交给回车或「确定」。禁用格不拦——光标可以停在禁用格上
 * （光标本身不代表已选值），与鼠标点击的「禁用即不可选」区分。
 */
function selectByKey(timestamp: number) {
  setViewDate(timestamp)
  emits('select', timestamp, 'key')
}
/** 键盘导航的起点：当前值优先，为空时取面板视图日期（与鼠标操作的「从当前视图出发」一致） */
function getKeyStepBase(): number {
  return props.value ?? viewDate.value
}
/**
 * 面板导航键位表：一步的粒度随当前面板层级变化
 *
 * 键位粒度：日期 / 周面板左右为一天、上下为一周、翻页为一月、Ctrl 为一年；月面板上下
 * 为三个月；季面板左右为一个季度（三个月）、上下为一年；年面板上下为三年、Ctrl 为十年；十年面板
 * 左右为十年、上下为三十年、Ctrl 为百年。月 / 季 / 年 / 十年面板不响应翻页键——未声明的意图即
 * 不消费该键，按键交还浏览器。
 */
function getKeydownHandlers(): PickerKeydownHandlers {
  const base = getKeyStepBase()
  switch (panelMode.value) {
    case 'month':
      return {
        onLeftRight: (step) => selectByKey(addMonthTimestamp(base, step)),
        onCtrlLeftRight: (step) => selectByKey(addYearTimestamp(base, step)),
        onUpDown: (step) => selectByKey(addMonthTimestamp(base, step * MONTH_COL_COUNT))
      }
    case 'quarter':
      return {
        onLeftRight: (step) => selectByKey(addMonthTimestamp(base, step * QUARTER_MONTH_COUNT)),
        onCtrlLeftRight: (step) => selectByKey(addYearTimestamp(base, step)),
        onUpDown: (step) => selectByKey(addYearTimestamp(base, step))
      }
    case 'year':
      return {
        onLeftRight: (step) => selectByKey(addYearTimestamp(base, step)),
        onCtrlLeftRight: (step) => selectByKey(addYearTimestamp(base, step * YEAR_COUNT)),
        onUpDown: (step) => selectByKey(addYearTimestamp(base, step * YEAR_COL_COUNT))
      }
    case 'decade':
      return {
        onLeftRight: (step) => selectByKey(addYearTimestamp(viewDate.value, step * YEAR_COUNT)),
        onCtrlLeftRight: (step) => selectByKey(addYearTimestamp(viewDate.value, step * CENTURY_YEAR_COUNT)),
        onUpDown: (step) => selectByKey(addYearTimestamp(viewDate.value, step * YEAR_COL_COUNT * YEAR_COUNT))
      }
    default:
      return {
        onLeftRight: (step) => selectByKey(addDayTimestamp(base, step)),
        onCtrlLeftRight: (step) => selectByKey(addYearTimestamp(base, step)),
        onUpDown: (step) => selectByKey(addDayTimestamp(base, step * DAYS_PER_WEEK)),
        onPageUpDown: (step) => selectByKey(addMonthTimestamp(base, step))
      }
  }
}
/** 处理一次面板导航按键：消费时已阻止默认行为，避免输入框光标随之移动 */
function handleKeydown(event: KeyboardEvent): boolean {
  return handlePanelKeydown(event, getKeydownHandlers())
}
defineExpose({ handleKeydown })
/** 悬浮到日期格：范围形态由容器据此换算预览区间，单选形态由宿主据此预览文本 */
function onCellHover(timestamp: number) {
  emits('cellHover', timestamp)
}
/**
 * 移出日期格：清除预览
 *
 * 逐格 mouseleave：离开被悬浮的那一格即撤预览 —— 鼠标停在本面板的内边距、或两面板之间的空隙时，
 * 同样会先离开该格，预览不会滞留。
 */
function onCellLeave() {
  emits('cellLeave')
}
/**
 * 「日期级」面板层级：即形态基准层级（日期 / 周形态各为其自身，月 / 季 / 年形态即其基准层级）
 *
 * 周形态映射为周面板、月形态映射为月面板，按形态取面板层级。
 */
function getDateLevelMode(): PickerPanelMode {
  return props.baseMode
}
/** 「月级」面板层级：月形态为月面板，季 / 年形态按形态映射回自身基准层级 */
function getMonthLevelMode(): PickerPanelMode {
  return props.baseMode === 'quarter' || props.baseMode === 'year' ? props.baseMode : 'month'
}
/**
 * 选择月份
 *
 * 形态即为月（`type="month"`）时点格即提交；其余情况（从日期 / 周面板钻取上来）只切换面板视图、
 * 不直接提交值（与日期面板的层级递进一致）。
 *
 * 回层恒为**形态基准层级**（月份选择总是回到日期级面板），而不是「进入月面板前的那一层」——
 * 否则 周 → 月 → 年 → 选年（回月）→ 选月 会再次回到年面板，用户在月 / 年面板之间来回跳、永远回不到周面板。
 */
function onMonthSelect(timestamp: number) {
  if (isCellDisabled(timestamp)) {
    return
  }
  setViewDate(timestamp)
  if (panelMode.value === props.baseMode) {
    emits('select', timestamp, 'mouse')
    return
  }
  changePanel(getDateLevelMode(), timestamp)
}
/** 选择季度：季面板只作为形态基准层级出现（不能从其他层级钻取进来），故点格即提交 */
function onQuarterSelect(timestamp: number) {
  if (isCellDisabled(timestamp)) {
    return
  }
  setViewDate(timestamp)
  emits('select', timestamp, 'mouse')
}
/**
 * 选择年份
 *
 * 面板层级即形态层级（`type="year"`）时点格即提交；其余情况只平移视图年份（保留当前月日）
 * 并落回下一层：来源为日期面板时回日期级层级（周形态即周面板），
 * 其余来源（月 / 季面板，或周面板头部的「年」入口）一律落回月级层级，再由其选月后回到基准层级。
 * 年份格本身是「1 月 1 日」，若直接把格时间戳写入视图会把月日重置为 1 月，故按年份差平移。
 */
function onYearSelect(timestamp: number) {
  if (isCellDisabled(timestamp)) {
    return
  }
  if (panelMode.value === props.baseMode) {
    emits('select', timestamp, 'mouse')
    return
  }
  const next = addYearTimestamp(viewDate.value, getYearNumber(timestamp) - viewYear.value)
  setViewDate(next)
  changePanel(sourceMode.value === 'date' ? getDateLevelMode() : getMonthLevelMode(), next)
}
/**
 * 选择十年
 *
 * 十年不是可选值粒度：点格只把视图平移到该十年（按年份差平移以保留月日）并回到年面板，
 * 不提交值。回层同样走 {@link switchPanel}，以保留最初钻取进来的层级记录。
 */
function onDecadeSelect(timestamp: number) {
  if (isCellDisabled(timestamp)) {
    return
  }
  const next = addYearTimestamp(viewDate.value, getYearNumber(timestamp) - viewYear.value)
  setViewDate(next)
  switchPanel('year', next)
}
/** 「今天」快捷：与日期格选中同径（当日零点），由宿主提交并收起面板 */
function onTodaySelect() {
  if (isTodayDisabled()) {
    return
  }
  emits('select', startOfDayTimestamp(Date.now()), 'mouse')
}
function switchPanel(mode: PickerPanelMode, timestamp: number = viewDate.value) {
  panelMode.value = mode
  emits('panelChange', timestamp, mode)
}
/**
 * 切换面板层级并记录来源层级
 *
 * 记录的来源层级供「选完该层的值后回到哪一层」使用；十年面板的进出走 {@link switchPanel}
 * 不记录，因此从年面板下钻十年再回来，仍能回到最初钻取进年面板的那一层。
 */
function changePanel(mode: PickerPanelMode, timestamp: number = viewDate.value) {
  sourceMode.value = panelMode.value
  switchPanel(mode, timestamp)
}
/** super 导航（跨单位翻页）的年数步长：十年面板跨世纪、年面板跨十年、其余跨一年 */
function getSuperStepYears(): number {
  if (panelMode.value === 'decade') {
    return CENTURY_YEAR_COUNT
  }
  return panelMode.value === 'year' ? YEAR_COUNT : 1
}
/** 翻页后的视图日期先落入局部变量再上报：受控模式下 viewDate 要等宿主回传才更新，不能读回自身 */
function onSuperPrev() {
  const next = addYearTimestamp(viewDate.value, -getSuperStepYears())
  setViewDate(next)
  emits('panelChange', next, panelMode.value)
}
function onSuperNext() {
  const next = addYearTimestamp(viewDate.value, getSuperStepYears())
  setViewDate(next)
  emits('panelChange', next, panelMode.value)
}
function onPrev() {
  const next = addMonthTimestamp(viewDate.value, -1)
  setViewDate(next)
  emits('panelChange', next, panelMode.value)
}
function onNext() {
  const next = addMonthTimestamp(viewDate.value, 1)
  setViewDate(next)
  emits('panelChange', next, panelMode.value)
}
</script>
<template>
  <PickerPanel :show-footer="footerVisible" :extra-footer="extraFooter">
    <template #presets>
      <slot name="presets" />
    </template>
    <div class="va-picker-date-panel-body">
      <!-- 悬浮预览只在日期格内有效：清除挂在**日期格自身**的 mouseleave 上（见下方格上的
           `@mouseleave`），移出该格即取消。挂在面板主体上的话，鼠标停在本面板的内边距
           （或两面板之间的空隙）时仍处于主体内，预览不会撤、输入框会一直显示悬浮日期 -->
      <!-- 键盘操作期间非活动列淡化：透明度由日期列自身承载（其内部节点不在容器组件的样式作用域内） -->
      <div class="va-picker-date-panel-main" :class="{ 'va-picker-date-panel-main-active': panelActive }">
        <PickerPanelHeader
          :show-single-nav="panelMode === 'date' || panelMode === 'week'"
          :show-prev="showPrevNav"
          :show-next="showNextNav"
          @super-prev="onSuperPrev"
          @super-next="onSuperNext"
          @prev="onPrev"
          @next="onNext"
        >
          <template #view>
            <template v-if="panelMode === 'date' || panelMode === 'week'">
              <button type="button" tabindex="-1" class="va-picker-panel-year-btn" @click="changePanel('year')"
                >{{ viewYear }}年</button
              >
              <button type="button" tabindex="-1" class="va-picker-panel-month-btn" @click="changePanel('month')"
                >{{ viewMonth }}月</button
              >
            </template>
            <button
              v-else-if="panelMode === 'month' || panelMode === 'quarter'"
              type="button"
              tabindex="-1"
              class="va-picker-panel-year-btn"
              @click="changePanel('year')"
              >{{ viewYear }}年</button
            >
            <!-- 年面板的十年区间是进入十年面板的入口；十年面板自身是最高层级，头部只展示世纪区间 -->
            <button
              v-else-if="panelMode === 'year'"
              type="button"
              tabindex="-1"
              class="va-picker-panel-decade-btn"
              @click="switchPanel('decade')"
              >{{ decadeYears }}</button
            >
            <span v-else>{{ centuryText }}</span>
          </template>
        </PickerPanelHeader>
        <div v-if="panelMode === 'date'" class="va-picker-panel-content va-picker-panel-date-content">
          <table role="grid">
            <thead>
              <tr>
                <th v-for="(label, index) in weekLabels" :key="index">{{ label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, rowIndex) in dateRows" :key="rowIndex">
                <td
                  v-for="(timestamp, cellIndex) in row"
                  :key="cellIndex"
                  class="va-picker-panel-cell"
                  :class="[
                    {
                      'va-picker-panel-cell-in-view': isInView(timestamp),
                      'va-picker-panel-cell-today': isToday(timestamp),
                      // 月首 / 月末标记：范围预览在跨月边界处据此收边
                      'va-picker-panel-cell-start': getDayOfMonth(timestamp) === 1,
                      'va-picker-panel-cell-end': isLastDayOfMonthTimestamp(timestamp),
                      'va-picker-panel-cell-selected': isSelected(timestamp),
                      'va-picker-panel-cell-disabled': isCellDisabled(timestamp)
                    },
                    getCellRangeClasses(timestamp)
                  ]"
                  :aria-selected="isSelected(timestamp)"
                  :aria-disabled="isCellDisabled(timestamp)"
                  :title="formatTimestamp(timestamp, 'yyyy-MM-dd')"
                  @click="onDateSelect(timestamp)"
                  @mouseenter="onCellHover(timestamp)"
                  @mouseleave="onCellLeave()"
                >
                  <div class="va-picker-panel-cell-inner">
                    <component v-for="(node, index) in getDateRenderNodes(timestamp)" :key="index" :is="node" />
                    <template v-if="!dateRender">{{ getDayOfMonth(timestamp) }}</template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else-if="panelMode === 'week'" class="va-picker-panel-content va-picker-panel-week-content">
          <table role="grid">
            <thead>
              <tr>
                <!-- 周序号列表头留空，与下方每行首格对齐 -->
                <th aria-label="周序号" />
                <th v-for="(label, index) in weekPanelLabels" :key="index">{{ label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(row, rowIndex) in weekPanelRows"
                :key="rowIndex"
                class="va-picker-panel-week-row"
                :class="getWeekRowClasses(row.weekStart)"
                :aria-selected="isSameWeekAs(row.weekStart, value)"
              >
                <td class="va-picker-panel-cell va-picker-panel-cell-week">{{ row.weekNumber }}</td>
                <td
                  v-for="(timestamp, cellIndex) in row.days"
                  :key="cellIndex"
                  class="va-picker-panel-cell va-picker-panel-cell-week-day"
                  :class="{
                    'va-picker-panel-cell-in-view': isInView(timestamp),
                    'va-picker-panel-cell-today': isToday(timestamp),
                    'va-picker-panel-cell-disabled': isCellDisabled(timestamp)
                  }"
                  :aria-disabled="isCellDisabled(timestamp)"
                  :title="formatTimestamp(timestamp, 'yyyy-MM-dd')"
                  @click="onDateSelect(timestamp)"
                  @mouseenter="onCellHover(timestamp)"
                  @mouseleave="onCellLeave()"
                >
                  <div class="va-picker-panel-cell-inner">
                    <component v-for="(node, index) in getDateRenderNodes(timestamp)" :key="index" :is="node" />
                    <template v-if="!dateRender">{{ getDayOfMonth(timestamp) }}</template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else-if="panelMode === 'month'" class="va-picker-panel-content va-picker-panel-month-content">
          <table role="grid">
            <tbody>
              <tr v-for="(row, rowIndex) in monthRows" :key="rowIndex">
                <td
                  v-for="(timestamp, cellIndex) in row"
                  :key="cellIndex"
                  class="va-picker-panel-cell va-picker-panel-cell-in-view"
                  :class="[
                    {
                      'va-picker-panel-cell-selected': isSelectedMonth(timestamp),
                      'va-picker-panel-cell-disabled': isCellDisabled(timestamp)
                    },
                    getCellRangeClasses(timestamp)
                  ]"
                  :aria-selected="isSelectedMonth(timestamp)"
                  :aria-disabled="isCellDisabled(timestamp)"
                  :title="formatTimestamp(timestamp, 'yyyy-MM')"
                  @click="onMonthSelect(timestamp)"
                  @mouseenter="onCellHover(timestamp)"
                  @mouseleave="onCellLeave()"
                >
                  <div class="va-picker-panel-cell-inner">{{ getMonthNumber(timestamp) }}月</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else-if="panelMode === 'quarter'" class="va-picker-panel-content va-picker-panel-quarter-content">
          <table role="grid">
            <tbody>
              <tr v-for="(row, rowIndex) in quarterRows" :key="rowIndex">
                <td
                  v-for="(timestamp, cellIndex) in row"
                  :key="cellIndex"
                  class="va-picker-panel-cell va-picker-panel-cell-in-view"
                  :class="[
                    {
                      'va-picker-panel-cell-selected': isSelectedQuarter(timestamp),
                      'va-picker-panel-cell-disabled': isCellDisabled(timestamp)
                    },
                    getCellRangeClasses(timestamp)
                  ]"
                  :aria-selected="isSelectedQuarter(timestamp)"
                  :aria-disabled="isCellDisabled(timestamp)"
                  :title="formatTimestamp(timestamp, 'yyyy-QQQ')"
                  @click="onQuarterSelect(timestamp)"
                  @mouseenter="onCellHover(timestamp)"
                  @mouseleave="onCellLeave()"
                >
                  <div class="va-picker-panel-cell-inner">Q{{ getQuarterNumber(timestamp) }}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else-if="panelMode === 'year'" class="va-picker-panel-content va-picker-panel-year-content">
          <table role="grid">
            <tbody>
              <tr v-for="(row, rowIndex) in yearRows" :key="rowIndex">
                <td
                  v-for="(timestamp, cellIndex) in row"
                  :key="cellIndex"
                  class="va-picker-panel-cell va-picker-panel-cell-in-view"
                  :class="[
                    {
                      // 十年区间的首 / 末格：范围预览据此收边，避免虚线溢出到相邻十年
                      'va-picker-panel-cell-start': getYearNumber(timestamp) % 10 === 0,
                      'va-picker-panel-cell-end': getYearNumber(timestamp) % 10 === 9,
                      'va-picker-panel-cell-selected': isSelectedYear(timestamp),
                      'va-picker-panel-cell-disabled': isCellDisabled(timestamp)
                    },
                    // 十年代外的年格不参与区间底色：此格的 `-in-view` 恒真（承载选中态与文案色），
                    // 无法像日期格那样靠它在 CSS 层收边，故在类名层直接拦掉
                    isYearInView(timestamp) ? getCellRangeClasses(timestamp) : {}
                  ]"
                  :aria-selected="isSelectedYear(timestamp)"
                  :aria-disabled="isCellDisabled(timestamp)"
                  :title="formatTimestamp(timestamp, 'yyyy')"
                  @click="onYearSelect(timestamp)"
                  @mouseenter="onCellHover(timestamp)"
                  @mouseleave="onCellLeave()"
                >
                  <div
                    class="va-picker-panel-cell-inner va-picker-panel-cell-inner-year"
                    :class="{ 'va-picker-panel-cell-out-view': !isYearInView(timestamp) }"
                  >
                    {{ getYearNumber(timestamp) }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="va-picker-panel-content va-picker-panel-decade-content">
          <table role="grid">
            <tbody>
              <tr v-for="(row, rowIndex) in decadeRows" :key="rowIndex">
                <td
                  v-for="(timestamp, cellIndex) in row"
                  :key="cellIndex"
                  class="va-picker-panel-cell va-picker-panel-cell-in-view"
                  :class="{
                    'va-picker-panel-cell-selected': isSelectedDecade(timestamp),
                    'va-picker-panel-cell-disabled': isCellDisabled(timestamp)
                  }"
                  :aria-selected="isSelectedDecade(timestamp)"
                  :aria-disabled="isCellDisabled(timestamp)"
                  :title="getDecadeLabel(timestamp)"
                  @click="onDecadeSelect(timestamp)"
                >
                  <div
                    class="va-picker-panel-cell-inner va-picker-panel-cell-inner-year"
                    :class="{ 'va-picker-panel-cell-out-view': !isDecadeInView(timestamp) }"
                  >
                    {{ getDecadeLabel(timestamp) }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <slot name="aside" />
    </div>
    <template #footer>
      <slot name="footer">
        <a
          class="va-picker-panel-today-btn"
          :class="{ 'va-picker-panel-today-btn-disabled': isTodayDisabled() }"
          :aria-disabled="isTodayDisabled()"
          @click="onTodaySelect"
        >
          今天
        </a>
      </slot>
    </template>
  </PickerPanel>
</template>
<style lang="less">
.va-picker-datetime-panel {
  .va-picker-date-panel-body {
    display: flex;
  }
}
.va-picker-date-panel-main {
  flex: none;
  width: 280px;
  transition: opacity 0.3s;
}
.va-picker-datetime-panel-active .va-picker-date-panel-main {
  opacity: 0.3;
  &.va-picker-date-panel-main-active {
    opacity: 1;
  }
}
.va-picker-panel-content {
  width: 100%;
  table {
    display: table;
    width: 100%;
    margin: 0;
    table-layout: fixed;
    border-collapse: collapse;
    overflow: visible;
  }
  tr:nth-child(n) {
    border: none;
    background-color: transparent;
  }
  th,
  td {
    position: relative;
    min-width: 24px;
    font-size: inherit;
    font-weight: normal;
    background-color: transparent;
    border: none;
  }
  th {
    padding: 0;
    height: 32px;
    text-align: center;
    color: var(--va-text-color-1);
    vertical-align: middle;
  }
}
.va-picker-panel-date-content {
  padding: 8px 12px;
  table {
    width: 252px;
  }
  th {
    width: 36px;
  }
}
.va-picker-panel-week-content {
  padding: 8px 12px;
  table {
    width: 252px;
    border-collapse: separate;
    border-spacing: 0;
  }
  .va-picker-panel-cell {
    &::before {
      content: none;
    }
  }
  .va-picker-panel-cell-week {
    cursor: default;
  }
  .va-picker-panel-week-row {
    td {
      transition: background 0.2s;
      &:first-child {
        border-radius: 4px 0 0 4px;
      }
      &:last-child {
        border-radius: 0 4px 4px 0;
      }
    }
    &.va-picker-panel-week-row-range-start:not(.va-picker-panel-week-row-range-end) td:last-child,
    &.va-picker-panel-week-row-range-end:not(.va-picker-panel-week-row-range-start) td:first-child,
    &.va-picker-panel-week-row-in-range td,
    &.va-picker-panel-week-row-range-hover td {
      border-radius: 0;
    }
    &:not(.va-picker-panel-week-row-disabled):not(.va-picker-panel-week-row-selected):not(
        .va-picker-panel-week-row-range-start
      ):not(.va-picker-panel-week-row-range-end):not(.va-picker-panel-week-row-in-range):not(
        .va-picker-panel-week-row-range-hover
      ):hover
      td {
      background: var(--va-fill-color-1);
    }
    &.va-picker-panel-week-row-selected td,
    &.va-picker-panel-week-row-range-start td,
    &.va-picker-panel-week-row-range-end td {
      background: var(--picker-primary-color, var(--va-primary-color));
    }
    &.va-picker-panel-week-row-selected .va-picker-panel-cell-inner,
    &.va-picker-panel-week-row-range-start .va-picker-panel-cell-inner,
    &.va-picker-panel-week-row-range-end .va-picker-panel-cell-inner {
      color: var(--va-text-color-solid);
    }
    &.va-picker-panel-week-row-selected .va-picker-panel-cell-week,
    &.va-picker-panel-week-row-range-start .va-picker-panel-cell-week,
    &.va-picker-panel-week-row-range-end .va-picker-panel-cell-week {
      color: var(--va-text-color-solid);
    }
    &.va-picker-panel-week-row-selected .va-picker-panel-cell-today .va-picker-panel-cell-inner::before,
    &.va-picker-panel-week-row-range-start .va-picker-panel-cell-today .va-picker-panel-cell-inner::before,
    &.va-picker-panel-week-row-range-end .va-picker-panel-cell-today .va-picker-panel-cell-inner::before {
      border-color: var(--va-text-color-solid);
    }
    &.va-picker-panel-week-row-in-range .va-picker-panel-cell-in-view {
      background: var(--picker-primary-color-bg, var(--va-primary-bg-color));
    }
    &.va-picker-panel-week-row-range-hover .va-picker-panel-cell-in-view {
      background: var(--picker-primary-color-bg, var(--va-primary-bg-color));
    }
    &.va-picker-panel-week-row-range-hover:hover td {
      background: var(--va-fill-color-1);
    }
  }
}
.va-picker-panel-month-content,
.va-picker-panel-year-content {
  padding: 0 8px;
  table {
    height: 264px;
  }
}
.va-picker-panel-decade-content {
  padding: 0;
  table {
    height: 264px;
  }
  .va-picker-panel-cell-inner {
    padding: 0 4px;
  }
  .va-picker-panel-cell::before {
    content: none;
  }
}
.va-picker-panel-quarter-content {
  padding: 0 8px;
  table {
    height: 56px;
  }
}
.va-picker-panel-cell {
  padding: 4px 0;
  color: var(--va-text-color-disabled);
  cursor: pointer;
  &::before {
    position: absolute;
    top: 50%;
    right: 0;
    left: 0;
    z-index: 1;
    height: 24px;
    content: '';
    transform: translateY(-50%);
    transition: all 0.3s;
  }
  .va-picker-panel-cell-inner {
    position: relative;
    z-index: 2;
    display: inline-block;
    min-width: 24px;
    height: 24px;
    line-height: 24px;
    border-radius: 4px;
    transition:
      background 0.2s,
      border 0.2s;
  }
  &:hover:not(.va-picker-panel-cell-in-view):not(.va-picker-panel-cell-week-day) .va-picker-panel-cell-inner,
  &:hover:not(.va-picker-panel-cell-selected):not(.va-picker-panel-cell-range-start):not(
      .va-picker-panel-cell-range-end
    ):not(.va-picker-panel-cell-range-hover-start):not(.va-picker-panel-cell-range-hover-end):not(
      .va-picker-panel-cell-week-day
    )
    .va-picker-panel-cell-inner {
    background: var(--va-fill-color-1);
  }
  &.va-picker-panel-cell-in-view {
    color: var(--va-text-color-1);
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-today .va-picker-panel-cell-inner::before {
    position: absolute;
    inset: 0;
    z-index: 1;
    border: 1px solid var(--picker-primary-color, var(--va-primary-color));
    border-radius: 4px;
    content: '';
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-selected .va-picker-panel-cell-inner {
    color: var(--va-text-color-solid);
    background: var(--picker-primary-color, var(--va-primary-color));
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-in-range::before,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-start:not(.va-picker-panel-cell-range-start-single)::before,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-end:not(.va-picker-panel-cell-range-end-single)::before {
    background: var(--picker-primary-color-bg, var(--va-primary-bg-color));
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-start::before {
    left: 50%;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-end::before {
    right: 50%;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-start .va-picker-panel-cell-inner,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-end .va-picker-panel-cell-inner {
    color: var(--va-text-color-solid);
    background: var(--picker-primary-color, var(--va-primary-color));
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-start:not(.va-picker-panel-cell-range-start-single):not(
      .va-picker-panel-cell-range-end
    )
    .va-picker-panel-cell-inner {
    border-radius: 4px 0 0 4px;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-end:not(.va-picker-panel-cell-range-end-single):not(
      .va-picker-panel-cell-range-start
    )
    .va-picker-panel-cell-inner {
    border-radius: 0 4px 4px 0;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-in-range.va-picker-panel-cell-range-hover::before,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-start.va-picker-panel-cell-range-hover::before,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-end.va-picker-panel-cell-range-hover::before,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-start:not(
      .va-picker-panel-cell-range-start-single
    ).va-picker-panel-cell-range-hover-start::before,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-end:not(
      .va-picker-panel-cell-range-end-single
    ).va-picker-panel-cell-range-hover-end::before {
    background: var(--picker-primary-color-bg-hover, var(--va-primary-bg-color));
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start:not(.va-picker-panel-cell-in-range):not(
      .va-picker-panel-cell-range-start
    ):not(.va-picker-panel-cell-range-end)::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end:not(.va-picker-panel-cell-in-range):not(
      .va-picker-panel-cell-range-start
    ):not(.va-picker-panel-cell-range-end)::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start.va-picker-panel-cell-range-start-single::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start.va-picker-panel-cell-range-start.va-picker-panel-cell-range-end.va-picker-panel-cell-range-end-near-hover::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end.va-picker-panel-cell-range-start.va-picker-panel-cell-range-end.va-picker-panel-cell-range-start-near-hover::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end.va-picker-panel-cell-range-end-single::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover:not(.va-picker-panel-cell-in-range)::after {
    position: absolute;
    top: 50%;
    z-index: 0;
    height: 24px;
    content: '';
    border-top: 1px dashed var(--picker-hover-border-color, var(--va-primary-border-color));
    border-bottom: 1px dashed var(--picker-hover-border-color, var(--va-primary-border-color));
    transform: translateY(-50%);
    transition:
      left 0.3s,
      right 0.3s;
  }
  &.va-picker-panel-cell-range-hover::after,
  &.va-picker-panel-cell-range-hover-start::after,
  &.va-picker-panel-cell-range-hover-end::after {
    right: 0;
    left: 2px;
  }
  &.va-picker-panel-cell-range-hover.va-picker-panel-cell-range-end::after {
    left: 50%;
  }
  &.va-picker-panel-cell-range-hover.va-picker-panel-cell-range-start::after {
    right: 50%;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-start.va-picker-panel-cell-range-hover-edge-start.va-picker-panel-cell-range-hover-edge-start-near-range::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-edge-start:not(
      .va-picker-panel-cell-range-hover-edge-start-near-range
    )::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start::after {
    left: 6px;
    border-left: 1px dashed var(--picker-hover-border-color, var(--va-primary-border-color));
    border-radius: 4px 0 0 4px;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start.va-picker-panel-cell-range-start::after {
    left: 50%;
    border-left: 0;
    border-radius: 0;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end.va-picker-panel-cell-range-end::after {
    right: 50%;
    border-right: 0;
    border-radius: 0;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-end.va-picker-panel-cell-range-hover-edge-end.va-picker-panel-cell-range-hover-edge-end-near-range::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-edge-end:not(
      .va-picker-panel-cell-range-hover-edge-end-near-range
    )::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end::after {
    right: 6px;
    border-right: 1px dashed var(--picker-hover-border-color, var(--va-primary-border-color));
    border-radius: 0 6px 6px 0;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-in-range.va-picker-panel-cell-range-hover-start
    .va-picker-panel-cell-inner::after,
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-in-range.va-picker-panel-cell-range-hover-end
    .va-picker-panel-cell-inner::after {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: -1;
    content: '';
    background: var(--picker-primary-color-bg-hover, var(--va-primary-bg-color));
    transition: all 0.3s;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-in-range.va-picker-panel-cell-range-hover-start
    .va-picker-panel-cell-inner::after {
    right: -6px;
    left: 0;
  }
  &.va-picker-panel-cell-in-view.va-picker-panel-cell-in-range.va-picker-panel-cell-range-hover-end
    .va-picker-panel-cell-inner::after {
    right: 0;
    left: -6px;
  }
  &.va-picker-panel-cell-disabled {
    color: var(--va-text-color-disabled);
    pointer-events: none;
    .va-picker-panel-cell-inner {
      background: transparent;
    }
    &::before {
      background: var(--va-fill-color-1);
    }
  }
  &.va-picker-panel-cell-disabled.va-picker-panel-cell-today .va-picker-panel-cell-inner::before {
    border-color: var(--va-text-color-disabled);
  }
}
.va-picker-panel-month-content,
.va-picker-panel-quarter-content,
.va-picker-panel-year-content {
  .va-picker-panel-cell.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start::after {
    left: calc(50% - 28px);
  }
  .va-picker-panel-cell.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end::after {
    right: calc(50% - 28px);
  }
  .va-picker-panel-cell.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-start.va-picker-panel-cell-range-start::after {
    left: 50%;
  }
  .va-picker-panel-cell.va-picker-panel-cell-in-view.va-picker-panel-cell-range-hover-end.va-picker-panel-cell-range-end::after {
    right: 50%;
  }
}
.va-picker-panel-month-content .va-picker-panel-cell .va-picker-panel-cell-inner,
.va-picker-panel-year-content .va-picker-panel-cell .va-picker-panel-cell-inner {
  width: 60px;
  padding: 0 8px;
}
.va-picker-panel-quarter-content .va-picker-panel-cell .va-picker-panel-cell-inner {
  width: 60px;
  padding: 0 8px;
}
.va-picker-panel-cell-inner-year.va-picker-panel-cell-out-view {
  color: var(--va-text-color-disabled);
}
.va-picker-panel-today-btn {
  color: var(--picker-primary-color, var(--va-primary-color));
  font-weight: normal;
  text-decoration: none;
  cursor: pointer;
  &:hover {
    color: var(--picker-primary-color-hover, var(--va-primary-color-hover));
  }
  &.va-picker-panel-today-btn-disabled {
    color: var(--va-text-color-disabled);
    cursor: not-allowed;
  }
}
</style>
