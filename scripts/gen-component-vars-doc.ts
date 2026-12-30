#!/usr/bin/env node
/**
 * 组件级令牌文档生成器
 *
 * 唯一数据源：`components/theme/component-vars.ts`。手写内容必然与注册表漂移，
 * 因此本节整篇由脚本生成（含说明文字），只允许改脚本再重新生成。
 *
 * 输出是「定制主题」页的片段：`docs/guide/parts/` 已被 srcExclude 排除、不单独成页，
 * 由 `docs/guide/customize-theme.md` 通过 `<!--@include-->` 引入。
 *
 * 用法：tsx scripts/gen-component-vars-doc.ts
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  COMPONENT_VAR_NAMES,
  COMPONENT_VARS,
  THEME_COMPONENT_KEYS,
  type ComponentVarMeta
} from '../components/theme/component-vars'
import { THEME_VAR_NAMES } from '../components/theme/vars'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputPath = resolve(rootDir, 'docs/guide/parts/component-vars.md')

/** 令牌组的中文标签（决定文档小节标题，顺序取首次出现） */
const GROUP_LABELS: Record<string, string> = {
  primary: '主色',
  foreground: '前景色',
  danger: '危险色',
  track: '已选轨道',
  rail: '未选轨道',
  handle: '滑块',
  dot: '刻度点',
  tooltip: '数值气泡',
  surface: '容器',
  selected: '选中态',
  thumb: '滚动条滑块',
  border: '边框',
  header: '表头',
  footer: '底部'
}

/**
 * 组件级补充说明：默认值的歧义（皮肤 vs 模式）、实例覆盖的来源等
 * 生成在每个组件小节的开头，避免读者把「浅色 / 深色」误读成暗色模式
 */
const COMPONENT_NOTES: Record<string, string> = {
  button:
    '传了 `color` 的实例会内联覆盖下面这些令牌（实例级，优先级最高）。`DropdownButton` 分割线跟随 `--va-button-primary-color-hover` / `--va-button-danger-color-hover`。',
  menu: '下表的「浅色 / 深色」指 `theme` 属性（独立皮肤），**与 `data-va-mode` 暗色模式无关**。深色皮肤的容器令牌默认取品牌色暗底并随主色派生；选中态令牌默认跟随组件主色；直接覆盖令牌优先于派生值。'
}

/** 表格行 = 令牌名 + 注册表元数据 */
type VarRow = { name: string } & ComponentVarMeta

/** 单个组件在文档里的归集结果（`groups` 的键是令牌组名，顺序取首次出现） */
interface ComponentSection {
  dir: string
  title: string
  componentName: string
  groups: Map<string, VarRow[]>
}

/** 从组件文档的首个一级标题取展示名（如「按钮 Button」），避免再维护一份命名表 */
function readComponentTitle(dir: string): string {
  const docPath = resolve(rootDir, 'docs/guide/components', `${dir}.md`)
  if (!existsSync(docPath)) {
    return dir
  }
  const matched = readFileSync(docPath, 'utf-8').match(/^#\s+(.+)$/m)
  return matched ? matched[1].trim() : dir
}

/** 注册表按组件 → 组两级归集，保持注册表顺序（决定表格行序） */
function groupByComponent(): ComponentSection[] {
  const components = new Map<string, ComponentSection>()
  COMPONENT_VAR_NAMES.forEach((name) => {
    const meta = COMPONENT_VARS[name]
    const dir = meta.file.split('/')[0]
    let component = components.get(dir)
    if (!component) {
      component = { dir, title: readComponentTitle(dir), componentName: meta.component, groups: new Map() }
      components.set(dir, component)
    }
    let rows = component.groups.get(meta.group)
    if (!rows) {
      rows = []
      component.groups.set(meta.group, rows)
    }
    rows.push({ name, ...meta })
  })
  return [...components.values()]
}

/** 单个变量的默认值单元格：有 resolved 时按模式分列 */
function defaultValueCell(meta: ComponentVarMeta): string {
  if (!meta.resolved) {
    return `\`${meta.fallback}\``
  }
  return `浅色 \`${meta.resolved.light}\`<br>深色 \`${meta.resolved.dark}\``
}

function renderTable(rows: VarRow[]): string {
  // 列序与列名遵循 docs 表格规范（doc-tables-spec.md §5）：三列固定「名称 | 说明 | 默认值」，首列统一「名称」
  const hasResolved = rows.some((row) => Boolean(row.resolved))
  const header = hasResolved ? '| 名称 | 说明 | 默认值（浅色皮肤 / 深色皮肤） |' : '| 名称 | 说明 | 默认值 |'
  const body = rows.map((row) => {
    const description = row.themeRole ? `${row.description}（跟随组件主色）` : row.description
    return `| \`${row.name}\` | ${description} | ${defaultValueCell(row)} |`
  })
  return [header, '| :-- | :-- | :-- |', ...body].join('\n')
}

export function render(): string {
  const sections = groupByComponent().map((component) => {
    const blocks = [...component.groups.entries()].map(([group, rows]) => {
      const label = GROUP_LABELS[group] ?? group
      return [`**${label}**`, '', renderTable(rows)].join('\n')
    })
    const parts = [`#### ${component.title}`, '<br/>']
    const note = COMPONENT_NOTES[component.dir]
    if (note) {
      parts.push(note)
    }
    // 跟随组件主色的令牌已在表格「说明」列标注，段落里不再重复列举
    parts.push(blocks.join('\n\n'))
    return parts.join('\n\n')
  })

  return `组件令牌是**组件内部颜色变量的公开名字**（\`--va-<组件>-*\`），与全局令牌一样是普通的 \`CSS\` 自定义属性：直接写在任意祖先选择器上即生效，无需覆盖库内部类名，也不需要 \`ConfigProvider\`。

::: tip 组件级主色的支持范围
当前支持 \`${THEME_COMPONENT_KEYS.length}\` 个组件：${THEME_COMPONENT_KEYS.map((name) => `\`${name}\``).join(' / ')}。写错组件名会在编译期报错。
:::

