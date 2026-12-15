# 搜索框 InputSearch

<GlobalElement />

_带搜索按钮的输入框_

## 何时使用

- 当需要输入搜索功能时

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { SearchOutlined, CompassOutlined, EnvironmentOutlined, InfoCircleOutlined } from '@ant-design/icons-vue'
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicValue = ref('')
const customButtonValue = ref('')
const sizeValue = ref('')
const clearValue = ref('')
const showCountValue = ref('')
const addonValue = ref('')
const prefixSuffixValue = ref('')
const searchingValue = ref('')
const disabledValue = ref('')
const lazyValue = ref('')
const sizeOptions = [
  {
    label: 'small',
    value: 'small'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'large',
    value: 'large'
  }
]
const size = ref('middle')
const loading = ref(true)
const disabled = ref(true)
watchEffect(() => {
  console.log('lazyValue', lazyValue.value)
})
function onChange(e: Event) {
  console.log('change', e)
}
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>

## 基本使用

::: tip `.lazy` 默认情况下，`v-model` 会在每次 `input` 事件后更新数据 (`IME` 拼字阶段的状态例外)。你可以添加 `lazy` 修饰符来改为在每次 `change` 事件后更新数据

```vue
<!-- 在 "change" 事件后同步更新而不是 "input" -->
<va-input-search v-model:value.lazy="msg" />
```

:::

<va-space gap="small" vertical :width="200">
  <va-input-search
    v-model:value="basicValue"
    placeholder="Basic search usage"
    @change="onChange"
    @search="onSearch"
  />
  <va-input-search
    v-model:value.lazy="lazyValue"
    placeholder="Lazy search usage"
    @change="onChange"
    @search="onSearch"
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
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space gap="small" vertical :width="200">
    <va-input-search v-model:value="value" placeholder="Basic search usage" @change="onChange" @search="onSearch" />
    <va-input-search v-model:value.lazy="lazyValue" placeholder="Lazy search usage" @change="onChange" @search="onSearch" />
  </va-space>
</template>
```

:::

## 非受控模式

_不传 `v-model:value`，用 `defaultValue` 指定初始值；输入、清除与搜索照常生效；`placeholder` 只是占位提示，不能替代初值_

<br/>

<va-input-search :width="200" default-value="非受控初值" allow-clear placeholder="default value" />

::: details Show Code

```vue
<template>
  <va-input-search :width="200" default-value="非受控初值" allow-clear placeholder="default value" />
</template>
```

:::

## 自定义搜索按钮

<va-space vertical>
  <va-input-search
    v-model:value="customButtonValue"
    :search-props="{ type: 'primary' }"
    placeholder="input search text"
    @search="onSearch"
  />
  <va-input-search
    v-model:value="customButtonValue"
    placeholder="input search text"
    :icon="false"
    search="Search"
    :search-props="{ type: 'primary' }"
    @search="onSearch"
  />
  <va-input-search v-model:value="customButtonValue" placeholder="input search text" @search="onSearch">
    <template #search>
      <va-button type="primary">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
    </template>
  </va-input-search>
  <va-input-search
    v-model:value="customButtonValue"
    placeholder="input search text"
    search="Search"
    :search-props="{ type: 'primary', ghost: true }"
    @search="onSearch"
  >
    <template #icon>
      <CompassOutlined />
    </template>
  </va-input-search>
  <va-input-search v-model:value="customButtonValue" placeholder="input search text" @search="onSearch">
    <template #search>
      <va-button>
        <template #icon>
          <CompassOutlined />
        </template>
        Custom
      </va-button>
    </template>
  </va-input-search>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { SearchOutlined, CompassOutlined } from '@ant-design/icons-vue'
const value = ref('')
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space vertical>
    <va-input-search
      v-model:value="value"
      :search-props="{ type: 'primary' }"
      placeholder="input search text"
      @search="onSearch"
    />
    <va-input-search
      v-model:value="value"
      placeholder="input search text"
      :icon="false"
      search="Search"
      :search-props="{ type: 'primary' }"
      @search="onSearch"
    />
    <va-input-search v-model:value="value" placeholder="input search text" @search="onSearch">
      <template #search>
        <va-button type="primary">
          <template #icon>
            <SearchOutlined />
          </template>
          Search
        </va-button>
      </template>
    </va-input-search>
    <va-input-search
      v-model:value="value"
      placeholder="input search text"
      search="Search"
      :search-props="{ type: 'primary', ghost: true }"
      @search="onSearch"
    >
      <template #icon>
        <CompassOutlined />
      </template>
    </va-input-search>
    <va-input-search v-model:value="value" placeholder="input search text" @search="onSearch">
      <template #search>
        <va-button>
          <template #icon>
            <CompassOutlined />
          </template>
          Custom
        </va-button>
      </template>
    </va-input-search>
  </va-space>
</template>
```

