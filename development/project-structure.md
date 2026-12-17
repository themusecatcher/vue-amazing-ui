# 组织架构 Project Structure

> 本文档描述 Vue Amazing UI 的目录结构与命名规范，是理解代码库全貌的入口。本系列 `development/` 文档聚焦组件库的**设计实现画像**（架构、机制、规范）；组件的功能与使用说明请查阅官方文档站（`docs/`）。

## 顶层目录

| 目录 / 文件 | 职责 |
| :-- | :-- |
| `components/` | 组件库源码（核心），所有组件、工具函数、样式均在此 |
| `src/` | 组件开发演示环境（`pnpm dev` 启动） |
| `index.html` | 演示环境的 HTML 入口 |
| `docs/` | VitePress 文档站（`pnpm docs:dev` 启动） |
| `types/` | 全局类型声明（`env.d.ts` 环境变量、`global-components.d.ts` 全局组件） |
| `tests/` | Vitest 测试用例 |
| `scripts/` | 开发期脚本（发布 / 部署 / 产物校验 / 文档生成），不进 npm 包；逐脚本的职责、命令与触发时机见 [scripts/README.md](../scripts/README.md) |
| `build/` | 构建后处理（`merge-component-styles.ts` 合并同一 SFC 的编号 CSS、`generate-style-entries.ts` 生成每组件样式入口、`gen-theme.ts` 生成主题静态变量表），由 `vite.config.ts` 的 `closeBundle` 调用（`gen-theme.ts` 由 `theme-css` 插件在 `buildStart` 调用） |
| `vite.config.ts` | 构建配置（三产物 dist / es / lib） |
| `tsconfig.*.json` | 各环境 TypeScript 配置：`tsconfig.json`（solution，引用 node + app）、`app`（组件与演示环境）、`dts`（声明产物，供 vite-plugin-dts）、`node`（构建期 Node：vite/vitest/eslint 配置 + `build/` + `scripts/`）、`test`（`tests/`，DOM + node 并集 + vitest 全局） |
| `vitest.config.ts` | 测试配置（独立于 vite.config.ts） |
| `postcss.config.js` | PostCSS 配置（autoprefixer 依据 `package.json` 的 browserslist **补齐**厂商前缀；注意这是「补齐」而非「清理」，源码中手写的厂商前缀仍需保留，理由见 [component-design.md](component-design.md) 的「样式规范」） |
| `eslint.config.js` | ESLint 配置 |
| `commitlint.config.js` | 提交信息校验配置 |
| `pnpm-workspace.yaml` | pnpm 工作区配置（受信依赖放行、自引用安装白名单） |
| `components.d.ts` | unplugin-vue-components 自动生成的全局组件类型声明（勿手改） |
| `development/` | 贡献者设计规范文档（即本系列文档，组织架构 / 导入导出 / 组件设计等） |

## components/ 内部结构

组件库核心目录，按职责分为组件目录与公共模块。

### 组件目录

每个组件（族）独占一个 kebab-case 目录，基础结构为「SFC + 入口」，可按需增加辅助模块（如 `modal/ModalRenderHost.ts`）：

```
components/
├── button/                 # 组件目录（kebab-case）
│   ├── Button.vue          # SFC 组件（PascalCase 文件名）
│   └── index.ts            # 组件入口（withInstall 默认导出 + 重命名后的 XxxProps）
├── auto-complete/
├── descriptions/           # 有主组件：主组件 SFC + index.ts 平铺在族目录顶层
│   ├── Descriptions.vue    # 主组件（index.ts 默认导出 withInstall 后的它）
│   ├── index.ts            # 族入口：默认导出主组件，具名导出子组件
│   └── descriptions-item/  # 子组件各占一个 kebab-case 子目录
│       ├── DescriptionsItem.vue
│       └── index.ts
├── grid/                   # 无主组件（成员平级）：全部成员各占子目录
│   ├── row/
│   │   ├── Row.vue
│   │   └── index.ts
│   ├── col/
│   └── index.ts
└── ...
```

