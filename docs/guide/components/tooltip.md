# 文字提示 Tooltip

<GlobalElement />

_悬浮提示，展现需要关注的信息_

## 何时使用

- 当某个页面需要向用户显示警告的信息时

<script setup lang="ts">
import { ref } from 'vue'
import { Button, Tooltip } from 'vue-amazing-ui'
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
// 受控显示：由 open 驱动
const controlledOpen = ref<boolean>(false)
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

## 基本使用

<va-space>
  <va-tooltip tooltip="特斯拉" @open-change="openChange">
    <va-button type="primary">Tesla</va-button>
  </va-tooltip>
  <va-tooltip tooltip="哥斯拉" @open-change="openChange">
    <va-button type="primary">Godzilla</va-button>
  </va-tooltip>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
function openChange(open: boolean) {
  console.log('open', open)
}
</script>
<template>
  <va-space>
    <va-tooltip tooltip="特斯拉" @open-change="openChange">
      <va-button type="primary">Tesla</va-button>
    </va-tooltip>
    <va-tooltip tooltip="哥斯拉" @open-change="openChange">
      <va-button type="primary">Godzilla</va-button>
    </va-tooltip>
  </va-space>
</template>
```

:::

## 自定义样式

_气泡卡片用 `tooltipClass` / `tooltipStyle`，其外层定位面板用 `popupClassName` / `popupStyle`，层级用 `zIndex`；复合方向下箭头贴边偏移会跟随卡片的实际圆角自动内移，可用 `popupStyle` 的 `--tooltip-arrow-edge` 手动指定该偏移_

<br/>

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
</style>

::: details Show Code

```vue
<template>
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
.custom-panel-class {
  border-radius: 8px;
  outline: 1px dashed #ff6900;
}
</style>
```

:::

## 位置

位置有 `12` 个方向

<br/>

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

<style lang="less">
.placement-demo {
  .place-btn {
    width: 70px;
    margin-right: 8px;
    margin-bottom: 8px;
    text-align: center;
  }
}
</style>

::: details Show Code

```vue
<script setup lang="ts">
const buttonWidth = 70
</script>
<template>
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
</template>
<style lang="less" scoped>
.placement-demo {
  .place-btn {
    width: 70px;
    margin-right: 8px;
    margin-bottom: 8px;
    text-align: center;
  }
}
</style>
```

:::

## 箭头指向

设置了 `arrowPointAtCenter` 后，箭头将指向目标元素的中心

<br/>

<va-space>
  <va-tooltip tooltip="Vue Amazing UI" placement="topLeft">
    <va-button type="primary">Align edge / 边缘对齐</va-button>
  </va-tooltip>
  <va-tooltip tooltip="Vue Amazing UI" placement="topLeft" arrow-point-at-center>
    <va-button type="primary">Arrow points to center / 箭头指向中心</va-button>
  </va-tooltip>
</va-space>

::: details Show Code

```vue
<template>
  <va-space>
    <va-tooltip tooltip="Vue Amazing UI" placement="topLeft">
      <va-button type="primary">Align edge / 边缘对齐</va-button>
    </va-tooltip>
    <va-tooltip tooltip="Vue Amazing UI" placement="topLeft" arrow-point-at-center>
      <va-button type="primary">Arrow points to center / 箭头指向中心</va-button>
    </va-tooltip>
  </va-space>
</template>
```

:::

## 自动调整位置

_请滚动或缩放浏览器窗口来查看自适应调整弹出位置的效果_

<br/>

<va-tooltip tooltip="Vue Amazing UI">
  <va-button type="primary">Flip Automatically</va-button>
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip tooltip="Vue Amazing UI">
    <va-button type="primary">Flip Automatically</va-button>
  </va-tooltip>
</template>
```

:::

## 多彩文字提示

我们添加了多种预设色彩的文字提示样式，用作不同场景使用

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

::: details Show Code

```vue
<script setup lang="ts">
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
</script>
<template>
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
</template>
```

:::

## 不同的触发方式

_`click` 触发时再次点击触发器收起；`click` / `contextmenu` 触发时点击浮层之外或按 `esc` 关闭_

<br/>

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

::: details Show Code

```vue
<template>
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
</template>
```

:::

## 禁用

设置 `disabled` 后不再响应任何触发

<br/>

<va-tooltip tooltip="Vue Amazing UI" disabled>
  <va-button type="primary">Disabled Tooltip</va-button>
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip tooltip="Vue Amazing UI" disabled>
    <va-button type="primary">Disabled Tooltip</va-button>
  </va-tooltip>
</template>
```

:::

## 锚点模式

_传入 `anchor` 后不再渲染触发包裹层，触发监听、`tabindex` / `aria-describedby` 与定位均以传入元素为准，使用方的 `DOM` 结构不随提示显隐变化；`getDisabled` 在每次展示前求值，返回 `true` 时不展示_

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Space, Switch, Tooltip } from 'vue-amazing-ui'
const anchorRef = ref<InstanceType<typeof Button> | null>(null)
const gatedAnchorRef = ref<InstanceType<typeof Button> | null>(null)
const gatingAllowed = ref(false)
function gatingDisabled(): boolean {
  return !gatingAllowed.value
}
</script>
<template>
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
</template>
```