:::

## 三种大小

<va-space vertical>
  <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
  <va-input-search
    v-model:value="sizeValue"
    :size="size"
    :search-props="{ type: 'primary' }"
    placeholder="input search text"
    @search="onSearch"
  />
  <va-input-search
    v-model:value="sizeValue"
    :size="size"
    placeholder="input search text"
    :icon="false"
    search="Search"
    :search-props="{ type: 'primary' }"
    @search="onSearch"
  />
  <va-input-search v-model:value="sizeValue" :size="size" placeholder="input search text" @search="onSearch">
    <template #search>
      <va-button type="primary" :size="size">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
    </template>
  </va-input-search>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { SearchOutlined } from '@ant-design/icons-vue'
const value = ref('')
const sizeOptions = [
  {
    label: 'small',
    value: 'small'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'large',
    value: 'large'
  }
]
const size = ref('middle')
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space vertical>
    <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
    <va-input-search
      v-model:value="value"
      :size="size"
      :search-props="{ type: 'primary' }"
      placeholder="input search text"
      @search="onSearch"
    />
    <va-input-search
      v-model:value="value"
      :size="size"
      placeholder="input search text"
      :icon="false"
      search="Search"
      :search-props="{ type: 'primary' }"
      @search="onSearch"
    />
    <va-input-search v-model:value="value" :size="size" placeholder="input search text" @search="onSearch">
      <template #search>
        <va-button type="primary" :size="size">
          <template #icon>
            <SearchOutlined />
          </template>
          Search
        </va-button>
      </template>
    </va-input-search>
  </va-space>
</template>
```

:::

## 带清除图标

<va-space>
  <va-input-search
    v-model:value="clearValue"
    allow-clear
    placeholder="input search text"
    @search="onSearch"
  />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref('')
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space>
    <va-input-search v-model:value="value" allow-clear placeholder="input search text" @search="onSearch" />
  </va-space>
</template>
```

:::

## 带字数提示

<va-space :width="300">
  <va-input-search
    v-model:value="showCountValue"
    allow-clear
    show-count
    placeholder="input search text"
    @search="onSearch"
  />
  <va-input-search
    v-model:value="showCountValue"
    allow-clear
    show-count
    :maxlength="20"
    placeholder="input search text"
    @search="onSearch"
  />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
const value = ref('')
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space :width="300">
    <va-input-search v-model:value="value" allow-clear show-count placeholder="input search text" @search="onSearch" />
    <va-input-search
      v-model:value="value"
      allow-clear
      show-count
      :maxlength="20"
      placeholder="input search text"
      @search="onSearch"
    />
  </va-space>
