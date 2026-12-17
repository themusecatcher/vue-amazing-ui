#!/usr/bin/env node
/**
 * 组件标签改名脚本（4.0.0 命名空间迁移工具，支持 `--check` 残留扫描）
 *
 * 用法：
 *   npx tsx scripts/rename-component-tags.ts --dir=src --dir=docs
 *   npx tsx scripts/rename-component-tags.ts --check --dir=src --dir=docs
 *
 * 规则：
 * 1. 组件名单来自 `components/components.ts`（98 个组件，排除 SHOW_CHILD / SHOW_PARENT 常量与函数导出）。
 * 2. PascalCase：`<Button` → `<VaButton`，`</Button>` → `</VaButton>`（标签名后必须紧跟空白 / `/` / `>`，
 *    避免前缀误伤；已带 `Va` 前缀的标签不二次加前缀，脚本幂等）。
 * 3. kebab：`<tab-pane` → `<va-tab-pane`，闭合同理；与原生 HTML 同名的 kebab（`button` / `input` /
 *    `textarea` / `select` / `table` / `video` / `menu` / `progress` / `dialog`）不参与改名 ——
 *    模板里这些标签编译为原生元素，不是组件标签，误改会破坏原生标签（基线里的 9 处 kebab 即此类）。
 * 4. 跳过 `<component :is="...">`（动态标签无法静态改名；按组件名匹配天然不会命中 `component`）。
 * 5. 扫描默认 `src/**\/*.{vue,md,ts}` + `docs/**\/*.{vue,md,ts}`，排除 `.temp` / `cache` / `dist` / `node_modules`；
 *    `docs/guide/changelog.md`（历史更新日志）与 `docs/guide/namespace-migration.md`（升级指南含旧标签示例）
 *    均不改写也不参与 `--check`。
 * 6. `--check` 只输出「仍存在旧标签」的 `文件:行:片段`，退出码 1（供发布前残留扫描）。
 * 7. 组件名单、kebab 映射与正则均在启动时从 `components/components.ts` 派生，不手写第二份清单。
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const componentsEntry = resolve(rootDir, 'components/components.ts')

/** 与组件一起从 components.ts 导出、但并非组件的常量名 */
const NON_COMPONENT_EXPORTS = new Set(['SHOW_CHILD', 'SHOW_PARENT'])

/** 原生 HTML 标签：与组件 kebab 名同名时保留原样（模板编译为原生元素） */
const NATIVE_HTML_TAGS = new Set([
  'html',
  'body',
  'base',
  'head',
  'link',
  'meta',
  'style',
  'title',
  'address',
  'article',
  'aside',
  'footer',
  'header',
  'hgroup',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'nav',
  'section',
  'div',
  'dd',
  'dl',
  'dt',
  'figcaption',
  'figure',
  'picture',
  'hr',
  'img',
  'li',
  'main',
  'ol',
  'p',
  'pre',
  'ul',
  'a',
  'b',
  'abbr',
  'bdi',
  'bdo',
  'br',
  'cite',
  'code',
  'data',
  'dfn',
  'em',
  'i',
  'kbd',
  'mark',
  'q',
  'rp',
  'rt',
  'ruby',
  's',
  'samp',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'time',
  'u',
  'var',
  'wbr',
  'area',
  'audio',
  'map',
  'track',
  'video',
  'embed',
  'object',
  'param',
  'source',
  'canvas',
  'script',
  'noscript',
  'del',
  'ins',
  'caption',
  'col',
  'colgroup',
  'table',
  'thead',
  'tbody',
  'td',
  'th',
  'tr',
  'button',
  'datalist',
  'fieldset',
  'form',
  'input',
  'label',
  'legend',
  'meter',
  'optgroup',
  'option',
  'output',
  'progress',
  'select',
  'textarea',
  'details',
  'dialog',
  'menu',
  'summary',
  'template',
  'blockquote',
  'iframe',
  'tfoot'
])

/** 需要跳过的目录名（VitePress 运行时产物与依赖） */
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'cache', '.temp'])

/** 扫描的文件扩展名 */
const TARGET_EXTENSIONS = ['.vue', '.md', '.ts']

/** 跳过的文件（相对仓库根的 posix 路径）：历史更新日志与升级指南按当时版本如实记录旧标签，不改写也不参与残留检查 */
const IGNORED_FILES = new Set(['docs/guide/changelog.md', 'docs/guide/namespace-migration.md'])

const argv = process.argv.slice(2)
if (argv.includes('--help') || argv.includes('-h')) {
  console.log('用法: npx tsx scripts/rename-component-tags.ts [--check] [--dir=src] [--dir=docs]')
  process.exit(0)
}
const checkMode = argv.includes('--check')
const requestedDirs = argv
  .filter((arg) => arg.startsWith('--dir='))
  .map((arg) => arg.slice('--dir='.length).trim())
  .filter(Boolean)
const targetDirs = requestedDirs.length > 0 ? requestedDirs : ['src', 'docs']

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** `QRCode` → `qr-code`；`TabPane` → `tab-pane` */
function kebabCase(name: string): string {
  return name
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
}

