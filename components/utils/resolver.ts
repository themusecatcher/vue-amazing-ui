import { componentsMap, isComponentName, styleSources, stylelessComponents } from './style-deps'
import type { ComponentName } from './style-deps'
import { toKebabPascalName } from './type'

/** 默认前缀配置（小写单词形式），派生后为 `Va` */
const DEFAULT_RESOLVER_PREFIX = 'va'
/** 前缀合法格式：以小写字母开头、可含数字的小写单词，或以连字符连接的多个此类单词（如 `'va'`、`'my-va'`、`'acme-ui'`、`'va2'`） */
const RESOLVER_PREFIX_RE = /^[a-z][a-z0-9]*(?:-[a-z][a-z0-9]*)*$/
/** 前缀格式错误时的统一说明（运行时错误与编译期类型错误共用） */
const PREFIX_FORMAT_HINT = 'prefix must be lowercase words joined by "-" (e.g. "va" or "my-va").'

/**
 * 连续大写缩写组件名的 kebab-Pascal 别名表
 *
 * Vue 解析 `<va-qr-code>` 时会转成 `VaQrCode`（而不是 `VaQRCode`），
 * 因此需要把别名映射回真实组件名 `QRCode`。
 */
const componentNameAliases: Record<string, ComponentName> = {}
;(Object.keys(componentsMap) as ComponentName[]).forEach((name) => {
  const alias = toKebabPascalName(name)
  if (alias !== name) {
    componentNameAliases[alias] = name
  }
})

/** 按导出名或 kebab-Pascal 别名解析组件名 */
function resolveComponentName(name: string): ComponentName | undefined {
  if (isComponentName(name)) {
    return name
  }
  return componentNameAliases[name]
}

type LowercaseLetter =
  | 'a'
  | 'b'
  | 'c'
  | 'd'
  | 'e'
  | 'f'
  | 'g'
  | 'h'
  | 'i'
  | 'j'
  | 'k'
  | 'l'
  | 'm'
  | 'n'
  | 'o'
  | 'p'
  | 'q'
  | 'r'
  | 's'
  | 't'
  | 'u'
  | 'v'
  | 'w'
  | 'x'
  | 'y'
  | 'z'
type LowercaseWordChar = LowercaseLetter | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

/** 判断字符串是否是以小写字母开头的单词（后续可含小写字母/数字） */
type IsLowercaseWord<S extends string> = S extends `${LowercaseLetter}${infer Rest}` ? IsLowercaseWordTail<Rest> : false
type IsLowercaseWordTail<S extends string> = S extends ''
  ? true
  : S extends `${LowercaseWordChar}${infer Rest}`
    ? IsLowercaseWordTail<Rest>
    : false
/** 判断字符串是否为合法前缀：一个或多个由 `-` 连接的小写单词 */
type IsValidPrefix<S extends string> = S extends `${infer Head}-${infer Tail}`
  ? IsLowercaseWord<Head> extends true
    ? IsValidPrefix<Tail>
    : false
  : IsLowercaseWord<S>

/** 编译期约束：`string` 变量放行（由运行时校验兜底）；字符串字面量非法时给出带说明的类型错误 */
type ResolverPrefixGuard<T extends string> = string extends T
  ? unknown
  : IsValidPrefix<T> extends true
    ? unknown
    : {
        readonly __error__: `[vue-amazing-ui] Invalid resolver prefix "${T}": ${typeof PREFIX_FORMAT_HINT}`
      }

/** 将合法的小写连字符前缀按词首大写派生为内部 PascalCase 前缀（`'va'` → `Va`、`'my-va'` → `MyVa`） */
function deriveComponentPrefix(prefix: string): string {
  return prefix
    .split('-')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join('')
}

/** 校验并归一化 resolver 前缀入参；`undefined` 使用默认 `'va'`，其它非法值抛出 `TypeError` */
function resolveComponentPrefix(input: unknown): string {
  if (input === undefined) {
    return deriveComponentPrefix(DEFAULT_RESOLVER_PREFIX)
  }
  if (typeof input !== 'string' || !RESOLVER_PREFIX_RE.test(input)) {
    const raw = typeof input === 'string' ? JSON.stringify(input) : String(input)
    throw new TypeError(`[vue-amazing-ui] Invalid resolver prefix ${raw}: ${PREFIX_FORMAT_HINT}`)
  }
  return deriveComponentPrefix(input)
}

