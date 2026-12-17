# 进度条 Progress

<GlobalElement />

_展示操作的当前进度_

## 何时使用

- 当需要显示操作的进度和状态时
- 当需要显示一个操作完成的百分比时

<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
import type { ProgressProps } from 'vue-amazing-ui'
const percent = ref(80)
const lineCapOptions = [
  {
    label: 'round',
    value: 'round'
  },
  {
    label: 'butt',
    value: 'butt'
  }
]
const lineCap = ref<ProgressProps['lineCap']>('butt')
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
</script>

## 基本使用

<va-progress :percent="percent" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const percent = ref(80)
</script>
<template>
  <va-progress :percent="percent" />
</template>
```

:::

## 进度圈

<va-space align="center">
  <va-progress type="circle" :percent="percent" />
  <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
  <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
const percent = ref(80)
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
</script>
<template>
  <va-space align="center">
    <va-progress type="circle" :percent="percent" />
    <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
    <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
  </va-space>
</template>
```

:::

## 完成进度条

<va-flex vertical>
  <va-progress :percent="100" />
  <va-progress type="circle" :percent="100" />
</va-flex>

::: details Show Code

```vue
<template>
  <va-flex vertical>
    <va-progress :percent="100" />
    <va-progress type="circle" :percent="100" />
  </va-flex>
</template>
```

:::

## 渐变进度条

_`strokeColor`: `{ '0%': '#108ee9', '100%': '#87d068', direction: 'right' }` 或 `{ from: '#108ee9', to: '#87d068', direction: 'right' }`_

> 渐变进度条到达 `100%` 时保留渐变、不套用成功色；完成态的文案与图标仍转为成功色。需要完成态整条变色时请改用纯色 `lineColor`。

<br/>

<va-flex vertical>
  <va-progress
    :line-color="{
      '0%': '#108ee9',
      '100%': '#87d068'
    }"
    :percent="percent"
  />
  <va-space align="center">
    <va-progress
      type="circle"
      :line-color="{
        '0%': '#108ee9',
        '100%': '#87d068'
      }"
      :percent="percent"
    />
    <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
    <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
  </va-space>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
const percent = ref(80)
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
</script>
<template>
  <va-flex vertical>
    <va-progress
      :line-color="{
        '0%': '#108ee9',
        '100%': '#87d068'
      }"
      :percent="percent"
    />
    <va-space align="center">
      <va-progress
        type="circle"
        :line-color="{
          '0%': '#108ee9',
          '100%': '#87d068'
        }"
        :percent="percent"
      />
      <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
      <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
    </va-space>
  </va-flex>
</template>
```

:::

## 自定义样式

<va-flex vertical>
  <va-progress
    style="--va-success-color: #ff6900"
    :line-size="24"
    :line-color="{
      '0%': '#108ee9',
      '100%': '#87d068',
      direction: 'left'
    }"
    :info-size="24"
    :percent="percent"
  />
  <va-space align="center">
    <va-progress
      style="--va-success-color: #ff6900"
      type="circle"
      :width="180"
      :line-size="14"
      :line-color="{
        '0%': '#108ee9',
        '100%': '#87d068',
        direction: 'left'
      }"
      :info-size="28"
      :percent="percent"
    />
    <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
    <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
  </va-space>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
const percent = ref(80)
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
</script>
<template>
  <va-flex vertical>
    <va-progress
      style="--va-success-color: #ff6900"
      :line-size="24"
      :line-color="{
        '0%': '#108ee9',
        '100%': '#87d068',
        direction: 'left'
      }"
      :info-size="24"
      :percent="percent"
    />
    <va-space align="center">
      <va-progress
        style="--va-success-color: #ff6900"
        type="circle"
        :width="180"
        :line-size="14"
        :line-color="{
          '0%': '#108ee9',
          '100%': '#87d068',
          direction: 'left'
        }"
        :info-size="28"
        :percent="percent"
      />
      <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
      <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
    </va-space>
  </va-flex>
</template>
```

:::

## 自定义边缘形状

<va-flex vertical>
  <va-radio-group :options="lineCapOptions" v-model:value="lineCap" button button-style="solid" />
  <va-progress
    :line-size="20"
    :line-color="{
      '0%': 'white',
      '100%': 'pink'
    }"
    :line-cap="lineCap"
    :info-size="20"
    :percent="percent"
  />
  <va-space align="center">
    <va-progress
      type="circle"
      :width="160"
      :line-size="12"
      :line-color="{
        '0%': '#e3f2fd',
        '100%': '#2080f0'
      }"
      :line-cap="lineCap"
      :info-size="24"
      :percent="percent"
    />
    <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
    <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
  </va-space>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
