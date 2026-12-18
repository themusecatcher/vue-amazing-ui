/**
 * 发布前守卫（由 package.json 的 `prepublishOnly` 触发，仅在 `npm publish` 时执行；经 `tsx` 执行）
 *
 * 背景：`npm publish` 自身不会触发构建，而 `files` 是 glob 语义——产物目录缺失时 npm
 * 不会报错，只会打出一个 `main` / `module` / `types` 全部悬空的包。若绕开 `pnpm pub`
 * （scripts/publish.sh）直接发布，还可能把上一版遗留产物按新版本号发出去。
 *
 * 因此这里只做**毫秒级的文本级校验**（不跑构建、不跑编译器、不校验产物新鲜度）：
 * 1. `package.json` 声明的产物入口是否真实存在；
 * 2. 「每组件一个样式入口」的产物契约：
 *    - `es/` 与 `lib/` 下不存在编号 CSS（`*<数字>.css` → 同一 SFC 出现多个 `<style>` 块，按需引入会少样式）；
 *    - 每个非无样式组件都有 `es/<dir>/style/index.js`、`lib/<dir>/style/index.cjs` 与两份 `index.d.ts`；
 *    - 每个入口文件中 `import` / `require` 的相对路径都能解析到真实文件；
 *    - `package.json` 的 `sideEffects` 覆盖全部样式产物（CSS 与样式入口 JS/CJS）。
 * 3. 「类型声明 ↔ 运行时模块」配对：每个存在 `index.d.ts` 的产物目录必须有对应 `index.js` / `index.cjs`
 *    （详见下文 ⑤ 的说明）。
 * 4. props 运行时类型与源码类型对齐（详见 `check-prop-runtime-types.ts` 与下文 ⑥）。
 * 5. v-model 声明契约：公共 API 无 `defineModel`、双模字段的默认值为 `undefined`（详见
 *    `check-model-props.ts` 与下文 ⑦）。
 *
 * 「按需引入后样式是否真的齐全」由 `pnpm verify:on-demand` 负责（需跑构建），两者互补。
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { componentsMap, styleSources, stylelessComponents, type ComponentName } from '../components/utils/style-deps'
import { checkPropRuntimeTypes } from './check-prop-runtime-types'
import { checkModelProps } from './check-model-props'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** package.json 里守卫需要读取的字段（`exports` 形状任意，只做递归字符串收集） */
interface PackageJson {
  main?: string
  module?: string
  types?: string
  unpkg?: string
  jsdelivr?: string
  exports?: unknown
  sideEffects?: string[]
}

/** 从 package.json 收集所有指向产物的具体路径（exports 中的通配项如 "./*" 不是具体文件，跳过） */
function collectEntryPaths(pkg: PackageJson): string[] {
  const paths = new Set<string>()
  const addPath = (value: string | undefined) => {
    if (typeof value !== 'string') return
    const normalized = value.replace(/^\.\//, '')
    if (normalized.includes('*')) return
    paths.add(normalized)
  }
  const walkExports = (node: unknown) => {
    if (typeof node === 'string') {
      addPath(node)
      return
    }
    if (node && typeof node === 'object') {
      Object.values(node).forEach(walkExports)
    }
  }
  const entryFields = [pkg.main, pkg.module, pkg.types, pkg.unpkg, pkg.jsdelivr]
  entryFields.forEach(addPath)
  walkExports(pkg.exports)
  return [...paths]
}

/** 递归收集编号 CSS（`Xxx2.css`，同一 SFC 多个 `<style>` 块导致） */
function findNumberedCss(dir: string, result: string[] = []): string[] {
  if (!existsSync(dir)) {
    return result
  }
  readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const fullPath = resolve(dir, entry.name)
    if (entry.isDirectory()) {
      findNumberedCss(fullPath, result)
    } else if (/\d\.css$/.test(entry.name)) {
      result.push(fullPath)
    }
  })
  return result
}

const failures: string[] = []
const pkg: PackageJson = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf-8'))
const entryPaths = collectEntryPaths(pkg)
const missing = entryPaths.filter((entryPath) => !existsSync(resolve(rootDir, entryPath)))
if (missing.length > 0) {
  failures.push(
    `package.json 声明的产物入口不存在：\n${missing
      .map((entryPath) => `      ✗ ${entryPath}`)
      .join('\n')}\n      请先执行 \`pnpm build\`，或改用 \`pnpm pub\` 走完整发布流程`
  )
}