/** 从 components.ts 读取 98 个组件导出名 */
function loadComponentNames(): string[] {
  const source = readFileSync(componentsEntry, 'utf-8')
  const names = new Set<string>()
  for (const matched of source.matchAll(/export \{([^}]+)\} from/g)) {
    for (const raw of matched[1].split(',')) {
      const name = raw.trim().replace(/^default as /, '')
      if (/^[A-Z]\w+$/.test(name) && !NON_COMPONENT_EXPORTS.has(name)) {
        names.add(name)
      }
    }
  }
  return [...names].sort((first, second) => second.length - first.length || first.localeCompare(second))
}

/** 构建「旧标签名 → 新标签名」映射（PascalCase + 非原生的 kebab） */
function buildTagMap(): Map<string, string> {
  const componentNames = loadComponentNames()
  const tagMap = new Map<string, string>()
  for (const name of componentNames) {
    tagMap.set(name, `Va${name}`)
  }
  for (const name of componentNames) {
    const kebab = kebabCase(name)
    if (NATIVE_HTML_TAGS.has(kebab)) {
      continue
    }
    if (!tagMap.has(kebab)) {
      tagMap.set(kebab, `va-${kebab}`)
    }
  }
  return tagMap
}

const tagMap = buildTagMap()
const tagNames = [...tagMap.keys()].sort((first, second) => second.length - first.length || first.localeCompare(second))
const tagPattern = new RegExp(`<(\\/?)(${tagNames.map(escapeRegExp).join('|')})(?=[\\s/>])`, 'g')

interface TransformResult {
  content: string
  count: number
}

/** 应用改名；返回新内容与改写次数 */
function transformContent(content: string): TransformResult {
  let count = 0
  const next = content.replace(tagPattern, (matched: string, slash: string, name: string) => {
    const prefixed = tagMap.get(name)
    if (!prefixed) {
      return matched
    }
    count += 1
    return `<${slash}${prefixed}`
  })
  return { content: next, count }
}

/** 递归收集目标目录下的文件（排序保证输出稳定） */
function collectFiles(dir: string, result: string[] = []): string[] {
  const entries = readdirSync(dir, { withFileTypes: true }).sort((first, second) =>
    first.name.localeCompare(second.name)
  )
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        collectFiles(resolve(dir, entry.name), result)
      }
    } else if (entry.isFile() && TARGET_EXTENSIONS.some((ext) => entry.name.endsWith(ext))) {
      result.push(resolve(dir, entry.name))
    }
  }
  return result
}

function toPosixRelative(fullPath: string): string {
  return relative(rootDir, fullPath).split(sep).join('/')
}

function main(): void {
  if (!existsSync(componentsEntry)) {
    console.error('❌ 组件标签扫描无法执行：缺少 components/components.ts')
    process.exitCode = 1
    return
  }
  if (tagNames.length === 0) {
    console.error('❌ 组件标签扫描无法执行：未从 components.ts 解析到组件名')
    process.exitCode = 1
    return
  }

  const files: string[] = []
  const seenFiles = new Set<string>()
  for (const dir of targetDirs) {
    const absDir = resolve(rootDir, dir)
    const relDir = relative(rootDir, absDir)
    if (relDir.startsWith('..') || relDir === '') {
      console.error(`❌ 组件标签扫描无法执行：目录必须在仓库内：${dir}`)
      process.exitCode = 1
      return
    }
    if (!existsSync(absDir) || !statSync(absDir).isDirectory()) {
      console.error(`❌ 组件标签扫描无法执行：目录不存在：${dir}`)
      process.exitCode = 1
      return
    }
    for (const file of collectFiles(absDir)) {
      if (IGNORED_FILES.has(toPosixRelative(file))) {
        continue
      }
      if (!seenFiles.has(file)) {
        seenFiles.add(file)
        files.push(file)
      }
    }
  }

  if (checkMode) {
    const residualPattern = new RegExp(tagPattern.source, 'g')
    let residualCount = 0
    let residualLineCount = 0
    const hitFiles = new Set<string>()
    const residualLines: string[] = []
    for (const file of files) {
      const lines = readFileSync(file, 'utf-8').split(/\r?\n/)
      let fileHit = false
      lines.forEach((line, index) => {
        const matched = line.match(residualPattern)
        if (!matched || matched.length === 0) {
          return
        }
        residualCount += matched.length
        residualLineCount += 1
        fileHit = true
        const trimmed = line.trim()
        const snippet = trimmed.length > 160 ? `${trimmed.slice(0, 160)}…` : trimmed
        residualLines.push(`${toPosixRelative(file)}:${index + 1}: ${snippet}`)
      })
      if (fileHit) {
        hitFiles.add(file)
      }
    }
    if (residualCount > 0) {
      console.error(
        `❌ 组件标签残留扫描未通过（${residualCount} 处旧标签 / ${residualLineCount} 行 / ${hitFiles.size} 个文件）：`
      )
      residualLines.forEach((line) => console.error(`   ✗ ${line}`))
      process.exitCode = 1
      return
    }
    console.log(`✅ 组件标签残留扫描通过：未发现旧标签（扫描 ${files.length} 个文件）`)
    return
  }

  let changedFiles = 0
  let totalReplacements = 0
  for (const file of files) {
    const source = readFileSync(file, 'utf-8')
    const result = transformContent(source)
    if (result.count === 0) {
      continue
    }
    writeFileSync(file, result.content, 'utf-8')
    changedFiles += 1
    totalReplacements += result.count
  }
  console.log(
    `✅ 组件标签改名完成：改写 ${changedFiles} 个文件 / ${totalReplacements} 处标签（扫描 ${files.length} 个文件）`
  )
}

main()
