<script setup lang="ts">
import { reactive, ref } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
import type { SegmentedProps, SegmentedOption } from 'vue-amazing-ui'
const options = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'])
const blockOptions = reactive<string[]>([
  'Daily',
  'Weekly',
  'Monthly',
  'Quarterly',
  'Yearly',
  'Long Text Long Text Long Text'
])
const optionsDisabled = reactive<(string | SegmentedOption)[]>([
  'Daily',
  { label: 'Weekly', value: 'Weekly', disabled: true },
  'Monthly',
  { label: 'Quarterly', value: 'Quarterly', disabled: true },
  'Yearly'
])
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicValue = ref<SegmentedProps['value']>(options[0])
const disabledValue = ref<SegmentedProps['value']>(options[0])
const blockValue = ref<SegmentedProps['value']>(options[0])
const sizeValue = ref<SegmentedProps['value']>(options[0])
const value2 = ref<SegmentedProps['value']>('Daily')
const onChange = (value: string | number) => {
  console.log('change', value)
}
const dynamicOptions = reactive<string[]>(['Daily', 'Weekly', 'Monthly'])
const dynamicValue = ref<SegmentedProps['value']>(dynamicOptions[0])
const loading = ref<boolean>(false)
const disabled = ref<boolean>(false)
const loadMore = () => {
  loading.value = true
  setTimeout(() => {
    dynamicOptions.push(...['Quarterly', 'Yearly'])
    loading.value = false
    disabled.value = true
  }, 1000)
}
const customOptions1 = reactive<SegmentedOption[]>([
  {
    label: 'user1',
    value: 'user1',
    payload: {
      src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg',
      style: { backgroundColor: '#f56a00' }
    }
  },
  {
    label: 'user2',
    value: 'user2',
    payload: {
      style: { backgroundColor: '#f56a00' },
      content: 'K'
    }
  },
  {
    label: 'user3',
    value: 'user3',
    payload: {
      icon: UserOutlined,
      style: { backgroundColor: '#f56a00' }
    }
  }
])
const customValue = ref<SegmentedProps['value']>(customOptions1[0].value)
const customOptions2 = reactive<SegmentedOption[]>([
  {
    value: 'spring',
    payload: {
      title: 'Spring',
      subTitle: 'Jan-Mar'
    }
  },
  {
    value: 'summer',
    payload: {
      title: 'Summer',
      subTitle: 'Apr-Jun'
    }
  },
  {
    value: 'autumn',
    payload: {
      title: 'Autumn',
      subTitle: 'Jul-Sept'
    }
  },
  {
    value: 'winter',
    payload: {
      title: 'Winter',
      subTitle: 'Oct-Dec'
    }
  }
])
const customValue2 = ref<SegmentedProps['value']>(customOptions2[0].value)
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-segmented v-model:value="basicValue" :options="options" @change="onChange" />
    <h2 class="mt30 mb10">禁用</h2>
    <va-space vertical>
      <va-segmented v-model:value="disabledValue" disabled :options="options" />
      <va-segmented v-model:value="value2" :options="optionsDisabled" />
    </va-space>
    <h2 class="mt30 mb10">动态加载数据</h2>
    <va-space vertical>
      <va-segmented v-model:value="dynamicValue" :options="dynamicOptions" />
      <va-button type="primary" :loading="loading" :disabled="disabled" @click="loadMore">Load More</va-button>
    </va-space>
    <h2 class="mt30 mb10">block 分段控制器</h2>
    <va-space :width="600">
      <va-segmented v-model:value="blockValue" block :options="blockOptions" />
    </va-space>
    <h2 class="mt30 mb10">自定义渲染</h2>
    <va-space vertical>
      <va-segmented v-model:value="customValue" :options="customOptions1">
        <template #label="{ label, payload = {} }">
          <div style="padding: 4px">
            <template v-if="payload.icon">
              <va-avatar :style="payload.style">
                <template #icon>
                  <component :is="payload.icon" />
                </template>
                {{ payload.content }}
              </va-avatar>
            </template>
            <template v-else>
              <va-avatar :src="payload.src" :style="payload.style">
                {{ payload.content }}
              </va-avatar>
            </template>
            <div>{{ label }}</div>
          </div>
        </template>
      </va-segmented>
      <va-segmented v-model:value="customValue2" :options="customOptions2">
        <template #label="{ payload }">
          <div style="padding: 4px 4px">
            <div>{{ payload.title }}</div>
            <div>{{ payload.subTitle }}</div>
          </div>
        </template>
      </va-segmented>
    </va-space>
    <h2 class="mt30 mb10">三种大小</h2>
    <va-space vertical>
      <va-segmented v-model:value="sizeValue" :options="options" size="large" />
      <va-segmented v-model:value="sizeValue" :options="options" />
      <va-segmented v-model:value="sizeValue" :options="options" size="small" />
    </va-space>
  </div>
</template>
