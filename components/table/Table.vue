<script setup lang="ts">
import { isVNode, ref, computed, watch, watchEffect, onMounted, onUnmounted } from 'vue'
import type { VNode, CSSProperties } from 'vue'
import Spin, { type SpinProps } from 'components/spin'
import Empty, { type EmptyProps } from 'components/empty'
import Scrollbar, { type ScrollbarProps, type ScrollbarExpose } from 'components/scrollbar'
import Checkbox from 'components/checkbox'
import Radio from 'components/radio'
import Tooltip, { type TooltipProps } from 'components/tooltip'
import Ellipsis, { type EllipsisProps } from 'components/ellipsis'
import Pagination, { type PaginationProps } from 'components/pagination'
import { useControlledModel, useSlotsExist, useResizeObserver } from 'components/utils'
export interface Column {
  title?: string // 列头显示文字
  align?: 'left' | 'center' | 'right' // 列文本的对齐方式
  width?: string | number // 列宽度，单位 px
  className?: string // 自定义列的类名
  colSpan?: number // 表头列合并，设置为 0 时，该列表头不渲染
  dataIndex?: string // 列数据在数据项中对应的路径索引；数据展示列必传，操作列可忽略
  key?: string // 自定义列标识，未设置 dataIndex 时作为 Vue 唯一的标识
  ellipsis?: boolean // 超过宽度是否自动省略
  ellipsisProps?: EllipsisProps // Ellipsis 组件属性配置，参考 Ellipsis Props，用于单独配置某列文本省略，较高优先级
  fixed?: 'left' | 'right' // 列是否固定，列表头分组时，只需设置所有叶子节点是否固定
  slot?: string // 列插槽名称索引
  children?: Column[] // 列表头分组的子节点
  showSorterTooltip?: boolean // 表头是否显示下一次排序的 tooltip 提示，较高优先级
  sortTooltipProps?: TooltipProps // Tooltip 组件属性配置，参考 Tooltip Props，用于单独配置某列的排序弹出提示，较高优先级
  defaultSortOrder?: 'ascend' | 'descend' // 默认排序顺序，建议只设置一列的默认排序；如果设置多列，则只有第一列默认排序生效
  sortDirections?: ('ascend' | 'descend')[] // 支持的排序方式
  sorter?: (a: any, b: any) => number // 升序排序函数，参考 Array.sort 的 compareFunction，当列表头分组时，请将排序设置在叶子节点
  customCell?: (record: Record<string, any>, rowIndex: number, column: Column) => object | undefined // 设置单元格属性
  [propName: string]: any // 允许携带任意自定义字段，会随原始对象透传
}
export interface Selection {
  columnTitle?: string | VNode // 自定义选择框标题
  columnWidth?: string | number // 列表选择框宽度
  fixed?: boolean // 复选框列是否固定在左边
  hideSelectAll?: boolean // 是否隐藏全选复选框
  type?: 'checkbox' | 'radio' // 复选框/单选框
  selectedRowKeys?: string[] // 选中项的 key 数组，需和 onChange 配合使用
  onChange?: (selectedRowKeys: string[], selectedRows: Record<string, any>[]) => void // 选中项发生变化时的回调
  onSelect?: (
    record: Record<string, any>,
    selected: boolean,
    selectedRows: Record<string, any>[],
    selectedRowKeys: string[]
  ) => void // 点击除全选外某行选择框时的回调
  onSelectAll?: (
    selected: boolean,
    selectedRows: Record<string, any>[],
    changeRows: Record<string, any>[],
    selectedRowKeys: string[],
    changeRowKeys: string[]
  ) => void // 点击复选框全选时的回调
  getSelectionProps?: (record: Record<string, any>, rowIndex: number) => object // 选择框组件的属性配置
}
export type ScrollOption = {
  initialScrollPositionOnChange?: boolean // 当分页、排序变化后是否滚动到表格初始位置
  x?: string | number | true // 设置横向滚动，也可用于指定滚动区域的宽，可以设置为像素值，百分比，true 和 'max-content'
  y?: string | number // 设置纵向滚动，也可用于指定滚动区域的高，可以设置为像素值
}

