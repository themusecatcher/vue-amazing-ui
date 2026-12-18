# 描述列表 Descriptions

<GlobalElement />

_成组展示多个只读字段_

## 何时使用

- 常见于详情页的信息展示

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
const size = ref('default')
const options = [
  {
    label: 'default',
    value: 'default'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'small',
    value: 'small'
  }
]
const labelAlign = ref<'left' | 'right' | 'center'>('left')
const labelAlignOptions = [
  {
    label: 'left',
    value: 'left'
  },
  {
    label: 'right',
    value: 'right'
  },
  {
    label: 'center',
    value: 'center'
  }
]
const layoutOptions = [
  {
    label: 'horizontal',
    value: 'horizontal'
  },
  {
    label: 'vertical',
    value: 'vertical'
  }
]
const show = ref(true)
const onClick = () => {
  show.value = false
}
// column 断点：与组件 Responsive 断点一一对应，rule 直观标注生效区间，min / max 用于判断当前视口命中项
type BreakpointKey = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl'
const breakpoints: { key: BreakpointKey; rule: string; min: number; max: number }[] = [
  { key: 'xs', rule: '<576px', min: 0, max: 575 },
  { key: 'sm', rule: '≥576px', min: 576, max: 767 },
  { key: 'md', rule: '≥768px', min: 768, max: 991 },
  { key: 'lg', rule: '≥992px', min: 992, max: 1199 },
  { key: 'xl', rule: '≥1200px', min: 1200, max: 1599 },
  { key: 'xxl', rule: '≥1600px', min: 1600, max: 1999 },
  { key: 'xxxl', rule: '≥2000px', min: 2000, max: Infinity }
]
const columnModeOptions = [
  { label: '统一列数', value: 'number' },
  { label: '响应式断点', value: 'responsive' }
]
const width = ref(typeof window === 'undefined' ? 0 : window.innerWidth)
const updateWidth = () => {
  width.value = window.innerWidth
}
// 未挂载前不渲染依赖视口的反馈，避免服务端与客户端首屏输出不一致
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
  updateWidth()
  window.addEventListener('resize', updateWidth)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateWidth)
})
// 当前视口命中的断点：判定口径与组件一致（从大到小取第一个命中项）
const currentBreakpoint = computed<BreakpointKey | undefined>(() => {
  if (!isMounted.value) {
    return undefined
  }
  return breakpoints.find((bp) => width.value >= bp.min && width.value <= bp.max)?.key
})
const state = reactive({
  title: 'User Info',
  extra: 'extra',
  bordered: false,
  layout: 'horizontal' as 'horizontal' | 'vertical',
  size: 'default',
  colon: true,
  columnMode: 'number' as 'number' | 'responsive',
  columnValue: 3,
  column: {
    xs: 1,
    sm: 2,
    md: 3,
    lg: 3,
    xl: 3,
    xxl: 3,
    xxxl: 3
  },
  labelAlign: 'left' as 'left' | 'right' | 'center',
  labelStyle: {
    fontSize: '14px',
    color: '#FF6900',
    fontWeight: 600
  },
  contentStyle: {
    fontSize: '14px',
    color: '#1677FF',
    fontWeight: 400
  }
})
// 配置器最终传给组件的 column：统一列数传数值，响应式断点传对象
const columnConfig = computed(() => (state.columnMode === 'number' ? state.columnValue : state.column))
// 实时反馈当前实际生效的列数，帮助理解断点规则
const activeColumnTip = computed(() => {
  if (state.columnMode === 'number') {
    return `所有视口统一为 ${state.columnValue} 列`
  }
  const key = currentBreakpoint.value
  if (!key) {
    return '正在检测当前视口…'
  }
  const rule = breakpoints.find((bp) => bp.key === key)?.rule
  return `当前视口 ${width.value}px，命中 ${key}（${rule}），实际 ${state.column[key]} 列`
})
</script>

## 基本