</template>
```

:::

## 前置标签

<va-space :width="300">
  <va-input-search
    v-model:value="addonValue"
    addon-before="Please"
    placeholder="input search text"
    @search="onSearch"
  />
  <va-input-search
    v-model:value="addonValue"
    :search-props="{ type: 'primary' }"
    placeholder="input search text"
    @search="onSearch"
  >
    <template #addonBefore>
      <CompassOutlined />
    </template>
  </va-input-search>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { CompassOutlined } from '@ant-design/icons-vue'
const value = ref('')
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space :width="300">
    <va-input-search v-model:value="value" addon-before="Please" placeholder="input search text" @search="onSearch" />
    <va-input-search
      v-model:value="value"
      :search-props="{ type: 'primary' }"
      placeholder="input search text"
      @search="onSearch"
    >
      <template #addonBefore>
        <CompassOutlined />
      </template>
    </va-input-search>
  </va-space>
</template>
```

:::

## 前缀和后缀

<va-space :width="300">
  <va-input-search v-model:value="prefixSuffixValue" prefix="¥" suffix="元" placeholder="input search text" @search="onSearch" />
  <va-input-search v-model:value="prefixSuffixValue" placeholder="input search text" @search="onSearch">
    <template #prefix>
      <EnvironmentOutlined />
    </template>
    <template #suffix>
      <va-tooltip :max-width="150" tooltip="Extra information">
        <InfoCircleOutlined />
      </va-tooltip>
    </template>
  </va-input-search>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { EnvironmentOutlined, InfoCircleOutlined } from '@ant-design/icons-vue'
const value = ref('')
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space :width="300">
    <va-input-search v-model:value="value" prefix="¥" suffix="元" placeholder="input search text" @search="onSearch" />
    <va-input-search v-model:value="value" placeholder="input search text" @search="onSearch">
      <template #prefix>
        <EnvironmentOutlined />
      </template>
      <template #suffix>
        <va-tooltip :max-width="150" tooltip="Extra information">
          <InfoCircleOutlined />
        </va-tooltip>
      </template>
    </va-input-search>
  </va-space>
</template>
```

:::

## 搜索中

<va-space vertical>
  <va-space align="center"> Loading state:<va-switch v-model:value="loading" /> </va-space>
  <va-input-search
    v-model:value="searchingValue"
    :loading="loading"
    :search-props="{ type: 'primary' }"
    placeholder="input search text"
    @search="onSearch"
  />
  <va-input-search
    v-model:value="searchingValue"
    :loading="loading"
    placeholder="input search text"
    :icon="false"
    search="Search"
    :search-props="{ type: 'primary' }"
    @search="onSearch"
  />
  <va-input-search v-model:value="searchingValue" placeholder="input search text" @search="onSearch">
    <template #search>
      <va-button type="primary" :loading="loading">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
    </template>
  </va-input-search>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { SearchOutlined } from '@ant-design/icons-vue'
const value = ref('')
const loading = ref(true)
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space vertical>
    <va-space align="center"> Loading state:<va-switch v-model:value="loading" /> </va-space>
    <va-input-search
      v-model:value="value"
      :loading="loading"
      :search-props="{ type: 'primary' }"
      placeholder="input search text"
      @search="onSearch"
    />
    <va-input-search
      v-model:value="value"
      :loading="loading"
      placeholder="input search text"
      :icon="false"
      search="Search"
      :search-props="{ type: 'primary' }"
      @search="onSearch"
    />
    <va-input-search v-model:value="value" placeholder="input search text" @search="onSearch">
      <template #search>
        <va-button type="primary" :loading="loading">
          <template #icon>
            <SearchOutlined />
          </template>
          Search
        </va-button>
      </template>
    </va-input-search>
  </va-space>
</template>
```

:::

## 禁用

<va-space vertical>
  <va-space align="center"> Disabled state:<va-switch v-model:value="disabled" /> </va-space>
  <va-input-search v-model:value="disabledValue" :disabled="disabled" placeholder="input search text" @search="onSearch" />
  <va-input-search
    v-model:value="disabledValue"
    :disabled="disabled"
    :search-props="{ type: 'primary' }"
    placeholder="input search text"
    @search="onSearch"
  />
  <va-input-search
    v-model:value="disabledValue"
    :disabled="disabled"
    placeholder="input search text"
    :icon="false"
    search="Search"
    :search-props="{ type: 'primary' }"
    @search="onSearch"
  />
  <va-input-search v-model:value="disabledValue" :disabled="disabled" placeholder="input search text" @search="onSearch">
    <template #search>
      <va-button type="primary" :disabled="disabled">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
    </template>
  </va-input-search>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { SearchOutlined } from '@ant-design/icons-vue'
