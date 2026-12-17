import './style/global.less'
import type { App, Plugin } from 'vue'
import * as components from './components'
export * from './components'
export {
  dateFormat,
  formatNumber,
  throttle,
  debounce,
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
  useScrollParent,
  transition,
  EASING_PRESETS
} from './utils'
export type {
  DownloadOptions,
  DownloadStrategy,
  ScrollParentOptions,
  UseScrollOptions,
  UseScrollReturn,
  CubicBezierPoints,
  EasingFunction,
  EasingPreset,
  EasingDefinition,
  InterpolationFunction,
  TransitionOptions
} from './utils'
export { VueAmazingUIResolver } from './utils/resolver'
export type { VueAmazingUIResolverOptions } from './utils/resolver'
// 主题派生（纯函数，可用于 canvas / SVG / 第三方 JS 取色）
export { derive, DEFAULT_PRIMARY, DEFAULT_SEEDS, MODE_ATTRIBUTE, THEME_VAR_NAMES } from './theme'
export type { ThemeSeed, ThemeMode, ResolvedMode, ThemeVars, ThemeSnapshot } from './theme'

export const install = function (app: App) {
  Object.values(components).forEach((component) => {
    // 组件与 Provider 经 withInstall 包装后均带 install 方法，可直接作为插件安装；
    // useXxx / createDiscreteApi 等函数导出无 install，会被自然过滤
    const plugin = component as Plugin
    if (typeof plugin.install === 'function') {
      app.use(plugin)
    }
  })
  return app // 返回 app 以支持链式调用：app.use(A).use(B)
}

export default {
  install
}
