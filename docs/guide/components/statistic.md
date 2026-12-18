# 统计数值 Statistic

<GlobalElement />

_展示统计数值_

## 何时使用

- 当需要突出某个或某组数字时
- 当需要展示带描述的统计类数据时使用

<script setup lang="ts">
import { ref } from 'vue'
import { LikeOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons-vue'
import { NumberAnimation } from 'vue-amazing-ui'
const defaultNumsRef = ref<InstanceType<typeof NumberAnimation> | null>(null)
const tabularNumsRef = ref<InstanceType<typeof NumberAnimation> | null>(null)
function formatter(value: string): string {
  console.log('value', value)
  return '1年有 ' + value + ' 天'
}
function playNumsCompare() {
  defaultNumsRef.value?.play()
  tabularNumsRef.value?.play()
}
</script>

## 基本使用

<va-row>
  <va-col :span="12">
    <va-statistic title="Active Users" :value="112893" />
  </va-col>
  <va-col :span="12">
    <va-statistic title="Account Balance (CNY)" :precision="2" :value="112893" />
  </va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row>
    <va-col :span="12">
      <va-statistic title="Active Users" :value="112893" />
    </va-col>
    <va-col :span="12">
      <va-statistic title="Account Balance (CNY)" :precision="2" :value="112893" />
    </va-col>
  </va-row>
</template>
```

:::

## 添加前缀和后缀

<va-row :gutter="16">
  <va-col :span="12">
    <va-statistic title="Feedback" :value="1128">
      <template #suffix>
        <LikeOutlined />
      </template>
    </va-statistic>
  </va-col>
  <va-col :span="12">
    <va-statistic title="Unmerged" :value="90">
      <template #suffix>
        <span>%</span>
      </template>
    </va-statistic>
  </va-col>
</va-row>

::: details Show Code

```vue
<script setup lang="ts">
import { LikeOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-row :gutter="16">
    <va-col :span="12">
      <va-statistic title="Feedback" :value="1128">
        <template #suffix>
          <LikeOutlined />
        </template>
      </va-statistic>
    </va-col>
    <va-col :span="12">
      <va-statistic title="Unmerged" :value="90">
        <template #suffix>
          <span>%</span>
        </template>
      </va-statistic>
    </va-col>
  </va-row>
</template>
```

:::

## 在卡片中使用

<div style="width: 425px; background: var(--va-fill-color-2); padding: 30px; border-radius: 8px;">
  <va-row :gutter="16">
    <va-col :span="12">
      <va-card>
        <va-statistic
          title="Feedback"
          :value="11.28"
          :precision="2"
          suffix="%"
          :value-style="{ color: 'var(--va-success-color)' }"
          style="margin-right: 50px"
        >
          <template #prefix>
            <ArrowUpOutlined />
          </template>
        </va-statistic>
      </va-card>
    </va-col>
    <va-col :span="12">
      <va-card>
        <va-statistic title="Idle" :value="9.3" :precision="2" suffix="%" :value-style="{ color: 'var(--va-error-color)' }">
          <template #prefix>
            <ArrowDownOutlined />
          </template>
        </va-statistic>
      </va-card>
    </va-col>
  </va-row>
</div>

::: details Show Code

```vue
<script setup lang="ts">
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <div style="width: 425px; background: var(--va-fill-color-2); padding: 30px; border-radius: 8px;">
    <va-row :gutter="16">
      <va-col :span="12">
        <va-card>
          <va-statistic
            title="Feedback"
            :value="11.28"
            :precision="2"
            suffix="%"
            :value-style="{ color: 'var(--va-success-color)' }"
            style="margin-right: 50px"
          >
            <template #prefix>
              <ArrowUpOutlined />
            </template>
          </va-statistic>
        </va-card>
      </va-col>
      <va-col :span="12">
        <va-card>
          <va-statistic title="Idle" :value="9.3" :precision="2" suffix="%" :value-style="{ color: 'var(--va-error-color)' }">
            <template #prefix>
              <ArrowDownOutlined />
            </template>
          </va-statistic>
        </va-card>
      </va-col>
    </va-row>
  </div>
</template>
```

:::

## 自定义数值样式

<va-statistic
  title="Worth"
  :value="1600000"
  :value-style="{ color: 'var(--va-success-color)' }"
  prefix="$"
  suffix="/ 天" />

::: details Show Code

```vue
<template>
  <va-statistic
    title="Worth"
    :value="1600000"
    :value-style="{ color: 'var(--va-success-color)' }"
    prefix="$"
    suffix="/ 天" />
</template>
```

:::

## 设置数值精度

<va-statistic
  title="Precision"
  :value="100000000.1"
  :precision="2" />

::: details Show Code

```vue
<template>
  <va-statistic
    title="Precision"
    :value="100000000.1"
    :precision="2" />
</template>
```

:::

## 自定义千分位标识符

<va-statistic
  title="Precision"
  :value="100000000.1"
  separator=";"
  :precision="3" />

::: details Show Code

```vue
<template>
  <va-statistic
    title="Precision"
    :value="100000000.1"
    separator=";"
    :precision="3" />
</template>
```

:::

## 自定义数值展示

<va-statistic
  title="Formatter"
  :value="365"
  :value-style="{ color: '#1677ff' }"
  :formatter="formatter" />

::: details Show Code

```vue
<script setup lang="ts">
function formatter(value: string): string {
  console.log('value', value)
  return '1年有 ' + value + ' 天'
}
</script>
<template>
  <va-statistic
    title="Formatter"
    :value="365"
    :value-style="{ color: '#1677ff' }"
    :formatter="formatter" />
</template>
```

:::

## 等宽数字

_使用 `tabularNums` 使数值滚动时宽度保持稳定_

<br/>

<va-row>
  <va-col :span="12">
    <va-statistic title="默认">
      <va-number-animation ref="defaultNumsRef" :from="0" :to="100000000.12345" :precision="2" :autoplay="false" />
    </va-statistic>
  </va-col>
  <va-col :span="12">
    <va-statistic title="tabularNums" tabular-nums>
      <va-number-animation ref="tabularNumsRef" :from="0" :to="100000000.12345" :precision="2" :autoplay="false" />
    </va-statistic>
  </va-col>
</va-row>
<br/>
<va-button type="primary" @click="playNumsCompare">播放对比</va-button>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { NumberAnimation } from 'vue-amazing-ui'
const defaultNumsRef = ref<InstanceType<typeof NumberAnimation> | null>(null)
const tabularNumsRef = ref<InstanceType<typeof NumberAnimation> | null>(null)
function playNumsCompare() {
  defaultNumsRef.value?.play()
  tabularNumsRef.value?.play()
}
</script>
<template>
  <va-row>
    <va-col :span="12">
      <va-statistic title="默认">
        <va-number-animation ref="defaultNumsRef" :from="0" :to="100000000.12345" :precision="2" :autoplay="false" />
      </va-statistic>
    </va-col>
    <va-col :span="12">
      <va-statistic title="tabularNums" tabular-nums>
        <va-number-animation ref="tabularNumsRef" :from="0" :to="100000000.12345" :precision="2" :autoplay="false" />
      </va-statistic>
    </va-col>
  </va-row>
  <br/>
  <va-button type="primary" @click="playNumsCompare">播放对比</va-button>
</template>
```

:::

## APIs

### Statistic Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| title | 数值的标题 | string | undefined |
| value | 数值的内容 | string &#124; number | undefined |
| valueStyle | 设置数值的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| precision | 数值精度 | number | 0 |
| prefix | 设置数值的前缀 | string | undefined |
| suffix | 设置数值的后缀 | string | undefined |
| separator | 设置千分位标识符 | string | ',' |
| formatter | 自定义数值展示 | (value: string) => string | (value: string) => value |
| tabularNums | 是否使用等宽数字，避免数值变化时宽度抖动 | boolean | false |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| title | 自定义数值的标题 | v-slot:title |
| default | 自定义数值的内容 | v-slot:default |
| prefix | 自定义数值的前缀 | v-slot:prefix |
| suffix | 自定义数值的后缀 | v-slot:suffix |
