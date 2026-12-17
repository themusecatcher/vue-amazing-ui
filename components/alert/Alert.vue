<script setup lang="ts">
import { ref, computed } from 'vue'
import type { VNode } from 'vue'
import { useSlotsExist } from 'components/utils'

export interface Props {
  message?: string // 警告提示内容
  description?: string // 警告提示的辅助性文字介绍
  type?: 'default' | 'success' | 'info' | 'warning' | 'error' // 警告提示的类型
  bordered?: boolean // 是否显示边框
  closable?: boolean // 是否显示关闭按钮
  closeText?: string // 自定义关闭按钮
  icon?: string // 自定义图标，showIcon 为 true 时有效
  showIcon?: boolean // 是否显示辅助图标
}
export interface AlertSlots {
  icon?: () => VNode[]
  default?: () => VNode[]
  description?: () => VNode[]
  actions?: () => VNode[]
  closeText?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  message: undefined,
  description: undefined,
  type: 'default',
  bordered: true,
  closable: false,
  closeText: undefined,
  icon: undefined,
  showIcon: false
})
defineSlots<AlertSlots>()
const alertRef = ref<HTMLElement | null>(null) // alert 模板引用
const closing = ref(false) // 是否正在播放离场动画（v-show 控制显隐）
const closed = ref(false) // 离场动画结束后才真正卸载元素（v-if 控制存在）
const emit = defineEmits(['close', 'afterClose'])
const slotsExist = useSlotsExist(['icon', 'description', 'actions'])
const showSlotsIcon = computed(() => {
  return slotsExist.icon || props.icon || ['success', 'info', 'warning', 'error'].includes(props.type)
})
const showDesc = computed(() => {
  return slotsExist.description || props.description
})
function onClose(e: Event) {
  const dom = alertRef.value
  if (dom) {
    dom.style.height = `${dom.offsetHeight}px`
    // 重复设置一次后高度才能被正确冻结
    dom.style.height = `${dom.offsetHeight}px`
  }
  closing.value = true
  emit('close', e)
}
/** 离场动画开始前，用当前实际高度冻结 max-height 作为收缩起点，避免内容高度变化导致过渡异常 */
function onBeforeLeave(el: Element) {
  const dom = el as HTMLElement
  dom.style.maxHeight = `${dom.offsetHeight}px`
}
/**
 * 离场动画启动后把 max-height 收敛到 0：
 * 既是收缩目标值，也会作为内联终值保留在元素上，保证元素卸载前不会回弹到原始高度
 */
