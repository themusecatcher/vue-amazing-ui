<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ThunderboltFilled, LikeFilled, FireFilled } from '@ant-design/icons-vue'
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicValue = ref(3)
const tooltipValue = ref(3)
const disabledValue = ref(3)
const characterValue = ref(3)
const halfValue = ref(3)
const customCharacterValue = ref(3)
const colorValue = ref(3)
const gapValue = ref(3)
const countValue = ref(3)
const configValue = ref(3)
const tooltipsChinese = ['极差', '失望', '一般', '满意', '惊喜']
const tooltipsEnglish = ['terrible', 'bad', 'normal', 'good', 'wonderful']
const characterOptions = [
  {
    label: 'star-outlined',
    value: 'star-outlined'
  },
  {
    label: 'star-filled',
    value: 'star-filled'
  },
  {
    label: 'heart-outlined',
    value: 'heart-outlined'
  },
  {
    label: 'heart-filled',
    value: 'heart-filled'
  },
  {
    label: 'custom-character',
    value: 'custom-character'
  }
]
const state = reactive({
  allowClear: true,
  allowHalf: true,
  count: 5,
  character: 'star-filled',
  customCharacter: 'S',
  size: 36,
  color: '#fadb14',
  gap: 8,
  disabled: false
})
function onChange(value: number) {
  console.log('change', value)
}
function onHoverChange(value: number) {
  console.log('hover change', value)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-rate v-model:value="basicValue" @change="onChange" @hoverChange="onHoverChange" />
    <h2 class="mt30 mb10">文案提示</h2>
    <va-space vertical>
      <va-space align="center">
        <va-rate v-model:value="tooltipValue" :tooltips="tooltipsChinese" />
        <va-tag color="blue" :bordered="false">
          {{ tooltipsChinese[tooltipValue - 1] }}
        </va-tag>
      </va-space>
      <va-space align="center">
        <va-rate
          v-model:value="tooltipValue"
          :tooltips="tooltipsEnglish"
          :tooltip-props="{
            bgColor: '#fff',
            tooltipStyle: {
              fontWeight: 500,
              color: 'rgba(0, 0, 0, 0.88)'
            }
          }"
        />
        <va-tag color="red" :bordered="false">
          {{ tooltipsEnglish[tooltipValue - 1] }}
        </va-tag>
      </va-space>
    </va-space>
    <h2 class="mt30 mb10">禁用</h2>
    <va-rate v-model:value="disabledValue" disabled />
    <h2 class="mt30 mb10">预置图标</h2>
    <va-space vertical>
      <va-rate v-model:value="characterValue" character="star-outlined" :size="24" />
      <va-rate v-model:value="characterValue" character="heart-filled" :size="24" />
      <va-rate v-model:value="characterValue" character="heart-outlined" :size="24" />
    </va-space>
    <h2 class="mt30 mb10">半星</h2>
    <va-rate v-model:value="halfValue" :size="24" allow-half />
    <h2 class="mt30 mb10">自定义字符</h2>
    <va-space vertical>
      <va-rate v-model:value="customCharacterValue" character="好" :size="32" allow-half />
      <va-rate v-model:value="customCharacterValue" character="A" :size="48" allow-half />
      <va-rate v-model:value="customCharacterValue" :size="32" allow-half>
        <template #character>
          <ThunderboltFilled />
        </template>
      </va-rate>
    </va-space>
    <h2 class="mt30 mb10">自定义颜色</h2>
    <va-space vertical>
      <va-rate v-model:value="colorValue" color="#1677FF" :size="32" allow-half />
      <va-rate v-model:value="colorValue" color="#ff6900" :size="32" allow-half>
        <template #character>
          <LikeFilled />
        </template>
      </va-rate>
      <va-rate v-model:value="colorValue" color="#d4380d" :size="32" allow-half>
        <template #character>
          <FireFilled />
        </template>
      </va-rate>
    </va-space>
    <h2 class="mt30 mb10">自定义间距</h2>
    <va-rate v-model:value="gapValue" :size="32" :gap="16" />
    <h2 class="mt30 mb10">自定义 star 总数</h2>
    <va-rate v-model:value="countValue" :size="32" :count="10" />
    <h2 class="mt30 mb10">评分配置器</h2>
    <va-row :gutter="[24, 12]">
      <va-col :span="6">
        <va-space vertical> allowClear:<va-switch v-model:value="state.allowClear" /> </va-space>
      </va-col>
      <va-col :span="6">
        <va-space vertical> allowHalf:<va-switch v-model:value="state.allowHalf" /> </va-space>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical> count:<va-slider v-model:value="state.count" :min="3" :max="10" /> </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical> size:<va-slider v-model:value="state.size" :min="10" :max="100" /> </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical> color:<va-color-picker v-model:value="state.color" /> </va-flex>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical> gap:<va-slider v-model:value="state.gap" :min="0" :max="100" /> </va-flex>
      </va-col>
      <va-col :span="6">
        <va-space vertical> disabled:<va-switch v-model:value="state.disabled" /> </va-space>
      </va-col>
      <va-col :span="6">
        <va-flex gap="small" vertical>
          effect：<va-select :options="characterOptions" v-model:value="state.character" />
        </va-flex>
      </va-col>
      <va-col :span="6" v-if="state.character === 'custom-character'">
        <va-flex gap="small" vertical>
          character:<va-input v-model:value="state.customCharacter" placeholder="customCharacter" />
        </va-flex>
      </va-col>
    </va-row>
    <va-badge :value="configValue" style="margin-top: 30px">
      <va-rate
        v-bind="state"
        :character="state.character === 'custom-character' ? state.customCharacter : state.character"
        v-model:value="configValue"
      />
    </va-badge>
  </div>
</template>
