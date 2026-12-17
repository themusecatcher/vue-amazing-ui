<script setup lang="ts">
import { computed } from 'vue'
import type { VNode } from 'vue'
import { useWindowWidth } from 'components/utils'
export interface Props {
  span?: number // 栅格占位格数，取 0,1,2...24，为 0 时相当于 display: none，优先级低于 xs, sm, md, lg, xl, xxl
  offset?: number // 栅格左侧的间隔格数，取 0,1,2...24
  flex?: string | number //	flex 布局填充
  order?: number // 栅格顺序，取 0,1,2...
  xs?: number | { span?: number; offset?: number } // <576px 响应式栅格
  sm?: number | { span?: number; offset?: number } // ≥576px 响应式栅格
  md?: number | { span?: number; offset?: number } // ≥768px 响应式栅格
  lg?: number | { span?: number; offset?: number } // ≥992px 响应式栅格
  xl?: number | { span?: number; offset?: number } // ≥1200px 响应式栅格
  xxl?: number | { span?: number; offset?: number } // ≥1600px 响应式栅格
}
export interface ColSlots {
  default?: () => VNode[]
}
const props = withDefaults(defineProps<Props>(), {
  span: undefined,
  offset: 0,
  flex: undefined,
  order: 0,
  xs: undefined,
  sm: undefined,
  md: undefined,
  lg: undefined,
  xl: undefined,
  xxl: undefined
})
defineSlots<ColSlots>()
const viewportWidth = useWindowWidth() // 视口宽度，用于按断点切换响应式栅格
const flexValue = computed(() => {
  if (typeof props.flex === 'number') {
    return `${props.flex} ${props.flex} auto`
  }
  return props.flex
})
const responsiveProperties = computed(() => {
  return [
    {
      width: 1600,
      value: props.xxl
    },
    {
      width: 1200,
      value: props.xl
    },
    {
      width: 992,
      value: props.lg
    },
    {
      width: 768,
      value: props.md
    },
    {
      width: 576,
      value: props.sm
    },
    {
      width: 0,
      value: props.xs
    }
  ]
})
const responsiveValue = computed(() => {
  for (const responsive of responsiveProperties.value) {
    if (responsive.value !== undefined && viewportWidth.value >= responsive.width) {
      if (typeof responsive.value === 'object') {
        return {
          span: responsive.value.span || props.span,
          offset: responsive.value.offset || props.offset
        }
      } else {
        return {
          span: responsive.value,
          offset: props.offset
        }
      }
    }
  }
  return {
    span: props.span,
    offset: props.offset
  }
})
</script>
<template>
  <div
    :class="`va-grid-col va-col-${responsiveValue.span} va-col-offset-${responsiveValue.offset}`"
    style="padding-left: var(--grid-gap-x); padding-right: var(--grid-gap-x)"
    :style="`flex: ${flexValue}; order: ${order};`"
  >
    <slot></slot>
  </div>
