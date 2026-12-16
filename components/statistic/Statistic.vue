<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import { formatNumber, useSlotsExist } from 'components/utils'

export interface Props {
  title?: string // 数值的标题
  value?: string | number // 数值的内容
  valueStyle?: CSSProperties // 设置数值的样式
  precision?: number //	数值精度
  prefix?: string // 设置数值的前缀
  suffix?: string // 设置数值的后缀
  separator?: string // 设置千分位标识符
  formatter?: (value: string) => string // 自定义数值展示
  tabularNums?: boolean // 是否使用等宽数字，避免数值变化时宽度抖动
}
export interface StatisticSlots {
  title?: () => VNode[]
  prefix?: () => VNode[]
  default?: () => VNode[]
  suffix?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  value: undefined,
  valueStyle: () => ({}),
  precision: 0,
  prefix: undefined,
  suffix: undefined,
  separator: ',',
  formatter: (value: string) => value,
  tabularNums: false
})
defineSlots<StatisticSlots>()
const slotsExist = useSlotsExist(['title', 'prefix', 'suffix'])
const showValue = computed(() => {
  return props.formatter(formatNumber(props.value || '', props.precision, props.separator))
})
const showTitle = computed(() => {
  return slotsExist.title || props.title
})
const showPrefix = computed(() => {
  return slotsExist.prefix || props.prefix
})
const showSuffix = computed(() => {
  return slotsExist.suffix || props.suffix
})
</script>
<template>
  <div class="va-statistic-wrap">
    <div v-if="showTitle" class="va-statistic-title">
      <slot name="title">{{ title }}</slot>
    </div>
    <div class="va-statistic-content" :style="valueStyle">
      <span v-if="showPrefix" class="va-statistic-prefix">
        <slot name="prefix">{{ prefix }}</slot>
      </span>
      <span class="va-statistic-value" :class="{ 'va-statistic-tabular': tabularNums }">
        <slot>{{ showValue }}</slot>
      </span>
      <span v-if="showSuffix" class="va-statistic-suffix">
        <slot name="suffix">{{ suffix }}</slot>
      </span>
    </div>
  </div>
</template>
<style lang="less">
.va-statistic-wrap {
  font-size: 14px;
  color: var(--va-text-color-1);
  line-height: 1.5714285714285714;
  .va-statistic-title {
    margin-bottom: 4px;
    color: var(--va-text-color-3);
    font-size: 14px;
  }
  .va-statistic-content {
    color: var(--va-text-color-1);
    font-size: 24px;
    .va-statistic-prefix {
      display: inline-block;
      margin-right: 4px;
      svg {
        fill: currentColor;
      }
    }
    .va-statistic-value {
      display: inline-block;
      direction: ltr;
    }
    .va-statistic-tabular {
      font-variant-numeric: tabular-nums;
    }
    .va-statistic-suffix {
      display: inline-block;
      margin-left: 4px;
      svg {
        fill: currentColor;
      }
    }
  }
}
</style>