:::

## 按键控制

_`enter` 切换显示（需开启 `keyboard`）；`esc` 关闭在 `trigger` 为 `click` / `contextmenu` 时于触发器或气泡卡片上按下即可_

<br/>

<va-tooltip trigger="click" keyboard>
  <template #tooltip>Vue Amazing UI</template>
  <va-button type="primary">Click Me</va-button>
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip trigger="click" keyboard>
    <template #tooltip>Vue Amazing UI</template>
    <va-button type="primary">Click Me</va-button>
  </va-tooltip>
</template>
```

:::

## 自定义弹出框挂载容器

<div ref="containerRef" style="display: inline-block; padding: 64px 32px; border-radius: 8px; border: 1px solid #f0f0f0;">
  <va-space>
    <va-tooltip tooltip="Vue Amazing UI" :to="false">
      <va-button type="primary">Stay in place</va-button>
    </va-tooltip>
    <va-tooltip tooltip="Vue Amazing UI" :to="containerRef">
      <va-button type="primary">Mounted to Container</va-button>
    </va-tooltip>
  </va-space>
</div>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip } from 'vue-amazing-ui'
const containerRef = ref<HTMLDivElement>()
</script>
<template>
  <div
    ref="containerRef"
    style="display: inline-block; padding: 64px 32px; border-radius: 8px; border: 1px solid #f0f0f0;"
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
</template>
```

:::

## 自定义过渡动画时间

<va-tooltip :transition-duration="300">
  <template #tooltip>Vue Amazing UI</template>
  <va-button type="primary">Transition Duration 300ms</va-button>
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip :transition-duration="300">
    <template #tooltip>Vue Amazing UI</template>
    <va-button type="primary">Transition Duration 300ms</va-button>
  </va-tooltip>
</template>
```

:::

## 延迟显示隐藏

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

::: details Show Code

```vue
<template>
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
</template>
```

:::

## 使用 Methods

<va-space>
  <va-tooltip ref="tooltipRef" tooltip="Vue Amazing UI">
    <va-button type="primary">Methods Tooltip</va-button>
  </va-tooltip>
  <va-button type="primary" @click="onShow">显示</va-button>
  <va-button @click="onHide">隐藏</va-button>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip } from 'vue-amazing-ui'
const tooltipRef = ref<InstanceType<typeof Tooltip> | null>(null)
function onShow() {
  tooltipRef.value?.show()
}
function onHide() {
  tooltipRef.value?.hide()
}
</script>
<template>
  <va-space>
    <va-tooltip ref="tooltipRef" tooltip="Vue Amazing UI">
      <va-button type="primary">Methods Tooltip</va-button>
    </va-tooltip>
    <va-button type="primary" @click="onShow">显示</va-button>
    <va-button @click="onHide">隐藏</va-button>
  </va-space>
</template>
```

:::

## 受控显示

_使用 `open` 属性控制浮层的显示与隐藏：传入即受控，内部触发（悬停 / 点击 / `Esc`）只经 `update:open` 上报，是否收起由该属性决定；`openControl` 为真时 `trigger: hover` 不再驱动显隐，显隐完全由 `open` 决定_

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip } from 'vue-amazing-ui'
const controlledOpen = ref<boolean>(false)
const openControlOpen = ref<boolean>(false)
</script>
<template>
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
</template>
```

:::

## 隐藏后卸载

_设置 `destroyOnHide` 后，浮层在离开动画结束时卸载 `DOM`，再次显示时重新创建并定位；默认 `false`（元素常驻，仅切换显示）。基于 `Tooltip` 的 `Popover` / `Popconfirm` 同样支持_

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip } from 'vue-amazing-ui'
const destroyOpen = ref(false)
</script>
<template>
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
</template>
```

:::

## 隐藏箭头

<va-tooltip :arrow="false" tooltip="Vue Amazing UI">
  <va-button type="primary">Hide Arrow</va-button>
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip :arrow="false" tooltip="Vue Amazing UI">
    <va-button type="primary">Hide Arrow</va-button>
  </va-tooltip>
