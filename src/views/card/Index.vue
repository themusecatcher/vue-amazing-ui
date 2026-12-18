<script setup lang="ts">
import { ref } from 'vue'
import type { CardProps } from 'vue-amazing-ui'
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
const size = ref<NonNullable<CardProps['size']>>('middle')
const loading = ref(true)
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-card title="Default size card" :width="300">
      <template #extra>
        <a href="#">more</a>
      </template>
      <p>card content</p>
      <p>card content</p>
      <p>card content</p>
    </va-card>
    <h2 class="mt30 mb10">在灰色背景上使用无边框的卡片</h2>
    <div style="display: inline-block; background: var(--va-fill-color-2); padding: 30px; border-radius: 8px">
      <va-card title="Card title" :bordered="false" :width="300">
        <p>Card content</p>
        <p>Card content</p>
        <p>Card content</p>
      </va-card>
    </div>
    <h2 class="mt30 mb10">简洁卡片</h2>
    <va-card :width="300">
      <p>Card content</p>
      <p>Card content</p>
      <p>Card content</p>
    </va-card>
    <h2 class="mt30 mb10">三种尺寸</h2>
    <va-space vertical>
      <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
      <va-card
        :size="size"
        :title="`${size.toUpperCase()} size card`"
        :width="cardWidth[size as keyof typeof cardWidth]"
      >
        <template #extra>
          <a href="#">more</a>
        </template>
        <p>card content</p>
        <p>card content</p>
        <p>card content</p>
      </va-card>
    </va-space>
    <h2 class="mt30 mb10">鼠标移过时可浮起</h2>
    <va-card hoverable title="Card title" :width="300">
      <p>Card content</p>
      <p>Card content</p>
      <p>Card content</p>
    </va-card>
    <h2 class="mt30 mb10">预加载卡片</h2>
    <va-space vertical>
      <va-space align="center">Loading State:<va-switch v-model:value="loading" /></va-space>
      <va-card :loading="loading" title="Card title" :width="300">
        <p>Card content</p>
        <p>Card content</p>
        <p>Card content</p>
      </va-card>
    </va-space>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-card
      title="Default size card"
      :width="300"
      :headStyle="{ fontSize: '18px', color: '#fff', backgroundColor: '#1677ff' }"
      :bodyStyle="{ fontSize: '16px', color: '#fff', backgroundColor: '#52c41a' }"
    >
      <template #extra>
        <a href="#">more</a>
      </template>
      <p>card content</p>
      <p>card content</p>
      <p>card content</p>
    </va-card>
    <h2 class="mt30 mb10">内部嵌套卡片</h2>
    <va-card title="Card title" :width="360">
      <p style="font-size: 14px; color: var(--va-text-color-1); margin-bottom: 16px; font-weight: 500">Group title</p>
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
    <h2 class="mt30 mb10">栅格卡片</h2>
    <div style="background-color: var(--va-fill-color-2); padding: 20px; border-radius: 8px">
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
  </div>
</template>
