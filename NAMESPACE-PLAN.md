# 组件库命名空间改造方案（临时施工文档 · v10）

> **用途**：一次性施工图。新会话只读本文件即可开发、验收、发版，无需回溯历史讨论。
> **生命周期**：4.0.0 发布完成（或用户宣布终止）后**整份删除**，沉淀内容迁入 `development/component-design.md` 与 `docs/guide/`。
> **维护约定**：每完成一个阶段更新第 12 节进度表；发现文档与代码不符时**先改文档再改代码**。
> **v8 修订（2026-12-14）**：三个版本定为**三个 minor**（3.10.0 / 3.11.0 / 3.12.0），不再用 major。版本号替换只改标签，分支、阶段、顺序、验收全部不变；依据是本仓库破坏性 API 变更走 minor/patch 的既有惯例（见 1.2）。
> **v9 修订（2026-12-15）**：新增 D19（自动按需引入 resolver 支持可配置标签前缀，默认 `Va`）与 N2.1 阶段；全局注册名、导出名、类型声明与 CSS 前缀保持固定不变。
> **v10 修订（2026-12-15）**：三个 minor（3.10.0 / 3.11.0 / 3.12.0）**合并为一个 major 4.0.0**（见 1.2 与 D20）。决策依据从「上线节奏」改为「实际意义」：版本号承担 semver 自动升级阻断与一次性迁移说明，阶段隔离与验收闸门保留在同一分支内（N1 → B3 顺序与任务不变）。

---

## 0. 新会话如何启动

1. 读第 2 节（已定决策）——结论，**不要重新论证**。
2. 读第 1 节（结论速览）确认当前阶段（所有阶段同属 4.0.0）。
3. 跑第 3.2 节「漂移校验」，与基线不一致先标注修正值。
4. 从第 12 节挑第一个未完成阶段，按第 6 节该阶段的「任务 → 验收」执行；阶段完成后更新进度表并汇报。
5. 阶段交付时才进第 9 节；**AI 不执行 `git commit` / `git push` / `git merge` 的推送动作**，只产出信息与命令。

---

## 1. 结论速览

### 1.1 版本形态：单个 major 4.0.0，分支内分阶段

| 版本 | 语义 | 分支 | 内容 | 用户要做什么 | 目标日期 |
|---|---|---|---|---|---|
| **4.0.0** | major（组件名 / 样式契约 / 全局级联一次） | `refactor/v4-namespace`（单一分支，覆盖 N / R / B 全部阶段） | `<Button>` → `<VaButton>` / `<va-button>`；类名加 `va-` + 去 `scoped`；全局 reset / `box-sizing` / 链接基座 / 动画名 | 按单一迁移文档（标签 → 类名 → 基座）一次改完 | 不设硬性日期 |

阶段划分见 1.3；所有阶段同属 4.0.0，只在整版结束时发布一次。

### 1.2 为什么合并为一个 major 4.0.0（而不是 3 个 minor 或三合一 3.10.0）

**结论**：三个机械变换合并进单个 **4.0.0**。衡量标准是「实际意义」（上线时间早晚不作考量）：版本号承担两件真实职责，阶段隔离不必靠发版实现。

| 维度 | 单 major 4.0.0 | 3 个 minor（3.10 / 3.11 / 3.12） | 三合一但发 3.10.0 |
|---|---|---|---|
| semver 阻断 | `^3` 用户不会被静默升级，升级前先读迁移 | 无，`^3` 连续自动吃三次破坏 | 无 |
| 用户迁移体验 | 一次升级、一份迁移说明（按标签 → 类名 → 基座分步） | 连续三次「升级后才发现破坏」，每次只暴露一层 | 一次升级但无版本预警 |
| 验收隔离 | 分支内阶段闸门 + 阶段提交 / 目视 | 发版闸门 | 同单 major，但无版本信号 |
| 最终形态复杂度 | 一个版本、一套文档 | npm 与文档长期保留中间态（3.10.x 类名未改、3.11.x 基座未收） | 一套文档 |

**不选三合一 `3.10.0`**：它保留了三合一的全部代价（绑定、回滚粗），却丢掉了三合一唯一独有的收益（semver 阻断），是三种方案里最差的。

**历史 minor 惯例为何不适用于本次**：本仓库过去破坏性变更走 minor（见下表），但影响面都是单个属性 / 单个组件 / 单个 hook，静默升级代价有限；本次覆盖 98 个组件注册名 + 1,414 个类名 + 宿主整页基座，必须使用 major 语义才能阻断自动升级。

| 版本 | 历史破坏性变更 |
|---|---|
| 3.9.7 | 移除 Waterfall 的 `spinProps` |
| 3.9.1 | 重构 `useScroll` 调用签名 |
| 3.9.0 | 移除 `centered` 属性 |
| 3.4.0 | 移除 Watermark 的 `fixed` 属性 |
| 3.1.0 | 移除 Timeline 的 `items` 属性并调整类型与类名 |
| 2.10.1（patch） | LoadingBar 重构为 Provider + Hook 形态 |

**三种破坏来源与验收信号**（彼此独立，故分支内按阶段隔离）：

| 破坏来源 | 表现 | 可见性 | 验证手段 |
|---|---|---|---|
| **组件标签** | `<Button>` 无法解析、空渲染 | **响亮**（Vue 警告） | 脚本 `--check` 零残留 + 无警告，**不需要目视** |
| **CSS 类名** | 自定义样式命中不到 | 静默 | 迁移表 + **逐页目视**（零视觉差异） |
| **全局级联** | 整站间距 / 盒模型 / 链接色变化 | 静默但全局 | 裸用页面 + 目视 |

**三合一后如何保住阶段隔离（不靠中间发版）**：

1. **提交隔离**：N 阶段脚本改名与手工修补分提交；R 阶段按组件一提交（D14）；B1 / B2 / B3 各一提交。验收与回滚以提交为单位。
2. **阶段闸门**：N1 / N2 / N2.1 / R1–R4 / B1–B3 每阶段跑完自身验收、更新第 12 节才进入下一阶段，同一分支内不允许带病推进。
3. **门禁先行**：`verify-namespace` 在 N1 就已落地，R 阶段从第一天起受保护，不依赖中间版本是否已发布。
4. **补丁粒度**：4.0.0 发布后发现某阶段回归，按对应提交 revert 发 `4.0.1`（B 阶段可独立于 N/R 回退；R 阶段可按组件 `git bisect` 定位后修）。

**三合一的代价（已接受）**：全局基座（B）与标签改名（N）同属 4.0.0，若 B 出问题紧急回滚只能退回 `3.9.8` 或等 `4.0.1`，无法锁回「只含 N+R」的中间版本。以提交级 revert + 快速 patch 缓解，且 B1–B3 分开提交保证可定位。

### 1.3 阶段划分（单一分支、十个阶段）

所有阶段同属 4.0.0 分支 `refactor/v4-namespace`。

| 阶段 | 内容 | 验收性质 |
|---|---|---|
| **N1** | `namespace.ts` + 审计/门禁脚本 + 标签改名脚本 + `package.json` 入口 | 内部，无用户影响 |
| **N2** | 注册名只留 `VaXxx` + resolver 默认认 `Va` 前缀（可配置见 N2.1）+ 全库标签改名（`src/` + `docs/`，13,457 处 / 173 文件）+ 文档与单测 | 二值：零残留、零警告 |
| **N2.1** | resolver 支持可选 `prefix`（默认 `Va`）+ 修正自动按需导入名为短导出名 + 文档与单测 | 单测：默认 / 自定义 / 未命中 |
| **R1** | 12 个非 scoped 组件命名空间化 | 目视：零差异 |
| **R2** | 表单族（~20 个组件） | 目视：零差异 |
| **R3** | 浮层 / 导航族（~18 个组件） | 目视：零差异 |
| **R4** | 展示 / 数据族（~22 个组件） | 目视：零差异 |
| **B1** | 删除 `*` 的 `margin/padding` 清零 + 17 个组件补声明 | 目视：间距 |
| **B2** | `box-sizing` 收进自作用域 + 链接基座作用域化 + `.va-scope` | 目视：裸用页面 |
| **B3** | 动画名前缀化 + 可选 `reset.css` + 产物级门禁启用 | 目视：动画 / reset 页 |

### 1.4 各阶段的保险

**N 阶段（N1 / N2 / N2.1）**

1. 标签改名必须由脚本执行，`--check` 零残留是发布硬闸门（D17）。
2. `pnpm docs:build` 必须通过（文档站从 `dist` 引入并 `app.use`，会真实走一遍组件解析）。
3. 新增单测：`resolveComponent('VaButton')` 命中、`resolveComponent('Button')` **不命中**。
4. 合并用 `--no-ff`，保留脚本替换与手工修补的提交边界。
5. N2.1：resolver 单测覆盖默认 `Va`、自定义 `prefix`、未命中与空串回退；自定义前缀只作用于自动按需引入，不改变全局注册名与 CSS 前缀。

**R 阶段（R1–R4）**

1. 分支不提前合并；`main` 只在 4.0.0 上线前一次性合并。
2. 每组件一提交 + `--no-ff`，回归可 `git bisect` 到组件级（D14）。
3. 阶段闸门：R1–R4 每阶段跑完整门禁，不允许带病进入下一阶段。
4. 验收标准是**零视觉差异**（D15）——任何差异都算 bug。
5. 验收顺序约束：R4 验收完成、零视觉差异确认后，才允许进入 B1（避免全局基座变更混入 R 的验收）。

**B 阶段（B1–B3）**

1. B1 / B2 / B3 分开提交，可独立回滚。
2. B1 的 17 个组件逐个审计后再补声明。
3. 必须留「不套 ConfigProvider 裸用组件」的验收页。
4. 记录 `dist/style.css` 体积变化。

### 1.5 后备方案

- **4.0.0 不拆分、不提前发中间版本**（D10 禁预发布，阶段隔离已由分支内闸门承担）。
- 若 R 阶段长期未收敛：停在阶段闸门内解决，不把单个组件族无限拆成独立版本。
- 若发布后 B 阶段回归：revert B1 / B2 / B3 对应提交并发 `4.0.1`，不回滚整个 4.0.0。

### 1.6 分支节拍与执行边界

**单一分支严格串行**，整版只在结束时「合并 → 发布」一次：

```
refactor/v4-namespace 分支（N1 → N2 → N2.1 → R1 → R2 → R3 → R4 → B1 → B2 → B3）
  → 用户目视 → 合并 main（--no-ff）→ 发布 4.0.0
```