/** `VueAmazingUIResolver` 的选项 */
export interface VueAmazingUIResolverOptions<T extends string = string> {
  /** 是否使用 CommonJS 产物（`lib` + `.cjs`）；默认 false，即 ESM（`es` + `.js`） */
  cjs?: boolean
  /**
   * 组件标签前缀（仅作用于自动按需引入）。
   *
   * 只接受小写单词（字母开头，可含数字）或连字符连接的小写多词，如 `'va'`、`'my'`、`'my-va'`、`'acme-ui'`、`'va2'`；省略或 `undefined` 时默认 `'va'`。
   * 组件库会按词首大写派生内部 PascalCase 前缀（`'my-va'` → `MyVa`），模板按 Vue 规范写
   * `<MyVaButton>` / `<my-va-button>`；大写、下划线、空格、空串等非法格式会在创建 resolver 时抛错，
   * TypeScript 下直接传入非法字符串字面量还会在编译期报错。
   * 仅作用于自动按需引入，不改变全局注册名（仍 `VaXxx`）、导出名与 `CSS` 前缀（仍 `va-`）。
   *
   * @example
   * VueAmazingUIResolver({ prefix: 'va' })
   * VueAmazingUIResolver({ prefix: 'my-va' })
   */
  prefix?: T & ResolverPrefixGuard<T>
}

/**
 * 计算按需引入时随组件携带的样式入口
 *
 * 每组件一个样式入口后，本函数只需回答「该组件的样式入口在哪」：入口
 * `es|lib/<dir>/style/index.{js,cjs}` 内部已按「global → 自身 → 依赖 → vendor」顺序引齐全部 CSS
 * （由构建期 build/generate-style-entries.ts 依据 style-deps.ts 生成），故此处不再维护依赖表。
 *
 * @param componentName - 组件名（必为 componentsMap 已收录的键）
 * @param options - 仅需 `cjs` 选项，`cjs: true` 时指向 lib 产物
 * @returns 该组件的样式入口路径数组；无样式组件返回空数组
 */
function getSideEffects(componentName: ComponentName, options?: { cjs?: boolean }): string[] {
  if (stylelessComponents.includes(componentName)) {
    // 无样式文件的组件
    return []
  }
  // 组件自身无样式时，入口落在其样式来源组件的目录（如 MessageProvider -> Message）
  const source = styleSources[componentName] ?? componentName
  const type = options?.cjs ? 'lib' : 'es'
  const ext = options?.cjs ? 'cjs' : 'js'
  // 显式给出文件名（而非裸目录 `…/style`）：resolver 属自动注入，不依赖消费方工具链的目录索引解析
  return [`vue-amazing-ui/${type}/${componentsMap[source]}/style/index.${ext}`]
}

/**
 * 创建按需引入 resolver
 *
 * 默认 `prefix: 'va'`（派生 `Va` 前缀），仅接受 `Va` 前缀的组件名；可通过 `options.prefix` 改成其它小写单词/连字符前缀（仅自动按需引入生效），
 * 注意配置只接受小写格式（如 `'my-va'`），大写 `'My'`、`'MyVa'` 等写法会被视为非法值并在创建 resolver 时
 * 抛出 `TypeError`；模板仍按 Vue 规范写 `<MyVaButton>` / `<my-va-button>`。
 * 命中库内组件时返回短导出名（`Button` 等）与样式入口；未命中返回 undefined，交由其它 resolver 处理
 * （默认前缀下 `<Button>` 属于未命中，Vue 会报 `Failed to resolve component: Button`）。
 *
 * @param options - resolver 选项
 * @returns unplugin-vue-components 的组件 resolver
 *
 * @example vite.config.ts
 * import { defineConfig } from 'vite'
 * import Components from 'unplugin-vue-components/vite'
 * import { VueAmazingUIResolver } from 'vue-amazing-ui'
 *
 * export default defineConfig({
 *   plugins: [Components({ resolvers: [VueAmazingUIResolver()] })]
 * })
 *
 * @example 自定义前缀
 * VueAmazingUIResolver({ prefix: 'my-va' }) // 模板写 <MyVaButton> / <my-va-button>
 */
export function VueAmazingUIResolver<T extends string = 'va'>(options?: VueAmazingUIResolverOptions<T>) {
  const prefix = resolveComponentPrefix(options?.prefix)
  return {
    type: 'component' as const,
    resolve: (componentName: string) => {
      // unplugin 传入 pascalCase 后的名字：<va-button> → 'VaButton'；<my-va-button> → 'MyVaButton'
      if (!componentName.startsWith(prefix)) return

      const base = componentName.slice(prefix.length)
      const resolved = resolveComponentName(base)
      if (!resolved) return

      return {
        // 必须返回短导出名：全局导出仍是 Button / Tag 等短名，而非 VaButton
        name: resolved,
        from: 'vue-amazing-ui', // 组件库名称
        sideEffects: getSideEffects(resolved, options) // 样式入口（用基础名查表，componentsMap 键不带前缀）
      }
    }
  }
}
