<script setup lang="ts">
import { ref } from 'vue'
import type { SkeletonButtonProps, SkeletonAvatarProps } from 'vue-amazing-ui'
const loading = ref<boolean>(false)
const showSkeleton = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 2000)
}
const animated = ref(false)
const block = ref(false)
const size = ref<NonNullable<SkeletonButtonProps['size']>>('middle')
const buttonShape = ref<SkeletonButtonProps['shape']>('default')
const avatarShape = ref<SkeletonAvatarProps['shape']>('circle')
const sizeOptions = ref([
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
])
const buttonShapeOptions = ref([
  {
    label: 'default',
    value: 'default'
  },
  {
    label: 'round',
    value: 'round'
  },
  {
    label: 'circle',
    value: 'circle'
  }
])
const avatarShapeOptions = ref([
  {
    label: 'square',
    value: 'square'
  },
  {
    label: 'circle',
    value: 'circle'
  }
])
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-skeleton />
    <h2 class="mt30 mb10">复杂的组合</h2>
    <va-skeleton avatar :paragraph="{ rows: 4 }" />
    <h2 class="mt30 mb10">包含子组件</h2>
    <va-button :loading="loading" @click="showSkeleton">Show Skeleton</va-button>
    <br />
    <br />
    <va-skeleton :loading="loading">
      <div>
        <h4>Vue Amazing UI, a design language</h4>
        <br />
        <p>
          We supply a series of design principles, practical patterns and high quality design resources, to help people
          create their product prototypes beautifully and efficiently.
        </p>
      </div>
    </va-skeleton>
    <h2 class="mt30 mb10">自定义标题和段落</h2>
    <va-skeleton avatar :title="{ width: '24%' }" :paragraph="{ rows: 4, width: ['48%', '72%', '96%', '60%'] }" />
    <h2 class="mt30 mb10">按钮 / 输入框 / 图像 / 头像</h2>
    <va-flex :gap="32">
      <va-flex vertical :gap="12" width="50%">
        <va-skeleton :animated="animated" :button="{ shape: buttonShape, size: size, block: block }" />
        <va-skeleton style="width: 200px" :animated="animated" :input="{ size: size }" />
        <va-skeleton :animated="animated" image />
        <va-skeleton :animated="animated" :avatar="{ shape: avatarShape, size: size }" :paragraph="{ rows: 2 }" />
      </va-flex>
      <va-flex vertical gap="large" width="50%">
        <va-space gap="large">
          <va-space align="center">
            animated:
            <va-switch v-model:value="animated" />
          </va-space>
          <va-space align="center">
            Button Block:
            <va-switch v-model:value="block" />
          </va-space>
        </va-space>
        <va-space align="center">
          Size:
          <va-radio-group :options="sizeOptions" v-model:value="size" button />
        </va-space>
        <va-space align="center">
          Button Shape:
          <va-radio-group :options="buttonShapeOptions" v-model:value="buttonShape" button />
        </va-space>
        <va-space align="center">
          Avatar Shape:
          <va-radio-group :options="avatarShapeOptions" v-model:value="avatarShape" button />
        </va-space>
      </va-flex>
    </va-flex>
  </div>
</template>