- **阶段不是发布点**：同一分支内的各阶段只在整版结束时发一次，阶段只是闸门（每阶段跑完验收、更新第 12 节进度表，不停分支）。
- **依赖顺序**：N2/N2.1 与 R 改同一批文件（`src/` + `docs/`）；B2 的 `[class^='va-']` 硬依赖 R 完成前缀化；文档站从 `main` 部署，合并与发布应同日完成避免 docs 与 npm 错位。
- **AI / 用户边界**：AI 可代跑 `pnpm check`、`verify`、`docs:build`、改版本号与 changelog；**`git commit` / `git push` / `git merge` 与 `npm publish` 一律由用户执行**，AI 只产出命令与提交信息。
- **目标日期**：不设硬性日期，按阶段推进。

---

## 2. 已定决策（D1–D20，不再讨论）

| 编号 | 决策 | 理由摘要 |
|---|---|---|
| **D1** | 类名统一加**固定**前缀 `va-`，走静态 CSS，不做运行时可变前缀 | 按组件拆 CSS 入口（`exports` 的 `./es/*/style`），运行时前缀必须改 CSS-in-JS，会废掉按需样式与 SSR 首帧 |
| **D2** | 移除 SFC 的 `scoped`，样式层改为全局命名空间 | `scoped` 抬特异性到 `0,2,0`、逼出 141 处 `:deep()`、12 个组件放弃 scoped 造成真泄漏 |
| **D3** | 组件**注册名只注册 `VaXxx`**；**导出名不变**（`Button` / `ButtonProps`）；resolver 默认只接受 `Va` 前缀（可配置见 D19） | 与 antdv 一致（导出 `Button`、注册 `AButton`）；不做兼容、不留别名 |
| **D4** | reset 分阶段：R 阶段**不动**全局 reset；B 阶段先删 `margin/padding`（B1），再收 `box-sizing`（B2） | 「改名」与「全局级联」是两种破坏来源，分开让症状可区分 |
| **D5** | 不引入 CSS-in-JS / Shadow DOM / stylelint / PostCSS 前缀插件 | 新增依赖要过 lock 与 `verify:deps` 门禁，收益不抵成本 |
| **D6** | 不改组件短名（`btn-` 仍叫 `btn-`）、不改目录名 / 文件名 | 目录名绑定 `__name`、产物目录、resolver 表、文档锚点 |
| **D7** | **一个版本只承载一组相互独立的验收阶段**：标签（N）/ 类名（R）/ 级联（B）在 4.0.0 分支内按阶段闸门隔离，不拆成多个发布版本 | 每种变换有独立的失败信号，阶段闸门足够隔离验收；拆版本会让 `^3` 自动升级连续吃破坏性变更、无法 semver 阻断（v10 修订） |
| **D8** | **不为兼容保留** `Button` 注册名 | 用户明确要求与主流一致；别名会让两套写法长期并存 |
| **D9** | 视觉回归由**用户目视确认**；AI 只做静态检查、产物 diff、单测、构建 | 样式 / 动画效果无法自证 |
| **D10** | **不使用预发布（alpha）承载迁移** | 文档站从 `main` 部署，npm `latest` 会是旧版本，docs 与包版本错位 |
| **D11** | 去 scoped 前必须先处理 **scoped 专属语法**：`:deep()` / `:slotted()` / `::v-deep` / CSS 内 `v-bind()` | 直接删 `scoped` 会让 `:slotted()` 变成非法选择器、整条规则被丢弃（已实测 1 处） |
| **D12** | 演示站（`src/`）与文档站（`docs/`）的标签与类名引用随所属阶段同步 | 二者与库同仓同构建链，漏改等于文档失真 |
| **D13** | 不变量：**库内每个类名都必须带本组件前缀**，去 scoped 的安全性完全依赖它 | 去 scoped 后跨组件选择器可能串扰，只有「类名全局唯一」能兜住 |
| **D14** | 每个组件一个提交，合并用 `--no-ff` | 一次发布仍可 `git bisect` 到组件级 |
| **D15** | 各阶段验收标准不同（同属 4.0.0）：N 阶段**零未解析组件**；R 阶段**零视觉差异**；B 阶段**仅基座类差异** | 用预期症状区分阶段责任 |
| **D16** | **不禁止** `<script setup>` 里 `import { Button }` 后写 `<Button>`（Vue 局部绑定语义），也不为此改导出名 | 主流同样如此（antdv 导出 `Button`）；我们只取消**库提供的**旧入口（全局注册与 resolver） |
| **D17** | 标签改名必须由脚本执行并支持 `--check` 残留扫描，禁止手工全量替换 | 13,457 处 / 173 文件，手工必然漏 |
| **D18** | 迁移文档必须提供**「从 3.x 直达 4.0.0」合并路径**，而不只是分步说明 | 用户一次升级即需叠加三部分改动（标签 → 类名 → 基座） |
| **D19** | **默认 `Va` 前缀固定用于全局注册；自动按需引入 resolver 支持可配置标签前缀**：`VueAmazingUIResolver({ prefix })` 默认 `'Va'`，空串等假值回退默认；自定义前缀只影响 resolver 对模板标签的匹配与自动导入，不改变全局注册名（仍 `VaXxx`）、导出名（仍 `Button`）、`GlobalComponents` 类型声明与 CSS 前缀（仍固定 `va-`）；不放入 `ConfigProvider` | 与 AntDV / PrimeVue / Headless UI 的 resolver `prefix` 方案一致；自动按需导入生成局部绑定，不需要改 `GlobalComponents` 类型；避免全量安装自定义前缀带来的运行时/类型声明双重维护 |
| **D20** | **三个机械变换合并为一个 major 4.0.0**（不拆 3 个 minor、不发三合一 3.10.0）；阶段隔离由分支内提交粒度 + 阶段闸门承担，不设中间发布 | 版本号必须与真实破坏面匹配（98 个组件名 + 1,414 个类名 + 宿主整页基座）：major 提供 `^3` 自动升级阻断与一次迁移说明；历史 minor 破坏惯例影响面仅单个属性/组件/hook，不适用；三合一发 3.10.0 保留代价却失去 semver 阻断，最差 |

---

## 3. 事实基线（开工前校验）

### 3.1 基线数据（2026-12-14 实测，`vue-amazing-ui@3.9.8`）

| 项 | 数值 |
|---|---|
| `components/components.ts` 导出**组件数** | **98**（含子组件；另有 `SHOW_CHILD` / `SHOW_PARENT` 常量，共 100 个导出名） |
| `components/` 下 `.vue` 文件数 | 109 |
| 含 `scoped` 样式块的文件 | 89 |
| 含**非 scoped** `<style lang="less">` 块的文件 | 12（见 R1） |
| 无 `<style>` 块的文件 | 19 |
| `:deep()` 次数 / 涉及文件 | 141 / 42 |
| `:slotted()` 次数 | 1（`components/picker/PickerPanelHeader.vue:138`） |
| 模板静态 `class="..."` / `:class` 绑定 | 1058 / 262 |
| `tests/` 中按类名查询的出现次数 | 365 |
| `docs/`（md）`:deep` 次数 | 29 |
| 文档站主题 `:deep` / 演示站 `:deep` | 7 / 13 |
| `src/` + `docs/` 中库组件**标签**出现次数 / 文件数 | **13,457 / 173**（PascalCase 13,448 + kebab 9） |
| 其中高频：Button / Space / Flex / Col / Tag | 1839 / 1599 / 1162 / 803 / 429 |
| `dist/style.css` 唯一类选择器 / 带 `va-` | 1414 / 16 |
| `@keyframes` 名数量 | 68 |
| `componentsMap` 条目（含子组件） | 123 |
| 与原生 HTML 标签同名的组件 | 9：`Button` `Dialog` `Input` `Menu` `Progress` `Select` `Table` `Textarea` `Video` |

> **口径纠正**：早期文档写的「72 个导出组件」是 `default as` 的出现次数，实际导出组件为 98 个（`export { default as Checkbox, CheckboxGroup }` 这类多名称导出的后半段被漏计）。

### 3.2 漂移校验

N1 产出审计脚本后用一条命令：

```bash
npx tsx scripts/namespace-audit.ts --stats
```

N1 之前用最小集合：

```bash
node -e "const fs=require('fs');const s=fs.readFileSync('components/components.ts','utf8');const n=new Set();for(const m of s.matchAll(/export \{([^}]+)\} from/g))for(let p of m[1].split(',')){p=p.trim().replace(/^default as /,'');if(/^[A-Z]\w+$/.test(p))n.add(p)};console.log('导出名:',n.size)"   # 100
find components -name '*.vue' | wc -l                        # 109
grep -rl '<style lang="less" scoped' components --include='*.vue' | wc -l   # 89
grep -rl '<style lang="less">' components --include='*.vue' | wc -l         # 12
grep -rho ':deep(' components --include='*.vue' | wc -l                     # 141
```

> 口径提醒：`grep '<style'` 会误命中**注释里的 `<style>` 字样**（`Notification.vue:117`、`Spin.vue:157` 各一处）。判定非 scoped 块只用 `<style lang="less">` 精确形态。

### 3.3 关键位置索引

| 内容 | 位置 |
|---|---|
| 全局基座（含 `*` reset） | `components/style/global.less:7-12` |
| 包入口引入全局样式 | `components/index.ts:1` |
| 按需样式入口 | `es/<dir>/style/index.js`（构建生成，首行 `import '../../style/global.css'`） |
| 全局组件注册 | `components/utils/type.ts:25` |
| 按需 resolver | `components/utils/resolver.ts` |
| 样式依赖 SSOT | `components/utils/style-deps.ts`（123 条） |
| 样式入口生成 | `build/generate-style-entries.ts` |
| 主题校验（读 `global.less` 作变量消费源） | `scripts/verify-theme.ts:319` |
| 演示站入口（用本地源码） | `src/main.ts:7`（`import VueAmazingUI from 'components/index'`） |
| 文档站主题（**从 `dist` 引入**，并 `app.use(VueAmazingUI)`） | `docs/.vitepress/config.ts:29-39`、`docs/.vitepress/theme/index.ts:71` |
| 演示站自有 reset | `src/assets/less/global.less:1-6` |
| 组件设计规范（待改） | `development/component-design.md:22` `:274` `:475` |

---

## 4. 命名规范（唯一权威）

### 4.1 组件注册名与模板标签

