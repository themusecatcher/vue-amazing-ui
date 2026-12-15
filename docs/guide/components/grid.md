# 栅格 Grid

<GlobalElement />

_`24` 栅格系统_

<br/>

_布局的栅格化系统，我们是基于行（`Row`）和列（`Col`）来定义信息区块的外部框架，以保证页面的每个区域能够稳健地排布起来。下面简单介绍一下它的工作原理：_

- 通过 `Row` 在水平方向建立一组 `Col`
- 你的内容应当放置于 `Col` 内，并且，只有 `Col` 可以作为 `Row` 的直接元素
- 栅格系统中的列是指 `1` 到 `24` 的值来表示其跨越的范围。例如，三个等宽的列可以使用 `:span="8"` 来创建
- 如果一个 `Row` 中的 `Col` 总和超过 `24`，那么多余的 `Col` 会作为一个整体另起一行排列

<script setup lang="ts">
import { reactive } from 'vue'

const colCountOptions = [
  {
    label: 2,
    value: 2
  },
  {
    label: 3,
    value: 3
  },
  {
    label: 4,
    value: 4
  },
  {
    label: 6,
    value: 6
  },
  {
    label: 8,
    value: 8
  },
  {
    label: 12,
    value: 12
  },
  {
    label: 24,
    value: 24
  }
]
const state = reactive({
  horizontalGutter: 16,
  verticalGutter: 16,
  colCount: 4
})
</script>

## 基本使用

<va-row class="row">
  <va-col :span="24">col</va-col>
</va-row>
<va-row class="row">
  <va-col :span="12">col-12</va-col>
  <va-col :span="12">col-12</va-col>
</va-row>
<va-row class="row">
  <va-col :span="8">col-8</va-col>
  <va-col :span="8">col-8</va-col>
  <va-col :span="8">col-8</va-col>
</va-row>
<va-row class="row">
  <va-col :span="6">col-6</va-col>
  <va-col :span="6">col-6</va-col>
  <va-col :span="6">col-6</va-col>
  <va-col :span="6">col-6</va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row class="row">
    <va-col :span="24">col</va-col>
  </va-row>
  <va-row class="row">
    <va-col :span="12">col-12</va-col>
    <va-col :span="12">col-12</va-col>
  </va-row>
  <va-row class="row">
    <va-col :span="8">col-8</va-col>
    <va-col :span="8">col-8</va-col>
    <va-col :span="8">col-8</va-col>
  </va-row>
  <va-row class="row">
    <va-col :span="6">col-6</va-col>
    <va-col :span="6">col-6</va-col>
    <va-col :span="6">col-6</va-col>
    <va-col :span="6">col-6</va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
</style>
```

:::

## 水平区块间隔

<va-row :gutter="16">
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row :gutter="16">
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.gutter-row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
  }
  .gutter-box {
    background: #0092ff;
    padding: 8px 0;
  }
}
</style>
```

:::

## 响应式区块间隔

<va-row :gutter="{ xs: 8, sm: 16, md: 24, lg: 32 }">
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row :gutter="{ xs: 8, sm: 16, md: 24, lg: 32 }">
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.gutter-row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
  }
  .gutter-box {
    background: #0092ff;
    padding: 8px 0;
  }
}
</style>
```

:::

## 垂直区块间隔

<va-row :gutter="[16, 24]">
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row :gutter="[16, 24]">
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.gutter-row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
  }
  .gutter-box {
    background: #0092ff;
    padding: 8px 0;
  }
}
</style>
```

:::

## 响应式垂直区块间隔