复合目录的两种形态，按「目录内是否存在主组件」区分：

| 形态       | 判据                   | 目录顶层                | 示例                                |
| :--------- | :--------------------- | :---------------------- | :---------------------------------- |
| 主组件平铺 | 目录名即代表某个主组件 | 主组件 SFC + `index.ts` | `descriptions/`、`list/`、`select/` |
| 成员平级   | 无主组件，成员各自独立 | 仅聚合 `index.ts`       | `grid/`                             |

> 伴生而非父子关系的组件（底层组件 + `Provider` + `useXxx`）平铺在同一族目录顶层，如 `message/`、`modal/`、`dialog/`、`notification/`、`loading-bar/`。
>
> 库内共用内核同样平铺：多个「有自身样式、但仅库内引用、不对外开放」的组件共处一个目录，如 `picker/`（`DatePicker` / `TimePicker` 共用的面板，外加不产出 DOM 的壳层内核 `use-picker-shell.ts`：双轨值、逐段禁用、草稿与段激活、范围写入与回写、禁用即收起等与形态无关的值逻辑，两个壳层共用同一次实现）—— 未进 `components.ts`、也不在 `GlobalComponents` 中。它不受下一段「必须独占产物目录」的约束：该约束的主语是「可独立引入组件」，内核面板不是；它们的样式只聚合进 `picker/style` 一处。这类目录（含 `utils/`）的入口用 `export *` 全量转发、且不对库外承诺，因此其中**零引用的运行时代码导出必是死代码**（类型的存活判据不同，`PickerDisabledDate` 这类签名词汇即使零引用也保留）。维护约定：删除某处引用时连定义一起删，发现零引用导出直接清理——二者的代价不对称，留着会让后来的读者以为它还有用。
>
> 每个「拥有独立样式的可独立引入组件」必须独占一个产物目录：构建期样式入口按组件产物目录聚合（`build/generate-style-entries.ts`），同目录的多个组件会被合并为一个 `style/index.js`，故禁止为减少目录层级而把多个组件平铺到同一目录（会连带引入无关组件的样式）。
>
> **库内引入路径**：目录入口 `index.ts` 是该目录的唯一汇总出口，**跨目录**引用一律走目标目录入口（如 `components/radio`、`components/picker`），禁止 `components/<dir>/<子目录>` / `components/<dir>/<文件>` 与相对文件写法 `../<dir>/<文件>` / `./<子目录>/<文件>`。跨目录需要目录内的辅助模块（如 `picker/date-utils.ts`、`picker/keyboard.ts`）时，须由该目录 `index.ts` 先汇总再引入。**同一目录/同一族内部不受此限**：兄弟文件（`./date-utils`）、族内父目录辅助模块（`../siderHook`）与子目录入口（`./descriptions-item`）可直接引 —— 经 `index.ts` 中转会形成循环依赖。仅四类例外可直接引具体文件：① `utils/type`（组件入口装配函数）与 `utils/resolver`（按需引入专用，包根已单独导出），另放行 `components/index.ts` 的 `./style/global.less` 副作用引入；② `components/config-provider/context`（主题注入键的集中定义处，十几个组件按需 `inject`，经组件入口引入会把 `ConfigProvider.vue` 一并带进每个组件的依赖图）；③ `utils/log`（告警 / 日志统一出口，主题派生层不能引 utils 汇总入口，否则形成循环依赖）；④ 测试用例直引被测实现文件（便于锁定单个 SFC / 纯函数）。上述约束由 `eslint.config.js` 的 `custom/no-deep-component-imports` 强制（别名深引入 + 两个方向的相对文件深引入；同目录兄弟、父目录辅助模块、目录入口不拦）。`utils/style-deps` / `utils/vendor-styles` 是构建期 SSOT，只允许 `vite.config.ts` / `build/` / 测试引用，**组件内禁止引入**（不设 ESLint 例外）；其中 `vendor-styles` 还被 `tsconfig.dts.json` 排除、无 d.ts，纳入 `utils/index.ts` 会让 `utils/index.d.ts` 引用不存在的模块，属硬性约束。
>
> 三级路径收敛对产物的影响：**纯转发**入口（`picker/index.ts`）会被 Rollup 穿透，产物 import 直接改指源模块、不生成 `picker/index.js`，按需体积不变；**带本地绑定**的族入口（如 `radio/index.ts` 的 `withInstall` 默认导出）会保留为 `index.js`，产物中 `import { RadioGroup } from '../radio/index.js'` 仍保留具名符号 —— `pnpm verify:deps` 会读取该入口的导出映射，把具名导入还原到实际源模块后再推导依赖边，因此不需要在 `EXEMPTIONS` 中登记（该清单只保留 chunk 图原理上无法表达的合法依赖：异步 `import()`、条件渲染、跨包耦合，以及同目录共享纯 JS 模块被目录兜底误判 —— 如 `LayoutSider` 与 `Layout` 共用 `layout/siderHook.ts`）。
>
> 聚合入口 `index.ts` 中**任何具名导出都禁止走纯转发**——即导出项直接来自其他模块、入口自身不为它持有运行时绑定（`export { X } from './x'` 或 `import X from './x'; export { X }`）。这类导出会被 Rollup 转发优化剔除，两种表现面：
>
> - **表现面 ①：整个入口全是纯转发**（入口自身无任何本地绑定）→ 连该 `index.js` 都不生成，深层路径 `vue-amazing-ui/es|lib/<dir>` 报 `ERR_MODULE_NOT_FOUND`；
> - **表现面 ②：入口另有本地绑定**（如 `export default withInstall(X)`）、仅个别具名导出是纯转发 → 模块存在，但该具名导出不进 `index.js`，`import { useX } from 'vue-amazing-ui/es/<dir>'` 取到 `undefined`。
>
> 两种情况下 `index.d.ts` 都会照常声明，形成「类型有声明、运行时无模块」的错位。须经**本地常量**再导出持有绑定，如 `export const Row = RowComp`、`export const useMessage = useMessageImpl`。
>
> 已登记例外：`utils/index.ts` 是 `export * from` 形式的纯 barrel，展开为逐符号本地绑定成本高且无深层导入需求 —— 工具函数请从包根（`vue-amazing-ui`）或具体文件（`vue-amazing-ui/es/utils/format`）导入；`picker/index.ts`（`DatePicker` / `TimePicker` 共用的选择器内核出口）同理，内核本就无对外深层导入需求。两个例外均已列入 `scripts/prepublish-guard.ts` 的 `INDEX_DTS_WHITELIST`。
>
> **构建期专用模块**同样会形成空头声明：`utils/vendor-styles.ts` 仅被 `vite.config.ts` / `build/` 与测试引用，不参与运行时模块图，产物中本就没有对应 JS，而 `tsconfig.dts.json` 仍会为它生成 `vendor-styles.d.ts`。处置方式是把它登记进该文件的 `exclude`，使其不产出 `.d.ts`（已登记）—— 新增同类「仅构建期使用」的模块时须同步登记。
>
> 校验覆盖（两者都需已构建产物，**不在 `pnpm check` 内**）：
>
> - `pnpm guard` 第 ⑤ 项 → **表现面 ①**（`<dir>/index.d.ts` 在、`index.js` 不在），只查目录索引、不查普通文件；
> - `pnpm verify:deps` 的聚合入口导出一致性校验 → **表现面 ②**（`index.d.ts` 声明的值导出 ↔ 运行时导出的**双向**比对）；
> - 新增 `useXxx` / 子组件具名导出时仍须按上述本地常量写法自查，不要依赖校验兜底。