```
注册名：Va<PascalName>        例：VaButton / VaSpace / VaCheckboxGroup
模板写法：<VaButton> 或 <va-button>（两种都应可用）
```

- 只注册 `VaXxx`，**不注册** `Xxx`（D3、D8）。
- 自动按需引入 resolver 默认只接受 `Va` 前缀：`<va-button>` → `pascalCase` → `VaButton` → 命中；`<Button>` → 未命中 → 返回 `undefined` → Vue 报 `Failed to resolve component: Button`（**期望行为**，响亮失败优于静默兼容）。
- resolver 支持可选 `prefix`（默认 `Va`，PascalCase；D19）：配置 `VueAmazingUIResolver({ prefix: 'My' })` 后可写 `<MyButton>` / `<my-button>` 自动引入短导出名 `Button`；该配置**只作用于自动按需引入**，全局注册仍只注册 `VaXxx`，自定义标签不在静态 `GlobalComponents` 声明中。
- 导出名与类型名不变：`import { Button, type ButtonProps } from 'vue-amazing-ui'`；`app.use(Button)` 合法（安装后注册名仍是 `VaButton`）。
- `<script setup>` 中局部导入后写 `<Button>` 仍然有效（D16）；文档不得宣称「完全禁止 `<Button>`」，正确表述是**库不提供 `Button` 这个全局名与自动引入键**。

### 4.2 CSS 类名

```
va-<组件短名>-<元素>[-<状态或修饰>]
```

- **组件短名沿用现状，不统一**（D6）：`Button → btn`、`Input → input`、`InputSearch → input-search`、`Select → select`、`Tabs → tabs` / `tab`、`Tag → tag`、`Menu → menu`、`Empty → empty`。
- **裸类名**（通用名，如 `.icon-svg`、`.path`、`.circle`、`.shadow`、`.title`）改为 `va-<组件短名>-<原名>`。`.icon-svg` 全库出现 48 次且分属不同组件，必须按组件区分。
- 动态拼接同步改：`class="btn-${type}"` → `class="va-btn-${type}"`。
- 明细对照表由 `scripts/namespace-audit.ts` 生成（`namespace-classes.json`，写进 `.gitignore`），**不手写**。

### 4.3 样式块与 scoped 专属语法（D11）

| 现状写法 | 去 scoped 后必须改为 |
|---|---|
| `<style lang="less" scoped>` | `<style lang="less">` |
| `:deep(.x)` | ` .x`（后代选择器） |
| `&:deep(.x)` | `& .x`（**不是** `&.x`） |
| `:slotted(button)` | `button`（后代选择器；`::slotted` 是 Shadow DOM 语义，Vue SFC 去掉 scoped 后即无效） |
| `::v-deep(.x)` | 同 `:deep`；仅当要限制在容器内覆盖第三方（Swiper）时保留 `::v-deep` |
| CSS 内 `v-bind(x)` | 无需改（编译为根节点内联变量），但要确认根节点仍唯一 |

同一文件若有多个 `<style>` 块（13 个文件同时含 scoped 与非 scoped 块），**合并为一个块**后统一前缀。

### 4.4 CSS 变量

- 公共令牌 `--va-*` 不动；组件私有变量（`--button-ripple-color`、`--timeline-head-bg` 等）不动。
- **注意**：`--timeline-head-bg` 被文档站直接消费（`docs/.vitepress/theme/global.less:242`），私有变量也是事实契约。

### 4.5 动画名（B3 阶段执行）

- `@keyframes` 统一 `va-<组件短名>-<语义>`：`fadeIn` → `va-fade-in`。
- 抄自 antd 的 `antCheckboxEffect` / `antRadioEffect` 改为 `va-checkbox-effect` / `va-radio-effect`。
- scoped 块内 keyframes 会被构建加 hash（`fadeIn-65647e1d`），去 scoped 后不再加 hash，必须手工前缀。

### 4.6 Transition 名与例外清单

| 对象 | 规则 |
|---|---|
| `<Transition name="fade">` / `<TransitionGroup :name="...">` | name 值按组件作用域化：`va-<组件短名>-<原名>`，如 `fade` → `va-dialog-fade` / `va-float-btn-fade`、`zoom` → `va-back-top-zoom`、`slide-fade` → `va-message-slide-fade`。去 scoped 后过渡类是全局类名，多个组件共用 `va-fade` / `va-zoom` 会按样式顺序互相覆盖（曾导致 Dialog / Modal / Drawer 遮罩被 FloatButton 的 `scale` 过渡覆盖） |
| **Swiper API 类名** | **保留原样**：`swiper-no-swiping` 是 Swiper `noSwipingClass` 默认值（`swiper-core.mjs:3245`），改名即失效；`swiper` / `swiper-wrapper` / `swiper-slide` 同理 |
| 组件自有 `swiper-*` | 改：`swiper-banner` → `va-swiper-banner` 等（Swiper 官方 CSS 中无这四个类名，已核实） |
| 演示站 / 文档站自有类名 | 不改（如 `.demo-tab`、`.demo-content`、`.even-row`） |

### 4.7 其它

| 对象 | 规则 |
|---|---|
| 状态属性 | `data-va-*`（已有 `data-va-mode`） |
| 作用域容器 | ConfigProvider 非 abstract 根节点加恒定类 `va-scope`（B2） |
| storage / window 全局 / DOM id | 当前无；将来必须 `va-` 前缀 |

---

## 5. 外部消费方清单（D12，必须随阶段同步）

| 文件:行 | 引用 | 归属 | 同步阶段 |
|---|---|---|---|
| `src/` + `docs/` 全部 173 个文件 | 组件标签（13,457 处 / 98 个组件名） | 全部 | **N2** |
| `docs/.vitepress/theme/components/VersionBadge.vue:29` | `<Tag>` | Tag | N2 |
| `docs/.vitepress/theme/components/*.vue` 其它库组件标签 | 各组件 | 各组件 | N2 |
| `src/layouts/components/SideMenu.vue:50,58,67` | `:deep(.menu-wrap .menu-item)` | Menu | R1 |
| `src/layouts/components/ThemeColorButton.vue:81` | `:deep(.float-btn-wrap)` | FloatButton | R3 |
| `src/views/select/Index.vue:820-830` | `.select-options-panel` `.select-option` `.option-hover` `.option-selected` | Select | R1 |
| `src/views/breadcrumb/Index.vue:112` | `:deep(.breadcrumb-item)` | Breadcrumb | R3 |
| `src/views/menu/Index.vue:627` | 正文文案里的 `.menu-submenu-popup` | Menu | R1 |
| `docs/.vitepress/theme/global.less:242` | `.timeline-wrap` | Timeline | R4 |
| `docs/.vitepress/theme/global.less:245` | `.tag-wrap` | Tag | R1 |
| `docs/.vitepress/theme/components/VersionBadge.vue:56-105` | `.tag-wrap`（6 处） | Tag | R1 |
| `docs/.vitepress/theme/components/GlobalElement.vue:110` | `:deep(.float-btn-wrap)` | FloatButton | R3 |
| `docs/guide/components/*.md`（29 处 `:deep` + 标签示例） | 各组件 | 各组件 | N2 / 随 R |

迁移前重跑（以实际输出为准）：

```bash
grep -rnE ':deep\([^)]*\.[a-z][a-z-]*-' src docs/.vitepress/theme --include=*.vue --include=*.less
grep -rnE '^\s*\.[a-z][a-z-]+-' docs/.vitepress/theme --include=*.less | head -30
```

> `src/views/table/Index.vue:1228`（`.even-row`）、`src/views/tabs/Index.vue:698`（`.demo-tab`）是演示站自有类名，**不改**。

---

## 6. 阶段任务

> 所有阶段同属 4.0.0 分支 `refactor/v4-namespace`。组内按序推进，**不允许带病进入下一阶段**；每阶段结束：跑验收 → 更新第 12 节。整版只在 B3 完成后合并与发布一次。

### N1 · 内部脚手架（用户无感）

**分支** `refactor/v4-namespace`（从 3.9.8 发布后的 `main` 拉出；原 `refactor/component-name-prefix` 已重命名为该名）

1. 新增 `components/utils/namespace.ts`（8.1）并在 `components/utils/index.ts` 导出。
2. 新增 `scripts/namespace-audit.ts`：扫描 `components/**/*.vue`，输出每目录类名清单与 `--stats` 计数；产物 `namespace-classes.json` 写进 `.gitignore`。
3. 新增 `scripts/verify-namespace.ts`（**源码级**，进 `check:static`）：只校验 `MIGRATED` 名单内目录，断言类选择器以 `va-` 开头、无 `scoped`、无 `:deep(`、无 `:slotted(`、`<Transition name>` 以 `va-` 开头；内置 Swiper 例外表。
4. 新增 `scripts/verify-namespace-dist.ts`（**产物级**，进 `verify:artifacts`）：断言 `dist/style.css` 无 `*` 选择器、无顶层裸 `a` / `h1`（B3 起启用，之前 allowlist 放行）。
   > 拆分原因：`pnpm check` 先于 `build`，产物断言放进 `check:static` 会让干净检出失败。
5. `package.json`：`verify:namespace` → `check:static`；`verify:namespace:dist` → `verify:artifacts`。
6. 新增 `scripts/rename-component-tags.ts`（8.6）：按 98 个组件名把 `<X>` / `</X>` / `<x-y>` 改为 `<VaX>` / `</VaX>` / `<va-x-y>`，支持 `--dir` / `--check`。
7. 提交：`chore: 新增命名空间门禁与标签改名脚本`

**验收**

```bash
pnpm check:static && pnpm test
npx tsx scripts/rename-component-tags.ts --check --dir=src   # N2 前应全量报告待改项
```

---

### N2 · 注册名切换 + 全仓标签改名（破坏性）

1. `components/utils/type.ts`：`withInstall` 只注册 `Va${raw}`，**删除旧名注册**（8.2）。
2. `components/utils/resolver.ts`：默认只接受 `Va` 前缀（8.3）；未命中返回 `undefined`；可配置前缀由 N2.1 追加。
3. 跑改名脚本：`npx tsx scripts/rename-component-tags.ts --dir=src --dir=docs`，覆盖 173 个文件 / 13,457 处；再跑 `--check` 确认零残留。
   > 同时处理 `</X>` 闭合标签与自闭合写法；`<component :is="...">` 动态标签不在扫描范围。
