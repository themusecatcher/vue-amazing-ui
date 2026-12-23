---
description: 组件库内置工具函数的安装与快速上手
---

# 快速上手

<GlobalElement />

## 介绍

`vue-amazing-ui` 内置 `17` 个可独立使用的工具函数，覆盖日期数字格式化、节流防抖、过渡动画、文件下载、`DOM` 观察与滚动定位等场景。全部按需具名导出、`tree shaking` 友好，功能丰富，简单易用！

### 分类索引

- **格式化与精度**：`dateFormat` · `formatNumber` · `add`
- **定时与交互**：`throttle` · `debounce`
- **动画过渡**：`transition`
- **文件下载**：`downloadFile`
- **`DOM` 与能力**：`useEventListener` · `useMutationObserver` · `useResizeObserver` · `useMediaQuery` · `useFps` · `useSlotsExist` · `useOptionsSupported`
- **滚动与定位**：`useScroll` · `useScrollParent` · `getScrollParent`

> 取色请用组件库的主题派生：`ConfigProvider` 的 `theme.seed` 会生成全部语义变量，`derive(seed, mode)` 可直接在 `JS` / `canvas` / `SVG` 场景取同一份结果，无需自行拼装色板与透明度色。

## 使用

```vue
<script setup lang="ts">
import {
  dateFormat,
  formatNumber,
  throttle,
  debounce,
  transition,
  add,
  downloadFile,
  useEventListener,
  useMutationObserver,
  useScroll,
  useFps,
  useMediaQuery,
  useResizeObserver,
  useSlotsExist,
  useOptionsSupported,
  getScrollParent,
  useScrollParent
} from 'vue-amazing-ui'
</script>
```

## 说明

> 下表为对外公开的 `17` 个工具函数；组件库内部工具未从主入口导出、不承诺稳定性，故不在此列出。

| Name | Description | Type |
| :-- | :-- | :-- |
| dateFormat | 格式化日期时间字符串函数 | (value: number &#124; string &#124; Date = Date.now(), format: string = 'YYYY-MM-DD HH:mm:ss') => string |
| formatNumber | 数字格式化函数 | (value: number &#124; string, precision: number = 2, separator: string = ',', decimal: string = '.', prefix?: string, suffix?: string) => string |
| throttle | 节流函数 | \<T extends (...args: any[]) => any>(fn: T, delay: number = 300) => (...args: Parameters\<T>) => boolean &#124; void |
| debounce | 防抖函数 | \<T extends (...args: any[]) => any>(fn: T, delay: number = 300) => (...args: Parameters\<T>) => void |
| transition | 按缓动曲线将响应式值从起始值逐帧过渡到目标值的工具函数，支持泛型自定义插值、预设名缓动与 `AbortSignal` 中止 | \<T>(source: Ref\<T>, from: MaybeRefOrGetter\<T>, to: MaybeRefOrGetter\<T>, options?: TransitionOptions\<T>) => Promise\<void> |
| add | 消除 `js` 加减精度问题的加法函数 | (num1: number, num2: number) => number |
| downloadFile | 下载文件并自定义文件名，内置同源 `anchor` 与跨域 `iframe` 双下载策略，未传 `fileName` 时，从文件地址中自动提取文件名称 | (url: string, fileName?: string, options?: { target?: '_self' &#124; '_blank'; strategy?: 'auto' &#124; 'anchor' &#124; 'iframe' }) => Promise&lt;void&gt; |
| useEventListener | 在调用时添加事件监听器，随组件卸载或 `effectScope` 停止自动移除；支持 `capture` / `passive` / `once` / `signal` 配置项，`Window` / `Document` / `HTMLElement` 目标按事件名推导事件对象类型，另含自定义事件重载 | \<K extends keyof WindowEventMap>(target: Window, event: K, listener: (this: Window, ev: WindowEventMap[K]) => void, options?: AddEventListenerOptions &#124; boolean) => void |
| useMutationObserver | 使用 `MutationObserver` 观察 `DOM` 元素的变化 | (target: Ref &#124; Ref[] &#124; HTMLElement &#124; HTMLElement[], callback: MutationCallback, options: MutationObserverInit = {}) => { start: \() => void, stop: \() => void } |
| useScroll | 实时监测滚动位置、方向与边界状态 | (target?: MaybeRefOrGetter\<HTMLElement &#124; Window &#124; Document &#124; null>, options?: UseScrollOptions) => { x: Ref\<number>, y: Ref\<number>, maxX: Ref\<number>, maxY: Ref\<number>, isScrolling: Ref\<boolean>, direction: Ref\<'left' &#124; 'right' &#124; 'top' &#124; 'bottom' &#124; null>, atLeft: Ref\<boolean>, atRight: Ref\<boolean>, atTop: Ref\<boolean>, atBottom: Ref\<boolean>, refresh: \() => void, start: \() => void, stop: \() => void } |
| useFps | 实时监测浏览器刷新率 `FPS` 的组合式函数 | () => { fps: Ref\<number> } |
| useMediaQuery | 使用媒体查询来判断当前环境是否符合指定的媒体查询条件 | (mediaQuery: string) => { match: Ref\<boolean> } |
| useResizeObserver | 使用 `ResizeObserver` 观察 `DOM` 元素尺寸变化 | (target: Ref &#124; Ref[] &#124; HTMLElement &#124; HTMLElement[], callback: ResizeObserverCallback, options: ResizeObserverOptions = {}) => { start: \() => void, stop: \() => void } |
| useSlotsExist | 监听给定名称或名称数组的插槽是否存在，支持监听单个插槽或一组插槽的存在 | <T extends string &#124; string[] = 'default'>(slotsName: T) => T extends string ? ComputedRef\<boolean> : Reactive\<Record\<string, boolean>> |
| useOptionsSupported | 检查浏览器是否支持给定的事件监听器选项 | (option: 'capture' &#124; 'once' &#124; 'passive' &#124; 'signal') => { isSupported: Ref\<boolean> } |
| getScrollParent | 向上查找元素最近的可滚动父元素函数 | (el: HTMLElement &#124; null) => HTMLElement &#124; null |
| useScrollParent | 查询并监听最近可滚动父元素，响应视口 `resize` 的组合式函数 | (contentRef: Ref\<HTMLElement &#124; null>, onScroll: () => void, options: ScrollParentOptions = {}) => { scrollTarget: Ref\<HTMLElement &#124; null>, viewportWidth: Ref\<number>, viewportHeight: Ref\<number>, observeScroll: \() => void, cleanup: \() => void } |
