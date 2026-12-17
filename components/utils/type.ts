import type { App, Plugin, Component } from 'vue'

/**
 * 字面量联合 + 任意字符串
 *
 * 用途：既保留 IDE 里预设名（如 `TransitionPresets` 的键）的补全与校验，又让编译器能把
 * `String` 写进 props 的运行时类型。`T` 若是 `keyof typeof xxx` 这类派生类型，编译器无法推断，
 * 该分支会被丢弃 —— 生产编译又没有 `skipCheck` 兜底，发布包中会把字符串判为非法值并误报
 * `Invalid prop: type check failed`；补上 `(string & {})` 后 `String` 分支才会出现在运行时类型里。
 *
 * @example
 * easing?: LiteralUnion<EasingPreset> | CubicBezierPoints | EasingFunction
 */
export type LiteralUnion<T extends string> = T | (string & {})

/** 全局注册名前缀；与 CSS 前缀分开维护（CSS 小写 `va-`，组件大写 `Va`） */
export const COMPONENT_PREFIX = 'Va'

/**
 * 连续大写缩写组件名的 kebab-Pascal 别名
 *
 * Vue 解析 `<va-qr-code>` 时会转成 `VaQrCode`（而不是 `VaQRCode`），
 * 因此需要把别名映射回真实组件名 `QRCode`；普通组件名原样返回。
 */
export function toKebabPascalName(name: string): string {
  const kebab = name
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

/**
 * 为组件挂载 `install` 方法，使其可被 `app.use()` 全局注册
 *
 * 全局注册名 = `Va${raw}`（SFC 编译产物上的 `__name` 即组件文件名，或显式传入 `name`），
 * 不再注册旧名（与 antdv 的 `AButton` 一致）；返回值带 `Plugin` 类型，
 * `export default withInstall(Xxx)` 即可直接作为插件导出。
 *
 * @param comp - 待包装的组件
 * @param name - 可选的显式组件名（缺省取 `comp.__name`）
 * @returns 原组件与 `install` 方法的交叉类型（可安装、可渲染）
 */
export const withInstall = <T extends Component>(comp: T, name?: string) => {
  const c = comp as T & { __name?: string } & Partial<Plugin>
  const raw = name ?? c.__name ?? ''
  c.install = function (app: App) {
    if (!raw) return
    // 只注册 VaXxx：不再注册旧名
    const name = `${COMPONENT_PREFIX}${raw}`
    app.component(name, comp)
    // 连续大写缩写（如 QRCode）：Vue 会把 <va-qr-code> 解析为 VaQrCode，补注册 kebab 解析别名
    const alias = `${COMPONENT_PREFIX}${toKebabPascalName(raw)}`
    if (alias !== name) {
      app.component(alias, comp)
    }
  }
  return comp as T & Plugin
}
