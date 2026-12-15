# 文本域 Textarea

<GlobalElement />

_用于多行输入_

## 何时使用

- 需要文本域输入较多内容时

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
// 每个演示用例独立绑定值：共用一个 ref 会让任意一处输入同步到页面上所有文本域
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

## 基本使用

::: tip `.lazy` 默认情况下，`v-model` 会在每次 `input` 事件后更新数据 (`IME` 拼字阶段的状态例外)。你可以添加 `lazy` 修饰符来改为在每次 `change` 事件后更新数据

```vue
<!-- 在 "change" 事件后同步更新而不是 "input" -->
<va-textarea v-model:value.lazy="msg" />
```

:::

<va-space vertical :width="360">
  <va-textarea v-model:value="value" placeholder="Basic usage rows 2" :rows="2" @change="onChange" @enter="onEnter" />
  <va-textarea
    v-model:value.lazy="lazyValue"
    placeholder="Lazy usage rows 2"
    :rows="2"
    @change="onChange"
    @enter="onEnter"
  />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref('')
const lazyValue = ref('')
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
  <va-space vertical :width="360">
    <va-textarea v-model:value="value" placeholder="Basic usage rows 2" :rows="2" @change="onChange" @enter="onEnter" />
    <va-textarea
      v-model:value.lazy="lazyValue"
      placeholder="Lazy usage rows 2"
      :rows="2"
      @change="onChange"
      @enter="onEnter"
    />
  </va-space>
</template>
```

:::

## 非受控模式

_不传 `v-model:value`，用 `defaultValue` 指定初始值；输入、清除与字数提示照常生效；`placeholder` 只是占位提示，不能替代初值_

<br/>

<va-textarea :width="200" default-value="非受控初值" allow-clear show-count placeholder="default value" />

::: details Show Code

```vue
<template>
  <va-textarea :width="200" default-value="非受控初值" allow-clear show-count placeholder="default value" />
</template>
```

:::

## 适应文本高度的文本域

<va-textarea
  :width="360"
  v-model:value="autoSizeValue"
  placeholder="Autosize height based on content lines"
  auto-size
/>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const autoSizeValue = ref('')
</script>
<template>
  <va-textarea :width="360" v-model:value="autoSizeValue" placeholder="Autosize height based on content lines" auto-size />
</template>
```

:::

## 自定义行数

<va-textarea
  :width="360"
  v-model:value="minMaxRowsValue"
  placeholder="Autosize height with minimum and maximum number of lines"
  :auto-size="{ minRows: 2, maxRows: 5 }"
/>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const minMaxRowsValue = ref('')
</script>
<template>
  <va-textarea
    :width="360"
    v-model:value="minMaxRowsValue"
    placeholder="Autosize height with minimum and maximum number of lines"
    :auto-size="{ minRows: 2, maxRows: 5 }"
  />
</template>
```

:::

## 带清除图标

<va-textarea :width="360" v-model:value="clearValue" placeholder="textarea with clear icon" allow-clear />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const clearValue = ref('')
</script>
<template>
  <va-textarea :width="360" v-model:value="clearValue" placeholder="textarea with clear icon" allow-clear />
</template>
```

:::

## 带数字提示

<va-textarea :width="360" v-model:value="countValue" placeholder="textarea with show count" show-count :maxlength="10" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const countValue = ref('')
</script>
<template>
  <va-textarea :width="360" v-model:value="countValue" placeholder="textarea with show count" show-count :maxlength="10" />
</template>
```

:::

## 禁用

<va-textarea :width="360" v-model:value="disabledValue" placeholder="disabled textarea" disabled />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const disabledValue = ref('')
</script>
<template>
  <va-textarea :width="360" v-model:value="disabledValue" placeholder="disabled textarea" disabled />
</template>
```

:::

## APIs

### Textarea Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 文本域宽度，单位 `px` | string &#124; number | '100%' |
| allowClear | 可以点击清除图标删除内容 | boolean | false |
| autoSize | 自适应内容高度 | boolean &#124; {minRows\?: number, maxRows?: number} | false |
| disabled | 是否禁用 | boolean | false |
| placeholder | 文本域输入的占位符 | string | undefined |
| maxlength | 文字最大长度 | number | undefined |
| showCount | 是否展示字数 | boolean | false |
| value <va-tag color="cyan">v-model</va-tag> | 文本域内容；传入即受控，不传时组件自持（可用 `defaultValue` 指定初值） | string | undefined |
| defaultValue | 非受控初始值，未绑 `v-model:value` 时生效 | string | undefined |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| change | 文本域内容变化时的回调 | (e: Event) => void |
| enter | 按下回车的回调 | (e: KeyboardEvent) => void |
| compositionstart | 使用文本合成系统即输入法编辑器开始新的输入时的回调 | (e: CompositionEvent) => void |
| compositionend | 当文本段落的组成完成或取消时触发的回调 | (e: CompositionEvent) => void |
| focus | 文本域获取焦点时的回调，`relatedTarget` 为失去焦点的元素 | (e: FocusEvent) => void |
| blur | 文本域失焦的回调，`relatedTarget` 为获得焦点的元素 | (e: FocusEvent) => void |

## Methods

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| focus | 获取文本域焦点 | () => void |
| blur | 使文本域失去焦点 | () => void |
