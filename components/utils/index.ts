/*
 * 组件库内部工具的聚合出口（barrel）
 *
 * 按「纯函数 → 主题 → Hooks → 浮层基础设施 → 渲染辅助」分块聚合；本文件仅供库内组件与测试引用，
 * 不承诺 API 稳定性 —— 对外公开的工具以 `components/index.ts` 的白名单导出为准。
 */

// 纯函数工具：日期/数字格式化、精度计算、节流防抖、DOM 操作
export * from './format'
export * from './math'
export * from './function'
export * from './dom'
export * from './transition'
// Hooks（通用 hooks + 组件业务 hooks）
export * from './hooks'
// v-model 双模字段统一实现（全库唯一的受控判定：传值即受控）
export * from './controlled-model'
// DOM 观察 Hooks
export * from './observers'
// 弹出定位相关 composable
export * from './position'
// 浮层层级（z-index）管理层
export * from './z-index'

// 浮层挂载点契约（同域模型：甲类浮层挂进承载层内容容器）
export * from './floating-mount'
// 浮层字体承接（库不声明字体，Teleport 后需显式承接锚点字体族）
export * from './inherit-font'
// 侧边栏收起态契约（跨组件：LayoutSider 下发、Menu 消费）
export * from './sider-collapsed'
// 告警 / 日志统一出口（`[vue-amazing-ui] {组件名}: {说明}`；error 全环境，warn / debug 仅开发期）
export * from './log'
// 命名空间前缀（类名 `va-` 前缀的唯一来源）
export * from './namespace'
// 渲染辅助
export * from './render'
