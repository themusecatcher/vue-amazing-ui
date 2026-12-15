# 徽标 Badge

<GlobalElement />

_图标右上角的圆形徽标数字或文本前的状态小圆点_

## 何时使用

- 一般出现在通知图标或头像的右上角，用于显示需要处理的消息条数，通过醒目视觉形式吸引用户处理

<script setup lang="ts">
import { ref } from 'vue'
import { ClockCircleOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
const value = ref(5)
const dot = ref(true)
const colors = [
  'pink',
  'red',
  'yellow',
  'orange',
  'cyan',
  'green',
  'blue',
  'purple',
  'geekblue',
  'magenta',
  'volcano',
  'gold',
  'lime'
]
function decline() {
  if (value.value >= 1) {
    value.value--
  }
}
function increase() {
  value.value++
}
</script>

## 基本使用

<va-space>
  <va-badge :value="5">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge :value="0" show-zero>
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge>
    <template #value>
      <ClockCircleOutlined style="color: #f5222d" />
    </template>
    <va-avatar shape="square" size="large" />
  </va-badge>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ClockCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space>
    <va-badge :value="5">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge :value="0" show-zero>
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge>
      <template #value>
        <ClockCircleOutlined style="color: #f5222d" />
      </template>
      <va-avatar shape="square" size="large" />
    </va-badge>
  </va-space>
</template>
```

:::

## 独立使用

<va-space>
  <va-badge :value="25" />
  <va-badge
    :value="4"
    :value-style="{
      backgroundColor: '#fff',
      color: '#999',
      boxShadow: '0 0 0 1px #d9d9d9 inset'
    }"
  />
  <va-badge :value="109" :value-style="{ backgroundColor: '#52c41a' }" />
</va-space>

::: details Show Code

```vue
<template>
  <va-space>
    <va-badge :value="25" />
    <va-badge
      :value="4"
      :value-style="{
        backgroundColor: '#fff',
        color: '#999',
        boxShadow: '0 0 0 1px #d9d9d9 inset'
      }"
    />
    <va-badge :value="109" :value-style="{ backgroundColor: '#52c41a' }" />
  </va-space>
</template>
```

:::

## 封顶数字

<va-space gap="large">
  <va-badge :value="99">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge :value="100">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge :value="99" :max="10">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge :value="1000" :max="999">
    <va-avatar shape="square" size="large" />
  </va-badge>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="large">
    <va-badge :value="99">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge :value="100">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge :value="99" :max="10">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge :value="1000" :max="999">
      <va-avatar shape="square" size="large" />
    </va-badge>
  </va-space>
</template>
```

:::

## 自定义内容

<va-space gap="large">
  <va-badge value="hello" :value-style="{ backgroundColor: '#1677FF' }">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge>
    <template #value>
      <span class="badge-value">world</span>
    </template>
    <va-avatar shape="square" size="large" />
  </va-badge>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="large">
    <va-badge value="hello" :value-style="{ backgroundColor: '#1677FF' }">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge>
      <template #value>
        <span class="badge-value">world</span>
      </template>
      <va-avatar shape="square" size="large" />
    </va-badge>
  </va-space>
</template>
<style lang="less" scoped>
.badge-value {
  display: inline-block;
  line-height: 20px;
  padding: 0 6px;
  background-color: #FAAD14;
  color: #FFF;
  border-radius: 10px;
  box-shadow: 0 0 0 1px #ffffff;
}
</style>
```

:::

## 自定义徽标样式

<va-space gap="large">
  <va-badge :value="99" :value-style="{ backgroundColor: 'magenta' }">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge value="hello" :value-style="{ backgroundColor: 'gold' }">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge dot :value-style="{ width: '10px', height: '10px', backgroundColor: 'purple' }">
    <va-avatar shape="square" size="large" />
  </va-badge>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="large">
    <va-badge :value="99" :value-style="{ backgroundColor: 'magenta' }">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge value="hello" :value-style="{ backgroundColor: 'gold' }">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge dot :value-style="{ width: '10px', height: '10px', backgroundColor: 'purple' }">
      <va-avatar shape="square" size="large" />
    </va-badge>
  </va-space>
</template>
```

:::

## 徽标偏移

<va-space gap="large">
  <va-badge value="9" :offset="[-20, 10]">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge dot :offset="[-15, 10]">
    <va-avatar shape="square" size="large" />
  </va-badge>
  <va-badge dot status="success" :offset="['-50%', '30%']">
    <va-avatar shape="square" size="large" />
  </va-badge>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="large">
    <va-badge value="9" :offset="[-20, 10]">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge dot :offset="[-15, 10]">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-badge dot status="success" :offset="['-50%', '30%']">
      <va-avatar shape="square" size="large" />
    </va-badge>
  </va-space>
</template>
```

:::

## 小红点

<va-badge dot>
  <a href="#">Link something</a>
</va-badge>

::: details Show Code

```vue
<template>
  <va-badge dot>
    <a href="#">Link something</a>
  </va-badge>
</template>
```

:::

## 状态点

<va-space>
  <va-badge status="success" ripple />
  <va-badge status="error" ripple />
  <va-badge status="default" ripple />
  <va-badge status="processing" ripple />
  <va-badge status="warning" ripple />
</va-space>
<br/>
<va-space style="margin-top: 10px;" vertical>
  <va-badge status="success" text="Success" />
  <va-badge status="error" text="Error" />
  <va-badge status="default" text="Default" />
  <va-badge status="processing" text="Processing" />
  <va-badge status="warning" text="warning" />
</va-space>

::: details Show Code

```vue
<template>
  <va-space>
    <va-badge status="success" ripple />
    <va-badge status="error" ripple />
    <va-badge status="default" ripple />
    <va-badge status="processing" ripple />
    <va-badge status="warning" ripple />
  </va-space>
  <br/>
  <va-space style="margin-top: 10px;" vertical>
    <va-badge status="success" text="Success" />
    <va-badge status="error" text="Error" />
    <va-badge status="default" text="Default" />
    <va-badge status="processing" text="Processing" />
    <va-badge status="warning" text="warning" />
  </va-space>
