<script setup lang="ts">
import { ref, reactive, onBeforeMount, watch, watchEffect, h } from 'vue'
import { SmileOutlined, PlusOutlined, CheckOutlined, EditOutlined } from '@ant-design/icons-vue'
import type { TableProps, TableColumn, TableSelection } from 'vue-amazing-ui'
const loading = ref<boolean>(false)
const tableLoading = ref<boolean>(false)
const customStyleBordered = ref<boolean>(true)
const sizeBordered = ref<boolean>(true)
const alignBordered = ref<boolean>(true)
const stripedBordered = ref<boolean>(true)
const headerFooterbordered = ref<boolean>(true)
const groupBordered = ref<boolean>(true)
const sortBordered = ref<boolean>(true)
const selectionBordered = ref<boolean>(true)
const queryParams = reactive({
  pageSize: 10,
  page: 1
})
const sizeOptions = [
  {
    label: 'small',
    value: 'small'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'large',
    value: 'large'
  }
]
const size = ref<TableProps['size']>('middle')
const alignOptions = [
  {
    label: 'left',
    value: 'left'
  },
  {
    label: 'center',
    value: 'center'
  },
  {
    label: 'right',
    value: 'right'
  }
]
const align = ref<TableColumn['align']>('center')
const selectionTypeOptions = [
  {
    label: 'Checkbox',
    value: 'checkbox'
  },
  {
    label: 'Radio',
    value: 'radio'
  }
]
// columnTitle / columnWidth 收窄为 string / number，便于直接使用 v-model
const rowSelection = reactive<TableSelection & { columnTitle: string; columnWidth: number }>({
  columnTitle: '',
  columnWidth: 100,
  fixed: true,
  hideSelectAll: false,
  type: 'checkbox',
  selectedRowKeys: ['3'],
  onChange: (selectedRowKeys: string[], selectedRows: Record<string, any>[]) => {
    console.log('onChange')
    console.log('selectedRowKeys', selectedRowKeys)
    console.log('selectedRows', selectedRows)
    rowSelection.selectedRowKeys = selectedRowKeys
  },
  onSelect: (
    record: Record<string, any>,
    selected: boolean,
    selectedRows: Record<string, any>[],
    selectedRowKeys: string[]
  ) => {
    console.log('onSelect')
    console.log('record', record)
    console.log('selected', selected)
    console.log('selectedRows', selectedRows)
    console.log('selectedRowKeys', selectedRowKeys)
  },
  onSelectAll: (
    selected: boolean,
    selectedRows: Record<string, any>[],
    changeRows: Record<string, any>[],
    selectedRowKeys: string[],
    changeRowKeys: string[]
  ) => {
    console.log('onSelectAll')
    console.log('selected', selected)
    console.log('selectedRows', selectedRows)
    console.log('changeRows', changeRows)
    console.log('selectedRowKeys', selectedRowKeys)
    console.log('changeRowKeys', changeRowKeys)
  },
  getSelectionProps: (record: Record<string, any>) => ({
    disabled: record.key === '5',
    name: record.name
  })
})
const clear = () => {
  rowSelection.selectedRowKeys = []
}
watchEffect(() => {
  console.log('rowSelection.selectedRowKeys', rowSelection.selectedRowKeys)
})
const columns = reactive<TableColumn[]>([
  {
    title: 'Name',
    width: 100,
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: 'Age',
    width: 60,
    dataIndex: 'age'
  },
  {
    title: 'Job',
    width: 80,
    dataIndex: 'job',
    key: 'job'
  },
  {
    title: 'Sex',
    width: 60,
    dataIndex: 'sex',
    key: 'sex'
  },
  {
    title: 'Address',
    width: 120,
    dataIndex: 'address'
  },
  {
    title: 'Action',
    width: 150,
    key: 'action'
  }
])
const columnsCustomStyle = reactive<TableColumn[]>([
  { title: 'Name', dataIndex: 'name' },
  { title: 'Age', dataIndex: 'age', className: 'age' },
  { title: 'Job', dataIndex: 'job' },
  { title: 'Address', dataIndex: 'address' }
])
const columnsSize = reactive<TableColumn[]>([
  { title: 'Name', dataIndex: 'name' },
  { title: 'Age', dataIndex: 'age' },
  { title: 'Address', dataIndex: 'address' }
])
const columnsAlign = reactive<TableColumn[]>([
  { title: 'Name', align: 'center', dataIndex: 'name' },
  { title: 'Age', align: 'center', dataIndex: 'age' },
  { title: 'Address', align: 'center', dataIndex: 'address' }
])
watch(align, () => {
  columnsAlign.forEach((column: TableColumn) => (column.align = align.value))
})
const columnsStriped = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name'
  },
  {
    title: 'Age',
    dataIndex: 'age'
  },
  {
    title: 'Job',
    dataIndex: 'job'
  },
  {
    title: 'Address',
    dataIndex: 'address'
  }
])
const columnsEllipsis = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name'
  },
  {
    title: 'Age',
    dataIndex: 'age',
    width: 80
  },
  {
    title: 'Address',
    dataIndex: 'address',
    ellipsis: true
  },
  {
    title: 'Long Header Cell Long Header Cell',
    dataIndex: 'address',
    ellipsis: true
  },
  {
    title: 'Long Header Cell',
    dataIndex: 'address',
    ellipsis: true
  },
  {
    title: 'Long Header Cell',
    dataIndex: 'address',
    ellipsis: true
  }
])
const sharedOnCell = (record: Record<string, any>, index: number) => {
  if (index === 4) {
    return { colSpan: 0 }
  }
}
const columnsMerge = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name',
    customCell: (record: Record<string, any>, index: number) => {
      return {
        colSpan: index < 4 ? 1 : 5
      }
    }
  },
  {
    title: 'Age',
    dataIndex: 'age',
    customCell: sharedOnCell
  },
  {
    title: 'Home phone',
    colSpan: 2,
    dataIndex: 'tel',
    customCell: (record: Record<string, any>, index: number) => {
      if (index === 2) {
        return { rowSpan: 2 }
      }
      // These two are merged into above cell
      if (index === 3) {
        return { rowSpan: 0 }
      }
      if (index === 4) {
        return { colSpan: 0 }
      }
    }
  },
  {
    title: 'Phone',
    colSpan: 0,
    dataIndex: 'phone',
    customCell: (record: Record<string, any>, index: number) => {
      if (index === 1) {
        return { rowSpan: 3 }
      }
      if (index === 2) {
        return { rowSpan: 0 }
      }
      if (index === 3) {
        return { rowSpan: 0 }
      }
      if (index === 4) {
        return { colSpan: 0 }
      }
    }
  },
  {
    title: 'Address',
    dataIndex: 'address',
    customCell: sharedOnCell
  }
])
const columnsCellEditable = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name',
    width: '30%'
  },
  {
    title: 'Age',
    dataIndex: 'age'
  },
  {
    title: 'Address',
    dataIndex: 'address'
  },
  {
    title: 'Action',
    dataIndex: 'action'
  }
])
const columnsRowEditable = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name',
    width: '25%'
  },
  {
    title: 'Age',
    dataIndex: 'age',
    width: '15%'
  },
  {
    title: 'Address',
    dataIndex: 'address',
    width: '40%'
  },
  {
    title: 'Action',
    dataIndex: 'action'
  }
])
const columnsExpandable = reactive<TableColumn[]>([
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Age', dataIndex: 'age', key: 'age' },
  { title: 'Address', dataIndex: 'address', key: 'address' },
  { title: 'Action', key: 'action' }
])
const columnsFixColumn = reactive<TableColumn[]>([
  { title: 'Full Name', width: 100, dataIndex: 'name', key: 'name', fixed: 'left' },
  { title: 'Age', width: 100, dataIndex: 'age', key: 'age', fixed: 'left' },
  { title: 'Column 1', dataIndex: 'address', key: '1' },
  { title: 'Column 2', dataIndex: 'address', key: '2' },
  { title: 'Column 3', dataIndex: 'address', key: '3' },
  { title: 'Column 4', dataIndex: 'address', key: '4' },
  { title: 'Column 5', dataIndex: 'address', key: '5' },
  { title: 'Column 6', dataIndex: 'address', key: '6' },
  { title: 'Column 7', dataIndex: 'address', key: '7' },
  { title: 'Column 8', dataIndex: 'address', key: '8' },
  {
    title: 'Action',
    key: 'action',
    fixed: 'right',
    width: 100
  }
])
const columnsFixHeader = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name'
  },
  {
    title: 'Age',
    dataIndex: 'age'
  },
  {
    title: 'Address',
    dataIndex: 'address'
  }
])
const columnsFixHeaderAndColumn = reactive<TableColumn[]>([
  { title: 'Full Name', width: 100, dataIndex: 'name', key: 'name', fixed: 'left' },
  { title: 'Age', width: 100, dataIndex: 'age', key: 'age', fixed: 'left' },
  { title: 'Column 1', dataIndex: 'address', key: '1', width: 150 },
  { title: 'Column 2', dataIndex: 'address', key: '2', width: 150 },
  { title: 'Column 3', dataIndex: 'address', key: '3', width: 150 },
  { title: 'Column 4', dataIndex: 'address', key: '4', width: 150 },
  { title: 'Column 5', dataIndex: 'address', key: '5', width: 150 },
  { title: 'Column 6', dataIndex: 'address', key: '6', width: 150 },
  { title: 'Column 7', dataIndex: 'address', key: '7', width: 150 },
  { title: 'Column 8', dataIndex: 'address', key: '8' },
  {
    title: 'Action',
    key: 'action',
    fixed: 'right',
    width: 100
  }
])
const columnsFixHeaderAndScrollbar = reactive<TableColumn[]>([
  { title: 'Full Name', width: 100, dataIndex: 'name', key: 'name', fixed: 'left' },
  { title: 'Age', width: 100, dataIndex: 'age', key: 'age', fixed: 'left' },
  { title: 'Column 1', dataIndex: 'address', key: '1', width: 150 },
  { title: 'Column 2', dataIndex: 'address', key: '2', width: 150 },
  { title: 'Column 3', dataIndex: 'address', key: '3', width: 150 },
  { title: 'Column 4', dataIndex: 'address', key: '4', width: 150 },
  { title: 'Column 5', dataIndex: 'address', key: '5', width: 150 },
  { title: 'Column 6', dataIndex: 'address', key: '6', width: 150 },
  { title: 'Column 7', dataIndex: 'address', key: '7', width: 150 },
  { title: 'Column 8', dataIndex: 'address', key: '8' },
  {
    title: 'Action',
    key: 'action',
    fixed: 'right',
    width: 100
  }
])
const columnsHeaderGroup = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
    width: 100,
    fixed: 'left'
  },
  {
    title: 'Other',
    children: [
      {
        title: 'Age',
        dataIndex: 'age',
        key: 'age',
        width: 200,
        sorter: (a: Record<string, number>, b: Record<string, number>) => a.age - b.age
      },
      {
        title: 'Address',
        children: [
          {
            title: 'Street',
            dataIndex: 'street',
            key: 'street',
            width: 200
          },
          {
            title: 'Block',
            children: [
              {
                title: 'Building',
                dataIndex: 'building',
                key: 'building',
                width: 100
              },
              {
                title: 'Door No.',
                dataIndex: 'number',
                key: 'number',
                width: 100
              }
            ]
          }
        ]
      }
    ]
  },
  {
    title: 'Company',
    children: [
      {
        title: 'Company Address',
        dataIndex: 'companyAddress',
        key: 'companyAddress',
        width: 200
      },
      {
        title: 'Company Name',
        dataIndex: 'companyName',
        key: 'companyName',
        width: 200
      }
    ]
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
    width: 80,
    fixed: 'right'
  }
])
const columnsSort = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name',
    sorter: (a: Record<string, string>, b: Record<string, string>) => a.name.length - b.name.length,
    sortDirections: ['descend']
  },
  {
    title: 'Age',
    dataIndex: 'age',
    defaultSortOrder: 'descend',
    sorter: (a: Record<string, number>, b: Record<string, number>) => a.age - b.age
  },
  {
    title: 'Address',
    dataIndex: 'address',
    sorter: (a: Record<string, string>, b: Record<string, string>) => a.address.length - b.address.length,
    sortDirections: ['descend', 'ascend']
  }
])
const columnsSelection = reactive<TableColumn[]>([
  {
    title: 'Name',
    dataIndex: 'name'
  },
  {
    title: 'Age',
    dataIndex: 'age'
  },
  {
    title: 'Address',
    dataIndex: 'address'
  }
])
const dataSource = ref([
  {
    name: 'Stephen Curry',
    age: 30,
    job: 'Player',
    sex: 'boy',
    address: 'Chase Center, San Francisco, California'
  },
  {
    name: 'the Muse Catcher',
    age: 24,
    job: 'None',
    sex: 'boy',
    address: 'Beijing, China'
  },
  {
    name: 'Wonder Woman',
    age: 32,
    job: 'Hero',
    sex: 'girl',
    address: 'Tel Aviv, Israel'
  },
  {
    name: 'Superman',
    age: 32,
    job: 'Hero',
    sex: 'boy',
    address: 'United States'
  },
  {
    name: 'Leo',
    age: 36,
    job: 'Actor',
    sex: 'boy',
    address: 'Los Angeles'
  }
])
const dataSourceCustomStyle = ref([
  {
    key: '1',
    name: 'Stephen Curry',
    age: 30,
    job: 'Player',
    address: 'Chase Center, GSW'
  },
  {
    key: '2',
    name: 'the Muse Catcher',
    age: 24,
    job: 'None',
    address: 'Beijing, China'
  },
  {
    key: '3',
    name: 'Wonder Woman',
    age: 32,
    job: 'Hero',
    address: 'Tel Aviv, Israel'
  }
])
const rowClassName = (record: Record<string, any>, rowIndex: number) => {
  if (record.age > 30) {
    return 'older-row'
  } else if (rowIndex % 2 === 1) {
    return 'even-row'
  }
  return ''
}
const dataSourceSize = ref([
  {
    key: '1',
    name: 'Stephen Curry',
    age: 30,
    address: 'Chase Center, GSW'
  },
  {
    key: '2',
    name: 'the Muse Catcher',
    age: 24,
    address: 'Beijing, China'
  },
  {
    key: '3',
    name: 'Wonder Woman',
    age: 32,
    address: 'Tel Aviv, Israel'
  }
])
const dataSourceAlign = ref([
  {
    key: '1',
    name: 'Stephen Curry',
    age: 30,
    address: 'Chase Center, GSW'
  },
  {
    key: '2',
    name: 'the Muse Catcher',
    age: 24,
    address: 'Beijing, China'
  },
  {
    key: '3',
    name: 'Wonder Woman',
    age: 32,
    address: 'Tel Aviv, Israel'
  }
])
const dataSourcesStriped = ref([
  {
    name: 'Stephen Curry',
    age: 30,
    job: 'Player',
    address: 'Chase Center, San Francisco, California'
  },
  {
    name: 'the Muse Catcher',
    age: 24,
    job: 'None',
    address: 'Beijing, China'
  },
  {
    name: 'Wonder Woman',
    age: 32,
    job: 'Hero',
    address: 'Tel Aviv, Israel'
  },
  {
    name: 'Superman',
    age: 32,
    job: 'Hero',
    address: 'United States'
  },
  {
    name: 'Leo',
    age: 36,
    job: 'Actor',
    address: 'Los Angeles'
  }
])
const dataSourceMerge = ref([
  {
    name: 'Stephen Curry',
    age: 30,
    tel: '0666-12098909',
    phone: 18889898989,
    address: 'Chase Center, San Francisco, California'
  },
  {
    name: 'the Muse Catcher',
    age: 24,
    tel: '0666-22098333',
    phone: 18899998888,
    address: 'Beijing, China'
  },
  {
    name: 'Wonder Woman',
    age: 32,
    tel: '0888-32098909',
    phone: 18899998888,
    address: 'Tel Aviv, Israel'
  },
  {
    name: 'Superman',
    age: 32,
    tel: '0888-32098909',
    phone: 18899998888,
    address: 'United States'
  },
  {
    name: 'Leo',
    age: 36,
    tel: '0575-22098909',
    phone: 18900010002,
    address: 'Los Angeles'
  }
])
const dataSourceCellEditable = ref([
  {
    key: '0',
    name: 'Edward King 0',
    age: 32,
    address: 'London, Park Lane no. 0'
  },
  {
    key: '1',
    name: 'Edward King 1',
    age: 32,
    address: 'London, Park Lane no. 1'
  },
  {
    key: '2',
    name: 'Edward King 2',
    age: 32,
    address: 'London, Park Lane no. 2'
  }
])
const data: Record<string, any>[] = []
for (let i = 0; i < 100; i++) {
  data.push({
    key: i.toString(),
    name: `Edrward ${i}`,
    age: 32,
    address: `London, Park Lane no. ${i}`
  })
}
const dataSourceRowEditable = ref<Record<string, any>[]>(data.slice(0, 10))
const dataSourceExpandable = ref([
  {
    key: '1',
    name: 'Superman',
    age: 32,
    address: 'New York No.1 Lake Park',
    description: 'My name is Superman, I am 32 years old, living in New York No.1 Lake Park.'
  },
  {
    key: '2',
    name: 'Spiderman',
    age: 22,
    address: 'London No.2 Lake Park',
    description: 'My name is Spiderman, I am 42 years old, living in London No.2 Lake Park.'
  },
  {
    key: '3',
    name: 'Ironman',
    age: 36,
    address: 'Sidney No.3 Lake Park',
    description: 'My name is Ironman, I am 32 years old, living in Sidney No.3 Lake Park.'
  }
])
const dataSourceFixColumn = ref([
  {
    key: '1',
    name: 'Stephen Curry',
    age: 30,
    address: 'Chase Center, GSW'
  },
  {
    key: '2',
    name: 'the Muse Catcher',
    age: 24,
    address: 'Beijing, China'
  },
  {
    key: '3',
    name: 'Wonder Woman',
    age: 32,
    address: 'Tel Aviv, Israel'
  }
])
const dataSourceFixHeader = ref(data)
const dataSourceFixHeaderAndColumn = ref(data)
const dataSourceFixHeaderAndScrollbar = ref(data)
/** 获取 0~10 之间的随机整数 */
function getRandomIntInclusive(min: number, max: number) {
  min = Math.ceil(min)
  max = Math.floor(max)
  return Math.floor(Math.random() * (max - min + 1)) + min // 加 1 是因为包含 max
}
const dataSourceHeaderGroup = [...Array(100)].map((_, i) => ({
  key: i.toString(),
  name: 'John Brown',
  age: getRandomIntInclusive(0, 10),
  street: 'Lake Park',
  building: 'C' + i,
  number: 2035,
  companyAddress: 'Lake Street 42',
  companyName: 'SoftLake Co',
  gender: 'M'
}))
const dataSourceSort = ref([
  {
    key: '1',
    name: 'John Brown',
    age: 32,
    address: 'New York No.1 Lake Park'
  },
  {
    key: '2',
    name: 'Jim Green',
    age: 42,
    address: 'London No.1 Lake Park'
  },
  {
    key: '3',
    name: 'Joe Black',
    age: 32,
    address: 'Sidney No.12 Lake Park'
  },
  {
    key: '4',
    name: 'Jim Red',
    age: 32,
    address: 'London No.102 Lake Park'
  }
])
const dataSourceSelection = ref(data)
onBeforeMount(() => {
  getData()
})
function getData() {
  loading.value = true
  // 模拟异步请求获取数据
  setTimeout(() => {
    loading.value = false
  }, 1500)
}
function onChange(page: number, pageSize: number) {
  queryParams.page = page
  queryParams.pageSize = pageSize
  getData()
}
const cellEditableData = reactive<Record<string, any>>({})
const handleCellAdd = () => {
  const count = dataSourceCellEditable.value.length
  const newData = {
    key: `${count}`,
    name: `Edward King ${count}`,
    age: 32,
    address: `London, Park Lane no. ${count}`
  }
  dataSourceCellEditable.value.push(newData)
}
const handleCellEdit = (key: string) => {
  cellEditableData[key] = dataSourceCellEditable.value.filter((item) => key === item.key)[0]
}
const handleCellSave = (key: string) => {
  Object.assign(dataSourceCellEditable.value.filter((item) => key === item.key)[0], cellEditableData[key])
  delete cellEditableData[key]
}
const handleCellDelete = (key: string) => {
  dataSourceCellEditable.value = dataSourceCellEditable.value.filter((item) => item.key !== key)
}
const rowEditableData = reactive<Record<string, any>>({})
const handleRowEdit = (key: string) => {
  rowEditableData[key] = dataSourceRowEditable.value.filter((item) => key === item.key)[0]
}
const handleRowSave = (key: string) => {
  Object.assign(dataSourceRowEditable.value.filter((item) => key === item.key)[0], rowEditableData[key])
  delete rowEditableData[key]
}
const handleRowCancel = (key: string) => {
  delete rowEditableData[key]
}
const handleTableChange = (page: number, pageSize: number) => {
  tableLoading.value = true
  setTimeout(() => {
    dataSourceRowEditable.value = data.slice((page - 1) * pageSize, page * pageSize)
    tableLoading.value = false
  }, 500)
}
const expandedRowKeys = ref<TableProps['expandedRowKeys']>(['1'])
watchEffect(() => {
  console.log('expandedRowKeys', expandedRowKeys.value)
})
const handleExpand = (expanded: boolean, record: Record<string, any>) => {
  console.log('expanded', expanded)
  console.log('record', record)
}
const handleExpandedRowsChange = (expandedRows: string[]) => {
  console.log('expandedRowsChange', expandedRows)
}
function onSortChange(column: TableColumn, currentDataSource: Record<string, any>[]) {
  console.log('sort column', column)
  console.log('sort currentDataSource', currentDataSource)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-table
      :columns="columns"
      :data-source="dataSource"
      :pagination="{
        showTotal: true
      }"
      :loading="loading"
      @change="onChange"
    >
      <template #headerCell="{ column, title }">
        <template v-if="column.key === 'name'"> <SmileOutlined /> {{ title }} </template>
      </template>
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <a> hello {{ record.name }} </a>
        </template>
        <template v-else-if="column.key === 'sex'">
          <va-tag v-if="record.sex === 'boy'" color="volcano">{{ record.sex }}</va-tag>
          <va-tag v-else-if="record.sex === 'girl'" color="magenta">{{ record.sex }}</va-tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <span>
            <a>Invite {{ record.name }}</a>
            <va-divider vertical />
            <a>Delete</a>
          </span>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">加载中</h2>
    <va-flex vertical>
      <va-table :columns="columns" loading />
      <va-table :columns="columns" loading :spin-props="{ indicator: 'dynamic-circle' }" />
    </va-flex>
    <h2 class="mt30 mb10">暂无数据</h2>
    <va-flex vertical>
      <va-table :columns="columns" />
      <va-table :columns="columns" :empty-props="{ description: 'no data', image: 'filled' }" />
    </va-flex>
    <h2 class="mt30 mb10">带边框</h2>
    <va-table
      :columns="columns"
      :data-source="dataSource"
      :pagination="{
        showTotal: true
      }"
      bordered
    >
      <template #headerCell="{ column, title }">
        <template v-if="column.key === 'name'"> <SmileOutlined /> {{ title }} </template>
      </template>
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <a> hello {{ record.name }} </a>
        </template>
        <template v-else-if="column.key === 'sex'">
          <va-tag v-if="record.sex === 'boy'" color="volcano">{{ record.sex }}</va-tag>
          <va-tag v-else-if="record.sex === 'girl'" color="magenta">{{ record.sex }}</va-tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <span>
            <a>Invite {{ record.name }}</a>
            <va-divider vertical />
            <a>Delete</a>
          </span>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">自定义样式</h2>
    <p class="mb10">使用 <code>rowClassName</code> 和 <code>Column.className</code> 自定义表格样式</p>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="customStyleBordered" /> </va-space>
      <va-table
        :columns="columnsCustomStyle"
        :data-source="dataSourceCustomStyle"
        :row-class-name="rowClassName"
        :bordered="customStyleBordered"
      />
    </va-flex>
    <h2 class="mt30 mb10">三种尺寸</h2>
    <p class="mb10">另两种紧凑型的列表；小型列表适用于对话框内</p>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="sizeBordered" /> </va-space>
      <va-space align="center">
        size: <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
      </va-space>
      <va-table :columns="columnsSize" :data-source="dataSourceSize" :bordered="sizeBordered" :size="size" />
    </va-flex>
    <h2 class="mt30 mb10">列对齐方式</h2>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="alignBordered" /> </va-space>
      <va-space align="center">
        align: <va-radio-group :options="alignOptions" v-model:value="align" button button-style="solid" />
      </va-space>
      <va-table :columns="columnsAlign" :data-source="dataSourceAlign" :bordered="alignBordered" />
    </va-flex>
    <h2 class="mt30 mb10">斑马条纹</h2>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="stripedBordered" /> </va-space>
      <va-table :columns="columnsStriped" :data-source="dataSourcesStriped" striped :bordered="stripedBordered" />
    </va-flex>
    <h2 class="mt30 mb10">页头和页脚</h2>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="headerFooterbordered" /> </va-space>
      <va-table :columns="columns" :data-source="dataSource" :bordered="headerFooterbordered">
        <template #header> Header firstData name: {{ dataSource[0].name }} </template>
        <template #bodyCell="{ column, text }">
          <template v-if="column.key === 'name'">
            <a> hello {{ text }} </a>
          </template>
          <template v-else-if="column.key === 'sex'">
            <va-tag v-if="text === 'boy'" color="volcano">{{ text }}</va-tag>
            <va-tag v-else-if="text === 'girl'" color="magenta">{{ text }}</va-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <span>
              <a>Invite</a>
              <va-divider vertical />
              <a>Delete</a>
            </span>
          </template>
        </template>
        <template #footer> Footer lastData name: {{ dataSource[dataSource.length - 1].name }} </template>
      </va-table>
    </va-flex>
    <h2 class="mt30 mb10">单元格自动省略</h2>
    <p class="mb10">设置 <code>column.ellipsis</code> 可以让单元格内容根据宽度自动省略</p>
    <va-table :columns="columnsEllipsis" :data-source="dataSource">
      <template #bodyCell="{ column, text }">
        <template v-if="column.dataIndex === 'name'">
          <a>{{ text }}</a>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">合并单元格</h2>
    <p class="mb10">
      表头只支持列合并，使用 <code>column</code> 里的 <code>colSpan</code> 进行设置；表格支持行/列合并，使用
      <code>customCell</code> 将单元格属性 <code>colSpan</code> 或 <code>rowSpan</code> 设为
      <code>0</code> 时，设置的表格不会渲染
    </p>
    <va-table :columns="columnsMerge" :data-source="dataSourceMerge" bordered>
      <template #bodyCell="{ column, text }">
        <template v-if="column.dataIndex === 'name'">
          <a href="javascript:;">{{ text }}</a>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">可编辑单元格</h2>
    <va-flex vertical>
      <va-space><va-button type="primary" :icon="h(PlusOutlined)" @click="handleCellAdd">新增</va-button></va-space>
      <va-table :columns="columnsCellEditable" :data-source="dataSourceCellEditable" bordered>
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.dataIndex === 'name'">
            <div class="editable-cell">
              <va-flex v-if="cellEditableData[record.key]" justify="space-between" align="center">
                <va-input v-model:value="cellEditableData[record.key].name" @enter="handleCellSave(record.key)" />
                <CheckOutlined class="cell-icon-check" @click="handleCellSave(record.key)" />
              </va-flex>
              <va-flex v-else justify="space-between" align="center">
                {{ text || ' ' }}
                <EditOutlined class="cell-icon" @click="handleCellEdit(record.key)" />
              </va-flex>
            </div>
          </template>
          <template v-else-if="column.dataIndex === 'action'">
            <va-popconfirm
              v-if="dataSourceCellEditable.length"
              title="Sure to delete?"
              @ok="handleCellDelete(record.key)"
            >
              <a>delete</a>
            </va-popconfirm>
          </template>
        </template>
      </va-table>
    </va-flex>
    <h2 class="mt30 mb10">可编辑行</h2>
    <va-table
      :columns="columnsRowEditable"
      :data-source="dataSourceRowEditable"
      bordered
      :loading="tableLoading"
      :pagination="{
        total: 100
      }"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, text, record }">
        <template v-if="['name', 'address'].includes(column.dataIndex)">
          <va-input
            v-if="rowEditableData[record.key]"
            v-model:value="rowEditableData[record.key][column.dataIndex]"
            style="margin: -5px 0"
          />
          <template v-else>
            {{ text }}
          </template>
        </template>
        <template v-else-if="column.dataIndex === 'age'">
          <va-input-number
            v-if="rowEditableData[record.key]"
            width="100%"
            v-model:value="rowEditableData[record.key][column.dataIndex]"
            style="margin: -5px 0"
          />
          <template v-else>
            {{ text }}
          </template>
        </template>
        <template v-else-if="column.dataIndex === 'action'">
          <span v-if="rowEditableData[record.key]">
            <a @click="handleRowSave(record.key)">Save</a>
            <va-divider vertical />
            <va-popconfirm title="Sure to cancel?" @ok="handleRowCancel(record.key)">
              <a>Cancel</a>
            </va-popconfirm>
          </span>
          <span v-else>
            <a @click="handleRowEdit(record.key)">Edit</a>
          </span>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">可展开</h2>
    <p class="mb10">当表格内容较多不能一次性完全展示时</p>
    <va-table
      :columns="columnsExpandable"
      :data-source="dataSourceExpandable"
      :expand-column-width="100"
      showExpandColumn
      expandRowByClick
      expandFixed
      v-model:expandedRowKeys="expandedRowKeys"
      :scroll="{ x: 1600 }"
      @expand="handleExpand"
      @expandedRowsChange="handleExpandedRowsChange"
    >
      <template #expandedRowRender="{ record }">
        {{ record.description }}
      </template>
      <template #expandColumnTitle>
        <span style="color: #d4380d">More</span>
      </template>
      <template #bodyCell="{ column }">
        <template v-if="column.key === 'action'">
          <a>Delete</a>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">固定列</h2>
    <p class="mb10"
      >对于列数很多的数据，可以固定前后的列，横向滚动查看其它数据，需要和 <code>scroll.x</code> 配合使用</p
    >
    <p class="mb10"
      >建议指定 <code>scroll.x</code> 为大于表格宽度的固定值或百分比，且非固定列宽度之和不要超过
      <code>scroll.x</code></p
    >
    <va-table :columns="columnsFixColumn" :data-source="dataSourceFixColumn" :scroll="{ x: 1600 }">
      <template #bodyCell="{ column }">
        <template v-if="column.key === 'action'">
          <a>action</a>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">固定表头</h2>
    <p class="mb10">方便一页内展示大量数据</p>
    <va-table :columns="columnsFixHeader" :data-source="dataSourceFixHeader" :scroll="{ y: 240 }" />
    <h2 class="mt30 mb10">固定头和列</h2>
    <p class="mb10">适合同时展示有大量数据和数据列</p>
    <p class="mb10"
      >建议指定 <code>scroll.x</code> 为大于表格宽度的固定值或百分比，且非固定列宽度之和不要超过
      <code>scroll.x</code></p
    >
    <va-table
      :columns="columnsFixHeaderAndColumn"
      :data-source="dataSourceFixHeaderAndColumn"
      :scroll="{ x: 1500, y: 300 }"
    >
      <template #bodyCell="{ column }">
        <template v-if="column.key === 'action'">
          <a>action</a>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">随页面滚动的固定表头和滚动条</h2>
    <p class="mb10">对于长表格，可以设置跟随页面固定表头和滚动条，方便查看表头和使用滚动条</p>
    <va-table
      :columns="columnsFixHeaderAndScrollbar"
      :data-source="dataSourceFixHeaderAndScrollbar"
      sticky
      :scroll="{ x: 1500 }"
    >
      <template #bodyCell="{ column }">
        <template v-if="column.key === 'action'">
          <a>action</a>
        </template>
      </template>
    </va-table>
    <h2 class="mt30 mb10">表头分组</h2>
    <p class="mb10"><code>columns[n]</code> 可以内嵌 <code>children</code>，以渲染分组表头</p>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="groupBordered" /> </va-space>
      <va-table
        :columns="columnsHeaderGroup"
        :data-source="dataSourceHeaderGroup"
        :bordered="groupBordered"
        :scroll="{ x: 1500, y: 240 }"
      />
    </va-flex>
    <h2 class="mt30 mb10">表格排序</h2>
    <va-flex vertical>
      <va-space align="center"> bordered: <va-switch v-model:value="sortBordered" /> </va-space>
      <va-table
        :columns="columnsSort"
        :data-source="dataSourceSort"
        :bordered="sortBordered"
        @sortChange="onSortChange"
      />
    </va-flex>
    <h2 class="mt30 mb10">可选择</h2>
    <p class="mb10">可通过 <code>rowSelection</code> 属性来自定义选择功能</p>
    <va-flex vertical>
      <va-row :gutter="[24, 12]">
        <va-col :span="6">
          <va-space gap="small" vertical> bordered: <va-switch v-model:value="selectionBordered" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            columnTitle: <va-input v-model:value="rowSelection.columnTitle" placeholder="columnTitle" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            columnWidth: <va-slider v-model:value="rowSelection.columnWidth" :min="32" :max="120" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> fixed: <va-switch v-model:value="rowSelection.fixed" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            hideSelectAll: <va-switch v-model:value="rowSelection.hideSelectAll" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            type:
            <va-radio-group
              :options="selectionTypeOptions"
              v-model:value="rowSelection.type"
              button
              button-style="solid"
            />
          </va-space>
        </va-col>
      </va-row>
      <va-space>
        <va-button @click="clear">清空</va-button>
      </va-space>
      <va-table
        :columns="columnsSelection"
        :data-source="dataSourceSelection"
        :row-selection="rowSelection"
        :bordered="selectionBordered"
        :scroll="{ x: 1500 }"
      >
        <template #header> Selected {{ rowSelection.selectedRowKeys?.length }} items </template>
        <template #bodyCell="{ column, text }">
          <template v-if="column.dataIndex === 'name'">
            <a>{{ text }}</a>
          </template>
        </template>
      </va-table>
    </va-flex>
  </div>
</template>
<style lang="less" scoped>
:deep(.even-row td) {
  color: #1677ff !important;
}
:deep(.age) {
  color: #09c8ce !important;
}
:deep(.older-row .age) {
  color: #eb2f96 !important;
}
.editable-cell {
  .cell-icon {
    display: none;
  }
  .cell-icon,
  .cell-icon-check {
    &:hover {
      transition: color 0.3s;
      color: #1890ff;
    }
  }
  &:hover {
    .cell-icon {
      display: inline-block;
    }
  }
}
</style>
