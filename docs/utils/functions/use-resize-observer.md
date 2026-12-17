# 监听DOM尺寸 useResizeObserver

<GlobalElement />

_使用 `ResizeObserver` 观察 `DOM` 元素尺寸变化的组合式函数_

::: details Show Source Code

```ts
/**
 * 组合式函数：用 ResizeObserver 观察元素尺寸变化
 *
 * 支持 Ref / 元素 / 元素数组作为目标；目标变化时自动重建观察，组件卸载或 `effectScope` 停止时自动断开（避免内存泄漏）。
 * SSR（Node）下自动跳过；无 active scope 时开发期告警并返回空操作。
 *
 * @param target - 观察目标（单个或数组，元素可为 Ref）
 * @param callback - 尺寸变化时的回调
 * @param options - ResizeObserver 选项，默认 `{}`
 * @returns `start` / `stop` 用于手动开始与停止观察
 */
import { ref, toValue, computed, watch, onScopeDispose, onMounted, getCurrentInstance, getCurrentScope } from 'vue'
import type { Ref, ComputedRef } from 'vue'
import { log } from './log'
// 内部作用域守卫（未对外导出）：无 active scope 时开发期告警并跳过副作用注册
function ensureActiveScope(name: string): boolean {
  if (getCurrentScope()) {
    return true
  }
  log('warn', name, '需在组件 setup 或 effectScope() 内调用，已跳过副作用注册')
  return false
}
/**
 * 归一化观察目标为 HTMLElement 数组
 *
 * 兼容 Ref / Ref[] / HTMLElement / HTMLElement[] 四种入参：先解包 Ref，再过滤空值，
 * 保证后续 observe 调用拿到的都是可用元素。
 *
 * @param target - 观察目标
 * @returns 解包并过滤后的元素数组
 */
function resolveTargetElements(target: Ref | Ref[] | HTMLElement | HTMLElement[]): HTMLElement[] {
  const targetValue = toValue(target) as Ref | Ref[] | HTMLElement | HTMLElement[] | null | undefined
  if (!targetValue) return []
  const list = Array.isArray(targetValue) ? targetValue : [targetValue]
  return list
    .map((item) => toValue(item) as HTMLElement | null | undefined)
    .filter((element): element is HTMLElement => Boolean(element))
}
export function useResizeObserver(
  target: Ref | Ref[] | HTMLElement | HTMLElement[],
  callback: ResizeObserverCallback,
  options: object = {}
): { start: () => void; stop: () => void } {
  if (!ensureActiveScope('useResizeObserver')) {
    return { start: () => {}, stop: () => {} }
  }
  // 用 typeof 判断而非裸 window：SSR（Node）下裸引用会直接抛 ReferenceError
  const isSupported = useSupported(() => typeof window !== 'undefined' && 'ResizeObserver' in window)
  let observer: ResizeObserver | undefined
  const stopObservation = ref(false)
  const targets = computed(() => resolveTargetElements(target))
  // 定义清理函数，用于断开 ResizeObserver 的连接
  const cleanup = () => {
    if (observer) {
      observer.disconnect()
      observer = undefined
    }
  }
  // 初始化 ResizeObserver，开始观察目标元素
  const observeElements = () => {
    if (isSupported.value && targets.value.length && !stopObservation.value) {
      observer = new ResizeObserver(callback)
      targets.value.forEach((element: HTMLElement) => observer!.observe(element, options))
    }
  }
  // 监听 targets 的变化，当 targets 变化时，重新建立 ResizeObserver 观察
  watch(
    () => targets.value,
    () => {
      cleanup()
      observeElements()
    },
    {
      immediate: true, // 立即触发回调，以便初始状态也被观察
      flush: 'post'
    }
  )
  const start = () => {
    stopObservation.value = false
    observeElements()
  }
  const stop = () => {
    stopObservation.value = true
    cleanup()
  }
  // 作用域销毁时清理 ResizeObserver
  onScopeDispose(cleanup)
  return {
    start,
    stop
  }
}
/**
 * 组合式函数：探测某项能力是否可用
 *
 * 直接对 `callback` 结果求值并转为布尔值，不再等待挂载；调用方仍需自行判断浏览器对象存在性
 * （SSR / Node 下无 `window` / `document`，callback 应返回 `false` 而非裸访问抛错）。
 *
 * @param callback - 探测函数，返回是否可用
 * @returns 探测结果的计算属性
 */
export function useSupported(callback: () => unknown): ComputedRef<boolean> {
  return computed(() => Boolean(callback()))
}
/**
 * 组合式函数：判断组件是否已挂载
 *
 * 用于需要区分「挂载前 / 挂载后」的场景（如依赖真实 DOM 的测量、异步分支）。
 *
 * @returns 挂载完成标志（初始 false，`onMounted` 后为 true）
 */
export function useMounted(): Ref<boolean> {
  const isMounted = ref(false)
  // 获取当前组件的实例
  const instance = getCurrentInstance()
  if (instance) {
    onMounted(() => {
      isMounted.value = true
    }, instance)
  }
  return isMounted
}
```