function onLeave(el: Element) {
  const dom = el as HTMLElement
  dom.style.maxHeight = '0px'
}
/** 离场动画结束后才真正卸载元素 */
function onAfterLeave() {
  closing.value = false
  closed.value = true
  emit('afterClose')
}
</script>
<template>
  <Transition
    v-if="!closed"
    name="va-alert-motion"
    leave-from-class="va-alert-motion-leave"
    leave-active-class="va-alert-motion-leave va-alert-motion-leave-active"
    leave-to-class="va-alert-motion-leave va-alert-motion-leave-active"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
  >
    <div
      v-show="!closing"
      ref="alertRef"
      class="va-alert-wrap"
      :class="[
        `va-alert-${type}`,
        {
          'va-alert-borderless': !bordered,
          'va-alert-width-description': showDesc
        }
      ]"
    >
      <template v-if="showIcon && showSlotsIcon">
        <span v-if="!showDesc" class="va-alert-icon">
          <slot name="icon">
            <img v-if="icon" :src="icon" class="va-alert-icon-img" />
            <svg
              v-else-if="type === 'info'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="info-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm32 664c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V456c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272zm-32-344a48.01 48.01 0 010-96 48.01 48.01 0 010 96z"
              ></path>
            </svg>
            <svg
              v-else-if="type === 'success'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="check-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm193.5 301.7l-210.6 292a31.8 31.8 0 01-51.7 0L318.5 484.9c-3.8-5.3 0-12.7 6.5-12.7h46.9c10.2 0 19.9 4.9 25.9 13.3l71.2 98.8 157.2-218c6-8.3 15.6-13.3 25.9-13.3H699c6.5 0 10.3 7.4 6.5 12.7z"
              ></path>
            </svg>
            <svg
              v-else-if="type === 'warning'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="exclamation-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm-32 232c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V296zm32 440a48.01 48.01 0 010-96 48.01 48.01 0 010 96z"
              ></path>
            </svg>
            <svg
              v-else-if="type === 'error'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="close-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm165.4 618.2l-66-.3L512 563.4l-99.3 118.4-66.1.3c-4.4 0-8-3.5-8-8 0-1.9.7-3.7 1.9-5.2l130.1-155L340.5 359a8.32 8.32 0 01-1.9-5.2c0-4.4 3.6-8 8-8l66.1.3L512 464.6l99.3-118.4 66-.3c4.4 0 8 3.5 8 8 0 1.9-.7 3.7-1.9 5.2L553.5 514l130 155c1.2 1.5 1.9 3.3 1.9 5.2 0 4.4-3.6 8-8 8z"
              ></path>
            </svg>
          </slot>
        </span>
        <span v-else class="va-alert-big-icon">
          <slot name="icon">
            <img v-if="icon" :src="icon" class="va-alert-big-icon-img" />
            <svg
              v-else-if="type === 'info'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="info-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"
              ></path>
              <path
                d="M464 336a48 48 0 1096 0 48 48 0 10-96 0zm72 112h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V456c0-4.4-3.6-8-8-8z"
              ></path>
            </svg>
            <svg
              v-else-if="type === 'success'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="check-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M699 353h-46.9c-10.2 0-19.9 4.9-25.9 13.3L469 584.3l-71.2-98.8c-6-8.3-15.6-13.3-25.9-13.3H325c-6.5 0-10.3 7.4-6.5 12.7l124.6 172.8a31.8 31.8 0 0051.7 0l210.6-292c3.9-5.3.1-12.7-6.4-12.7z"
              ></path>
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"
              ></path>
            </svg>
            <svg
              v-else-if="type === 'warning'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="exclamation-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"
              ></path>
              <path
                d="M464 688a48 48 0 1096 0 48 48 0 10-96 0zm24-112h48c4.4 0 8-3.6 8-8V296c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8z"
              ></path>
            </svg>
            <svg
              v-else-if="type === 'error'"
              class="va-alert-icon-svg"
              focusable="false"
              data-icon="close-circle"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M685.4 354.8c0-4.4-3.6-8-8-8l-66 .3L512 465.6l-99.3-118.4-66.1-.3c-4.4 0-8 3.5-8 8 0 1.9.7 3.7 1.9 5.2l130.1 155L340.5 670a8.32 8.32 0 00-1.9 5.2c0 4.4 3.6 8 8 8l66.1-.3L512 564.4l99.3 118.4 66 .3c4.4 0 8-3.5 8-8 0-1.9-.7-3.7-1.9-5.2L553.5 515l130.1-155c1.2-1.4 1.8-3.3 1.8-5.2z"
              ></path>
              <path
                d="M512 65C264.6 65 64 265.6 64 513s200.6 448 448 448 448-200.6 448-448S759.4 65 512 65zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"
              ></path>
            </svg>
          </slot>
        </span>
      </template>
      <div class="va-alert-content">
        <div class="va-alert-message">
          <slot>{{ message }}</slot>
        </div>
        <div v-if="showDesc" class="va-alert-description">
          <slot name="description">{{ description }}</slot>
        </div>
      </div>
      <div v-if="slotsExist.actions" class="va-alert-actions">
        <slot name="actions"></slot>
      </div>
      <a v-if="closable" tabindex="0" class="va-alert-close" @click="onClose" @keydown.enter.prevent="onClose">
        <slot name="closeText">
          <span v-if="closeText">{{ closeText }}</span>
          <svg
            v-else
            class="va-alert-close"
            focusable="false"
            data-icon="close"
            width="1em"
            height="1em"
            fill="currentColor"
            aria-hidden="true"
            viewBox="64 64 896 896"
          >
            <path
              d="M563.8 512l262.5-312.9c4.4-5.2.7-13.1-6.1-13.1h-79.8c-4.7 0-9.2 2.1-12.3 5.7L511.6 449.8 295.1 191.7c-3-3.6-7.5-5.7-12.3-5.7H203c-6.8 0-10.5 7.9-6.1 13.1L459.4 512 196.9 824.9A7.95 7.95 0 00203 838h79.8c4.7 0 9.2-2.1 12.3-5.7l216.5-258.1 216.5 258.1c3 3.6 7.5 5.7 12.3 5.7h79.8c6.8 0 10.5-7.9 6.1-13.1L563.8 512z"
            ></path>
          </svg>
        </slot>
      </a>
    </div>
  </Transition>
