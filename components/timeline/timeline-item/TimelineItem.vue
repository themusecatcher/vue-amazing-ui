<script setup lang="ts">
import { computed } from 'vue'
import type { VNode } from 'vue'
import { useSlotsExist } from 'components/utils'
export interface Props {
  title?: string // 标题，位于内容上方
  content?: string // 内容
  time?: string | number // 时间，位于内容下方
  label?: string // 左侧标签，存在时整条时间轴切换为左右分栏布局
  color?: string // 轴点颜色，支持预设语义色与任意 CSS 颜色
  lineType?: 'solid' | 'dashed' | 'dotted' // 单独覆盖该节点的线型
  position?: 'left' | 'right' // 交替模式下单独指定该节点内容所在侧
}
export interface TimelineItemSlots {
  default?: () => VNode[]
  dot?: () => VNode[]
  footer?: () => VNode[]
  label?: () => VNode[]
  title?: () => VNode[]
}
const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  content: undefined,
  time: undefined,
  label: undefined,
  color: undefined,
  lineType: undefined,
  position: undefined
})
defineSlots<TimelineItemSlots>()
const slotsExist = useSlotsExist(['default', 'dot', 'footer', 'label', 'title'])
// 预设色映射到主题变量（语义别名与色名双轨），非预设值按 CSS 颜色原样使用
const COLOR_TOKENS: Record<string, string> = {
  primary: 'var(--va-cp-timeline-primary-color, var(--va-primary-color))',
  blue: 'var(--va-cp-timeline-primary-color, var(--va-primary-color))',
  success: 'var(--va-success-color)',
  green: 'var(--va-success-color)',
  warning: 'var(--va-warning-color)',
  error: 'var(--va-error-color)',
  red: 'var(--va-error-color)',
  info: 'var(--va-info-color)',
  default: 'var(--va-text-color-disabled)',
  gray: 'var(--va-text-color-disabled)'
}
const showLabel = computed(() => slotsExist.label || Boolean(props.label))
const showTitle = computed(() => slotsExist.title || Boolean(props.title))
const showFooter = computed(() => slotsExist.footer || props.time !== undefined)
const headStyle = computed(() => {
  const { color } = props
  if (color === undefined) {
    return undefined
  }
  // 大小写不敏感匹配预设，避免 'Blue' 之类的写法被当成无效 CSS 颜色
  const token = COLOR_TOKENS[color.toLowerCase()] ?? color
  // 实例色只写组件私有变量，不直接覆盖 border-color / color，样式侧继续走主题令牌
  return { '--timeline-dot-color': token }
})
const itemClasses = computed(() => {
  return [
    {
      'va-timeline-item-has-label': showLabel.value,
      'va-timeline-item-left': props.position === 'left',
      'va-timeline-item-right': props.position === 'right'
    },
    props.lineType === undefined ? [] : [`va-timeline-item-line-${props.lineType}`]
  ]
})
</script>
<template>
  <li class="va-timeline-item-wrap" :class="itemClasses">
    <div v-if="showLabel" class="va-timeline-item-label">
      <slot v-if="slotsExist.label" name="label"></slot>
      <template v-else>{{ label }}</template>
    </div>
    <div class="va-timeline-item-tail"></div>
    <div class="va-timeline-item-head" :class="{ 'va-timeline-item-head-custom': slotsExist.dot }" :style="headStyle">
      <slot v-if="slotsExist.dot" name="dot"></slot>
      <span v-else class="va-timeline-item-head-dot"></span>
    </div>
    <div class="va-timeline-item-content">
      <div v-if="showTitle" class="va-timeline-item-content-title">
        <slot v-if="slotsExist.title" name="title"></slot>
        <template v-else>{{ title }}</template>
      </div>
      <div class="va-timeline-item-content-body">
        <slot v-if="slotsExist.default" name="default"></slot>
        <template v-else>{{ content }}</template>
      </div>
      <div v-if="showFooter" class="va-timeline-item-content-footer">
        <slot v-if="slotsExist.footer" name="footer"></slot>
        <template v-else>{{ time }}</template>
      </div>
    </div>
  </li>
