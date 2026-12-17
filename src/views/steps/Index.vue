<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { StepsProps, StepsItem } from 'vue-amazing-ui'
const stepsItems = ref<StepsItem[]>([
  {
    title: 'Step 1',
    description: 'description 1'
  },
  {
    title: 'Step 2',
    description: 'description 2'
  },
  {
    title: 'Step 3',
    description: 'description 3'
  },
  {
    title: 'Step 4',
    description: 'description 4'
  },
  {
    title: 'Step 5',
    description: 'description 5'
  }
])
const minStepsItems = ref<StepsItem[]>([
  {
    title: 'Step 1'
  },
  {
    title: 'Step 2'
  },
  {
    title: 'Step 3'
  },
  {
    title: 'Step 4'
  },
  {
    title: 'Step 5'
  }
])
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicCurrent = ref(3)
const placementCurrent = ref(3)
const miniCurrent = ref(3)
const verticalCurrent = ref(3)
const dotCurrent = ref(3)
const clickableCurrent = ref(3)
const configCurrent = ref(3)
const sizeOptions = [
  {
    label: 'default',
    value: 'default'
  },
  {
    label: 'small',
    value: 'small'
  }
]
const size = ref<StepsProps['size']>('small')
const placeOptions = [
  {
    label: 'right',
    value: 'right'
  },
  {
    label: 'bottom',
    value: 'bottom'
  }
]
const place = ref<StepsProps['labelPlacement']>('bottom')
function onChange(index: number) {
  // 父组件获取切换后的选中步骤
  console.log('change', index)
}
function onPrev() {
  if (clickableCurrent.value > 1) {
    clickableCurrent.value--
  }
}
function onNext() {
  if (stepsItems.value.length >= clickableCurrent.value) {
    clickableCurrent.value++
  }
}
const state = reactive<StepsProps>({
  size: 'default',
  vertical: false,
  labelPlacement: 'right',
  dotted: false,
  current: 3
})
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-steps :items="stepsItems" :current="basicCurrent" @change="onChange" />
    <h2 class="mt30 mb10">标签放置位置</h2>
    <va-flex vertical>
      <va-radio-group :options="placeOptions" v-model:value="place" button button-style="solid" />
      <va-steps :items="stepsItems" :label-placement="place" :current="placementCurrent" />
    </va-flex>
    <h2 class="mt30 mb10">迷你版</h2>
    <va-flex vertical>
      <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
      <va-steps :items="minStepsItems" :size="size" :current="miniCurrent" />
    </va-flex>
    <h2 class="mt30 mb10">垂直步骤条</h2>
    <va-space :gap="120">
      <va-steps :items="stepsItems" vertical :current="verticalCurrent" />
      <va-steps :items="stepsItems" vertical size="small" :current="verticalCurrent" />
    </va-space>
    <h2 class="mt30 mb10">点状步骤条</h2>
    <va-space vertical>
      <va-steps :items="stepsItems" dotted v-model:current="dotCurrent" />
      <va-steps :items="stepsItems" vertical dotted v-model:current="dotCurrent" />
    </va-space>
    <h2 class="mt30 mb10">可点击</h2>
    <p class="mb10">设置 <code>v-model:current</code> 后即可点击</p>
    <va-flex vertical>
      <va-space>
        <va-button @click="onPrev">Prev</va-button>
        <va-button @click="onNext">Next</va-button>
      </va-space>
      <va-steps :items="stepsItems" v-model:current="clickableCurrent" />
      <va-steps :items="stepsItems" vertical v-model:current="clickableCurrent" />
    </va-flex>
    <h2 class="mt30 mb10">步骤条配置器</h2>
    <va-row :gutter="24">
      <va-col :span="6">
        <va-space gap="small" vertical>
          size:
          <va-radio-group :options="sizeOptions" v-model:value="state.size" button button-style="solid" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          vertical:
          <va-switch v-model:value="state.vertical" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          labelPlacement:
          <va-radio-group :options="placeOptions" v-model:value="state.labelPlacement" button button-style="solid" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          dotted:
          <va-switch v-model:value="state.dotted" />
        </va-space>
      </va-col>
    </va-row>
    <va-steps
      class="mt30"
      :items="stepsItems"
      :size="state.size"
      :vertical="state.vertical"
      :label-placement="state.labelPlacement"
      :dotted="state.dotted"
      v-model:current="configCurrent"
    />
  </div>
</template>