4. 手工处理脚本盲区：`h()` 调用（用导入值，通常无需改）、`docs` 正文里提到的旧标签写法（说明文案需改写）、`docs/guide/getting-started.md:44` 与 `docs/guide/import-on-demand.md:28-40` 的用法示例。
5. `docs/.vitepress/theme/components/VersionBadge.vue:29` 等文档站主题标签同步（文档站从 `dist` 引入，需先 `pnpm build` 再 `docs:build`）。
6. 新增单测：`app.use(Button)` 后 `resolveComponent('VaButton')` 命中、`resolveComponent('Button')` **不命中**。
7. 更新 `development/component-design.md`「命名空间约定」（注册名规则 / 为什么不留别名）。
8. 编写 `docs/guide/namespace-migration.md`（4.0.0 单一版本号 + 三部分）：第一部分「组件全局名与模板标签」（98 个标签映射 + 批量替换正则），并按 9.2 建立「从 3.x 直达 4.0.0」合并路径的分节骨架。
9. 提交：`feat!: 组件注册名统一为 Va 前缀并移除旧注册名`

**验收**

```bash
pnpm lint:check && pnpm type-check:code
npx tsx scripts/rename-component-tags.ts --check --dir=src --dir=docs   # 应为 0
pnpm build && pnpm test
pnpm docs:build
```

**用户目视**：文档站逐页无「未解析组件」空块；`<va-button>` 与 `<VaButton>` 均正常。

---

### N2.1 · resolver 标签前缀可配置（D19，增量）

**分支** 同 `refactor/v4-namespace`（N 阶段），在 4.0.0 合并发布前完成

1. `components/utils/resolver.ts`：
   - `VueAmazingUIResolverOptions` 增加 `prefix?: string`，默认取 `COMPONENT_PREFIX`（`'Va'`）；空串等假值回退默认；按 PascalCase 约定传入（如 `'My'`，匹配 unplugin 传入的 PascalCase 组件名），避免空串绕过默认命名约束。
   - 匹配逻辑使用 `const prefix = options?.prefix || COMPONENT_PREFIX`：`componentName.startsWith(prefix)` 后取 `base = componentName.slice(prefix.length)`，`isComponentName(base)` 未命中返回 `undefined`。
   - 返回值 `name` 必须为短导出名 `base`（而非 `componentName`）：自动按需生成 `import { Button as __unplugin_components_N } from 'vue-amazing-ui'`；`sideEffects` 继续按 `base` 查表（修复当前模板 `name: componentName` 导致的 `VaButton` 导入名错误）。
2. 不修改：`withInstall`（全局注册仍固定 `VaXxx`）、`components/components.ts` 导出名、`types/global-components.d.ts`、`components/config-provider/*`、CSS 前缀 `va-`。
3. 单测（`tests/resolver.spec.ts`）：默认 `VaButton` → `name: 'Button'`；自定义 `prefix: 'My'` 时 `MyButton` 命中且 `VaButton` 不命中；`prefix: 'My'` 时 `MyNotExist` / `Button` 未命中；空串回退默认 `Va`。
4. 文档：`docs/guide/import-on-demand.md` 的 resolver 配置示例与说明补充 `prefix` 选项（默认 `Va`，仅自动按需引入生效）；`docs/guide/namespace-migration.md` 与 `development/component-design.md` 的 resolver 表述同步为「默认 `Va`，可配置」。
5. 提交：`feat: 支持自动按需引入自定义组件标签前缀`（或与 N2 同批提交，提交信息由用户决定）。

**验收**

```bash
pnpm lint:check && pnpm type-check:code
pnpm test
pnpm docs:build
```

> 不涉及视觉验收（D9）；重点确认 resolver 单测与文档构建通过。

---

### R1 · 12 个非 scoped 组件命名空间化

**分支** `refactor/v4-namespace`（N 阶段完成后在同一分支继续）

**范围**（12 个文件；其中 13 个文件同时含 scoped 块，一并合并）

`tabs/Tabs.vue`、`menu/Menu.vue`、`select/Select.vue`、`tag/Tag.vue`、`dropdown/Dropdown.vue`、`tooltip/Tooltip.vue`、`empty/Empty.vue`、`auto-complete/AutoComplete.vue`、`cascader/Cascader.vue`、`date-picker/DatePicker.vue`、`time-picker/TimePicker.vue`、`color-picker/ColorPicker.vue`。

**任务**：逐组件按第 7 节 SOP；每组件一提交；同步第 5 节外部类名引用；`MIGRATED` 追加；迁移表记录。

**验收**

```bash
pnpm verify:namespace && pnpm test && pnpm lint:check
pnpm build && pnpm verify
grep -rhoE '\.(menu|tab|tabs|select|tag|dropdown|empty)-[a-z-]+' dist/style.css | sort -u   # 应无输出
```

**用户目视**：12 个组件全部变体，预期零差异（D15）。

**注意**：`src/views/select/Index.vue:808-812` 的 `body .custom-select-panel.custom-select-panel` 是压过 `[data-v-*]` 的 hack，去 scoped 后应简化。

---

### R2 · 表单族（~20 个组件）

**范围**：`input`、`input-number`、`input-search`、`textarea`、`radio`、`checkbox`、`switch`、`slider`、`rate`、`upload`、`picker` 及其子组件、`form` 相关子组件。R1 已完成的 12 个文件跳过，但其子组件（`picker/*`）仍属本阶段。

**特别注意**：`PickerPanelHeader.vue:138` 的 `:slotted(button)` 必须改写（D11）；`Cascader.vue:734` 的 `querySelector('.cascader-menu-list')` 同步改名。

---

### R3 · 浮层 / 导航族（~18 个组件）

**范围**：`popup`、`popover`、`popconfirm`、`drawer`、`dialog`、`modal`、`message`、`notification`、`loading-bar`、`back-top`、`breadcrumb`、`pagination`、`steps`、`float-button`。R1 已完成的 `menu` / `tabs` / `dropdown` / `tooltip` 跳过。

**特别注意**：`.va-popup-panel` 去 `data-v` 后变单类（覆盖不再需要 `!important`）；Teleport 浮层确认不套 ConfigProvider 时样式完整。

---

### R4 · 展示 / 数据族（~22 个组件）

**范围**：`alert`、`avatar`、`badge`、`card`、`carousel`、`collapse`、`comment`、`countdown`、`descriptions`、`divider`、`ellipsis`、`flex`、`gradient-text`、`grid`、`highlight`、`image`、`layout`、`list`、`number-animation`、`progress`、`qr-code`、`result`、`scrollbar`、`segmented`、`skeleton`、`space`、`statistic`、`swiper`、`table`、`text-scroll`、`timeline`、`video`、`waterfall`、`watermark`。R1 已完成的 `empty` / `tag` 跳过。

**特别注意**：`swiper` 保留 Swiper API 类名，只改自有 `swiper-*`；`table` 的 `:deep()` 最多；`.timeline-wrap` 与 `--timeline-head-bg` 一并核对。

---

### B1 · 解除全局 `margin/padding` 清零

**分支** `refactor/v4-namespace`（R 阶段完成后在同一分支继续）

1. `components/style/global.less`：删除 `margin: 0; padding: 0`，**保留** `box-sizing: border-box`。
2. 受影响组件补声明（17 个）：`auto-complete/AutoComplete.vue`、`cascader/Cascader.vue`、`comment/Comment.vue`、`empty/Empty.vue`、`image/Image.vue`、`list/list-item/ListItem.vue`、`menu/Menu.vue`、`picker/DatetimePanel.vue`、`picker/PresetPanel.vue`、`picker/TimeUnitColumn.vue`、`progress/Progress.vue`、`qr-code/QRCode.vue`、`skeleton/Skeleton.vue`、`time-picker/TimePicker.vue`、`timeline/Timeline.vue`、`timeline/timeline-item/TimelineItem.vue`、`upload/Upload.vue`。
   **先审计再补**：`Menu.vue`（10 处）、`Cascader.vue`（7 处）已自带清零，不重复加；`Comment.vue` / `ListItem.vue` / `Upload.vue` 为 0 处，是重点。口径：`p`×14、`ul`×10、`li`×14、`h3`×1。

**验收**：`pnpm lint:check && pnpm test`；`grep -n 'padding: 0' components/style/global.less` 无输出；用户目视间距。

---

### B2 · `box-sizing` 自作用域 + 链接基座作用域化 + `.va-scope`

1. `global.less` 改为 8.4 形态：`box-sizing` 收进 `:where([class^='va-'], [class*=' va-'])`；表单字体兜底收敛；链接基座改 `:where(.va-scope, [data-va-mode]) :where(a)`。
2. `ConfigProvider.vue` 非 abstract 根节点加 `va-scope`；**不改** `theme-global-writer.ts`（abstract 用 `[data-va-mode]` 兜底）。
3. 记录 `dist/style.css` 原始 + gzip 字节数。

**验收**：`pnpm build && pnpm verify` + 用户目视（含裸用组件页面）。

**风险**：链接规则必须留在 `global.less`（`--va-link-*` 只在这里消费，`verify:theme` ⑥ 会断）。

---

### B3 · 动画名 + 可选 `reset.css` + 产物门禁

1. 动画名按 4.5 全量前缀化。
2. 新增 `components/style/reset.css`（8.5），`exports` 增 `"./reset.css": "./dist/reset.css"`；构建产出到 `dist/`，**不得**混入 `dist/style.css`。
3. `verify-namespace-dist.ts` 启用全部断言（`body` 仅允许 `-webkit-tap-highlight-color`）。
4. 跑 `pnpm guard`（校验 `exports` 与产物一致性）。
5. 更新 `docs/guide/namespace-migration.md` 的第三部分「全局样式基线与动画名」（reset / `box-sizing` / 链接色 / 动画名自查清单）。

**验收**：`pnpm build && pnpm verify`；`grep -nE '^\*|^h[1-6]|^a \{' dist/style.css` 无输出；用户目视 reset.css 页面与动画组件。

---

## 7. 单组件迁移 SOP（R1–R4）

1. **审计**：`npx tsx scripts/namespace-audit.ts --dir=<dir>`。
2. **定映射**：按第 4.2 节规则生成新旧名对照，写进 commit message（归档到 `docs/guide/namespace-migration.md`）。
3. **改模板**：`class="..."`、`:class` 对象键、`class="x-${y}"` 拼接、`$attrs` 默认类名。
4. **改样式块**：合并多块 → 加前缀 → 删 `scoped` → 按 4.3 处理 `:deep` / `:slotted` / `::v-deep` → 无三层嵌套。
5. **改脚本逻辑**：`querySelector`、`classList.*`（已知仅 `Cascader.vue:734`）。
6. **改测试**：`tests/**`（365 处）中该组件的断言。
7. **改外部消费方**：第 5 节清单 + `docs/guide/components/<comp>.md`。
8. **加白名单**：`MIGRATED` 追加该目录。
9. **提交**：`refactor: <Component> 类名加 va- 前缀并移除 scoped`；验收后请用户目视。