// 以下为「每组件样式入口」的产物契约
const styleless = new Set(stylelessComponents)
const outDirs = [
  { dir: 'es', entryFileName: 'index.js' },
  { dir: 'lib', entryFileName: 'index.cjs' }
]

// 唯一样式入口目录：Provider / 子组件与其样式来源组件共用一个入口（如 Message 与 MessageProvider）
const entryDirs = new Set<string>()
const componentNames = Object.keys(componentsMap) as ComponentName[]
componentNames.forEach((componentName) => {
  if (styleless.has(componentName)) {
    return
  }
  entryDirs.add(componentsMap[styleSources[componentName] ?? componentName])
})

// ① 编号 CSS 已归零
outDirs.forEach(({ dir }) => {
  findNumberedCss(resolve(rootDir, dir)).forEach((file) => {
    failures.push(`存在编号 CSS（同一 SFC 只能有一个 <style> 块，按需引入会少样式）：${relative(rootDir, file)}`)
  })
})

// ② 入口存在性 + ③ 入口内引用的相对路径可解析
entryDirs.forEach((dirPath) => {
  outDirs.forEach(({ dir, entryFileName }) => {
    const entryPath = resolve(rootDir, dir, dirPath, 'style', entryFileName)
    const dtsPath = resolve(rootDir, dir, dirPath, 'style', 'index.d.ts')
    if (!existsSync(entryPath)) {
      failures.push(`缺少样式入口：${relative(rootDir, entryPath)}`)
      return
    }
    if (!existsSync(dtsPath)) {
      failures.push(`缺少样式入口类型声明：${relative(rootDir, dtsPath)}`)
    }
    readFileSync(entryPath, 'utf-8')
      .split('\n')
      .forEach((line) => {
        const matched = line.match(/'([^']+)'/)
        if (!matched) return
        if (!existsSync(resolve(dirname(entryPath), matched[1]))) {
          failures.push(`样式入口引用的文件不存在：${relative(rootDir, entryPath)} -> ${matched[1]}`)
        }
      })
  })
})

/**
 * ④ package.json 的 sideEffects 必须覆盖全部样式产物
 *
 * webpack 生产模式默认开启 `optimization.sideEffects`：未命中 `sideEffects` 模式的文件会被判定为
 * 「无副作用」，连带 `import 'vue-amazing-ui/es/button/style'`（纯副作用导入，无绑定）一起被 tree-shaking
 * 丢弃 → 消费方静默少样式。实测（webpack 5.111 + `experiments.css`）：
 *   - `es/<dir>/<Comp>.css`（命中 `*.css`）→ 保留；
 *   - `es/<dir>/style/index.js`（`.js`，未命中任何模式）→ **被丢弃**，其 CSS 一并消失；
 *   - 补上 `**\/style\/*` 后 → 保留。
 * 该失败模式 Vite 侧不可见（`pnpm verify:on-demand` 检测不到），因此在发布前守卫中兜住。
 */

/** 已按 webpack 实测结果自检的用例：匹配语义若被改坏，这里会直接抛错 */
const SIDE_EFFECT_MATCH_CASES = [
  { filePath: 'es/tag/Tag.css', pattern: '*.css', matched: true },
  { filePath: 'es/tag/style/index.js', pattern: '*.css', matched: false },
  { filePath: 'es/tag/style/index.js', pattern: '**/style/*', matched: true },
  { filePath: 'es/grid/row/style/index.js', pattern: '**/style/*', matched: true },
  { filePath: 'lib/tag/style/index.cjs', pattern: '**/style/*', matched: true }
]

/**
 * 复刻 webpack `SideEffectsFlagPlugin` 的 glob 语义（`lib/util/globUtils` + `globTo-regexp`）：
 * 1. 不含 `/` 的模式自动补 `**\/` 前缀（故 `"*.css"` 能匹配 `es/tag/Tag.css`）；
 * 2. `**` 跨目录段（可为零段），`*` 只在单个目录段内匹配；整串锚定，允许可选 `./` 前缀。
 */