<ClientOnly>
  <va-descriptions title="User Info">
    <template #extra>
      <a href="#" @click="onClick">more</a>
    </template>
    <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
    <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
    <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
    <va-descriptions-item label="Remark">empty</va-descriptions-item>
    <va-descriptions-item label="Address"
      >No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China</va-descriptions-item
    >
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<script setup lang="ts">
const onClick = (): void => {
  console.log('more')
}
</script>
<template>
  <va-descriptions title="User Info">
    <template #extra>
      <a href="#" @click="onClick">more</a>
    </template>
    <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
    <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
    <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
    <va-descriptions-item label="Remark">empty</va-descriptions-item>
    <va-descriptions-item label="Address"
      >No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China</va-descriptions-item
    >
  </va-descriptions>
</template>
```

:::

## 带边框的

<ClientOnly>
  <va-descriptions title="User Info" bordered>
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing Mode">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Automatic Renewal">YES</va-descriptions-item>
    <va-descriptions-item label="Order time">2018-04-24 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Usage Time" :span="2">2030-10-10 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Status" :span="3">
      <va-badge status="processing" ripple text="Running" />
    </va-descriptions-item>
    <va-descriptions-item label="Negotiated Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official Receipts">$60.00</va-descriptions-item>
    <va-descriptions-item label="Config Info">
      Data disk type: MongoDB
      <br/>
      Database version: 3.4
      <br/>
      Package: dds.mongo.mid
      <br/>
      Storage space: 10 GB
      <br/>
      Replication factor: 3
      <br/>
      Region: East China 1
      <br/>
    </va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions title="User Info" bordered>
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing Mode">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Automatic Renewal">YES</va-descriptions-item>
    <va-descriptions-item label="Order time">2018-04-24 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Usage Time" :span="2">2030-10-10 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Status" :span="3">
      <va-badge status="processing" ripple text="Running" />
    </va-descriptions-item>
    <va-descriptions-item label="Negotiated Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official Receipts">$60.00</va-descriptions-item>
    <va-descriptions-item label="Config Info">
      Data disk type: MongoDB
      <br/>
      Database version: 3.4
      <br/>
      Package: dds.mongo.mid
      <br/>
      Storage space: 10 GB
      <br/>
      Replication factor: 3
      <br/>
      Region: East China 1
      <br/>
    </va-descriptions-item>
  </va-descriptions>
</template>
```

:::

## 自定义尺寸

<ClientOnly>
  <va-flex vertical>
    <va-radio-group :options="options" v-model:value="size" button button-style="solid" />
    <va-descriptions bordered title="Custom Size" :size="size">
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
      <va-descriptions-item label="Config Info">
        Data disk type: MongoDB
        <br/>
        Database version: 3.4
        <br/>
        Package: dds.mongo.mid
        <br/>
        Storage space: 10 GB
        <br/>
        Replication factor: 3
        <br/>
        Region: East China 1
        <br/>
      </va-descriptions-item>
    </va-descriptions>
    <va-descriptions title="Custom Size" :size="size">
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    </va-descriptions>
  </va-flex>
</ClientOnly>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const size = ref('default')
const options = [
  {
    label: 'default',
    value: 'default'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'small',
    value: 'small'
  }
]
</script>
<template>
  <va-flex vertical>
    <va-radio-group :options="options" v-model:value="size" button button-style="solid" />
    <va-descriptions bordered title="Custom Size" :size="size">
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
      <va-descriptions-item label="Config Info">
        Data disk type: MongoDB
        <br/>
        Database version: 3.4
        <br/>
        Package: dds.mongo.mid
        <br/>
        Storage space: 10 GB
        <br/>
        Replication factor: 3
        <br/>
        Region: East China 1
        <br/>
      </va-descriptions-item>
    </va-descriptions>
    <va-descriptions title="Custom Size" :size="size">
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    </va-descriptions>
  </va-flex>