</template>
<style lang="less">
.va-alert-wrap.va-alert-motion-leave {
  overflow: hidden;
  opacity: 1;
  transition:
    max-height 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86),
    opacity 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86),
    padding-top 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86),
    padding-bottom 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86),
    margin-bottom 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86);
}
.va-alert-wrap.va-alert-motion-leave-active {
  max-height: 0;
  margin-bottom: 0 !important;
  padding-top: 0;
  padding-bottom: 0;
  opacity: 0;
}
.va-alert-wrap {
  padding: 8px 12px;
  color: var(--va-text-color-1);
  font-size: 14px;
  line-height: 1.5714285714285714;
  position: relative;
  display: flex;
  align-items: center;
  word-break: break-word;
  border-radius: 8px;
  .va-alert-icon {
    display: inline-block;
    margin-right: 8px;
    line-height: 0;
  }
  .va-alert-big-icon {
    margin-right: 12px;
    font-size: 24px;
    line-height: 0;
  }
  .va-alert-icon-img {
    display: inline-block;
    width: 14px;
    height: 14px;
  }
  .va-alert-big-icon-img {
    display: inline-block;
    width: 24px;
    height: 24px;
  }
  .va-alert-icon-svg {
    display: inline-block;
  }
  .va-alert-content {
    flex: 1;
    min-width: 0;
  }
  .va-alert-actions {
    margin-left: 8px;
  }
  .va-alert-close {
    margin-left: 8px;
    font-size: 12px;
    color: var(--va-text-color-3);
    line-height: 12px;
    text-decoration: none;
    cursor: pointer;
    outline: none;
    transition: color 0.2s;
    &:hover {
      color: var(--va-text-color-1);
    }
    .va-alert-close {
      display: inline-block;
      vertical-align: bottom;
      fill: var(--va-text-color-3);
      transition: fill 0.2s;
      &:hover {
        fill: var(--va-text-color-1);
      }
    }
  }
}
.va-alert-default {
  background-color: var(--va-alert-bg-color, var(--va-fill-color-1));
  border: 1px solid var(--va-alert-border-color, var(--va-border-color));
  .va-alert-icon,
  .va-alert-big-icon {
    color: var(--va-text-color-1);
    .va-alert-icon-svg,
    svg {
      fill: currentColor;
    }
  }
}
.va-alert-info {
  /* info 态优先跟随组件级主色桥，未配置时取 info 三件套（默认与 primary 同值，外观不变） */
  background-color: var(--va-cp-alert-primary-bg-color, var(--va-info-bg-color));
  border: 1px solid var(--va-cp-alert-primary-border-color, var(--va-info-border-color));
  .va-alert-icon,
  .va-alert-big-icon {
    color: var(--va-cp-alert-primary-color, var(--va-info-color));
    .va-alert-icon-svg,
    svg {
      fill: currentColor;
    }
  }
}
.va-alert-success {
  background-color: var(--va-success-bg-color);
  border: 1px solid var(--va-success-border-color);
  .va-alert-icon,
  .va-alert-big-icon {
    color: var(--va-success-color);
    .va-alert-icon-svg,
    svg {
      fill: currentColor;
    }
  }
}
.va-alert-warning {
  background-color: var(--va-warning-bg-color);
  border: 1px solid var(--va-warning-border-color);
  .va-alert-icon,
  .va-alert-big-icon {
    color: var(--va-warning-color);
    .va-alert-icon-svg,
    svg {
      fill: currentColor;
    }
  }
}
.va-alert-error {
  background-color: var(--va-error-bg-color);
  border: 1px solid var(--va-error-border-color);
  .va-alert-icon,
  .va-alert-big-icon {
    color: var(--va-error-color);
    .va-alert-icon-svg,
    svg {
      fill: currentColor;
    }
  }
}
.va-alert-borderless {
  border: none;
}
.va-alert-width-description {
  align-items: flex-start;
  padding: 20px 24px;
  .va-alert-message {
    display: block;
    margin-bottom: 8px;
    color: var(--va-text-color-1);
    font-size: 16px;
  }
  .va-alert-description {
    display: block;
  }
}
</style>