export interface Props {
  header?: string // 表格标题
  footer?: string // 表格尾部
  columns?: Column[] // 表格列的配置项
  dataSource?: object[] // 表格数据数组
  bordered?: boolean // 是否展示外边框和列边框
  rowClassName?: string | ((record: Record<string, any>, rowIndex: number) => string) // 自定义行的类名
  size?: 'large' | 'middle' | 'small' // 表格大小
  striped?: boolean // 是否使用斑马条纹
  loading?: boolean // 是否加载中
  spinProps?: SpinProps // Spin 组件属性配置，参考 Spin Props，用于配置数据加载中
  emptyProps?: EmptyProps // Empty 组件属性配置，参考 Empty Props，用于配置暂无数据
  ellipsisProps?: EllipsisProps // Ellipsis 组件属性配置，参考 Ellipsis Props，用于全局配置文本省略
  showSorterTooltip?: boolean // 表头是否显示下一次排序的 tooltip 提示
  sortDirections?: ('ascend' | 'descend')[] // 支持的排序方式
  sortTooltipProps?: TooltipProps // 排序 Tooltip 组件属性配置，参考 Tooltip Props，用于全局配置排序弹出提示
  sticky?: boolean //	是否设置粘性定位的表头和水平滚动条，设置之后表头和滚动条会跟随页面固定
  showPagination?: boolean // 是否显示分页
  pagination?: PaginationProps // Pagination 组件属性配置，参考 Pagination Props，用于配置分页功能
  rowKey?: string | ((record: Record<string, any>, index?: number) => string) // 表格内容行的唯一标识 key，可以是字符串或一个函数
  rowSelection?: Selection // 列表项选择配置
  scroll?: ScrollOption // 表格是否可滚动，也可以指定滚动区域的宽、高，配置项
  scrollbarProps?: ScrollbarProps // Scrollbar 组件属性配置，参考 Scrollbar Props，用于配置表格滚动条
  tableLayout?: 'auto' | 'fixed' // 表格布局方式，设为 fixed 表示内容不会影响列的布局，参考 table-layout 属性
  showExpandColumn?: boolean // 是否展示展开列
  expandColumnTitle?: string // 自定义展开列表头
  expandColumnWidth?: string | number // 展开列的宽度
  expandFixed?: boolean // 是否固定展开列
  expandedRowKeys?: string[] // (v-model) 展开行的 key 数组，控制展开行的属性；需与 dataSource 数据中的 key 配合使用
  expandRowByClick?: boolean // 点击行是否展开
}
export interface TableSlots {
  header?: () => VNode[]
  expandColumnTitle?: () => VNode[]
  headerCell?: (props: { column: Column; title: string | undefined }) => VNode[]
  expandCell?: (props: { record: Record<string, any>; index: number; expanded: boolean }) => VNode[]
  bodyCell?: (props: { column: Column; record: Record<string, any>; text: any; index: number }) => VNode[]
  expandedRowRender?: (props: { record: Record<string, any>; index: number; expanded: boolean }) => VNode[]
  footer?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  header: undefined,
  footer: undefined,
  columns: () => [],
  dataSource: () => [],
  bordered: false,
  rowClassName: undefined,
  size: 'large',
  striped: false,
  loading: false,
  spinProps: () => ({}),
  emptyProps: () => ({}),
  ellipsisProps: () => ({}),
  showSorterTooltip: true,
  sortDirections: () => ['ascend', 'descend'],
  sortTooltipProps: () => ({}),
  sticky: false,
  showPagination: true,
  pagination: () => ({}),
  rowKey: 'key',
  rowSelection: undefined,
  scroll: undefined,
  scrollbarProps: () => ({}),
  tableLayout: undefined, // 固定表头/列或使用了 column.ellipsis 时，默认值为 fixed
  showExpandColumn: false,
  expandColumnTitle: undefined,
  expandColumnWidth: 48,
  expandFixed: false,
  expandRowByClick: false
})
defineSlots<TableSlots>()
interface Coords {
  row: number // 行索引坐标
  col: number // 列索引坐标
}
const tableRef = ref<HTMLElement | null>(null) // table 组件模板引用
// 分页初值：优先取受控值，其次非受控默认值（与 Pagination 的 defaultPage / defaultPageSize 口径一致）
const tablePage = ref<number>(props.pagination.page ?? props.pagination.defaultPage ?? 1) // 分页器当前页数
const tablePageSize = ref<number>(props.pagination.pageSize ?? props.pagination.defaultPageSize ?? 10) // 分页器每页条数
const hoverRowIndex = ref<number | null>(null) // 鼠标悬浮行的索引
const mergeHoverCoords = ref<Coords[]>([]) // 鼠标悬浮时被合并单元格的坐标
const displayDataSource = ref<Record<string, any>[]>([]) // 当前展示的表格数据
// (v-model) 展开行 key 集合：传值即受控，未传时组件自持
// 写入一律整体替换（禁止 push / splice）：受控时读到的是父数组引用，原地修改会污染父级数据
const expandedRowKeysModel = useControlledModel<string[]>('expandedRowKeys', [])
const checkAll = ref(false) // 是否全选
const indeterminate = ref(false) // 全选样式控制
const tableOptionsChecked = ref<boolean[]>([]) // 表格选项数组
const selectedRowKeys = ref<string[]>([]) // 已选中行的 key 数组
const changeRowKeys = ref<string[]>([]) // 变化行的 key 数组
const selectedRows = ref<Record<string, any>[]>([]) // 已选中行的数组
const changeRows = ref<Record<string, any>[]>([]) // 变化行的数组
const scrollbarRef = ref<ScrollbarExpose | null>(null) // 滚动容器模板引用（能力由 Scrollbar 导出）
const scrollLeft = ref<number>(0) // 表格水平滚动时距容器左边位置
const scrollWidth = ref<number>(0) // 表格水平滚动元素宽度，包括溢出滚动，不包括边框
const scrollHeight = ref<number>(0) // 表格垂直滚动元素高度，包括溢出滚动，不包括边框
const clientWidth = ref<number>(0) // 表格水平滚动元素宽度，不包括溢出滚动，不包括边框
const clientHeight = ref<number>(0) // 表格垂直滚动元素高度，不包括溢出滚动，不包括边框
const scrollMax = ref<number>(0) // 表格水平滚动时，最大可滚动距离
let scrollRAF: number = 0 // 水平滚动 requestAnimationFrame ID
const colExpandRef = ref<HTMLTableColElement | null>(null) // 表格展开列 col 的引用
const colSelectionRef = ref<HTMLTableColElement | null>(null) // 表格可选择列 col 的引用
const colRef = ref<HTMLTableColElement[] | null>(null) // 表格除展开列/可选择列以外 col 的引用
const thColumnsLeaf = ref<Column[]>([]) // thColumns 的所有叶子节点,包括 colSpan: 0 的列
const disabledDefaultSort = ref<boolean>(false) // 是否禁用默认排序
const sortColumn = ref<Column | null>(null) // 排序列
const sortColumnDataIndex = ref<string | null>(null) // 排序列的数据索引
const sortColumnSorter = ref<((a: any, b: any) => number) | null>(null) // 排序列的升序排序函数
const sortSymbol = ref<'ascend' | 'descend' | null>(null) // 排序标识
const sortHoverDataIndex = ref<string | null>(null) // 鼠标悬浮排序列的数据索引
const clickSorter = ref(false) // 是否点击排序
const slotsExist = useSlotsExist(['header', 'footer'])
interface TableEmits {
  expand: [expanded: boolean, record: Record<string, any>] // 展开状态变化：是否展开 + 对应行数据
  expandedRowsChange: [expandedRowKeys: string[]] // 展开行 key 数组变化
  'update:expandedRowKeys': [expandedRowKeys: string[]] // v-model:expandedRowKeys
  sortChange: [column: Column, dataSource: Record<string, any>[]] // 排序变化：排序列 + 排序后当前页数据（点击排序必有排序列，取消排序只清排序状态）
  change: [page: number, pageSize: number] // 分页变化
}
const emits = defineEmits<TableEmits>()
// 获取表格内容行的 key 标识函数
const getRowKey = computed(() => {
  if (typeof props.rowKey === 'function') {
    return props.rowKey
  }
  return (record: Record<string, any>, index: number) => {
    const key = record && record[props.rowKey as string]
    return key === undefined ? index : key
  }
})
// 是否展示复选框
const showSelectionColumn = computed<boolean>(() => {
  return props.rowSelection !== undefined
})
// 是否自定义了复选框标题
const showSelectionColumnTitle = computed<string | VNode | undefined>(() => {
  return props.rowSelection?.columnTitle
})
// 是否展示全选复选框
const showSelectionAll = computed<boolean>(() => {
  return !props.rowSelection?.hideSelectAll && props.rowSelection?.type !== 'radio'
})
// 是否设置了水平滚动
const horizontalScroll = computed<boolean>(() => {
  return props.scroll?.x !== undefined
})
// 是否存在水平滚动
const xScrollable = computed<boolean>(() => {
  return horizontalScroll.value && scrollWidth.value > clientWidth.value
})
// 是否设置了垂直滚动
const verticalScroll = computed<boolean>(() => {
  return props.scroll?.y !== undefined
})
// 是否存在垂直滚动
const yScrollable = computed<boolean>(() => {
  return verticalScroll.value && scrollHeight.value > clientHeight.value
})
// 是否显示左阴影
const showShadowLeft = computed<boolean>(() => {
  return scrollLeft.value > 0
})
// 是否显示右阴影
const showShadowRight = computed<boolean>(() => {
  return scrollWidth.value - clientWidth.value > Math.round(scrollLeft.value)
})
// 是否存在左固定列
const hasFixLeft = computed<boolean>(() => {
  const fixedLeft = props.columns.some((column: Column) => column.fixed === 'left')
  return expandColumnFixed.value || selectionColumnFixed.value || fixedLeft
})
// 是否存在右固定列
const hasFixRight = computed<boolean>(() => {
  const fixedRight = props.columns.some((column: Column) => column.fixed === 'right')
  return fixedRight
})
// 是否存在表格标题
const showHeader = computed<boolean>(() => {
  return !!(slotsExist.header || props.header)
})
// 表格布局方式
const tableLayoutComputed = computed<'auto' | 'fixed'>(() => {
  if (props.tableLayout === undefined) {
    const ellipsis = props.columns.some((column: Column) => column.ellipsis)
    const columnFixed = props.columns.some((column: Column) => column.fixed)
    if (ellipsis || columnFixed || expandColumnFixed.value || selectionColumnFixed.value || verticalScroll.value) {
      return 'fixed'
    }
    return 'auto'
  }
  return props.tableLayout
})
// 表格 table 元素的样式
const tableStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    minWidth: '100%'
  }
  const scroll = props.scroll
  if (horizontalScroll.value) {
    if (typeof scroll?.x === 'boolean') {
      style.width = 'auto'
    } else {
      style.width = typeof scroll?.x === 'number' ? `${scroll.x}px` : scroll?.x
    }
  }
  style.tableLayout = tableLayoutComputed.value
  return style
})
// 无数据时的样式
const emptyFixStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    width: `${clientWidth.value}px`,
    position: 'sticky',
    left: '0px',
    overflow: 'hidden'
  }
  return style
})
// 展开列的宽度样式
const tableExpandCellStyle = computed<CSSProperties>(() => {
  return {
    width: typeof props.expandColumnWidth === 'number' ? `${props.expandColumnWidth}px` : props.expandColumnWidth
  }
})
// 复选框列的宽度样式
const tableSelectionCellStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    width: '32px'
  }
  if (props.rowSelection?.columnWidth !== undefined) {
    if (typeof props.rowSelection.columnWidth === 'number') {
      style.width = `${props.rowSelection.columnWidth}px`
    } else {
      style.width = props.rowSelection.columnWidth
    }
  }
  return style
})
// 过滤掉 colSpan 为 0 的列
const thColumns = computed<Column[]>(() => {
  return props.columns.filter((column: Column) => column.colSpan !== 0)
})
// 表头分组后的 th columns
const thColumnsGroup = computed<Column[][]>(() => {
  return getThColumnsGroup(props.columns)
})
// thColumns 的最大深度，用于表头跨行 rowspan，避免模板中重复递归调用
const thColumnsMaxDepth = computed<number>(() => {
  return getMaxDepth(thColumns.value)
})
// 表头第一列是否固定（空 columns 时返回 false，避免读取 undefined.fixed 崩溃）
const thFirstColumnFixed = computed<boolean>(() => {
  return thColumnsGroup.value[0]?.[0]?.fixed === 'left'
})
// 可选择列是否固定
const selectionColumnFixed = computed<boolean>(() => {
  if (props.rowSelection !== undefined) {
    if (props.rowSelection.fixed || thFirstColumnFixed.value) {
      return true
    }
  }
  return false
})
// 可选择列是否固定，且为最后一个
const selectionColumnFixedLast = computed<boolean>(() => {
  return selectionColumnFixed.value && !thFirstColumnFixed.value
})
// 展开列是否固定
const expandColumnFixed = computed<boolean>(() => {
  return (
    props.showExpandColumn &&
    (props.expandFixed || selectionColumnFixed.value || (!showSelectionColumn.value && thFirstColumnFixed.value))
  )
})
// 展开列是否固定，且为最后一个
const expandColumnFixedLast = computed<boolean>(() => {
  return (
    (expandColumnFixed.value && showSelectionColumn.value && !selectionColumnFixed.value) ||
    (expandColumnFixed.value && !showSelectionColumn.value && !thFirstColumnFixed.value)
  )
})
// 表格展开行固定时的样式
const tableExpandRowFixStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    width: `${clientWidth.value + (props.bordered ? 1 : 0)}px`,
    position: 'sticky',
    left: '0px',
    overflow: 'hidden'
  }
  return style
})
// 表头固定时的样式，用于模拟滚动效果
const tableHeadStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    position: 'relative',
    left: `${-scrollLeft.value}px`
  }
  return style
})
// 设置垂直滚动时的 tbody 样式
const tableBodyScrollStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  if (verticalScroll.value) {
    const scroll = props.scroll
    style.maxHeight = typeof scroll?.y === 'number' ? `${scroll.y}px` : scroll?.y
  }
  return style
})
// 是否存在表格尾部
const showFooter = computed<boolean>(() => {
  return !!(slotsExist.footer || props.footer)
})
// 表格数据总数
const totalDataSource = computed<number>(() => {
  let total = props.dataSource.length
  if (props.showPagination && 'total' in props.pagination) {
    total = props.pagination.total as number
  }
  return total
})
// 是否一次性加载全部数据并进行分页，即：展示分页，且数据总数等于数据源的长度
const loadAllData = computed<boolean>(() => {
  return props.showPagination && totalDataSource.value === props.dataSource.length
})
// 分页总页数：pageSize 兜底 1，避免除零；total 可由 pagination.total 指定（服务端分页场景）
const totalPage = computed<number>(() => {
  return Math.max(Math.ceil(totalDataSource.value / Math.max(tablePageSize.value, 1)), 1)
})
// 生效页码：total / dataSource 缩小后外部传入的 page 可能越界，切片与分页渲染统一按有效页码，避免出现空表却显示有效页码
const currentPage = computed<number>(() => {
  return Math.min(Math.max(tablePage.value, 1), totalPage.value)
})
// 整行占位单元格（空态 / 展开行）跨列的 colspan：展开列 + 选择列 + 叶子数据列
// 叶子数据列沿用 thColumnsLeaf（与 getTdColumnsGroup 渲染口径一致），仅补此前漏算的展开列/选择列
const tableFullRowColspan = computed<number>(() => {
  return thColumnsLeaf.value.length + (props.showExpandColumn ? 1 : 0) + (showSelectionColumn.value ? 1 : 0)
})
// 监听数据源/是否一次性加载全部数据并进行分页/全部数据/分页状态/排序状态变化，更新展示数据
watch(
  () => [
    props.dataSource,
    loadAllData.value,
    currentPage.value,
    tablePageSize.value,
    sortColumnDataIndex.value,
    sortColumnSorter.value,
    sortSymbol.value
  ],
  () => {
    if (loadAllData.value) {
      let allDataSource: Record<string, any>[]
      if (sortColumnDataIndex.value === null) {
        allDataSource = [...props.dataSource]
      } else {
        allDataSource = [...props.dataSource].sort(sortColumnSorter.value as (a: any, b: any) => number)
        if (sortSymbol.value === 'descend') {
          allDataSource.reverse()
        }
      }
      displayDataSource.value = allDataSource.slice(
        (currentPage.value - 1) * tablePageSize.value,
        currentPage.value * tablePageSize.value
      )
    } else {
      let currentDataSource: Record<string, any>[]
      if (sortColumnDataIndex.value === null) {
        currentDataSource = [...props.dataSource]
      } else {
        currentDataSource = [...props.dataSource].sort(sortColumnSorter.value as (a: any, b: any) => number)
        if (sortSymbol.value === 'descend') {
          currentDataSource.reverse()
        }
      }
      displayDataSource.value = currentDataSource
    }
  },
  {
    immediate: true,
    deep: true
  }
)
// 监听点击排序导致的表格展示数据的变化
watch(displayDataSource, (to) => {
  tableOptionsChecked.value = new Array(to.length).fill(false)
  const len = to.length
  for (let i = 0; i < len; i++) {
    const record = to[i]
    const recordKey = getRowKey.value(record, i)
    if (selectedRowKeys.value.includes(recordKey)) {
      if (
        props.rowSelection?.type === undefined ||
        props.rowSelection?.type === 'checkbox' ||
        (props.rowSelection?.type === 'radio' && !tableOptionsChecked.value.includes(true))
      ) {
        tableOptionsChecked.value[i] = true
        continue
      }
    }
    tableOptionsChecked.value[i] = false
  }
  if (clickSorter.value) {
    clickSorter.value = false
    // clickSorter 只在 onSorter() 内置为 true，那里已先写入排序列；取消排序只清排序状态不清排序列，故此处必有排序列
    const sortColumnClicked = sortColumn.value
    if (sortColumnClicked) {
      emits('sortChange', sortColumnClicked, to)
    }
  }
})
// 监听选中项的 key 数组和选择框类型变化
watch(
  () => [props.rowSelection?.selectedRowKeys, props.rowSelection?.type],
  () => {
    selectedRowKeys.value = []
    selectedRows.value = []
    displayDataSource.value.forEach((record: Record<string, any>, rowIndex) => {
      const recordKey = getRowKey.value(record, rowIndex)
      if (props.rowSelection?.type === 'radio') {
        // 单选
        if (props.rowSelection?.selectedRowKeys && props.rowSelection.selectedRowKeys[0] === recordKey) {
          tableOptionsChecked.value[rowIndex] = true
          selectedRowKeys.value.push(recordKey)
          selectedRows.value.push(record)
        } else {
          tableOptionsChecked.value[rowIndex] = false
        }
      } else {
        // 复选
        if (props.rowSelection?.selectedRowKeys && props.rowSelection.selectedRowKeys.includes(recordKey)) {
          tableOptionsChecked.value[rowIndex] = true
          selectedRowKeys.value.push(recordKey)
          selectedRows.value.push(record)
        } else {
          tableOptionsChecked.value[rowIndex] = false
        }
      }
    })
  },
  {
    immediate: true,
    deep: true
  }
)
// 监听表格选中的选项数组变化
watch(
  tableOptionsChecked,
  (to) => {
    if (props.rowSelection?.type === undefined || props.rowSelection?.type === 'checkbox') {
      const selectedOptions = to.filter((checked: boolean) => checked)
      let checkboxOptionsAmount = 0
      displayDataSource.value.forEach((record: Record<string, any>, rowIndex: number) => {
        const checkboxProps =
          props.rowSelection?.getSelectionProps && props.rowSelection.getSelectionProps(record, rowIndex)
        if (!(checkboxProps && 'disabled' in checkboxProps && checkboxProps.disabled)) {
          checkboxOptionsAmount++
        }
      })
      indeterminate.value = 0 < selectedOptions.length && selectedOptions.length < checkboxOptionsAmount
      checkAll.value = selectedOptions.length === checkboxOptionsAmount
    }
  },
  {
    immediate: true,
    deep: true
  }
)
// 初始化默认排序
watchEffect(() => {
  if (!disabledDefaultSort.value) {
    initDefaultSort()
  }
})
// 监听分页状态变化
watchEffect(() => {
  if (props.showPagination) {
    // 显式传 undefined 视为未传，避免把 undefined 写入页码后切片得到空数据
    if (props.pagination.page !== undefined) {
      tablePage.value = props.pagination.page
    }
    if (props.pagination.pageSize !== undefined) {
      tablePageSize.value = props.pagination.pageSize
    }
  }
})
onMounted(() => {
  getScrollState()
})
onUnmounted(() => {
  // 卸载时取消未执行的滚动帧回调，避免卸载后继续更新已销毁组件的状态
  if (scrollRAF) {
    cancelAnimationFrame(scrollRAF)
  }
})
// 监听表格尺寸变化，更新滚动状态
useResizeObserver(tableRef, () => {
  getScrollState()
})
/** 点击复选框全选 */
function onCheckAllChange(checked: boolean): void {
  changeRowKeys.value = []
  changeRows.value = []
  displayDataSource.value.forEach((record: Record<string, any>, rowIndex: number) => {
    const checkboxProps =
      props.rowSelection?.getSelectionProps && props.rowSelection.getSelectionProps(record, rowIndex)
    if (!(checkboxProps && 'disabled' in checkboxProps && checkboxProps.disabled)) {
      const recordKey = getRowKey.value(record, rowIndex)
      if (checked) {
        // 全选
        if (!tableOptionsChecked.value[rowIndex]) {
          tableOptionsChecked.value[rowIndex] = true
          selectedRowKeys.value.push(recordKey)
          selectedRows.value.push(record)
          changeRowKeys.value.push(recordKey)
          changeRows.value.push(record)
        }
      } else {
        // 取消全选
        selectedRowKeys.value = []
        selectedRows.value = []
        if (tableOptionsChecked.value[rowIndex]) {
          tableOptionsChecked.value[rowIndex] = false
          changeRowKeys.value.push(recordKey)
          changeRows.value.push(record)
        }
      }
    }
  })
  props.rowSelection?.onSelectAll &&
    props.rowSelection.onSelectAll(
      checked,
      selectedRows.value,
      changeRows.value,
      selectedRowKeys.value,
      changeRowKeys.value
    )
  props.rowSelection?.onChange && props.rowSelection.onChange(selectedRowKeys.value, selectedRows.value)
}
/** 点击某行复选框/单选框 */
function onTableSelectionChange(selected: boolean, rowIndex: number, key: string, record: Record<string, any>): void {
  if (selected) {
    // 选中复选框/单选框
    if (props.rowSelection?.type === 'radio') {
      tableOptionsChecked.value.forEach((checked: boolean, index) => {
        if (index !== rowIndex && checked) {
          tableOptionsChecked.value[index] = false
        }
      })
      selectedRowKeys.value = [key]
      selectedRows.value = [record]
    } else {
      selectedRowKeys.value.push(key)
      selectedRows.value.push(record)
    }
  } else {
    // 复选框取消选中
    // 先用旧的 selectedRowKeys 索引同步过滤 selectedRows，避免依赖 selectedRow.key 硬编码字段
    selectedRows.value = selectedRows.value.filter(
      (_selectedRow: Record<string, any>, index: number) => selectedRowKeys.value[index] !== key
    )
    selectedRowKeys.value = selectedRowKeys.value.filter((selectedRowKey: string) => selectedRowKey !== key)
  }
  props.rowSelection?.onSelect &&
    props.rowSelection.onSelect(record, selected, selectedRows.value, selectedRowKeys.value)
  props.rowSelection?.onChange && props.rowSelection.onChange(selectedRowKeys.value, selectedRows.value)
}
/** 初始化默认排序时的数据索引，标识和展示数据 */
function initDefaultSort(): void {
  const thLeaf = thColumnsLeaf.value.filter((column: Column) => column.colSpan !== 0)
  const len = thLeaf.length
  for (let i = 0; i < len; i++) {
    const column = thLeaf[i]
    if (column.defaultSortOrder !== undefined) {
      sortColumnDataIndex.value = column.dataIndex as string
      sortColumnSorter.value = column.sorter as (a: any, b: any) => number
      sortSymbol.value = column.defaultSortOrder
      return
    }
  }
}
/** 获取滚动状态信息 */
function getScrollState(): void {
  if (scrollbarRef.value) {
    const scrollData = scrollbarRef.value.getScrollData()
    if (horizontalScroll.value) {
      scrollWidth.value = scrollData.scrollWidth
      clientWidth.value = scrollData.clientWidth
      scrollMax.value = scrollWidth.value - clientWidth.value
    }
    if (verticalScroll.value) {
      scrollHeight.value = scrollData.scrollHeight
      clientHeight.value = scrollData.clientHeight
    }
  }
}
/** 检查 children 中是否有固定列 */
function checkChildrenFix(columns: Column[] | undefined, fixed: 'left' | 'right'): boolean {
  if (columns && columns.length) {
    const len = columns.length
    for (let i = 0; i < len; i++) {
      const column = columns[i]
      if (column.fixed && column.fixed === fixed) {
        return true
      } else {
        if (checkChildrenFix(column.children, fixed)) {
          return true
        }
      }
    }
  }
  return false
}
/** 获取 children 的叶子节点数量 */
function getChildrenLeafNumber(columns: Column[]): number {
  let result = 0
  columns.forEach((column: Column) => {
    if (column.children && column.children.length > 0) {
      result += getChildrenLeafNumber(column.children)
    } else {
      result += 1
    }
  })
  return result
}
/** 获取 columns 的最大深度 */
function getMaxDepth(columns: Column[], currentDepth = 1): number {
  let maxDepth = currentDepth
  columns.forEach((column: Column) => {
    if (column.children && column.children.length > 0) {
      const childDepth = getMaxDepth(column.children, currentDepth + 1)
      if (childDepth > maxDepth) {
        maxDepth = childDepth
      }
    }
  })
  return maxDepth
}
/**
 * 递归克隆列配置：colSpan/rowSpan/colStart/colEnd 等内部计算字段只落在副本上，
 * 不再就地写入用户传入的 columns 对象，避免多实例共享 / Object.freeze / 深监听等场景被污染
 */
