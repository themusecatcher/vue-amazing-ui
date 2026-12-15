# 评分 Rate

<GlobalElement />

_评分_

## 何时使用

- 对评价进行展示
- 对事物进行快速的评级操作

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

## 基本使用

<va-rate v-model:value="basicValue" @change="onChange" @hoverChange="onHoverChange" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
function onChange(value: number) {
  console.log('change', value)
}
function onHoverChange(value: number) {
  console.log('hover change', value)
}
</script>
<template>
  <va-rate v-model:value="value" @change="onChange" @hoverChange="onHoverChange" />
</template>
```

:::

## 文案提示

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
const tooltipsChinese = ['极差', '失望', '一般', '满意', '惊喜']
const tooltipsEnglish = ['terrible', 'bad', 'normal', 'good', 'wonderful']
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-space vertical>
    <va-space align="center">
      <va-rate v-model:value="value" :tooltips="tooltipsChinese" />
      <va-tag color="blue" :bordered="false">
        {{ tooltipsChinese[value - 1] }}
      </va-tag>
    </va-space>
    <va-space align="center">
      <va-rate
        v-model:value="value"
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
        {{ tooltipsEnglish[value - 1] }}
      </va-tag>
    </va-space>
  </va-space>
</template>
```

:::

## 禁用

<va-rate v-model:value="disabledValue" disabled />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-rate v-model:value="value" disabled />
</template>
```

:::

## 预置图标

<va-space vertical>
  <va-rate v-model:value="characterValue" character="star-outlined" :size="24" />
  <va-rate v-model:value="characterValue" character="heart-filled" :size="24" />
  <va-rate v-model:value="characterValue" character="heart-outlined" :size="24" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-space vertical>
    <va-rate v-model:value="value" character="star-outlined" :size="24" />
    <va-rate v-model:value="value" character="heart-filled" :size="24" />
    <va-rate v-model:value="value" character="heart-outlined" :size="24" />
  </va-space>
</template>
```

:::

## 半星

<va-rate v-model:value="halfValue" :size="30" allow-half />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-rate v-model:value="value" :size="30" allow-half />
</template>
```

:::

## 自定义字符

<va-space vertical>
  <va-rate v-model:value="customCharacterValue" character="好" :size="32" allow-half />
  <va-rate v-model:value="customCharacterValue" character="A" :size="48" allow-half />
  <va-rate v-model:value="customCharacterValue" :size="32" allow-half>
    <template #character>
      <ThunderboltFilled />
    </template>
  </va-rate>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { ThunderboltFilled } from '@ant-design/icons-vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-space vertical>
    <va-rate v-model:value="value" character="好" :size="32" allow-half />
    <va-rate v-model:value="value" character="A" :size="48" allow-half />
    <va-rate v-model:value="value" :size="32" allow-half>
      <template #character>
        <ThunderboltFilled />
      </template>
    </va-rate>
  </va-space>
</template>
```

:::

## 自定义颜色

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { LikeFilled, FireFilled } from '@ant-design/icons-vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-space vertical>
    <va-rate v-model:value="value" color="#1677FF" :size="32" allow-half />
    <va-rate v-model:value="value" color="#ff6900" :size="32" allow-half>
      <template #character>
        <LikeFilled />
      </template>
    </va-rate>
    <va-rate v-model:value="value" color="#d4380d" :size="32" allow-half>
      <template #character>
        <FireFilled />
      </template>
    </va-rate>
  </va-space>
</template>
```

:::

## 自定义间距

<va-rate v-model:value="gapValue" :size="32" :gap="16" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-rate v-model:value="value" :size="32" :gap="16" />
</template>
```

:::

## 自定义 star 总数

<va-rate v-model:value="countValue" :size="32" :count="10" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref(3)
watchEffect(() => {
  console.log('value', value.value)
})
</script>
<template>
  <va-rate v-model:value="value" :size="32" :count="10" />
</template>
```

:::

## 评分配置器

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
    <va-flex gap="small" vertical> effect：<va-select :options="characterOptions" v-model:value="state.character" /> </va-flex>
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

::: details Show Code

```vue
<script setup lang="ts">
import { ref, reactive } from 'vue'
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
const value = ref(3)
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
</script>
<template>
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
      <va-flex gap="small" vertical> effect：<va-select :options="characterOptions" v-model:value="state.character" /> </va-flex>
    </va-col>
    <va-col :span="6" v-if="state.character === 'custom-character'">
      <va-flex gap="small" vertical>
        character:<va-input v-model:value="state.customCharacter" placeholder="customCharacter" />
      </va-flex>
    </va-col>
  </va-row>
  <va-badge :value="value" style="margin-top: 30px">
    <va-rate
      v-bind="state"
      :character="state.character === 'custom-character' ? state.customCharacter : state.character"
      v-model:value="value"
    />
  </va-badge>
</template>
```

:::

## APIs

> **受控 / 非受控**：传入 `v-model:value` 即受控，组件只经 `update:value` 上报；不传时由组件自持，可用 `defaultValue` 指定初值。两者同时传时以 `value` 为准。

### Rate Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| allowClear | 是否允许再次点击后清除 | boolean | true |
| allowHalf | 是否允许半选 | boolean | false |
| count | `star` 总数 | number | 5 |
| character | 字符或图标，预置四种图标 | 'star-outlined' &#124; 'star-filled' &#124; 'heart-outlined' &#124; 'heart-filled' &#124; string | 'star-filled' |
| size | 字符大小，单位 `px` | number | 20 |
| color | 字符选中颜色 | string | '#fadb14' |
| gap | 字符间距，单位 `px` | number | 8 |
| disabled | 只读，无法进行交互 | boolean | false |
| tooltips | 自定义每项的提示信息 | string[] | [] |
| tooltipProps | `Tooltip` 组件属性配置，参考 [Tooltip Props](./tooltip.md#tooltip-props) | [TooltipProps](./tooltip.md#tooltip-props) | {} |
| value <va-tag color="cyan">v-model</va-tag> | 当前评分，取值 `0,1,2,3...`（`0` 为未评分）；传入即受控，不传时组件自持（可用 `defaultValue` 指定初值，缺省为 `0`） | number | undefined |
| defaultValue | 非受控初始值，未绑 `v-model:value` 时生效 | number | undefined |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| character | 自定义字符或图标 | v-slot:character="{ value }" |
| tooltip | 自定义每项的提示信息 | v-slot:tooltip="{ tooltip, value }" |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| change | 选择时的回调 | (value: number) => void |
| hoverChange | 鼠标经过时数值变化的回调 | (value: number) => void |
