<script setup lang="ts">
import { reactive } from 'vue'
const colCountOptions = [
  {
    label: '2',
    value: 2
  },
  {
    label: '3',
    value: 3
  },
  {
    label: '4',
    value: 4
  },
  {
    label: '6',
    value: 6
  },
  {
    label: '8',
    value: 8
  },
  {
    label: '12',
    value: 12
  },
  {
    label: '24',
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
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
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
    <h2 class="mt30 mb10">水平区块间隔</h2>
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
    <h2 class="mt30 mb10">响应式区块间隔</h2>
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
    <h2 class="mt30 mb10">垂直区块间隔</h2>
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
    <h2 class="mt30 mb10">响应式垂直区块间隔</h2>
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
    <h2 class="mt30 mb10">左右偏移</h2>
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
    <h2 class="mt30 mb10">排版方式</h2>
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
    <h2 class="mt30 mb10">对齐方式</h2>
    <va-divider orientation="left">Align Top</va-divider>
    <va-row class="row" style="background: rgba(128, 128, 128, 0.08)" justify="center" align="top">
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
    <va-row class="row" style="background: rgba(128, 128, 128, 0.08)" justify="space-around" align="middle">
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
    <va-row class="row" style="background: rgba(128, 128, 128, 0.08)" justify="space-between" align="bottom">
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
    <h2 class="mt30 mb10">flex 填充</h2>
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
    <h2 class="mt30 mb10">响应式布局</h2>
    <va-row class="row">
      <va-col :xs="2" :sm="4" :md="6" :lg="8" :xl="10">Col</va-col>
      <va-col :xs="20" :sm="16" :md="12" :lg="8" :xl="4">Col</va-col>
      <va-col :xs="2" :sm="4" :md="6" :lg="8" :xl="10">Col</va-col>
    </va-row>
    <h2 class="mt30 mb10">span 和 offset 属性的响应式</h2>
    <va-row class="row">
      <va-col :xs="{ span: 5, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
      <va-col :xs="{ span: 11, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
      <va-col :xs="{ span: 5, offset: 1 }" :sm="{ span: 6, offset: 2 }">Col</va-col>
    </va-row>
    <h2 class="mt30 mb10">栅格配置器</h2>
    <va-row :gutter="24">
      <va-col :span="8">
        <va-flex vertical align="flex-start">
          horizontal column gutter:
          <va-slider :step="8" :max="48" v-model:value="state.horizontalGutter" />
        </va-flex>
      </va-col>
      <va-col :span="8">
        <va-flex vertical align="flex-start">
          vertical row gutter:
          <va-slider :step="8" :max="48" v-model:value="state.verticalGutter" />
        </va-flex>
      </va-col>
      <va-col :span="8">
        <va-flex vertical align="flex-start">
          col count:
          <va-radio-group :options="colCountOptions" v-model:value="state.colCount" button />
        </va-flex>
      </va-col>
    </va-row>
    <va-row class="mt30" :gutter="[state.horizontalGutter, state.verticalGutter]">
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
  </div>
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
