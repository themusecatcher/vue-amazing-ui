<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRightOutlined, DoubleRightOutlined } from '@ant-design/icons-vue'
import type { BreadcrumbRoute } from 'vue-amazing-ui'
const routes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由',
    path: '/first'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '三级路由'
  }
])
const longNameRoutes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '我是一个名字超长的三级路由'
  }
])
const customStyle = {
  '--breadcrumb-color': 'var(--va-text-color-2)',
  '--breadcrumb-bg-color-hover': 'var(--va-fill-color-2)',
  '--breadcrumb-color-hover': '#ff6900',
  '--breadcrumb-color-active': '#ff6900',
  '--breadcrumb-padding': '4px 8px',
  '--breadcrumb-border-radius': '8px',
  '--breadcrumb-separator-color': 'var(--va-text-color-2)'
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-breadcrumb :routes="routes" />
    <h2 class="mt30 mb10">自定义分隔符</h2>
    <va-flex vertical>
      <va-breadcrumb :routes="routes" separator="/" />
      <va-breadcrumb :routes="routes">
        <template #separator>
          <ArrowRightOutlined />
        </template>
      </va-breadcrumb>
      <va-breadcrumb :routes="routes">
        <template #separator>
          <DoubleRightOutlined />
        </template>
      </va-breadcrumb>
    </va-flex>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-flex vertical>
      <va-breadcrumb
        :routes="longNameRoutes"
        breadcrumb-class="custom-breadcrumb-class"
        :max-width="210"
        :style="customStyle"
      />
      <va-breadcrumb
        :routes="longNameRoutes"
        :max-width="210"
        :breadcrumb-style="{ fontSize: '20px' }"
        :style="customStyle"
      />
      <va-breadcrumb
        :routes="longNameRoutes"
        :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
        :separator-style="{ fontSize: '18px' }"
        :max-width="210"
      />
      <va-breadcrumb
        :routes="longNameRoutes"
        :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
        :separator-style="{ fontSize: '18px' }"
        :max-width="210"
      >
        <template #separator>
          <ArrowRightOutlined />
        </template>
      </va-breadcrumb>
      <va-breadcrumb
        :routes="longNameRoutes"
        :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
        :separator-style="{ fontSize: '18px' }"
        :max-width="210"
      >
        <template #separator="{ index }">
          <ArrowRightOutlined v-if="index === 0" />
          <DoubleRightOutlined v-if="index === 1" />
        </template>
      </va-breadcrumb>
    </va-flex>
    <h2 class="mt30 mb10">新页面打开目标链接</h2>
    <va-breadcrumb :routes="routes" target="_blank" />
  </div>
</template>
<style lang="less" scoped>
.custom-breadcrumb-class {
  font-size: 20px;
  color: #1677ff;
  height: 40px;
  :deep(.va-breadcrumb-item) {
    .va-breadcrumb-link {
      color: rgba(22, 119, 255, 0.72);
      padding: 0 8px;
      border-radius: 8px;
    }
    .va-breadcrumb-link-hover {
      &:hover {
        color: #fff;
        background: #4096ff;
      }
    }
    .va-breadcrumb-link-active {
      color: #1677ff;
    }
    .va-breadcrumb-separator {
      color: rgba(22, 119, 255, 0.72);
    }
  }
}
</style>
