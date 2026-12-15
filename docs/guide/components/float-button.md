# 浮动按钮 FloatButton

<GlobalElement />

_浮动按钮_

## 何时使用

- 用于网站上的全局功能
- 无论浏览到何处都可以看见的按钮

<script setup lang="ts">
import { h } from 'vue'
import {
  GlobalOutlined,
  QuestionCircleOutlined,
  CustomerServiceOutlined,
  StarFilled,
  SettingOutlined,
  SketchOutlined,
  MessageOutlined,
  CommentOutlined
} from '@ant-design/icons-vue'
function onClick(e: Event) {
  console.log('click', e)
}
function onOpenChange(open: boolean) {
  console.log('openChange', open)
}
</script>

## 基本使用

_点击悬浮按钮触发 `click` 事件；不传定位属性时默认停在视口右下角（`right` / `bottom` 均为 `40`）_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button @click="onClick">
    <template #icon>
      <GlobalOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { GlobalOutlined } from '@ant-design/icons-vue'
function onClick(e: Event) {
  console.log('click', e)
}
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button @click="onClick">
      <template #icon>
        <GlobalOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 位置

_通过 `top` / `bottom` / `left` / `right` 定位；`top` 与 `left` 分别优先于 `bottom` 与 `right`_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button>
    <template #icon>
      <MessageOutlined />
    </template>
  </va-float-button>
  <va-float-button shape="square" :top="40">
    <template #icon>
      <CommentOutlined />
    </template>
  </va-float-button>
  <va-float-button type="primary" :left="40">
    <template #icon>
      <MessageOutlined />
    </template>
  </va-float-button>
  <va-float-button type="primary" shape="square" :top="40" :left="40">
    <template #icon>
      <CommentOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { MessageOutlined, CommentOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button>
      <template #icon>
        <MessageOutlined />
      </template>
    </va-float-button>
    <va-float-button shape="square" :top="40">
      <template #icon>
        <CommentOutlined />
      </template>
    </va-float-button>
    <va-float-button type="primary" :left="40">
      <template #icon>
        <MessageOutlined />
      </template>
    </va-float-button>
    <va-float-button type="primary" shape="square" :top="40" :left="40">
      <template #icon>
        <CommentOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 尺寸

_通过 `width` / `height` 自定义按钮尺寸（默认 `44`）；图标字号不随尺寸缩放，需要时单独设置_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button :width="56" :height="56" :right="120">
    <template #icon>
      <MessageOutlined style="font-size: 24px" />
    </template>
  </va-float-button>
  <va-float-button type="primary" shape="square" :width="56" :height="56">
    <template #icon>
      <CommentOutlined style="font-size: 24px" />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { MessageOutlined, CommentOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button :width="56" :height="56" :right="120">
      <template #icon>
        <MessageOutlined style="font-size: 24px" />
      </template>
    </va-float-button>
    <va-float-button type="primary" shape="square" :width="56" :height="56">
      <template #icon>
        <CommentOutlined style="font-size: 24px" />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 类型

_通过 `type` 切换默认与主色两种类型_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button :right="96">
    <template #icon>
      <QuestionCircleOutlined />
    </template>
  </va-float-button>
  <va-float-button type="primary">
    <template #icon>
      <QuestionCircleOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button :right="96">
      <template #icon>
        <QuestionCircleOutlined />
      </template>
    </va-float-button>
    <va-float-button type="primary">
      <template #icon>
        <QuestionCircleOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 形状

_通过 `shape` 切换圆形与方形_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button type="primary" :right="96">
    <template #icon>
      <CustomerServiceOutlined />
    </template>
  </va-float-button>
  <va-float-button type="primary" shape="square">
    <template #icon>
      <CustomerServiceOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { CustomerServiceOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button type="primary" :right="96">
      <template #icon>
        <CustomerServiceOutlined />
      </template>
    </va-float-button>
    <va-float-button type="primary" shape="square">
      <template #icon>
        <CustomerServiceOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 图标

_图标可用 `icon` 属性（`VNode` 或渲染函数）传入，也可用 `#icon` 插槽自定义_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button type="primary" :right="96">
    <template #icon>
      <StarFilled spin style="color: gold" />
    </template>
  </va-float-button>
  <va-float-button
    shape="square"
    :icon="() => h(SettingOutlined, { style: 'color: #1677ff' })"
  />
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { h } from 'vue'
import { StarFilled, SettingOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button type="primary" :right="96">
      <template #icon>
        <StarFilled spin style="color: gold" />
      </template>
    </va-float-button>
    <va-float-button shape="square" :icon="() => h(SettingOutlined, { style: 'color: #1677ff' })" />
  </va-card>
</template>
```

:::

## 文字描述信息

_通过 `description` 在图标下方展示文字；两者上下排列，空间不足时通常搭配方形按钮使用_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button shape="square" description="HELP" :right="152">
    <template #icon>
      <GlobalOutlined />
    </template>
  </va-float-button>
  <va-float-button shape="square" description="HELP INFO" :right="96" />
  <va-float-button type="primary" shape="square" description="客服">
    <template #icon>
      <CustomerServiceOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { GlobalOutlined, CustomerServiceOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button shape="square" description="HELP" :right="152">
      <template #icon>
        <GlobalOutlined />
      </template>
    </va-float-button>
    <va-float-button shape="square" description="HELP INFO" :right="96" />
    <va-float-button type="primary" shape="square" description="客服">
      <template #icon>
        <CustomerServiceOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 链接跳转

_设置 `href` 后按钮渲染为 `a` 标签，跳转行为与原生链接一致，`target` 控制打开方式_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button href="https://themusecatcher.github.io/vue-amazing-ui/" :right="96">
    <template #icon>
      <img style="width: 1em; height: 1em" src="https://themusecatcher.github.io/vue-amazing-ui/amazing-logo.svg" />
    </template>
  </va-float-button>
  <va-float-button
    type="primary"
    shape="square"
    description="CSDN"
    href="https://themusecatcher.blog.csdn.net"
    target="_blank"
  />
</va-card>

::: details Show Code

```vue
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button href="https://themusecatcher.github.io/vue-amazing-ui/" :right="96">
      <template #icon>
        <img style="width: 1em; height: 1em" src="https://themusecatcher.github.io/vue-amazing-ui/amazing-logo.svg" />
      </template>
    </va-float-button>
    <va-float-button
      type="primary"
      shape="square"
      description="CSDN"
      href="https://themusecatcher.blog.csdn.net"
      target="_blank"
    />
  </va-card>
</template>
```

:::

## 菜单模式

_设置 `menuTrigger` 后，点击或悬停按钮展开 `#menu` 内的多个悬浮按钮，展开状态由 `openChange` 回传_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button shape="square" description="HELP" :right="96" menu-trigger="click" @openChange="onOpenChange">
    <template #icon>
      <CustomerServiceOutlined />
    </template>
    <template #menu>
      <va-float-button shape="square">
        <template #icon>
          <MessageOutlined />
        </template>
      </va-float-button>
      <va-float-button>
        <template #icon>
          <CommentOutlined />
        </template>
      </va-float-button>
    </template>
  </va-float-button>
  <va-float-button type="primary" menu-trigger="hover" @openChange="onOpenChange">
    <template #icon>
      <CustomerServiceOutlined />
    </template>
    <template #menu>
      <va-float-button>
        <template #icon>
          <MessageOutlined />
        </template>
      </va-float-button>
      <va-float-button>
        <template #icon>
          <CommentOutlined />
        </template>
      </va-float-button>
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { CustomerServiceOutlined, MessageOutlined, CommentOutlined } from '@ant-design/icons-vue'
function onOpenChange(open: boolean) {
  console.log('openChange', open)
}
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button shape="square" description="HELP" :right="96" menu-trigger="click" @openChange="onOpenChange">
      <template #icon>
        <CustomerServiceOutlined />
      </template>
      <template #menu>
        <va-float-button shape="square">
          <template #icon>
            <MessageOutlined />
          </template>
        </va-float-button>
        <va-float-button>
          <template #icon>
            <CommentOutlined />
          </template>
        </va-float-button>
      </template>
    </va-float-button>
    <va-float-button type="primary" menu-trigger="hover" @openChange="onOpenChange">
      <template #icon>
        <CustomerServiceOutlined />
      </template>
      <template #menu>
        <va-float-button>
          <template #icon>
            <MessageOutlined />
          </template>
        </va-float-button>
        <va-float-button>
          <template #icon>
            <CommentOutlined />
          </template>
        </va-float-button>
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 气泡卡片

_通过 `tooltip` 设置气泡内容，`tooltipProps` 可透传 `Tooltip` 的属性_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button tooltip="Diamond" :right="96">
    <template #icon>
      <SketchOutlined />
    </template>
  </va-float-button>
  <va-float-button
    type="primary"
    tooltip="Diamond"
    :tooltip-props="{
      bgColor: '#fff',
      tooltipStyle: {
        fontWeight: 500,
        color: 'rgba(0, 0, 0, 0.88)'
      },
      placement: 'top'
    }"
  >
    <template #icon>
      <SketchOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { SketchOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button tooltip="Diamond" :right="96">
      <template #icon>
        <SketchOutlined />
      </template>
    </va-float-button>
    <va-float-button
      type="primary"
      tooltip="Diamond"
      :tooltip-props="{
        bgColor: '#fff',
        tooltipStyle: {
          fontWeight: 500,
          color: 'rgba(0, 0, 0, 0.88)'
        },
        placement: 'top'
      }"
    >
      <template #icon>
        <SketchOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 自定义层级

_通过 `zIndex` 调整按钮层级（默认 `99`）；按钮上的气泡是浮层（默认 `1070`），恒在按钮之上_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button tooltip="Diamond" :right="96">
    <template #icon>
      <SketchOutlined />
    </template>
  </va-float-button>
  <va-float-button type="primary" tooltip="Diamond" :z-index="3000">
    <template #icon>
      <SketchOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { SketchOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button tooltip="Diamond" :right="96">
      <template #icon>
        <SketchOutlined />
      </template>
    </va-float-button>
    <va-float-button type="primary" tooltip="Diamond" :z-index="3000">
      <template #icon>
        <SketchOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## 徽标数

_通过 `badgeProps` 在按钮右上角叠加徽标，属性与 `Badge` 一致_

<br/>

<va-card width="100%" style="height: 300px; transform: translate(0)">
  <va-float-button :badge-props="{ dot: true }" :right="152">
    <template #icon>
      <MessageOutlined />
    </template>
  </va-float-button>
  <va-float-button :badge-props="{ value: 5, color: 'blue' }" :bottom="100">
    <template #icon>
      <CommentOutlined />
    </template>
  </va-float-button>
  <va-float-button :badge-props="{ value: 5 }">
    <template #icon>
      <CommentOutlined />
    </template>
  </va-float-button>
  <va-float-button :badge-props="{ value: 123 }" :right="96">
    <template #icon>
      <CommentOutlined />
    </template>
  </va-float-button>
</va-card>

::: details Show Code

```vue
<script setup lang="ts">
import { MessageOutlined, CommentOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-card width="100%" style="height: 300px; transform: translate(0)">
    <va-float-button :badge-props="{ dot: true }" :right="152">
      <template #icon>
        <MessageOutlined />
      </template>
    </va-float-button>
    <va-float-button :badge-props="{ value: 5, color: 'blue' }" :bottom="100">
      <template #icon>
        <CommentOutlined />
      </template>
    </va-float-button>
    <va-float-button :badge-props="{ value: 5 }">
      <template #icon>
        <CommentOutlined />
      </template>
    </va-float-button>
    <va-float-button :badge-props="{ value: 123 }" :right="96">
      <template #icon>
        <CommentOutlined />
      </template>
    </va-float-button>
  </va-card>
</template>
```

:::

## APIs

### FloatButton Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| top | 按钮定位的上边距，单位 `px` | number &#124; string | undefined |
| bottom | 按钮定位的下边距，单位 `px` | number &#124; string | 40 |
| left | 按钮定位的左边距，单位 `px` | number &#124; string | undefined |
| right | 按钮定位的右边距，单位 `px` | number &#124; string | 40 |
| zIndex | 设置按钮的 `z-index` | number | 99 |
| width | 浮动按钮宽度，单位 `px` | number &#124; string | 44 |
| height | 浮动按钮高度，单位 `px` | number &#124; string | 44 |
| type | 浮动按钮类型 | 'default' &#124; 'primary' | 'default' |
| shape | 浮动按钮形状 | 'circle' &#124; 'square' | 'circle' |
| icon | 浮动按钮图标，`prop` 支持 `VNode` / 渲染函数；插槽形态请用同名 `#icon` 插槽 | VNode &#124; (() => VNode) | undefined |
| description | 文字描述信息 | string | undefined |
| href | 点击跳转的地址，指定此属性按钮的行为和 `a` 链接一致 | string | undefined |
| target | 相当于 `a` 标签的 `target` 属性，`href` 存在时生效 | '\_self' &#124; '\_blank' | '\_self' |
| menuTrigger | 浮动按钮菜单显示的触发方式 | 'click' &#124; 'hover' | undefined |
| tooltip | 气泡卡片的内容 | string | undefined |
| tooltipProps | `Tooltip` 组件属性配置，参考 [Tooltip Props](./tooltip.md#tooltip-props) | [TooltipProps](./tooltip.md#tooltip-props) | {} |
| badgeProps | 带徽标的浮动按钮（不支持 `status` 以及相关属性），参考 [Badge Props](./badge.md#badge-props) | [BadgeProps](./badge.md#badge-props) | {} |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| tooltip | 自定义气泡卡片的内容 | v-slot:tooltip |
| icon | 自定义浮动按钮图标 | v-slot:icon |
| description | 自定义文字描述信息 | v-slot:description |
| menu | 自定义菜单按钮 | v-slot:menu |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| click | 点击浮动按钮时的回调 | (e: Event) => void |
| openChange | 浮动按钮菜单展开收起时的回调 | (open: boolean) => void |
