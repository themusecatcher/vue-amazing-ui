# 刷新率 useFps

<GlobalElement />

_实时监测浏览器刷新率 `FPS` 的组合式函数_

::: details Show Source Code

```ts
/**
 * 组合式函数：实时统计浏览器 FPS
 *
 * 每累计 10 帧计算一次平均帧率；客户端调用时即启动帧循环（须在组件 setup 或 `effectScope` 内调用），
 * 随作用域销毁取消，避免循环永久自我续期；SSR / 无 `requestAnimationFrame` 环境不启动，`fps` 恒为 0。
 *
 * @returns 当前 FPS（初始 0）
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
export function useFps(): { fps: Ref<number> } {
  const fps = ref<number>(0)
  const frameCount = ref<number>(0)
  let lastTime = 0
  let rafId: number | null = null // 当前帧请求 ID，用于作用域销毁时取消帧回调
  let stopped = false // 已停止标志：作用域销毁后阻止续帧
  const every = 10 // 每 10 帧统计一次，避免逐帧计算带来的抖动
  const calculateFrameRate = (currentTime: number) => {
    if (stopped) return
    frameCount.value++
    if (frameCount.value >= every) {
      // 每 every 帧进行一次 FPS 计算
      const timeDiff = currentTime - lastTime
      fps.value = Math.round(1000 / (timeDiff / every))
      lastTime = currentTime
      frameCount.value = 0
    }
    rafId = requestAnimationFrame(calculateFrameRate)
  }
  // SSR / 无 rAF 环境合法降级：不启动帧循环，fps 恒为 0
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') {
    return { fps }
  }
  if (!ensureActiveScope('useFps')) {
    return { fps }
  }
  lastTime = performance.now()
  rafId = requestAnimationFrame(calculateFrameRate)
  // 作用域销毁时取消帧回调，否则该循环会永久自我续期，并持续持有 fps / frameCount 等状态
  onScopeDispose(() => {
    stopped = true
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  })
  // 返回帧率状态
  return { fps }
}
```

:::

<script setup lang="ts">
import { useFps } from 'vue-amazing-ui'
const { fps } = useFps()
</script>

## 基本使用

<h3>帧率：{{ fps }}</h3>

::: details Show Code

```vue
<script setup lang="ts">
import { useFps } from 'vue-amazing-ui'
const { fps } = useFps()
</script>
<template>
  <h3>帧率：{{ fps }}</h3>
</template>
```

:::

## Params

该组合式函数不接受参数。

## Return

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| fps | 实时监测的浏览器刷新率 | Ref&lt;number&gt; |

## 注意事项

- 客户端调用时即启动帧循环（`requestAnimationFrame`），须在组件 `setup` 或 `effectScope` 内调用，随作用域销毁（组件卸载 / `effectScope().stop()`）取消；客户端无 `active scope` 时开发期告警且不启动
- `SSR` / 无 `requestAnimationFrame` 的环境不启动，`fps` 恒为 `0`
- 每累计 `10` 帧计算一次平均帧率，数值随页面负载与设备刷新率波动

## 参考文档

- [Window.requestAnimationFrame()](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/requestAnimationFrame)