命名约定：

| 对象       | 约定            | 示例                             |
| :--------- | :-------------- | :------------------------------- |
| 组件目录名 | kebab-case      | `auto-complete`、`input-number`  |
| SFC 文件名 | PascalCase      | `Button.vue`、`AutoComplete.vue` |
| 入口文件   | 统一 `index.ts` | `button/index.ts`                |

### 公共模块

| 目录 / 文件                    | 职责                             |
| :----------------------------- | :------------------------------- |
| `components/utils/`            | 共享工具与 Hooks（详见下文）     |
| `components/style/global.less` | 组件库全局默认样式               |
| `components/discrete/`         | `createDiscreteApi` 命令式 API   |
| `components/components.ts`     | 组件汇总导出（命名约定集中处）   |
| `components/index.ts`          | 库入口（install + 工具函数导出） |

### utils/ 工具目录

`components/utils/` 共 20 个文件，按职责分组：

| 文件 | 职责 |
| :-- | :-- |
| `index.ts` | barrel 汇总，按分组 `export *` |
| `format.ts` | 日期 / 数字格式化 |
| `math.ts` | 精度计算 |
| `function.ts` | 节流防抖、唯一 key 生成 |
| `dom.ts` | DOM 操作、文件下载、滚动锁 |
| `hooks.ts` | 通用 Hooks（挂载状态 / 能力检测 / 事件监听 / 插槽检测等） |
| `observers.ts` | DOM 观察与滚动监听 Hooks |
| `position.ts` | 弹出定位 composable |
| `z-index.ts` | 浮层层级（z-index）管理层（`useZIndex` / `createZIndexManager` 与注入键） |
| `floating-mount.ts` | 浮层挂载点契约（同域模型：甲类浮层挂进承载层内容容器） |
| `inherit-font.ts` | 浮层字体承接（库不声明字体，`Teleport` 后显式承接锚点字体族） |
| `sider-collapsed.ts` | 侧边栏收起态契约（跨组件：`LayoutSider` 下发、`Menu` 消费的注入键） |
| `render.ts` | 内容渲染辅助（统一归一为 VNode） |
| `log.ts` | 告警 / 日志统一出口（`log` / `isDevEnv`：级别即环境策略 —— `error` 全环境、`warn` / `debug` 仅开发期，见 [component-design.md](component-design.md) 的「告警与日志 log」） |
| `controlled-model.ts` | v-model 双模字段统一实现（全库唯一的受控判定：传值即受控） |
| `namespace.ts` | 命名空间前缀常量与类名拼接辅助（CSS 类名 `va-` 前缀的唯一来源，见 [component-design.md](component-design.md) 的「命名空间约定」） |
| `type.ts` | `COMPONENT_PREFIX`（全局注册名 `Va` 前缀）与 `withInstall` 高阶函数 |
| `resolver.ts` | `unplugin-vue-components` 按需引入 resolver（返回组件的样式入口路径，见 [import-export.md](import-export.md)） |
| `style-deps.ts` | 样式依赖表（单一数据源：`componentsMap` / `styleSources` / `componentDependencies` / `stylelessComponents`，以及推导出的 `ComponentName` / `isComponentName`；脚本侧经 `tsx` 读取同一份事实） |
| `vendor-styles.ts` | 第三方样式依赖清单（单一数据源） |