</template>
<style lang="less">
.va-timeline-item-wrap {
  position: relative;
  min-height: var(--timeline-line-height, 22px);
  margin: 0;
  list-style: none;
  &.va-timeline-item-line-solid {
    --timeline-line-type: solid;
  }
  &.va-timeline-item-line-dashed {
    --timeline-line-type: dashed;
  }
  &.va-timeline-item-line-dotted {
    --timeline-line-type: dotted;
  }
}
.va-timeline-item-label {
  display: block;
  margin-bottom: 4px;
  font-size: var(--timeline-meta-font-size, 12px);
  color: var(--va-text-color-3);
}
.va-timeline-item-tail {
  position: absolute;
  top: calc(
    (var(--timeline-line-height, 22px) + var(--timeline-head-size, 10px)) / 2 - var(--timeline-content-offset, 7px)
  );
  left: calc((var(--timeline-head-size, 10px) - var(--timeline-line-width, 2px)) / 2);
  height: calc(100% + var(--timeline-gap, 20px) - var(--timeline-head-size, 10px));
  border-left: var(--timeline-line-width, 2px) var(--timeline-line-type, solid)
    var(--timeline-line-color, var(--va-border-split-color));
}
.va-timeline-item-head {
  position: absolute;
  top: calc(
    (var(--timeline-line-height, 22px) - var(--timeline-head-size, 10px)) / 2 - var(--timeline-content-offset, 7px)
  );
  left: 0;
  color: var(--timeline-dot-color, var(--timeline-head-color, currentColor));
  display: grid;
  grid-template-columns: 100%;
  grid-template-rows: 100%;
  place-items: center;
  width: var(--timeline-head-size, 10px);
  height: var(--timeline-head-size, 10px);
}
.va-timeline-item-head-custom {
  color: var(--timeline-dot-color, inherit);
}
.va-timeline-item-head-dot {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border: var(--timeline-head-border-width, 3px) solid currentColor;
  border-radius: 50%;
  background: var(--timeline-head-bg, var(--va-bg-container-color));
}
.va-timeline-item-content {
  position: relative;
  top: calc(-1 * var(--timeline-content-offset, 7px));
  margin-left: calc(var(--timeline-head-size, 10px) + var(--timeline-content-gap, 16px));
  word-break: break-word;
}
.va-timeline-item-content-title {
  margin-bottom: 6px;
  font-size: var(--timeline-title-font-size, 14px);
  font-weight: 500;
}
.va-timeline-item-content-footer {
  margin-top: 6px;
  font-size: var(--timeline-meta-font-size, 12px);
  color: var(--va-text-color-3);
}
.va-timeline-right > .va-timeline-item-wrap {
  .va-timeline-item-tail {
    right: calc((var(--timeline-head-size, 10px) - var(--timeline-line-width, 2px)) / 2);
    left: auto;
  }
  .va-timeline-item-head {
    right: 0;
    left: auto;
  }
  .va-timeline-item-content {
    margin-right: calc(var(--timeline-head-size, 10px) + var(--timeline-content-gap, 16px));
    margin-left: 0;
    text-align: end;
  }
}
.va-timeline-alternate:not(.va-timeline-horizontal) > .va-timeline-item-wrap {
  .va-timeline-item-tail,
  .va-timeline-item-head {
    right: auto;
    left: 50%;
    transform: translateX(-50%);
  }
  .va-timeline-item-head-custom {
    transform: translate(-50%, -50%);
  }
  .va-timeline-item-content {
    width: calc(50% - var(--timeline-alt-offset, 12px));
    margin-left: calc(50% + var(--timeline-alt-offset, 12px));
    text-align: start;
  }
}
.va-timeline-alternate:not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:nth-child(even)
  > .va-timeline-item-content {
  margin-left: 0;
  text-align: end;
}
.va-timeline-alternate.va-timeline-start-left:not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:nth-child(odd)
  > .va-timeline-item-content {
  margin-left: 0;
  text-align: end;
}
.va-timeline-alternate.va-timeline-start-left:not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:nth-child(even)
  > .va-timeline-item-content {
  margin-left: calc(50% + var(--timeline-alt-offset, 12px));
  text-align: start;
}
/* 分栏判定只认直接子项（> .va-timeline-item-wrap.*）：嵌套时间轴的内层 label 不影响外层布局 */
.va-timeline-alternate.va-timeline-wrap:not(.va-timeline-horizontal):not(
    :has(> .va-timeline-item-wrap.va-timeline-item-has-label)
  )
  > .va-timeline-item-wrap.va-timeline-item-right
  > .va-timeline-item-content {
  margin-left: calc(50% + var(--timeline-alt-offset, 12px));
  text-align: start;
}
.va-timeline-alternate.va-timeline-wrap:not(.va-timeline-horizontal):not(
    :has(> .va-timeline-item-wrap.va-timeline-item-has-label)
  )
  > .va-timeline-item-wrap.va-timeline-item-left
  > .va-timeline-item-content {
  margin-left: 0;
  text-align: end;
}
.va-timeline-wrap:has(> .va-timeline-item-wrap.va-timeline-item-has-label):not(.va-timeline-horizontal)
  > .va-timeline-item-wrap {
  .va-timeline-item-tail,
  .va-timeline-item-head {
    right: auto;
    left: 50%;
    transform: translateX(-50%);
  }
  .va-timeline-item-head-custom {
    transform: translate(-50%, -50%);
  }
  .va-timeline-item-label {
    position: absolute;
    top: calc(-1 * var(--timeline-content-offset, 7px));
    left: 0;
    width: calc(50% - var(--timeline-alt-offset, 12px));
    margin-bottom: 0;
    line-height: var(--timeline-line-height, 22px);
    text-align: end;
  }
  .va-timeline-item-content {
    width: calc(50% - var(--timeline-alt-offset, 12px));
    margin-right: 0;
    margin-left: calc(50% + var(--timeline-alt-offset, 12px));
    text-align: start;
  }
}
.va-timeline-wrap:has(> .va-timeline-item-wrap.va-timeline-item-has-label):not(.va-timeline-horizontal):where(
    .va-timeline-right
  )
  > .va-timeline-item-wrap {
  .va-timeline-item-label {
    right: 0;
    left: auto;
    text-align: start;
  }
  .va-timeline-item-content {
    margin-right: calc(50% + var(--timeline-alt-offset, 12px));
    margin-left: 0;
    text-align: end;
  }
}
.va-timeline-wrap:has(> .va-timeline-item-wrap.va-timeline-item-has-label):not(.va-timeline-horizontal):where(
    .va-timeline-alternate
  )
  > .va-timeline-item-wrap:nth-child(even) {
  .va-timeline-item-label {
    right: 0;
    left: auto;
    text-align: start;
  }
  .va-timeline-item-content {
    margin-right: calc(50% + var(--timeline-alt-offset, 12px));
    margin-left: 0;
    text-align: end;
  }
}
.va-timeline-wrap:has(> .va-timeline-item-wrap.va-timeline-item-has-label):not(
    .va-timeline-horizontal
  ).va-timeline-alternate.va-timeline-start-left
  > .va-timeline-item-wrap:nth-child(odd) {
  .va-timeline-item-label {
    right: 0;
    left: auto;
    text-align: start;
  }
  .va-timeline-item-content {
    margin-right: calc(50% + var(--timeline-alt-offset, 12px));
    margin-left: 0;
    text-align: end;
  }
}
.va-timeline-wrap:has(> .va-timeline-item-wrap.va-timeline-item-has-label):not(
    .va-timeline-horizontal
  ).va-timeline-alternate.va-timeline-start-left
  > .va-timeline-item-wrap:nth-child(even) {
  .va-timeline-item-label {
    right: auto;
    left: 0;
    text-align: end;
  }
  .va-timeline-item-content {
    margin-right: 0;
    margin-left: calc(50% + var(--timeline-alt-offset, 12px));
    text-align: start;
  }
}
/* 遮罩色取 --timeline-head-bg（默认容器色），页面底色与容器色不一致时由页面覆盖该变量 */
.va-timeline-item-head-custom {
  top: calc(var(--timeline-line-height, 22px) / 2 - var(--timeline-content-offset, 7px));
  left: calc(var(--timeline-head-size, 10px) / 2);
  width: auto;
  height: auto;
  padding: 4px 0;
  line-height: 1;
  background: var(--timeline-head-bg, var(--va-bg-container-color));
  border: 0;
  border-radius: 0;
  transform: translate(-50%, -50%);
}
.va-timeline-right > .va-timeline-item-wrap > .va-timeline-item-head-custom {
  right: auto;
  left: calc(100% - var(--timeline-head-size, 10px) / 2);
}
/* 不与 :has() 选择器共用逗号列表：不支持 :has() 的浏览器会整条丢弃，连累左对齐规则 */
.va-timeline-alternate > .va-timeline-item-wrap > .va-timeline-item-head-custom {
  right: auto;
  left: 50%;
}
.va-timeline-wrap:has(> .va-timeline-item-wrap.va-timeline-item-has-label):not(.va-timeline-horizontal)
  > .va-timeline-item-wrap
  > .va-timeline-item-head-custom {
  right: auto;
  left: 50%;
}
.va-timeline-wrap.va-timeline-horizontal > .va-timeline-item-wrap {
  flex: 0 0 auto;
  min-height: 0;
  .va-timeline-item-tail {
    top: calc(var(--timeline-head-size, 10px) / 2 - var(--timeline-line-width, 2px) / 2);
    right: auto;
    left: var(--timeline-head-size, 10px);
    width: calc(100% + var(--timeline-horizontal-gap, 40px) - var(--timeline-head-size, 10px));
    height: 0;
    transform: none;
    border-top: var(--timeline-line-width, 2px) var(--timeline-line-type, solid)
      var(--timeline-line-color, var(--va-border-split-color));
    border-left: 0;
  }
  .va-timeline-item-head {
    top: 0;
    right: auto;
    left: 0;
    transform: none;
  }
  .va-timeline-item-head-custom {
    top: calc(var(--timeline-head-size, 10px) / 2);
    right: auto;
    left: calc(var(--timeline-head-size, 10px) / 2);
    transform: translate(-50%, -50%);
  }
  .va-timeline-item-label {
    position: static;
    width: auto;
    margin-bottom: 4px;
    text-align: start;
  }
  .va-timeline-item-content {
    top: auto;
    width: auto;
    margin-top: calc(var(--timeline-head-size, 10px) + 12px);
    margin-right: 0;
    margin-left: 0;
    text-align: start;
  }
}
/* 收尾留白与项间距是两种语义（节点节奏 / 整轴收尾），独立成变量后嵌套实例才能只关掉收尾而不动节奏 */
.va-timeline-wrap:not(.va-timeline-horizontal):not(.va-timeline-reverse) > .va-timeline-item-wrap:last-child {
  padding-bottom: var(--timeline-end-gap, var(--timeline-gap, 20px));
}
.va-timeline-wrap.va-timeline-reverse:not(.va-timeline-horizontal) > .va-timeline-item-wrap:first-child {
  padding-bottom: var(--timeline-end-gap, var(--timeline-gap, 20px));
}
.va-timeline-wrap:not(.va-timeline-reverse):not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:last-child:not(.va-timeline-item-pending)
  > .va-timeline-item-content,
