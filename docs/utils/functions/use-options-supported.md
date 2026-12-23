# 是否支持事件监听器选项 useOptionsSupported

<GlobalElement />

_检查浏览器是否支持给定的事件监听器选项_

::: details Show Source Code

```ts
/**
 * 组合式函数：探测浏览器是否支持指定的 addEventListener 选项
 *
 * 原理：在 options 上以 getter 定义目标选项，浏览器读取该项时即置为「支持」
 * （老浏览器把第三个参数当作布尔值，不会读取选项，故保持 false）。
 *
 * SSR（`Node`）环境无 `window`，能力探测无意义，直接返回 `false`。
 *
 * @param option - 待探测的选项名：`'capture'` / `'once'` / `'passive'` / `'signal'`
 * @returns `isSupported` 表示是否支持该选项
 */
import { ref } from 'vue'
import type { Ref } from 'vue'
export function useOptionsSupported(option: 'capture' | 'once' | 'passive' | 'signal'): { isSupported: Ref<boolean> } {
  const isSupported = ref<boolean>(false) // 浏览器是否支持 options 参数
  // SSR（Node）环境无 window：探测无意义，显式返回 false，不靠异常兜底
  if (typeof window === 'undefined') {
    return { isSupported }
  }
  try {
    const options = {
      get [option]() {
        // 浏览器仅在真正读取该选项时才触发 getter（老浏览器只把它当布尔值），故此处置为支持
        isSupported.value = true
        return false
      }
    }
    // 注册与移除必须引用同一个监听函数，否则 removeEventListener 无法匹配，会残留空监听
    const testListener = () => null
    window.addEventListener('test', testListener, options)
    window.removeEventListener('test', testListener, options)
  } catch {
    // 老浏览器不读 getter（保持 false）；环境对 options 更严格时也不应影响调用方
    isSupported.value = false
  }
  return { isSupported }
}
```

:::

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useOptionsSupported } from 'vue-amazing-ui'
const { isSupported: captureSupported } = useOptionsSupported('capture')
const { isSupported: onceSupported } = useOptionsSupported('once')
const { isSupported: passiveSupported } = useOptionsSupported('passive')
const { isSupported: signalSupported } = useOptionsSupported('signal')
function callback() {
  console.log('do something')
}
onMounted(() => {
  document.addEventListener('click', callback, captureSupported.value ? { capture: true } : true) // 事件在捕获阶段执行
})
onUnmounted(() => {
  document.removeEventListener('click', callback, captureSupported.value ? { capture: true } : true)
})
</script>

## 基本使用

<va-descriptions title="addEventListener's options isSupported" bordered :column="{ sm: 2, xs: 2 }">
  <va-descriptions-item label="capture">
    <va-tag :color="captureSupported ? 'success' : 'error'">{{ captureSupported }}</va-tag>
  </va-descriptions-item>
  <va-descriptions-item label="once">
    <va-tag :color="onceSupported ? 'success' : 'error'">{{ onceSupported }}</va-tag>
  </va-descriptions-item>
  <va-descriptions-item label="passive">
    <va-tag :color="passiveSupported ? 'success' : 'error'">{{ passiveSupported }}</va-tag>
  </va-descriptions-item>
  <va-descriptions-item label="signal">
    <va-tag :color="signalSupported ? 'success' : 'error'">{{ signalSupported }}</va-tag>
  </va-descriptions-item>
</va-descriptions>

::: details Show Code

```vue
<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useOptionsSupported } from 'vue-amazing-ui'
const { isSupported: captureSupported } = useOptionsSupported('capture')
const { isSupported: onceSupported } = useOptionsSupported('once')
const { isSupported: passiveSupported } = useOptionsSupported('passive')
const { isSupported: signalSupported } = useOptionsSupported('signal')
function callback() {
  console.log('do something')
}
onMounted(() => {
  document.addEventListener('click', callback, captureSupported.value ? { capture: true } : true) // 事件在捕获阶段执行
})
onUnmounted(() => {
  document.removeEventListener('click', callback, captureSupported.value ? { capture: true } : true)
})
</script>
```

:::

## Params

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| option | 事件监听器选项 | 'capture' &#124; 'once' &#124; 'passive' &#124; 'signal' | undefined |

## Return

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| isSupported | 浏览器是否支持给定的事件监听器选项 | Ref&lt;boolean&gt; |

## 注意事项

- 无 `window` 时（`SSR` / `Node`）直接返回 `false` 且**不会抛错**，浏览器端按真实能力判定；`catch` 只兜底老浏览器不读取 `options` `getter` 的情况
- 判定反映的是**当前运行环境**的能力，同一份代码在服务端与浏览器端可能得到不同结果，涉及 `SSR` 时不要在服务端渲染结果上做最终决策
