# 分段控制器 Segmented

<GlobalElement />

_分段控制器_

## 何时使用

- 用于展示多个选项并允许用户选择其中单个选项
- 当切换选中选项时，关联区域的内容会发生变化

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
import type { SegmentedProps, SegmentedOption } from 'vue-amazing-ui'
const options = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'])
const blockOptions = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly', 'Long Text Long Text Long Text'])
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

## 基本使用

<va-segmented v-model:value="basicValue" :options="options" @change="onChange" />

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SegmentedProps } from 'vue-amazing-ui'
const options = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'])
const value = ref<SegmentedProps['value']>(options[0])
const onChange = (value: string | number) => {
  console.log('change', value)
}
</script>
<template>
  <va-segmented v-model:value="value" :options="options" @change="onChange" />
</template>
```

:::

## 禁用

<va-space vertical>
  <va-segmented v-model:value="disabledValue" disabled :options="options" />
  <va-segmented v-model:value="value2" :options="optionsDisabled" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SegmentedProps, SegmentedOption } from 'vue-amazing-ui'
const options = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'])
const optionsDisabled = reactive<(string | SegmentedOption)[]>([
  'Daily',
  { label: 'Weekly', value: 'Weekly', disabled: true },
  'Monthly',
  { label: 'Quarterly', value: 'Quarterly', disabled: true },
  'Yearly'
])
const value = ref<SegmentedProps['value']>(options[0])
const value2 = ref<SegmentedProps['value']>('Daily')
</script>
<template>
  <va-space vertical>
    <va-segmented v-model:value="value" disabled :options="options" />
    <va-segmented v-model:value="value2" :options="optionsDisabled" />
  </va-space>
</template>
```

:::

## 动态加载数据

<va-space vertical>
  <va-segmented v-model:value="dynamicValue" :options="dynamicOptions" />
  <va-button type="primary" :loading="loading" :disabled="disabled" @click="loadMore">Load More</va-button>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SegmentedProps } from 'vue-amazing-ui'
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
</script>
<template>
  <va-space vertical>
    <va-segmented v-model:value="dynamicValue" :options="dynamicOptions" />
    <va-button type="primary" :loading="loading" :disabled="disabled" @click="loadMore">Load More</va-button>
  </va-space>
</template>
```

:::

## block 分段控制器

<va-segmented v-model:value="blockValue" block :options="blockOptions" />

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SegmentedProps } from 'vue-amazing-ui'
const blockOptions = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly', 'Long Text Long Text Long Text'])
const value = ref<SegmentedProps['value']>(blockOptions[0])
</script>
<template>
  <va-segmented v-model:value="value" block :options="blockOptions" />
</template>
```

:::

## 自定义渲染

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

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
import type { SegmentedProps, SegmentedOption } from 'vue-amazing-ui'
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
</template>
```

:::

## 三种大小

<va-space vertical>
  <va-segmented v-model:value="sizeValue" :options="options" size="large" />
  <va-segmented v-model:value="sizeValue" :options="options" />
  <va-segmented v-model:value="sizeValue" :options="options" size="small" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SegmentedProps } from 'vue-amazing-ui'
const options = reactive<string[]>(['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'])
const value = ref<SegmentedProps['value']>(options[0])
</script>
<template>
  <va-space vertical>
    <va-segmented v-model:value="value" :options="options" size="large" />
    <va-segmented v-model:value="value" :options="options" />
    <va-segmented v-model:value="value" :options="options" size="small" />
  </va-space>
</template>
```

:::

## APIs

> **受控 / 非受控**：传入 `v-model:value` 即受控，组件只经 `update:value` 上报；不传时由组件自持，可用 `defaultValue` 指定初值。两者同时传时以 `value` 为准。

### Segmented Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| block | 是否将宽度调整为父元素宽度，同时所有选项占据相同的宽度 | boolean | false |
| disabled | 是否禁用 | boolean | false |
| options | 选项数据 | (string &#124; number &#124; [SegmentedOption](#segmentedoption-type))[] | [] |
| size | 控件尺寸 | 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| value <va-tag color="cyan">v-model</va-tag> | 当前选中的值；传入即受控，不传时组件自持（可用 `defaultValue` 指定初值） | string &#124; number | undefined |
| defaultValue | 非受控初始值，未绑 `v-model:value` 时生效 | string &#124; number | undefined |

### SegmentedOption Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| label? | 选项名 | string |
| value | 选项值 | string &#124; number |
| disabled? | 是否禁用选项 | boolean |
| payload? | 自定义数据载体 | any |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| label | 自定义选项内容 | v-slot:label="{ option, label, index, payload }" |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| change | 选项变化时的回调函数 | (value: string &#124; number) => void |
