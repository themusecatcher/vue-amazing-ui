# 步骤条 Steps

<GlobalElement />

_引导用户按照流程完成任务的导航条_

## 何时使用

- 当任务复杂或者存在先后关系时，将其分解成一系列步骤，从而简化任务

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
  }
])
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicCurrent = ref(2)
const placementCurrent = ref(2)
const miniCurrent = ref(2)
const verticalCurrent = ref(2)
const dotCurrent = ref(2)
const clickableCurrent = ref(2)
const configCurrent = ref(2)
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
const size = ref('small')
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
const place = ref('bottom')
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
  current: 2
})
</script>

## 基本使用

<va-steps :items="stepsItems" :current="basicCurrent" @change="onChange" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { StepsItem } from 'vue-amazing-ui'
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
  }
])
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
function onChange(index: number) {
  // 父组件获取切换后的选中步骤
  console.log('change', index)
}
</script>
<template>
  <va-steps :items="stepsItems" :current="current" @change="onChange" />
</template>
```

:::

## 标签放置位置

<va-flex vertical>
  <va-radio-group :options="placeOptions" v-model:value="place" button button-style="solid" />
  <va-steps :items="stepsItems" :label-placement="place" :current="placementCurrent" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { StepsItem } from 'vue-amazing-ui'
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
  }
])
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
const place = ref('bottom')
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
</script>
<template>
  <va-flex vertical>
    <va-radio-group :options="placeOptions" v-model:value="place" button button-style="solid" />
    <va-steps :items="stepsItems" :label-placement="place" :current="current" />
  </va-flex>
</template>
```

:::

## 迷你版

<va-flex vertical>
  <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
  <va-steps :items="minStepsItems" :size="size" :current="miniCurrent" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { StepsItem } from 'vue-amazing-ui'
const minStepsItems = ref<StepsItem[]>([
  {
    title: 'Step 1'
  },
  {
    title: 'Step 2'
  },
  {
    title: 'Step 3'
  }
])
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
const size = ref('small')
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
</script>
<template>
  <va-flex vertical>
    <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
    <va-steps :items="minStepsItems" :size="size" :current="current" />
  </va-flex>
</template>
```

:::

## 垂直步骤条

<va-space :gap="120">
  <va-steps :items="stepsItems" vertical :current="verticalCurrent" />
  <va-steps :items="stepsItems" vertical size="small" :current="verticalCurrent" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { StepsItem } from 'vue-amazing-ui'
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
  }
])
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
</script>
<template>
  <va-space :gap="120">
    <va-steps :items="stepsItems" vertical :current="current" />
    <va-steps :items="stepsItems" vertical size="small" :current="current" />
  </va-space>
</template>
```

:::

## 点状步骤条

<va-space vertical>
  <va-steps :items="stepsItems" dotted v-model:current="dotCurrent" />
  <va-steps :items="stepsItems" vertical dotted v-model:current="dotCurrent" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { StepsItem } from 'vue-amazing-ui'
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
  }
])
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
</script>
<template>
  <va-space vertical>
    <va-steps :items="stepsItems" dotted v-model:current="current" />
    <va-steps :items="stepsItems" vertical dotted v-model:current="current" />
  </va-space>
</template>
```

:::

## 可点击

_设置 `v-model:current` 后即可点击_

<br/>

<va-flex vertical>
  <va-space>
    <va-button @click="onPrev">Prev</va-button>
    <va-button @click="onNext">Next</va-button>
  </va-space>
  <va-steps :items="stepsItems" v-model:current="clickableCurrent" />
  <va-steps :items="stepsItems" vertical v-model:current="clickableCurrent" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { StepsItem } from 'vue-amazing-ui'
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
  }
])
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
function onPrev() {
  if (current.value > 1) {
    current.value--
  }
}
function onNext() {
  if (stepsItems.value.length >= current.value) {
    current.value++
  }
}
</script>
<template>
  <va-flex vertical>
    <va-space>
      <va-button @click="onPrev">Prev</va-button>
      <va-button @click="onNext">Next</va-button>
    </va-space>
    <va-steps :items="stepsItems" v-model:current="current" />
    <va-steps :items="stepsItems" vertical v-model:current="current" />
  </va-flex>
</template>
```

:::

## 步骤条配置器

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
<br/>
<va-steps
  :items="stepsItems"
  :size="state.size"
  :vertical="state.vertical"
  :label-placement="state.labelPlacement"
  :dotted="state.dotted"
  v-model:current="configCurrent"
/>

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref, watchEffect } from 'vue'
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
  }
])
const current = ref(2)
watchEffect(() => {
  console.log('current', current.value)
})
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
const state = reactive<StepsProps>({
  size: 'default',
  vertical: false,
  labelPlacement: 'right',
  dotted: false,
  current: 2
})
</script>
<template>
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
  <br/>
  <va-steps
    :items="stepsItems"
    :size="state.size"
    :vertical="state.vertical"
    :label-placement="state.labelPlacement"
    :dotted="state.dotted"
    v-model:current="current"
  />
</template>
```

:::

## APIs

### Steps Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| items | 步骤数组 | [StepsItem](#stepsitem-type)[] | [] |
| width | 步骤条总宽度，单位 `px` | number &#124; string | 'auto' |
| size | 步骤条大小 | 'default' &#124; 'small' | 'default' |
| vertical | 是否使用垂直步骤条，当 `vertical: true` 时，`labelPlacement` 自动设为 `right` | boolean | false |
| labelPlacement | 标签放置位置 | 'right' &#124; 'bottom' | 'right' |
| dotted | 是否使用点状步骤条，当 `dotted: true` 且 `vertical: false` 时，`labelPlacement` 将自动设为 `bottom` | boolean | false |
| current <va-tag color="cyan">v-model</va-tag> | 当前选中的步骤，设置 `v-model` 后，`Steps` 变为可点击状态。从 `1` 开始计数 | number | 1 |

### StepsItem Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| title? | 标题 | string |
| description? | 描述 | string |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| change | 点击切换步骤时触发 | (index: number) => void |
