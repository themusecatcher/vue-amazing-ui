# 间距 Space

<GlobalElement />

_设置组件之间的间距_

## 何时使用

避免组件紧贴在一起，拉开统一的空间

- 适合行内元素的水平间距
- 可以设置各种水平对齐方式

<script setup lang="ts">
import { ref } from 'vue'
const gapOptions = ref([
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
  },
  {
    label: 'customize',
    value: 'customize'
  }
])
const gapSize = ref('middle')
const customGapSize = ref(16)
</script>

## 基本使用

_基础用法，默认为水平排列_

<br/>

<va-space align="center">
  Space
  <va-button type="primary">Button</va-button>
  <va-popconfirm title="Are you sure delete this task?" ok-text="Yes" cancel-text="No">
    <va-button>Confirm</va-button>
  </va-popconfirm>
</va-space>

::: details Show Code

```vue
<template>
  <va-space align="center">
    Space
    <va-button type="primary">Button</va-button>
    <va-popconfirm title="Are you sure delete this task?" ok-text="Yes" cancel-text="No">
      <va-button>Confirm</va-button>
    </va-popconfirm>
  </va-space>
</template>
```

:::

## 设置间距

_通过 `gap` 设置间距，可选档位或自定义数值_

<br/>

<va-flex vertical>
  <va-radio-group :options="gapOptions" v-model:value="gapSize" />
  <va-slider v-if="gapSize === 'customize'" v-model:value="customGapSize" />
  <va-space :gap="gapSize !== 'customize' ? gapSize : customGapSize">
    <va-button type="primary">Primary</va-button>
    <va-button>Default</va-button>
    <va-button type="dashed">Dashed</va-button>
    <va-button type="link">Link</va-button>
  </va-space>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const gapOptions = ref([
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
  },
  {
    label: 'customize',
    value: 'customize'
  }
])
const gapSize = ref('middle')
const customGapSize = ref(16)
</script>
<template>
  <va-flex vertical>
    <va-radio-group :options="gapOptions" v-model:value="gapSize" />
    <va-slider v-if="gapSize === 'customize'" v-model:value="customGapSize" />
    <va-space :gap="gapSize !== 'customize' ? gapSize : customGapSize">
      <va-button type="primary">Primary</va-button>
      <va-button>Default</va-button>
      <va-button type="dashed">Dashed</va-button>
      <va-button type="link">Link</va-button>
    </va-space>
  </va-flex>
</template>
```

:::

## 垂直间距

_开启 `vertical` 后内容按垂直方向排列_

<br/>

<va-space vertical>
  <va-card title="Card" style="width: 300px">
    <p>Card content</p>
    <p>Card content</p>
  </va-card>
  <va-card title="Card" style="width: 300px">
    <p>Card content</p>
    <p>Card content</p>
  </va-card>
</va-space>

::: details Show Code

```vue
<template>
  <va-space vertical>
    <va-card title="Card" style="width: 300px">
      <p>Card content</p>
      <p>Card content</p>
    </va-card>
    <va-card title="Card" style="width: 300px">
      <p>Card content</p>
      <p>Card content</p>
    </va-card>
  </va-space>
</template>
```

:::

## 对齐

_通过 `align` 控制交叉轴的对齐方式_

<br/>

<div class="space-align-container">
  <div class="space-align-block">
    <va-space align="center">
      center
      <va-button type="primary">Primary</va-button>
      <span class="mock-block">Block</span>
    </va-space>
  </div>
  <div class="space-align-block">
    <va-space align="start">
      start
      <va-button type="primary">Primary</va-button>
      <span class="mock-block">Block</span>
    </va-space>
  </div>
  <div class="space-align-block">
    <va-space align="end">
      end
      <va-button type="primary">Primary</va-button>
      <span class="mock-block">Block</span>
    </va-space>
  </div>
  <div class="space-align-block">
    <va-space align="baseline">
      baseline
      <va-button type="primary">Primary</va-button>
      <span class="mock-block">Block</span>
    </va-space>
  </div>
</div>

<style lang="less" scoped>
.space-align-container {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
}
.space-align-block {
  margin: 8px 4px;
  border: 1px solid #40a9ff;
  padding: 4px;
  flex: none;
}
.space-align-block .mock-block {
  display: inline-block;
  padding: 32px 8px 16px;
  background: rgba(150, 150, 150, 0.2);
}
</style>

::: details Show Code

```vue
<template>
  <div class="space-align-container">
    <div class="space-align-block">
      <va-space align="center">
        center
        <va-button type="primary">Primary</va-button>
        <span class="mock-block">Block</span>
      </va-space>
    </div>
    <div class="space-align-block">
      <va-space align="start">
        start
        <va-button type="primary">Primary</va-button>
        <span class="mock-block">Block</span>
      </va-space>
    </div>
    <div class="space-align-block">
      <va-space align="end">
        end
        <va-button type="primary">Primary</va-button>
        <span class="mock-block">Block</span>
      </va-space>
    </div>
    <div class="space-align-block">
      <va-space align="baseline">
        baseline
        <va-button type="primary">Primary</va-button>
        <span class="mock-block">Block</span>
      </va-space>
    </div>
  </div>
</template>
<style lang="less" scoped>
.space-align-container {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
}
.space-align-block {
  margin: 8px 4px;
  border: 1px solid #40a9ff;
  padding: 4px;
  flex: none;
}
.space-align-block .mock-block {
  display: inline-block;
  padding: 32px 8px 16px;
  background: rgba(150, 150, 150, 0.2);
}
</style>
```

:::

## 自动换行

_`gap` 数组分别设置水平与垂直间距，超出容器宽度时自动换行_

<br/>

<va-space :gap="[8, 16]" style="width: 100%">
  <template v-for="n in 16" :key="n">
    <va-button type="primary">Button</va-button>
  </template>
</va-space>
<br/>
<br/>

::: details Show Code

```vue
<template>
  <va-space :gap="[8, 16]" style="width: 100%">
    <template v-for="n in 16" :key="n">
      <va-button type="primary">Button</va-button>
    </template>
  </va-space>
</template>
```

:::

## 分隔符

_通过 `split` 插槽在相邻内容之间插入间隔元素，分隔符两侧各占一份 `gap` 间距_

<br/>

<va-space align="center" :gap="8">
  <template #split>
    <va-divider vertical />
  </template>
  <a href="#">Link</a>
  <a href="#">Link</a>
  <a href="#">Link</a>
</va-space>

::: details Show Code

```vue
<template>
  <va-space align="center" :gap="8">
    <template #split>
      <va-divider vertical />
    </template>
    <a href="#">Link</a>
    <a href="#">Link</a>
    <a href="#">Link</a>
  </va-space>
</template>
```

:::

## APIs

### Space Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 区域总宽度，单位 `px` | string &#124; number | 'auto' |
| align | 垂直排列方式 | 'stretch' &#124; 'start' &#124; 'end' &#124; 'center' &#124; 'baseline' | 'start' |
| vertical | 是否为垂直布局 | boolean | false |
| gap | 间距大小，数组时表示: `[水平间距, 垂直间距]` | number &#124; number[] &#124; 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| wrap | 是否自动换行，仅在未开启 `vertical` 时有效 | boolean | true |

无子元素时不参与布局（不占父级间距）。

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义内容 | v-slot:default |
| split | 相邻内容的间隔元素，内容不足两个时不渲染 | v-slot:split |
