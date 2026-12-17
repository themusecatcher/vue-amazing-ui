<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { formatNumber } from 'vue-amazing-ui'
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicValue = ref(3)
const stepValue = ref(3)
const precisionValue = ref(3)
const rangeValue = ref(3)
const prefixValue = ref(3)
const disabledValue = ref(3)
const lazyValue = ref(6)
const formatValue1 = ref(1000)
const formatValue2 = ref(100)
const disabled = ref(true)
watchEffect(() => {
  console.log('lazyValue', lazyValue.value)
})
watchEffect(() => {
  console.log('formatValue1', formatValue1.value)
})
watchEffect(() => {
  console.log('formatValue2', formatValue2.value)
})
function formatter(value: string | number): string {
  return formatNumber(value, 2) + '%'
}
function parser(value: string): number {
  return Number(value.replace(/[,%]/g, ''))
}
function onChange(number: number | null) {
  console.log('change', number)
}
function onEnter(e: KeyboardEvent) {
  console.log('enter', e)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-space gap="small" vertical>
      <va-alert type="info">
        .lazy:
        <br />
        默认情况下，v-model 会在每次 input 事件后更新数据 (IME 拼字阶段的状态例外)。
        <br />
        你可以添加 lazy 修饰符来改为在每次 change 事件后更新数据：
        <br />
        {{ '<va-input-number v-model:value.lazy="basicValue" />' }}
      </va-alert>
      <va-input-number
        :width="120"
        v-model:value="basicValue"
        placeholder="Basic usage"
        @change="onChange"
        @enter="onEnter"
      />
      <va-input-number
        :width="120"
        v-model:value.lazy="lazyValue"
        placeholder="Lazy usage"
        @change="onChange"
        @enter="onEnter"
      />
    </va-space>
    <h2 class="mt30 mb10">非受控模式</h2>
    <p class="mb10"
      >不传 v-model:value，用 defaultValue 指定初始值；输入、步进与精度格式化照常生效；placeholder
      只是占位提示，不能替代初值</p
    >
    <va-input-number :width="120" :default-value="5" :precision="2" />
    <h2 class="mt30 mb10">步数为小数</h2>
    <va-input-number :step="0.1" v-model:value="stepValue" />
    <h2 class="mt30 mb10">设置数值精度</h2>
    <va-input-number :min="-10" :max="10" :step="0.6" :precision="2" v-model:value="precisionValue" />
    <h2 class="mt30 mb10">格式化展示</h2>
    <va-space>
      <va-input-number
        :width="120"
        v-model:value="formatValue1"
        :formatter="(value: string | number) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
        :parser="(value: string) => Number(value.replace(/\$\s?|(,*)/g, ''))"
      />
      <va-input-number :width="120" v-model:value="formatValue2" :formatter="formatter" :parser="parser" />
    </va-space>
    <h2 class="mt30 mb10">自定义最大最小值</h2>
    <va-input-number :min="0" :max="10" v-model:value="rangeValue" />
    <h2 class="mt30 mb10">添加前缀图标 $</h2>
    <va-input-number prefix="$" v-model:value="prefixValue" />
    <h2 class="mt30 mb10">禁用</h2>
    <va-space vertical>
      <va-space align="center">disabled: <va-switch v-model:value="disabled" /></va-space>
      <va-input-number v-model:value="disabledValue" :disabled="disabled" />
    </va-space>
  </div>
</template>