function sideEffectsPatternToRegExp(pattern: string): RegExp {
  const expanded = pattern.includes('/') ? pattern : `**/${pattern}`
  const segments = expanded.split('/')
  let source = ''
  segments.forEach((segment, index) => {
    const isLast = index === segments.length - 1
    if (segment === '**') {
      if (isLast) {
        // `dist/**` → 匹配 dist 下的任意层级文件
        source = `${source.replace(/\/$/, '')}(?:/[^/]*)*`
      } else {
        source += '(?:[^/]+/)*'
      }
      return
    }
    source += segment.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')
    if (!isLast) {
      source += '/'
    }
  })
  return new RegExp(`^(?:\\./)?${source}$`)
}

function matchesSideEffects(filePath: string, pattern: string): boolean {
  return sideEffectsPatternToRegExp(pattern).test(filePath)
}

SIDE_EFFECT_MATCH_CASES.forEach(({ filePath, pattern, matched }) => {
  if (matchesSideEffects(filePath, pattern) !== matched) {
    throw new Error(`[prepublish-guard] sideEffects 匹配语义自检失败：${pattern} vs ${filePath}（期望 ${matched}）`)
  }
})

/** 收集所有「必须被 sideEffects 覆盖」的样式产物：CSS 文件 + 样式入口 JS/CJS */
function collectStyleArtifacts(dir: string, result: string[] = []): string[] {
  if (!existsSync(dir)) {
    return result
  }
  readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const fullPath = resolve(dir, entry.name)
    if (entry.isDirectory()) {
      collectStyleArtifacts(fullPath, result)
      return
    }
    const filePath = relative(rootDir, fullPath).split('\\').join('/')
    if (filePath.endsWith('.css') || /(^|\/)style\/index\.(js|cjs)$/.test(filePath)) {
      result.push(filePath)
    }
  })
  return result
}

const sideEffectPatterns = pkg.sideEffects ?? []
const uncoveredStyles = ['es', 'lib', 'dist']
  .flatMap((dir) => collectStyleArtifacts(resolve(rootDir, dir)))
  .filter((filePath) => !sideEffectPatterns.some((pattern) => matchesSideEffects(filePath, pattern)))

if (uncoveredStyles.length > 0) {
  const sample = uncoveredStyles.slice(0, 5).join('\n      ✗ ')
  failures.push(
    `以下样式产物未被 package.json 的 sideEffects 覆盖（webpack 生产模式会将其 tree-shaking 掉，导致样式静默丢失）：\n      ✗ ${sample}` +
      (uncoveredStyles.length > 5 ? `\n      …… 共 ${uncoveredStyles.length} 个` : '')
  )
}

/**
 * ⑤ 聚合入口的「类型声明 ↔ 运行时模块」必须配对
 *
 * 背景：`vite-plugin-dts` 会为每个 `<dir>/index.ts` 生成 `index.d.ts`，但**纯转发**入口
 * （`export { X } from './x'` / `import X from './x'; export { X }`）会被 Rollup 转发优化：
 * 产物中其余模块直接指向源模块，**不生成该 `index.js`** → 深层路径 `vue-amazing-ui/es|lib/<dir>`
 * 报 `ERR_MODULE_NOT_FOUND`，而类型层看不出任何异常。
 *
 * 该错位对上游链路整体不可见（`pnpm build` EXIT=0、type-check / 单测 / `verify-style-deps`
 * 与本守卫其余各项全部通过），只能在消费方运行时暴露，故在此兜住。
 * 修法：入口改为经**本地常量**再导出，如 `export const Row = RowComp`（见 development/project-structure.md）。
 */
const INDEX_DTS_WHITELIST = new Set([
  // `utils/index.ts` 是 `export * from` 的纯 barrel：展开为逐符号本地绑定成本高且无深层导入需求，
  // 已登记为已知例外（见 development/project-structure.md）
  'utils',
  // `picker/index.ts` 是库内共用的选择器内核出口（9 个面板 + `export *` 的 types/date-utils/keyboard）：
  // 同上，逐符号展开成本高；且它被聚合依赖绑定后会让产物 import 改指该 barrel、扰动 chunk 依赖图，
  // 而该目录本就没有对外深层导入需求（类型侧仍由 `es|lib/picker/index.d.ts` 提供）
  'picker'
])

