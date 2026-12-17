# 事件监听 useEventListener

<GlobalElement />

_添加和清除 `DOM` 事件监听器的组合式函数_

::: details Show Source Code

```ts
/**
 * 组合式函数：随 effect scope 自动管理事件监听
 *
 * 调用时 `addEventListener`，作用域销毁（组件卸载 / `effectScope().stop()`）时 `removeEventListener`，
 * 避免监听残留导致内存泄漏；无 active scope 时告警并跳过注册。
 * 注意：入参须为监听目标对象本身，不支持 CSS 选择器字符串。
 *
 * @param target - 事件目标（DOM 元素 / Window / Document 等）
 * @param event - 事件名
 * @param callback - 事件回调
 */
import { onScopeDispose, getCurrentScope } from 'vue'
import { log } from './log'
// 内部作用域守卫（未对外导出）：无 active scope 时开发期告警并跳过副作用注册
function ensureActiveScope(name: string): boolean {
  if (getCurrentScope()) {
    return true
  }
  log('warn', name, '需在组件 setup 或 effectScope() 内调用，已跳过副作用注册')
  return false
}
export function useEventListener(target: HTMLElement | Window | Document, event: string, callback: Function): void {
  if (!target || !ensureActiveScope('useEventListener')) {
    return
  }
  const listener = callback as EventListenerOrEventListenerObject
  target.addEventListener(event, listener)
  onScopeDispose(() => target.removeEventListener(event, listener))
}
```

:::

<script setup lang="ts">
import { ref } from 'vue'
import { throttle, useEventListener } from 'vue-amazing-ui'
const scrollDown = ref(false) // 是否向下滚动
let lastScrollPosition = 0 // 保存上一次滚动的位置
function scrollEvent () {
  // 获取当前滚动条的位置
  const currentScrollPosition = window.pageYOffset || document.documentElement.scrollTop
  // 比较当前位置和上一次记录的位置
  scrollDown.value = currentScrollPosition > lastScrollPosition
  // 更新上一次滚动的位置
  lastScrollPosition = currentScrollPosition
}
const throttleScroll = throttle(scrollEvent, 100)
// SSR（Node）环境无 window，需判断存在性后再注册监听
if (typeof window !== 'undefined') {
  useEventListener(window, 'scroll', throttleScroll)
}
</script>

## 基本使用

<h3>滚动方向：{{ scrollDown ? '向下':'向上' }}</h3>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { throttle, useEventListener } from 'vue-amazing-ui'
const scrollDown = ref(false) // 是否向下滚动
let lastScrollPosition = 0 // 保存上一次滚动的位置
function scrollEvent() {
  // 获取当前滚动条的位置
  const currentScrollPosition = window.pageYOffset || document.documentElement.scrollTop
  // 比较当前位置和上一次记录的位置
  scrollDown.value = currentScrollPosition > lastScrollPosition
  // 更新上一次滚动的位置
  lastScrollPosition = currentScrollPosition
}
const throttleScroll = throttle(scrollEvent, 100)
// SSR（Node）环境无 window，需判断存在性后再注册监听
if (typeof window !== 'undefined') {
  useEventListener(window, 'scroll', throttleScroll)
}
</script>
```

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| target | 要添加监听事件的目标元素 | HTMLElement &#124; Window &#124; Document | undefined |
| event | 监听事件类型（大小写敏感） | string | undefined |
| callback | 监听事件触发时的回调函数 | Function | undefined |

## Return

无返回值（`void`）：调用时注册监听，组件卸载或 `effectScope` 停止时移除，不做其他事。

## 注意事项

- **只在调用时绑定一次**：`target` / `event` / `callback` 均在调用期求值，之后替换（例如把父级传入的新函数透传给 `callback`）**不会重新注册**，监听器仍调用首次传入的那个函数。需要跟随变化时，应重新挂载组件（或重建 `effectScope`），或在回调内部读取 `ref` / `props` 取最新值。
- **组件 `setup` 与 `effectScope` 均可用**：副作用在调用时立即注册，随作用域销毁（组件卸载 / `effectScope().stop()`）自动移除；无 active scope 时开发期告警并跳过注册。
- **SSR（`Node`）环境无 `window` / `document`**：需自行判断存在性后再调用（演示代码中的 `typeof window !== 'undefined'` 即为此目的）。