> `index.ts` 是 barrel，只汇总 `format` / `math` / `function` / `dom` / `hooks` / `controlled-model` / `observers` / `position` / `z-index` / `floating-mount` / `inherit-font` / `sider-collapsed` / `log` / `namespace` / `render` 十五组；`type` / `resolver` / `style-deps` / `vendor-styles` 不属于 barrel 成员，需从具体文件引入（如 `import { withInstall } from 'components/utils/type'`）。工具函数的功能与使用说明见官方文档站 `docs/utils/functions/`。

### style/global.less

组件样式基座，只放「组件自身依赖」的声明：主题变量表（以 `@import (inline) './generated/theme.css'` 内联，该文件由 `build/gen-theme.ts` 在构建期生成，已 gitignore）、自作用域盒模型（`:where([class^='va-'], [class*=' va-'])` 及其伪元素与后代库元素，不再使用 `*` 做全局重置）、移动端点击高亮抑制（`body` 的 `-webkit-tap-highlight-color`，属性可继承、向下发）、库元素内原生表单控件字体兜底（`input` / `textarea` / `select` / `button` 的 `font-family: inherit`，见 [component-design.md](component-design.md) 的字体口径）、仅在主题作用域内生效的 `:where(a)` 低特异性链接基座。组件按需引入时都会携带此样式。