---

## 8. 代码模板

### 8.1 `components/utils/namespace.ts`（N1）

```ts
/**
 * 命名空间前缀的唯一来源
 *
 * 静态 CSS 库不做运行时前缀：前缀在此集中定义、构建产物写死；
 * 将来若需构建期可配前缀，只改本文件与样式构建。
 */
export const PREFIX = 'va'

/** 组件块名 → 类名前缀，如 b('btn') → 'va-btn' */
export function b(block: string): string {
  return `${PREFIX}-${block}`
}

/** 元素/状态拼接，如 bem('btn', 'wrap') → 'va-btn-wrap'；falsy 参数自动跳过 */
export function bem(block: string, ...parts: Array<string | false | null | undefined>): string {
  return [b(block), ...parts.filter(Boolean)].join('-')
}

/** useNamespace('btn').bem('wrap') === 'va-btn-wrap' */
export function useNamespace(block: string) {
  return {
    b: () => b(block),
    bem: (...parts: Array<string | false | null | undefined>) => bem(block, ...parts)
  }
}
```

### 8.2 `withInstall` 改造（N2：只注册 `VaXxx`）

```ts
/** 全局注册名前缀；与 CSS 前缀分开维护（CSS 小写 `va-`，组件大写 `Va`） */
export const COMPONENT_PREFIX = 'Va'

export const withInstall = <T extends Component>(comp: T, name?: string) => {
  const c = comp as T & { __name?: string } & Partial<Plugin>
  const raw = name ?? c.__name ?? ''

  c.install = function (app: App) {
    if (!raw) return
    // 只注册 VaXxx：不再注册旧名（D3/D8），与 antdv 的 AButton 一致
    app.component(`${COMPONENT_PREFIX}${raw}`, comp)
  }

  return comp as T & Plugin
}
```

### 8.3 resolver 改造（N2：默认 `Va`；N2.1：可配置 `prefix`）

```ts
export interface VueAmazingUIResolverOptions {
  /** 是否使用 CommonJS 产物（`lib` + `.cjs`）；默认 false，即 ESM（`es` + `.js`） */
  cjs?: boolean
  /** 组件标签前缀（PascalCase）；默认 `'Va'`；仅作用于自动按需引入 */
  prefix?: string
}

/** `prefix` 为空串等假值时回退默认前缀，避免绕过前缀约束 */
const prefix = options?.prefix || COMPONENT_PREFIX

resolve: (componentName: string) => {
  // unplugin 传入 pascalCase 后的名字：<va-button> → 'VaButton'；<my-button> → 'MyButton'
  if (!componentName.startsWith(prefix)) return

  const base = componentName.slice(prefix.length)
  if (!isComponentName(base)) return

  return {
    // 必须返回短导出名：全局导出仍是 Button / Tag 等短名，而非 VaButton
    name: base,
    from: 'vue-amazing-ui',
    // sideEffects 用基础名查表（componentsMap 键不带前缀）
    sideEffects: getSideEffects(base, options)
  }
}
```

> `<Button>` 在默认 `prefix: 'Va'` 下返回 `undefined`，Vue 报 `Failed to resolve component: Button`——期望的响亮失败，不要加兼容分支。
> 自定义前缀时模板写 `<MyButton>` / `<my-button>`，仅自动按需引入生效；全局注册仍固定为 `VaXxx`，CSS 前缀仍固定为 `va-`。

### 8.4 B2 的目标 `components/style/global.less`

```less
@import (inline) './generated/theme.css';

/* 盒模型基准：只命中带库类名的元素及其内部带库类名的元素。
   `:where()` 特异性 0，使用方任意同名规则可覆盖，且不受加载顺序影响。 */
:where([class^='va-'], [class*=' va-']) {
  box-sizing: border-box;

  &::before,
  &::after {
    box-sizing: border-box;
  }

  :where([class^='va-'], [class*=' va-']) {
    box-sizing: border-box;

    &::before,
    &::after {
      box-sizing: border-box;
    }
  }
}

/* 表单控件字体兜底：收敛到库元素范围内 */
:where([class^='va-'], [class*=' va-']) :where(input, textarea, select, button) {
  font-family: inherit;
}

/* body 单点基线（与 naive-ui 同款） */
body {
  -webkit-tap-highlight-color: transparent;
}

/* 链接基座：仅在显式主题作用域内生效（abstract 用 [data-va-mode] 兜底） */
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

### 8.5 `components/style/reset.css`（可选、不自动引入）

```css
/*
 * vue-amazing-ui 可选页面级基线（normalize 精简版）
 * 不随组件样式自动引入：`import 'vue-amazing-ui/reset.css'` 才生效。
 */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  line-height: 1.15;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

hr {
  box-sizing: content-box;
  height: 0;
  overflow: visible;
}

img,
video,
canvas,
svg {
  display: block;
  max-width: 100%;
}

button,
input,
select,
textarea {
  font-family: inherit;
  font-size: 100%;
  line-height: 1.15;
  margin: 0;
}

button,
[type='button'],
[type='reset'],
[type='submit'] {
  -webkit-appearance: button;
}

table {
  border-collapse: collapse;
}
```

### 8.6 标签改名脚本骨架（N1 产出，N2 使用）

```ts
// scripts/rename-component-tags.ts
// 用法：
//   npx tsx scripts/rename-component-tags.ts --dir=src --dir=docs
//   npx tsx scripts/rename-component-tags.ts --check --dir=src --dir=docs
//
// 规则：
// 1. 组件名单来自 components/components.ts（98 个，排除 SHOW_CHILD / SHOW_PARENT 常量）。
// 2. PascalCase：`<Button` → `<VaButton`，`</Button>` → `</VaButton>`（标签名后必须紧跟空白 / `/` / `>`，避免前缀误伤）。
// 3. kebab：`<tab-pane` → `<va-tab-pane`，闭合标签同理。
// 4. 跳过 `<component :is="...">`（动态标签无法静态改名）。
// 5. 扫描默认 `src/**/*.{vue,md,ts}` + `docs/**/*.{vue,md,ts}`，排除 `.temp` / `cache` / `dist`。
// 6. `--check` 只输出「仍存在旧标签」的文件:行:片段，退出码 1（供 CI 与 N2 验收）。
// 7. 必须幂等：已带 `Va` / `va-` 前缀的标签不得二次加前缀。
// 8. 历史更新日志 `docs/guide/changelog.md` 不参与改名与 `--check`（历史条目按当时版本记录旧标签）。
```

### 8.7 门禁脚本骨架（N1，两个脚本两个入口）

```ts
// scripts/verify-namespace.ts —— 源码级，进 check:static
const MIGRATED: string[] = []           // 随阶段追加，如 'tabs'
const EXCEPTIONS = new Set(['swiper', 'swiper-no-swiping', 'swiper-wrapper', 'swiper-slide'])
// 断言 1：<style> 块内类选择器以 va- 开头（跳过 & / 伪类 / CSS 变量）
// 断言 2：不含 `scoped`、`:deep(`、`:slotted(`、`::v-slotted`
// 断言 3：模板 `class="..."` 静态类名以 va- 开头（跳过动态 :class 与三元结果）
// 断言 4：<Transition name="x"> / <TransitionGroup name="x"> 的 name 以 va- 开头

// scripts/verify-namespace-dist.ts —— 产物级，进 verify:artifacts（需先 build）
// 断言 5：dist/style.css 无 `*` 选择器
// 断言 6：无顶层裸 `a` / `h1`~`h6`（body 仅允许 -webkit-tap-highlight-color）
```

---

## 9. 发布编排

### 9.0 发布顺序（单一版本，详见 1.6）

单个版本 **4.0.0**：在 `refactor/v4-namespace` 分支上按序完成 `N1 → N2 → N2.1 → R1 → R4 → B1 → B3`，每阶段验收但不发布。B3 完成后一次性：`pnpm check && pnpm verify && pnpm docs:build` → 用户目视 → 用户合并 → 版本号三处同步 → changelog → 发布。`git commit` / `push` / `merge` / `npm publish` 由用户执行。

### 9.1 4.0.0（major：组件标签 + 样式契约 + 全局级联）

前置：

```bash
pnpm check && pnpm verify && pnpm docs:build
npx tsx scripts/rename-component-tags.ts --check --dir=src --dir=docs   # 必须为 0
grep -nE '^\*|^h[1-6]|^a \{' dist/style.css                            # 应无输出
grep -n 'padding: 0' components/style/global.less                      # 应无输出
```

```bash
git checkout main && git pull
git merge --no-ff refactor/v4-namespace
```

```md
## 4.0.0 <span class="changelog-date">YYYY-MM-DD</span>