</template>
```

:::

## 响应式

<ClientOnly>
  <va-descriptions title="Responsive Descriptions" bordered :column="{ xxl: 4, xl: 3, lg: 3, md: 3, sm: 2, xs: 1 }">
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
    <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    <va-descriptions-item label="Config Info">
      Data disk type: MongoDB
      <br/>
      Database version: 3.4
      <br/>
      Package: dds.mongo.mid
      <br/>
      Storage space: 10 GB
      <br/>
      Replication factor: 3
      <br/>
      Region: East China 1
    </va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions title="Responsive Descriptions" bordered :column="{ xxl: 4, xl: 3, lg: 3, md: 3, sm: 2, xs: 1 }">
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
    <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    <va-descriptions-item label="Config Info">
      Data disk type: MongoDB
      <br/>
      Database version: 3.4
      <br/>
      Package: dds.mongo.mid
      <br/>
      Storage space: 10 GB
      <br/>
      Replication factor: 3
      <br/>
      Region: East China 1
    </va-descriptions-item>
  </va-descriptions>
</template>
```

:::

## 垂直

<ClientOnly>
  <va-descriptions title="User Info" layout="vertical">
    <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
    <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
    <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
    <va-descriptions-item label="Address" :span="2">
      No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China
    </va-descriptions-item>
    <va-descriptions-item label="Remark">empty</va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions title="User Info" layout="vertical">
    <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
    <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
    <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
    <va-descriptions-item label="Address" :span="2">
      No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China
    </va-descriptions-item>
    <va-descriptions-item label="Remark">empty</va-descriptions-item>
  </va-descriptions>
</template>
```

:::

## 垂直带边框的

<ClientOnly>
  <va-descriptions title="User Info" layout="vertical" bordered>
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing Mode">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Automatic Renewal">YES</va-descriptions-item>
    <va-descriptions-item label="Order time">2018-04-24 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Usage Time" :span="2">2030-10-10 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Status" :span="3">
      <va-badge status="processing" ripple text="Running" />
    </va-descriptions-item>
    <va-descriptions-item label="Negotiated Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official Receipts">$60.00</va-descriptions-item>
    <va-descriptions-item label="Config Info">
      Data disk type: MongoDB
      <br/>
      Database version: 3.4
      <br/>
      Package: dds.mongo.mid
      <br/>
      Storage space: 10 GB
      <br/>
      Replication factor: 3
      <br/>
      Region: East China 1
      <br/>
    </va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions title="User Info" layout="vertical" bordered>
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing Mode">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Automatic Renewal">YES</va-descriptions-item>
    <va-descriptions-item label="Order time">2018-04-24 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Usage Time" :span="2">2030-10-10 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Status" :span="3">
      <va-badge status="processing" ripple text="Running" />
    </va-descriptions-item>
    <va-descriptions-item label="Negotiated Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official Receipts">$60.00</va-descriptions-item>
    <va-descriptions-item label="Config Info">
      Data disk type: MongoDB
      <br/>
      Database version: 3.4
      <br/>
      Package: dds.mongo.mid
      <br/>
      Storage space: 10 GB
      <br/>
      Replication factor: 3
      <br/>
      Region: East China 1
      <br/>
    </va-descriptions-item>
  </va-descriptions>
</template>
```

:::

## 无冒号

_使用 `colon` 属性关闭标签后的冒号_

<br/>

<ClientOnly>
  <va-descriptions title="User Info" :colon="false">
    <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
    <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
    <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions title="User Info" :colon="false">
    <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
    <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
    <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
  </va-descriptions>
</template>
```

:::

## 标签对齐

<ClientOnly>
  <va-flex vertical>
    <va-radio-group :options="labelAlignOptions" v-model:value="labelAlign" button button-style="solid" />
    <va-descriptions title="User Info" bordered :labelAlign="labelAlign">
      <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
      <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
      <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
    </va-descriptions>
  </va-flex>
</ClientOnly>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const labelAlign = ref('left')
const labelAlignOptions = [
  {
    label: 'left',
    value: 'left'
  },
  {
    label: 'right',
    value: 'right'
  },
  {
    label: 'center',
    value: 'center'
  }
]
const layoutOptions = [
  {
    label: 'horizontal',
    value: 'horizontal'
  },
  {
    label: 'vertical',
    value: 'vertical'
  }
]
</script>
<template>
  <va-flex vertical>
    <va-radio-group :options="labelAlignOptions" v-model:value="labelAlign" button button-style="solid" />
    <va-descriptions title="User Info" bordered :labelAlign="labelAlign">
      <va-descriptions-item label="UserName">Zhou Maomao</va-descriptions-item>
      <va-descriptions-item label="Telephone">1810000000</va-descriptions-item>
      <va-descriptions-item label="Live">Hangzhou, Zhejiang</va-descriptions-item>
    </va-descriptions>
  </va-flex>
</template>
```