function cloneColumns(columns: Column[]): Column[] {
  return columns.map((column: Column) => {
    const clonedColumn: Column = { ...column }
    if (column.children?.length) {
      clonedColumn.children = cloneColumns(column.children)
    }
    return clonedColumn
  })
}
/** 计算获取表头分组的 th columns */
function getThColumnsGroup(columns: Column[]): Column[][] {
  const clonedColumns = cloneColumns(columns) // 在克隆列树上计算，保留响应式字段依赖但不改写用户数据
  thColumnsLeaf.value = []
  const maxDepth = getMaxDepth(clonedColumns)
  const result: Array<Column[]> = []
  for (let i = 0; i < maxDepth; i++) {
    result.push([])
  }
  function processColumns(groupColumns: Column[], depth: number, colStart: number) {
    groupColumns.forEach((column: Column) => {
      if (column.children && column.children.length > 0) {
        column.colSpan = getChildrenLeafNumber(column.children)
        column.colStart = colStart
        column.colEnd = colStart + column.colSpan - 1
        colStart += column.colSpan
        processColumns(column.children, depth + 1, column.colStart)
      } else {
        column.rowSpan = maxDepth - depth
        column.colStart = colStart
        column.colEnd = colStart
        colStart += 1
        thColumnsLeaf.value.push(column) // 添加叶子节点
      }
      if (checkChildrenFix(column.children, 'left')) {
        column.fixed = 'left'
      }
      if (checkChildrenFix(column.children, 'right')) {
        column.fixed = 'right'
      }
      result[depth].push(column)
    })
  }
  processColumns(clonedColumns, 0, props.showExpandColumn ? 1 : 0)
  return result
}
/**
 * 获取表格对应于表头分组，处理后每行的 columns
 * 显式标注返回类型：避免模板中 slot props 类型被结构化展开（含 Column -> TooltipProps -> CSSProperties 全量属性）导致声明文件体积超限（TS7056）
 */
