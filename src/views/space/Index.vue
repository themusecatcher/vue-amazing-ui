<script setup lang="ts">
import { ref } from 'vue'
const gapOptions = ref([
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
  },
  {
    label: 'customize',
    value: 'customize'
  }
])
const gapSize = ref<'small' | 'middle' | 'large' | 'customize'>('middle')
const customGapSize = ref(16)
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <p class="mb10">基础用法，默认为水平排列</p>
    <va-space align="center">
      Space
      <va-button type="primary">Button</va-button>
      <va-popconfirm title="Are you sure delete this task?" ok-text="Yes" cancel-text="No">
        <va-button>Confirm</va-button>
      </va-popconfirm>
    </va-space>
    <h2 class="mt30 mb10">设置间距</h2>
    <p class="mb10">通过 <code>gap</code> 设置间距，可选档位或自定义数值</p>
    <va-flex vertical>
      <va-radio-group :options="gapOptions" v-model:value="gapSize" />
      <va-slider v-if="gapSize === 'customize'" v-model:value="customGapSize" />
      <va-space :gap="gapSize !== 'customize' ? gapSize : customGapSize">
        <va-button type="primary">Primary</va-button>
        <va-button>Default</va-button>
        <va-button type="dashed">Dashed</va-button>
        <va-button type="link">Link</va-button>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">垂直间距</h2>
    <p class="mb10">开启 <code>vertical</code> 后内容按垂直方向排列</p>
    <va-space vertical>
      <va-card title="Card" style="width: 300px">
        <p>Card content</p>
        <p>Card content</p>
      </va-card>
      <va-card title="Card" style="width: 300px">
        <p>Card content</p>
        <p>Card content</p>
      </va-card>
    </va-space>
    <h2 class="mt30 mb10">对齐</h2>
    <p class="mb10">通过 <code>align</code> 控制交叉轴的对齐方式</p>
    <div class="space-align-container">
      <div class="space-align-block">
        <va-space align="center">
          center
          <va-button type="primary">Primary</va-button>
          <span class="mock-block">Block</span>
        </va-space>
      </div>
      <div class="space-align-block">
        <va-space align="start">
          start
          <va-button type="primary">Primary</va-button>
          <span class="mock-block">Block</span>
        </va-space>
      </div>
      <div class="space-align-block">
        <va-space align="end">
          end
          <va-button type="primary">Primary</va-button>
          <span class="mock-block">Block</span>
        </va-space>
      </div>
      <div class="space-align-block">
        <va-space align="baseline">
          baseline
          <va-button type="primary">Primary</va-button>
          <span class="mock-block">Block</span>
        </va-space>
      </div>
    </div>
    <h2 class="mt30 mb10">自动换行</h2>
    <p class="mb10"><code>gap</code> 数组分别设置水平与垂直间距，超出容器宽度时自动换行</p>
    <va-space :gap="[8, 16]" style="width: 100%">
      <template v-for="n in 16" :key="n">
        <va-button type="primary">Button</va-button>
      </template>
    </va-space>
    <h2 class="mt30 mb10">分隔符</h2>
    <p class="mb10">通过 <code>split</code> 插槽在相邻内容之间插入间隔元素，分隔符两侧各占一份 <code>gap</code> 间距</p>
    <va-space align="center" :gap="8">
      <template #split>
        <va-divider vertical />
      </template>
      <a href="#">Link</a>
      <a href="#">Link</a>
      <a href="#">Link</a>
    </va-space>
  </div>
</template>
<style lang="less" scoped>
.space-align-container {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
}
.space-align-block {
  margin: 8px 4px;
  border: 1px solid #40a9ff;
  padding: 4px;
  flex: none;
}
.space-align-block .mock-block {
  display: inline-block;
  padding: 32px 8px 16px;
  background: rgba(150, 150, 150, 0.2);
}
</style>