</template>
```

:::

## APIs

### Tooltip Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| open <va-tag color="cyan">v-model</va-tag> | 文字提示是否显示；显式传入（含 `false`）即为受控，显隐以该值为准，内部触发只经 `update:open` / `openChange` 上报（不传时由内部触发自管） | boolean | undefined |
| openControl | 仅当 `trigger: hover` 时生效：移入移出连 `update:open` 都不再上报（显隐受控本身由是否传入 `open` 决定） | boolean | false |
| content | 展示的内容 | string | undefined |
| tooltip | 文字提示内容 | string | undefined |
| maxWidth | 文字提示最大宽度，单位 `px` | string &#124; number | 240 |
| bgColor | 文字提示框背景颜色，支持预设色 (`pink` &#124; `red` &#124; `yellow` &#124; `orange` &#124; `cyan` &#124; `green` &#124; `blue` &#124; `purple` &#124; `geekblue` &#124; `magenta` &#124; `volcano` &#124; `gold` &#124; `lime`) 或自定义色值 (如 `#f50` / `rgba`) | string | 'var(--va-bg-spotlight-color)' |
| placement | 文字提示位置 | 'top' &#124; 'topLeft' &#124; 'topRight' &#124; 'bottom' &#124; 'bottomLeft' &#124; 'bottomRight' &#124; 'left' &#124; 'leftTop' &#124; 'leftBottom' &#124; 'right' &#124; 'rightTop' &#124; 'rightBottom' | 'top' |
| arrow | 是否显示箭头 | boolean | true |
| arrowPointAtCenter | 箭头是否指向目标元素中心，仅当 `placement` 为复合方向 (如 `topLeft`) 时生效 | boolean | false |
| contentClass | 设置展示内容的类名 | string | undefined |
| contentStyle | 设置展示内容的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| tooltipClass | 设置文字提示的类名 | string | undefined |
| tooltipStyle | 设置文字提示的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| popupClassName | 设置浮层面板（定位盒）的类名，用于自定义面板层样式 | string | undefined |
| popupStyle | 设置浮层面板（定位盒）的样式，在皮肤变量与动画原点之后合并，可覆盖定位 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| disabled | 是否禁用文字提示，禁用后不响应任何触发 | boolean | false |
| trigger | 文字提示触发方式 (`click` 再次点击触发器收起，`click` / `contextmenu` 点击浮层之外收起) | 'hover' &#124; 'click' &#124; 'focus' &#124; 'contextmenu' | 'hover' |
| keyboard | 是否支持按键操作 (`enter` 切换显示)，仅当 `trigger: 'click'` 时生效；`esc` 关闭不受此属性控制，`trigger` 为 `click` / `contextmenu` 时始终可用 | boolean | false |
| flip | 文字提示被浏览器窗口或最近可滚动父元素遮挡时自动调整弹出位置 | boolean | true |
| showDelay | 文字提示显示的延迟时间，单位 `ms`，仅当 `trigger: hover` 时生效 | number | 100 |
| hideDelay | 文字提示隐藏的延迟时间，单位 `ms`，仅当 `trigger: hover` 时生效 | number | 100 |
| destroyOnHide | 隐藏后是否卸载弹出框 `DOM`：离开动画结束后卸载整棵浮层子树，再次显示时重新创建并重新定位（适合浮层内容较重、实例较多的场景） | boolean | false |
| getDisabled | 展示前的动态禁用判定，每次展示前求值，返回 `true` 时不展示（如文本未溢出时不需要提示） | () => boolean | undefined |
| anchor | 外部锚点：传入后不再渲染触发包裹层，触发监听、`tabindex` / `aria-describedby` 与定位均以该元素为准（此时本组件的 `$attrs` 不再下发） | HTMLElement &#124; null | null |
| to | 弹出框挂载的容器节点：显式传入时按此挂载（元素标签名 (例如 `'body'`) 或元素本身，`false` 会待在原地）；**不传时优先挂到最近的承载层内容容器**（`Modal` / `Drawer` / `Dialog` 卡片或上层浮层面板），无承载层时为 `body` | string &#124; HTMLElement &#124; false | undefined |
| zIndex | 浮层层级，优先级最高（覆盖默认层级与 `ConfigProvider` 的 `baseZIndex` 自动分配） | number | undefined |
| transitionDuration | 文字提示动画的过渡持续时间，单位 `ms` | number | 100 |
| tooltipRole | 气泡卡片的 `role`，落在 `.va-tooltip-card`（与 `tooltipStyle` 同节点）；对话框类皮肤（见 [弹出确认 Popconfirm](./popconfirm.md)）改为 `alertdialog` | string | 'tooltip' |
| tooltipLabelledby | 气泡卡片可访问名称的来源元素 `id`：`role` 为 `dialog` / `alertdialog` 时必需，普通提示无需设置 | string | undefined |
| describedBy | 是否把气泡卡片的 `id` 关联到触发器的 `aria-describedby`；对话框类面板应关闭，否则整块内容会被当作触发器的描述朗读 | boolean | true |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| tooltip | 自定义文字提示内容 | v-slot:tooltip |
| default | 自定义展示的内容 | v-slot:default |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| openChange | 显示隐藏的回调 | (open: boolean) => void |
| animationend | 显示隐藏动画结束时的回调 | (open: boolean) => void |

## Methods

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| show | 显示文字提示 | () => void |
| hide | 隐藏文字提示 | () => void |
| focusTrigger | 让焦点回到触发元素（关闭浮层后归还焦点） | () => void |
| tooltipCardRef | 气泡卡片根元素（供判定焦点是否仍在面板内） | HTMLElement &#124; null |