.va-timeline-wrap.va-timeline-pending:not(.va-timeline-reverse):not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:nth-last-child(2)
  > .va-timeline-item-content,
.va-timeline-wrap.va-timeline-reverse:not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:first-child
  > .va-timeline-item-content,
.va-timeline-wrap.va-timeline-reverse.va-timeline-pending:not(.va-timeline-horizontal)
  > .va-timeline-item-wrap:last-child
  > .va-timeline-item-content {
  min-height: var(--timeline-last-content-min-height, 48px);
}
.va-timeline-wrap > .va-timeline-item-wrap:last-child > .va-timeline-item-tail {
  display: none;
}
.va-timeline-wrap.va-timeline-pending:not(.va-timeline-reverse)
  > .va-timeline-item-wrap:nth-last-child(2)
  > .va-timeline-item-tail {
  display: block;
  --timeline-line-type: dotted;
}
.va-timeline-wrap.va-timeline-reverse > .va-timeline-item-wrap:first-child > .va-timeline-item-tail {
  display: none;
}
.va-timeline-wrap.va-timeline-pending.va-timeline-reverse > .va-timeline-item-wrap:last-child > .va-timeline-item-tail {
  display: block;
  --timeline-line-type: dotted;
}
.va-timeline-wrap.va-timeline-horizontal.va-timeline-reverse
  > .va-timeline-item-wrap:last-child
  > .va-timeline-item-tail {
  display: block;
}
</style>
