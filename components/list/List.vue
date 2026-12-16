<script setup lang="ts">
import { computed } from 'vue'
import type { VNode } from 'vue'
import Spin, { type SpinProps } from 'components/spin'
import Empty, { type EmptyProps } from 'components/empty'
import Pagination, { type PaginationProps } from 'components/pagination'
import { useSlotsExist } from 'components/utils'

export interface Props {
  bordered?: boolean // 是否展示边框
  vertical?: boolean // 是否使用竖直样式
  split?: boolean // 是否展示分割线
  size?: 'small' | 'middle' | 'large' // 列表尺寸
  loading?: boolean // 是否加载中
  hoverable?: boolean // 是否显示悬浮样式
  header?: string // 列表头部
  footer?: string // 列表底部
  spinProps?: SpinProps // Spin 组件属性配置，参考 Spin Props，用于配置列表加载中样式
  emptyProps?: EmptyProps // Empty 组件属性配置，参考 Empty Props，用于配置暂无数据样式
  showPagination?: boolean // 是否显示分页
  pagination?: PaginationProps // Pagination 组件属性配置，参考 Pagination Props，用于配置分页功能
}
export interface ListSlots {
  header?: () => VNode[]
  default?: () => VNode[]
  footer?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  bordered: false,
  vertical: false,
  split: true,
  size: 'middle',
  loading: false,
  hoverable: false,
  header: undefined,
  footer: undefined,
  spinProps: () => ({}),
  emptyProps: () => ({}),
  showPagination: false,
  pagination: () => ({})
})
defineSlots<ListSlots>()
const slotsExist = useSlotsExist(['header', 'default', 'footer'])
const showHeader = computed(() => {
  return slotsExist.header || props.header
})
const showFooter = computed(() => {
  return slotsExist.footer || props.footer
})
</script>
<template>
  <Spin size="small" :spinning="loading" v-bind="spinProps">
    <div
      class="va-list-wrap"
      :class="{
        'va-list-bordered': bordered,
        'va-list-vertical': vertical,
        'va-list-split': split,
        'va-list-small': size === 'small',
        'va-list-large': size === 'large',
        'va-list-hoverable': hoverable
      }"
    >
      <div v-if="showHeader" class="va-list-header">
        <slot name="header">{{ header }}</slot>
      </div>
      <slot v-if="slotsExist.default"></slot>
      <div v-else class="va-list-empty">
        <Empty image="outlined" v-bind="emptyProps" />
      </div>
      <div v-if="showFooter" class="va-list-footer">
        <slot name="footer">{{ footer }}</slot>
      </div>
      <div v-if="showPagination" class="va-list-pagination">
        <Pagination placement="right" v-bind="pagination" />
      </div>
    </div>
  </Spin>
</template>
<style lang="less">
.va-list-wrap {
  margin: 0;
  position: relative;
  color: var(--va-text-color-1);
  font-size: 14px;
  line-height: 1.5714285714285714;
  .va-list-header,
  .va-list-footer {
    background: transparent;
    padding: 12px 0;
    transition: all 0.3s;
  }
  .va-list-empty {
    padding: 16px;
  }
  .va-list-pagination {
    margin-top: 24px;
  }
}
.va-list-bordered {
  border: 1px solid var(--va-border-color);
  border-radius: 8px;
  .va-list-header,
  .va-list-item-wrap,
  .va-list-footer {
    padding-inline: 24px;
  }
  .va-list-pagination {
    margin: 16px 24px;
  }
}
.va-list-vertical {
  .va-list-item-wrap {
    align-items: initial;
    .va-list-item-main {
      display: block;
      .va-list-item-meta {
        margin-bottom: 16px;
        .va-list-item-content {
          .va-list-item-title {
            margin-bottom: 12px;
            color: var(--va-text-color-1);
            font-size: 16px;
            font-weight: 700;
            line-height: 1.5;
          }
        }
      }
      .va-list-item-actions {
        margin-top: 16px;
        margin-left: auto;
        & > * {
          padding: 0 16px;
          &:first-child {
            padding-left: 0;
          }
        }
      }
    }
  }
}
.va-list-split {
  .va-list-header {
    border-bottom: 1px solid var(--va-border-split-color);
  }
  .va-list-item-wrap {
    &:not(:last-child) {
      border-bottom: 1px solid var(--va-border-split-color);
    }
  }
}
.va-list-small {
  .va-list-item-wrap {
    padding: 8px 16px;
  }
}
.va-list-bordered.va-list-small {
  .va-list-header,
  .va-list-item-wrap,
  .va-list-footer {
    padding: 8px 16px;
  }
}
.va-list-large {
  .va-list-item-wrap {
    padding: 16px 24px;
  }
}
.va-list-bordered.va-list-large {
  .va-list-header,
  .va-list-item-wrap,
  .va-list-footer {
    padding: 16px 24px;
  }
}
.va-list-hoverable {
  .va-list-item-wrap {
    &:hover {
      background-color: var(--va-fill-color-1);
    }
  }
}
</style>
