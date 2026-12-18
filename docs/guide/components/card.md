# 卡片 Card

<GlobalElement />

_通用卡片容器_

## 何时使用

- 最基础的卡片容器，可承载文字、列表、图片、段落，常用于后台概览页面

<script setup lang="ts">
import { ref } from 'vue'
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
const cardWidth = {
  small: 240,
  middle: 300,
  large: 360
}
const size = ref('middle')
const loading = ref(true)
</script>

## 基本使用

<va-card title="Default size card" :width="300">
  <template #extra>
    <a href="#">more</a>
  </template>
  <p>card content</p>
  <p>card content</p>
  <p>card content</p>
</va-card>

::: details Show Code

```vue
<template>
  <va-card title="Default size card" :width="300">
    <template #extra>
      <a href="#">more</a>
    </template>
    <p>card content</p>
    <p>card content</p>
    <p>card content</p>
  </va-card>
</template>
```

:::

## 在灰色背景上使用无边框的卡片

<div style="display: inline-block; background: var(--va-fill-color-2); padding: 30px; border-radius: 8px;">
  <va-card title="Card title" :bordered="false" :width="300">
    <p>Card content</p>
    <p>Card content</p>
    <p>Card content</p>
  </va-card>
</div>

::: details Show Code

```vue
<template>
  <div style="display: inline-block; background: var(--va-fill-color-2); padding: 30px; border-radius: 8px;">
    <va-card title="Card title" :bordered="false" :width="300">
      <p>Card content</p>
      <p>Card content</p>
      <p>Card content</p>
    </va-card>
  </div>
</template>
```

:::

## 简洁卡片

<va-card :width="300">
  <p>Card content</p>
  <p>Card content</p>
  <p>Card content</p>
</va-card>

::: details Show Code

```vue
<template>
  <va-card :width="300">
    <p>Card content</p>
    <p>Card content</p>
    <p>Card content</p>
  </va-card>
</template>
```

:::

## 三种尺寸

<va-space vertical>
  <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
  <va-card :size="size" :title="`${size.toUpperCase()} size card`" :width="cardWidth[size as keyof typeof cardWidth]">
    <template #extra>
      <a href="#">more</a>
    </template>
    <p>card content</p>
    <p>card content</p>
    <p>card content</p>
  </va-card>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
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
const cardWidth = {
  small: 240,
  middle: 300,
  large: 360
}
const size = ref('middle')
</script>
<template>
  <va-space vertical>
    <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
    <va-card :size="size" :title="`${size.toUpperCase()} size card`" :width="cardWidth[size as keyof typeof cardWidth]">
      <template #extra>
        <a href="#">more</a>
      </template>
      <p>card content</p>
      <p>card content</p>
      <p>card content</p>
    </va-card>
  </va-space>
</template>
```

:::

## 鼠标移过时可浮起

<va-card hoverable title="Card title" :width="300">
  <p>Card content</p>
  <p>Card content</p>
  <p>Card content</p>
</va-card>

::: details Show Code

```vue
<template>
  <va-card hoverable title="Card title" :width="300">
    <p>Card content</p>
    <p>Card content</p>
    <p>Card content</p>
  </va-card>
</template>
```

:::

## 预加载卡片

<va-space vertical>
  <va-space align="center">Loading State:<va-switch v-model:value="loading" /></va-space>
  <va-card :loading="loading" title="Card title" :width="300">
    <p>Card content</p>
    <p>Card content</p>
    <p>Card content</p>
  </va-card>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const loading = ref(true)
</script>
<template>
  <va-space vertical>
    <va-space align="center">Loading State:<va-switch v-model:value="loading" /></va-space>
    <va-card :loading="loading" title="Card title" :width="300">
      <p>Card content</p>
      <p>Card content</p>
      <p>Card content</p>
    </va-card>
  </va-space>
</template>
```

:::

## 自定义样式