/** 递归收集「有类型声明却缺运行时入口」的目录（同目录需存在 entryNames 之一） */
function findUnpairedIndexDts(dir: string, entryNames: string[], result: string[] = []): string[] {
  if (!existsSync(dir)) {
    return result
  }
  readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    if (!entry.isDirectory()) {
      return
    }
    const fullPath = resolve(dir, entry.name)
    const hasDts = existsSync(resolve(fullPath, 'index.d.ts'))
    const hasEntry = entryNames.some((name) => existsSync(resolve(fullPath, name)))
    if (hasDts && !hasEntry && !INDEX_DTS_WHITELIST.has(entry.name)) {
      result.push(relative(rootDir, fullPath).split('\\').join('/'))
    }
    findUnpairedIndexDts(fullPath, entryNames, result)
  })
  return result
}

outDirs.forEach(({ dir, entryFileName }) => {
  // es 为 ESM（index.js）、lib 为 CJS（index.cjs）；lib 下若出现 index.js 一并视为已配对
  const unpaired = findUnpairedIndexDts(resolve(rootDir, dir), [...new Set([entryFileName, 'index.js'])])
  if (unpaired.length === 0) {
    return
  }
  const sample = unpaired.slice(0, 5).join('\n      ✗ ')
  failures.push(
    `以下目录有 index.d.ts 却缺运行时入口（纯转发入口被 Rollup 转发优化剔除，深层路径会报 ERR_MODULE_NOT_FOUND）：\n      ✗ ${sample}` +
      (unpaired.length > 5 ? `\n      …… 共 ${unpaired.length} 个` : '') +
      `\n      修法：入口改为经本地常量再导出（如 \`export const Row = RowComp\`），见 development/project-structure.md`
  )
})

/**
 * ⑥ props 运行时类型契约
 *
 * `defineProps<Props>()` 只能为「可映射类型」生成运行时校验：DOM 接口与 `keyof typeof` 派生类型
 * 无法推断，生产编译又会剥掉 `skipCheck` 兜底，于是发布包里这类 prop 只剩残缺 type，
 * 使用方在开发环境传元素便误报 `Invalid prop`。该错位在库内 dev 站（有 `skipCheck`）不可见，
 * 故在产物层断言：源码用了 DOM 类型 / 字面量联合的 prop，产物运行时类型必须含 `Object` / `String`。
 * 详见 development/component-design.md 的「Props 运行时类型约定」。
 */
const propTypeCheck = checkPropRuntimeTypes({ rootDir })
if (propTypeCheck.problems.length > 0) {
  const sample = propTypeCheck.problems.slice(0, 5).join('\n      ✗ ')
  failures.push(
    `props 运行时类型与源码类型不一致（发布包会误报 Invalid prop）：\n      ✗ ${sample}` +
      (propTypeCheck.problems.length > 5 ? `\n      …… 共 ${propTypeCheck.problems.length} 处` : '')
  )
}

/**
 * ⑦ v-model 声明契约
 *
 * 三条断言：① 全库禁止用 `defineModel` 声明 v-model（其受控判据要求 prop + 监听器同时存在，
 * 与全库「传值即受控」冲突）；② `useControlledModel` 的字段在 `withDefaults` 里只能写 `undefined`
 * （布尔字段必须显式写），否则判据恒真、组件永久受控；③ 同一字段必须在 `defineEmits` 里声明
 * `update:x`，否则每次交互都输出 dev 告警、监听器还会落进 `$attrs`。
 * 详见 development/component-design.md 的「v-model 声明约定」。
 */
const modelPropsCheck = checkModelProps({ rootDir })
if (modelPropsCheck.problems.length > 0) {
  const sample = modelPropsCheck.problems.slice(0, 5).join('\n      ✗ ')
  failures.push(
    `v-model 声明契约未通过：\n      ✗ ${sample}` +
      (modelPropsCheck.problems.length > 5 ? `\n      …… 共 ${modelPropsCheck.problems.length} 处` : '')
  )
}

if (failures.length > 0) {
  console.error('❌ 发布守卫未通过：')
  failures.forEach((failure) => console.error(`   ✗ ${failure}`))
  process.exit(1)
}

console.log(
  `✅ 发布守卫通过：${entryPaths.length} 个产物入口、${entryDirs.size} × ${outDirs.length} 个组件样式入口均就绪、` +
    `${propTypeCheck.checked} 处 props 运行时类型已对齐、` +
    '全库无 defineModel、' +
    `${modelPropsCheck.defaultsChecked} 个双模字段的默认值已判定为非受控、其 update:x 事件均已声明` +
    (propTypeCheck.skipped > 0 ? `（${propTypeCheck.skipped} 处因产物缺失跳过）` : '')
)