:::

## 自定义类名

<ClientOnly>
  <va-descriptions
    bordered
    title="Custom Class"
    labelClass="descriptions-demo-label"
    contentClass="descriptions-demo-content"
  >
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions
    bordered
    title="Custom Class"
    labelClass="descriptions-demo-label"
    contentClass="descriptions-demo-content"
  >
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
  </va-descriptions>
</template>

<style lang="less">
/**
 * 自定义类名用例的演示样式。
 * 类名落在 Descriptions 内部元素上，而 `:deep()` 编译出的选择器与组件自身样式同优先级（均为 0,2,0），
 * 胜负取决于样式注入顺序（HMR 下不稳定，实测会被组件样式覆盖）。
 * 故改用非 scoped + 更高优先级选择器，保证演示效果稳定生效。
 */
.va-descriptions-wrap .va-descriptions-item-label.descriptions-demo-label {
  color: #1677ff;
  font-weight: 600;
}

.va-descriptions-wrap .va-descriptions-item-content.descriptions-demo-content {
  color: #52c41a;
}
</style>
```

:::

## 自定义头部

_使用 `header` 插槽自定义整个头部区域，替代 `title` 与 `extra`_

<br/>

<ClientOnly>
  <va-descriptions>
    <template #header>
      <va-flex align="center" justify="space-between" style="width: 100%">
        <span style="font-weight: 600; font-size: 16px">Custom Header</span>
        <va-button type="primary">Edit</va-button>
      </va-flex>
    </template>
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
  </va-descriptions>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-descriptions>
    <template #header>
      <va-flex align="center" justify="space-between" style="width: 100%">
        <span style="font-weight: 600; font-size: 16px">Custom Header</span>
        <va-button type="primary">Edit</va-button>
      </va-flex>
    </template>
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
  </va-descriptions>
</template>
```

:::

## 自定义内容 & 标签样式

<ClientOnly>
  <va-flex vertical>
    <va-descriptions
      bordered
      title="Custom Style"
      :labelStyle="{ fontWeight: 800, color: '#faad14' }"
      :contentStyle="{ fontWeight: 600, color: '#1677ff' }"
    >
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount" :labelStyle="{ color: '#52c41a' }" :contentStyle="{ color: '#ff4d4f' }"
        >$80.00</va-descriptions-item
      >
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
      <va-descriptions-item label="Config Info">
        Data disk type: MongoDB
        <br/>
        Database version: 3.4
        <br/>
        Package: dds.mongo.mid
        <br/>
        Storage space: 10 GB
        <br/>
        Replication factor: 3
        <br/>
        Region: East China 1
        <br/>
      </va-descriptions-item>
    </va-descriptions>
    <va-descriptions
      title="Custom Style"
      :labelStyle="{ fontWeight: 800, color: '#faad14' }"
      :contentStyle="{ fontWeight: 600, color: '#1677ff' }"
    >
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount" :labelStyle="{ color: '#52c41a' }" :contentStyle="{ color: '#ff4d4f' }"
        >$80.00</va-descriptions-item
      >
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    </va-descriptions>
  </va-flex>
</ClientOnly>

::: details Show Code

