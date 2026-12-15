#!/usr/bin/env node
/**
 * 命名空间审计（只读源码，最多写出一份 JSON）：扫描 `components/**\/*.vue`，
 * 产出每个目录的类名清单与 `--stats` 计数，供 R1–R4 迁移定映射与漂移核对。
 *
 * 用法：
 *   npx tsx scripts/namespace-audit.ts                 # 写出根目录 namespace-classes.json
 *   npx tsx scripts/namespace-audit.ts --stats         # 打印统计（可配合 --dir）
 *   npx tsx scripts/namespace-audit.ts --dir=tabs      # 只审计指定目录（可重复，含子目录）
 *
 * 口径：
 * - 类名来源 = 模板静态 `class="..."` token + `:class` 绑定里的对象键 / 连字符字面量 + `<style>` 块中的类选择器；
 * - 样式块先剥离注释、引号与 `url()` 内容，并跳过 Less mixin 形态（`.mixin(...)`）；
 * - `suggested` 给出机械的前缀加 `va-` 建议；裸类名（如 `.icon-svg`）仍需按方案 4.2 插入组件短名；
 * - `namespace-classes.json` 是派生产物，已写进 `.gitignore`，不手改、不提交。
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripComments } from './component-vars-parse'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const componentsDir = resolve(rootDir, 'components')
const outputFile = resolve(rootDir, 'namespace-classes.json')

const argv = process.argv.slice(2)
const statsMode = argv.includes('--stats')
const dirFilters = argv
  .filter((arg) => arg.startsWith('--dir='))
  .map((arg) => arg.slice('--dir='.length).trim().replace(/\/+$/, ''))
  .filter(Boolean)

type ClassSource = 'template' | 'style'

interface ClassEntry {
  /** 迁移前类名 */
  name: string
  /** 机械建议：统一加 `va-` 前缀（裸类名由 R 阶段按 4.2 插入组件短名） */
  suggested: string
  /** 出现位置：模板 / 样式 */
  sources: ClassSource[]
}

interface DirectoryAudit {
  /** 该目录下全部 .vue 文件（相对 components 的 posix 路径） */
  files: string[]
  /** 按名称排序的类名清单 */
  classes: ClassEntry[]
  /** 模板静态 class 属性数 / 其中的类名 token 数 */
  staticClassAttrs: number
  staticClassTokens: number
  /** :class 绑定数 */
  boundClassAttrs: number
  /** 含 scoped 样式块的文件数 / 含非 scoped 样式块的文件数 */
  scopedStyleFiles: number
  nonScopedStyleFiles: number
  /** 样式块里的 :deep( / :slotted( 次数（剔除注释后的实际语法 / 含注释原始出现次数） */
  deepCount: number
  deepRawCount: number
  slottedCount: number
  slottedRawCount: number
}

/** 按字典序递归收集 .vue 文件 */
function walkVueFiles(dir: string, result: string[] = []): string[] {
  const entries = readdirSync(dir, { withFileTypes: true }).sort((first, second) =>
    first.name.localeCompare(second.name)
  )
  for (const entry of entries) {
    const fullPath = resolve(dir, entry.name)
    if (entry.isDirectory()) {
      walkVueFiles(fullPath, result)
    } else if (entry.name.endsWith('.vue')) {
      result.push(fullPath)
    }
  }
  return result
}

/** 取 SFC 根 `<template>` 的内容（剥离 script / style / HTML 注释后再定位） */
function extractTemplate(source: string): string {
  const head = source
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
  const open = head.match(/<template\b[^>]*>/)
  if (!open || open.index === undefined) {
    return ''
  }
  const start = open.index + open[0].length
  const end = head.lastIndexOf('</template>')
  return end > start ? head.slice(start, end) : ''
}

/** 样式块中的类选择器（跳过 Less mixin 形态与字符串 / url 内容） */
function extractStyleClasses(styleBody: string): string[] {
  const cleaned = stripComments(styleBody)
    .replace(/url\([^)]*\)/g, '')
    .replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, '')
  const classes: string[] = []
  for (const matched of cleaned.matchAll(/(?<![\w/-])\.([a-zA-Z][\w-]*)/g)) {
    const end = (matched.index ?? 0) + matched[0].length
    if (cleaned[end] === '(') {
      // `.mixin(@x)` 属 Less mixin 定义 / 调用，不是 CSS 类选择器
      continue
    }
    classes.push(matched[1])
  }
  return classes
}