<va-row :gutter="[16, { xs: 8, sm: 16, md: 24, lg: 32 }]">
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
  <va-col class="gutter-row" :span="6">
    <div class="gutter-box">col-6</div>
  </va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row :gutter="[16, { xs: 8, sm: 16, md: 24, lg: 32 }]">
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
    <va-col class="gutter-row" :span="6">
      <div class="gutter-box">col-6</div>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.gutter-row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
  }
  .gutter-box {
    background: #0092ff;
    padding: 8px 0;
  }
}
</style>
```

:::

## 左右偏移

<va-row class="row">
  <va-col :span="8">col-8</va-col>
  <va-col :span="8" :offset="8">col-8</va-col>
</va-row>
<va-row class="row">
  <va-col :span="6" :offset="6">col-6 col-offset-6</va-col>
  <va-col :span="6" :offset="6">col-6 col-offset-6</va-col>
</va-row>
<va-row class="row">
  <va-col :span="12" :offset="6">col-12 col-offset-6</va-col>
</va-row>
<va-row class="row">
  <va-col :span="6" :md="{ offset: 4 }" :xl="{ offset: 6 }">col-6 col-md-offset-4 col-xl-offset-6</va-col>
  <va-col :span="6" :md="{ offset: 4 }" :xl="{ offset: 6 }">col-6 col-md-offset-4 col-xl-offset-6</va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row class="row">
    <va-col :span="8">col-8</va-col>
    <va-col :span="8" :offset="8">col-8</va-col>
  </va-row>
  <va-row class="row">
    <va-col :span="6" :offset="6">col-6 col-offset-6</va-col>
    <va-col :span="6" :offset="6">col-6 col-offset-6</va-col>
  </va-row>
  <va-row class="row">
    <va-col :span="12" :offset="6">col-12 col-offset-6</va-col>
  </va-row>
  <va-row class="row">
    <va-col :span="6" :md="{ offset: 4 }" :xl="{ offset: 6 }">col-6 col-md-offset-4 col-xl-offset-6</va-col>
    <va-col :span="6" :md="{ offset: 4 }" :xl="{ offset: 6 }">col-6 col-md-offset-4 col-xl-offset-6</va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
</style>
```

:::

## 排版方式

<va-divider orientation="left">sub-element align left</va-divider>
<va-row class="row" justify="start">
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
</va-row>
<va-divider orientation="left">sub-element align center</va-divider>
<va-row class="row" justify="center">
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
</va-row>
<va-divider orientation="left">sub-element align right</va-divider>
<va-row class="row" justify="end">
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
</va-row>
<va-divider orientation="left">sub-element align space-between</va-divider>
<va-row class="row" justify="space-between">
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
</va-row>
<va-divider orientation="left">sub-element align space-around</va-divider>
<va-row class="row" justify="space-around">
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
</va-row>
<va-divider orientation="left">sub-element align space-evenly</va-divider>
<va-row class="row" justify="space-evenly">
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
  <va-col :span="4">col-4</va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-divider orientation="left">sub-element align left</va-divider>
  <va-row class="row" justify="start">
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
  </va-row>
  <va-divider orientation="left">sub-element align center</va-divider>
  <va-row class="row" justify="center">
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
  </va-row>
  <va-divider orientation="left">sub-element align right</va-divider>
  <va-row class="row" justify="end">
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
  </va-row>
  <va-divider orientation="left">sub-element align space-between</va-divider>
  <va-row class="row" justify="space-between">
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
  </va-row>
  <va-divider orientation="left">sub-element align space-around</va-divider>
  <va-row class="row" justify="space-around">
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
  </va-row>
  <va-divider orientation="left">sub-element align space-evenly</va-divider>
  <va-row class="row" justify="space-evenly">
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
    <va-col :span="4">col-4</va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
</style>
```

:::

## 对齐方式

<va-divider orientation="left">Align Top</va-divider>
<va-row class="row" style="background: rgba(128,128,128,.08);" justify="center" align="top">
  <va-col :span="4">
    <p class="height-100">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-50">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-120">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-80">col-4</p>
  </va-col>
</va-row>
<va-divider orientation="left">Align Middle</va-divider>
<va-row class="row" style="background: rgba(128,128,128,.08);" justify="space-around" align="middle">
  <va-col :span="4">
    <p class="height-100">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-50">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-120">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-80">col-4</p>
  </va-col>
</va-row>
<va-divider orientation="left">Align Bottom</va-divider>
<va-row class="row" style="background: rgba(128,128,128,.08);" justify="space-between" align="bottom">
  <va-col :span="4">
    <p class="height-100">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-50">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-120">col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-80">col-4</p>
  </va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-divider orientation="left">Align Top</va-divider>
  <va-row class="row" style="background: rgba(128,128,128,.08);" justify="center" align="top">
    <va-col :span="4">
      <p class="height-100">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-50">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-120">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-80">col-4</p>
    </va-col>
  </va-row>
  <va-divider orientation="left">Align Middle</va-divider>
  <va-row class="row" style="background: rgba(128,128,128,.08);" justify="space-around" align="middle">
    <va-col :span="4">
      <p class="height-100">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-50">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-120">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-80">col-4</p>
    </va-col>
  </va-row>
  <va-divider orientation="left">Align Bottom</va-divider>
  <va-row class="row" style="background: rgba(128,128,128,.08);" justify="space-between" align="bottom">
    <va-col :span="4">
      <p class="height-100">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-50">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-120">col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-80">col-4</p>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
.height-50 {
  height: 50px;
  line-height: 50px;
}
.height-80 {
  height: 80px;
  line-height: 80px;
}
.height-100 {
  height: 100px;
  line-height: 100px;
}
.height-120 {
  height: 120px;
  line-height: 120px;
}
</style>
```