```vue
<template>
  <va-flex vertical>
    <va-descriptions
      bordered
      title="Custom Style"
      :labelStyle="{ fontWeight: 800, color: '#faad14' }"
      :contentStyle="{ fontWeight: 600, color: '#1677ff' }"
    >
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount" :labelStyle="{ color: '#52c41a' }" :contentStyle="{ color: '#ff4d4f' }"
        >$80.00</va-descriptions-item
      >
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
      <va-descriptions-item label="Config Info">
        Data disk type: MongoDB
        <br/>
        Database version: 3.4
        <br/>
        Package: dds.mongo.mid
        <br/>
        Storage space: 10 GB
        <br/>
        Replication factor: 3
        <br/>
        Region: East China 1
        <br/>
      </va-descriptions-item>
    </va-descriptions>
    <va-descriptions
      title="Custom Style"
      :labelStyle="{ fontWeight: 800, color: '#faad14' }"
      :contentStyle="{ fontWeight: 600, color: '#1677ff' }"
    >
      <template #extra>
        <va-button type="primary">Edit</va-button>
      </template>
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount" :labelStyle="{ color: '#52c41a' }" :contentStyle="{ color: '#ff4d4f' }"
        >$80.00</va-descriptions-item
      >
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    </va-descriptions>
  </va-flex>
</template>
```

:::

## 描述列表配置器

<va-flex vertical>
  <va-row :gutter="[24, 12]">
    <va-col :span="6">
      <va-flex gap="small" vertical>
        title:
        <va-input v-model:value="state.title" placeholder="title" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        extra:
        <va-input v-model:value="state.extra" placeholder="extra" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-space gap="small" vertical>
        bordered:
        <va-switch v-model:value="state.bordered" />
      </va-space>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        layout:
        <va-radio-group :options="layoutOptions" v-model:value="state.layout" button button-style="solid" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        size:
        <va-select :options="options" v-model:value="state.size" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-space gap="small" vertical>
        colon:
        <va-switch v-model:value="state.colon" />
      </va-space>
    </va-col>
    <va-col :span="24">
      <va-flex gap="small" vertical>
        <va-flex align="center" wrap="wrap">
          column:
          <va-segmented v-model:value="state.columnMode" :options="columnModeOptions" />
          <va-input-number
            v-if="state.columnMode === 'number'"
            v-model:value="state.columnValue"
            :min="1"
            :max="9"
          />
          <span class="descriptions-column-tip">{{ activeColumnTip }}</span>
        </va-flex>
        <va-flex v-if="state.columnMode === 'responsive'" align="flex-start" wrap="wrap">
          <va-flex
            v-for="bp in breakpoints"
            :key="bp.key"
            gap="small"
            vertical
            align="center"
            class="descriptions-column-breakpoint"
          >
            <va-tag size="small" :color="bp.key === currentBreakpoint ? 'processing' : undefined">
              {{ bp.key }}
            </va-tag>
            <span class="descriptions-column-rule">{{ bp.rule }}</span>
            <va-input-number v-model:value="state.column[bp.key]" :min="1" :max="9" />
          </va-flex>
        </va-flex>
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        labelAlign:
        <va-select :options="labelAlignOptions" v-model:value="state.labelAlign" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        labelStyle fontSize:
        <va-input v-model:value="state.labelStyle.fontSize" placeholder="labelStyle fontSize" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        labelStyle color:
        <va-color-picker v-model:value="state.labelStyle.color" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        labelStyle fontWeight:
        <va-input-number
          v-model:value="state.labelStyle.fontWeight"
          :step="100"
          :min="100"
          :max="1000"
          placeholder="labelStyle fontWeight"
        />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        contentStyle fontSize:
        <va-input v-model:value="state.contentStyle.fontSize" placeholder="contentStyle fontSize" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        contentStyle color:
        <va-color-picker v-model:value="state.contentStyle.color" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex gap="small" vertical>
        contentStyle fontWeight:
        <va-input-number
          v-model:value="state.contentStyle.fontWeight"
          :step="100"
          :min="100"
          :max="1000"
          placeholder="contentStyle fontWeight"
        />
      </va-flex>
    </va-col>
  </va-row>
  <va-descriptions
    :title="state.title"
    :extra="state.extra"
    :bordered="state.bordered"
    :layout="state.layout"
    :size="state.size"
    :colon="state.colon"
    :column="columnConfig"
    :label-align="state.labelAlign"
    :label-style="state.labelStyle"
    :content-style="state.contentStyle"
  >
    <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
    <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
    <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
    <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
    <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
    <va-descriptions-item label="Official">$60.00</va-descriptions-item>
    <va-descriptions-item label="Status" :span="1">
      <va-badge status="processing" ripple text="Running" />
    </va-descriptions-item>
    <va-descriptions-item label="Usage Time" :span="2">2030-04-24 18:00:00</va-descriptions-item>
    <va-descriptions-item label="Address" :span="3"
      >No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China</va-descriptions-item
    >
  </va-descriptions>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