- 组件注册名统一为 `Va` 前缀（`VaButton` / `<va-button>`），不再注册 `Button`，全局注册与模板写法需同步改名
- 组件样式改为命名空间方案：类名统一加 `va-` 前缀并移除 `scoped`（`btn-wrap` → `va-btn-wrap`、`menu-item` → `va-menu-item`），依赖旧类名或 `:deep()` 的自定义样式需同步改名
- 面板类公开类名不再携带 `data-v` 哈希（`.va-popup-panel` 等），覆盖时无需再堆特异性
- 全局样式不再重置页面元素的 `margin` / `padding`，`box-sizing` 与链接配色收敛到库元素与主题作用域内；需要页面基线请显式引入 `vue-amazing-ui/reset.css`
- 动画名统一加 `va-` 前缀（如 `fadeIn` → `va-fade-in`），引用旧动画名的自定义样式需同步改名
```

> 日期在发布当天填写。版本号三处同步（`verify:docs` 的 ④⑤ 会断）：`package.json`、changelog 首条、`docs/index.md` frontmatter 与中英文 README 技术栈行。

### 9.2 迁移配套

1. `docs/guide/namespace-migration.md`：
   - **第一部分**：98 个组件的标签映射（`Button → VaButton`）+ 批量替换正则（含闭合标签）；
   - **第二部分**：1414 个类名映射（按阶段分组）+ 批量替换片段；
   - **第三部分**：reset / `box-sizing` / 链接色 / 动画名的自查清单；
   - **直达路径**：「从 3.x 直达 4.0.0」把三部分合并成一趟操作（D18）。
   - 文档整体采用 4.0.0 单一版本号 + 三部分结构，不按 3.10 / 3.11 / 3.12 分节。
2. README 增加「升级到 4.0.0」入口，与 changelog、迁移表互链。
3. 4.0.0 额外说明：若曾依赖本库的全局 reset 或全局链接色，需自行补 `reset.css` 或页面样式。

### 9.3 提交信息

`<type>: <description>`（无 scope）：

```
feat!: 组件注册名统一为 Va 前缀并移除旧注册名
refactor: 组件类名统一加 va- 前缀并移除 scoped 作用域
refactor: 盒模型与链接基座收敛到库作用域
```

### 9.4 回滚策略

| 场景 | 处理 |
|---|---|
| N 阶段标签漏改 | 不撤版本；发 `4.0.1` 补改（`--check` 闸门应拦住） |
| R 阶段单组件回归 | revert 该组件提交；`git bisect` 定位组件后发 `4.0.1` 定点修 |
| R 阶段系统性回归 | revert R 阶段对应提交（保留 N、B 阶段改动）发 `4.0.1`；必要时 revert 整个 merge 回到 3.9.8 行为，分支修好后重新发布 |
| B 阶段基座类回归 | 回滚 B1 / B2 / B3 中对应提交 → 发 `4.0.1`；B2 可单独回滚 |
| 仅文档失真 | 单独 docs 提交，不占用版本号 |

---

## 10. 验收矩阵

| 层级 | 手段 | 执行者 |
|---|---|---|
| 静态 | `pnpm lint:check`、`pnpm type-check:code`、`pnpm verify:namespace`、`format:check` | AI |
| 标签残留 | `rename-component-tags --check`（0 残留） | AI |
| 单测 | `pnpm test`（365 处类名断言 + 新增注册名用例） | AI |
| 产物 | `pnpm build && pnpm verify`、`verify:namespace:dist` | AI |
| 文档 | `pnpm docs:build`、`pnpm verify:docs` | AI |
| 体积 | `dist/style.css` 原始 + gzip 字节数前后对比 | AI 记录 |
| 视觉（N 阶段） | 文档站逐页无未解析组件 | **用户目视** |
| 视觉（R 阶段） | 文档站逐页，预期零差异 | **用户目视** |
| 视觉（B 阶段） | 文档站 + 裸用页面 + reset.css 页面，预期仅基座差异 | **用户目视** |
| 发布 | `pnpm check && pnpm verify`、版本号三处同步 | AI 跑命令，用户决定发布 |

---

## 11. 风险与禁止事项

### 11.1 风险

| 风险 | 触发点 | 缓解 |
|---|---|---|
| 标签漏改导致空渲染 | N2 | 脚本 `--check` + `docs:build` + 逐页目视；Vue 会警告（响亮失败） |
| 标签误伤（把不存在的组件名改造出来） | N2 | 脚本只按 98 个真实组件名匹配；改完 `type-check` + 目视 |
| 文档站主题从 `dist` 引入，先改标签会构建失败 | N2 | 先 `pnpm build` 再 `docs:build` |
| 去 scoped 后跨组件选择器串扰 | R1–R4 | D13 不变量：每个类名带组件前缀 |
| 去 scoped 后特异性下降 | R1–R4 | R 阶段预期零差异，出现差异即 bug |
| `:slotted()` 未改写 | R2 | D11 + 门禁断言 2 |
| 删除全局清零后间距位移 | B1 | 17 个文件审计后补 |
| 盒模型收窄导致宿主布局变化 | B2 | 单独提交、可单独回滚；裸用页面验收 |
| 迁移面大劝退用户 | N / R / B 三阶段 | major 版本号强制先读迁移说明 + 单一迁移文档三部分 + 直达 4.0.0 合并路径 + 批量替换片段 |
| 测试大面积失败 | R1–R4 | codemod 后逐条修断言，禁止跳过用例 |
| `verify:theme` ⑥ 零消费变量失败 | B2 | 链接样式留在 `global.less` |
| CSS 体积增长 | B2 / B3 | 记录前后字节；gzip 增幅 >8% 需评估 |
| 4.0.0 发布后无法整体按阶段回滚 | N / R / B | D14 每组件一提交 + B1–B3 分开提交 + 阶段级 revert 发 `4.0.1`；B 阶段可独立回退 |

### 11.2 禁止事项

1. 不引入 CSS-in-JS / Shadow DOM / stylelint / PostCSS 前缀插件（D5）。
2. 不改导出名、类型名、目录名、文件名（D3、D6）。
3. 不改 `--va-*` 变量名；私有变量另行评估。
4. **R 阶段不允许改全局 reset / `box-sizing` / 链接基座 / 动画名**（属 B 阶段）。
5. **不为 `Button` 保留兼容注册名，也不在 resolver 里加旧键回退**（D3、D8）。
6. resolver 的 `prefix` 配置只作用于自动按需引入，不得修改全局注册名（仍 `VaXxx`）、导出名、`GlobalComponents` 类型声明或 CSS 前缀（D19）。
7. 不允许「半迁移目录」存在（门禁会拦）。
8. 不用预发布版本承载迁移（D10）。
9. 不用手工全量替换标签（D17）。
10. 不为通过测试而放宽 / 删除断言；不执行 `git commit` / `git push`。
11. 不改 `build/generate-style-entries.ts` 的 `global → 自身 → 依赖 → vendor` 顺序。

---

## 12. 进度追踪

| 阶段 | 状态 | 分支 | 版本 | 完成日期 | 备注 |
|---|---|---|---|---|---|
| N1 工具 + 门禁 + 改名脚本 | 已完成 | `refactor/v4-namespace` | 4.0.0 | 2026-12-15 | 已提交（`efb43e075`）；新增 `namespace.ts`、`namespace-audit.ts`、`verify-namespace.ts`、`verify-namespace-dist.ts`、`rename-component-tags.ts` 与 `package.json` 门禁入口 |
| N2 注册名切换 + 全仓标签改名 | 已完成 | 同上 | 4.0.0 | 2026-12-15 | 实际改写 172 文件 / 22,925 处（含闭合标签）；`--check` 0；新增 `tests/with-install.spec.ts` 与命名空间约定；迁移文档已按 4.0.0 单一版本口径重建（第一部分 98 组件映射与批量替换正则完成，第二/三部分为待 R/B 补充的骨架；侧边栏入口已恢复；README 与开发文档旧标签已同步）；N1/N2/N2.1 代码已由用户提交 |
| N2.1 resolver 标签前缀可配置 | 已完成 | 同上 | 4.0.0 | 2026-12-15 | D19：默认 `Va`；`prefix` 自定义仅自动按需引入并返回短导出名；单测覆盖默认/自定义/未命中/空串回退；文档同步；已随 N2 提交（`787126b92` / `726b4a38f`） |
| R1 12 个非 scoped 组件 | 已完成 | `refactor/v4-namespace` | 4.0.0 | 2026-12-15 | 代码已完成但改动未提交：12 个组件目录（21 个 .vue + `MenuNodes.ts` / `overflow.ts` / `DropdownMenu.ts`）共 391 个类名完成 `va-` 前缀化、去 scoped、合并样式块与 `:deep()` 清理；同步外部引用（演示站 / 文档站 / 测试 689 处 + 手工歧义项）；`MIGRATED` 追加 12 目录；修复 `verify-namespace.ts` / `namespace-audit.ts` 漏扫 `.a.b` 复合选择器；迁移文档第二部分已补 R1 映射；修复 `verify-on-demand.ts`（N2 遗留的旧组件标签与旧 canary）；自动化验收全部通过：`pnpm check`（133 文件 / 2025 用例）、`pnpm build`、`pnpm verify:artifacts`、`pnpm guard`、`pnpm docs:build`；静态等价校验确认 R1 样式声明与选择器一一对应改名、产物 CSS 无 `data-v-` 且旧类名 0 残留；用户目视确认通过 |
| R2 表单族（含 Button / Calendar / Spin） | 已完成 | 同上 | 4.0.0 | 2026-12-15 | 14 个目录（Button / Calendar / Checkbox / Input / InputNumber / InputSearch / Picker 内核 / Radio / Rate / Slider / Spin / Switch / Textarea / Upload）完成 `va-` 前缀化、去 scoped、清理 `:deep()` 与 `:slotted(button)`、动态类名与过渡名（`fade` → `va-fade`）；R1 组件中 `btn-*` / `picker-*` / `input-*` 引用同步改名并从 `PENDING_EXCEPTIONS` 移除；`Image` / `Pagination` / `Popconfirm` 跨组件引用同步；`MIGRATED` 追加 14 目录；测试与演示 / 文档引用同步；迁移文档补 R2 映射；自动化验收已补跑：`pnpm check`（133 文件 / 2026 用例，含 14 个文件 Prettier 修复）、`pnpm docs:build` 通过；`pnpm build` 期间发现 Vite 纯 CSS chunk 清理的后缀匹配缺陷（`Button2.vue.cjs` 误匹配 `FloatButton2.vue.cjs`）导致尚未迁移的 `FloatButton` cjs 产物损坏，已由 R3 迁移 `FloatButton` 消除，产物级校验已随 R3 复验通过；保留用户已改的 `Radio` 焦点分隔线、`Checkbox` / `Radio` 焦点阴影与 `controlled-model.ts` 改动 |
| R3 浮层 / 导航族 | 已完成 | 同上 | 4.0.0 | 2026-12-16 | 14 个目录（Popup / Popover / Popconfirm / Drawer / Dialog / Modal / Message / Notification / LoadingBar / BackTop / Breadcrumb / Pagination / Steps / FloatButton）完成 `va-` 前缀化、去 scoped、清理 `:deep()`、动态类名与过渡名前缀化；`PENDING_EXCEPTIONS` 新增 Badge 的 `badge-value` / `badge-wrap` / `only-dot`（R4）；同步外部引用（演示站 / 文档站 / 测试）；迁移文档补 R3 映射；自动化验收全部通过：`pnpm check`（133 文件 / 2028 用例）、`pnpm build && pnpm verify`（含 `verify:artifacts` / `guard`）、`pnpm docs:build`；目视发现并修复：过渡名改为组件作用域化（`va-dialog-fade` / `va-modal-zoom` / `va-drawer-fade` / `va-float-btn-fade` / `va-spin-fade` 等，消除去 scoped 后 `.va-fade` / `.va-zoom` 全局冲突导致的遮罩缩放动画；4.6 规则与迁移文档同步更新）、`Message` 内容 `text-align: start` 与图标选择器收窄到 `.va-message-icon-svg`（修复内容内 Select 文字居中与箭头变蓝）、`Message` 演示重复点击改为已打开时直接返回（消除销毁重建闪烁）；另修复：`Button` 加载图标 SVG 类名 `circle`/`path` 改为 `va-btn-loading-circle`/`va-btn-loading-path`（避开既有形状类 `.va-btn-circle` 的 `min-width` 覆盖导致的加载图标偏移）；`Notification` hover 演示用 `ConfigProvider :base-z-index="1040"` 演示「后出现者在上」（未传 `baseZIndex` 时多个 Provider 默认同层 1040，同层按 DOM 顺序）；另修复：`Button` / `Radio` / `Switch` 的 `waveSpread` / `waveOpacity` 与 `loadingDash` / `spinCircle` 关键帧重名（`Switch` 的波纹关键帧覆盖了 `Button`，导致按钮波纹取主色蓝而非当前按钮色），改为组件作用域关键帧（`va-btn-wave-spread` 等），`useWave` 识别 `-wave-spread` 后缀；修复后已重新通过 `pnpm check` / `pnpm build && pnpm verify` / `pnpm docs:build`；全面排查同类问题并修复：`Spin` 残留旧关键帧引用（`spinCircle`）、`Tooltip` 插槽内 `svg` 规则泄漏、`Modal` header `svg` 选择器收窄到非标题内容、`Dialog` / `Modal` 标题 DOM id 加 `va-` 前缀；`verify-namespace.ts` 新增跨迁移文件 `@keyframes` / 过渡类重名断言；用户目视复验通过（2026-12-16） |
| R4 展示 / 数据族 | 已完成 | 同上 | 4.0.0 | 2026-12-16 | 35 个目录（含 `ConfigProvider`，`config-provider-wrap` → `va-config-provider-wrap`）完成 `va-` 前缀化、去 scoped、清理 `:deep()`、动态类名与过渡名/关键帧前缀化；`PENDING_EXCEPTIONS` 已清空移除；同步演示站 / 文档站 / 测试引用；迁移文档补 R4 映射与第三部分骨架；`MIGRATED` 追加 35 目录（共 75 目录 / 109 文件）；修复 `tests/timeline-layout.spec.ts` 测试桩残留旧类名 `timeline-item-left/right`、`scripts/verify-on-demand.ts` 的 Row canary 旧选择器；自动化验收全部通过：`pnpm check`（133 文件 / 2028 用例）、`pnpm build && pnpm verify`（含 `verify:artifacts` / `guard`）、`pnpm docs:build`；用户目视通过（2026-12-16） |
| B1 解除全局清零 | 待开始 | 同上 | 4.0.0 | | |
| B2 盒模型 / 链接基座收窄 | 待开始 | 同上 | 4.0.0 | | |
| B3 动画名 + reset.css + 产物门禁 | 待开始 | 同上 | 4.0.0 | | |
| 4.0.0 合并 + 发布 | 待开始 | `main` | 4.0.0 | | 不设硬性日期 |

### 12.1 当前落地状态（2026-12-16）

- **分支**：`refactor/v4-namespace`（与 `origin/refactor/v4-namespace` 同步；最新提交 `726b4a38f`，含 N1 / N2 / N2.1 三个提交）。
- **已迁移范围**：`MIGRATED` 75 个目录 / 109 个 `.vue` 文件（R1 12 + R2 14 + R3 14 + R4 35 个目录，全库组件已纳入）。
- **剩余未迁移**：无（`config-provider` 已随 R4 改名 `va-config-provider-wrap`）。
- **工作区**：251 个已跟踪文件改动 + `NAMESPACE-PLAN.md` 未跟踪；R1 / R2 / R3 / R4 及验收修复改动均未提交（AI 不执行 commit / push / merge）。
- **当前验收**：`verify:namespace` 通过（75 目录 / 109 文件）；`pnpm check`（133 文件 / 2028 用例）、`pnpm build && pnpm verify`（含 `verify:artifacts` / `guard`）、`pnpm docs:build` 全部通过；R1–R4 用户目视均已通过。
- **文档**：`docs/guide/namespace-migration.md` 已完成第一部分（98 组件标签映射）与第二部分 R1–R4 类名映射；第三部分（全局基线与动画名）待 B1–B3 补充。
- **当前阻塞/待办**：按阶段/组件提交工作区改动（R1–R4 已全部验收通过），再进入 B1。

### 12.2 验收问题修复记录（R1–R4，2026-12-16）

| # | 现象 | 根因 | 修复 | 状态 |
|---|---|---|---|---|
| 1 | Drawer / Dialog / Modal 遮罩出现缩放动画 | 去 scoped 后 `Dialog` / `Modal` / `Drawer` / `FloatButton` / `Spin` 共用全局 `.va-fade-*`，`FloatButton` 的 `scale(0.75)` 覆盖遮罩淡入淡出；`BackTop` 与 `Dialog` / `Modal` 共用 `.va-zoom-*` | 过渡名按组件作用域化：`va-drawer-fade`、`va-dialog-fade` / `va-dialog-zoom`、`va-modal-fade` / `va-modal-zoom`、`va-float-btn-fade` / `va-float-btn-move`、`va-spin-fade`、`va-back-top-zoom`、`va-message-slide-fade`、`va-notification-*`、`va-loading-bar-fade-in`；Drawer 离场修正为 `leave-to`；4.6 规则与迁移文档同步 | 已修复，待目视复验 |
| 2 | Message 内容内 Select 文字居中、箭头变蓝 | `.va-message-container { text-align: center }` 被内容继承；`.va-message-icon-info svg` 过宽且优先级高于 Select 自身箭头规则 | `.va-message-content` 增加 `text-align: start`；状态图标选择器收窄为 `.va-message-icon-svg` | 已修复，待目视复验 |
| 3 | Message 演示重复点击快速消失再出现 | 演示代码先 `destroy()` 再 `message.info()`，离场与入场动画叠加 | 改为已打开时直接返回（`if (layerMessage) return`）；文档与演示站同步 | 已修复 |
| 4 | Button 加载图标全部偏移 | R2 将加载 SVG 类 `circle` 改为 `va-btn-circle`，与形状类 `.va-btn-circle` 重名，`min-width: 32px` 命中 1em SVG 并被外层裁切 | 加载图标改为 `va-btn-loading-circle` / `va-btn-loading-path`；迁移文档 R2 映射同步 | 已修复，待目视复验 |
| 5 | Notification 第二个按钮的浮层始终盖住第一个 | 演示用两个 `NotificationProvider` 各自独立实例，未传 `baseZIndex` 时同处默认层级 `1040`，同层按 DOM 顺序（第二个 Provider 恒在上） | 属当前层级设计预期；演示外层加 `<va-config-provider :base-z-index="1040">` 演示「后出现者在上」，文档页补充说明 | 已处理 |
| 6 | Button 点击波纹颜色变蓝（应为当前按钮色） | `Button` / `Radio` / `Switch` 同名全局关键帧 `waveSpread` / `waveOpacity`，`Switch` 定义覆盖 `Button`；另 `loadingDash` / `spinCircle` 跨组件重名 | 改为组件作用域关键帧（`va-btn-wave-spread` / `va-radio-wave-spread` / `va-switch-wave-spread` 等）；`useWave` 识别 `-wave-spread` 后缀并补单测 | 已修复，待目视复验 |
| 7 | Spin 部分旋转动画失效（排查发现） | 上一轮重命名 `spinCircle` 时遗漏 `Spin.vue` 两处 `animation: spinCircle` 引用 | 全部改为 `va-spin-circle`，并扫描确认迁移组件无孤儿关键帧引用 | 已修复 |
| 8 | Tooltip 插槽内 SVG 填充色被改写（排查发现） | `.va-tooltip-card svg` 原为 scoped（仅匹配自身节点），去 scoped 后命中用户 `#tooltip` 插槽内容 | 移除该规则（Tooltip 内部无自有 SVG，保持迁移前行为） | 已修复 |
| 9 | Modal 自定义标题内 SVG 被套上图标样式（排查发现） | `.va-modal-header svg` 选择器过宽，命中标题内容中的 SVG | 收窄为 `> svg, > :not(.va-modal-title) svg` | 已修复 |
| 10 | Dialog / Modal 标题 DOM id 未带命名空间前缀（排查发现） | 生成 `dialog-title-*` / `modal-title-*` | 改为 `va-dialog-title-*` / `va-modal-title-*` | 已修复 |
| 11 | 防止同类重名问题再发生（门禁增强） | 原 `verify-namespace.ts` 只校验单文件，不拦截跨文件全局重名 | 新增跨迁移文件 `@keyframes` 与过渡类（`-enter-*` / `-leave-*` / `-move`）重名校验 | 已落地 |
| 12 | 时间轴「垂直交替 position 覆盖」单测失败 | `tests/timeline-layout.spec.ts` 的测试桩 `buildItem` 仍拼旧类名 `timeline-item-left/right`，匹配不到已改名的 `va-timeline-item-*` | 测试桩类名同步为 `va-timeline-item-${position}` | 已修复 |
| 13 | `verify:on-demand` 产物 canary 未命中 | 脚本内 Row 样式 canary 仍为旧选择器 `/\.grid-row-wrap/` | 更新为 `/\.va-grid-row-wrap/` | 已修复 |

