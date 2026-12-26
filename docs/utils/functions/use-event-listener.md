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
 * @param listener - 事件监听函数（同 `addEventListener` 的 `listener` 回调形态）
 * @param options - `addEventListener` 的第三个参数（`AddEventListenerOptions | boolean`），如 `{ passive: true }` / `{ capture: true }`；注册与注销共用同一份参数，默认 `undefined`
 * @remarks 目标为 `Window` / `Document` / `HTMLElement` 且事件名命中映射表时推导事件对象类型；映射表外的自定义事件可按回调参数类型显式标注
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
export function useEventListener<K extends keyof WindowEventMap>(
  target: Window,
  event: K,
  listener: (this: Window, ev: WindowEventMap[K]) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener<K extends keyof DocumentEventMap>(
  target: Document,
  event: K,
  listener: (this: Document, ev: DocumentEventMap[K]) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  event: K,
  listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener<E extends Event = Event>(
  target: HTMLElement | Window | Document,
  event: string,
  listener: (ev: E) => void,
  options?: AddEventListenerOptions | boolean
): void
export function useEventListener(
  target: HTMLElement | Window | Document,
  event: string,
  listener: Function,
  options?: AddEventListenerOptions | boolean
): void {
  if (!target || !ensureActiveScope('useEventListener')) {
    return
  }
  const eventListener = listener as EventListenerOrEventListenerObject
  target.addEventListener(event, eventListener, options)
  onScopeDispose(() => target.removeEventListener(event, eventListener, options))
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
const onceTriggerCount = ref(0)
if (typeof window !== 'undefined') {
  useEventListener(
    window,
    'va-demo-click',
    () => {
      onceTriggerCount.value += 1
    },
    { once: true }
  )
}
function dispatchOnceEvent() {
  window.dispatchEvent(new Event('va-demo-click'))
}
const captureOrder = ref('')
if (typeof window !== 'undefined') {
  useEventListener(
    window,
    'va-demo-order',
    () => {
      captureOrder.value += '① 捕获阶段'
    },
    { capture: true }
  )
  useEventListener(
    window,
    'va-demo-order',
    () => {
      captureOrder.value += ' → ② 冒泡阶段'
    },
    { capture: false }
  )
}
function dispatchOrderEvent() {
  captureOrder.value = ''
  document.body.dispatchEvent(new CustomEvent('va-demo-order', { bubbles: true }))
}
const signalTriggerCount = ref(0)
const signalAborted = ref(false)
const signalController = typeof window !== 'undefined' ? new AbortController() : null
if (typeof window !== 'undefined' && signalController) {
  useEventListener(
    window,
    'va-demo-signal',
    () => {
      signalTriggerCount.value += 1
    },
    { signal: signalController.signal }
  )
}
function dispatchSignalEvent() {
  window.dispatchEvent(new Event('va-demo-signal'))
}
function abortSignalListener() {
  signalController?.abort()
  signalAborted.value = true
}
</script>

## 基本使用

<h3>滚动方向：{{ scrollDown ? '向下':'向上' }}</h3>

::: details Show Code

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

:::

## 事件选项

### capture 捕获阶段

_`capture: true` 的监听器在捕获阶段执行，早于冒泡阶段；`capture: false` 则在冒泡阶段执行_

<br/>

<va-space align="center">
  <va-button type="primary" @click="dispatchOrderEvent">点击查看触发顺序</va-button>
  <span>{{ captureOrder || '—' }}</span>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useEventListener } from 'vue-amazing-ui'
const captureOrder = ref('')
// SSR（Node）环境无 window，需判断存在性后再注册监听
if (typeof window !== 'undefined') {
  useEventListener(
    window,
    'va-demo-order',
    () => {
      captureOrder.value += '① 捕获阶段'
    },
    { capture: true }
  )
  useEventListener(
    window,
    'va-demo-order',
    () => {
      captureOrder.value += ' → ② 冒泡阶段'
    },
    { capture: false }
  )
}
function dispatchOrderEvent() {
  captureOrder.value = ''
  document.body.dispatchEvent(new CustomEvent('va-demo-order', { bubbles: true }))
}
</script>
<template>
  <va-space align="center">
    <va-button type="primary" @click="dispatchOrderEvent">点击查看触发顺序</va-button>
    <span>{{ captureOrder || '—' }}</span>
  </va-space>
</template>
```

:::

### once 仅触发一次

_`{ once: true }`：连续点击按钮，只有第一次会触发监听（刷新页面可重置演示）_

<br/>

<va-space align="center">
  <va-button type="primary" @click="dispatchOnceEvent">点击触发</va-button>
  <span>已触发 {{ onceTriggerCount }} 次</span>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useEventListener } from 'vue-amazing-ui'
const onceTriggerCount = ref(0)
// SSR（Node）环境无 window，需判断存在性后再注册监听
if (typeof window !== 'undefined') {
  useEventListener(
    window,
    'va-demo-click',
    () => {
      onceTriggerCount.value += 1
    },
    { once: true }
  )
}
function dispatchOnceEvent() {
  window.dispatchEvent(new Event('va-demo-click'))
}
</script>
<template>
  <va-space align="center">
    <va-button type="primary" @click="dispatchOnceEvent">点击触发</va-button>
    <span>已触发 {{ onceTriggerCount }} 次</span>
  </va-space>
</template>
```

:::

### signal 中止监听

_传入 `AbortController.signal`，调用 `abort()` 后自动移除监听；之后再触发事件不再响应_

<br/>

<va-space align="center">
  <va-button type="primary" @click="dispatchSignalEvent">触发事件</va-button>
  <va-button :disabled="signalAborted" @click="abortSignalListener">中止监听</va-button>
  <span>已触发 {{ signalTriggerCount }} 次</span>
  <span v-if="signalAborted">（监听已中止）</span>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useEventListener } from 'vue-amazing-ui'
const signalTriggerCount = ref(0)
const signalAborted = ref(false)
const signalController = typeof window !== 'undefined' ? new AbortController() : null
// SSR（Node）环境无 window，需判断存在性后再注册监听
if (typeof window !== 'undefined' && signalController) {
  useEventListener(
    window,
    'va-demo-signal',
    () => {
      signalTriggerCount.value += 1
    },
    { signal: signalController.signal }
  )
}
function dispatchSignalEvent() {
  window.dispatchEvent(new Event('va-demo-signal'))
}
function abortSignalListener() {
  signalController?.abort()
  signalAborted.value = true
}
</script>
<template>
  <va-space align="center">
    <va-button type="primary" @click="dispatchSignalEvent">触发事件</va-button>
    <va-button :disabled="signalAborted" @click="abortSignalListener">中止监听</va-button>
    <span>已触发 {{ signalTriggerCount }} 次</span>
    <span v-if="signalAborted">（监听已中止）</span>
  </va-space>
</template>
```

:::

### passive 与布尔简写

_`passive: true` 声明监听器不会调用 `preventDefault()`，用于滚动 / 触摸等高频事件的性能优化；`options` 直接传布尔值时等价于 `{ capture: true }`_

::: details Show Code

```ts
import { useEventListener } from 'vue-amazing-ui'
// 以下调用需位于组件 setup 或 effectScope 内
// 滚动监听使用 passive，避免阻塞页面滚动
useEventListener(window, 'scroll', () => {}, { passive: true })
// 旧式 useCapture 布尔简写，等价于 { capture: true }
useEventListener(window, 'click', () => {}, true)
```

:::

## 类型推导

目标为 `Window` / `Document` / `HTMLElement` 且事件名命中映射表时，事件对象类型会根据 `target` 与 `event` 自动推导，无需手动标注：

::: details Show Code

```ts
import { useEventListener } from 'vue-amazing-ui'
// 以下调用需位于组件 setup 或 effectScope 内
// ev 推导为 Event
useEventListener(window, 'scroll', (ev) => {})
// ev 推导为 PointerEvent
useEventListener(document.body, 'click', (ev) => {})
// 自定义事件：按回调声明的参数类型推导
useEventListener(window, 'custom-event', (ev: CustomEvent<{ time: string }>) => {})
```

:::

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| target | 监听目标（`DOM` 元素 / `Window` / `Document`） | HTMLElement &#124; Window &#124; Document | undefined |
| event | 监听事件类型（大小写敏感） | string | undefined |
| listener | 监听事件触发时的监听器，同 `addEventListener` 的 `listener`；`Window` / `Document` / `HTMLElement` 目标按 `event` 自动推导事件对象类型 | (this: Window, ev: WindowEventMap[K]) => void &#124; (this: Document, ev: DocumentEventMap[K]) => void &#124; (this: HTMLElement, ev: HTMLElementEventMap[K]) => void &#124; (ev: E) => void | undefined |
| options | 事件监听的配置项 | [AddEventListenerOptions](#addeventlisteneroptions) &#124; boolean | undefined |

### AddEventListenerOptions

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| capture | 是否在捕获阶段触发监听，`true` 时先于目标 / 冒泡阶段执行 | boolean | false |
| passive | 声明监听器不会调用 `preventDefault()`，用于滚动 / 触摸等高频事件的性能优化 | boolean | false |
| once | 监听器是否在首次触发后自动移除 | boolean | false |
| signal | 中止信号，`AbortController.abort()` 触发后自动移除监听 | AbortSignal | undefined |

> `options` 也可直接传入 `boolean`（旧式 `useCapture` 简写，`true` 等价于 `{ capture: true }`）。

## Return

无返回值（`void`）：调用时注册监听，组件卸载或 `effectScope` 停止时自动移除。

## 注意事项

- **只在调用时绑定一次**：`target` / `event` / `listener` / `options` 均在调用期求值，之后替换（例如把父级传入的新函数透传给 `listener`）**不会重新注册**，监听器仍调用首次传入的那个函数。需要跟随变化时，应重新挂载组件（或重建 `effectScope`），或在回调内部读取 `ref` / `props` 取最新值。
- **`options` 与官方 `addEventListener` 一致**：支持 `capture` / `passive` / `once` / `signal` 或 `useCapture` 布尔简写，注册与注销共用同一份参数，无需自行成对调用 `addEventListener` / `removeEventListener`。
- **`options.once` 与 `options.signal`**：浏览器在首次触发或 `signal` 中止后会自动移除监听，作用域销毁时再调用 `removeEventListener` 不会报错或产生副作用。
- **事件对象类型推导**：`Window` / `Document` / `HTMLElement` 目标会按事件映射表推导 `listener` 的事件参数类型（如 `click` → `PointerEvent`、`keydown` → `KeyboardEvent`）；自定义事件可显式标注事件对象类型，如 `(ev: CustomEvent<Detail>) => void`。
- **组件 `setup` 与 `effectScope` 均可用**：副作用在调用时立即注册，随作用域销毁（组件卸载 / `effectScope().stop()`）自动移除；无 active scope 时开发期告警并跳过注册。
- **SSR（`Node`）环境无 `window` / `document`**：需自行判断存在性后再调用（演示代码中的 `typeof window !== 'undefined'` 即为此目的）。

## 参考文档

- [EventTarget.addEventListener()](https://developer.mozilla.org/zh-CN/docs/Web/API/EventTarget/addEventListener)