:::

## 固定高度下的等高

`align="stretch"` 把**同一行内**的列拉齐（交叉轴 `align-items: stretch`），拉的是「行内最高内容」的高度而不是容器高度：各列内容都不超过容器高时，它们一起等于容器高度；一旦有一列内容超过容器高，各列会被它拉高并**溢出容器**

<br/>

_三列内容都未超过容器高：各列等高_

<br/>

<va-row class="row" align="stretch" justify="space-around" style="height: 160px; background: rgba(128, 128, 128, 0.08);">
  <va-col :span="4">
    <p>col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-80">col-4</p>
  </va-col>
  <va-col :span="4">
    <p>col-4</p>
  </va-col>
</va-row>

<br/>

_中间列内容超过容器高：该列把同行其余列一并拉高，并溢出容器（灰色区域即容器高度）_

<br/>

<va-row class="row" align="stretch" justify="space-around" style="height: 160px; margin-bottom: 88px; background: rgba(128, 128, 128, 0.08);">
  <va-col :span="4">
    <p>col-4</p>
  </va-col>
  <va-col :span="4">
    <p class="height-200">col-4</p>
  </va-col>
  <va-col :span="4">
    <p>col-4</p>
  </va-col>
</va-row>

<br/>

::: tip 提示
要让列内元素填满**固定高度**的容器，不要依赖 `stretch` 从容器高度向下传导：给列显式高度（`height: 100%`），或把滚动容器放进列内部 —— 由列承担高度、由滚动容器承担溢出。
:::

::: details Show Code

```vue
<template>
  <va-row class="row" align="stretch" justify="space-around" style="height: 160px; background: rgba(128, 128, 128, 0.08);">
    <va-col :span="4">
      <p>col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-80">col-4</p>
    </va-col>
    <va-col :span="4">
      <p>col-4</p>
    </va-col>
  </va-row>
  <va-row class="row" align="stretch" justify="space-around" style="height: 160px; margin-bottom: 88px; background: rgba(128, 128, 128, 0.08);">
    <va-col :span="4">
      <p>col-4</p>
    </va-col>
    <va-col :span="4">
      <p class="height-200">col-4</p>
    </va-col>
    <va-col :span="4">
      <p>col-4</p>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
.height-80 {
  height: 80px;
  line-height: 80px;
}
.height-200 {
  height: 200px;
  line-height: 200px;
}
</style>
```

:::

## flex 填充

<va-divider orientation="left">Percentage columns</va-divider>
<va-row class="row">
  <va-col :flex="2">2 / 5</va-col>
  <va-col :flex="3">3 / 5</va-col>
</va-row>
<va-divider orientation="left">Fill rest</va-divider>
<va-row class="row">
  <va-col flex="0 0 100px">100px</va-col>
  <va-col flex="auto">auto</va-col>
</va-row>
<va-divider orientation="left">Raw flex style</va-divider>
<va-row class="row">
  <va-col flex="1 1 200px">1 1 200px</va-col>
  <va-col flex="0 1 300px">0 1 300px</va-col>
</va-row>
<va-row class="row">
  <va-col flex="none">
    <div style="padding: 0 16px">none</div>
  </va-col>
  <va-col flex="auto">auto with no-wrap</va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-divider orientation="left">Percentage columns</va-divider>
  <va-row class="row">
    <va-col :flex="2">2 / 5</va-col>
    <va-col :flex="3">3 / 5</va-col>
  </va-row>
  <va-divider orientation="left">Fill rest</va-divider>
  <va-row class="row">
    <va-col flex="0 0 100px">100px</va-col>
    <va-col flex="auto">auto</va-col>
  </va-row>
  <va-divider orientation="left">Raw flex style</va-divider>
  <va-row class="row">
    <va-col flex="1 1 200px">1 1 200px</va-col>
    <va-col flex="0 1 300px">0 1 300px</va-col>
  </va-row>
  <va-row class="row">
    <va-col flex="none">
      <div style="padding: 0 16px">none</div>
    </va-col>
    <va-col flex="auto">auto with no-wrap</va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