function getTdColumnsGroup(record: Record<string, any>, rowIndex: number): Column[] {
  return thColumnsLeaf.value.filter((column: Column) => {
    if (column.customCell) {
      const custom = column.customCell(record, rowIndex, column)
      if (custom) {
        if ('colSpan' in custom && custom.colSpan === 0) {
          return false
        }
        if ('rowSpan' in custom && custom.rowSpan === 0) {
          return false
        }
      }
    }
    return true
  })
}
/** 针对于 props 和 Column 都有的属性，获取计算后的值，优先级为 Column's > props's */
function getComputedValue(column: Column, key: keyof Props): object | ('ascend' | 'descend')[] {
  let computedValue = props[key as keyof Props]
  if (column?.[key as keyof Column] !== undefined) {
    computedValue = column[key as keyof Column]
  }
  return computedValue as object | ('ascend' | 'descend')[]
}
/** 获取 sorter 排序提示文本 */
function getSortTooltip(column: Column): string | undefined {
  const sortTooltipMap = {
    ascend: '点击升序',
    descend: '点击降序'
  }
  const sortDirections = getComputedValue(column, 'sortDirections') as ('ascend' | 'descend')[]
  if (!disabledDefaultSort.value && sortColumnDataIndex.value === column.dataIndex) {
    // 默认排序列
    if (sortDirections.length === 2) {
      if (column.defaultSortOrder === sortDirections[0]) {
        return sortTooltipMap[sortDirections[1]]
      } else {
        return '取消排序'
      }
    } else {
      // sortDirections.length === 1
      return '取消排序'
    }
  } else {
    if (sortColumnDataIndex.value === column.dataIndex) {
      if (sortSymbol.value === 'ascend') {
        if (sortDirections.length === 1) {
          // ['ascend']
          return '取消排序'
        } else {
          // sortDirections.length === 2
          if (sortDirections[0] === 'ascend') {
            // ['ascend', 'descend']
            return '点击降序'
          } else {
            return '取消排序'
          }
        }
      } else {
        // descend
        if (sortDirections.length === 1) {
          return '取消排序'
        } else {
          // sortDirections.length === 2
          if (sortDirections[0] === 'ascend') {
            // ['ascend', 'descend']
            return '取消排序'
          } else {
            // ['descend', 'ascend']
            return '点击升序'
          }
        }
      }
    } else {
      if (sortDirections.length > 0) {
        return sortTooltipMap[sortDirections[0]]
      } else {
        return undefined
      }
    }
  }
}
/** 点击 th 单元格操作排序，更新 sortColumnDataIndex sortColumnSorter sortSymbol */
function onSorter(column: Column): void {
  clickSorter.value = true
  sortColumn.value = column
  if (!disabledDefaultSort.value) {
    disabledDefaultSort.value = true
  }
  const sortDirections = getComputedValue(column, 'sortDirections') as ('ascend' | 'descend')[]
  if (sortColumnDataIndex.value === column.dataIndex) {
    if (sortSymbol.value === 'ascend') {
      if (sortDirections.length === 1) {
        // ['ascend']
        sortColumnDataIndex.value = null
        sortColumnSorter.value = null
        sortSymbol.value = null
      } else {
        // sortDirections.length === 2
        if (sortDirections[0] === 'ascend') {
          sortSymbol.value = 'descend'
        } else {
          // sortDirections[1] === 'ascend'
          sortColumnDataIndex.value = null
          sortColumnSorter.value = null
          sortSymbol.value = null
        }
      }
    } else {
      // descend
      if (sortDirections.length === 1) {
        // ['ascend', 'descend'] || ['descend']
        sortColumnDataIndex.value = null
        sortColumnSorter.value = null
        sortSymbol.value = null
      } else {
        // sortDirections.length === 2
        if (sortDirections[0] === 'ascend') {
          // ['ascend', 'descend']
          sortColumnDataIndex.value = null
          sortColumnSorter.value = null
          sortSymbol.value = null
        } else {
          // ['descend', 'ascend']
          sortSymbol.value = 'ascend'
        }
      }
    }
  } else {
    sortColumnDataIndex.value = column.dataIndex as string
    sortColumnSorter.value = column.sorter as (a: any, b: any) => number
    if (sortDirections.length > 0) {
      sortSymbol.value = sortDirections[0]
    }
  }
  initialScrollPosition()
}
/** 鼠标移入排序 */
function onEnterSorter(dataIndex: string): void {
  sortHoverDataIndex.value = dataIndex
}
/** 鼠标离开排序 */
function onLeaveSorter(): void {
  sortHoverDataIndex.value = null
}
/** 检查是否是左固定列的最后一列 */
function checkFixLeftLast(columns: Column[], column: Column, index: number): boolean {
  if (column.fixed === 'left' && index < columns.length - 1) {
    if (columns[index + 1].fixed !== 'left') {
      return true
    }
  }
  return false
}
/** 检查是否是右固定列的第一列 */
function checkFixRightFirst(columns: Column[], column: Column, index: number): boolean {
  if (column.fixed === 'right' && index > 0) {
    if (columns[index - 1].fixed !== 'right') {
      return true
    }
  }
  return false
}
/** 表格单元格样式 */
function tableCellWidthStyle(column: Column): CSSProperties {
  const style: CSSProperties = {}
  if (column.width !== undefined) {
    style.width = typeof column.width === 'number' ? `${column.width}px` : column.width
  }
  return style
}
/** 获取表格表头列的唯一标识 key */
function getColumnKey(column: Column, index: number): string | number {
  if ('dataIndex' in column && column.dataIndex) {
    return column.dataIndex
  }
  return column.key !== undefined ? column.key : index
}
/** 获取表格每行表头的唯一标识 key */
function getThColumnsGroupRowKey(columns: Column[]): string {
  return columns.map(getColumnKey).join('-')
}