`:where()` 使特异性为 `0`，使用方任意同名规则都能覆盖 —— 链接基座写成 `:where(.va-scope, [data-va-mode]) :where(a)`，只在显式主题作用域内生效：`ConfigProvider` 非 `abstract` 模式的包裹元素带 `.va-scope`，`abstract=true` 的最外层实例把 `[data-va-mode]` 写到 `<html>`，裸用组件不会改写宿主页面链接样式。其中三个颜色读 `--va-link-*` 变量（默认值来自内联的变量表；`ConfigProvider` 按种子派生后写作用域：默认（`abstract=false`）写自身包裹元素、只作用于子树，`abstract=true` 的最外层实例写 `<html>`），因此作用域内链接颜色随主题色联动。库不再清零页面 `margin` / `padding`；页面基线（盒模型、字体、normalize 等）由宿主自备。页面级样式（插入光标 `caret-color`）不在此定义，由使用方页面样式负责；组件自带链接若需与基座不同的配色，由各组件在自己的类名下声明。

## src/ 演示环境

`pnpm dev` 启动的开发演示环境（非发布产物）：

```
src/
├── views/                  # 演示页（每个组件一个目录）
│   ├── button/             # 演示目录（kebab-case）
│   │   ├── Index.vue       # 演示页面
│   │   └── index.ts        # 路由 meta（title）
│   ├── layout/             # 布局演示页
│   ├── time-picker/        # 时间选择器演示页
│   ├── home/
│   ├── exception/
│   └── ...
├── router/                 # 自动路由（import.meta.glob）
├── layouts/                # 布局组件
├── assets/                 # 静态资源
├── theme.ts                # 演示应用共享主题（App.vue 与 router 的离散实例共用同一份）
├── App.vue
└── main.ts
```

> 演示目录使用 **kebab-case** 命名（`auto-complete`、`input-number`），与 `components/` 的目录命名保持一致。

## docs/ 文档站

`pnpm docs:dev` 启动的 VitePress 文档站（面向使用者）：

```
docs/
├── .vitepress/             # VitePress 配置与主题
│   ├── config.ts           # 站点配置（sidebar / nav / algolia / 版本号）、组件库解析到 dist 的 resolveId 钩子
│   └── theme/              # 主题（GlobalElement / VersionBadge 等全局组件、Provider 同构包裹）
├── guide/                  # 指引 + 组件文档
│   ├── components/         # 每个组件一篇 md（kebab-case）
│   ├── features.md         # 组件总览页
│   ├── getting-started.md
│   ├── import-on-demand.md
│   ├── customize-theme.md
│   ├── changelog.md
│   └── template.md         # 组件文档模板
├── utils/                  # 工具函数文档
│   ├── functions/          # 工具函数文档（kebab-case，一篇可涵盖多个关联函数）
│   └── getting-started.md
├── public/                 # 文档站静态资源（Logo / 配图等）
├── sponsor/
└── index.md
```

## 命名规范速查

| 场景         | 约定             | 示例                     |
| :----------- | :--------------- | :----------------------- |
| 组件目录     | kebab-case       | `auto-complete`          |
| SFC 组件文件 | PascalCase       | `AutoComplete.vue`       |
| 组件入口     | `index.ts`       | `auto-complete/index.ts` |
| 演示目录     | kebab-case       | `auto-complete`          |
| 组件文档     | kebab-case `.md` | `auto-complete.md`       |
| 工具函数文档 | kebab-case `.md` | `date-format.md`         |
