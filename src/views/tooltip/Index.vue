<script setup lang="ts">
import { ref } from 'vue'
import type { Button, Tooltip } from 'vue-amazing-ui'
const containerRef = ref<HTMLDivElement>()
const tooltipRef = ref<InstanceType<typeof Tooltip> | null>(null)
const buttonWidth = 70
const presetColors = [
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
const customColors = ['#f50', '#2db7f5', '#87d068', '#108ee9']
function openChange(open: boolean) {
  console.log('open', open)
}
function onShow() {
  tooltipRef.value?.show()
}
function onHide() {
  tooltipRef.value?.hide()
}
// 受控显示：传入 open 即受控，显隐以该值为准
const controlledOpen = ref<boolean>(false)
// openControl：hover 不再驱动显隐，显隐只由 open 决定
const openControlOpen = ref<boolean>(false)
const destroyOpen = ref(false)
// 锚点模式：锚点元素由使用方持有，传入 anchor 后以其为准（组件作锚点时取其根元素）
const anchorRef = ref<InstanceType<typeof Button> | null>(null)
const gatedAnchorRef = ref<InstanceType<typeof Button> | null>(null)
// 展示前判定：关闭开关时悬停不展示
const gatingAllowed = ref(false)
function gatingDisabled(): boolean {
  return !gatingAllowed.value
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-space>
      <va-tooltip tooltip="特斯拉" @open-change="openChange">
        <va-button type="primary">Tesla</va-button>
      </va-tooltip>
      <va-tooltip tooltip="哥斯拉" @open-change="openChange">
        <va-button type="primary">Godzilla</va-button>
      </va-tooltip>
    </va-space>
    <h2 class="mt30 mb10">自定义样式</h2>
    <p class="mb10">
      气泡卡片用 <code>tooltipClass</code> / <code>tooltipStyle</code>，其外层定位面板用 <code>popupClassName</code> /
      <code>popupStyle</code>，层级用 <code>zIndex</code>；复合方向下箭头贴边偏移会跟随卡片的实际圆角自动内移，可用
      <code>popupStyle</code> 的 <code>--tooltip-arrow-edge</code> 手动指定该偏移
    </p>
    <va-space gap="large">
      <va-tooltip placement="topLeft" :max-width="360" bg-color="#fff" tooltip-class="custom-class">
        <template #tooltip>
          <p style="text-align: center">卡片类名</p>
          通过 tooltipClass 定制气泡卡片的字号、颜色与内边距
        </template>
        <va-button type="primary">Card Class</va-button>
      </va-tooltip>
      <va-tooltip
        :max-width="360"
        bg-color="#fff"
        :tooltip-style="{
          padding: '12px 18px',
          borderRadius: '12px',
          fontSize: '16px',
          color: 'rgba(0, 0, 0, 0.88)'
        }"
      >
        <template #tooltip>
          <p style="text-align: center">卡片样式</p>
          通过 tooltipStyle 定制气泡卡片的样式
        </template>
        <va-button type="primary">Card Style</va-button>
      </va-tooltip>
      <va-tooltip
        :arrow="false"
        :max-width="360"
        bg-color="#fff"
        :tooltip-style="{ color: 'rgba(0, 0, 0, 0.88)' }"
        popup-class-name="custom-panel-class"
        :popup-style="{ filter: 'drop-shadow(0 6px 14px rgba(255, 105, 0, 0.45))' }"
        :z-index="1200"
      >
        <template #tooltip>
          <p style="text-align: center">定位面板</p>
          橙色虚线是定位面板（popupClassName），投影来自 popupStyle，层级由 zIndex 指定
        </template>
        <va-button type="primary">Panel Class / zIndex</va-button>
      </va-tooltip>
    </va-space>
    <h2 class="mt30 mb10">位置</h2>
    <p class="mb10">位置有 12 个方向</p>
    <div class="placement-demo">
      <div :style="{ marginLeft: `${buttonWidth}px`, whiteSpace: 'nowrap' }">
        <va-tooltip tooltip="Vue Amazing UI" placement="topLeft">
          <va-button class="place-btn">TL</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="top">
          <va-button class="place-btn">Top</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="topRight">
          <va-button class="place-btn">TR</va-button>
        </va-tooltip>
      </div>
      <div :style="{ width: `${buttonWidth}px`, float: 'left' }">
        <va-tooltip tooltip="Vue Amazing UI" placement="leftTop">
          <va-button class="place-btn">LT</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="left">
          <va-button class="place-btn">Left</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="leftBottom">
          <va-button class="place-btn">LB</va-button>
        </va-tooltip>
      </div>
      <div :style="{ width: `${buttonWidth}px`, marginLeft: `${buttonWidth * 4 + 24}px` }">
        <va-tooltip tooltip="Vue Amazing UI" placement="rightTop">
          <va-button class="place-btn">RT</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="right">
          <va-button class="place-btn">Right</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="rightBottom">
          <va-button class="place-btn">RB</va-button>
        </va-tooltip>
      </div>
      <div :style="{ marginLeft: `${buttonWidth}px`, clear: 'both', whiteSpace: 'nowrap' }">
        <va-tooltip tooltip="Vue Amazing UI" placement="bottomLeft">
          <va-button class="place-btn">BL</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="bottom">
          <va-button class="place-btn">Bottom</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" placement="bottomRight">
          <va-button class="place-btn">BR</va-button>
        </va-tooltip>
      </div>
    </div>
    <h2 class="mt30 mb10">箭头指向</h2>
    <p class="mb10">设置了 <code>arrowPointAtCenter</code> 后，箭头将指向目标元素的中心</p>
    <va-space>
      <va-tooltip tooltip="Vue Amazing UI" placement="topLeft">
        <va-button type="primary">Align edge / 边缘对齐</va-button>
      </va-tooltip>
      <va-tooltip tooltip="Vue Amazing UI" placement="topLeft" arrow-point-at-center>
        <va-button type="primary">Arrow points to center / 箭头指向中心</va-button>
      </va-tooltip>
    </va-space>
    <h2 class="mt30 mb10">自动调整位置</h2>
    <p class="mb10">请滚动或缩放浏览器窗口来查看自适应调整弹出位置的效果</p>
    <va-tooltip tooltip="Vue Amazing UI">
      <va-button type="primary">Flip Automatically</va-button>
    </va-tooltip>
    <h2 class="mt30 mb10">多彩文字提示</h2>
    <p class="mb10">我们添加了多种预设色彩的文字提示样式，用作不同场景使用</p>
    <va-divider orientation="left">Presets</va-divider>
    <va-space>
      <va-tooltip v-for="color in presetColors" :key="color" tooltip="提示文字" :bg-color="color">
        <va-button>{{ color }}</va-button>
      </va-tooltip>
    </va-space>
    <va-divider orientation="left">Custom</va-divider>
    <va-space>
      <va-tooltip v-for="color in customColors" :key="color" tooltip="提示文字" :bg-color="color">
        <va-button>{{ color }}</va-button>
      </va-tooltip>
    </va-space>
    <h2 class="mt30 mb10">不同的触发方式</h2>
    <va-space>
      <va-tooltip>
        <template #tooltip>Vue Amazing UI</template>
        <va-button type="primary">Hover Me</va-button>
      </va-tooltip>
      <va-tooltip trigger="click">
        <template #tooltip>Vue Amazing UI</template>
        <va-button type="primary">Click Me</va-button>
      </va-tooltip>
      <va-tooltip trigger="focus">
        <template #tooltip>Vue Amazing UI</template>
        <va-button type="primary">Focus Me</va-button>
      </va-tooltip>
      <va-tooltip trigger="contextmenu">
        <template #tooltip>Vue Amazing UI</template>
        <va-button type="primary">Right Click Me</va-button>
      </va-tooltip>
    </va-space>
    <h2 class="mt30 mb10">禁用</h2>
    <p class="mb10">设置 <code>disabled</code> 后不再响应任何触发</p>
    <va-tooltip tooltip="Vue Amazing UI" disabled>
      <va-button type="primary">Disabled Tooltip</va-button>
    </va-tooltip>
    <h2 class="mt30 mb10">锚点模式</h2>
    <p class="mb10">
      传入 <code>anchor</code> 后不再渲染触发包裹层，触发监听、<code>tabindex</code> /
      <code>aria-describedby</code> 与定位均以传入元素为准； <code>getDisabled</code> 在每次展示前求值，返回
      <code>true</code> 时不展示
    </p>
    <va-space vertical>
      <va-space align="center">
        <span>基础锚点</span>
        <va-button ref="anchorRef">锚点元素（悬停查看提示）</va-button>
        <va-tooltip :anchor="anchorRef?.$el ?? null" tooltip="Vue Amazing UI" />
      </va-space>
      <va-space align="center">
        <span>展示前判定</span>
        <va-button ref="gatedAnchorRef">受判定拦截的锚点</va-button>
        <va-switch v-model:value="gatingAllowed" checked="放行" unchecked="拦截" />
        <va-tooltip :anchor="gatedAnchorRef?.$el ?? null" :get-disabled="gatingDisabled" tooltip="Vue Amazing UI" />
      </va-space>
    </va-space>
    <h2 class="mt30 mb10">按键控制</h2>
    <p class="mb10">
      <code>enter</code> 切换显示（需开启 <code>keyboard</code>）；<code>esc</code> 关闭在 <code>trigger</code> 为
      <code>click</code> / <code>contextmenu</code> 时于触发器或气泡卡片上按下即可
    </p>
    <va-tooltip trigger="click" keyboard>
      <template #tooltip>Vue Amazing UI</template>
      <va-button type="primary">Click Me</va-button>
    </va-tooltip>
    <h2 class="mt30 mb10">自定义弹出框挂载容器</h2>
    <div
      ref="containerRef"
      style="display: inline-block; padding: 64px 32px; border-radius: 8px; border: 1px solid #f0f0f0"
    >
      <va-space>
        <va-tooltip tooltip="Vue Amazing UI" :to="false">
          <va-button type="primary">Stay in place</va-button>
        </va-tooltip>
        <va-tooltip tooltip="Vue Amazing UI" :to="containerRef">
          <va-button type="primary">Mounted to Container</va-button>
        </va-tooltip>
      </va-space>
    </div>
    <h2 class="mt30 mb10">自定义过渡动画时间</h2>
    <va-tooltip :transition-duration="300">
      <template #tooltip>Vue Amazing UI</template>
      <va-button type="primary">Transition Duration 300ms</va-button>
    </va-tooltip>
    <h2 class="mt30 mb10">延迟显示隐藏</h2>
    <va-space>
      <va-tooltip
        :show-delay="300"
        :hide-delay="300"
        tooltip="Vue Amazing UI (delay 300ms)"
        :tooltip-style="{ textAlign: 'center' }"
      >
        <va-button type="primary">Delay 300ms Tooltip</va-button>
      </va-tooltip>
      <va-tooltip
        :show-delay="500"
        :hide-delay="500"
        tooltip="Vue Amazing UI (delay 500ms)"
        :tooltip-style="{ textAlign: 'center' }"
      >
        <va-button type="primary">Delay 500ms Tooltip</va-button>
      </va-tooltip>
    </va-space>
    <h2 class="mt30 mb10">使用 Methods</h2>
    <va-space>
      <va-tooltip ref="tooltipRef" tooltip="Vue Amazing UI">
        <va-button type="primary">Methods Tooltip</va-button>
      </va-tooltip>
      <va-button type="primary" @click="onShow">显示</va-button>
      <va-button @click="onHide">隐藏</va-button>
    </va-space>
    <h2 class="mt30 mb10">受控显示</h2>
    <p class="mb10">
      使用 <code>v-model:open</code> 控制显隐：传入即受控，内部触发（悬停 / 点击 / <code>Esc</code>）只经
      <code>update:open</code> 上报；<code>openControl</code> 为真时
      <code>trigger: hover</code> 不再驱动显隐，显隐完全由 <code>open</code> 决定
    </p>
    <va-space vertical :gap="12">
      <va-space>
        <va-tooltip v-model:open="controlledOpen" tooltip="Vue Amazing UI">
          <va-button>Controlled: {{ controlledOpen }}</va-button>
        </va-tooltip>
        <va-button type="primary" @click="controlledOpen = !controlledOpen">Toggle Open</va-button>
      </va-space>
      <va-space>
        <va-tooltip v-model:open="openControlOpen" open-control tooltip="Hover won't open me">
          <va-button>Hover (openControl)</va-button>
        </va-tooltip>
        <va-button type="primary" @click="openControlOpen = !openControlOpen">Toggle Open (openControl)</va-button>
      </va-space>
    </va-space>
    <h2 class="mt30 mb10">隐藏后卸载</h2>
    <p class="mb10">
      设置 <code>destroyOnHide</code> 后，浮层在离开动画结束时卸载 <code>DOM</code>，再次显示时重新创建并定位；默认
      <code>false</code> 时元素常驻、仅切换显隐。基于 <code>Tooltip</code> 的 <code>Popover</code> /
      <code>Popconfirm</code> 同样支持
    </p>
    <va-space>
      <va-tooltip tooltip="Vue Amazing UI" destroy-on-hide>
        <va-button type="primary">Hover (destroyOnHide)</va-button>
      </va-tooltip>
      <va-tooltip tooltip="Vue Amazing UI">
        <va-button>Hover (default)</va-button>
      </va-tooltip>
      <va-tooltip v-model:open="destroyOpen" tooltip="Vue Amazing UI" trigger="click" destroy-on-hide>
        <va-button type="primary">Click: {{ destroyOpen }}</va-button>
      </va-tooltip>
      <va-button @click="destroyOpen = !destroyOpen">Toggle Open</va-button>
    </va-space>
    <h2 class="mt30 mb10">隐藏箭头</h2>
    <va-tooltip :arrow="false" tooltip="Vue Amazing UI">
      <va-button type="primary">Hide Arrow</va-button>
    </va-tooltip>
  </div>
</template>
<style lang="less">
.custom-class {
  font-size: 16px !important;
  color: #0958d9 !important;
  padding: 12px 18px !important;
  border-radius: 12px !important;
  p {
    margin-bottom: 8px;
    font-size: 20px;
    font-weight: 600;
  }
}
/* 定位面板的类名入口：经公开的 popupClassName 下发（关闭箭头后面板与卡片等大，虚线即面板边界） */
.custom-panel-class {
  border-radius: 8px;
  outline: 1px dashed #ff6900;
}
.placement-demo {
  .place-btn {
    width: 70px;
    margin-right: 8px;
    margin-bottom: 8px;
    text-align: center;
  }
}
</style>
