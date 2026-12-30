---
description: '通过 ConfigProvider 的 theme 与 CSS 变量定制主题：种子、明暗模式、组件级主色与组件令牌'
---

# 定制主题

<GlobalElement />

更换整套配色、切换明暗模式或仅调整某个组件，均可通过 `ConfigProvider` 的 `theme` 配合 `CSS` 变量完成：**修改 `seed.primary` 一个主色，常态 / 悬停 / 按下 / 浅底 / 描边同步变化**。默认主题色为 <va-tag :bordered="false" color="#1677ff">#1677ff</va-tag>，无需任何配置。

> 本页依次给出快速上手、配置入口选型、分场景用法、排查与变量 / 令牌清单、迁移；可交互示例与完整 `API` 见[全局化配置 ConfigProvider](/guide/components/config-provider.html)。

## 快速上手

在应用最外层包一次 `ConfigProvider`，传 `theme` 与 `:abstract="true"`（变量写到 `<html>`，页面链接与弹窗一并跟随）：

```vue
<!-- App.vue -->
<script setup lang="ts">
import type { ConfigProviderTheme } from 'vue-amazing-ui'
const theme: ConfigProviderTheme = {
  seed: { primary: '#1677ff' },
  mode: 'light'
}
</script>
<template>
  <va-config-provider :abstract="true" :theme="theme">
    <RouterView />
  </va-config-provider>
</template>
```