const options = [
  {
    label: 'default',
    value: 'default'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'small',
    value: 'small'
  }
]
const labelAlignOptions = [
  {
    label: 'left',
    value: 'left'
  },
  {
    label: 'right',
    value: 'right'
  },
  {
    label: 'center',
    value: 'center'
  }
]
const layoutOptions = [
  {
    label: 'horizontal',
    value: 'horizontal'
  },
  {
    label: 'vertical',
    value: 'vertical'
  }
]
// column 断点：与组件 Responsive 断点一一对应，rule 直观标注生效区间，min / max 用于判断当前视口命中项
const breakpoints = [
  { key: 'xs', rule: '<576px', min: 0, max: 575 },
  { key: 'sm', rule: '≥576px', min: 576, max: 767 },
  { key: 'md', rule: '≥768px', min: 768, max: 991 },
  { key: 'lg', rule: '≥992px', min: 992, max: 1199 },
  { key: 'xl', rule: '≥1200px', min: 1200, max: 1599 },
  { key: 'xxl', rule: '≥1600px', min: 1600, max: 1999 },
  { key: 'xxxl', rule: '≥2000px', min: 2000, max: Infinity }
]
const columnModeOptions = [
  { label: '统一列数', value: 'number' },
  { label: '响应式断点', value: 'responsive' }
]
const width = ref(typeof window === 'undefined' ? 0 : window.innerWidth)
const updateWidth = () => {
  width.value = window.innerWidth
}
// 未挂载前不渲染依赖视口的反馈，避免服务端与客户端首屏输出不一致
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
  updateWidth()
  window.addEventListener('resize', updateWidth)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateWidth)
})
// 当前视口命中的断点：判定口径与组件一致（从大到小取第一个命中项）
const currentBreakpoint = computed(() => {
  if (!isMounted.value) {
    return undefined
  }
  return breakpoints.find((bp) => width.value >= bp.min && width.value <= bp.max)?.key
})
const state = reactive({
  title: 'User Info',
  extra: 'extra',
  bordered: false,
  layout: 'horizontal',
  size: 'default',
  colon: true,
  columnMode: 'number',
  columnValue: 3,
  column: {
    xs: 1,
    sm: 2,
    md: 3,
    lg: 3,
    xl: 3,
    xxl: 3,
    xxxl: 3
  },
  labelAlign: 'left',
  labelStyle: {
    fontSize: '14px',
    color: '#FF6900',
    fontWeight: 600
  },
  contentStyle: {
    fontSize: '14px',
    color: '#1677FF',
    fontWeight: 400
  }
})
// 配置器最终传给组件的 column：统一列数传数值，响应式断点传对象
const columnConfig = computed(() => (state.columnMode === 'number' ? state.columnValue : state.column))
// 实时反馈当前实际生效的列数，帮助理解断点规则
const activeColumnTip = computed(() => {
  if (state.columnMode === 'number') {
    return `所有视口统一为 ${state.columnValue} 列`
  }
  const key = currentBreakpoint.value
  if (!key) {
    return '正在检测当前视口…'
  }
  const rule = breakpoints.find((bp) => bp.key === key)?.rule
  return `当前视口 ${width.value}px，命中 ${key}（${rule}），实际 ${state.column[key]} 列`
})
</script>
<template>
  <va-flex vertical>
    <va-row :gutter="[24, 12]">
      <va-col :span="6">
        <va-flex gap="small" vertical>
          title:
          <va-input v-model:value="state.title" placeholder="title" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          extra:
          <va-input v-model:value="state.extra" placeholder="extra" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          bordered:
          <va-switch v-model:value="state.bordered" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          layout:
          <va-radio-group :options="layoutOptions" v-model:value="state.layout" button button-style="solid" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          size:
          <va-select :options="options" v-model:value="state.size" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          colon:
          <va-switch v-model:value="state.colon" />
        </va-space>
      </va-col>
      <va-col :span="24">
        <va-flex gap="small" vertical>
          <va-flex align="center" wrap="wrap">
            column:
            <va-segmented v-model:value="state.columnMode" :options="columnModeOptions" />
            <va-input-number
              v-if="state.columnMode === 'number'"
              v-model:value="state.columnValue"
              :min="1"
              :max="9"
            />
            <span class="descriptions-column-tip">{{ activeColumnTip }}</span>
          </va-flex>
          <va-flex v-if="state.columnMode === 'responsive'" align="flex-start" wrap="wrap">
            <va-flex
              v-for="bp in breakpoints"
              :key="bp.key"
              gap="small"
              vertical
              align="center"
              class="descriptions-column-breakpoint"
            >
              <va-tag size="small" :color="bp.key === currentBreakpoint ? 'processing' : undefined">
                {{ bp.key }}
              </va-tag>
              <span class="descriptions-column-rule">{{ bp.rule }}</span>
              <va-input-number v-model:value="state.column[bp.key]" :min="1" :max="9" />
            </va-flex>
          </va-flex>
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          labelAlign:
          <va-select :options="labelAlignOptions" v-model:value="state.labelAlign" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          labelStyle fontSize:
          <va-input v-model:value="state.labelStyle.fontSize" placeholder="labelStyle fontSize" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          labelStyle color:
          <va-color-picker v-model:value="state.labelStyle.color" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          labelStyle fontWeight:
          <va-input-number
            v-model:value="state.labelStyle.fontWeight"
            :step="100"
            :min="100"
            :max="1000"
            placeholder="labelStyle fontWeight"
          />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          contentStyle fontSize:
          <va-input v-model:value="state.contentStyle.fontSize" placeholder="contentStyle fontSize" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          contentStyle color:
          <va-color-picker v-model:value="state.contentStyle.color" />
        </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          contentStyle fontWeight:
          <va-input-number
            v-model:value="state.contentStyle.fontWeight"
            :step="100"
            :min="100"
            :max="1000"
            placeholder="contentStyle fontWeight"
          />
        </va-flex>
      </va-col>
    </va-row>
    <va-descriptions
      :title="state.title"
      :extra="state.extra"
      :bordered="state.bordered"
      :layout="state.layout"
      :size="state.size"
      :colon="state.colon"
      :column="columnConfig"
      :label-align="state.labelAlign"
      :label-style="state.labelStyle"
      :content-style="state.contentStyle"
    >
      <va-descriptions-item label="Product">Cloud Database</va-descriptions-item>
      <va-descriptions-item label="Billing">Prepaid</va-descriptions-item>
      <va-descriptions-item label="Time">18:00:00</va-descriptions-item>
      <va-descriptions-item label="Amount">$80.00</va-descriptions-item>
      <va-descriptions-item label="Discount">$20.00</va-descriptions-item>
      <va-descriptions-item label="Official">$60.00</va-descriptions-item>
      <va-descriptions-item label="Status" :span="1">
        <va-badge status="processing" ripple text="Running" />
      </va-descriptions-item>
      <va-descriptions-item label="Usage Time" :span="2">2030-04-24 18:00:00</va-descriptions-item>
      <va-descriptions-item label="Address" :span="3"
        >No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China</va-descriptions-item
      >
    </va-descriptions>
  </va-flex>
