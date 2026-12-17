<script setup lang="ts">
import { ref, h } from 'vue'
import { SearchOutlined, DownloadOutlined, CrownOutlined } from '@ant-design/icons-vue'
import type { ButtonProps } from 'vue-amazing-ui'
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
const size = ref<ButtonProps['size']>('middle')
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
const loadingType = ref<ButtonProps['loadingType']>('dynamic')
function onClick(e: Event) {
  console.log('click', e)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">按钮类型</h2>
    <va-space>
      <va-button @click="onClick">Default Button</va-button>
      <va-button type="reverse">Reverse Button</va-button>
      <va-button type="primary">Primary Button</va-button>
      <va-button type="danger">Danger Button</va-button>
      <va-button type="dashed">Dashed Button</va-button>
      <va-button type="text">Text Button</va-button>
      <va-button type="link">Link Button</va-button>
    </va-space>
    <h2 class="mt30 mb10">按钮形状 & 图标</h2>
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
    <h2 class="mt30 mb10">幽灵按钮</h2>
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
    <h2 class="mt30 mb10">禁用</h2>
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
    <h2 class="mt30 mb10">按钮尺寸</h2>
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
    <h2 class="mt30 mb10">自定义颜色</h2>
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
    <h2 class="mt30 mb10">自定义跳转</h2>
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
    <h2 class="mt30 mb10">加载中状态</h2>
    <va-space vertical>
      <va-space align="center"> Loading state:<va-switch v-model:value="loading" /> </va-space>
      <va-space align="center">
        Loading type:<va-radio-group :options="loadingOptions" v-model:value="loadingType" />
      </va-space>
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
    <h2 class="mt30 mb10">block 按钮</h2>
    <va-space>
      <va-button block>Default Button</va-button>
      <va-button block type="primary" shape="round">Primary Button</va-button>
      <va-button block type="danger" shape="round">Danger Button</va-button>
      <va-button block type="primary" ghost>Primary Button</va-button>
      <va-button block type="danger" ghost>Danger Button</va-button>
    </va-space>
  </div>
</template>
