---
description: 安装并快速上手 Amazing UI 组件库
---

# 快速上手

<GlobalElement />

## 安装

::: code-group

```sh [pnpm]
$ pnpm add vue-amazing-ui
```

```sh [npm]
$ npm install vue-amazing-ui
```

```sh [yarn]
$ yarn add vue-amazing-ui
```

```sh [bun]
$ bun add vue-amazing-ui
```

:::

## 使用组件

> **全局完整注册（不推荐）**

_失去 `tree-shaking` 的能力，打包后有冗余代码_

```ts
import { createApp } from 'vue'
import App from './App.vue'
import VueAmazingUI from 'vue-amazing-ui'
import 'vue-amazing-ui/css'

const app = createApp(App)
app.use(VueAmazingUI)
app.mount('#app')
```

> 全局注册的组件名统一使用 `Va` 前缀（如 `VaButton`），模板支持 **kebab-case**（`<va-button>`）与 **PascalCase**（`<VaButton>`）两种写法；局部注册与自动按需引入的写法见[按需引入](./import-on-demand.md)。

> **按需引入（推荐）**

_只有导入的组件才会被打包；每个组件一个样式入口，已内含组件库全局样式基座 + 组件自身样式 + 其依赖组件样式_

```ts
import { Button, Tag } from 'vue-amazing-ui'
import 'vue-amazing-ui/es/button/style'
import 'vue-amazing-ui/es/tag/style'
```

- 全局注册：在 `main.ts` 中 `import { Button as VaButton } from 'vue-amazing-ui'` 后 `app.use(VaButton)`，注册出的全局名为 `VaButton`（`app.use(Button)` 同样注册为 `VaButton`），模板可写 `<VaButton>` 或 kebab-case `<va-button>`；组件导出名仍是 `Button`，导入别名只影响本地绑定名；
- 局部注册：在 `SFC` 中导入的绑定名即模板标签名，如 `import { Button } from 'vue-amazing-ui'` 后直接写 `<Button>`；起别名 `Button as VaButton` 后则写 `<VaButton>` 或 `<va-button>`，无需依赖全局注册名；
- **更推荐的**是[自动按需引入](./import-on-demand.md#自动按需引入-强烈推荐)：`unplugin-vue-components` 自动解析模板中用到的组件并连同样式导入，无需手写 `import`；默认识别 `Va` 前缀标签（`<va-button>`），还可通过 `resolver` 的 `prefix` 选项自定义。

## 使用类型

_所有类型均可直接从 `vue-amazing-ui` 中引入使用，无需任何额外安装_

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { ButtonProps } from 'vue-amazing-ui'
const shape = ref<ButtonProps['shape']>('default')
</script>
<template>
  <va-button :shape="shape">button</va-button>
</template>
```

## 使用工具函数

```vue
<script setup lang="ts">
import {
  dateFormat,
  formatNumber,
  throttle,
  debounce,
  transition,
  add,
  downloadFile,
  useEventListener,
  useMutationObserver,
  useScroll,
  useFps,
  useMediaQuery,
  useResizeObserver,
  useSlotsExist,
  useOptionsSupported,
  getScrollParent,
  useScrollParent
} from 'vue-amazing-ui'
</script>
```

## 服务端渲染（SSR）

_组件库不依赖浏览器全局对象即可完成 `setup`，可在 `Node` 环境直接渲染_

浮层类组件（抽屉 / 对话框 / 弹窗 / 消息 / 下拉等）默认经 `Teleport` 挂载到 `body`，服务端渲染时其内容会收集到 `ssrContext.teleports`，**需应用侧注入到 HTML**（预留 `<div id="teleports"></div>` 并用其内容替换；`Nuxt` 等框架已自动处理），否则首屏不含浮层内容，且客户端 `hydration` 会提示节点不匹配：

```ts
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'

const app = createSSRApp(App)
const ssrContext: Record<string, unknown> = {}
const html = await renderToString(app, ssrContext)
// ssrContext.teleports.body 即挂载到 body 的浮层内容，需注入到页面
```

各浮层组件均可用 `to` 指定其他挂载节点，`to: false` 表示就地渲染在当前 `DOM`，详见对应组件页的 `to` 属性。

## 浏览器支持

_下表为最低可运行版本，低于该版本的引擎不在支持范围。_

| 浏览器 | 支持版本 |
| :-- | :-- |
| `Chrome` / `Edge` | `≥ 105` |
| `Safari` / `iOS Safari` | `≥ 15.4` |
| `Firefox` | `≥ 121` |
| `Firefox ESR` | `≥ 128` |
| `Opera Mini` / `KaiOS 2.x` / `IE` | 不支持 |

`Opera Mini` 与 `KaiOS` 无法运行 `Vue 3`，因此不在支持范围。

- 少数视觉增强依赖较新的 `CSS` 特性：更低的引擎上会退化为等价的基础布局，功能与可访问性不受影响；个别组件存在此类增强时，其文档页会单独说明。
