<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import TimelineItem from './timeline-item'
export interface Props {
  mode?: 'left' | 'alternate' | 'right' // 时间轴与内容的相对位置
  start?: 'left' | 'right' // 交替模式下内容从哪一侧开始出现
  reverse?: boolean // 节点是否倒序排列
  horizontal?: boolean // 是否水平排列
  size?: 'small' | 'middle' | 'large' // 尺寸档位
  iconSize?: number // 轴点区域的边长，同时决定连线起点与内容偏移，单位 px
  lineType?: 'solid' | 'dashed' | 'dotted' // 整轴线型，时间轴项可覆盖
  pending?: boolean | string | VNode // 幽灵节点：为 true 时只表示进行中，字符串或 VNode 作为其内容
  pendingDot?: string | VNode // 幽灵节点的轴点，未指定时使用内置加载环
}
export interface TimelineSlots {
  default?: () => VNode[]
  pending?: () => VNode[]
  pendingDot?: () => VNode[]
}
const props = withDefaults(defineProps<Props>(), {
  mode: 'left',
  start: 'right',
  reverse: false,
  horizontal: false,
  size: 'middle',
  iconSize: undefined,
  lineType: 'solid',
  pending: false,
  pendingDot: undefined
})
defineSlots<TimelineSlots>()
// 根节点显式 role="list"：list-style: none 会让 Safari 丢掉列表语义；
// 幽灵节点用 aria-busy 表达「进行中」，载入环本身 aria-hidden，无文案时读屏仍能感知
const rootClasses = computed(() => {
  return [
    `va-timeline-${props.mode}`,
    `va-timeline-${props.size}`,
    `va-timeline-line-${props.lineType}`,
    {
      'va-timeline-start-left': props.start === 'left',
      'va-timeline-horizontal': props.horizontal,
      'va-timeline-reverse': props.reverse,
      'va-timeline-pending': Boolean(props.pending)
    }
  ]
})
// 只覆写轴点区域基准尺寸：连线起点与内容偏移都由该变量推导，改一处即可整体缩放
const rootStyle = computed<CSSProperties | undefined>(() => {
  return props.iconSize === undefined ? undefined : { '--timeline-head-size': `${props.iconSize}px` }
})
// boolean 形态只表达「进行中」，不携带内容
const pendingContent = computed(() => {
  return typeof props.pending === 'boolean' ? undefined : props.pending
})
</script>
<template>
  <ul class="va-timeline-wrap" :class="rootClasses" :style="rootStyle" role="list">
    <slot></slot>
    <TimelineItem v-if="pending" class="va-timeline-item-pending" aria-busy="true">
      <template #dot>
        <slot name="pendingDot">
          <span v-if="typeof pendingDot === 'string'" class="va-timeline-pending-dot-text">{{ pendingDot }}</span>
          <component :is="pendingDot" v-else-if="pendingDot" />
          <svg v-else class="va-timeline-pending-dot" viewBox="0 0 16 16" aria-hidden="true">
            <circle
              cx="8"
              cy="8"
              r="6.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-dasharray="30 11"
            />
          </svg>
        </slot>
      </template>
      <slot name="pending">
        <template v-if="typeof pendingContent === 'string'">{{ pendingContent }}</template>
        <component :is="pendingContent" v-else-if="pendingContent" />
      </slot>
    </TimelineItem>
  </ul>
</template>
<style lang="less">
.va-timeline-wrap {
  --timeline-head-size: 10px;
  --timeline-head-border-width: 3px;
  --timeline-line-width: 2px;
  --timeline-line-height: 22px;
  --timeline-content-offset: calc(var(--timeline-line-height, 22px) - 14px - 1px);
  --timeline-gap: 20px;
  --timeline-content-gap: 16px;
  --timeline-horizontal-gap: calc(var(--timeline-gap) * 2);
  --timeline-alt-offset: 12px;
  --timeline-title-font-size: 14px;
  --timeline-meta-font-size: 12px;
  --timeline-line-color: var(--va-border-split-color);
  /* 轴点填充 / 自定义轴点的遮挡色不在此声明默认值：一旦写在根上，祖先元素的同名变量就失效， */
  /* 页面底色与容器色不一致时无法把它改成页面底色（节点样式侧取 var(--timeline-head-bg, var(--va-bg-container-color))） */
  --timeline-head-color: var(--va-cp-timeline-primary-color, var(--va-primary-color));
  display: flex;
  flex-direction: column;
  gap: var(--timeline-gap);
  margin: 0;
  padding: 0;
  &:not(.va-timeline-horizontal) {
    padding-top: var(--timeline-content-offset);
  }
  font-size: 14px;
  line-height: 1.5714285714285714;
  color: var(--va-text-color-1);
  list-style: none;
  &.va-timeline-small {
    --timeline-head-size: 8px;
    --timeline-gap: 16px;
  }
  &.va-timeline-large {
    --timeline-head-size: 14px;
    --timeline-gap: 24px;
    --timeline-title-font-size: 16px;
  }
  &.va-timeline-line-solid {
    --timeline-line-type: solid;
  }
  &.va-timeline-line-dashed {
    --timeline-line-type: dashed;
  }
  &.va-timeline-line-dotted {
    --timeline-line-type: dotted;
  }
  &.va-timeline-reverse {
    flex-direction: column-reverse;
  }
  &.va-timeline-horizontal {
    flex-direction: row;
    gap: var(--timeline-horizontal-gap);
    overflow-x: auto;
    &.va-timeline-reverse {
      flex-direction: row-reverse;
    }
  }
  .va-timeline-pending-dot {
    display: block;
    width: calc(var(--timeline-head-size) + 6px);
    height: calc(var(--timeline-head-size) + 6px);
    color: var(--timeline-head-color);
    transform-origin: center;
    animation: va-timeline-pending-rotate 1s linear infinite;
  }
}
/* 嵌套在另一条时间轴里的实例只是外层内容的一部分：收尾留白与末项撑高描述的是「这条轴到此结束」， */
/* 内层继承会在外层内容中间堆出一段无意义的空白，故内层一律按「无收尾」处理 */
.va-timeline-wrap .va-timeline-wrap {
  --timeline-end-gap: 0px;
  --timeline-last-content-min-height: 0px;
}
@keyframes va-timeline-pending-rotate {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .va-timeline-wrap .va-timeline-pending-dot {
    animation: none;
  }
}
</style>
