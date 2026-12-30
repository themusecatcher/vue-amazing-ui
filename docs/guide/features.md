---
description: Amazing UI 组件库的核心特性——主题可调、明暗双主题、按需引入、全量 TypeScript 与 SFC 编写、支持服务端渲染
---

# 特性

<GlobalElement />

<va-alert type="info" show-icon :bordered="false">
  <template #icon>
    <TeamOutlined />
  </template>
  <p style="font-size: 18px; font-weight: 600; color: var(--va-primary-color);">Join Me</p>
  <template #description>
    <p style="font-size: 16px;">
      如果您对
      <va-gradient-text
        :size="18"
        :weight="600"
        :gradient="{
          deg: '90deg',
          from: '#09c8ce',
          to: '#eb2f96'
        }"
      >
        Vue Amazing UI
      </va-gradient-text>
      感兴趣，欢迎加入我，一起开发、维护和迭代组件库。您的贡献将帮助组件库不断的更新与完善，共同打造更
      <va-gradient-text
        :size="18"
        :weight="600"
        :gradient="{
          deg: '90deg',
          from: '#09c8ce',
          to: '#eb2f96'
        }"
      >
        Amazing
      </va-gradient-text>
      的
      <va-gradient-text
        :size="18"
        :weight="600"
        :gradient="{
          deg: '90deg',
          from: '#09c8ce',
          to: '#eb2f96'
        }"
      >
        UI
      </va-gradient-text>
      组件库！
    </p>
  </template>
</va-alert>

## 简要介绍

- 组件库采用 `Vue@{{ getVersion('vue') }}` + `TypeScript@{{ getVersion('typescript') }}` + `Vite@{{ getVersion('vite') }}` + `Less@{{ getVersion('less') }}` 实现！
- 目前共包含 `73` 个基础 `UI` 组件以及 `17` 个工具函数，并且持续探索更新中...
- 主题可调，你只需提供一个主题色，剩下的都交给我
- 顺便一提，它们全都可以 `tree shaking`
- `Vue Amazing UI` 全量使用 `TypeScript` 编写，和你的 `TypeScript` 项目无缝衔接
- 全部组件均为单文件组件 `SFC`，可直接使用源码
- 支持明暗双主题，可手动切换，也可跟随系统主题自动切换，全部组件均已适配
- 支持服务端渲染，详见[快速上手](/guide/getting-started.html#服务端渲染-ssr)
- 开箱即用，不墨迹

## 主题系统

_种子 → 派生 → `CSS` 变量 → 组件消费，`JS` 只算一次，换肤不重建组件、不闪烁_

改整套用 `ConfigProvider` 的 `theme.seed.primary`，切浅色 / 暗色用 `theme.mode`，单组件主色用 `theme.components.<组件>.primaryColor`，改某个作用域用 `--va-*`，只改单个视觉面用 `--va-<组件>-*` 令牌。

详见[定制主题](/guide/customize-theme.html)（快速上手、配置入口选型、各场景用法、变量 / 令牌清单、排查与迁移），组件令牌明细见[同页清单](/guide/customize-theme.html#组件级令牌与整组覆盖)。

## 使用方式

| 引入方式 | 特点 | 推荐度 |
| :-- | :-- | :-- |
| [全局完整注册所有组件](/guide/getting-started.html#使用组件) | 一次全量注册，引入即用，包体积最大 | <va-tag color="error" size="small">不推荐</va-tag> |
| [全局部分注册组件](/guide/import-on-demand.html#全局注册) | 手动注册需要的组件 | <va-tag color="processing" size="small">按需</va-tag> |
| [局部注册组件](/guide/import-on-demand.html#局部注册) | 单个组件内 `import` 后使用 | <va-tag color="processing" size="small">按需</va-tag> |
| [自动按需引入](/guide/import-on-demand.html#自动按需引入-强烈推荐) | `unplugin-vue-components` 自动解析并导入组件与样式 | <va-tag color="success" size="small">强烈推荐</va-tag> |
| 单文件组件 `SFC` | 无需任何安装引入，直接使用组件源码 | — |

## 样式基座

_每个组件的样式入口（如 `import 'vue-amazing-ui/es/button/style'`）已内含全局样式基座，无需单独引入（推荐使用[自动按需引入](/guide/import-on-demand.html#自动按需引入-强烈推荐)）：_

```less
// 主题变量表（--va-*）由构建期生成并内联，此处省略
:where([class^='va-'], [class*=' va-']) {
  box-sizing: border-box;

  &::before,
  &::after {
    box-sizing: border-box;
  }
}

// 原生表单控件字体兜底：只在库元素内部生效
:where([class^='va-'], [class*=' va-']) :where(input, textarea, select, button) {
  font-family: inherit;
}

body {
  -webkit-tap-highlight-color: transparent;
}

// 链接基座：只在显式主题作用域内生效，:where() 使特异性为 0
:where(.va-scope, [data-va-mode]) :where(a) {
  color: var(--va-link-color);
  text-decoration: none;
  background-color: transparent;
  cursor: pointer;
  transition: color 0.3s;

  &:hover {
    color: var(--va-link-color-hover);
  }

  &:active {
    color: var(--va-link-color-active);
  }

  &[disabled] {
    color: var(--va-text-color-disabled);
    cursor: not-allowed;
  }
}
```

| 基座规则 | 作用范围 | 是否影响宿主 |
| :-- | :-- | :-- |
| 盒模型、表单控件字体 | 带 `va-` 类名的库元素（`:where()`） | 否；`:where()` 特异性为 `0`，使用方任意同名规则均可覆盖 |
| 链接基座 | 显式主题作用域 `:where(.va-scope, [data-va-mode])` | 否；`.va-scope` 由非 `abstract` 模式的 `ConfigProvider` 携带，`abstract: true` 且配置了 `seed` / `mode` 时改用 `<html>` 上的 `data-va-mode` |
| 点击高亮抑制 | `body` | 仅声明 `-webkit-tap-highlight-color: transparent`，不重置 `margin` / `padding` / 字体等页面基线 |

链接颜色取 `--va-link-*`（默认值来自静态变量表，按种子派生后覆盖）。V4 前后的变化见[升级到 V4](/guide/namespace-migration.html#更新全局样式基线与动画名)，主题请通过 [全局化配置 ConfigProvider](/guide/components/config-provider.html) 的 `theme.seed` 定制，插入光标等页面级样式由使用方在自己的页面样式中定义。

<script setup lang="ts">
import { TeamOutlined } from '@ant-design/icons-vue'
import pkg from '../../package.json'

const dependencies = pkg.dependencies
const devDependencies = pkg.devDependencies
function getVersion (target: string): string {
  for (let name of Object.keys(dependencies)) {
    if (name === target) {
      return dependencies[name].replace('^', '')
    }
  }
  for (let name of Object.keys(devDependencies)) {
    if (name === target) {
      return devDependencies[name].replace('^', '')
    }
  }
  return ''
}
</script>