<va-card
  title="Default size card"
  :width="300"
  :headStyle="{ fontSize: '18px', color: '#fff', backgroundColor: '#1677ff'}"
  :bodyStyle="{ fontSize: '16px', color: '#fff', backgroundColor: '#52c41a'}">
  <template #extra><a href="#">more</a></template>
  <p>card content</p>
  <p>card content</p>
  <p>card content</p>
</va-card>

::: details Show Code

```vue
<template>
  <va-card
    title="Default size card"
    :width="300"
    :headStyle="{ fontSize: '18px', color: '#fff', backgroundColor: '#1677ff'}"
    :bodyStyle="{ fontSize: '16px', color: '#fff', backgroundColor: '#52c41a'}">
    <template #extra><a href="#">more</a></template>
    <p>card content</p>
    <p>card content</p>
    <p>card content</p>
  </va-card>
</template>
```

:::

## 内部嵌套卡片

<va-card title="Card title" :width="360">
  <p style="font-size: 14px; color: var(--va-text-color-1); margin-bottom: 16px; font-weight: 500;">
    Group title
  </p>
  <va-card title="Inner card title">
    <template #extra>
      <a href="#">More</a>
    </template>
    Inner Card content
  </va-card>
  <va-card title="Inner card title" :style="{ marginTop: '16px' }">
    <template #extra>
      <a href="#">More</a>
    </template>
    Inner Card content
  </va-card>
</va-card>

::: details Show Code

```vue
<template>
  <va-card title="Card title" :width="360">
    <p style="font-size: 14px; color: var(--va-text-color-1); margin-bottom: 16px; font-weight: 500;">
      Group title
    </p>
    <va-card title="Inner card title">
      <template #extra>
        <a href="#">More</a>
      </template>
      Inner Card content
    </va-card>
    <va-card title="Inner card title" :style="{ marginTop: '16px' }">
      <template #extra>
        <a href="#">More</a>
      </template>
      Inner Card content
    </va-card>
  </va-card>
</template>
```

:::

## 栅格卡片

<div style="background-color: var(--va-fill-color-2); padding: 20px; border-radius: 8px;">
  <va-row :gutter="16">
    <va-col :span="8">
      <va-card title="Card title" :bordered="false">
        <p>card content</p>
      </va-card>
    </va-col>
    <va-col :span="8">
      <va-card title="Card title" :bordered="false">
        <p>card content</p>
      </va-card>
    </va-col>
    <va-col :span="8">
      <va-card title="Card title" :bordered="false">
        <p>card content</p>
      </va-card>
    </va-col>
  </va-row>
</div>

::: details Show Code

```vue
<template>
  <div style="background-color: var(--va-fill-color-2); padding: 20px; border-radius: 8px;">
    <va-row :gutter="16">
      <va-col :span="8">
        <va-card title="Card title" :bordered="false">
          <p>card content</p>
        </va-card>
      </va-col>
      <va-col :span="8">
        <va-card title="Card title" :bordered="false">
          <p>card content</p>
        </va-card>
      </va-col>
      <va-col :span="8">
        <va-card title="Card title" :bordered="false">
          <p>card content</p>
        </va-card>
      </va-col>
    </va-row>
  </div>
</template>
```

:::

## APIs

### Card Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 卡片宽度，单位 `px` | number &#124; string | 'auto' |
| bordered | 是否有边框 | boolean | true |
| size | 卡片的尺寸 | 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| hoverable | 鼠标移过时可浮起 | boolean | false |
| loading | 当卡片内容还在加载中时，可以用 `loading` 展示一个占位 | boolean | false |
| skeletonProps | 加载中时，骨架屏的属性配置，参考 [Skeleton Props](./skeleton.md#skeleton-props) | [SkeletonProps](./skeleton.md#skeleton-props) | {} |
| title | 卡片标题 | string | undefined |
| extra | 卡片右上角的操作区域 | string | undefined |
| headStyle | 自定义标题区域样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| bodyStyle | 自定义内容区域样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| title | 自定义卡片标题 | v-slot:title |
| extra | 自定义右上角的操作区域 | v-slot:extra |
| default | 自定义卡片内容 | v-slot:default |
