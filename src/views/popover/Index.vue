<script setup lang="ts">
import { ref } from 'vue'
import type { PopoverProps } from 'components/popover'
function openChange(open: boolean) {
  console.log('open', open)
}
/** 弹出位置：6 个方向（含复合方向），默认的箭头与翻转行为可一屏对比 */
type PopoverPlacement = NonNullable<PopoverProps['placement']>
const placements: PopoverPlacement[] = ['topLeft', 'top', 'topRight', 'bottomLeft', 'bottom', 'bottomRight']
const placement = ref<PopoverPlacement>('top')
// 受控显示：显隐由 v-model:open 接管，内部触发的开合经 update:open 回传
const controlledOpen = ref(false)
// openControl：显隐只由 open 驱动
const openControlOpen = ref(false)
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-popover title="Title" @open-change="openChange">
      <template #content>
        <p>Content</p>
        <p>Content</p>
      </template>
      <va-button type="primary">Hover me</va-button>
    </va-popover>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-popover
      :max-width="180"
      bg-color="#000"
      :title-style="{ fontSize: '16px', fontWeight: 'bold', color: '#1677ff' }"
      :content-style="{ color: '#fff' }"
      :tooltip-style="{ padding: '12px 18px', borderRadius: '12px' }"
    >
      <template #title> Custom Title </template>
      <template #content>
        <p>Custom Content</p>
        <p>Custom Content</p>
      </template>
      <va-button type="primary">Hover me</va-button>
    </va-popover>
    <h2 class="mt30 mb10">弹出位置</h2>
    <p class="mb10">
      通过 <code>placement</code> 指定方向；复合方向（如 <code>topLeft</code>）配合
      <code>arrowPointAtCenter</code> 可让箭头指向触发元素中心，空间不足时 <code>flip</code> 会自动翻转
    </p>
    <va-flex vertical>
      <va-space align="center">
        placement:
        <va-segmented v-model:value="placement" :options="placements" />
      </va-space>
      <va-popover :placement="placement" title="Title">
        <template #content>
          <p>Content</p>
        </template>
        <va-button type="primary">Adjust Placement</va-button>
      </va-popover>
    </va-flex>
    <h2 class="mt30 mb10">箭头指向</h2>
    <p class="mb10">
      设置 <code>arrowPointAtCenter</code> 后，箭头将指向目标元素中心，仅当 <code>placement</code> 为复合方向（如
      <code>topLeft</code>）时生效
    </p>
    <va-space>
      <va-popover placement="topLeft" title="Title" content="Vue Amazing UI">
        <va-button type="primary">Align edge</va-button>
      </va-popover>
      <va-popover placement="topLeft" arrow-point-at-center title="Title" content="Vue Amazing UI">
        <va-button type="primary">Arrow points to center</va-button>
      </va-popover>
    </va-space>
    <h2 class="mt30 mb10">不同的触发方式</h2>
    <va-space>
      <va-popover title="Hover Title">
        <template #content>
          <p>Content</p>
          <p>Content</p>
        </template>
        <va-button type="primary">Hover Me</va-button>
      </va-popover>
      <va-popover title="Click Title" trigger="click">
        <template #content>
          <p>Content</p>
          <p>Content</p>
        </template>
        <va-button type="primary">Click Me</va-button>
      </va-popover>
    </va-space>
    <h2 class="mt30 mb10">受控显示</h2>
    <p class="mb10">
      使用 <code>v-model:open</code> 控制显隐；<code>openControl</code> 为真时
      <code>trigger: hover</code> 不再驱动显隐，显隐完全由 <code>open</code> 决定
    </p>
    <va-space vertical :gap="12">
      <va-space>
        <va-popover v-model:open="controlledOpen" title="Click Title" trigger="click">
          <template #content>
            <a @click="controlledOpen = false">Close</a>
          </template>
          <va-button>Controlled: {{ controlledOpen }}</va-button>
        </va-popover>
        <va-button type="primary" @click="controlledOpen = !controlledOpen">Toggle Open</va-button>
      </va-space>
      <va-space>
        <va-popover v-model:open="openControlOpen" open-control trigger="hover" title="Controlled Only">
          <template #content>
            <p>悬停不会展开，只有 open 为真才显示</p>
          </template>
          <va-button>Hover (openControl)</va-button>
        </va-popover>
        <va-button type="primary" @click="openControlOpen = !openControlOpen">Toggle Open (openControl)</va-button>
      </va-space>
    </va-space>
    <h2 class="mt30 mb10">自定义过渡动画时间</h2>
    <va-popover title="Transition Duration 300ms" :transition-duration="300">
      <template #content>
        <p>Content</p>
        <p>Content</p>
      </template>
      <va-button type="primary">Transition Duration 300ms</va-button>
    </va-popover>
    <h2 class="mt30 mb10">延迟显示隐藏</h2>
    <va-space>
      <va-popover :show-delay="300" :hide-delay="300" title="delay 300ms" content="Vue Amazing UI">
        <va-button type="primary">Delay 300ms Popover</va-button>
      </va-popover>
      <va-popover :show-delay="500" :hide-delay="500" title="delay 500ms" content="Vue Amazing UI">
        <va-button type="primary">Delay 500ms Popover</va-button>
      </va-popover>
    </va-space>
    <h2 class="mt30 mb10">隐藏后卸载</h2>
    <p class="mb10">
      设置 <code>destroyOnHide</code> 后，浮层在离开动画结束时卸载 <code>DOM</code>，再次显示时重新创建并定位；默认
      <code>false</code>（元素常驻，仅切换显示）
    </p>
    <va-space>
      <va-popover title="Title" content="Vue Amazing UI" destroy-on-hide>
        <va-button type="primary">Hover (destroyOnHide)</va-button>
      </va-popover>
      <va-popover title="Title" content="Vue Amazing UI">
        <va-button>Hover (default)</va-button>
      </va-popover>
    </va-space>
    <h2 class="mt30 mb10">隐藏箭头</h2>
    <va-popover :arrow="false" title="Title">
      <template #content>
        <p>Content</p>
        <p>Content</p>
      </template>
      <va-button type="primary">Hide Arrow</va-button>
    </va-popover>
  </div>
</template>