:::

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useResizeObserver } from 'vue-amazing-ui'
const el = ref(null)
const state = reactive({
  borderBlockSize: null,
  borderInlineSize: null,
  contentBlockSize: null,
  contentInlineSize: null,
  x: null,
  y: null,
  width: null,
  height: null,
  top: null,
  bottom: null,
  right: null,
  left: null,
  devicePixelContentBlockSize: null,
  devicePixelContentInlineSize: null
})
useResizeObserver(el, (entries: ResizeObserverEntry[], observer: ResizeObserver) => {
  console.log('entries', entries)
  console.log('observer', observer)
  const entry = entries[0]
  state.borderBlockSize = entry.borderBoxSize[0].blockSize
  state.borderInlineSize = entry.borderBoxSize[0].inlineSize
  state.contentBlockSize = entry.contentBoxSize[0].blockSize
  state.contentInlineSize = entry.contentBoxSize[0].inlineSize
  state.x = entry.contentRect.x
  state.y = entry.contentRect.y
  state.width = entry.contentRect.width
  state.height = entry.contentRect.height
  state.top = entry.contentRect.top
  state.bottom = entry.contentRect.bottom
  state.right = entry.contentRect.right
  state.left = entry.contentRect.left
  state.devicePixelContentBlockSize = entry.devicePixelContentBoxSize[0].blockSize
  state.devicePixelContentInlineSize = entry.devicePixelContentBoxSize[0].inlineSize
})
</script>

## 基本使用

_请缩放下面的盒子来观察变化_

<br/>

<div class="size-wrap">
  <textarea ref="el" class="resizer" disabled />
  <div class="size-container">
    <p>borderBlockSize: {{ state.borderBlockSize }}</p>
    <p>borderInlineSize: {{ state.borderInlineSize }}</p>
    <p>contentBlockSize: {{ state.contentBlockSize }}</p>
    <p>contentInlineSize: {{ state.contentInlineSize }}</p>
    <h3>contentRect：</h3>
    <p>x: {{ state.x }}</p>
    <p>y: {{ state.y }}</p>
    <p>width: {{ state.width }}</p>
    <p>height: {{ state.height }}</p>
    <p>top: {{ state.top }}</p>
    <p>bottom: {{ state.bottom }}</p>
    <p>right: {{ state.right }}</p>
    <p>left: {{ state.left }}</p>
    <p>devicePixelContentBlockSize: {{ state.devicePixelContentBlockSize }}</p>
    <p>devicePixelContentInlineSize: {{ state.devicePixelContentInlineSize }}</p>
  </div>
</div>

<style lang="less" scoped>
.size-wrap {
  position: relative;
  .resizer {
    background: #222;
    color: #fff;
    resize: both;
    padding: 16px;
    min-width: 500px;
    min-height: 480px;
    max-width: 688px;
    border: 1px solid #2e2e32;
    border-radius: 4px;
    outline: none;
    white-space: pre;
    overflow-wrap: normal;
    overflow: hidden;
    display: block;
    font-size: 16px;
    box-shadow: #2e2e32 0 0 0 1px;
    margin: 8px 0;
    background: #1b1b1f;
    touch-action: manipulation;
  }
  .size-container {
    top: 12px;
    left: 16px;
    position: absolute;
    color: #fff;
    font-size: 16px;
    h3 {
      margin-top: 0;
    }
  }
}
</style>