> 排查确认无需修改：迁移组件跨目录类名重名仅剩有意跨组件覆盖（Button / Empty / Input / Picker / Popup / Dropdown / Spin 等）；CSS 私有变量重复定义为 0；动态类名与脚本选择器均已 `va-` 前缀化；未迁移组件仅 `Image` 引用 `.va-spin-content`（已同步）；`AutoComplete` 自定义选项 `> div`、`Menu` 链接 `a`、`Tag` / `Rate` / `Slider` 图标 `svg` 等宽泛选择器为有意行为，已保留。

### 12.3 后续待办清单（新会话按序推进）

**R4 · 展示 / 数据族（已完成）**

- [x] 范围：`alert`、`avatar`、`badge`、`card`、`carousel`、`collapse`、`comment`、`countdown`、`descriptions`、`divider`、`ellipsis`、`flex`、`gradient-text`、`grid`、`highlight`、`image`、`layout`、`list`、`number-animation`、`progress`、`qr-code`、`result`、`scrollbar`、`segmented`、`skeleton`、`space`、`statistic`、`swiper`、`table`、`text-scroll`、`timeline`、`video`、`waterfall`、`watermark`；`config-provider` 已随 R4 改名 `va-config-provider-wrap`。
- [x] 用 `npx tsx scripts/namespace-audit.ts --stats` 核对现状并完成迁移。
- [x] 按第 6/7 节 SOP 迁移类名、去 scoped、清理 `:deep()`、动态类名、过渡名与关键帧；过渡名与关键帧按组件作用域命名。
- [x] 清理 `PENDING_EXCEPTIONS`：`grid-row-wrap`（Row）、`scrollbar-container`（Scrollbar）、`badge-value` / `badge-wrap` / `only-dot`（Badge）。
- [x] 核对 `Image` 的 `:deep(.va-spin-content)` 及 `fade` / `zoom` 过渡名与关键帧；`Swiper` 保留 Swiper API 类名。
- [x] 同步演示站 / 文档站 / 测试引用；`MIGRATED` 追加目录；`docs/guide/namespace-migration.md` 补 R4 映射。
- [x] 自动化验收：`pnpm check`（133 文件 / 2028 用例）、`pnpm build && pnpm verify`、`pnpm docs:build` 全部通过。
- [x] 用户目视零视觉差异，R4 状态已改为「已完成」（2026-12-16）。

