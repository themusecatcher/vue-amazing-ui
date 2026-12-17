<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import type { CSSProperties } from 'vue'
import { themeTeleportKey } from 'components/config-provider/context'
import { injectFromChain, useZIndex, FLOATING_LAYER_Z_INDEX } from 'components/utils'
import type { MountElement } from 'components/utils'
import type { LoadingBarApi } from './useLoadingBar'
export interface Props {
  containerClass?: string // 加载条容器的类名
  containerStyle?: CSSProperties // 加载条容器的样式
  loadingBarSize?: number // 加载条大小，单位 px
  colorLoading?: string // 加载中颜色
  colorFinish?: string // 加载完成颜色
  colorError?: string // 加载错误颜色
  loadingBarStyle?: {
    loading?: string | CSSProperties // 加载中状态下的自定义样式
    finish?: string | CSSProperties // 加载完成状态下的自定义样式
    error?: string | CSSProperties // 错误状态下的自定义样式
  }
  to?: string | MountElement | false // 加载条的挂载位置，可选：元素标签名（例如 body）或者元素本身，false 会待在原地
}
// 主题转发：加载条 Teleport 到 body，作用域变量写在包裹元素上时由 Provider 下发过来
const teleportTheme = injectFromChain(themeTeleportKey) ?? null
const teleportThemeVars = computed<CSSProperties>(() => (teleportTheme?.value?.vars as CSSProperties) ?? {})
const teleportThemeMode = computed(() => teleportTheme?.value?.mode)
const props = withDefaults(defineProps<Props>(), {
  containerClass: undefined,
  containerStyle: () => ({}),
  loadingBarSize: 2,
  colorLoading: undefined,
  colorFinish: undefined,
  colorError: 'var(--va-error-color)',
  loadingBarStyle: undefined,
  to: 'body'
})
// 根节点是 Teleport，属性无法自动透传（Vue 会对 teleport 根告警并丢弃 class / style），
// 故关闭自动继承并显式绑定到加载条容器，使 class / style 可用
defineOptions({ inheritAttrs: false })
const initialDisplay = ref<boolean>(false) // 性能优化，使用 v-if 避免初始时不必要的渲染，展示之后使用 v-show 来控制显示隐藏
const showLoadingBar = ref<boolean>(false) // 加载条是否显示
// 层级：ConfigProvider 传入 baseZIndex 时按「后出现者在上」自增分配，未传则沿用既有硬编码 9999；
// 每次开始加载（出现）时重新领取层级，保证加载条位于当前所有已打开层之上；加载结束即归还，
// 使层级数值随「同时可见的浮层数」增长（未注入管理器时为空操作）
const {
  zIndex: layerZIndex,
  allocate: allocateZIndex,
  release: releaseZIndex
} = useZIndex(FLOATING_LAYER_Z_INDEX.loadingBar, undefined, { allocateOnMount: false })
watch(showLoadingBar, (show) => {
  if (show) {
    allocateZIndex()
  } else {
    releaseZIndex()
  }
})
const loadingBarRef = ref<HTMLElement | null>(null) // 加载条元素引用
const transitionDisabled = ref(false) // 是否禁用过渡，表示使用仅由 JavaScript 执行的动画
const loadingStarted = ref<boolean>(false) // 加载条是否开始
const loadingFinishing = ref<boolean>(false) // 加载条是否完成
const loadingErroring = ref<boolean>(false) // 加载条是否报错
const colorLoadingComputed = computed(() => {
  if (props.colorLoading === undefined) {
    return 'var(--va-cp-loading-bar-primary-color, var(--va-primary-color))'
  } else {
    return props.colorLoading
  }
})
const colorFinishComputed = computed(() => {
  if (props.colorFinish === undefined) {
    return 'var(--va-cp-loading-bar-primary-color, var(--va-primary-color))'
  } else {
    return props.colorFinish
  }
})
// 按状态取自定义样式，作用于内层进度条元素：
// 错误态取 error；完成态取 finish，未提供 finish 时回落到 loading（保持「非错误态取 loading」的既有语义，只多一层覆盖入口）
const loadingBarStyleComputed = computed<string | CSSProperties>(() => {
  const loadingBarStyle = props.loadingBarStyle
  if (!loadingBarStyle) {
    return {}
  }
  if (loadingErroring.value) {
    return loadingBarStyle.error ?? {}
  }
  if (loadingFinishing.value) {
    return loadingBarStyle.finish ?? loadingBarStyle.loading ?? {}
  }
  return loadingBarStyle.loading ?? {}
})
watch(
  showLoadingBar,
  (to) => {
    if (to && !initialDisplay.value) {
      initialDisplay.value = true
    }
  },
  {
    immediate: true
  }
)
async function init(): Promise<void> {
  showLoadingBar.value = false
  loadingFinishing.value = false
  loadingErroring.value = false
  transitionDisabled.value = true
  await nextTick()
  transitionDisabled.value = false
}
/** 加载条开始加载的回调函数 */
async function start(from = 0, to = 80, status: 'starting' | 'error' = 'starting'): Promise<void> {
  loadingStarted.value = true
  await init()
  if (loadingFinishing.value) {
    return
  }
  showLoadingBar.value = true
  await nextTick()
  if (!loadingBarRef.value) {
    return
  }
  loadingBarRef.value.style.transition = 'none' // 禁用过渡
  loadingBarRef.value.style.maxWidth = `${from}%`
  void loadingBarRef.value.offsetWidth // 触发浏览器回流(重排)
  loadingBarRef.value.className = `va-loading-bar va-loading-bar-${status}`
  loadingBarRef.value.style.transition = ''
  loadingBarRef.value.style.maxWidth = `${to}%`
}
/** 加载条结束加载的回调函数 */
async function finish(): Promise<void> {
  if (loadingFinishing.value || loadingErroring.value) {
    return
  }
  if (loadingStarted.value) {
    await nextTick()
  }
  loadingFinishing.value = true
  if (!loadingBarRef.value) {
    return
  }
  loadingBarRef.value.className = 'va-loading-bar va-loading-bar-finishing'
  loadingBarRef.value.style.maxWidth = '100%'
  void loadingBarRef.value.offsetWidth // 触发浏览器回流(重排)
  showLoadingBar.value = false
}
/** 加载条出现错误的回调函数 */
function error(): void {
  if (loadingFinishing.value || loadingErroring.value) {
    return
  }
  if (!showLoadingBar.value) {
    void start(100, 100, 'error').then(() => {
      loadingErroring.value = true
    })
  } else {
    loadingErroring.value = true
    if (!loadingBarRef.value) {
      return
    }
    loadingBarRef.value.className = 'va-loading-bar va-loading-bar-error'
    loadingBarRef.value.style.maxWidth = '100%'
    void loadingBarRef.value.offsetWidth
    showLoadingBar.value = false
  }
}
function onAfterEnter(): void {
  if (loadingErroring.value) {
    showLoadingBar.value = false
  }
}
async function onAfterLeave(): Promise<void> {
  await init()
}
const emits = defineEmits<{
  ready: [api: LoadingBarApi]
}>()
// 向 <LoadingBarProvider> 回传 api，使其无需依赖模板 ref 即可对外提供
emits('ready', { start, finish, error })
</script>
<template>
  <Teleport :disabled="to === false" :to="to === false ? null : to">
    <Transition
      name="va-loading-bar-fade-in"
      appear
      @after-enter="onAfterEnter"
      @after-leave="onAfterLeave"
      :css="!transitionDisabled"
    >
      <div
        v-bind="$attrs"
        v-if="initialDisplay"
        v-show="showLoadingBar"
        class="va-loading-bar-wrap"
        :class="containerClass"
        :style="[
          teleportThemeVars,
          `
            --loading-bar-z-index: ${layerZIndex};
            --loading-bar-size: ${loadingBarSize}px;
            --loading-bar-color-loading: ${colorLoadingComputed};
            --loading-bar-color-finish: ${colorFinishComputed};
            --loading-bar-color-error: ${colorError};
          `,
          containerStyle
        ]"
        :data-va-mode="teleportThemeMode"
      >
        <div ref="loadingBarRef" class="va-loading-bar" :style="loadingBarStyleComputed"></div>
      </div>
    </Transition>
  </Teleport>
</template>
<style lang="less">
.va-loading-bar-fade-in-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.va-loading-bar-fade-in-leave-active {
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}
.va-loading-bar-fade-in-enter-from,
.va-loading-bar-fade-in-leave-to {
  opacity: 0;
}
.va-loading-bar-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--loading-bar-z-index, 9999);
  height: var(--loading-bar-size);
  .va-loading-bar {
    width: 100%;
    /* 初始上限值放在样式表中（而非内联 style）：内联 style 会被 :style 绑定纳入 diff， */
    /* 组件重渲染时把进度值重置回 100%，破坏 JavaScript 驱动的进度动画 */
    max-width: 100%;
    transition:
      max-width 4s linear,
      background 0.2s linear;
    height: var(--loading-bar-size);
    border-radius: var(--loading-bar-size);
  }
  .va-loading-bar-starting {
    background: var(--loading-bar-color-loading);
  }
  .va-loading-bar-finishing {
    background: var(--loading-bar-color-finish);
    transition:
      max-width 0.2s linear,
      background 0.2s linear;
  }
  .va-loading-bar-error {
    background: var(--loading-bar-color-error);
    transition:
      max-width 0.2s linear,
      background 0.2s linear;
  }
}
</style>
