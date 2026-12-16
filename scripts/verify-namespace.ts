#!/usr/bin/env node
/**
 * 命名空间源码门禁（`pnpm verify:namespace`，进 `check:static`）
 *
 * 只校验 `MIGRATED` 名单内的组件目录（未迁移目录不在名单内，不做断言；半迁移由本门禁拦住）：
 * 1. `<style>` 块内类选择器以 `va-` 开头（跳过 `&` / 伪类 / CSS 变量 / Less mixin）；
 * 2. 不含 `scoped`、`:deep(`、`:slotted(`、`::v-slotted`；
 * 3. 模板静态 `class="..."` 的类名以 `va-` 开头（跳过动态 `:class` 与三元结果）；
 * 4. `<Transition name="x">` / `<TransitionGroup name="x">` 的 name 以 `va-` 开头；
 * 5. Swiper API 类名保留原样（内置例外表）；
 * 6. 跨迁移文件不得重复定义 `@keyframes` 名称或过渡类名（去 scoped 后全局生效，重名会互相覆盖）。
 *
 * 为什么只查 `MIGRATED`：3.11.0 按 R1–R4 分批迁移，未迁目录存量巨大，全量断言会一直红；
 * 每完成一个组件目录即追加名单，保证该目录此后不回退，也保证不会出现「半迁移目录」。
 *
 * 本脚本是源码级断言，不依赖构建产物；产物级断言见 `scripts/verify-namespace-dist.ts`。
 */
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripComments } from './component-vars-parse'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const componentsDir = resolve(rootDir, 'components')

/** 已迁移目录名单（相对 components，含其子目录）；每完成一个组件阶段追加 */
const MIGRATED: string[] = [
  'alert',
  'auto-complete',
  'avatar',
  'back-top',
  'badge',
  'breadcrumb',
  'button',
  'calendar',
  'card',
  'carousel',
  'cascader',
  'checkbox',
  'collapse',
  'color-picker',
  'comment',
  'config-provider',
  'countdown',
  'date-picker',
  'descriptions',
  'dialog',
  'divider',
  'drawer',
  'dropdown',
  'ellipsis',
  'empty',
  'flex',
  'float-button',
  'gradient-text',
  'grid',
  'highlight',
  'image',
  'input',
  'input-number',
  'input-search',
  'layout',
  'list',
  'loading-bar',
  'menu',
  'message',
  'modal',
  'notification',
  'number-animation',
  'pagination',
  'picker',
  'popconfirm',
  'popover',
  'popup',
  'progress',
  'qr-code',
  'radio',
  'rate',
  'result',
  'scrollbar',
  'segmented',
  'select',
  'skeleton',
  'slider',
  'space',
  'spin',
  'statistic',
  'steps',
  'swiper',
  'switch',
  'table',
  'tabs',
  'tag',
  'text-scroll',
  'textarea',
  'time-picker',
  'timeline',
  'tooltip',
  'upload',
  'video',
  'waterfall',
  'watermark'
]

/** Swiper API 类名例外：保留原样，改名即失效 */
const EXCEPTIONS = new Set([
  'swiper',
  'swiper-no-swiping',
  'swiper-wrapper',
  'swiper-slide',
  'swiper-pagination-bullet',
  'swiper-lazy-preloader'
])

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

const failures: string[] = []
const seenFailures = new Set<string>()
function addFailure(relFile: string, detail: string): void {
  const key = `${relFile}|${detail}`
  if (seenFailures.has(key)) {
    return
  }
  seenFailures.add(key)
  failures.push(`components/${relFile}: ${detail}`)
}

/**
 * 去 scoped 后关键帧与过渡类均为全局生效，跨文件重名会互相覆盖（例如多个组件共用 `va-fade` / `waveSpread`）。
 * 按「首次定义文件」登记，后续文件再定义同名即报错。
 */
const keyframesOwners = new Map<string, string>()
const transitionClassOwners = new Map<string, string>()
const TRANSITION_CLASS_RE = /-(?:enter|leave)(?:-(?:active|from|to))?$|-move$/
function registerGlobalName(
  owners: Map<string, string>,
  relFile: string,
  name: string,
  describe: (owner: string) => string
): void {
  const owner = owners.get(name)
  if (owner && owner !== relFile) {
    addFailure(relFile, describe(owner))
    return
  }
  owners.set(name, relFile)
}