</template>
<style lang="less">
.descriptions-column-breakpoint {
  width: 90px;
}

.descriptions-column-rule,
.descriptions-column-tip {
  font-size: 12px;
  color: var(--va-text-color-3);
}
</style>
```

:::

<style lang="less">
/**
 * 自定义类名用例的预览样式。
 * 与演示页保持一致：类名落在 Descriptions 内部元素上，需非 scoped + 更高优先级选择器才能稳定覆盖组件样式。
 */
.va-descriptions-wrap .va-descriptions-item-label.descriptions-demo-label {
  color: #1677ff;
  font-weight: 600;
}

.va-descriptions-wrap .va-descriptions-item-content.descriptions-demo-content {
  color: #52c41a;
}

.descriptions-column-breakpoint {
  width: 90px;
}

.descriptions-column-rule,
.descriptions-column-tip {
  font-size: 12px;
  color: var(--va-text-color-3);
}
</style>

## APIs

### Descriptions Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| title | 描述列表的标题，显示在最顶部 | string &#124; VNode | undefined |
| extra | 描述列表的操作区域，显示在右上方 | string &#124; VNode | undefined |
| bordered | 是否展示边框 | boolean | false |
| layout | 描述列表布局方式 | 'horizontal' &#124; 'vertical' | 'horizontal' |
| size | 设置列表的大小 | 'default' &#124; 'middle' &#124; 'small' | 'default' |
| colon | 是否显示标签后的冒号（边框模式不显示冒号） | boolean | true |
| column | 一行的 `DescriptionsItem` 数量，可以写成数值或支持响应式的对象写法 `{ xs: 8, sm: 16, md: 24 }` | number &#124; [DescriptionsResponsive](#descriptionsresponsive-type) | {xs: 1, sm: 2, md\: 3, lg: 3, xl: 3, xxl: 3, xxxl: 3} |
| labelAlign | 标签对齐方式 | 'left' &#124; 'right' &#124; 'center' | 'left' |
| labelStyle | 自定义标签样式，优先级低于 `DescriptionsItem`  的 `labelStyle` | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | undefined |
| contentStyle | 自定义内容样式，优先级低于 `DescriptionsItem`  的 `contentStyle` | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | undefined |
| labelClass | 标签自定义类名，与 `DescriptionsItem` 的 `labelClass` 叠加 | string | undefined |
| contentClass | 内容自定义类名，与 `DescriptionsItem` 的 `contentClass` 叠加 | string | undefined |

### DescriptionsResponsive Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| xs? | `<576px` 响应式栅格 | number |
| sm? | `≥576px` 响应式栅格 | number |
| md? | `≥768px` 响应式栅格 | number |
| lg? | `≥992px` 响应式栅格 | number |
| xl? | `≥1200px` 响应式栅格 | number |
| xxl? | `≥1600px` 响应式栅格 | number |
| xxxl? | `≥2000px` 响应式栅格 | number |

### DescriptionsItem Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| label | 内容的描述标签 | string &#124; number &#124; VNode | undefined |
| span | 包含列的数量，未设置时按 `1` 处理；**最后一行的最后一项未设置 `span`（或显式 `span` 超出本行剩余列数）时收缩为剩余列数，即补满该行**，显式 `span` 未超出本行剩余列数时按显式值渲染 | number | 1 |
| labelStyle | 自定义标签样式，优先级高于 `Descriptions` 的 `labelStyle` | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | undefined |
| contentStyle | 自定义内容样式，优先级高于 `Descriptions` 的 `contentStyle` | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | undefined |
| labelClass | 标签自定义类名，与 `Descriptions` 的 `labelClass` 叠加 | string | undefined |
| contentClass | 内容自定义类名，与 `Descriptions` 的 `contentClass` 叠加 | string | undefined |

> 同一行 `span` 之和超过 `column` 时，超出本行剩余列数的项会收缩为剩余列数（开发环境会给出提示）。

## Slots

### Descriptions Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义描述列表内容 | v-slot:default |
| header | 自定义整个头部区域，存在时替代 `title` 与 `extra` | v-slot:header |
| title | 自定义描述列表的标题 | v-slot:title |
| extra | 自定义描述列表的操作区域 | v-slot:extra |

### DescriptionsItem Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| label | 自定义描述标签 | v-slot:label |
| default | 自定义内容 | v-slot:default |