**B1 · 解除全局 `margin/padding` 清零**

- [ ] `components/style/global.less` 删除 `margin: 0; padding: 0`，保留 `box-sizing: border-box`。
- [ ] 审计并按需为 17 个组件补声明（见第 6 节 B1 清单；先审计已有清零，避免重复）。
- [ ] 验收：`grep -n 'padding: 0' components/style/global.less` 无输出；目视间距。

**B2 · 盒模型 / 链接基座收窄 + `.va-scope`**

- [ ] `global.less` 改为第 8.4 节形态（`box-sizing` 收进 `:where([class^='va-'], [class*=' va-'])`；表单字体收敛；链接基座改为 `:where(.va-scope, [data-va-mode]) :where(a)`）。
- [ ] `ConfigProvider.vue` 非 abstract 根节点加 `va-scope`（并处理现有 `config-provider-wrap` 类名）；不改 `theme-global-writer.ts`。
- [ ] 记录 `dist/style.css` 原始与 gzip 字节数（基线对比）。
- [ ] 验收：`pnpm build && pnpm verify` + 裸用页面目视；链接规则必须留在 `global.less`（`verify:theme` ⑥ 依赖）。

**B3 · 动画名 + 可选 `reset.css` + 产物门禁**

- [ ] 动画名全量前缀化：当前已迁移组件仍有 35 个未加 `va-` 前缀的关键帧（`antCheckboxEffect`、`antRadioEffect`、`autoCompleteSlideIn/Out`、`cascader-checkbox-wave`、`cascader-loading-spin`、`cascaderSlideIn/Out`、`colorPickerZoomIn/Out`、`datepickerZoomIn/Out`、`dropdown-spin` / `dropdown-slide-in/out` / `dropdown-zoom-in/out`、`loadingRotate`、`menu-slide-in/out` / `menu-zoom-in/out`、`select-loading-spin`、`selectSlideIn/Out`、`spinDotFade` / `spinDotRotate` / `spinMagicRingFlip` / `spinMagicRingRotate` / `spinTrace`、`timepickerZoomIn/Out`、`tooltip-zoom-in/out`）；R4 迁移后的关键帧一并按 `va-<组件短名>-<语义>` 前缀化。
- [ ] 新增 `components/style/reset.css`（第 8.5 节）；`package.json` `exports` 增加 `"./reset.css": "./dist/reset.css"`；产物写入 `dist/reset.css`，不得混入 `dist/style.css`。
- [ ] `scripts/verify-namespace-dist.ts` 启用全部断言（移除 B3 前 allowlist 放行；`body` 仅允许 `-webkit-tap-highlight-color`）。
- [ ] 跑 `pnpm guard`；更新 `docs/guide/namespace-migration.md` 第三部分（reset / `box-sizing` / 链接色 / 动画名自查清单）。
- [ ] 验收：`pnpm build && pnpm verify`；`grep -nE '^\*|^h[1-6]|^a \{' dist/style.css` 无输出；目视 reset.css 页面与动画组件。

**后续可选命名债（不阻塞阶段闸门）**

- [x] 内部生成 DOM id 统一 `va-` 前缀：`Select`（`va-select-*`，已同步 `tests/select-virtual.spec.ts`）、`Cascader`（`va-cascader-*`）、`Tabs`（`va-tabs-*`）、`LayoutSider`（`va-layout-sider-*`）、`Progress` 渐变 id（`va-progress-left-*` / `va-progress-right-*`）；按 4.7 约定处理。
- [x] `ConfigProvider` 的 `config-provider-wrap` 类名统一（R4 已改名 `va-config-provider-wrap`）。

**4.0.0 合并与发布（用户执行）**

- [ ] 前置：`pnpm check && pnpm verify && pnpm docs:build`；标签残留检查 `npx tsx scripts/rename-component-tags.ts --check --dir=src --dir=docs` 为 0；`grep -nE '^\*|^h[1-6]|^a \{' dist/style.css` 无输出；`grep -n 'padding: 0' components/style/global.less` 无输出。
- [ ] 版本号三处同步（`package.json`、`docs/guide/changelog.md` 首条、`docs/index.md` frontmatter 与中英文 README 技术栈行）并填写 4.0.0 changelog（第 9.1 节模板）。
- [ ] 用户执行 `git merge --no-ff refactor/v4-namespace`、`git push`、`npm publish`（AI 不代为执行）。

---

## 附录 A · 方案依据

| 结论 | 依据 |
|---|---|
| `*` 清零是真实侵入 | `components/style/global.less:7-12`；`es/button/style/index.js` 首行 `import '../../style/global.css'` |
| 12 个组件样式真外泄 | 12 个文件含非 scoped 块；`Tag.vue` 内 21 处 `:deep()` |
| `scoped` 抬高用户覆盖成本 | 产物中公开类名形如 `.va-popup-panel[data-v-207d6e76]`；演示站被迫用 `body .custom-select-panel.custom-select-panel` 堆到 `0,4,1` |
| 组件名必须前缀才能用短横线 | 实测 `@vue/compiler-dom`：`<button>` `<select>` `<menu>` `<table>` 等 9 个编译为原生元素；`<va-button>` 编译为 `resolveComponent("va-button")`，运行时 `name → camelize → capitalize` 命中 `VaButton` |
| 主流是「短导出名 + 前缀注册名」 | antdv `export { Button }` 但注册 `AButton`；naive 导出 `NButton`；Element Plus 导出 `ElButton` |
| 自作用域前缀选择器是主流最优解 | antdv `es/style/index.js:91`；Element Plus / TDesign 主线为组件自包含，页面级 reset 独立可选；Arco 内置 normalize 且随按需入口注入（不推荐照抄） |
| 跨组件一致性重构 = 一分支一版本 | 历史分支 `feat/api-consistency`、`feat/focus-blur-consistency`、`feat/scroll-consistency`、`feat/component-refactor` |
| 分支不长周期停滞 | `CONTRIBUTING.md:65-76` |

## 附录 B · 修订记录

| # | 修订 | 文档版本 | 位置 |
|---|---|---|---|
| 1 | 「2 个分支」被误读为总量 → 澄清为并行轨道 | v2 | 第 1 节 |
| 2 | 缺 scoped 专属语法（`:slotted()` 实测 1 处） | v2 | D11 + 4.3 |
| 3 | 缺演示站 / 文档站对库类名的引用清单 | v2 | 第 5 节 |
| 4 | 产物断言会让 `pnpm check` 在未构建时失败 → 拆两个脚本 | v2 | N1 + 8.7 |
| 5 | `.va-scope` 与 `abstract` 模式关系未定义 | v2 | B2 + 8.4 |
| 6 | 缺「类名唯一性」不变量 | v2 | D13 |
| 7 | 缺回滚策略 | v2 | 9.6 |
| 8 | `verify:theme` ⑥ 依赖 `global.less` 的变量消费 | v2 | B2 |
| 9 | 改 `exports` 后要跑 `guard` | v2 | B3 |
| 10 | 未记录 CSS 体积基线 | v2 | B2 / B3 |
| 11 | 计数误判（注释里的 `<style>` 被算成样式块，14 → 12） | v2 | 3.1 / 3.2 |
| 12 | 7 个版本过于碎片化 → 收敛 | v3 | 第 1 节 |
| 13 | 发布粒度与归因粒度混为一谈 → D14 | v3 | D14 |
| 14 | 未区分「需要用户动手」与「纯增量」 | v4 | 1.2 |
| 15 | 破坏性全库改造误用 minor | v4 | D7 |
| 16 | 取消「为删别名单独发 major」 | v4 | D8 |
| 17 | 拆成 3.10.0（选择器契约）+ 3.11.0（全局级联） | v5 | 1.2 |
| 18 | 两个 major 的验收标准区分 | v5 | D15 |
| 19 | 取消 `Button` 兼容，S0 变破坏性 | v6 | 1.2 / D3 / D8 |
| 20 | 新增标签改名工程（13,457 处 / 173 文件）与脚本化要求 | v6 | N2 / D17 |
| 21 | 组件导出数口径纠正（72 → 98） | v6 | 3.1 |
| 22 | **改为 3 个 major**：标签 / 类名 / 级联各一版，恢复「门禁先于 CSS 重构」 | v7 | 1.2 / D7 |
| 23 | 新增 D18：迁移文档必须提供「3.9 直达 3.12」合并路径 | v7 | D18 / 9.4 |
| 24 | 三个版本改为三个 minor（3.10.0 / 3.11.0 / 3.12.0），与仓库既有惯例一致 | v8 | 1.2 / D7 |
| 25 | 新增 D19 与 N2.1：默认 `Va` 固定用于全局注册，自动按需引入 resolver 支持可配置 `prefix`；导入名修正为短导出名 | v9 | D19 / N2.1 / 8.3 |
| 26 | 三个 minor 合并为单个 major **4.0.0**（D20）：版本号提供 semver 阻断与一次迁移说明，阶段隔离改由分支内提交粒度 + 阶段闸门承担；不选择三合一 `3.10.0` | v10 | 第 1 节 / D7 / D15 / D20 / 第 9 节 |