</style>
```

:::

## 响应式布局

<va-row class="row">
  <va-col :xs="2" :sm="4" :md="6" :lg="8" :xl="10">Col</va-col>
  <va-col :xs="20" :sm="16" :md="12" :lg="8" :xl="4">Col</va-col>
  <va-col :xs="2" :sm="4" :md="6" :lg="8" :xl="10">Col</va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row class="row">
    <va-col :xs="2" :sm="4" :md="6" :lg="8" :xl="10">Col</va-col>
    <va-col :xs="20" :sm="16" :md="12" :lg="8" :xl="4">Col</va-col>
    <va-col :xs="2" :sm="4" :md="6" :lg="8" :xl="10">Col</va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
</style>
```

:::

## span 和 offset 属性的响应式

<va-row class="row">
  <va-col :xs="{ span: 5, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
  <va-col :xs="{ span: 11, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
  <va-col :xs="{ span: 5, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
</va-row>

::: details Show Code

```vue
<template>
  <va-row class="row">
    <va-col :xs="{ span: 5, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
    <va-col :xs="{ span: 11, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
    <va-col :xs="{ span: 5, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
  </va-row>
</template>
<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
</style>
```

:::

## 栅格配置器

<va-row :gutter="24">
  <va-col :span="6">
    <va-flex vertical align="flex-start">
      horizontal column gutter:
      <va-slider :step="8" :max="48" v-model:value="state.horizontalGutter" />
    </va-flex>
  </va-col>
  <va-col :span="6">
    <va-flex vertical align="flex-start">
      vertical row gutter:
      <va-slider :step="8" :max="48" v-model:value="state.verticalGutter" />
    </va-flex>
  </va-col>
  <va-col :span="12">
    <va-flex vertical align="flex-start">
      col count:
      <va-radio-group :options="colCountOptions" v-model:value="state.colCount" button />
    </va-flex>
  </va-col>
</va-row>
<br/>
<va-row :gutter="[state.horizontalGutter, state.verticalGutter]">
  <va-col class="gutter-row" v-for="n in state.colCount" :key="n" :span="24 / state.colCount">
    <div class="gutter-box">Col-{{ 24 / state.colCount }}</div>
  </va-col>
  <va-col class="gutter-row" v-for="n in state.colCount" :key="n" :span="24 / state.colCount">
    <div class="gutter-box">Col-{{ 24 / state.colCount }}</div>
  </va-col>
  <va-col class="gutter-row" v-for="n in state.colCount" :key="n" :span="24 / state.colCount">
    <div class="gutter-box">Col-{{ 24 / state.colCount }}</div>
  </va-col>
</va-row>

::: details Show Code

```vue
<script setup lang="ts">
import { reactive } from 'vue'
const colCountOptions = [
  {
    label: 2,
    value: 2
  },
  {
    label: 3,
    value: 3
  },
  {
    label: 4,
    value: 4
  },
  {
    label: 6,
    value: 6
  },
  {
    label: 8,
    value: 8
  },
  {
    label: 12,
    value: 12
  },
  {
    label: 24,
    value: 24
  }
]
const state = reactive({
  horizontalGutter: 16,
  verticalGutter: 16,
  colCount: 4
})
</script>
<template>
  <va-row :gutter="24">
    <va-col :span="6">
      <va-flex vertical align="flex-start">
        horizontal column gutter:
        <va-slider :step="8" :max="48" v-model:value="state.horizontalGutter" />
      </va-flex>
    </va-col>
    <va-col :span="6">
      <va-flex vertical align="flex-start">
        vertical row gutter:
        <va-slider :step="8" :max="48" v-model:value="state.verticalGutter" />
      </va-flex>
    </va-col>
    <va-col :span="12">
      <va-flex vertical align="flex-start">
        col count:
        <va-radio-group :options="colCountOptions" v-model:value="state.colCount" button />
      </va-flex>
    </va-col>
  </va-row>
  <br/>
  <va-row :gutter="[state.horizontalGutter, state.verticalGutter]">
    <va-col class="gutter-row" v-for="n in state.colCount" :key="n" :span="24 / state.colCount">
      <div class="gutter-box">Col-{{ 24 / state.colCount }}</div>
    </va-col>
    <va-col class="gutter-row" v-for="n in state.colCount" :key="n" :span="24 / state.colCount">
      <div class="gutter-box">Col-{{ 24 / state.colCount }}</div>
    </va-col>
    <va-col class="gutter-row" v-for="n in state.colCount" :key="n" :span="24 / state.colCount">
      <div class="gutter-box">Col-{{ 24 / state.colCount }}</div>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.gutter-row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
  }
  .gutter-box {
    background: #0092ff;
    padding: 8px 0;
  }
}
</style>
```