说明列标注「跟随组件主色」的令牌会随 \`ConfigProvider\` 的 \`theme.components.<组件>.primaryColor\` 自动派生，其余令牌用 \`CSS\` 直接覆盖。

### 成组覆盖

<br/>

同一个视觉元素的状态是**成组**的：只改常态会出现「悬停跳回默认色」，只改底色会出现
「文字不可读」。请整组覆盖，或改用 \`ConfigProvider.seed\` 让系统派生整套状态。

\`\`\`css
/* 主色按钮：常态 / 悬停 / 按下 */
.my-zone {
  --va-button-primary-color: #18a058;
  --va-button-primary-color-hover: #36ad6a;
  --va-button-primary-color-active: #0c7a43;
}

/* 危险按钮：只覆盖常态即可，悬停 / 按下默认跟随常态色 */
.my-zone {
  --va-button-danger-color: #d03050;
}

/* 滑动输入条：轨道（已选 / 未选）各两态 */
.my-zone {
  --va-slider-track-color: #18a058;
  --va-slider-track-color-hover: #36ad6a;
  --va-slider-rail-color: #eef1f5;
  --va-slider-rail-color-hover: #e3e8ef;
}

/* 数值气泡：底色与文字色必须成对 */
.my-zone {
  --va-slider-tooltip-bg-color: #ffffff;
  --va-slider-tooltip-color: #333639;
}
\`\`\`

### 变量清单

${sections.join('\n\n')}

### 已知限制

- **浮层不继承祖先手写的变量**：\`Teleport\` 到 \`body\` 的浮层只带 \`ConfigProvider\` 下发的变量，祖先上通过 \`style\` / 类覆盖的 \`--va-*\` 与组件令牌不会带进去，受影响的有 \`Modal\` / \`Drawer\`、\`Menu\` 弹出子菜单、\`Popconfirm\` 内按钮及其它浮层内组件。需要时改用 \`ConfigProvider.theme\`，或把覆盖写在 \`<html>\` / \`body\` / 浮层承载层上（组件令牌可写 \`wrapClass\` / \`wrapStyle\` 或组件 \`style\`，覆盖 Provider 内联变量须用内联样式）。\`Menu\` 的 \`inline\` 模式与 \`Scrollbar\` 的非浮层用法不受影响。
- **\`--va-menu-background\` 只改根列表背景**：弹出面板底色由 \`--va-menu-popup-background\` 控制、内联子菜单底色由 \`--va-menu-inline-submenu-background\` 控制。
- **\`disabled\` 态不受组件令牌影响**：禁用态统一走中性令牌。
- **\`Button\` 的 \`danger\` 默认为单档**：常态 / 悬停 / 按下默认同色；可只覆盖常态色（悬停 / 按下跟随）。
- \`--va-scrollbar-width\` 是**全局运行时变量**（页面滚动锁定时由库写入 \`<html>\`），不属于组件令牌，也不跟随主题派生。

### 契约说明

- 本清单**按需扩展**，不代表组件全覆盖：其余组件的配色用全局令牌 / \`props\` / 作用域 \`seed\`；
- 组件其它内部变量（尺寸、层级、\`Tag\` 色板、深色皮肤色板等）是私有实现，不在本节列出；
- 令牌名在 minor 版本内保持稳定，重命名按 major 处理。
`
}

// 仅在「直接执行」时写盘：被单测 import 时不得产生副作用，
// 否则 `tests/component-vars.spec.ts` 的逐字节断言会先写盘再比较，永远自证通过
const isDirectRun = Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isDirectRun) {
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, render(), 'utf-8')
  console.log(`✅ 已生成 ${outputPath}（${COMPONENT_VAR_NAMES.length} 个组件令牌）`)
}