/** 展开列固定时的样式 */
function tableExpandCellFixStyle(fixed: boolean): CSSProperties {
  const style: CSSProperties = {}
  if (fixed) {
    style.position = 'sticky'
    style.left = '0px'
  }
  return style
}
/** 可选择列固定时的样式 */
function tableSelectionCellFixStyle(fixed: boolean): CSSProperties {
  const style: CSSProperties = {}
  if (fixed) {
    style.position = 'sticky'
    const expandWidth = colExpandRef.value?.offsetWidth ?? 0
    style.left = props.showExpandColumn ? `${expandWidth}px` : '0px'
  }
  return style
}
/** 表格单元格固定时的样式 */
function tableCellFixStyle(column: Column): CSSProperties {
  const style: CSSProperties = {}
  const dataCols = colRef.value
  if (column.fixed && dataCols && dataCols.length) {
    style.position = 'sticky'
    if (column.fixed === 'left') {
      const colStart = column.colStart
      let offset = 0
      if (props.showExpandColumn) {
        offset += colExpandRef.value?.offsetWidth ?? 0
      }
      if (showSelectionColumn.value) {
        offset += colSelectionRef.value?.offsetWidth ?? 0
      }
      for (let i = 0; i < (props.showExpandColumn ? colStart - 1 : colStart); i++) {
        offset += dataCols[i].offsetWidth
      }
      style.left = `${offset}px`
      return style
    }
    if (column.fixed === 'right') {
      const colEnd = column.colEnd
      let offset = 0
      for (let i = dataCols.length - 1; i > (props.showExpandColumn ? colEnd - 1 : colEnd); i--) {
        offset += dataCols[i].offsetWidth
      }
      style.right = `${offset}px`
      return style
    }
  }
  return style
}
/** 获取被合并单元格的列索引 */
function getMergedCellsColIndex(record: Record<string, any>, rowIndex: number): number[] {
  const mergedCellsColIndex: number[] = []
  props.columns.forEach((column: Column, colIndex: number) => {
    if (column.customCell) {
      const custom = column.customCell(record, rowIndex, column)
      if (custom && 'rowSpan' in custom && custom.rowSpan === 0) {
        mergedCellsColIndex.push(colIndex)
      }
    }
  })
  return mergedCellsColIndex
}
/** 获取被合并单元格的行索引 */
function getMergeCellRowIndex(
  record: Record<string, any> | undefined,
  column: Column,
  rowIndex: number
): number | undefined {
  if (rowIndex >= 0 && record) {
    const custom = column.customCell?.(record, rowIndex, column)
    if (custom && 'rowSpan' in custom && (custom.rowSpan as number) > 0) {
      return rowIndex
    } else {
      return getMergeCellRowIndex(record, column, rowIndex - 1)
    }
  }
  return undefined
}
/** 获取每行的类名 */
function getRowClassName(record: Record<string, any>, rowIndex: number): string | undefined {
  if (typeof props.rowClassName == 'function') {
    return props.rowClassName(record, rowIndex)
  }
  return props.rowClassName
}
/** 鼠标悬浮某行 */
function onEnterRow(record: Record<string, any>, rowIndex: number): void {
  hoverRowIndex.value = rowIndex
  const mergedCellsColIndex = getMergedCellsColIndex(record, rowIndex)
  if (mergedCellsColIndex.length) {
    mergedCellsColIndex.forEach((colIndex: number) => {
      const column = props.columns[colIndex]
      // 首行上方无数据行时传入 undefined，此时不存在合并起点，跳过
      const mergeRow = getMergeCellRowIndex(displayDataSource.value[rowIndex - 1], column, rowIndex - 1)
      if (mergeRow !== undefined) {
        mergeHoverCoords.value.push({ row: mergeRow, col: colIndex })
      }
    })
  }
}
/** 鼠标离开某行 */
function onLeaveRow(): void {
  hoverRowIndex.value = null
  mergeHoverCoords.value = [] // 重置被合并单元格的坐标
}
/** 检查单元格是否处于鼠标悬浮所在的区域，包括行/列合并的单元格 */
function checkHoverCoord(row: number, col: number): boolean {
  return mergeHoverCoords.value.some((coord: Coords) => coord.row === row && coord.col === col)
}
/** 展开/收起展开行 */
function onExpandCell(record: Record<string, any>, rowIndex: number): void {
  const key = getRowKey.value(record, rowIndex)
  const expanded = expandedRowKeysModel.value.includes(key)
  // 整体替换而非 push：受控时读到的就是父数组，原地修改既不上报也污染父级数据。
  // 事件载荷一律用本地算出的新数组（受控时写完立刻回读拿到的仍是父侧旧值）
  const nextKeys = expanded
    ? expandedRowKeysModel.value.filter((rowKey: string) => rowKey !== key)
    : [...expandedRowKeysModel.value, key]
  expandedRowKeysModel.value = nextKeys
  emits('expand', !expanded, record)
  emits('expandedRowsChange', nextKeys)
}
/** 表格滚动事件 */
function onScroll(e: Event, direction: 'left' | 'right' | 'top' | 'bottom'): void {
  if (['left', 'right'].includes(direction)) {
    // 水平滚动，使用 rAF 对齐浏览器渲染帧，减少表头跟随滚动的错位感
    if (scrollRAF) {
      cancelAnimationFrame(scrollRAF)
    }
    const target = e.target as HTMLElement
    scrollRAF = requestAnimationFrame(() => {
      scrollLeft.value = target.scrollLeft
      scrollWidth.value = target.scrollWidth
      clientWidth.value = target.clientWidth
    })
  }
  if (['top', 'bottom'].includes(direction)) {
    // 垂直滚动
    scrollHeight.value = (e.target as HTMLElement).scrollHeight
    clientHeight.value = (e.target as HTMLElement).clientHeight
  }
}
/** 鼠标滚轮或触摸板滑动事件 */
function onWheel(e: WheelEvent): void {
  if (e.deltaX) {
    e.stopPropagation() // 阻止事件冒泡
    e.preventDefault() // 禁止浏览器捕获触摸板滑动事件
    const scrollX = e.deltaX * 1 // 滚轮的水平滚动量
    scrollLeft.value = Math.min(Math.max(scrollLeft.value + scrollX, 0), scrollMax.value)
    scrollbarRef.value?.scrollTo({
      left: scrollLeft.value,
      behavior: 'instant'
    })
  }
}
/** 分页、排序等状态变化后是否滚动到表格初始位置 */
function initialScrollPosition(): void {
  if (props.scroll?.initialScrollPositionOnChange) {
    scrollbarRef.value?.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    })
  }
}
/** 分页变化事件 */
function onPaginationChange(page: number, pageSize: number): void {
  tablePage.value = page
  tablePageSize.value = pageSize
  emits('change', page, pageSize)
  initialScrollPosition()
}
</script>
<template>
  <div ref="tableRef" class="va-table-wrap">
    <Spin size="small" :spinning="loading" v-bind="spinProps">
      <div
        class="va-table-container"
        :class="{
          'va-table-shadow-left': showShadowLeft,
          'va-table-shadow-right': showShadowRight,
          'va-table-has-fix-left': hasFixLeft,
          'va-table-has-fix-right': hasFixRight,
          'va-table-small': size === 'small',
          'va-table-middle': size === 'middle',
          'va-table-striped': striped,
          'va-table-bordered': bordered
        }"
      >
        <div v-if="showHeader" class="va-table-header">
          <slot name="header">{{ header }}</slot>
        </div>
        <!-- 没有设置垂直滚动 & 没有设置粘性定位的表头和水平滚动条 -->
        <div v-if="!verticalScroll && !sticky" class="va-table-content-container">
          <Scrollbar
            ref="scrollbarRef"
            :style="showHeader ? {} : { borderRadius: '8px 8px 0 0' }"
            :x-scrollable="xScrollable"
            :y-scrollable="yScrollable"
            @scroll="onScroll"
            v-bind="scrollbarProps"
          >
            <table :style="tableStyle">
              <colgroup>
                <col ref="colExpandRef" v-if="showExpandColumn" :style="tableExpandCellStyle" />
                <col ref="colSelectionRef" v-if="showSelectionColumn" :style="tableSelectionCellStyle" />
                <col
                  ref="colRef"
                  :style="tableCellWidthStyle(column)"
                  v-for="(column, index) in thColumnsLeaf"
                  :key="index"
                />
              </colgroup>
              <thead>
                <tr v-for="(columns, rowIndex) in thColumnsGroup" :key="getThColumnsGroupRowKey(columns)">
                  <template v-if="rowIndex === 0">
                    <th
                      v-if="showExpandColumn"
                      class="va-table-th"
                      :class="{
                        'va-table-cell-fix-left': expandColumnFixed,
                        'va-table-cell-fix-left-last': expandColumnFixedLast
                      }"
                      :style="tableExpandCellFixStyle(expandColumnFixed)"
                      :rowspan="thColumnsMaxDepth"
                      :colstart="0"
                      :colend="0"
                    >
                      <slot name="expandColumnTitle">{{ expandColumnTitle }}</slot>
                    </th>
                    <th
                      v-if="showSelectionColumn"
                      class="va-table-th va-table-th-selection"
                      :class="{
                        'va-table-cell-fix-left': selectionColumnFixed,
                        'va-table-cell-fix-left-last': selectionColumnFixedLast
                      }"
                      :style="tableSelectionCellFixStyle(selectionColumnFixed)"
                      :rowspan="thColumnsMaxDepth"
                      :colstart="0"
                      :colend="0"
                    >
                      <template v-if="showSelectionColumnTitle">
                        <component v-if="isVNode(rowSelection?.columnTitle)" :is="rowSelection?.columnTitle" />
                        <template v-else>{{ rowSelection?.columnTitle }}</template>
                      </template>
                      <div v-else-if="showSelectionAll" class="va-table-selection">
                        <Checkbox
                          :indeterminate="indeterminate"
                          v-model:checked="checkAll"
                          @change="onCheckAllChange"
                        />
                      </div>
                    </th>
                  </template>
                  <template v-for="(column, colIndex) in columns" :key="getColumnKey(column, colIndex)">
                    <th
                      v-if="column.colSpan !== 0"
                      class="va-table-th"
                      :class="[
                        column.className,
                        {
                          'va-table-cell-has-sorter': column.sorter,
                          'va-table-cell-sort': sortColumnDataIndex === column.dataIndex,
                          'va-table-cell-align-left': column.align === 'left',
                          'va-table-cell-align-center': column.align === 'center',
                          'va-table-cell-align-right': column.align === 'right',
                          'va-table-cell-fix-left': column.fixed === 'left',
                          'va-table-cell-fix-left-last': checkFixLeftLast(columns, column, colIndex),
                          'va-table-cell-fix-right': column.fixed === 'right',
                          'va-table-cell-fix-right-first': checkFixRightFirst(columns, column, colIndex)
                        }
                      ]"
                      :style="tableCellFixStyle(column)"
                      :rowspan="column.rowSpan"
                      :colspan="column.colSpan"
                      :colstart="column.colStart"
                      :colend="column.colEnd"
                      @mouseenter="column.sorter ? onEnterSorter(column.dataIndex as string) : () => false"
                      @mouseleave="column.sorter ? onLeaveSorter() : () => false"
                      @click="column.sorter ? onSorter(column) : () => false"
                    >
                      <Tooltip
                        v-if="column.sorter"
                        style="width: 100%"
                        open-control
                        :open="sortHoverDataIndex === column.dataIndex"
                        :content-style="{ width: '100%' }"
                        :tooltip="getComputedValue(column, 'showSorterTooltip') ? getSortTooltip(column) : undefined"
                        :tooltip-style="{ fontWeight: 'normal' }"
                        v-bind="getComputedValue(column, 'sortTooltipProps')"
                      >
                        <div class="va-table-cell-sorter">
                          <span class="va-table-cell-title">
                            <slot v-if="column.ellipsis" name="headerCell" :column="column" :title="column.title">
                              <Ellipsis v-bind="getComputedValue(column, 'ellipsisProps')">
                                {{ column.title }}
                              </Ellipsis>
                            </slot>
                            <slot v-else name="headerCell" :column="column" :title="column.title">
                              {{ column.title }}
                            </slot>
                          </span>
                          <span
                            class="va-table-cell-arrow"
                            :class="{
                              'va-table-ascend-arrow':
                                sortColumnDataIndex === column.dataIndex && sortSymbol === 'ascend',
                              'va-table-descend-arrow':
                                sortColumnDataIndex === column.dataIndex && sortSymbol === 'descend'
                            }"
                          >
                            <svg
                              width="1.25em"
                              height="1.25em"
                              fill="currentColor"
                              xmlns="http://www.w3.org/2000/svg"
                              xmlns:xlink="http://www.w3.org/1999/xlink"
                              viewBox="0 0 16 16"
                            >
                              <g fill="none">
                                <path
                                  d="M8 14a.75.75 0 0 1-.75-.75V4.463L4.309 7.75a.75.75 0 0 1-1.118-1L7.441 2A.75.75 0 0 1 8.56 2l4.25 4.75a.75.75 0 1 1-1.118 1L8.75 4.463v8.787A.75.75 0 0 1 8 14z"
                                  fill="currentColor"
                                ></path>
                              </g>
                            </svg>
                          </span>
                        </div>
                      </Tooltip>
                      <slot v-else-if="column.ellipsis" name="headerCell" :column="column" :title="column.title">
                        <Ellipsis v-bind="getComputedValue(column, 'ellipsisProps')">
                          {{ column.title }}
                        </Ellipsis>
                      </slot>
                      <slot v-else name="headerCell" :column="column" :title="column.title">
                        {{ column.title }}
                      </slot>
                    </th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!displayDataSource.length">
                  <td class="va-table-empty" :colspan="tableFullRowColspan">
                    <div v-if="xScrollable" class="va-table-empty-fixed" :style="emptyFixStyle">
                      <Empty class="va-table-empty-inner" image="outlined" v-bind="emptyProps" />
                    </div>
                    <Empty v-else class="va-table-empty-inner" image="outlined" v-bind="emptyProps" />
                  </td>
                </tr>
                <template v-if="displayDataSource.length">
                  <template v-for="(record, rowIndex) in displayDataSource" :key="getRowKey(record, rowIndex)">
                    <tr
                      :data-row-key="getRowKey(record, rowIndex)"
                      :class="getRowClassName(record, rowIndex)"
                      @mouseenter="onEnterRow(record, rowIndex)"
                      @mouseleave="onLeaveRow"
                      @click="expandRowByClick ? onExpandCell(record, rowIndex) : () => false"
                    >
                      <td
                        v-if="showExpandColumn"
                        class="va-table-td va-table-td-expand"
                        :class="{
                          'va-table-cell-fix-left': expandColumnFixed,
                          'va-table-cell-fix-left-last': expandColumnFixedLast,
                          'va-table-td-hover': hoverRowIndex === rowIndex
                        }"
                        :style="tableExpandCellFixStyle(expandColumnFixed)"
                        @click.stop="onExpandCell(record, rowIndex)"
                      >
                        <slot
                          name="expandCell"
                          :record="record"
                          :index="rowIndex"
                          :expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                        >
                          <button
                            type="button"
                            class="va-table-expand-btn"
                            :class="{
                              'va-table-expand-btn-collapsed': !expandedRowKeysModel.includes(
                                getRowKey(record, rowIndex)
                              )
                            }"
                            :aria-expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                            :aria-label="
                              expandedRowKeysModel.includes(getRowKey(record, rowIndex)) ? '收起行' : '展开行'
                            "
                          ></button>
                        </slot>
                      </td>
                      <td
                        v-if="showSelectionColumn"
                        class="va-table-td va-table-td-selection"
                        :class="{
                          'va-table-cell-fix-left': selectionColumnFixed,
                          'va-table-cell-fix-left-last': selectionColumnFixedLast,
                          'va-table-td-hover': hoverRowIndex === rowIndex
                        }"
                        :style="tableSelectionCellFixStyle(selectionColumnFixed)"
                      >
                        <div class="va-table-selection">
                          <Radio
                            v-if="rowSelection?.type === 'radio'"
                            v-model:checked="tableOptionsChecked[rowIndex]"
                            @change="onTableSelectionChange($event, rowIndex, getRowKey(record, rowIndex), record)"
                            v-bind="rowSelection?.getSelectionProps && rowSelection.getSelectionProps(record, rowIndex)"
                          />
                          <Checkbox
                            v-else
                            v-model:checked="tableOptionsChecked[rowIndex]"
                            @change="onTableSelectionChange($event, rowIndex, getRowKey(record, rowIndex), record)"
                            v-bind="rowSelection?.getSelectionProps && rowSelection.getSelectionProps(record, rowIndex)"
                          />
                        </div>
                      </td>
                      <td
                        class="va-table-td"
                        :class="[
                          column.className,
                          {
                            'va-table-cell-sort': sortColumnDataIndex === column.dataIndex,
                            'va-table-cell-align-left': column.align === 'left',
                            'va-table-cell-align-center': column.align === 'center',
                            'va-table-cell-align-right': column.align === 'right',
                            'va-table-cell-fix-left': column.fixed === 'left',
                            'va-table-cell-fix-left-last': checkFixLeftLast(
                              getTdColumnsGroup(record, rowIndex),
                              column,
                              colIndex
                            ),
                            'va-table-cell-fix-right': column.fixed === 'right',
                            'va-table-cell-fix-right-first': checkFixRightFirst(
                              getTdColumnsGroup(record, rowIndex),
                              column,
                              colIndex
                            ),
                            'va-table-td-hover': hoverRowIndex === rowIndex || checkHoverCoord(rowIndex, colIndex)
                          }
                        ]"
                        :style="tableCellFixStyle(column)"
                        v-for="(column, colIndex) in getTdColumnsGroup(record, rowIndex)"
                        :key="getColumnKey(column, colIndex)"
                        v-bind="column.customCell && column.customCell(record, rowIndex, column)"
                      >
                        <slot
                          v-if="column.ellipsis"
                          name="bodyCell"
                          :column="column"
                          :record="record"
                          :text="record[column.dataIndex as string]"
                          :index="rowIndex"
                        >
                          <Ellipsis v-bind="getComputedValue(column, 'ellipsisProps')">
                            {{ record[column.dataIndex as string] }}
                          </Ellipsis>
                        </slot>
                        <slot
                          v-else
                          name="bodyCell"
                          :column="column"
                          :record="record"
                          :text="record[column.dataIndex as string]"
                          :index="rowIndex"
                        >
                          {{ record[column.dataIndex as string] }}
                        </slot>
                      </td>
                    </tr>
                    <template v-if="showExpandColumn">
                      <tr v-show="expandedRowKeysModel.includes(getRowKey(record, rowIndex))">
                        <td class="va-table-td va-table-td-expand-row" :colspan="tableFullRowColspan">
                          <div
                            v-if="expandColumnFixed"
                            class="va-table-expand-row-fixed"
                            :style="tableExpandRowFixStyle"
                          >
                            <slot
                              name="expandedRowRender"
                              :record="record"
                              :index="rowIndex"
                              :expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                            ></slot>
                          </div>
                          <slot
                            v-else
                            name="expandedRowRender"
                            :record="record"
                            :index="rowIndex"
                            :expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                          ></slot>
                        </td>
                      </tr>
                    </template>
                  </template>
                </template>
              </tbody>
            </table>
          </Scrollbar>
        </div>
        <div v-else class="va-table-content-container">
          <div class="va-table-head" :class="{ 'va-table-head-sticky': sticky }">
            <table :style="[tableStyle, tableHeadStyle]" v-on="xScrollable ? { wheel: onWheel } : {}">
              <colgroup>
                <col ref="colExpandRef" v-if="showExpandColumn" :style="tableExpandCellStyle" />
                <col ref="colSelectionRef" v-if="showSelectionColumn" :style="tableSelectionCellStyle" />
                <col
                  ref="colRef"
                  :style="tableCellWidthStyle(column)"
                  v-for="(column, index) in thColumnsLeaf"
                  :key="index"
                />
              </colgroup>
              <thead>
                <tr v-for="(columns, rowIndex) in thColumnsGroup" :key="getThColumnsGroupRowKey(columns)">
                  <template v-if="rowIndex === 0">
                    <th
                      v-if="showExpandColumn"
                      class="va-table-th"
                      :class="{
                        'va-table-cell-fix-left': expandColumnFixed,
                        'va-table-cell-fix-left-last': expandColumnFixedLast
                      }"
                      :style="tableExpandCellFixStyle(expandColumnFixed)"
                      :rowspan="thColumnsMaxDepth"
                      :colstart="0"
                      :colend="0"
                    >
                      <slot name="expandColumnTitle">{{ expandColumnTitle }}</slot>
                    </th>
                    <th
                      v-if="showSelectionColumn"
                      class="va-table-th va-table-th-selection"
                      :class="{
                        'va-table-cell-fix-left': selectionColumnFixed,
                        'va-table-cell-fix-left-last': selectionColumnFixedLast
                      }"
                      :style="tableSelectionCellFixStyle(selectionColumnFixed)"
                      :rowspan="thColumnsMaxDepth"
                      :colstart="0"
                      :colend="0"
                    >
                      <template v-if="showSelectionColumnTitle">
                        <component v-if="isVNode(rowSelection?.columnTitle)" :is="rowSelection?.columnTitle" />
                        <template v-else>{{ rowSelection?.columnTitle }}</template>
                      </template>
                      <div v-else-if="showSelectionAll" class="va-table-selection">
                        <Checkbox
                          :indeterminate="indeterminate"
                          v-model:checked="checkAll"
                          @change="onCheckAllChange"
                        />
                      </div>
                    </th>
                  </template>
                  <template v-for="(column, colIndex) in columns" :key="getColumnKey(column, colIndex)">
                    <th
                      v-if="column.colSpan !== 0"
                      class="va-table-th"
                      :class="[
                        column.className,
                        {
                          'va-table-cell-has-sorter': column.sorter,
                          'va-table-cell-sort': sortColumnDataIndex === column.dataIndex,
                          'va-table-cell-align-left': column.align === 'left',
                          'va-table-cell-align-center': column.align === 'center',
                          'va-table-cell-align-right': column.align === 'right',
                          'va-table-cell-fix-left': column.fixed === 'left',
                          'va-table-cell-fix-left-last': checkFixLeftLast(columns, column, colIndex),
                          'va-table-cell-fix-right': column.fixed === 'right',
                          'va-table-cell-fix-right-first': checkFixRightFirst(columns, column, colIndex)
                        }
                      ]"
                      :style="tableCellFixStyle(column)"
                      :rowspan="column.rowSpan"
                      :colspan="column.colSpan"
                      :colstart="column.colStart"
                      :colend="column.colEnd"
                      @mouseenter="column.sorter ? onEnterSorter(column.dataIndex as string) : () => false"
                      @mouseleave="column.sorter ? onLeaveSorter() : () => false"
                      @click="column.sorter ? onSorter(column) : () => false"
                    >
                      <Tooltip
                        v-if="column.sorter"
                        style="width: 100%"
                        open-control
                        :open="sortHoverDataIndex === column.dataIndex"
                        :content-style="{ width: '100%' }"
                        :tooltip="getComputedValue(column, 'showSorterTooltip') ? getSortTooltip(column) : undefined"
                        :tooltip-style="{ fontWeight: 'normal' }"
                        v-bind="getComputedValue(column, 'sortTooltipProps')"
                      >
                        <div class="va-table-cell-sorter">
                          <span class="va-table-cell-title">
                            <slot v-if="column.ellipsis" name="headerCell" :column="column" :title="column.title">
                              <Ellipsis v-bind="getComputedValue(column, 'ellipsisProps')">
                                {{ column.title }}
                              </Ellipsis>
                            </slot>
                            <slot v-else name="headerCell" :column="column" :title="column.title">
                              {{ column.title }}
                            </slot>
                          </span>
                          <span
                            class="va-table-cell-arrow"
                            :class="{
                              'va-table-ascend-arrow':
                                sortColumnDataIndex === column.dataIndex && sortSymbol === 'ascend',
                              'va-table-descend-arrow':
                                sortColumnDataIndex === column.dataIndex && sortSymbol === 'descend'
                            }"
                          >
                            <svg
                              width="1.25em"
                              height="1.25em"
                              fill="currentColor"
                              xmlns="http://www.w3.org/2000/svg"
                              xmlns:xlink="http://www.w3.org/1999/xlink"
                              viewBox="0 0 16 16"
                            >
                              <g fill="none">
                                <path
                                  d="M8 14a.75.75 0 0 1-.75-.75V4.463L4.309 7.75a.75.75 0 0 1-1.118-1L7.441 2A.75.75 0 0 1 8.56 2l4.25 4.75a.75.75 0 1 1-1.118 1L8.75 4.463v8.787A.75.75 0 0 1 8 14z"
                                  fill="currentColor"
                                ></path>
                              </g>
                            </svg>
                          </span>
                        </div>
                      </Tooltip>
                      <slot v-else-if="column.ellipsis" name="headerCell" :column="column" :title="column.title">
                        <Ellipsis v-bind="getComputedValue(column, 'ellipsisProps')">
                          {{ column.title }}
                        </Ellipsis>
                      </slot>
                      <slot v-else name="headerCell" :column="column" :title="column.title">
                        {{ column.title }}
                      </slot>
                    </th>
                  </template>
                </tr>
              </thead>
            </table>
          </div>
          <Scrollbar
            ref="scrollbarRef"
            class="va-table-body"
            :class="{ 'va-table-x-scrollbar-sticky': sticky }"
            :x-scrollable="xScrollable"
            :y-scrollable="yScrollable"
            :style="tableBodyScrollStyle"
            @scroll="onScroll"
            v-bind="scrollbarProps"
          >
            <table :style="tableStyle">
              <colgroup>
                <col v-if="showExpandColumn" :style="tableExpandCellStyle" />
                <col v-if="showSelectionColumn" :style="tableSelectionCellStyle" />
                <col :style="tableCellWidthStyle(column)" v-for="(column, index) in thColumnsLeaf" :key="index" />
              </colgroup>
              <tbody>
                <tr v-if="!displayDataSource.length">
                  <td class="va-table-empty" :colspan="tableFullRowColspan">
                    <div v-if="xScrollable" class="va-table-empty-fixed" :style="emptyFixStyle">
                      <Empty class="va-table-empty-inner" image="outlined" v-bind="emptyProps" />
                    </div>
                    <Empty v-else class="va-table-empty-inner" image="outlined" v-bind="emptyProps" />
                  </td>
                </tr>
                <template v-if="displayDataSource.length">
                  <template v-for="(record, rowIndex) in displayDataSource" :key="getRowKey(record, rowIndex)">
                    <tr
                      :data-row-key="getRowKey(record, rowIndex)"
                      :class="getRowClassName(record, rowIndex)"
                      @mouseenter="onEnterRow(record, rowIndex)"
                      @mouseleave="onLeaveRow"
                      @click="expandRowByClick ? onExpandCell(record, rowIndex) : () => false"
                    >
                      <td
                        v-if="showExpandColumn"
                        class="va-table-td va-table-td-expand"
                        :class="{
                          'va-table-cell-fix-left': expandColumnFixed,
                          'va-table-cell-fix-left-last': expandColumnFixedLast,
                          'va-table-td-hover': hoverRowIndex === rowIndex
                        }"
                        :style="tableExpandCellFixStyle(expandColumnFixed)"
                        @click.stop="onExpandCell(record, rowIndex)"
                      >
                        <slot
                          name="expandCell"
                          :record="record"
                          :index="rowIndex"
                          :expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                        >
                          <button
                            type="button"
                            class="va-table-expand-btn"
                            :class="{
                              'va-table-expand-btn-collapsed': !expandedRowKeysModel.includes(
                                getRowKey(record, rowIndex)
                              )
                            }"
                            :aria-expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                            :aria-label="
                              expandedRowKeysModel.includes(getRowKey(record, rowIndex)) ? '收起行' : '展开行'
                            "
                          ></button>
                        </slot>
                      </td>
                      <td
                        v-if="showSelectionColumn"
                        class="va-table-td va-table-td-selection"
                        :class="{
                          'va-table-cell-fix-left': selectionColumnFixed,
                          'va-table-cell-fix-left-last': selectionColumnFixedLast,
                          'va-table-td-hover': hoverRowIndex === rowIndex
                        }"
                        :style="tableSelectionCellFixStyle(selectionColumnFixed)"
                      >
                        <div class="va-table-selection">
                          <Radio
                            v-if="rowSelection?.type === 'radio'"
                            v-model:checked="tableOptionsChecked[rowIndex]"
                            @change="onTableSelectionChange($event, rowIndex, getRowKey(record, rowIndex), record)"
                            v-bind="rowSelection?.getSelectionProps && rowSelection.getSelectionProps(record, rowIndex)"
                          />
                          <Checkbox
                            v-else
                            v-model:checked="tableOptionsChecked[rowIndex]"
                            @change="onTableSelectionChange($event, rowIndex, getRowKey(record, rowIndex), record)"
                            v-bind="rowSelection?.getSelectionProps && rowSelection.getSelectionProps(record, rowIndex)"
                          />
                        </div>
                      </td>
                      <td
                        class="va-table-td"
                        :class="[
                          column.className,
                          {
                            'va-table-cell-sort': sortColumnDataIndex === column.dataIndex,
                            'va-table-cell-align-left': column.align === 'left',
                            'va-table-cell-align-center': column.align === 'center',
                            'va-table-cell-align-right': column.align === 'right',
                            'va-table-cell-fix-left': column.fixed === 'left',
                            'va-table-cell-fix-left-last': checkFixLeftLast(
                              getTdColumnsGroup(record, rowIndex),
                              column,
                              colIndex
                            ),
                            'va-table-cell-fix-right': column.fixed === 'right',
                            'va-table-cell-fix-right-first': checkFixRightFirst(
                              getTdColumnsGroup(record, rowIndex),
                              column,
                              colIndex
                            ),
                            'va-table-td-hover': hoverRowIndex === rowIndex || checkHoverCoord(rowIndex, colIndex)
                          }
                        ]"
                        :style="tableCellFixStyle(column)"
                        v-for="(column, colIndex) in getTdColumnsGroup(record, rowIndex)"
                        :key="getColumnKey(column, colIndex)"
                        v-bind="column.customCell && column.customCell(record, rowIndex, column)"
                      >
                        <slot
                          v-if="column.ellipsis"
                          name="bodyCell"
                          :column="column"
                          :record="record"
                          :text="record[column.dataIndex as string]"
                          :index="rowIndex"
                        >
                          <Ellipsis v-bind="getComputedValue(column, 'ellipsisProps')">
                            {{ record[column.dataIndex as string] }}
                          </Ellipsis>
                        </slot>
                        <slot
                          v-else
                          name="bodyCell"
                          :column="column"
                          :record="record"
                          :text="record[column.dataIndex as string]"
                          :index="rowIndex"
                        >
                          {{ record[column.dataIndex as string] }}
                        </slot>
                      </td>
                    </tr>
                    <template v-if="showExpandColumn">
                      <tr v-show="expandedRowKeysModel.includes(getRowKey(record, rowIndex))">
                        <td class="va-table-td va-table-td-expand-row" :colspan="tableFullRowColspan">
                          <div
                            v-if="expandColumnFixed"
                            class="va-table-expand-row-fixed"
                            :style="tableExpandRowFixStyle"
                          >
                            <slot
                              name="expandedRowRender"
                              :record="record"
                              :index="rowIndex"
                              :expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                            ></slot>
                          </div>
                          <slot
                            v-else
                            name="expandedRowRender"
                            :record="record"
                            :index="rowIndex"
                            :expanded="expandedRowKeysModel.includes(getRowKey(record, rowIndex))"
                          ></slot>
                        </td>
                      </tr>
                    </template>
                  </template>
                </template>
              </tbody>
            </table>
          </Scrollbar>
        </div>
        <div v-if="showFooter" class="va-table-footer">
          <slot name="footer">{{ footer }}</slot>
        </div>
      </div>
      <Pagination
        v-if="showPagination"
        class="va-table-pagination"
        placement="right"
        :size="size"
        @change="onPaginationChange"
        v-bind="{
          ...pagination,
          page: currentPage,
          pageSize: tablePageSize,
          total: totalDataSource
        }"
      />
    </Spin>
  </div>
