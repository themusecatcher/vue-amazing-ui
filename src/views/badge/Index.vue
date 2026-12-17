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
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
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
    <h2 class="mt30 mb10">独立使用</h2>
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
    <h2 class="mt30 mb10">封顶数字</h2>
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
    <h2 class="mt30 mb10">自定义内容</h2>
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
    <h2 class="mt30 mb10">自定义徽标样式</h2>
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
    <h2 class="mt30 mb10">徽标偏移</h2>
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
    <h2 class="mt30 mb10">小红点</h2>
    <va-badge dot>
      <a href="#">Link something</a>
    </va-badge>
    <h2 class="mt30 mb10">状态点</h2>
    <va-space>
      <va-badge status="success" ripple />
      <va-badge status="error" ripple />
      <va-badge status="default" ripple />
      <va-badge status="processing" ripple />
      <va-badge status="warning" ripple />
    </va-space>
    <br />
    <va-space style="margin-top: 10px" vertical>
      <va-badge status="success" text="Success" />
      <va-badge status="error" text="Error" />
      <va-badge status="default" text="Default" />
      <va-badge status="processing" text="Processing" />
      <va-badge status="warning" text="warning" />
    </va-space>
    <h2 class="mt30 mb10">动态</h2>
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
    <h2 class="mt30 mb10">自定义悬浮状态点的显示文字</h2>
    <va-badge :value="5" title="Custom hover text">
      <va-avatar shape="square" size="large" />
    </va-badge>
    <h2 class="mt30 mb10">多彩徽标</h2>
    <h4 class="mb10">Presets</h4>
    <va-space>
      <va-badge v-for="color in colors" :key="color" :color="color" :text="color" />
    </va-space>
    <h4 class="mt10 mb10">Custom</h4>
    <va-space>
      <va-badge color="#f50" text="#f50" />
      <va-badge color="#2db7f5" text="#2db7f5" />
      <va-badge color="#87d068" text="#87d068" />
      <va-badge color="#108ee9" text="#108ee9" />
    </va-space>
    <h2 class="mt30 mb10">与浮层叠加</h2>
    <p class="mb10">徽标是装饰层（默认 <code>z-index: 9</code>），始终位于 <code>Tooltip</code> 等浮层之下</p>
    <va-tooltip tooltip="Vue Amazing UI">
      <va-badge :value="5">
        <va-avatar shape="square" size="large" />
      </va-badge>
    </va-tooltip>
  </div>
</template>
<style lang="less" scoped>
.badge-value {
  display: inline-block;
  line-height: 20px;
  padding: 0 6px;
  background-color: #faad14;
  color: #fff;
  border-radius: 10px;
  box-shadow: 0 0 0 1px #ffffff;
}
</style>