</template>
```

:::

## 动态

_数值变化时数字逐位上下滚动，隐藏前保留最后一次展示的数值_

<br/>

<va-flex vertical>
  <va-space gap="large" align="center">
    <va-badge :value="value">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-button @click="decline">
      <MinusOutlined />
    </va-button>
    <va-button @click="increase">
      <PlusOutlined />
    </va-button>
  </va-space>
  <va-space gap="large" align="center">
    <va-badge :dot="dot">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <va-switch v-model:value="dot" />
  </va-space>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
const value = ref(5)
const dot = ref(true)
function decline() {
  if (value.value >= 1) {
    value.value--
  }
}
function increase() {
  value.value++
}
</script>
<template>
  <va-flex vertical>
    <va-space gap="large" align="center">
      <va-badge :value="value">
        <va-avatar shape="square" size="large" />
      </va-badge>
      <va-button @click="decline">
        <MinusOutlined />
      </va-button>
      <va-button @click="increase">
        <PlusOutlined />
      </va-button>
    </va-space>
    <va-space gap="large" align="center">
      <va-badge :dot="dot">
        <va-avatar shape="square" size="large" />
      </va-badge>
      <va-switch v-model:value="dot" />
    </va-space>
  </va-flex>
</template>
```

:::

## 自定义悬浮状态点的显示文字

<va-badge :value="5" title="Custom hover text">
  <va-avatar shape="square" size="large" />
</va-badge>

::: details Show Code

```vue
<template>
  <va-badge :value="5" title="Custom hover text">
    <va-avatar shape="square" size="large" />
  </va-badge>
</template>
```

:::

## 多彩徽标

### Presets

<va-space>
  <va-badge v-for="color in colors" :key="color" :color="color" :text="color" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
const colors = [
  'pink',
  'red',
  'yellow',
  'orange',
  'cyan',
  'green',
  'blue',
  'purple',
  'geekblue',
  'magenta',
  'volcano',
  'gold',
  'lime'
]
</script>
<template>
  <va-space>
    <va-badge v-for="color in colors" :key="color" :color="color" :text="color" />
  </va-space>
</template>
```

:::

### Custom

<va-space>
  <va-badge color="#f50" text="#f50" />
  <va-badge color="#2db7f5" text="#2db7f5" />
  <va-badge color="#87d068" text="#87d068" />
  <va-badge color="#108ee9" text="#108ee9" />
</va-space>

::: details Show Code

```vue
<template>
  <va-space>
    <va-badge color="#f50" text="#f50" />
    <va-badge color="#2db7f5" text="#2db7f5" />
    <va-badge color="#87d068" text="#87d068" />
    <va-badge color="#108ee9" text="#108ee9" />
  </va-space>
</template>
```

:::

<style lang="less" scoped>
.badge-value {
  display: inline-block;
  line-height: 20px;
  padding: 0 6px;
  background-color: #FAAD14;
  color: #FFF;
  border-radius: 10px;
  box-shadow: 0 0 0 1px #ffffff;
}
</style>

## 与浮层叠加

_徽标是装饰层（默认 `z-index: 9`），始终位于 `Tooltip` 等浮层之下_

<br/>

<va-tooltip tooltip="Vue Amazing UI">
  <va-badge :value="5">
    <va-avatar shape="square" size="large" />
  </va-badge>
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip tooltip="Vue Amazing UI">
    <va-badge :value="5">
      <va-avatar shape="square" size="large" />
    </va-badge>
  </va-tooltip>
</template>
```

:::

## APIs

### Badge Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| color | 自定义小圆点的颜色，优先级高于 `status` | [BadgePresetColor](#badgepresetcolor-type) &#124; string | undefined |
| value | 展示的数字或文字，为数字时大于 `max` 显示为 `max+`，为 `0` 时隐藏 | number &#124; string | undefined |
| max | 展示封顶的数字值 | number | 99 |
| showZero | 当数值为 `0` 时，是否展示 `Badge` | boolean | false |
| dot | 不展示数字，只有一个小红点 | boolean | false |
| offset | 设置状态点的位置偏移，距默认位置左侧、上方的偏移量 `[x, y]: [水平偏移, 垂直偏移]` | [number &#124; string, number &#124; string] | undefined |
| status | 设置 `Badge` 为状态点 | [BadgeStatus](#badgestatus-type) | undefined |
| text | 在设置了 `status` 或 `color` 的前提下有效，设置状态点的文本 | string | undefined |
| valueStyle | 设置徽标的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| zIndex | 设置徽标的 `z-index` | number | 9 |
| title | 设置鼠标放在状态点上时显示的文字 | string | undefined |
| ripple | 是否开启涟漪动画效果 | boolean | false |

### BadgePresetColor Type

| 名称 | 值 |
| :-- | :-- |
| PresetColor | 'pink' &#124; 'red' &#124; 'yellow' &#124; 'orange' &#124; 'cyan' &#124; 'green' &#124; 'blue' &#124; 'purple' &#124; 'geekblue' &#124; 'magenta' &#124; 'volcano' &#124; 'gold' &#124; 'lime' |

### BadgeStatus Type

| 名称 | 值 |
| :-- | :-- |
| Status | 'success' &#124; 'processing' &#124; 'default' &#124; 'error' &#124; 'warning' |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义内容元素 | v-slot:default |
| value | 自定义徽标数字或文字 | v-slot:value |
