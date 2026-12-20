---
description: 从 3.x 升级到 V4 的迁移指南：变更总览、迁移步骤与核心要点
---

# 升级到 V4

> 适用版本：`3.x` → `4.x`。

V4 包含三组破坏性变更：组件注册名、样式类名与 `scoped` 移除、全局样式基线与动画名。以下按顺序给出迁移步骤与检查清单。

## 变更总览

| 变更域 | 主要变化 | 典型症状 |
| --- | --- | --- |
| [组件注册名与模板标签](#更新组件注册名与模板标签) | 全局注册名统一加 `Va` 前缀，`resolver` 默认按 `'va'` 派生 `Va` 标签前缀 | 旧全局名模板报 `Failed to resolve component` 并空渲染 |
| [样式类名与 scoped 移除](#更新样式类名与-scoped-移除) | 类名加 `va-` 前缀、移除 SFC `scoped` | 旧类名或 `:deep()` 自定义样式命中不到 |
| [全局样式基线与动画名](#更新全局样式基线与动画名) | 解除全局 `margin` / `padding` 重置，动画与过渡名加 `va-` 前缀 | 整站间距、盒模型、链接色与动画引用变化 |

## 迁移步骤

### 升级依赖

<br/>

升级前建议先提交代码，然后升级到 V4：

::: code-group

```sh [pnpm]
$ pnpm add vue-amazing-ui@4
```

```sh [npm]
$ npm install vue-amazing-ui@4
```

```sh [yarn]
$ yarn add vue-amazing-ui@4
```

```sh [bun]
$ bun add vue-amazing-ui@4
```

:::

升级后建议用编辑器全局搜索旧类名、`:deep()` 与旧 `@keyframes` 名，逐项替换。

### 更新组件注册名与模板标签

<br/>

_全局注册名统一为 `Va` + 组件名（`Button` → `VaButton` / `<va-button>`），导出名与类型名不变；局部导入保留旧标签时不受影响，模板改为新标签时需同步调整导入别名。_

**全局注册**：`app.use(Button)` 注册出的全局名变为 `VaButton`，模板中的全局标签需改为新名（**PascalCase** / **kebab-case** 均可）：

```vue
<!-- 旧 -->
<Button type="primary">保存</Button>
```

```vue
<!-- 新 -->
<va-button type="primary">保存</va-button>
```

**局部注册**：模板保留旧标签时无需修改；若模板改为 `<VaButton>` / `<va-button>`，需同步调整导入别名，或保留局部 `<Button>` 写法：

```vue
<script setup lang="ts">
import { Button as VaButton } from 'vue-amazing-ui'
</script>
<template>
  <VaButton type="primary">保存</VaButton>
</template>
```

**全局部分注册**：导出名仍是 `Button`，`app.use()` 注册出的全局名变为 `VaButton`：

```ts
// main.ts
import { Button, Tag } from 'vue-amazing-ui'
import 'vue-amazing-ui/es/button/style'
import 'vue-amazing-ui/es/tag/style'

app.use(Button).use(Tag) // 注册为 VaButton / VaTag，模板写 <va-button> / <va-tag>
```

**自动按需引入**：`VueAmazingUIResolver()` 默认配置为 `'va'`（按词首大写派生为 `Va` 模板前缀），模板默认只识别 `<VaButton>` / `<va-button>` 等规范标签。

- **合法格式**：`prefix` 只接受小写单词（字母开头，可含数字）或连字符连接的小写多词，如 `'va'`、`'my'`、`'my-va'`。
- **词首派生**：模板前缀按词首大写派生，`'my-va'` → `MyVa`，模板写 `<MyVaButton>` / `<my-va-button>`。
- **非法值**：原 `PascalCase` 写法（如 `'Va'`、`'My'`）会在创建 `resolver` 时抛出 `TypeError`。
- **作用范围**：`prefix` 仅作用于自动按需引入，不改变全局注册名、导出名与 `CSS` 前缀。

配置示例：

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { VueAmazingUIResolver } from 'vue-amazing-ui'

export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [
        VueAmazingUIResolver({
          cjs: false, // 是否使用 lib 的 CJS 产物，默认 false
          prefix: 'va' // 标签前缀（小写单词，多词用 - 连接），默认 'va'
        })
      ]
    })
  ]
})
```

```vue
<!-- 默认 prefix: 'va' 时写 <va-button>；若改为 prefix: 'my-va'，派生前缀为 MyVa，可写 <MyVaButton> / <my-va-button> -->
<template>
  <va-button>按钮</va-button>
</template>
```

**编程式用法**：

```ts
import { h, resolveComponent } from 'vue'
import { Button } from 'vue-amazing-ui'

// 旧：resolveComponent('Button') 会触发 Failed to resolve component
// 新：通过 resolveComponent 读取全局组件时传 Va 前缀名
const GlobalButton = resolveComponent('VaButton')

