---
description: 组件库的按需引入（Tree Shaking）用法与手动引入写法
---

# 按需引入（Tree Shaking）

`vue-amazing-ui` 默认支持基于 `ES modules` 的 `tree shaking`，只有导入的组件才会被打包。

<GlobalElement />

## 手动引入（不推荐）

### 局部注册

```vue
<script setup lang="ts">
import { Button as VaButton, Tag as VaTag } from 'vue-amazing-ui'
// 每个组件一个样式入口（推荐写法）：内含全局样式基座 + 组件自身样式 + 其依赖组件样式（无需手动列举）
import 'vue-amazing-ui/es/button/style'
import 'vue-amazing-ui/es/tag/style'
</script>
<template>
  <va-button>button</va-button>
  <va-tag>tag</va-tag>
</template>
```

- 绑定名即模板标签名：直接导入 `Button` 写 `<Button>`；起别名 `Button as VaButton` 后写 **PascalCase**（大驼峰）的 `<VaButton>` 或 **kebab-case** 的 `<va-button>`。
- 每个组件一个样式入口，已内含全局样式基座 + 组件自身样式 + 其依赖组件样式，无需手动列举。

### 全局注册

```ts
// main.ts
import { createApp } from 'vue'
import App from './App.vue'
import { Button as VaButton, Tag as VaTag } from 'vue-amazing-ui'
// 每个组件一个样式入口（推荐写法）：内含全局样式基座 + 组件自身样式 + 其依赖组件样式
import 'vue-amazing-ui/es/button/style'
import 'vue-amazing-ui/es/tag/style'

const app = createApp(App)
app.use(VaButton).use(VaTag)
app.mount('#app')
```

- `app.use(Button)` 或 `app.use(VaButton)` 注册出的全局名统一为 `VaButton`，模板可写 **PascalCase** `<VaButton>` 或 **kebab-case** `<va-button>`；导出名仍是 `Button`，导入别名只影响本地绑定名。
- 样式入口也支持显式文件写法 `import 'vue-amazing-ui/es/button/style/index.js'`。

## 自动按需引入（强烈推荐）

使用 [`unplugin-vue-components`](https://github.com/unplugin/unplugin-vue-components) 插件按需自动加载组件：插件会自动解析模板中用到的组件，并导入组件与样式。

::: code-group

```sh [pnpm]
$ pnpm add unplugin-vue-components -D
```

```sh [npm]
$ npm install unplugin-vue-components -D
```

```sh [yarn]
$ yarn add unplugin-vue-components -D
```

```sh [bun]
$ bun add unplugin-vue-components -D
```

:::

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
// vue-amazing-ui 按需引入
import { VueAmazingUIResolver } from 'vue-amazing-ui'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [
        // auto import components from VueAmazingUI
        VueAmazingUIResolver({
          cjs: false, // whether use commonjs build, default false
          prefix: 'Va' // 组件标签前缀（PascalCase），默认 'Va'；仅作用于自动按需引入
        })
      ]
    })
  ]
})
```

然后，你可以在模板中直接使用 `vue-amazing-ui` 的所有组件，无需手动 `import` 引入，插件会自动解析并导入对应组件与样式：

```vue
<template>
  <va-button>button</va-button>
  <va-tag>tag</va-tag>
</template>
```

- 默认只识别 `Va` 前缀的组件名（`<VaButton>` / `<va-button>`）；未带前缀的 `<Button>` 不会被解析，`Vue` 会报 `Failed to resolve component: Button`。
- `prefix` 可自定义自动按需引入的标签前缀（按 **PascalCase** 传入，如 `'My'` 后可写 `<MyButton>` / `<my-button>`，插件仍按短导出名 `Button` 生成局部导入）；空串等假值回退 `'Va'`。
- `prefix` 仅作用于自动按需引入：全局注册仍只注册 `VaXxx`，导出名不变，`GlobalComponents` 类型声明不包含自定义前缀标签，`CSS` 前缀仍固定为 `va-`。
