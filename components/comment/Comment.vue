<script setup lang="ts">
import { computed, useSlots } from 'vue'
import type { VNode } from 'vue'
import { useSlotsExist } from 'components/utils'
export interface Props {
  actions?: Array<string | VNode> // 在评论内容下面呈现的操作项列表
  author?: string // 要显示为评论作者的元素
  avatar?: string | VNode | (() => VNode) // 要显示为评论头像的元素，通常为头像图片地址
  content?: string // 评论的主要内容
  datetime?: string // 展示时间描述
}
export interface CommentSlots {
  actions?: () => VNode[]
  author?: () => VNode[]
  avatar?: () => VNode[]
  content?: () => VNode[]
  datetime?: () => VNode[]
  default?: () => VNode[]
}
const props = withDefaults(defineProps<Props>(), {
  actions: undefined,
  author: undefined,
  avatar: undefined,
  content: undefined,
  datetime: undefined
})
defineSlots<CommentSlots>()
const slots = useSlots()
const slotsExist = useSlotsExist(['actions', 'author', 'avatar', 'datetime', 'default'])
const showAvatar = computed(() => {
  return slotsExist.avatar || props.avatar
})
// 头像 prop 支持「图片地址 / VNode / 渲染函数」三种形态，图片地址单独取出用于渲染 <img>
const avatarSrc = computed<string | undefined>(() => {
  return typeof props.avatar === 'string' ? props.avatar : undefined
})
// VNode / 渲染函数形态的头像原样渲染，不在组件内包一层 <Avatar>
const avatarRender = computed<VNode | undefined>(() => {
  const { avatar } = props
  if (!avatar || typeof avatar === 'string') {
    return undefined
  }
  return typeof avatar === 'function' ? avatar() : avatar
})
const showAuthor = computed(() => {
  return slotsExist.author || props.author
})
const showDatetime = computed(() => {
  return slotsExist.datetime || props.datetime
})
const showActions = computed(() => {
  return slotsExist.actions || (props.actions && props.actions.length)
})
// 合并 prop 与 slot 两种来源，统一为「每项一个 <li>」的操作项列表
const actionList = computed<Array<string | VNode>>(() => {
  if (slotsExist.actions) {
    return slots.actions?.() ?? []
  }
  if (Array.isArray(props.actions)) {
    return props.actions
  }
  return props.actions ? [props.actions] : []
})
const showNested = computed(() => {
  return slotsExist.default
})
</script>
<template>
  <div class="va-comment-wrap">
    <div class="va-comment-inner">
      <div v-if="showAvatar" class="va-comment-avatar">
        <slot name="avatar">
          <img v-if="avatarSrc" :src="avatarSrc" alt="va-comment-avatar" />
          <component :is="avatarRender" v-else />
        </slot>
      </div>
      <div class="va-comment-content">
        <div class="va-comment-content-author">
          <span v-if="showAuthor" class="va-comment-content-author-name">
            <slot name="author">{{ author }}</slot>
          </span>
          <span v-if="showDatetime" class="va-comment-content-author-time">
            <slot name="datetime">{{ datetime }}</slot>
          </span>
        </div>
        <div class="va-comment-content-detail">
          <slot name="content">{{ content }}</slot>
        </div>
        <ul v-if="showActions" class="va-comment-actions">
          <li v-for="(action, index) in actionList" :key="`action-${index}`">
            <span v-if="typeof action === 'string'">{{ action }}</span>
            <component :is="action" v-else />
          </li>
        </ul>
      </div>
    </div>
    <div v-if="showNested" class="va-comment-nested">
      <slot></slot>
    </div>
  </div>
</template>
<style lang="less">
.va-comment-wrap {
  position: relative;
  background-color: inherit;
  font-size: 14px;
  color: var(--va-text-color-1);
  .va-comment-inner {
    display: flex;
    padding: 16px 0;
    .va-comment-avatar {
      position: relative;
      flex-shrink: 0;
      margin-right: 12px;
      img {
        width: 32px;
        height: 32px;
        border-radius: 50%;
      }
    }
    .va-comment-content {
      position: relative;
      flex: 1 1 auto;
      min-width: 1px;
      font-size: 14px;
      word-wrap: break-word;
      .va-comment-content-author {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-start;
        margin-bottom: 4px;
        font-size: 14px;
        > a,
        > span {
          padding-right: 8px;
          font-size: 12px;
          line-height: 18px;
        }
        .va-comment-content-author-name {
          color: var(--va-text-color-3);
          font-size: 14px;
          transition: color 0.3s;
          > * {
            color: var(--va-text-color-3);
            &:hover {
              color: var(--va-text-color-3);
            }
          }
        }
        .va-comment-content-author-time {
          color: var(--va-text-color-disabled);
          white-space: nowrap;
          cursor: auto;
        }
      }
      .va-comment-content-detail {
        p {
          margin-bottom: inherit;
          white-space: pre-wrap;
        }
      }
      .va-comment-actions {
        margin-top: 12px;
        margin-bottom: 0;
        padding-left: 0;
        > li {
          display: inline-block;
          color: var(--va-text-color-3);
          > span {
            margin-right: 10px;
            color: var(--va-text-color-3);
            font-size: 12px;
            cursor: pointer;
            transition: color 0.3s;
            user-select: none;
            &:hover {
              color: var(--va-text-color-2);
            }
          }
        }
      }
    }
  }
  .va-comment-nested {
    margin-left: 44px;
  }
}
</style>