:::

<style lang="less" scoped>
.row {
  .grid-col {
    min-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    color: #fff;
    text-align: center;
    border-radius: 0;
    padding: 16px 0;
    background: #1677ff;
  }
  :deep(> :nth-child(2n + 1)) {
    background: #1677ffbf;
  }
}
.gutter-row {
  .grid-col {
    min-height: 30px;
    color: #fff;
    text-align: center;
    border-radius: 0;
  }
  .gutter-box {
    background: #0092ff;
    padding: 8px 0;
  }
}
.vp-doc .height-50 {
  height: 50px;
  line-height: 50px;
}
.vp-doc .height-80 {
  height: 80px;
  line-height: 80px;
}
.vp-doc .height-100 {
  height: 100px;
  line-height: 100px;
}
.vp-doc .height-120 {
  height: 120px;
  line-height: 120px;
}
.vp-doc .height-200 {
  height: 200px;
  line-height: 200px;
}
</style>

## APIs

### Row Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 行宽度，单位 `px` | string &#124; number | 'auto' |
| gutter | 栅格间隔，可以写成像素值或支持响应式的对象写法来设置水平间隔 `{ xs: 8, sm: 16, md: 24}`。或者使用数组形式同时设置 `[水平间距, 垂直间距]` | number &#124; [number &#124; [RowResponsive](#rowresponsive-type), number &#124; [RowResponsive](#rowresponsive-type)] &#124; [RowResponsive](#rowresponsive-type) | 0 |
| wrap | 是否自动换行 | boolean | false |
| align | 垂直对齐方式 | 'top' &#124; 'middle' &#124; 'bottom' &#124; 'stretch' | 'top' |
| justify | 水平排列方式 | 'start' &#124; 'end' &#124; 'center' &#124; 'space-around' &#124; 'space-between' &#124; 'space-evenly' | 'start' |

### RowResponsive Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| xs? | `<576px` 响应式栅格 | number |
| sm? | `≥576px` 响应式栅格 | number |
| md? | `≥768px` 响应式栅格 | number |
| lg? | `≥992px` 响应式栅格 | number |
| xl? | `≥1200px` 响应式栅格 | number |
| xxl? | `≥1600px` 响应式栅格 | number |

### Col Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| span | 栅格占位格数，取 `0,1,2...24`，为 `0` 时相当于 `display: none`，优先级低于 `xs`, `sm`, `md`, `lg`, `xl`, `xxl` | number | undefined |
| offset | 栅格左侧的间隔格数，取 `0,1,2...24` | number | 0 |
| flex | `flex` 布局填充 | string &#124; number | undefined |
| order | 栅格顺序，取 `0,1,2...` | number | 0 |
| xs | `<576px` 响应式栅格 | number &#124; {span?: number&#44; offset?: number} | undefined |
| sm | `≥576px` 响应式栅格 | number &#124; {span?: number&#44; offset?: number} | undefined |
| md | `≥768px` 响应式栅格 | number &#124; {span?: number&#44; offset?: number} | undefined |
| lg | `≥992px` 响应式栅格 | number &#124; {span?: number&#44; offset?: number} | undefined |
| xl | `≥1200px` 响应式栅格 | number &#124; {span?: number&#44; offset?: number} | undefined |
| xxl | `≥1600px` 响应式栅格 | number &#124; {span?: number&#44; offset?: number} | undefined |

## Slots

### Row Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义行内容 | v-slot:default |

### Col Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义列内容 | v-slot:default |
