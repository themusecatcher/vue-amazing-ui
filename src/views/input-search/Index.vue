<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { InputSearchProps } from 'vue-amazing-ui'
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
const size = ref<InputSearchProps['size']>('middle')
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
        {{ '<va-input-search v-model:value.lazy="msg" />' }}
      </va-alert>
      <va-input-search
        :width="200"
        v-model:value="basicValue"
        placeholder="Basic search usage"
        @change="onChange"
        @search="onSearch"
      />
      <va-input-search
        :width="200"
        v-model:value.lazy="lazyValue"
        placeholder="Lazy search usage"
        @change="onChange"
        @search="onSearch"
      />
    </va-space>
    <h2 class="mt30 mb10">非受控模式</h2>
    <p class="mb10"
      >不传 v-model:value，用 defaultValue 指定初始值；输入、清除与搜索照常生效；placeholder
      只是占位提示，不能替代初值</p
    >
    <va-input-search :width="200" default-value="非受控初值" allow-clear placeholder="default value" />
    <h2 class="mt30 mb10">自定义搜索按钮</h2>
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
    <h2 class="mt30 mb10">三种大小</h2>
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
    <h2 class="mt30 mb10">带清除图标</h2>
    <va-space>
      <va-input-search v-model:value="clearValue" allow-clear placeholder="input search text" @search="onSearch" />
    </va-space>
    <h2 class="mt30 mb10">带字数提示</h2>
    <va-space :width="300">
      <va-input-search v-model:value="showCountValue" show-count placeholder="input search text" @search="onSearch" />
      <va-input-search
        v-model:value="showCountValue"
        allow-clear
        show-count
        :maxlength="20"
        placeholder="input search text"
        @search="onSearch"
      />
    </va-space>
    <h2 class="mt30 mb10">前置标签</h2>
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
    <h2 class="mt30 mb10">前缀和后缀</h2>
    <va-space :width="300">
      <va-input-search
        v-model:value="prefixSuffixValue"
        prefix="¥"
        suffix="RMB"
        placeholder="input search text"
        @search="onSearch"
      />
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
    <h2 class="mt30 mb10">搜索中</h2>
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
    <h2 class="mt30 mb10">禁用</h2>
    <va-space vertical>
      <va-space align="center"> Disabled state:<va-switch v-model:value="disabled" /> </va-space>
      <va-input-search
        v-model:value="disabledValue"
        :disabled="disabled"
        placeholder="input search text"
        @search="onSearch"
      />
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
      <va-input-search
        v-model:value="disabledValue"
        :disabled="disabled"
        placeholder="input search text"
        @search="onSearch"
      >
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
  </div>
</template>
