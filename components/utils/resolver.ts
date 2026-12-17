import { componentsMap, isComponentName, styleSources, stylelessComponents } from './style-deps'
import type { ComponentName } from './style-deps'
import { COMPONENT_PREFIX, toKebabPascalName } from './type'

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

/**
 * unplugin-vue-components 的按需引入 resolver
 *
 * 通过组件名回答两件事：组件从哪引入、需要携带哪些样式 sideEffects。样式依赖的完整知识放在
 * `style-deps.ts`（SSOT：数据与类型同文件），本文件只做查表与路径拼接。
 */

/**
 * 计算按需引入时随组件携带的样式入口
 *
 * 每组件一个样式入口后，本函数只需回答「该组件的样式入口在哪」：入口
 * `es|lib/<dir>/style/index.{js,cjs}` 内部已按「global → 自身 → 依赖 → vendor」顺序引齐全部 CSS
 * （由构建期 build/generate-style-entries.ts 依据 style-deps.ts 生成），故此处不再维护依赖表。
 *
 * @param componentName - 组件名（必为 componentsMap 已收录的键）
 * @param options - resolver 选项，`cjs: true` 时指向 lib 产物
 * @returns 该组件的样式入口路径数组；无样式组件返回空数组
 */
function getSideEffects(componentName: ComponentName, options?: VueAmazingUIResolverOptions): string[] {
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
/** `VueAmazingUIResolver` 的选项 */
export interface VueAmazingUIResolverOptions {
  /** 是否使用 CommonJS 产物（`lib` + `.cjs`）；默认 false，即 ESM（`es` + `.js`） */
  cjs?: boolean
  /**
   * 组件标签前缀（PascalCase，如 `'My'`）；默认 `'Va'`，空串等假值回退默认。
   * 仅作用于自动按需引入的标签匹配与局部导入，不改变全局注册名（仍 `VaXxx`）、导出名与 CSS 前缀。
   */
  prefix?: string
}

/**
 * 创建按需引入 resolver
 *
 * 默认只接受 `Va` 前缀的组件名；可通过 `options.prefix` 改成其它 PascalCase 前缀（仅自动按需引入生效）。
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
 */
export function VueAmazingUIResolver(options?: VueAmazingUIResolverOptions) {
  const prefix = options?.prefix || COMPONENT_PREFIX
  return {
    type: 'component' as const,
    resolve: (componentName: string) => {
      // unplugin 传入 pascalCase 后的名字：<va-button> → 'VaButton'；<my-button> → 'MyButton'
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
