# 媒体查询 useMediaQuery

<GlobalElement />

_根据 `CSS media query` 的不同结果动态地更新：是桌面端还是移动端_

::: details Show Source Code

```ts
/**
 * 组合式函数：响应式媒体查询
 *
 * 客户端调用时即订阅 `change` 事件并随作用域销毁取消订阅；SSR 下 `match` 初始为 `false` 且不订阅；
 * 客户端无 active scope 时开发期告警且不订阅。
 *
 * @param mediaQuery - 媒体查询字符串（如 `'(max-width: 768px)'`），为空或非法时抛错
 * @returns `match` 表示当前是否命中该查询条件
 */
import { ref, onScopeDispose, getCurrentScope } from 'vue'
import type { Ref } from 'vue'
import { log } from './log'
// 内部作用域守卫（未对外导出）：无 active scope 时开发期告警并跳过副作用注册
function ensureActiveScope(name: string): boolean {
  if (getCurrentScope()) {
    return true
  }
  log('warn', name, '需在组件 setup 或 effectScope() 内调用，已跳过副作用注册')
  return false
}
export function useMediaQuery(mediaQuery: string): { match: Ref<boolean> } {
  // 检查传入的mediaQuery参数是否为空或非法
  if (!mediaQuery || typeof mediaQuery !== 'string' || mediaQuery.trim() === '') {
    throw new Error('Invalid mediaQuery parameter. It must be a non-empty string.')
  }
  // SSR（Node）环境无 window，mediaQueryList 为 null，match 取 false；浏览器端初始值与原来一致
  const mediaQueryList = typeof window !== 'undefined' ? window.matchMedia(mediaQuery) : null
  const match = ref(mediaQueryList?.matches ?? false)
  if (!mediaQueryList) {
    return { match }
  }
  if (!ensureActiveScope('useMediaQuery')) {
    return { match }
  }
  // 处理媒体查询状态改变的事件
  const updateChange = (e: MediaQueryListEvent) => {
    match.value = e.matches // 一个布尔值，如果当前 document 与媒体查询列表相匹配，则返回 true，否则返回 false
  }
  mediaQueryList.addEventListener('change', updateChange)
  onScopeDispose(() => {
    mediaQueryList.removeEventListener('change', updateChange)
  })
  return { match }
}
```

:::

<script setup lang="ts">
import { useMediaQuery } from 'vue-amazing-ui'
const { match: isMobile } = useMediaQuery('(max-width: 768px)')
</script>

## 基本使用

_请缩放浏览器查看效果_

<h3>{{ isMobile ? '移动端' : '桌面端' }}</h3>

::: details Show Code

```vue
<script setup lang="ts">
import { useMediaQuery } from 'vue-amazing-ui'
const { match: isMobile } = useMediaQuery('(max-width: 768px)')
</script>
<template>
  <h3>{{ isMobile ? '移动端' : '桌面端' }}</h3>
</template>
```

:::

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| mediaQuery | 媒体查询字符串，用于定义要查询的媒体条件 | string | undefined |

## Return

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| match | 当前视口是否匹配给定的媒体查询条件 | Ref&lt;boolean&gt; |

## 注意事项

- 传入空字符串或非字符串时抛出异常，需保证媒体查询字符串合法
- `SSR`（`Node`）环境下 `match` 初始值恒为 `false`，且不订阅；客户端调用时即订阅 `change` 事件，随作用域销毁（组件卸载 / `effectScope().stop()`）取消订阅
- 客户端无 active scope 时开发期告警并跳过订阅
- `mediaQuery` 参数在调用期求值一次：由 `props` / `ref` 驱动的变化**不会重新订阅**，需要重新挂载组件（或在外层切换 `key`）才会生效

## 参考文档

- [Window.matchMedia()](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/matchMedia)