import type { ProgressProps } from 'vue-amazing-ui'
const percent = ref(80)
const lineCapOptions = [
  {
    label: 'round',
    value: 'round'
  },
  {
    label: 'butt',
    value: 'butt'
  }
]
const lineCap = ref<ProgressProps['lineCap']>('butt')
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
</script>
<template>
  <va-flex vertical>
    <va-radio-group :options="lineCapOptions" v-model:value="lineCap" button button-style="solid" />
    <va-progress
      :line-size="20"
      :line-color="{
        '0%': 'white',
        '100%': 'pink'
      }"
      :line-cap="lineCap"
      :info-size="20"
      :percent="percent"
    />
    <va-space align="center">
      <va-progress
        type="circle"
        :width="160"
        :line-size="12"
        :line-color="{
          '0%': '#e3f2fd',
          '100%': '#2080f0'
        }"
        :line-cap="lineCap"
        :info-size="24"
        :percent="percent"
      />
      <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
      <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
    </va-space>
  </va-flex>
</template>
```

:::

## 自定义文字

<va-flex vertical>
  <va-progress
    :line-size="20"
    :info-size="20"
    :percent="percent"
    :format="(percent: number) => `$${percent}`"
    success="Done"
  />
  <va-progress style="--va-success-color: #d48806" :line-size="20" :info-size="20" :percent="percent">
    <template #format="{ percent }">
      <span style="color: #d4380d">{{ percent }}%</span>
    </template>
    <template #success>
      <span style="color: #d48806">Bingo</span>
    </template>
  </va-progress>
  <va-space align="center">
    <va-progress
      type="circle"
      :width="160"
      :line-size="12"
      :info-size="24"
      :percent="percent"
      :format="(percent: number) => `${percent} Days`"
      success="Done"
    />
    <va-progress style="--va-success-color: #d48806" type="circle" :width="160" :line-size="12" :info-size="24" :percent="percent">
      <template #format="{ percent }">
        <span style="color: #d4380d">{{ percent }}%</span>
      </template>
      <template #success>
        <span style="color: #d48806">Bingo</span>
      </template>
    </va-progress>
    <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
    <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
  </va-space>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
const percent = ref(80)
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
</script>
<template>
  <va-flex vertical>
    <va-progress
      :line-size="20"
      :info-size="20"
      :percent="percent"
      :format="(percent: number) => `$${percent}`"
      success="Done"
    />
    <va-progress style="--va-success-color: #d48806" :line-size="20" :info-size="20" :percent="percent">
      <template #format="{ percent }">
        <span style="color: #d4380d">{{ percent }}%</span>
      </template>
      <template #success>
        <span style="color: #d48806">Bingo</span>
      </template>
    </va-progress>
    <va-space align="center">
      <va-progress
        type="circle"
        :width="160"
        :line-size="12"
        :info-size="24"
        :percent="percent"
        :format="(percent: number) => `${percent} Days`"
        success="Done"
      />
      <va-progress
        style="--va-success-color: #d48806"
        type="circle"
        :width="160"
        :line-size="12"
        :info-size="24"
        :percent="percent"
      >
        <template #format="{ percent }">
          <span style="color: #d4380d">{{ percent }}%</span>
        </template>
        <template #success>
          <span style="color: #d48806">Bingo</span>
        </template>
      </va-progress>
      <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
      <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
    </va-space>
  </va-flex>
</template>
```

:::

## APIs

### Progress Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 进度条宽度，单位 `px`；`type: 'line'` 时，为进度条宽度，默认值 `'100%'`；`type: 'circle'` 时，为进度圈宽高，默认值 `120` | string &#124; number | undefined |
| percent | 当前进度百分比 | number | 0 |
| lineSize | 进度条的尺寸，单位 `px`；`type: 'line'` 时，为进度条线高，默认值 `8`；`type: 'circle'` 时，单位是进度圈画布宽度的百分比，默认值 `6` | number | undefined |
| lineColor | 进度条的色彩，支持纯色或渐变；进度圈时 `direction: 'left'` 为逆时针，`direction: 'right'` 为顺时针 | string &#124; [ProgressGradient](#progressgradient-type) | undefined |
| lineCap | 进度条边缘的形状 | 'round' &#124; 'butt' | 'round' |
| showInfo | 是否显示进度数值或状态图标 | boolean | true |
| infoSize | 进度数值或状态图标的尺寸，单位 `px`；`type: 'line'` 时，默认值 `14`；`type: 'circle'` 时，默认值 `24` | number | undefined |
| success | 进度完成时的信息 | string | undefined |
| format | 内容的模板函数 | (percent: number) => (string &#124; number) | (percent: number) => percent + '%' |
| type | 进度条类型 | 'line' &#124; 'circle' | 'line' |

### ProgressGradient Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| '0%'? | 起始值 | string |
| '100%'? | 终点值 | string |
| from? | 起始值 | string |
| to? | 终点值 | string |
| direction? | 渐变方向，默认 `'right'` | 'right' &#124; 'left' |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| success | 自定义进度完成时的信息 | v-slot:success |
| format | 自定义格式化内容 | v-slot:format="{ percent }" |
