<script setup lang="ts">
import { ref, watchEffect } from 'vue'
// 每个演示用例独立绑定值：共用一个 ref 会让任意一处输入同步到所有文本域
const value = ref('')
const lazyValue = ref('')
const autoSizeValue = ref('')
const minMaxRowsValue = ref('')
const clearValue = ref('')
const countValue = ref('')
const disabledValue = ref('')
watchEffect(() => {
  console.log('value', value.value)
})
watchEffect(() => {
  console.log('lazyValue', lazyValue.value)
})
function onChange(e: Event) {
  console.log('change', e)
}
function onEnter(e: KeyboardEvent) {
  console.log('enter', e)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-space vertical>
      <va-alert type="info">
        .lazy:
        <br />
        默认情况下，v-model 会在每次 input 事件后更新数据 (IME 拼字阶段的状态例外)。
        <br />
        你可以添加 lazy 修饰符来改为在每次 change 事件后更新数据：
        <br />
        {{ '<va-textarea v-model:value.lazy="msg" />' }}
      </va-alert>
      <va-textarea
        v-model:value="value"
        placeholder="Basic usage rows 2"
        :rows="2"
        @change="onChange"
        @enter="onEnter"
      />
      <va-textarea
        v-model:value.lazy="lazyValue"
        placeholder="Lazy usage rows 2"
        :rows="2"
        @change="onChange"
        @enter="onEnter"
      />
    </va-space>
    <h2 class="mt30 mb10">非受控模式</h2>
    <p class="mb10"
      >不传 v-model:value，用 defaultValue 指定初始值；输入、清除与字数提示照常生效；placeholder
      只是占位提示，不能替代初值</p
    >
    <va-textarea :width="200" default-value="非受控初值" allow-clear show-count placeholder="default value" />
    <h2 class="mt30 mb10">适应文本高度的文本域</h2>
    <va-textarea
      :width="360"
      v-model:value="autoSizeValue"
      placeholder="Autosize height based on content lines"
      auto-size
    />
    <h2 class="mt30 mb10">自定义行数</h2>
    <va-textarea
      :width="360"
      v-model:value="minMaxRowsValue"
      placeholder="Autosize height with minimum and maximum number of lines"
      :auto-size="{ minRows: 2, maxRows: 5 }"
    />
    <h2 class="mt30 mb10">带清除图标</h2>
    <va-textarea :width="360" v-model:value="clearValue" placeholder="textarea with clear icon" allow-clear />
    <h2 class="mt30 mb10">带数字提示</h2>
    <va-textarea
      :width="360"
      v-model:value="countValue"
      placeholder="textarea with show count"
      show-count
      :maxlength="10"
    />
    <h2 class="mt30 mb10">禁用</h2>
    <va-textarea :width="360" v-model:value="disabledValue" placeholder="disabled textarea" disabled />
  </div>
</template>