const value = ref('')
const disabled = ref(true)
watchEffect(() => {
  console.log('value', value.value)
})
function onSearch(value: string, e: MouseEvent | KeyboardEvent) {
  console.log('search', value, e)
}
</script>
<template>
  <va-space vertical>
    <va-space align="center"> Disabled state:<va-switch v-model:value="disabled" /> </va-space>
    <va-input-search v-model:value="value" :disabled="disabled" placeholder="input search text" @search="onSearch" />
    <va-input-search
      v-model:value="value"
      :disabled="disabled"
      :search-props="{ type: 'primary' }"
      placeholder="input search text"
      @search="onSearch"
    />
    <va-input-search
      v-model:value="value"
      :disabled="disabled"
      placeholder="input search text"
      :icon="false"
      search="Search"
      :search-props="{ type: 'primary' }"
      @search="onSearch"
    />
    <va-input-search v-model:value="value" :disabled="disabled" placeholder="input search text" @search="onSearch">
      <template #search>
        <va-button type="primary" :disabled="disabled">
          <template #icon>
            <SearchOutlined />
          </template>
          Search
        </va-button>
      </template>
    </va-input-search>
  </va-space>
</template>
```

:::

## APIs

### InputSearch Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 搜索框宽度，单位 `px` | string &#124; number | '100%' |
| icon | 搜索图标 | boolean | true |
| search | 搜索按钮，默认时为搜索图标 | string | undefined |
| searchProps | 设置搜索按钮的属性，参考 [Button Props](./button.md#button-props) | [ButtonProps](./button.md#button-props) | {} |
| size | 搜索框大小 | 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| allowClear | 可以点击清除图标删除搜索框内容 | boolean | false |
| addonBefore | 设置前置标签 | string | undefined |
| prefix | 前缀图标 | string | undefined |
| suffix | 后缀图标 | string | undefined |
| loading | 是否搜索中 | boolean | false |
| disabled | 是否禁用 | boolean | false |
| placeholder | 搜索框输入的占位符 | string | undefined |
| maxlength | 文本最大长度 | number | undefined |
| showCount | 是否展示字数 | boolean | false |
| value <va-tag color="cyan">v-model</va-tag> | 搜索框内容；传入即受控，不传时组件自持（可用 `defaultValue` 指定初值） | string | undefined |
| defaultValue | 非受控初始值，未绑 `v-model:value` 时生效 | string | undefined |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| icon | 自定义搜索图标 | v-slot:icon |
| search | 自定义搜索按钮 | v-slot:search |
| addonBefore | 自定义前置标签 | v-slot:addonBefore |
| prefix | 自定义前缀图标 | v-slot:prefix |
| suffix | 自定义后缀图标 | v-slot:suffix |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| change | 搜索框内容变化时的回调 | (e: Event) => void |
| search | 点击搜索或按下回车键时的回调 | (value: string, e: MouseEvent &#124; KeyboardEvent) => void |
| compositionstart | 使用文本合成系统即输入法编辑器开始新的输入时的回调 | (e: CompositionEvent) => void |
| compositionend | 当文本段落的组成完成或取消时触发的回调 | (e: CompositionEvent) => void |
| focus | 搜索框获取焦点时的回调，`relatedTarget` 为失去焦点的元素 | (e: FocusEvent) => void |
| blur | 搜索框失焦的回调，`relatedTarget` 为获得焦点的元素 | (e: FocusEvent) => void |

## Methods

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| focus | 获取搜索框焦点 | () => void |
| blur | 使搜索框失去焦点 | () => void |