```vue
<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useResizeObserver } from 'vue-amazing-ui'
const el = ref(null)
const state = reactive({
  borderBlockSize: null,
  borderInlineSize: null,
  contentBlockSize: null,
  contentInlineSize: null,
  x: null,
  y: null,
  width: null,
  height: null,
  top: null,
  bottom: null,
  right: null,
  left: null,
  devicePixelContentBlockSize: null,
  devicePixelContentInlineSize: null
})
useResizeObserver(el, (entries: ResizeObserverEntry[], observer: ResizeObserver) => {
  console.log('entries', entries)
  console.log('observer', observer)
  const entry = entries[0]
  state.borderBlockSize = entry.borderBoxSize[0].blockSize
  state.borderInlineSize = entry.borderBoxSize[0].inlineSize
  state.contentBlockSize = entry.contentBoxSize[0].blockSize
  state.contentInlineSize = entry.contentBoxSize[0].inlineSize
  state.x = entry.contentRect.x
  state.y = entry.contentRect.y
  state.width = entry.contentRect.width
  state.height = entry.contentRect.height
  state.top = entry.contentRect.top
  state.bottom = entry.contentRect.bottom
  state.right = entry.contentRect.right
  state.left = entry.contentRect.left
  state.devicePixelContentBlockSize = entry.devicePixelContentBoxSize[0].blockSize
  state.devicePixelContentInlineSize = entry.devicePixelContentBoxSize[0].inlineSize
})
</script>
<template>
  <h3>Resize the box to see changes</h3>
  <div class="size-wrap">
    <textarea ref="el" class="resizer" disabled />
    <div class="size-container">
      <p>borderBlockSize: {{ state.borderBlockSize }}</p>
      <p>borderInlineSize: {{ state.borderInlineSize }}</p>
      <p>contentBlockSize: {{ state.contentBlockSize }}</p>
      <p>contentInlineSize: {{ state.contentInlineSize }}</p>
      <h3>contentRect：</h3>
      <p>x: {{ state.x }}</p>
      <p>y: {{ state.y }}</p>
      <p>width: {{ state.width }}</p>
      <p>height: {{ state.height }}</p>
      <p>top: {{ state.top }}</p>
      <p>bottom: {{ state.bottom }}</p>
      <p>right: {{ state.right }}</p>
      <p>left: {{ state.left }}</p>
      <p>devicePixelContentBlockSize: {{ state.devicePixelContentBlockSize }}</p>
      <p>devicePixelContentInlineSize: {{ state.devicePixelContentInlineSize }}</p>
    </div>
  </div>
</template>
<style lang="less" scoped>
.size-wrap {
  position: relative;
  .resizer {
    background: #222;
    color: #fff;
    resize: both;
    padding: 16px;
    min-width: 500px;
    min-height: 480px;
    max-width: 688px;
    border: 1px solid #2e2e32;
    border-radius: 4px;
    outline: none;
    white-space: pre;
    overflow-wrap: normal;
    overflow: hidden;
    display: block;
    font-size: 16px;
    box-shadow: #2e2e32 0 0 0 1px;
    margin: 8px 0;
    background: #1b1b1f;
    touch-action: manipulation;
  }
  .size-container {
    top: 12px;
    left: 16px;
    position: absolute;
    color: #fff;
    font-size: 16px;
    h3 {
      margin-top: 0;
    }
  }
}
</style>
```

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| target | 要观察的目标，可以是 `Ref` 对象、`Ref` 数组、`HTMLElement` 或 `HTMLElement` 数组 | Ref &#124; Ref[] &#124; HTMLElement &#124; HTMLElement[] | undefined |
| callback | 当元素尺寸变化时调用的回调函数 | ResizeObserverCallback | undefined |
| options | `ResizeObserver` 选项，用于定制观察行为，[参考文档](https://developer.mozilla.org/zh-CN/docs/Web/API/ResizeObserver/observe#options) | object | {} |

## Return

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| start | 开始观察目标元素 | () => void |
| stop | 停止观察并断开与目标元素的连接 | () => void |

## 注意事项

- 组件卸载或 `effectScope.stop()` 时自动断开观察，避免内存泄漏；目标变化时自动重建观察
- 无 active scope（既非组件 `setup` 也无 `effectScope`）时开发期告警，并返回空操作的 `start` / `stop`
- `SSR`（`Node`）下自动跳过，不实例化观察器