</template>
<style lang="less">
/* 不透明填充：把半透明叠加色（--va-fill-color-* / --va-border-split-color）合成到容器底色上，
   得到可直接使用的实色。背景直接写半透明 rgba 会让 sticky 固定列
   变成半透明，横向滚动时透出下层被遮挡单元格的文字（表现为整行/整列「变透明」+ 文字重叠）；
   叠加色改由 inset 阴影承载，既保持不透明结果，也能随 hover 过渡。 */
.solid-fill(@color) {
  background-color: var(--va-table-bg-color, var(--va-bg-container-color));
  box-shadow: inset 0 0 0 9999px @color;
}
/* 表头填充：底色与叠加色都走公开令牌，避免 Less mixin 参数里嵌 `var(a, var(b))` 的解析歧义 */
.solid-fill-header() {
  background-color: var(--va-table-bg-color, var(--va-bg-container-color));
  box-shadow: inset 0 0 0 9999px var(--va-table-header-bg-color, var(--va-fill-color-4));
}
.va-table-wrap {
  clear: both;
  max-width: 100%;
  .va-table-container {
    color: var(--va-text-color-1);
    font-size: 14px;
    line-height: 1.5714285714285714;
    background: var(--va-table-bg-color, var(--va-bg-container-color));
    border-radius: 8px 8px 0 0;
    .va-table-header {
      border-radius: 8px 8px 0 0;
      padding: 16px;
      transition: padding 0.3s;
    }
    .va-table-footer {
      border-radius: 0 0 8px 8px;
      padding: 16px;
      color: var(--va-text-color-1);
      background: var(--va-table-footer-bg-color, var(--va-fill-color-4));
      transition: padding 0.3s;
    }
    .va-table-content-container {
      position: relative;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
      &::before {
        left: 0;
      }
      &::after {
        right: 0;
      }
      &::before,
      &::after {
        position: absolute;
        top: 0;
        bottom: 0;
        z-index: 4;
        width: 30px;
        transition: box-shadow 0.3s;
        content: '';
        pointer-events: none;
      }
      .va-table-head {
        overflow: hidden;
        border-radius: 8px 8px 0 0;
      }
      .va-table-head-sticky {
        position: sticky;
        top: 0px;
        z-index: 3;
        background: var(--va-table-bg-color, var(--va-bg-container-color));
      }
      .va-table-x-scrollbar-sticky {
        overflow: visible;
        .va-scrollbar-rail-horizontal-bottom {
          position: sticky;
          z-index: 3;
        }
      }
      table {
        display: table;
        margin: 0;
        width: 100%;
        text-align: start;
        border-radius: 8px 8px 0 0;
        border-collapse: separate;
        border-spacing: 0;
        tr {
          background-color: transparent;
          &:first-child {
            th {
              &:first-child {
                border-top-left-radius: 8px;
              }
              &:last-child {
                border-top-right-radius: 8px;
              }
            }
          }
        }
        th,
        td {
          border: none;
          svg {
            fill: CurrentColor;
          }
        }
        .va-table-th {
          color: var(--va-text-color-1);
          font-weight: 600;
          text-align: start;
          .solid-fill-header();
          padding: 16px;
          border-bottom: 1px solid var(--va-table-border-color, var(--va-border-split-color));
          overflow-wrap: break-word;
          transition:
            background-color 0.2s ease,
            box-shadow 0.2s ease,
            padding 0.3s;
          &[colspan]:not([colspan='1']) {
            text-align: center;
          }
          &.va-table-cell-sort {
            background: var(--va-table-border-color, var(--va-border-split-color));
          }
        }
        .va-table-th-selection {
          padding-left: 8px;
          padding-right: 8px;
          text-align: center;
          .va-table-selection {
            height: 22px;
            vertical-align: top;
            display: inline-flex;
            align-items: center;
          }
        }
        .va-table-cell-has-sorter {
          outline: none;
          cursor: pointer;
          transition: all 0.3s;
          &:hover {
            background: var(--va-table-border-color, var(--va-border-split-color));
            .va-table-cell-sorter {
              .va-table-cell-arrow {
                &:not(.va-table-ascend-arrow, .va-table-descend-arrow) {
                  color: var(--va-text-color-2);
                }
              }
            }
          }
          .va-table-cell-sorter {
            display: flex;
            align-items: center;
            justify-content: space-between;
            .va-table-cell-title {
              position: relative;
              z-index: 1;
              flex: 1;
              max-width: calc(100% - 22px);
            }
            .va-table-cell-arrow {
              display: inline-flex;
              align-items: center;
              margin-left: 4px;
              color: var(--va-text-color-disabled);
              transition: all 0.3s;
              svg {
                fill: currentColor;
              }
            }
            .va-table-ascend-arrow {
              color: var(--va-cp-table-primary-color, var(--va-primary-color));
            }
            .va-table-descend-arrow {
              color: var(--va-cp-table-primary-color, var(--va-primary-color));
              transform: rotate(180deg);
            }
          }
        }
        .va-table-empty {
          padding: 16px;
          border-bottom: 1px solid var(--va-table-border-color, var(--va-border-split-color));
          .va-table-empty-fixed {
            padding: 16px;
            margin: -16px -17px;
            border-right: 1px solid var(--va-table-border-color, var(--va-border-split-color));
          }
          .va-table-empty-inner {
            margin: 32px 0;
          }
        }
        .va-table-td {
          padding: 16px;
          border-bottom: 1px solid var(--va-table-border-color, var(--va-border-split-color));
          transition:
            background-color 0.2s ease,
            box-shadow 0.2s ease,
            padding 0.3s;
          &.va-table-cell-sort {
            .solid-fill-header();
          }
          .va-table-expand-btn {
            position: relative;
            left: -3px;
            padding: 0;
            color: inherit;
            float: left;
            width: 26px;
            height: 26px;
            line-height: 26px;
            background: var(--va-table-bg-color, var(--va-bg-container-color));
            border: 1px solid var(--va-table-border-color, var(--va-border-split-color));
            border-radius: 8px;
            outline: none;
            cursor: pointer;
            transform: scale(0.7692307692307693);
            user-select: none;
            transition: all 0.3s;
            &:hover {
              color: var(--va-cp-table-primary-color-hover, var(--va-primary-color-hover));
              border-color: var(--va-cp-table-primary-color-hover, var(--va-primary-color-hover));
            }
            &:active {
              color: var(--va-cp-table-primary-color-active, var(--va-primary-color-active));
              border-color: var(--va-cp-table-primary-color-active, var(--va-primary-color-active));
            }
            &:focus-visible {
              outline: 2px solid var(--va-cp-table-primary-border-color, var(--va-primary-border-color));
              outline-offset: 1px;
            }
            &::before {
              position: absolute;
              top: 11px;
              left: 5px;
              right: 5px;
              height: 2px;
              border-radius: 2px;
              background: currentcolor;
              transition: transform 0.3s ease-out;
              content: '';
            }
            &::after {
              position: absolute;
              top: 5px;
              bottom: 5px;
              left: 11px;
              width: 2px;
              border-radius: 2px;
              transform: rotate(90deg);
              background: currentcolor;
              transition: transform 0.3s ease-out;
              content: '';
            }
          }
          .va-table-expand-btn-collapsed {
            &::before {
              transform: rotate(-180deg);
            }
            &::after {
              transform: rotate(0deg);
            }
          }
          .va-table-expand-row-fixed {
            position: relative;
            margin: -16px -16px;
            padding: 16px 16px;
          }
        }
        .va-table-cell-align-left {
          text-align: left;
        }
        .va-table-cell-align-center {
          text-align: center;
        }
        .va-table-cell-align-right {
          text-align: right;
        }
        .va-table-cell-fix-left {
          position: sticky !important;
          z-index: 2;
          background: var(--va-table-bg-color, var(--va-bg-container-color));
        }
        .va-table-th.va-table-cell-fix-left {
          .solid-fill-header();
        }
        .va-table-cell-fix-left-last {
          &::after {
            position: absolute;
            top: 0;
            bottom: -1px;
            right: 0;
            width: 30px;
            transform: translateX(100%);
            transition: box-shadow 0.3s;
            content: '';
            pointer-events: none;
          }
        }
        .va-table-cell-fix-right {
          position: sticky !important;
          z-index: 2;
          background: var(--va-table-bg-color, var(--va-bg-container-color));
        }
        .va-table-th.va-table-cell-fix-right {
          .solid-fill-header();
        }
        .va-table-cell-fix-right-first {
          &::before {
            position: absolute;
            top: 0;
            bottom: -1px;
            left: 0;
            width: 30px;
            transform: translateX(-100%);
            transition: box-shadow 0.3s;
            content: '';
            pointer-events: none;
          }
        }
        /* 行悬浮底色：fill-4 合成到容器色后的实色，
           必须不透明 —— sticky 固定列用半透明底会透出下层单元格 */
        .va-table-td-hover {
          .solid-fill-header();
        }
        .va-table-td-expand {
          padding-left: 14px;
          padding-right: 14px;
        }
        .va-table-td-expand-row {
          .solid-fill-header();
        }
        .va-table-td-selection {
          padding-left: 8px;
          padding-right: 8px;
          text-align: center;
          .va-table-selection {
            height: 22px;
            vertical-align: top;
            display: inline-flex;
            align-items: center;
          }
        }
      }
    }
    .va-table-header + .va-table-content-container {
      border-top-left-radius: 0;
      border-top-right-radius: 0;
      table {
        border-radius: 0;
        .va-table-th {
          &:first-child,
          &:last-child {
            border-radius: 0;
          }
        }
      }
    }
  }
  .va-table-shadow-left {
    &:not(.va-table-has-fix-left) {
      .va-table-content-container {
        &::before {
          box-shadow: inset 10px 0 8px -8px var(--va-table-border-color, var(--va-border-split-color));
        }
      }
    }
    .va-table-content-container {
      .va-table-cell-fix-left-last {
        &::after {
          box-shadow: inset 10px 0 8px -8px var(--va-table-border-color, var(--va-border-split-color));
        }
      }
    }
  }
  .va-table-shadow-right {
    &:not(.va-table-has-fix-right) {
      .va-table-content-container {
        &::after {
          box-shadow: inset -10px 0 8px -8px var(--va-table-border-color, var(--va-border-split-color));
        }
      }
    }
    .va-table-content-container {
      .va-table-cell-fix-right-first {
        &::before {
          box-shadow: inset -10px 0 8px -8px var(--va-table-border-color, var(--va-border-split-color));
        }
      }
    }
  }
  .va-table-small {
    font-size: 14px;
    .va-table-header,
    .va-table-footer {
      padding: 8px;
    }
    .va-table-content-container {
      table {
        .va-table-th,
        .va-table-td {
          padding: 8px;
        }
      }
    }
  }
  .va-table-middle {
    font-size: 14px;
    .va-table-header,
    .va-table-footer {
      padding: 12px 8px;
    }
    .va-table-content-container {
      table {
        .va-table-th,
        .va-table-td {
          padding: 12px 8px;
        }
      }
    }
  }
  .va-table-striped {
    tbody {
      tr:nth-child(even) {
        /* 悬浮行优先：斑马纹与 hover 同为 fill-color-4，靠 :not 让 hover 的实色底生效 */
        .va-table-td:not(.va-table-td-hover) {
          .solid-fill-header();
        }
      }
    }
  }
  .va-table-bordered {
    .va-table-header {
      border: 1px solid var(--va-table-border-color, var(--va-border-split-color));
      border-bottom: 0;
    }
    .va-table-footer {
      border: 1px solid var(--va-table-border-color, var(--va-border-split-color));
      border-top: 0;
    }
    .va-table-content-container {
      border: 1px solid var(--va-table-border-color, var(--va-border-split-color));
      border-bottom: 0;
      border-right: 0;
      table {
        th,
        td {
          border-right: 1px solid var(--va-table-border-color, var(--va-border-split-color));
        }
      }
      .va-table-td {
        .va-table-expand-row-fixed {
          margin: -16px -17px;
        }
      }
    }
  }
  .va-table-pagination {
    margin: 16px 0;
  }
}
</style>
