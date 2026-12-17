# 按钮 Button

<GlobalElement />

_按钮用于开始一个即时操作_

## 何时使用

- 响应用户点击行为，触发相应的业务逻辑

<script setup lang="ts">
import { ref, h } from 'vue'
import { SearchOutlined, DownloadOutlined, CrownOutlined } from '@ant-design/icons-vue'
const disabled = ref(true)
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
const customLoading = ref(false)
const loading = ref(true)
const loadingOptions = [
  {
    label: 'static',
    value: 'static'
  },
  {
    label: 'dynamic',
    value: 'dynamic'
  }
]
const loadingType = ref('dynamic')
function onClick(e: Event) {
  console.log('click', e)
}
</script>

## 按钮类型

_七种类型_

<br/>

<va-space>
  <va-button @click="onClick">Default Button</va-button>
  <va-button type="reverse">Reverse Button</va-button>
  <va-button type="primary">Primary Button</va-button>
  <va-button type="danger">Danger Button</va-button>
  <va-button type="dashed">Dashed Button</va-button>
  <va-button type="text">Text Button</va-button>
  <va-button type="link">Link Button</va-button>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
function onClick(e: Event) {
  console.log('click', e)
}
</script>
<template>
  <va-space>
    <va-button @click="onClick">Default Button</va-button>
    <va-button type="reverse">Reverse Button</va-button>
    <va-button type="primary">Primary Button</va-button>
    <va-button type="danger">Danger Button</va-button>
    <va-button type="dashed">Dashed Button</va-button>
    <va-button type="text">Text Button</va-button>
    <va-button type="link">Link Button</va-button>
  </va-space>
</template>
```

:::

## 按钮形状 & 图标

<va-space vertical>
  <va-space>
    <va-tooltip tooltip="search">
      <va-button type="primary" shape="circle" :icon="h(SearchOutlined)" />
    </va-tooltip>
    <va-button type="primary" shape="circle">A</va-button>
    <va-button type="primary" shape="round" :icon="h(SearchOutlined)">
      Search
    </va-button>
    <va-tooltip tooltip="search">
      <va-button type="primary" shape="round" :icon="h(SearchOutlined)" />
    </va-tooltip>
    <va-button type="primary" :icon="h(SearchOutlined)">
      Search
    </va-button>
  </va-space>
  <va-space>
    <va-tooltip tooltip="search">
      <va-button href="https://themusecatcher.blog.csdn.net" target="_blank">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-tooltip tooltip="search">
      <va-button shape="circle">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-button>
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
    <va-tooltip tooltip="search">
      <va-button shape="round">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-tooltip tooltip="search">
      <va-button type="dashed" shape="circle">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-button type="dashed">
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
  </va-space>
  <va-space>
    <va-tooltip tooltip="download">
      <va-button type="primary">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-tooltip tooltip="download">
      <va-button type="primary" shape="circle">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-button type="primary" shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
    <va-tooltip tooltip="download">
      <va-button type="primary" shape="round">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
    </va-tooltip>
    <va-button type="primary">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
  </va-space>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { h } from 'vue'
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space vertical>
    <va-space>
      <va-tooltip tooltip="search">
        <va-button type="primary" shape="circle" :icon="h(SearchOutlined)" />
      </va-tooltip>
      <va-button type="primary" shape="circle">A</va-button>
      <va-button type="primary" shape="round" :icon="h(SearchOutlined)"> Search </va-button>
      <va-tooltip tooltip="search">
        <va-button type="primary" shape="round" :icon="h(SearchOutlined)" />
      </va-tooltip>
      <va-button type="primary" :icon="h(SearchOutlined)"> Search </va-button>
    </va-space>
    <va-space>
      <va-tooltip tooltip="search">
        <va-button href="https://themusecatcher.blog.csdn.net" target="_blank">
          <template #icon>
            <SearchOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-tooltip tooltip="search">
        <va-button shape="circle">
          <template #icon>
            <SearchOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-button>
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
      <va-tooltip tooltip="search">
        <va-button shape="round">
          <template #icon>
            <SearchOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-tooltip tooltip="search">
        <va-button type="dashed" shape="circle">
          <template #icon>
            <SearchOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-button type="dashed">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
    </va-space>
    <va-space>
      <va-tooltip tooltip="download">
        <va-button type="primary">
          <template #icon>
            <DownloadOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-tooltip tooltip="download">
        <va-button type="primary" shape="circle">
          <template #icon>
            <DownloadOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-button type="primary" shape="round">
        <template #icon>
          <DownloadOutlined />
        </template>
        Download
      </va-button>
      <va-tooltip tooltip="download">
        <va-button type="primary" shape="round">
          <template #icon>
            <DownloadOutlined />
          </template>
        </va-button>
      </va-tooltip>
      <va-button type="primary">
        <template #icon>
          <DownloadOutlined />
        </template>
        Download
      </va-button>
    </va-space>
  </va-space>
</template>
```

