<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import Skeleton, { type SkeletonProps } from 'components/skeleton'
import { useSlotsExist } from 'components/utils'

export interface Props {
  width?: number | string // 卡片宽度，单位 px
  bordered?: boolean // 是否有边框
  size?: 'small' | 'middle' | 'large' // 卡片的尺寸
  hoverable?: boolean // 鼠标移过时可浮起
  loading?: boolean // 当卡片内容还在加载中时，可以用 loading 展示一个占位
  skeletonProps?: SkeletonProps // 加载中时，骨架屏的属性配置，参考 Skeleton Props
  title?: string // 卡片标题
  extra?: string // 卡片右上角的操作区域
  headStyle?: CSSProperties // 自定义标题区域样式
  bodyStyle?: CSSProperties // 自定义内容区域样式
}
export interface CardSlots {
  title?: () => VNode[]
  extra?: () => VNode[]
  default?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  width: 'auto',
  bordered: true,
  size: 'middle',
  hoverable: false,
  loading: false,
  skeletonProps: () => ({}),
  title: undefined,
  extra: undefined,
  headStyle: () => ({}),
  bodyStyle: () => ({})
})
defineSlots<CardSlots>()
const slotsExist = useSlotsExist(['title', 'extra'])
const cardWidth = computed(() => {
  if (typeof props.width === 'number') {
    return `${props.width}px`
  }
  return props.width
})
const showHeader = computed(() => {
  return slotsExist.title || slotsExist.extra || props.title || props.extra
})
const showTitle = computed(() => {
  return slotsExist.title || props.title
})
const showExtra = computed(() => {
  return slotsExist.extra || props.extra
})
</script>
<template>
  <div
    class="va-card-wrap"
    :class="{
      'va-card-bordered': bordered,
      'va-card-small': size === 'small',
      'va-card-middle': size === 'middle',
      'va-card-large': size === 'large',
      'va-card-hoverable': hoverable
    }"
    :style="`width: ${cardWidth};`"
  >
    <div class="va-card-head" :style="headStyle" v-if="showHeader">
      <div class="va-card-head-wrapper">
        <div v-if="showTitle" class="va-card-head-title">
          <slot name="title">{{ title }}</slot>
        </div>
        <div v-if="showExtra" class="va-card-head-extra">
          <slot name="extra">{{ extra }}</slot>
        </div>
      </div>
    </div>
    <div class="va-card-body" :style="bodyStyle">
      <Skeleton :title="false" :loading="loading" v-bind="skeletonProps">
        <slot></slot>
      </Skeleton>
    </div>
  </div>
</template>
<style lang="less">
.va-card-wrap {
  font-size: 14px;
  color: var(--va-text-color-1);
  line-height: 1.5714285714285714;
  position: relative;
  background: var(--va-card-bg-color, var(--va-bg-container-color));
  border-radius: 8px;
  text-align: left;
  transition: width 0.2s;
  .va-card-head {
    display: flex;
    justify-content: center;
    flex-direction: column;
    margin-bottom: -1px;
    color: var(--va-text-color-1);
    font-weight: 600;
    background: transparent;
    border-bottom: 1px solid var(--va-card-border-color, var(--va-border-split-color));
    border-radius: 8px 8px 0 0;
    transition: all 0.2s;
    .va-card-head-wrapper {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      .va-card-head-title {
        display: inline-block;
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      .va-card-head-extra {
        margin-left: auto;
        font-weight: normal;
        font-size: 14px;
        transition: font-size 0.2s;
      }
    }
  }
  .va-card-body {
    border-radius: 0 0 8px 8px;
    transition: padding 0.2s;
  }
}
.va-card-bordered {
  border: 1px solid var(--va-card-border-color, var(--va-border-split-color));
}
.va-card-small {
  .va-card-head {
    min-height: 38px;
    padding: 0 12px;
    font-size: 14px;
  }
  .va-card-body {
    padding: 12px;
  }
}
.va-card-middle {
  .va-card-head {
    min-height: 56px;
    padding: 0 24px;
    font-size: 16px;
  }
  .va-card-body {
    padding: 24px;
  }
}
.va-card-large {
  font-size: 16px;
  .va-card-head {
    min-height: 74px;
    padding: 0 36px;
    font-size: 18px;
    .va-card-head-wrapper .va-card-head-extra {
      font-size: 16px;
    }
  }
  .va-card-body {
    padding: 36px;
  }
}
.va-card-hoverable {
  cursor: pointer;
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
  &:hover {
    box-shadow:
      0 1px 2px -2px rgba(0, 0, 0, 0.16),
      0 3px 6px 0 rgba(0, 0, 0, 0.12),
      0 5px 12px 4px rgba(0, 0, 0, 0.09);
  }
}
</style>
