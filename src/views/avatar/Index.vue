<script setup lang="ts">
import { ref, h } from 'vue'
import { UserOutlined, TeamOutlined, SketchOutlined } from '@ant-design/icons-vue'
const color = ref('#87d068')
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-space vertical>
      <va-space align="center">
        <va-avatar :size="64">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
        <va-avatar size="large">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
        <va-avatar>
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
        <va-avatar size="small">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
      </va-space>
      <va-space align="center">
        <va-avatar shape="square" :size="64">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
        <va-avatar shape="square" size="large">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
        <va-avatar shape="square">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
        <va-avatar shape="square" size="small">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
      </va-space>
    </va-space>
    <h2 class="mt30 mb10">自定义背景色</h2>
    <va-space>
      <va-avatar color="#1677ff">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar color="#ff6900" shape="square">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar :color="color">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-color-picker style="width: 200px" v-model:value="color" />
    </va-space>
    <h2 class="mt30 mb10">自定义图标类型</h2>
    <va-space align="center">
      <va-avatar :icon="() => h(TeamOutlined)" />
      <va-avatar>
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar>U</va-avatar>
      <va-avatar :size="40">USER</va-avatar>
      <va-avatar :size="40" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
      <va-avatar style="color: #f56a00; background-color: #fde3cf">U</va-avatar>
    </va-space>
    <h2 class="mt30 mb10">带徽标的头像</h2>
    <va-space>
      <va-badge :value="1">
        <va-avatar shape="square">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
      </va-badge>
      <va-badge dot>
        <va-avatar shape="square">
          <template #icon>
            <UserOutlined />
          </template>
        </va-avatar>
      </va-badge>
    </va-space>
    <h2 class="mt30 mb10">响应式尺寸</h2>
    <va-avatar :size="{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }">
      <template #icon>
        <SketchOutlined />
      </template>
    </va-avatar>
    <h2 class="mt30 mb10">链接跳转</h2>
    <va-tooltip tooltip="GitHub@themusecatcher">
      <va-avatar
        :size="36"
        src="https://github.com/themusecatcher.png"
        href="https://github.com/themusecatcher"
        target="_blank"
      />
    </va-tooltip>
  </div>
</template>
