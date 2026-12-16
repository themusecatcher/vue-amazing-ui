#!/usr/bin/env node
/**
 * 命名空间产物门禁（`pnpm verify:namespace:dist`，进 `verify:artifacts`，需先 build）
 *
 * 断言 `dist/style.css` 中：
 * 5. 无 `*` 选择器；
 * 6. 无顶层裸 `a` / `h1`~`h6`（`body` 仅允许 `-webkit-tap-highlight-color`）。
 *
 * 为什么单独拆成产物级脚本：`pnpm check` 先于 `build` 运行，产物断言若放进 `check:static`，
 * 干净检出会因为缺少 `dist/style.css` 直接失败；故源码断言归 `verify:namespace`，
 * 产物断言归 `verify:namespace:dist`（挂在 `verify:artifacts`）。
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cssFile = resolve(rootDir, 'dist/style.css')

interface TopLevelRule {
  selector: string
  body: string
}

/** 剥离 CSS 注释（保留字符串内部内容由解析器负责） */
function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** 提取顶层「选择器 { 声明体 }」规则；@ 规则（@media / @keyframes 等）跳过 */
function extractTopLevelRules(css: string): TopLevelRule[] {
  const rules: TopLevelRule[] = []
  const stack: Array<{ selector: string; bodyStart: number }> = []
  let boundary = 0
  let quote = ''
  for (let index = 0; index < css.length; index += 1) {
    const char = css[index]
    if (quote) {
      if (char === '\\') {
        index += 1
      } else if (char === quote) {
        quote = ''
      }
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      continue
    }
    if (char === '{') {
      stack.push({ selector: css.slice(boundary, index).trim(), bodyStart: index + 1 })
      boundary = index + 1
    } else if (char === '}') {
      const top = stack.pop()
      if (top && stack.length === 0 && !top.selector.startsWith('@')) {
        rules.push({ selector: top.selector, body: css.slice(top.bodyStart, index) })
      }
      boundary = index + 1
    } else if (char === ';' && stack.length === 0) {
      boundary = index + 1
    }
  }
  return rules
}

/** 按顶层逗号切分选择器（保留括号 / 方括号内逗号与引号内容） */
function splitSelectors(selector: string): string[] {
  const parts: string[] = []
  let current = ''
  let depth = 0
  let quote = ''
  for (let index = 0; index < selector.length; index += 1) {
    const char = selector[index]
    if (quote) {
      current += char
      if (char === '\\') {
        current += selector[index + 1] ?? ''
        index += 1
      } else if (char === quote) {
        quote = ''
      }
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      current += char
      continue
    }
    if (char === '(' || char === '[') {
      depth += 1
    } else if (char === ')' || char === ']') {
      depth -= 1
    }
    if (char === ',' && depth === 0) {
      if (current.trim()) {
        parts.push(current.trim())
      }
      current = ''
      continue
    }
    current += char
  }
  if (current.trim()) {
    parts.push(current.trim())
  }
  return parts
}

function main(): void {
  if (!existsSync(cssFile)) {
    console.error('[verify:namespace:dist] 缺少 dist/style.css，请先执行 pnpm build')
    process.exitCode = 1
    return
  }

  const css = stripCssComments(readFileSync(cssFile, 'utf-8'))
  const rules = extractTopLevelRules(css)
  const violations = new Set<string>()

  for (const rule of rules) {
    const parts = splitSelectors(rule.selector)
    for (const part of parts) {
      // 只拦「全局选择器以 * 开头」（`*` / `*::before`）；`.foo > *` 这类作用域内子元素通配符不算全局级联
      if (part.startsWith('*')) {
        violations.add(`存在全局 * 选择器: ${part}`)
      }
      if (/^(a|h[1-6])(?=$|[^\w-])/.test(part)) {
        violations.add(`存在顶层裸标签选择器: ${part}`)
      }
    }
    const isBodyRule = parts.some((part) => part.trim() === 'body')
    if (isBodyRule) {
      for (const declaration of rule.body.split(';')) {
        const trimmed = declaration.trim()
        if (!trimmed) {
          continue
        }
        const colonIndex = trimmed.indexOf(':')
        if (colonIndex < 0) {
          continue
        }
        const property = trimmed.slice(0, colonIndex).trim().toLowerCase()
        if (property !== '-webkit-tap-highlight-color') {
          violations.add(`body 规则含非允许属性: ${property}`)
        }
      }
    }
  }

  if (violations.size === 0) {
    console.log('[verify:namespace:dist] 通过：dist/style.css 无全局级联残留')
    return
  }

  console.log(`[verify:namespace:dist] 失败：${violations.size} 项全局级联残留：`)
  for (const violation of violations) {
    console.log(`  - ${violation}`)
  }
  process.exitCode = 1
}

main()