/** 提取 SFC 的 `<style>` 块（先去掉 script 与 HTML 注释，避免注释里的 `<style>` 字样误命中） */
function extractStyleBlocks(source: string): Array<{ attrs: string; body: string }> {
  const withoutScripts = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '')
  const blocks: Array<{ attrs: string; body: string }> = []
  for (const matched of withoutScripts.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/g)) {
    blocks.push({ attrs: matched[1] ?? '', body: matched[2] ?? '' })
  }
  return blocks
}

/** 模板里的静态 class token 与 :class 绑定中的字面量类名 */
function extractTemplateClasses(template: string): {
  staticTokens: string[]
  boundTokens: string[]
  staticClassAttrs: number
  boundClassAttrs: number
} {
  const staticTokens: string[] = []
  const boundTokens: string[] = []
  let staticClassAttrs = 0

  for (const matched of template.matchAll(/(?<![:\w@-])class\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    staticClassAttrs += 1
    const value = matched[1] ?? matched[2] ?? ''
    for (const token of value.split(/\s+/)) {
      if (token && /^[A-Za-z][\w-]*$/.test(token)) {
        staticTokens.push(token)
      }
    }
  }

  let boundClassAttrs = 0
  for (const matched of template.matchAll(/(?<![\w-])(?:v-bind)?:class\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    boundClassAttrs += 1
    const expression = matched[1] ?? matched[2] ?? ''
    // 对象键：`{ 'tabs-nav-custom': cond }`
    for (const keyMatched of expression.matchAll(/(['"])([A-Za-z][\w-]*)\1\s*:/g)) {
      boundTokens.push(keyMatched[2])
    }
    // 连字符字面量：数组 / 三元里的 `'wave-active'`，过滤 `'top'` / `'bottom'` 这类非类名枚举值
    for (const literalMatched of expression.matchAll(/(['"])([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\1/g)) {
      boundTokens.push(literalMatched[2])
    }
  }

  return { staticTokens, boundTokens, staticClassAttrs, boundClassAttrs }
}

/** 审计单个目录（目录下所有 .vue 汇总为一条记录） */
function auditDirectory(files: string[]): DirectoryAudit {
  const classSources = new Map<string, Set<ClassSource>>()
  const audit: DirectoryAudit = {
    files: [],
    classes: [],
    staticClassAttrs: 0,
    staticClassTokens: 0,
    boundClassAttrs: 0,
    scopedStyleFiles: 0,
    nonScopedStyleFiles: 0,
    deepCount: 0,
    deepRawCount: 0,
    slottedCount: 0,
    slottedRawCount: 0
  }

  const addClass = (name: string, source: ClassSource) => {
    const sources = classSources.get(name) ?? new Set<ClassSource>()
    sources.add(source)
    classSources.set(name, sources)
  }

  for (const fullPath of files) {
    audit.files.push(relative(componentsDir, fullPath).split(sep).join('/'))
    const source = readFileSync(fullPath, 'utf-8')

    let hasScoped = false
    let hasNonScoped = false
    for (const block of extractStyleBlocks(source)) {
      if (/\bscoped\b/.test(block.attrs)) {
        hasScoped = true
      } else {
        hasNonScoped = true
      }
      const stripped = stripComments(block.body)
      audit.deepRawCount += (block.body.match(/:deep\(/g) ?? []).length
      audit.deepCount += (stripped.match(/:deep\(/g) ?? []).length
      audit.slottedRawCount += (block.body.match(/:slotted\(/g) ?? []).length
      audit.slottedCount += (stripped.match(/:slotted\(/g) ?? []).length
      for (const className of extractStyleClasses(block.body)) {
        addClass(className, 'style')
      }
    }
    if (hasScoped) {
      audit.scopedStyleFiles += 1
    }
    if (hasNonScoped) {
      audit.nonScopedStyleFiles += 1
    }

    const templateResult = extractTemplateClasses(extractTemplate(source))
    audit.staticClassAttrs += templateResult.staticClassAttrs
    audit.staticClassTokens += templateResult.staticTokens.length
    audit.boundClassAttrs += templateResult.boundClassAttrs
    for (const token of [...templateResult.staticTokens, ...templateResult.boundTokens]) {
      addClass(token, 'template')
    }
  }

  audit.classes = [...classSources.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([name, sources]) => ({
      name,
      suggested: name.startsWith('va-') ? name : `va-${name}`,
      sources: [...sources].sort() as ClassSource[]
    }))

  return audit
}

function main(): void {
  const baseFiles = walkVueFiles(componentsDir)
  const selectedFiles: string[] = []

  if (dirFilters.length > 0) {
    for (const dir of dirFilters) {
      const absDir = resolve(componentsDir, dir)
      if (!existsSync(absDir) || !statSync(absDir).isDirectory()) {
        console.error(`[namespace-audit] 目录不存在：components/${dir}`)
        process.exitCode = 1
        return
      }
      const prefix = `${relative(componentsDir, absDir).split(sep).join('/')}/`
      for (const file of baseFiles) {
        const rel = `${relative(componentsDir, file).split(sep).join('/')}`
        if (rel === relative(componentsDir, absDir).split(sep).join('/') || rel.startsWith(prefix)) {
          if (!selectedFiles.includes(file)) {
            selectedFiles.push(file)
          }
        }
      }
    }
  } else {
    selectedFiles.push(...baseFiles)
  }

  const grouped = new Map<string, string[]>()
  for (const file of selectedFiles) {
    const dir = dirname(relative(componentsDir, file)).split(sep).join('/')
    const list = grouped.get(dir) ?? []
    list.push(file)
    grouped.set(dir, list)
  }

  const directories: Record<string, DirectoryAudit> = {}
  for (const dir of [...grouped.keys()].sort((first, second) => first.localeCompare(second))) {
    const files = grouped.get(dir) ?? []
    directories[dir] = auditDirectory(files)
  }

  if (!statsMode && dirFilters.length === 0) {
    const payload = { directories }
    writeFileSync(outputFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf-8')
    const classCount = Object.values(directories).reduce((sum, item) => sum + item.classes.length, 0)
    console.log(
      `[namespace-audit] 已写出 ${relative(rootDir, outputFile)}：${Object.keys(directories).length} 个目录 / ${classCount} 条类名（含跨目录重名）`
    )
    return
  }

  if (!statsMode) {
    for (const [dir, audit] of Object.entries(directories)) {
      console.log(`\n## components/${dir}（${audit.files.length} 个文件）`)
      for (const entry of audit.classes) {
        console.log(`  ${entry.name} -> ${entry.suggested} [${entry.sources.join(', ')}]`)
      }
    }
    return
  }

  const all = Object.values(directories)
  const uniqueClasses = new Set<string>()
  for (const audit of all) {
    for (const entry of audit.classes) {
      uniqueClasses.add(entry.name)
    }
  }
  const sum = (pick: (audit: DirectoryAudit) => number) => all.reduce((total, item) => total + pick(item), 0)

  console.log(`.vue 文件: ${sum((item) => item.files.length)}`)
  console.log(`组件目录: ${all.length}`)
  console.log(`类名（去重 / 按目录计重）: ${uniqueClasses.size} / ${sum((item) => item.classes.length)}`)
  console.log(
    `模板静态 class 属性 / 类名 token: ${sum((item) => item.staticClassAttrs)} / ${sum((item) => item.staticClassTokens)}`
  )
  console.log(`:class 绑定: ${sum((item) => item.boundClassAttrs)}`)
  console.log(`含 scoped 样式块的文件: ${sum((item) => item.scopedStyleFiles)}`)
  console.log(`含非 scoped 样式块的文件: ${sum((item) => item.nonScopedStyleFiles)}`)
  console.log(
    `:deep() 次数（剔除注释 / 含注释）: ${sum((item) => item.deepCount)} / ${sum((item) => item.deepRawCount)}`
  )
  console.log(
    `:slotted() 次数（剔除注释 / 含注释）: ${sum((item) => item.slottedCount)} / ${sum((item) => item.slottedRawCount)}`
  )

  console.log('\n目录\t文件\t类名\tscoped\tnonScoped\t:deep')
  for (const [dir, audit] of Object.entries(directories)) {
    console.log(
      `${dir}\t${audit.files.length}\t${audit.classes.length}\t${audit.scopedStyleFiles}\t${audit.nonScopedStyleFiles}\t${audit.deepCount}`
    )
  }
}

main()