:::

## 幽灵按钮

<va-space>
  <va-button type="primary" ghost>Primary Ghost Button</va-button>
  <va-button type="danger" ghost>Danger Ghost Button</va-button>
  <va-button type="primary" ghost shape="circle">
    <template #icon>
      <SearchOutlined />
    </template>
  </va-button>
  <va-button type="primary" ghost shape="round">
    <template #icon>
      <SearchOutlined />
    </template>
    Search
  </va-button>
  <va-button type="primary" ghost shape="round">
    <template #icon>
      <SearchOutlined />
    </template>
  </va-button>
  <va-button type="danger" ghost shape="circle">
    <template #icon>
      <DownloadOutlined />
    </template>
  </va-button>
  <va-button type="danger" ghost shape="round">
    <template #icon>
      <DownloadOutlined />
    </template>
    Download
  </va-button>
  <va-button type="danger" ghost shape="round">
    <template #icon>
      <DownloadOutlined />
    </template>
  </va-button>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space>
    <va-button type="primary" ghost>Primary Ghost Button</va-button>
    <va-button type="danger" ghost>Danger Ghost Button</va-button>
    <va-button type="primary" ghost shape="circle">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button type="primary" ghost shape="round">
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
    <va-button type="primary" ghost shape="round">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button type="danger" ghost shape="circle">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button type="danger" ghost shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
    <va-button type="danger" ghost shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
  </va-space>
</template>
```

:::

## 禁用

<va-space vertical>
  <va-space align="center"> Disabled state:<va-switch v-model:value="disabled" /> </va-space>
  <va-space>
    <va-button :disabled="disabled">Default Button</va-button>
    <va-button :disabled="disabled" type="reverse">Reverse Button</va-button>
    <va-button :disabled="disabled" type="primary">Primary Button</va-button>
    <va-button :disabled="disabled" type="danger">Danger Button</va-button>
    <va-button :disabled="disabled" type="dashed">Dashed Button</va-button>
    <va-button :disabled="disabled" type="text">Text Button</va-button>
    <va-button :disabled="disabled" type="link">Link Button</va-button>
  </va-space>
  <va-space>
    <va-button :disabled="disabled" type="primary" ghost>Primary Ghost Button</va-button>
    <va-button :disabled="disabled" type="danger" ghost>Danger Ghost Button</va-button>
    <va-button :disabled="disabled" type="primary" shape="circle">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button :disabled="disabled" type="primary" shape="round">
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
    <va-button :disabled="disabled" type="primary" shape="round">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button :disabled="disabled" type="danger" shape="circle">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button :disabled="disabled" type="danger" shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
    <va-button :disabled="disabled" type="danger" shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
  </va-space>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons-vue'
const disabled = ref(true)
</script>
<template>
  <va-space vertical>
    <va-space align="center"> Disabled state:<va-switch v-model:value="disabled" /> </va-space>
    <va-space>
      <va-button :disabled="disabled">Default Button</va-button>
      <va-button :disabled="disabled" type="reverse">Reverse Button</va-button>
      <va-button :disabled="disabled" type="primary">Primary Button</va-button>
      <va-button :disabled="disabled" type="danger">Danger Button</va-button>
      <va-button :disabled="disabled" type="dashed">Dashed Button</va-button>
      <va-button :disabled="disabled" type="text">Text Button</va-button>
      <va-button :disabled="disabled" type="link">Link Button</va-button>
    </va-space>
    <va-space>
      <va-button :disabled="disabled" type="primary" ghost>Primary Ghost Button</va-button>
      <va-button :disabled="disabled" type="danger" ghost>Danger Ghost Button</va-button>
      <va-button :disabled="disabled" type="primary" shape="circle">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button :disabled="disabled" type="primary" shape="round">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
      <va-button :disabled="disabled" type="primary" shape="round">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button :disabled="disabled" type="danger" shape="circle">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
      <va-button :disabled="disabled" type="danger" shape="round">
        <template #icon>
          <DownloadOutlined />
        </template>
        Download
      </va-button>
      <va-button :disabled="disabled" type="danger" shape="round">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
    </va-space>
  </va-space>
</template>
```

