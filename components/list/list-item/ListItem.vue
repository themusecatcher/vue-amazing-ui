<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import Avatar, { type AvatarProps } from 'components/avatar'
import { useSlotsExist } from 'components/utils'

export interface Props {
  avatar?: string // 列表元素的图标
  avatarProps?: AvatarProps // Avatar 组件属性配置，参考 Avatar Props，用于配置列表图标样式
  title?: string // 列表元素的标题
  description?: string // 列表元素的描述内容
  extra?: string // 额外内容，展示在列表右侧
  avatarStyle?: CSSProperties // 设置图标的样式
  titleStyle?: CSSProperties // 设置标题的样式
  descriptionStyle?: CSSProperties // 设置描述内容的样式
  contentStyle?: CSSProperties // 设置内容的样式
  actionsStyle?: CSSProperties // 设置操作区域的样式
  extraStyle?: CSSProperties // 设置额外内容的样式
}
export interface ListItemSlots {
  avatar?: () => VNode[]
  title?: () => VNode[]
  description?: () => VNode[]
  default?: () => VNode[]
  actions?: () => VNode[]
  extra?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  avatar: undefined,
  avatarProps: () => ({}),
  title: undefined,
  description: undefined,
  extra: undefined,
  avatarStyle: () => ({}),
  titleStyle: () => ({}),
  descriptionStyle: () => ({}),
  contentStyle: () => ({}),
  actionsStyle: () => ({}),
  extraStyle: () => ({})
})
defineSlots<ListItemSlots>()
const slotsExist = useSlotsExist(['avatar', 'title', 'description', 'default', 'actions', 'extra'])
const showAvatar = computed(() => {
  return slotsExist.avatar || props.avatar || JSON.stringify(props.avatarProps) !== '{}'
})
const showContent = computed(() => {
  return slotsExist.title || slotsExist.description || props.title || props.description
})
const showExtra = computed(() => {
  return slotsExist.extra || props.extra
})
</script>
<template>
  <div class="va-list-item-wrap">
    <div class="va-list-item-main">
      <div v-if="showAvatar || showContent" class="va-list-item-meta">
        <div v-if="showAvatar" class="va-list-item-avatar" :style="avatarStyle">
          <slot name="avatar">
            <Avatar v-bind="avatarProps">{{ avatar }}</Avatar>
          </slot>
        </div>
        <div v-if="showContent" class="va-list-item-content">
          <p class="va-list-item-title" :style="titleStyle">
            <slot name="title">{{ title }}</slot>
          </p>
          <div class="va-list-item-description" :style="descriptionStyle">
            <slot name="description">{{ description }}</slot>
          </div>
        </div>
      </div>
      <div v-if="slotsExist.default" :style="contentStyle">
        <slot></slot>
      </div>
      <div v-if="slotsExist.actions" class="va-list-item-actions" :style="actionsStyle">
        <slot name="actions"></slot>
      </div>
    </div>
    <div v-if="showExtra" class="va-list-item-extra" :style="extraStyle">
      <slot name="extra">{{ extra }}</slot>
    </div>
  </div>
</template>
<style lang="less">
.va-list-item-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  color: var(--va-text-color-1);
  max-width: 100%;
  transition: all 0.3s;
  .va-list-item-main {
    display: flex;
    align-items: center;
    flex: 1;
    .va-list-item-meta {
      display: flex;
      flex: 1;
      align-items: flex-start;
      max-width: 100%;
      .va-list-item-avatar {
        margin-right: 16px;
      }
      .va-list-item-content {
        flex: 1 0;
        width: 0;
        color: var(--va-text-color-1);
        .va-list-item-title {
          margin-bottom: 4px;
          color: var(--va-text-color-1);
          font-size: 14px;
          font-weight: 700;
          line-height: 1.5714285714285714;
          a {
            font-weight: 700;
            color: var(--va-text-color-1);
            transition: all 0.3s;
            &:hover {
              color: var(--va-link-color-hover);
            }
          }
        }
        .va-list-item-description {
          color: var(--va-text-color-3);
          font-size: 14px;
          line-height: 1.5714285714285714;
        }
      }
    }
    .va-list-item-actions {
      flex: 0 0 auto;
      margin-left: 48px;
      font-size: 0;
      svg {
        fill: currentColor;
      }
      & > * {
        /* 选择所有直接子元素，不包括深层的后代 */
        position: relative;
        display: inline-flex;
        align-items: center;
        padding: 0 8px;
        color: var(--va-text-color-3);
        font-size: 14px;
        line-height: 1.5714285714285714;
        text-align: center;
        &:first-child {
          padding-left: 0;
        }
        &:not(:last-child) {
          &::after {
            position: absolute;
            top: 50%;
            right: 0;
            width: 1px;
            height: 14px;
            transform: translateY(-50%);
            background-color: var(--va-border-split-color);
            content: '';
          }
        }
      }
      & > a {
        /* 选择所有直接子元素且是 a 标签 */
        color: var(--va-link-color);
        transition: color 0.3s;
        &:hover {
          color: var(--va-link-color-hover);
        }
      }
    }
  }
  .va-list-item-extra {
    margin-left: 24px;
  }
}
</style>