function isAllowedClass(className: string): boolean {
  return EXCEPTIONS.has(className) || className.startsWith('va-')
}

function checkFile(fullPath: string, relFile: string): void {
  const source = readFileSync(fullPath, 'utf-8')

  // 断言 1 + 2：样式块（先去掉 script 与 HTML 注释，避免注释里的 `<style>` 字样误命中）
  const styleSource = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '')
  for (const matched of styleSource.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/g)) {
    const attrs = matched[1] ?? ''
    const body = matched[2] ?? ''
    if (/\bscoped\b/.test(attrs)) {
      addFailure(relFile, '样式块仍含 scoped')
    }
    const stripped = stripComments(body)
    if (stripped.includes(':deep(')) {
      addFailure(relFile, '样式仍含 :deep(')
    }
    if (stripped.includes(':slotted(')) {
      addFailure(relFile, '样式仍含 :slotted(')
    }
    if (stripped.includes('::v-slotted')) {
      addFailure(relFile, '样式仍含 ::v-slotted')
    }
    for (const keyframeMatched of stripped.matchAll(/@keyframes\s+([\w-]+)/g)) {
      const keyframeName = keyframeMatched[1]
      registerGlobalName(
        keyframesOwners,
        relFile,
        keyframeName,
        (owner) => `@keyframes ${keyframeName} 与 components/${owner} 重名（去 scoped 后全局生效）`
      )
    }
    const cleaned = stripped.replace(/url\([^)]*\)/g, '').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, '')
    for (const classMatched of cleaned.matchAll(/\.([a-zA-Z][\w-]*)/g)) {
      const end = (classMatched.index ?? 0) + classMatched[0].length
      if (cleaned[end] === '(') {
        // `.mixin(@x)` 属 Less mixin，不是类选择器
        continue
      }
      const className = classMatched[1]
      if (!isAllowedClass(className)) {
        addFailure(relFile, `类选择器 .${className} 缺少 va- 前缀`)
      }
      if (TRANSITION_CLASS_RE.test(className)) {
        registerGlobalName(
          transitionClassOwners,
          relFile,
          className,
          (owner) => `过渡类 .${className} 与 components/${owner} 重名（去 scoped 后全局生效）`
        )
      }
    }
  }

  // 断言 3 + 4：模板
  const template = extractTemplate(source)
  for (const matched of template.matchAll(/(?<![:\w@-])class\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    const value = matched[1] ?? matched[2] ?? ''
    for (const token of value.split(/\s+/)) {
      if (!token || /[{}<>$]/.test(token) || !/^[A-Za-z][\w-]*$/.test(token)) {
        // 动态插值 / 非类名字面量跳过
        continue
      }
      if (!isAllowedClass(token)) {
        addFailure(relFile, `模板静态类名 ${token} 缺少 va- 前缀`)
      }
    }
  }
  for (const matched of template.matchAll(/<(Transition|TransitionGroup)\b([^>]*)>/g)) {
    const tag = matched[1]
    const attrs = matched[2] ?? ''
    for (const nameMatched of attrs.matchAll(/(?<![:\w-])name\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      const name = nameMatched[1] ?? nameMatched[2] ?? ''
      if (!name.startsWith('va-')) {
        addFailure(relFile, `<${tag} name="${name}"> 的 name 缺少 va- 前缀`)
      }
    }
  }
}

function main(): void {
  const allFiles = walkVueFiles(componentsDir)
  const checked: string[] = []
  for (const fullPath of allFiles) {
    const relFile = relative(componentsDir, fullPath).split(sep).join('/')
    const migrated = MIGRATED.some((dir) => relFile === dir || relFile.startsWith(`${dir}/`))
    if (!migrated) {
      continue
    }
    checked.push(relFile)
    checkFile(fullPath, relFile)
  }

  if (failures.length > 0) {
    console.error(`[verify:namespace] 源码命名空间门禁失败（${failures.length} 项）：`)
    for (const failure of failures) {
      console.error(`  - ${failure}`)
    }
    process.exitCode = 1
    return
  }
  console.log(`[verify:namespace] 通过：MIGRATED ${MIGRATED.length} 个目录，检查文件 ${checked.length} 个`)
}

main()