:::

## 按钮尺寸

<va-space vertical>
  <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
  <va-space>
    <va-button :size="size">Default Button</va-button>
    <va-button :size="size" type="reverse">Reverse Button</va-button>
    <va-button :size="size" type="primary">Primary Button</va-button>
    <va-button :size="size" type="danger">Danger Button</va-button>
  </va-space>
  <va-space>
    <va-button :size="size" type="dashed">Dashed Button</va-button>
    <va-button :size="size" type="text">Text Button</va-button>
    <va-button :size="size" type="link">Link Button</va-button>
  </va-space>
  <va-space>
    <va-button :size="size" type="primary" ghost>Primary Button</va-button>
    <va-button :size="size" type="danger" ghost>Danger Button</va-button>
    <va-button :size="size" type="primary" ghost loading>Primary Ghost Button</va-button>
    <va-button :size="size" type="danger" ghost loading>Danger Ghost Button</va-button>
  </va-space>
  <va-space>
    <va-button :size="size" type="primary" ghost>
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button :size="size" type="primary" ghost shape="circle">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button :size="size" type="primary" ghost shape="round">
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
    <va-button :size="size" type="primary" ghost shape="round">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button :size="size" type="primary" ghost>
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
  </va-space>
  <va-space>
    <va-button :size="size" type="danger">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button :size="size" type="danger" shape="circle">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button :size="size" type="danger" shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
    <va-button :size="size" type="danger" shape="round">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button :size="size" type="danger">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
  </va-space>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons-vue'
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
</script>
<template>
  <va-space vertical>
    <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
    <va-space>
      <va-button :size="size">Default Button</va-button>
      <va-button :size="size" type="reverse">Reverse Button</va-button>
      <va-button :size="size" type="primary">Primary Button</va-button>
      <va-button :size="size" type="danger">Danger Button</va-button>
    </va-space>
    <va-space>
      <va-button :size="size" type="dashed">Dashed Button</va-button>
      <va-button :size="size" type="text">Text Button</va-button>
      <va-button :size="size" type="link">Link Button</va-button>
    </va-space>
    <va-space>
      <va-button :size="size" type="primary" ghost>Primary Button</va-button>
      <va-button :size="size" type="danger" ghost>Danger Button</va-button>
      <va-button :size="size" type="primary" ghost loading>Primary Ghost Button</va-button>
      <va-button :size="size" type="danger" ghost loading>Danger Ghost Button</va-button>
    </va-space>
    <va-space>
      <va-button :size="size" type="primary" ghost>
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button :size="size" type="primary" ghost shape="circle">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button :size="size" type="primary" ghost shape="round">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
      <va-button :size="size" type="primary" ghost shape="round">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button :size="size" type="primary" ghost>
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
    </va-space>
    <va-space>
      <va-button :size="size" type="danger">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
      <va-button :size="size" type="danger" shape="circle">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
      <va-button :size="size" type="danger" shape="round">
        <template #icon>
          <DownloadOutlined />
        </template>
        Download
      </va-button>
      <va-button :size="size" type="danger" shape="round">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
      <va-button :size="size" type="danger">
        <template #icon>
          <DownloadOutlined />
        </template>
        Download
      </va-button>
    </va-space>
  </va-space>
</template>
```

:::

## 自定义颜色

<va-space vertical>
  <va-space align="center"> Loading state:<va-switch v-model:value="customLoading" /> </va-space>
  <va-space>
    <va-button type="reverse" color="#d4380d" :loading="customLoading">
      <template #icon>
        <CrownOutlined />
      </template>
      #d4380d
    </va-button>
    <va-button type="primary" color="#faad14" :loading="customLoading">
      <template #icon>
        <CrownOutlined />
      </template>
      #faad14
    </va-button>
    <va-button ghost type="primary" color="#ff6900" :loading="customLoading">
      <template #icon>
        <CrownOutlined />
      </template>
      #ff6900
    </va-button>
    <va-button type="primary" shape="round" color="#18a058" :loading="customLoading">
      <template #icon>
        <CrownOutlined />
      </template>
      #18a058
    </va-button>
  </va-space>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CrownOutlined } from '@ant-design/icons-vue'
const customLoading = ref(false)
</script>
<template>
  <va-space vertical>
    <va-space align="center"> Loading state:<va-switch v-model:value="customLoading" /> </va-space>
    <va-space>
      <va-button type="reverse" color="#d4380d" :loading="customLoading">
        <template #icon>
          <CrownOutlined />
        </template>
        #d4380d
      </va-button>
      <va-button type="primary" color="#faad14" :loading="customLoading">
        <template #icon>
          <CrownOutlined />
        </template>
        #faad14
      </va-button>
      <va-button ghost type="primary" color="#ff6900" :loading="customLoading">
        <template #icon>
          <CrownOutlined />
        </template>
        #ff6900
      </va-button>
      <va-button type="primary" shape="round" color="#18a058" :loading="customLoading">
        <template #icon>
          <CrownOutlined />
        </template>
        #18a058
      </va-button>
    </va-space>
  </va-space>
</template>
```