</template>
<style lang="less">
.va-grid-col {
  position: relative;
  max-width: 100%;
  min-height: 1px;
  font-size: 14px;
  color: var(--va-text-color-1);
  line-height: 1.5714285714285714;
  transition: all 0.3s;
}
.va-col-0 {
  display: none;
}
.va-col-1 {
  display: block;
  flex: 0 0 4.16666666666666%;
  max-width: 4.16666666666666%;
}
.va-col-offset-1 {
  margin-left: 4.16666666666666%;
}
.va-col-2 {
  display: block;
  flex: 0 0 8.33333333333333%;
  max-width: 8.33333333333333%;
}
.va-col-offset-2 {
  margin-left: 8.33333333333333%;
}
.va-col-3 {
  display: block;
  flex: 0 0 12.5%;
  max-width: 12.5%;
}
.va-col-offset-3 {
  margin-left: 12.5%;
}
.va-col-4 {
  display: block;
  flex: 0 0 16.66666666666666%;
  max-width: 16.66666666666666%;
}
.va-col-offset-4 {
  margin-left: 16.66666666666666%;
}
.va-col-5 {
  display: block;
  flex: 0 0 20.83333333333333%;
  max-width: 20.83333333333333%;
}
.va-col-offset-5 {
  margin-left: 20.83333333333333%;
}
.va-col-6 {
  display: block;
  flex: 0 0 25%;
  max-width: 25%;
}
.va-col-offset-6 {
  margin-left: 25%;
}
.va-col-7 {
  display: block;
  flex: 0 0 29.16666666666666%;
  max-width: 29.16666666666666%;
}
.va-col-offset-7 {
  margin-left: 29.16666666666666%;
}
.va-col-8 {
  display: block;
  flex: 0 0 33.33333333333333%;
  max-width: 33.33333333333333%;
}
.va-col-offset-8 {
  margin-left: 33.33333333333333%;
}
.va-col-9 {
  display: block;
  flex: 0 0 37.5%;
  max-width: 37.5%;
}
.va-col-offset-9 {
  margin-left: 37.5%;
}
.va-col-10 {
  display: block;
  flex: 0 0 41.66666666666666%;
  max-width: 41.66666666666666%;
}
.va-col-offset-10 {
  margin-left: 41.66666666666666%;
}
.va-col-11 {
  display: block;
  flex: 0 0 45.83333333333333%;
  max-width: 45.83333333333333%;
}
.va-col-offset-11 {
  margin-left: 45.83333333333333%;
}
.va-col-12 {
  display: block;
  flex: 0 0 50%;
  max-width: 50%;
}
.va-col-offset-12 {
  margin-left: 50%;
}
.va-col-13 {
  display: block;
  flex: 0 0 54.16666666666666%;
  max-width: 54.16666666666666%;
}
.va-col-offset-13 {
  margin-left: 54.16666666666666%;
}
.va-col-14 {
  display: block;
  flex: 0 0 58.33333333333333%;
  max-width: 58.33333333333333%;
}
.va-col-offset-14 {
  margin-left: 58.33333333333333%;
}
.va-col-15 {
  display: block;
  flex: 0 0 62.5%;
  max-width: 62.5%;
}
.va-col-offset-15 {
  margin-left: 62.5%;
}
.va-col-16 {
  display: block;
  flex: 0 0 66.66666666666666%;
  max-width: 66.66666666666666%;
}
.va-col-offset-16 {
  margin-left: 66.6666666666666%;
}
.va-col-17 {
  display: block;
  flex: 0 0 70.83333333333333%;
  max-width: 70.83333333333333%;
}
.va-col-offset-17 {
  margin-left: 70.83333333333333%;
}
.va-col-18 {
  display: block;
  flex: 0 0 75%;
  max-width: 75%;
}
.va-col-offset-18 {
  margin-left: 75%;
}
.va-col-19 {
  display: block;
  flex: 0 0 79.16666666666666%;
  max-width: 79.16666666666666%;
}
.va-col-offset-19 {
  margin-left: 79.16666666666666%;
}
.va-col-20 {
  display: block;
  flex: 0 0 83.33333333333333%;
  max-width: 83.33333333333333%;
}
.va-col-offset-20 {
  margin-left: 83.33333333333333%;
}
.va-col-21 {
  display: block;
  flex: 0 0 87.5%;
  max-width: 87.5%;
}
.va-col-offset-21 {
  margin-left: 87.5%;
}
.va-col-22 {
  display: block;
  flex: 0 0 91.66666666666666%;
  max-width: 91.66666666666666%;
}
.va-col-offset-22 {
  margin-left: 91.66666666666666%;
}
.va-col-23 {
  display: block;
  flex: 0 0 95.83333333333333%;
  max-width: 95.83333333333333%;
}
.va-col-offset-23 {
  margin-left: 95.83333333333333%;
}
.va-col-24 {
  display: block;
  flex: 0 0 100%;
  max-width: 100%;
}
.va-col-offset-24 {
  margin-left: 100%;
}
</style>