// h() 直接使用导入的组件值，写法不变
const vnode = h(Button, { type: 'primary' }, () => '保存')
```

**批量替换标签**：在编辑器中全局替换模板里的旧组件标签（如 `<Button>` → `<va-button>` 或 `<VaButton>`），开始、闭合、自闭合标签及 **PascalCase** / **kebab-case** 写法均适用；`<component :is="...">` 动态标签与 `<script>` / `h()` 中的组件值引用不参与。

- 与原生 `HTML` 同名的 `9` 个 `kebab` 标签（`button` / `dialog` / `input` / `menu` / `progress` / `select` / `table` / `textarea` / `video`）不是组件标签，替换时跳过。
- `QRCode` 全局同时注册 `VaQRCode` 与别名 `VaQrCode`（`<va-qr-code>` 解析为后者），`<VaQRCode>`、`<VaQrCode>` 与 `<va-qr-code>` 均可使用。
- 替换后检查构建与运行时控制台，不应再出现 `Failed to resolve component: <旧名>` 警告。

### 更新样式类名与 scoped 移除

<br/>

_所有库类名统一加 `va-` 前缀，通用裸类名改为 `va-<组件短名>-<原名>`；组件样式不依赖 SFC `scoped`，产物不带 `data-v-*` 哈希，自定义样式更稳定；`CSS` 变量名不变。_

- **全局样式与脚本**：自定义选择器、动态拼接类名与脚本中的 `querySelector` 均按新名替换，公开类名稳定可预测，自定义样式不受构建哈希影响；裸类名按 `va-<组件短名>-<原名>` 规则对照组件源码修改。
- **宿主 `scoped` 样式**：类名改为 `va-` 前缀；宿主自身仍使用 `scoped` 时，穿透子组件内部仍保留 `:deep()`，且无需再用重复类名提高特异性，选择器更简洁。
- **Teleport 面板**：`popupClassName` 下发的面板类名不变，但面板内部公开类名需改为 `va-` 前缀。
- **Swiper 例外**：`Swiper` 官方类名保留原样，组件自有类名统一使用 `va-` 前缀。

### 更新全局样式基线与动画名

<br/>

_组件样式与宿主页面隔离：`box-sizing` 与表单字体兜底仅作用于库元素范围（带 `va-` 类名的元素及其内部原生控件），不会影响宿主全局样式；链接基座限定在 `.va-scope` / `[data-va-mode]` 主题作用域内生效；`@keyframes` 与过渡类统一使用 `va-` 前缀，避免与宿主命名冲突。_

- **页面间距与盒模型**：组件库不全局重置 `margin` / `padding`，`box-sizing` 等样式仅作用于库元素，避免污染宿主布局；宿主只需维护自身页面间距，如需统一页面基线可在入口全局样式中按需补充重置样式。
- **链接基座作用域**：链接基座仅在主题作用域内生效，不干扰宿主页面其他链接；`ConfigProvider` 非 `abstract` 模式的包裹元素带 `.va-scope`，`abstract: true` 且配置了 `seed` / `mode` 时把 `[data-va-mode]` 写到 `<html>`，需要整页链接与浮层一起跟随主题时使用 `abstract` 模式。
- **关键帧与过渡类**：`@keyframes` 统一为 `va-<组件短名>-<语义>`，过渡名与过渡类统一为 `va-<组件短名>-<原名>`，与宿主动画隔离、避免命名冲突。

### 验证

```sh
# 按项目实际脚本执行
pnpm type-check
pnpm build
pnpm test
```

完成下方[升级检查清单](#升级检查清单)并逐页目视组件样式、浮层、间距与动画。

## 升级检查清单

- [ ] **组件标签**：旧标签已替换，控制台无 `Failed to resolve component` 警告。
- [ ] **自动按需引入**：默认配置无需改动；自定义 `prefix` 已按 `4.2.0` 规范改为小写格式（原 `'Va'` / `'My'` 改为 `'va'` / `'my'`，如 `'my-va'`）。
- [ ] **局部导入**：保留旧标签的局部导入无需修改；模板改为新标签的文件已同步调整导入别名或保留局部写法。
- [ ] **样式与脚本**：自定义 `CSS` / 脚本中的旧类名、`:deep()` 与依赖 `data-v-*` 的写法已清理（宿主仍使用 `scoped` 时，穿透子组件内部保留 `:deep()`）。
- [ ] **全局样式**：页面间距与裸用组件的盒模型、链接样式已核对；需要页面基线时已在宿主侧补充重置样式。
- [ ] **动画与回归**：旧 `@keyframes`、过渡名与过渡类名已替换；类型检查、构建与单测通过，组件样式与浮层已逐页目视检查。

## 反馈

升级中遇到问题，欢迎前往 [GitHub Issues](https://github.com/themusecatcher/vue-amazing-ui/issues) 反馈（请附升级前后的版本号、报错信息与最小复现）；版本变更见[更新日志](/guide/changelog.html)。