:::

## 自定义跳转

<va-space>
  <va-button type="primary" ghost href="https://themusecatcher.github.io/vue-amazing-ui/" target="_blank">
    <template #icon>
      <img
        style="width: 1em; height: 1em"
        src="https://themusecatcher.github.io/vue-amazing-ui/amazing-logo.svg"
      />
    </template>
    Vue Amazing UI
  </va-button>
  <va-button
    type="primary"
    href="https://themusecatcher.github.io/vue-amazing-ui/guide/components/button.html"
    target="_blank"
  >
    Button Component
  </va-button>
  <va-button type="primary" ghost shape="round" href="https://themusecatcher.blog.csdn.net" target="_blank">
    My CSDN Blogs
  </va-button>
</va-space>

::: details Show Code

```vue
<template>
  <va-space>
    <va-button type="primary" ghost href="https://themusecatcher.github.io/vue-amazing-ui/" target="_blank">
      <template #icon>
        <img style="width: 1em; height: 1em" src="https://themusecatcher.github.io/vue-amazing-ui/amazing-logo.svg" />
      </template>
      Vue Amazing UI
    </va-button>
    <va-button
      type="primary"
      href="https://themusecatcher.github.io/vue-amazing-ui/guide/components/button.html"
      target="_blank"
    >
      Button Component
    </va-button>
    <va-button type="primary" ghost shape="round" href="https://themusecatcher.blog.csdn.net" target="_blank">
      My CSDN Blogs
    </va-button>
  </va-space>
</template>
```

:::

## 加载中状态

<va-space vertical>
  <va-space align="center"> Loading state:<va-switch v-model:value="loading" /> </va-space>
  <va-space align="center"> Loading type:<va-radio-group :options="loadingOptions" v-model:value="loadingType" /> </va-space>
  <va-space>
    <va-button :loading="loading" :loading-type="loadingType">Default Button</va-button>
    <va-button type="reverse" :loading="loading" :loading-type="loadingType">Reverse Button</va-button>
    <va-button type="primary" :loading="loading" :loading-type="loadingType">Primary Button</va-button>
    <va-button type="danger" :loading="loading" :loading-type="loadingType">Danger Button</va-button>
  </va-space>
  <va-space>
    <va-button type="dashed" :loading="loading" :loading-type="loadingType">Dashed Button</va-button>
    <va-button type="text" :loading="loading" :loading-type="loadingType">Text Button</va-button>
    <va-button type="link" :loading="loading" :loading-type="loadingType">Link Button</va-button>
  </va-space>
  <va-space>
    <va-button type="primary" ghost :loading="loading" :loading-type="loadingType">Primary Ghost Button</va-button>
    <va-button type="danger" ghost :loading="loading" :loading-type="loadingType">Danger Ghost Button</va-button>
  </va-space>
  <va-space>
    <va-button type="primary" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button type="primary" shape="circle" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button type="primary" shape="round" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <SearchOutlined />
      </template>
      Search
    </va-button>
    <va-button type="primary" shape="round" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <SearchOutlined />
      </template>
    </va-button>
    <va-button type="danger" ghost :loading="loading" :loading-type="loadingType">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button type="danger" ghost shape="circle" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
    <va-button type="danger" ghost shape="round" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <DownloadOutlined />
      </template>
      Download
    </va-button>
    <va-button type="danger" ghost shape="round" :loading="loading" :loading-type="loadingType">
      <template #icon>
        <DownloadOutlined />
      </template>
    </va-button>
  </va-space>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons-vue'
