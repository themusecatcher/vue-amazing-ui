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