- 修改 `seed.primary` 即可更换整套配色，见[颜色种子](#颜色种子-seed)；
- 将 `mode` 设为 `'dark'` 或 `'auto'` 即可切换明暗，见[明暗模式](#明暗模式-light-dark-auto)；
- 仅作用于某块区域时，去掉 `:abstract="true"` 并将区域包裹在 `ConfigProvider` 内，见[作用域换肤](#作用域换肤-嵌套-configprovider)。

## 配置入口选型

_按调整目标选择配置入口；作用范围自上而下逐级收窄，冲突时按普通 `CSS` 级联处理_

| 调整目标 | 配置入口 | 生效范围 | 对应演示 |
| :-- | :-- | :-- | :-- |
| 品牌色 / 成功·警告·错误色 / 中性基调 | `theme.seed` | 整页或整个子树 | [种子换色](/guide/components/config-provider.html#种子换色-全组件联动) |
| 浅色 / 暗色 / 跟随系统 | `theme.mode` | 整页或整个子树 | [明暗模式](/guide/components/config-provider.html#明暗模式-light-dark-auto) |
| 某个组件的整套主色（如将按钮主色设为绿色） | `theme.components.<组件>.primaryColor` | 该组件的全部状态 | [组件级主色](/guide/components/config-provider.html#组件级主色-theme-components) |
| 某个组件的某个细节（如滑块手柄的光环色） | `--va-<组件>-*` 组件令牌 | 单个视觉面 | [组件令牌](/guide/components/config-provider.html#组件令牌-单组件细节覆盖) |
| 某个全局语义色 / 仅调整某个区域 | `--va-*` 全局变量 / 嵌套 `ConfigProvider` | 该子树 | [作用域换肤](/guide/components/config-provider.html#作用域换肤-嵌套-configprovider) |
| 单个实例 | 组件 `prop`（如 `Button.color`）或 `style` | 该实例 | — |

配置入口选择顺序：**优先 `seed`，其次 `components`，最后组件令牌**。越靠后作用范围越局部，也越需要自行维护悬停 / 按下等状态。

### 覆盖顺序

```text
组件实例 prop / style（行内）
  > 最近一层祖先上的组件令牌
    > theme.components（写在作用域节点）
      > seed 派生的全局变量
        > 静态默认表
```

同一个变量冲突时按普通 `CSS` 级联处理；`--va-button-primary-color` 与 `--va-primary-color` 之间不是优先级，而是 `var(a, b)` 的回退顺序。

## 颜色种子：seed

| 种子 | 默认值 | 说明 |
| :-- | :-- | :-- |
| `primary` | <span class="doc-color-value" style="--swatch: #1677ff"><i class="doc-color-swatch"></i> `#1677ff`</span> | 品牌主色 |
| `success` | <span class="doc-color-value" style="--swatch: #52c41a"><i class="doc-color-swatch"></i> `#52c41a`</span> | 成功色 |
| `warning` | <span class="doc-color-value" style="--swatch: #faad14"><i class="doc-color-swatch"></i> `#faad14`</span> | 警告色 |
| `error` | <span class="doc-color-value" style="--swatch: #ff4d4f"><i class="doc-color-swatch"></i> `#ff4d4f`</span> | 错误 / 危险色 |
| `info` | 跟随 `primary` | 信息色；未传时复用主色的三件套 |
| `neutralText` | <span class="doc-color-value" style="--swatch: #000000"><i class="doc-color-swatch"></i> `#000000`</span> | 中性文本基准（透明度阶梯的叠加色） |
| `neutralBg` | <span class="doc-color-value" style="--swatch: #ffffff"><i class="doc-color-swatch"></i> `#ffffff`</span> | 中性背景基准（显式传入时两个模式共用） |

种子只接受**不透明**的 `#rgb` / `#rrggbb`（`#rrggbbff` 会收敛为 `6` 位）；半透明值（如 `#1677ff80`）会在开发环境告警并回退该字段默认值，不影响其余字段。

- 在线演示：[种子换色](/guide/components/config-provider.html#种子换色-全组件联动)、[语义种子](/guide/components/config-provider.html#语义种子-success-warning-error-info)。

## 明暗模式：light / dark / auto

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { ConfigProviderTheme, ThemeMode } from 'vue-amazing-ui'
const mode = ref<ThemeMode>('light')
const theme = ref<ConfigProviderTheme>({ mode: mode.value })
</script>
<template>
  <va-config-provider :abstract="true" :theme="theme">
    <RouterView />
  </va-config-provider>
</template>
```

- `mode="light" | "dark"` 显式指定；未传则继承外层（最外层为浅色）；
- `mode="auto"` 跟随系统 `prefers-color-scheme`，变化时自动重写变量，卸载后解除监听；
- 最外层只切 `mode`、没有可继承的种子时，`Provider` 只写 `data-va-mode`，由静态默认表接管；暗色表同时输出 `color-scheme: dark`；
- 在线演示：[明暗模式切换](/guide/components/config-provider.html#明暗模式-light-dark-auto)。

::: tip `mode="auto"` 与 SSR 首帧
`abstract: false` 时变量序列化进包裹元素，`SSR` 首帧即自定义色；`abstract: true` 首帧沿用静态默认表，挂载后写入 `<html>`。服务端读不到 `prefers-color-scheme`，`mode="auto"` 首帧按浅色输出、客户端补写；需要首帧即暗色请在 SSR 侧显式传 `mode="dark"`。
:::

## 组件级主色：theme.components

_只覆盖某个组件的主题色，其余组件仍用全局种子；组件配置优先于 `seed`_

```vue
<script setup lang="ts">
import type { ConfigProviderTheme } from 'vue-amazing-ui'
const theme: ConfigProviderTheme = {
  seed: { primary: '#1677ff' },
  components: {
    Button: { primaryColor: '#18a058' },
    Slider: { primaryColor: '#18a058' }
  }
}
</script>
<template>
  <va-config-provider :theme="theme">
    <va-button type="primary">Button 使用组件主色</va-button>
    <va-slider :value="40" />
  </va-config-provider>
</template>
```

这里只覆盖**通用主色**；组件内部的细分令牌（如 `Slider` 的 `rail` / `tooltip`、`Button` 的 `ripple`）用[组件级令牌](#组件级令牌与整组覆盖)覆盖。

- 优先于 `seed`；运行期移除配置（整体替换 `theme` 或删除 `components.Button`）回落 `seed`；
- 与 `seed` 同一校验口径（`#rgb` / `#rrggbb` / `#rrggbbff`），非法值告警并忽略该组件配置；
- 当前有 `40` 个组件接入（清单见[组件级令牌](#组件级令牌与整组覆盖)），未接入的键名会在开发环境告警；
- 只影响该组件自身的主色使用点；组合组件内的子组件（如 `InputSearch` 内的 `Input`）按各自 `theme.components` 配置；
- 写在作用域节点上，优先级高于 `seed` 与外层祖先的 `--va-primary-*`；沿 `DOM` 继承，内层只改 `seed` 不会重置外层组件配置，需要重置时显式设置 `primaryColor`；
- 按 `Provider` 解析出的 `mode` 派生；页面用纯 `CSS` `data-va-mode` 切暗色时请同时传 `mode`；
- `abstract: true` 时须与 `seed` / `mode` 放在同一个 `Provider` 上，只有组件配置时用 `abstract: false`；
- 在线演示：[组件级主色](/guide/components/config-provider.html#组件级主色-theme-components)。

## 组件级令牌与整组覆盖

_只想改某一个组件时（例如「主色按钮变绿、链接仍是品牌蓝」），用 `--va-<组件>-*`；下面是完整清单与覆盖约定_

- 与全局令牌一样是继承的 `CSS` 变量，写在任意祖先选择器上即生效，不需要碰库内部类名；
- 只覆盖常态会出现「悬停跳回默认色」，请整组覆盖（常态 / 悬停 / 按下）；底色类令牌要同时看前景色（如滑动输入条的气泡）；
- 在线演示：[组件令牌覆盖](/guide/components/config-provider.html#组件令牌-单组件细节覆盖)。

<!--@include: ./parts/component-vars.md-->

## 单变量覆盖：`--va-*`

_`--va-*` 是公开契约，宿主可直接在任意作用域覆盖_

```css
.my-panel {
  --va-primary-color: #ff6900;
  --va-primary-color-hover: #d95a00;
  --va-primary-color-active: #b34b00;
}
```

::: warning
只覆盖 `--va-primary-color` 会出现「常态变了、悬停没变」。换色请用 `ConfigProvider.seed` 派生整套；只改某个组件时用 `theme.components.<Component>.primaryColor`。
:::

## 作用域换肤：嵌套 ConfigProvider

_主题沿 `DOM` 级联：在某个区域外层再包一个 `ConfigProvider`，换肤只作用于该子树_

```vue
<template>
  <va-config-provider :theme="{ seed: { primary: '#1677ff' } }">
    <va-button type="primary">外层主色</va-button>
    <va-config-provider :abstract="false" :theme="{ seed: { primary: '#18a058' } }">
      <va-button type="primary">子树主色</va-button>
    </va-config-provider>
  </va-config-provider>
</template>
```

- 默认 `abstract: false`：变量与 `data-va-mode` 写在包裹元素上，仅作用于自身子树，`SSR` 首帧可直接序列化；
- 页面级生效（`body` 背景、页面链接等）由最外层 `:abstract="true"` 写入 `<html>`；嵌套层传 `true` 会告警且只能随外层生效；
- 作用域内的浮层（弹窗 / 下拉 / 消息等）自动跟随当前作用域；
- 内层 `Provider` 自身配置主题时，其浮层只带内层配置：外层 `theme.components` 不会进入内层浮层；外层仅用 `abstract: false` 切 `mode`（无 `seed`）时内层浮层也拿不到该模式；需要时把应用级主题放在最外层 `:abstract="true"`，或在内层重复配置；
- 嵌套实例未传 `mode` 继承外层模式；未传 `seed` 继承外层种子，传了则**整体替换**，不做逐字段合并；
- 组件级配置沿 `DOM` 继承：内层 `theme.components` 覆盖外层；要再覆盖写在更靠近组件的元素上，或用组件实例 `prop`；
- 只配置 `theme.components` 的实例不能传 `abstract: true`（会告警，应用级组件配置请与 `seed` / `mode` 同层）；未传 `theme` 或传空对象不占用主题名额；
- 主题作用域在组件挂载时确定：运行期给父级增删主题不会改变已挂载子级的判定，需要动态切换请重新挂载子树，或改用 `abstract: false`；
- 在线演示：[作用域换肤](/guide/components/config-provider.html#作用域换肤-嵌套-configprovider)。

## 运行期切换：响应式 theme

_修改种子即可，推荐用 `computed` 派生；整体替换 `theme` 对象或就地改写 `seed` 字段都会生效_

```vue
<!-- App.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ConfigProviderTheme } from 'vue-amazing-ui'
const primary = ref<string>('#ff6900')
const theme = computed<ConfigProviderTheme>(() => ({
  seed: { primary: primary.value }
}))
</script>
<template>
  <!-- 应用级主题：显式 abstract=true，变量写到 <html>，浮层与页面链接一并跟随 -->
  <va-config-provider :abstract="true" :theme="theme">
    <RouterView />
  </va-config-provider>
</template>
```

- 在线演示：[运行期切换主题](/guide/components/config-provider.html#运行期切换-响应式-theme)。

## 脚本取色：derive

_组件样式只读 `CSS` 变量；需要在 `JS` / `canvas` / `SVG` 里拿到同一份色值时，用主入口导出的 `derive`_

```ts
import { derive } from 'vue-amazing-ui'
import type { ThemeVars } from 'vue-amazing-ui'

// 与 <va-config-provider :theme="{ seed, mode }"> 写出的 42 个变量逐值一致
const vars: ThemeVars = derive({ primary: '#18a058' }, 'dark')
vars['--va-primary-color'] // => '#178b4e'
```

- `derive(seed?, mode?)`：`seed` 为 `ThemeSeed`（未传字段取默认值），`mode` 为已解析的 `'light'` / `'dark'`（缺省 `'light'`），不接受 `'auto'`；
- 返回 `ThemeVars`（`42` 个 `--va-*` 的只读快照，键名见[颜色变量清单](#颜色变量清单-42-个-va)），`ThemeSnapshot` 是它的只读别名；
- 其它主题出口：`DEFAULT_PRIMARY` / `DEFAULT_SEEDS`、`THEME_VAR_NAMES`、`MODE_ATTRIBUTE`。

## 排查清单：颜色没生效

_按配置入口定位，再检查作用域与覆盖范围_

| 现象 | 先查 |
| :-- | :-- |
| 只有这一个组件不对 | 是否被实例 `style` / `color` `prop` 等更高优先级覆盖 |
| 悬停或按下跳回默认色 | 只覆盖了常态，需整组覆盖（常态 / 悬停 / 按下） |
| 弹窗 / 下拉没跟随 | 作用域模式下是否在 `Provider` 子树内；应用级主题是否用了 `abstract: true` |
| 暗色只变了一半 | 纯 `CSS` 切暗色时 `data-va-mode` 必须写在实际作用域节点上 |
| 覆盖了组件令牌但无效 | 该视觉面是否已公开（见[组件级令牌](#组件级令牌与整组覆盖)），是否写在 `<style>` 声明而非消费处 |
| 自定义 `SVG` 不变色 | `fill` 是 `presentation attribute`，不解析 `var()`，请写进 `style` |

实践建议：

- **应用根部只放一个 `Provider`**：`abstract: true` + `seed` / `mode`，页面内需要局部换肤时再嵌套 `abstract: false`；
- **不要用令牌重复配置同一个颜色**：优先用 `theme.components` 让系统派生状态，令牌只用于细部件；
- **在 `JS` / `canvas` / `SVG` 中取色**：用主入口公开的 `derive(seed, mode)`，与 `--va-*` 逐值一致；
- **品牌色偏浅时主动换深色**：系统不替品牌色做对比度兜底，主色文字与白字对比度不足时应更换主色，或单独覆盖 `--va-primary-text-color` / `--va-text-color-solid`。

## 颜色变量清单：42 个 `--va-*`

_共 `42` 个；按语义分组如下_

| 分组 | 变量 |
| :-- | :-- |
| 主色 | `--va-primary-color` / `-hover` / `-active`；`--va-primary-bg-color` / `--va-primary-border-color` / `--va-primary-text-color` |
| 语义色 | `--va-{success,warning,error,info}-color` / `-bg-color` / `-border-color` |
| 文本 | `--va-text-color-1` / `-2` / `-3` / `--va-text-color-solid` / `--va-text-color-disabled` |
| 背景 | `--va-bg-container-color` / `--va-bg-elevated-color` / `--va-bg-layout-color` / `--va-bg-spotlight-color` / `--va-bg-brand-dark-color` / `--va-bg-brand-dark-deep-color` |
| 边框 | `--va-border-color` / `--va-border-split-color` |
| 填充 | `--va-fill-color-1` / `--va-fill-color-2` / `--va-fill-color-3` / `--va-fill-color-4` |
| 阴影 | `--va-shadow-color` / `--va-focus-shadow` / `--va-popup-shadow` |
| 遮罩 | `--va-mask-color` |
| 链接 | `--va-link-color` / `-hover` / `-active` |

- `--va-primary-text-color` / `--va-link-*` 与主色同值，**不做对比度改写**；前者服务主色文字场景（`Menu` 选中项、`Tabs` 激活页签、`Pagination` 当前页），可单独覆盖以区分色块与文字；`--va-text-color-solid` 是实色底 / 遮罩上的文字色，两种模式恒为白；
- `--va-bg-elevated-color` 是浮层底（浅色 `#ffffff` / 暗色 `#1f1f1f`），`Modal` / `Drawer` / `Message` / `Notification` / `Dialog` / `Popover` / `Dropdown` / `Select` 面板 / 日期面板 / `ColorPicker` 面板都取它；`--va-bg-spotlight-color` 是反色浮层底，`Tooltip` 默认取它；`--va-mask-color` 两模式固定 `rgba(0, 0, 0, 0.45)`，用于全部遮罩；
- `--va-bg-brand-dark-color` / `--va-bg-brand-dark-deep-color` 是品牌色暗底，`Menu` 的 `theme="dark"` 皮肤取它作底色，换主题色时同步换色相；配置 `theme.components.Menu.primaryColor` 时按该组件主色重新派生；
- `--va-fill-color-1` ~ `4` 是中性叠加档位（`3` 最强、`4` 最淡）：`3` 为 `Watermark` 默认水印色，`4` 用于默认标签底、`Result` 内容区底纹、表格展开行；阴影变量是完整 `box-shadow` 值，`--va-shadow-color` 为局部 / 方向性阴影基色，不要拿 `--va-fill-color-2` 当阴影色（暗色下是白色会形成光晕）。

::: tip 关于可读性
系统不替品牌色做对比度兜底：主色偏浅（如黄色、亮青）时，主色文字与白字对比度会不足。此时请换用更深的品牌色，或单独覆盖 `--va-primary-text-color` / `--va-text-color-solid`。
:::

## 暗色覆盖范围：固定色值

_`mode="dark"` 覆盖所有消费 `--va-*` 的样式；下列颜色按设计固定，不随明暗切换_

- `Tag` 的预设色板（`pink` / `red` / `blue` 等 `13` 色）按模式声明为组件继承变量（`--tag-*`，组件自有资产，不属于 `--va-*` 契约），嵌套作用域与带 `data-va-mode` 的浮层都取最近作用域的值；
- `Badge` / `Result` 的自定义色板浅色值固定、暗色另有一套覆盖；语义状态（`success` / `processing` / `error` / `warning`）与 `Timeline` 圆点取 `--va-*`，随模式切换；
- 深色 `Sider` 与 `theme="dark"` 的 `Menu` 是独立预设皮肤（启用只由各自属性决定，不随 `data-va-mode` 切换）；`Menu` 三个表面色默认由主色派生，需要跟随明暗模式或与页面容器同色时，把 `--va-menu-background` / `--va-menu-popup-background` / `--va-menu-inline-submenu-background` 指向 `--va-bg-container-color` / `--va-bg-elevated-color` / `--va-fill-color-1`；
- `Image` 预览与 `Video` 播放器的固定 `chrome`（深色底 + 白色图标）、各类中性投影固定；`Watermark` 默认取 `--va-fill-color-3`，显式传 `textStyle.color` 时脱离主题。

::: warning 自定义 SVG 不要写 `fill="var(--va-*)"`
SVG 的 presentation attribute（`fill` / `stroke` / `stop-color`）不解析 CSS 变量，写上去会被静默忽略并退回默认色。请写成 `style="fill: var(--va-fill-color-2)"` 或用 CSS 类绑定，`pnpm verify:theme` 会对该写法直接报错。
:::

## 迁移：旧版主题 API

_旧版 `theme.common.primaryColor` / `theme.Button.primaryColor` 已改为 `seed` / `components`，`abstract` 默认值与被移除的工具函数见下方_

```diff
- <va-config-provider :theme="{ common: { primaryColor: '#ff6900' } }">
+ <va-config-provider :theme="{ seed: { primary: '#ff6900' } }">

- <va-config-provider :theme="{ Button: { primaryColor: '#18a058' } }">
+ <va-config-provider :theme="{ components: { Button: { primaryColor: '#18a058' } } }">
```

- 组件级主色（`theme.Button.primaryColor`）改为 `theme.components.Button.primaryColor`，只覆盖通用主色；更细的部件颜色用[组件级令牌](#组件级令牌与整组覆盖)或在子树外层包一个 `ConfigProvider` 换肤；
- `abstract` 默认值由 `true` 改为 `false`：不写 `abstract` 时渲染包裹元素（`tag` 可改为 `span` 等行内元素），主题只作用于自身子树；页面级主题在最外层显式传 `:abstract="true"`，嵌套层保持默认；
- 旧版由 `JS` 注入的 `--<组件名>-primary-color` 一类主题对象已移除：曾用这些变量覆盖配色的样式改用 `--va-<组件>-*` 组件令牌（组件私有变量不对外承诺）；
- 取色改用 `derive(seed, mode)`；`getColorPalettes` / `getAlphaColor` 已移除；
- `rafTimeout` / `cancelRaf` 改用 `setTimeout` / 原生 `requestAnimationFrame`（`AnimationFrameID` 一并移除）；`toggleDark` 改用 `theme.mode` 或直接写 `<html data-va-mode="dark">`；
- 旧版行内变量覆盖写法改为上文 `--va-*`（优先级随级联关系变化）。

## 进阶：主题如何派生

_了解「改一个种子为什么能联动全套配色」时可读；动手使用不需要先理解它。_

- `7` 个种子加 `mode` 先摊成 `10` 级色阶，再按固定档位映射语义角色：浅底 `1` 档、描边 `3` 档、链接悬停 `4` 档、悬停 `5` 档、常态与主色文字 `6` 档、按下 `7` 档；
- 暗色色阶方向相反（悬停 / 按下取 `7` / `5` 档）；暗色不是第二套种子，而是同一组种子的另一个派生入参；
- 派生结果落地为 `42` 个 `--va-*` 写到作用域节点，组件只读变量、靠 `CSS` 继承变色。

```text
seed + mode ──┐
              ├─→ derive(seed, mode) ─→ 42 个 --va-* ─┐
components ───┘                                     ├─→ 写到作用域节点 ─→ CSS 继承 ─→ var(--va-*)
                                                    ┘
```

构建期静态表、变量表、浮层转发、`<html>` 写入仲裁、内部桥与公开令牌约定、`verify:theme` 守护等实现细节见仓库 `development/theme-system.md`。

## 离散 API：与 `createDiscreteApi` 的关系

_离散实例的浮层挂在 `body`：传了 `configProviderProps.theme` 时主题写到浮层根节点，未传时从 `<html>` 继承主应用主题_

它不会改写 `<html>`，`dispose()` 也不会误清除主应用写入的变量；`configProviderProps.theme`（含 `seed` / `mode` / `components`）作用于该实例自己的浮层，不污染全局。示例见[离散 API 的主题](/guide/components/config-provider.html#离散-api-的主题)。