const loading = ref(true)
const loadingOptions = [
  {
    label: 'static',
    value: 'static'
  },
  {
    label: 'dynamic',
    value: 'dynamic'
  }
]
const loadingType = ref('dynamic')
</script>
<template>
  <va-space vertical>
    <va-space align="center"> Loading state:<va-switch v-model:value="loading" /> </va-space>
    <va-space align="center"> Loading type:<va-radio-group :options="loadingOptions" v-model:value="loadingType" /> </va-space>
    <va-space>
      <va-button :loading="loading" :loading-type="loadingType">Default Button</va-button>
      <va-button type="reverse" :loading="loading" :loading-type="loadingType">Reverse Button</va-button>
      <va-button type="primary" :loading="loading" :loading-type="loadingType">Primary Button</va-button>
      <va-button type="danger" :loading="loading" :loading-type="loadingType">Danger Button</va-button>
    </va-space>
    <va-space>
      <va-button type="dashed" :loading="loading" :loading-type="loadingType">Dashed Button</va-button>
      <va-button type="text" :loading="loading" :loading-type="loadingType">Text Button</va-button>
      <va-button type="link" :loading="loading" :loading-type="loadingType">Link Button</va-button>
    </va-space>
    <va-space>
      <va-button type="primary" ghost :loading="loading" :loading-type="loadingType">Primary Ghost Button</va-button>
      <va-button type="danger" ghost :loading="loading" :loading-type="loadingType">Danger Ghost Button</va-button>
    </va-space>
    <va-space>
      <va-button type="primary" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button type="primary" shape="circle" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button type="primary" shape="round" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <SearchOutlined />
        </template>
        Search
      </va-button>
      <va-button type="primary" shape="round" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <SearchOutlined />
        </template>
      </va-button>
      <va-button type="danger" ghost :loading="loading" :loading-type="loadingType">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
      <va-button type="danger" ghost shape="circle" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
      <va-button type="danger" ghost shape="round" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <DownloadOutlined />
        </template>
        Download
      </va-button>
      <va-button type="danger" ghost shape="round" :loading="loading" :loading-type="loadingType">
        <template #icon>
          <DownloadOutlined />
        </template>
      </va-button>
    </va-space>
  </va-space>
</template>
```

:::

## block 按钮

<va-space>
  <va-button block>Default Button</va-button>
  <va-button block type="primary" shape="round">Primary Button</va-button>
  <va-button block type="danger" shape="round">Danger Button</va-button>
  <va-button block type="primary" ghost>Primary Button</va-button>
  <va-button block type="danger" ghost>Danger Button</va-button>
</va-space>

::: details Show Code

```vue
<template>
  <va-space>
    <va-button block>Default Button</va-button>
    <va-button block type="primary" shape="round">Primary Button</va-button>
    <va-button block type="danger" shape="round">Danger Button</va-button>
    <va-button block type="primary" ghost>Primary Button</va-button>
    <va-button block type="danger" ghost>Danger Button</va-button>
  </va-space>
</template>
```

:::

## APIs

### Button Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| type | 设置按钮类型 | 'default' &#124; 'reverse' &#124; 'primary' &#124; 'danger' &#124; 'dashed' &#124; 'text' &#124; 'link' | 'default' |
| shape | 设置按钮形状 | 'default' &#124; 'circle' &#124; 'round' | 'default' |
| icon | 设置按钮图标，`prop` 支持 `VNode` / 渲染函数；插槽形态请用同名 `#icon` 插槽 | VNode &#124; (() => VNode) | undefined |
| size | 设置按钮尺寸 | 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| ghost | 按钮背景是否透明，仅当 `type: 'primary' \| 'danger'` 时生效 | boolean | false |
| buttonClass | 设置按钮类名 | string | undefined |
| color | 按钮颜色 | string | undefined |
| href | 点击跳转的地址，与 `a` 链接的 `href` 属性一致 | string | undefined |
| target | 如何打开目标链接，相当于 `a` 链接的 `target` 属性，`href` 存在时生效 | '\_self' &#124; '\_blank' | '\_self' |
| keyboard | 是否支持键盘操作 | boolean | true |
| disabled | 是否禁用 | boolean | false |
| loading | 是否加载中 | boolean | false |
| loadingType | 加载指示符类型 | 'static' &#124; 'dynamic' | 'dynamic' |
| block | 是否将按钮宽度调整为其父宽度 | boolean | false |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义按钮内容 | v-slot:default |
| icon | 自定义按钮图标 | v-slot:icon |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| click | 点击按钮时的回调 | (e: Event) => void |
