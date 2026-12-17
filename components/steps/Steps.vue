<script setup lang="ts">
import { computed } from 'vue'
export interface Item {
  title?: string // 标题
  description?: string // 描述
}
export interface Props {
  items?: Item[] // 步骤数组
  width?: number | string // 步骤条总宽度，单位 px
  size?: 'default' | 'small' // 步骤条大小
  vertical?: boolean // 是否使用垂直步骤条，当 vertical: true 时，labelPlacement 自动设为 right
  labelPlacement?: 'right' | 'bottom' // 标签放置位置
  dotted?: boolean // 是否使用点状步骤条，当 dotted: true 且 vertical: false 时，labelPlacement 将自动设为 bottom
  current?: number // (v-model) 当前选中的步骤，设置 v-model 后，Steps 变为可点击状态。从 1 开始计数
}
const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  width: 'auto',
  size: 'default',
  vertical: false,
  labelPlacement: 'right',
  dotted: false,
  current: 1
})
const emits = defineEmits(['update:current', 'change'])
const totalWidth = computed(() => {
  if (typeof props.width === 'number') {
    return `${props.width}px`
  } else {
    return props.width
  }
})
// 步骤总数
const totalSteps = computed(() => {
  return props.items.length
})
const currentStep = computed(() => {
  if (props.current < 1) {
    return 1
  } else if (props.current > totalSteps.value + 1) {
    return totalSteps.value + 1
  } else {
    return props.current
  }
})
/** 点击切换选择步骤 */
function onChange(index: number): void {
  if (currentStep.value !== index) {
    emits('update:current', index)
    emits('change', index)
  }
}
</script>
<template>
  <div
    class="va-steps-wrap"
    :class="{
      'va-steps-small': size === 'small',
      'va-steps-vertical': vertical,
      'va-steps-label-bottom': !vertical && (labelPlacement === 'bottom' || dotted),
      'va-steps-dotted': dotted
    }"
    :style="`
      --steps-width: ${totalWidth};
    `"
  >
    <div
      class="va-steps-item"
      :class="{
        'va-steps-finish': currentStep > index + 1,
        'va-steps-process': currentStep === index + 1,
        'va-steps-wait': currentStep < index + 1
      }"
      v-for="(item, index) in items"
      :key="index"
    >
      <div tabindex="0" class="va-steps-info-wrap" @click="onChange(index + 1)">
        <div class="va-steps-tail"></div>
        <div class="va-steps-icon">
          <template v-if="!dotted">
            <span v-if="currentStep <= index + 1" class="va-steps-num">{{ index + 1 }}</span>
            <svg
              v-else
              class="va-steps-icon-svg"
              focusable="false"
              data-icon="check"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 00-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z"
              ></path>
            </svg>
          </template>
          <template v-else>
            <span class="va-steps-dot"></span>
          </template>
        </div>
        <div class="va-steps-content">
          <div class="va-steps-title">{{ item.title }}</div>
          <div v-if="item.description" class="va-steps-description">{{ item.description }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="less">
.va-steps-wrap {
  display: flex;
  gap: 16px;
  width: var(--steps-width);
  transition: all 0.3s;
  &:not(.va-steps-label-bottom) {
    .va-steps-item .va-steps-info-wrap {
      .va-steps-tail {
        display: none;
      }
    }
  }
  .va-steps-item {
    position: relative;
    overflow: hidden;
    flex: 1; // 弹性盒模型对象的子元素都有相同的长度，且忽略它们内部的内容
    vertical-align: top;
    &:last-child {
      flex: none;
      .va-steps-info-wrap {
        .va-steps-content .va-steps-title {
          padding-right: 0;
          &::after {
            display: none;
          }
        }
        .va-steps-tail {
          display: none;
        }
      }
    }
    .va-steps-info-wrap {
      display: inline-block;
      vertical-align: top;
      outline: none;
      .va-steps-tail {
        height: 9px;
        position: absolute;
        top: 12px;
        left: 0;
        width: 100%;
        transition: all 0.3s;
        &::after {
          display: inline-block;
          vertical-align: top;
          width: 100%;
          height: 1px;
          background-color: var(--va-border-split-color);
          border-radius: 1px;
          transition: background-color 0.3s;
          content: '';
        }
      }
      .va-steps-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-right: 8px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        text-align: center;
        background-color: var(--va-fill-color-2);
        border: 1px solid transparent;
        transition: all 0.3s;
        .va-steps-num {
          display: inline-block;
          font-size: 16px;
          line-height: 1;
          color: var(--va-text-color-2);
          transition: all 0.3s;
        }
        .va-steps-icon-svg {
          display: inline-block;
          font-size: 16px;
          color: var(--va-cp-steps-primary-color, var(--va-primary-color));
          transition: all 0.3s;
        }
        .va-steps-dot {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          transition: all 0.3s;
        }
      }
      .va-steps-content {
        display: inline-block;
        vertical-align: top;
        transition: all 0.3s;
        .va-steps-title {
          position: relative;
          display: inline-block;
          color: var(--va-text-color-3);
          font-size: 16px;
          line-height: 32px;
          transition: all 0.3s;
          padding-right: 16px;
          &::after {
            background: var(--va-border-color);
            position: absolute;
            top: 16px;
            left: 100%;
            display: block;
            width: 3000px;
            height: 1px;
            content: '';
            cursor: auto;
            transition: all 0.3s;
          }
        }
        .va-steps-description {
          max-width: 140px;
          font-size: 14px;
          color: var(--va-text-color-3);
          line-height: 22px;
          word-break: break-word;
          transition: all 0.3s;
        }
      }
    }
  }
  .va-steps-finish {
    .va-steps-info-wrap {
      cursor: pointer;
      .va-steps-tail {
        &::after {
          background-color: var(--va-cp-steps-primary-color, var(--va-primary-color));
        }
      }
      .va-steps-icon {
        background-color: var(--va-cp-steps-primary-bg-color, var(--va-primary-bg-color));
        border-color: var(--va-cp-steps-primary-bg-color, var(--va-primary-bg-color));
        .va-steps-dot {
          background: var(--va-cp-steps-primary-color, var(--va-primary-color));
        }
      }
      .va-steps-content {
        .va-steps-title {
          color: var(--va-text-color-1);
          &::after {
            background-color: var(--va-cp-steps-primary-color, var(--va-primary-color));
          }
        }
        .va-steps-description {
          color: var(--va-text-color-3);
        }
      }
      &:hover {
        .va-steps-icon {
          border-color: var(--va-cp-steps-primary-color, var(--va-primary-color));
        }
        .va-steps-content {
          .va-steps-title,
          .va-steps-description {
            color: var(--va-cp-steps-primary-color, var(--va-primary-color));
          }
        }
      }
    }
  }
  .va-steps-process {
    .va-steps-info-wrap {
      .va-steps-icon {
        background-color: var(--va-cp-steps-primary-color, var(--va-primary-color));
        border: 1px solid var(--va-text-color-disabled);
        border-color: var(--va-cp-steps-primary-color, var(--va-primary-color));
        .va-steps-num {
          color: var(--va-text-color-solid);
        }
        .va-steps-dot {
          background: var(--va-cp-steps-primary-color, var(--va-primary-color));
        }
      }
      .va-steps-content {
        .va-steps-title,
        .va-steps-description {
          color: var(--va-text-color-1);
        }
      }
    }
  }
  .va-steps-wait {
    .va-steps-info-wrap {
      cursor: pointer;
      &:hover {
        .va-steps-icon {
          border-color: var(--va-cp-steps-primary-color, var(--va-primary-color));
          .va-steps-num {
            color: var(--va-cp-steps-primary-color, var(--va-primary-color));
          }
        }
        .va-steps-content {
          .va-steps-title,
          .va-steps-description {
            color: var(--va-cp-steps-primary-color, var(--va-primary-color));
          }
        }
      }
      .va-steps-icon {
        .va-steps-dot {
          background: var(--va-text-color-disabled);
        }
      }
    }
  }
}
.va-steps-small {
  gap: 12px;
  .va-steps-item {
    .va-steps-info-wrap {
      .va-steps-icon {
        width: 24px;
        height: 24px;
        .va-steps-num,
        .va-steps-icon-svg {
          font-size: 12px;
        }
      }
      .va-steps-content {
        .va-steps-title {
          font-size: 14px;
          line-height: 24px;
          padding-right: 12px;
          &::after {
            top: 12px;
          }
        }
      }
    }
  }
}
.va-steps-label-bottom {
  gap: 0;
  .va-steps-item {
    overflow: visible;
    .va-steps-info-wrap {
      .va-steps-tail {
        margin-left: 56px;
        padding: 4px 24px;
      }
      .va-steps-icon {
        margin-left: 40px;
      }
      .va-steps-content {
        display: block;
        width: 112px;
        margin-top: 12px;
        text-align: center;
        .va-steps-title {
          padding-right: 0;
          &::after {
            display: none;
          }
        }
      }
    }
  }
}
.va-steps-dotted {
  .va-steps-item {
    overflow: visible;
    .va-steps-info-wrap {
      .va-steps-tail {
        height: 3px;
        top: 2.5px;
        width: 100%;
        margin-top: 0;
        margin-bottom: 0;
        margin-inline: 70px 0;
        padding: 0;
        &::after {
          width: calc(100% - 24px);
          height: 3px;
          margin-left: 12px;
        }
      }
      .va-steps-icon {
        position: absolute;
        width: 8px;
        height: 8px;
        margin-left: 66px;
        padding-right: 0;
        line-height: 8px;
        background: transparent;
        border: 0;
        vertical-align: top;
      }
      .va-steps-content {
        width: 140px;
        margin-top: 20px;
        .va-steps-title {
          line-height: 1.5714285714285714;
        }
      }
    }
  }
  .va-steps-process {
    .va-steps-info-wrap .va-steps-icon {
      transform: scale(1.25);
    }
  }
}
.va-steps-vertical {
  display: inline-flex;
  flex-direction: column;
  gap: 0;
  .va-steps-item {
    flex: 1 0 auto;
    overflow: visible;
    &:last-child {
      flex: 1 0 auto;
    }
    &:not(:last-child) {
      .va-steps-info-wrap {
        .va-steps-tail {
          display: block;
        }
        .va-steps-content {
          .va-steps-title {
            &::after {
              display: none;
            }
          }
        }
      }
    }
    .va-steps-info-wrap {
      .va-steps-tail {
        top: 0;
        left: 15px;
        width: 1px;
        height: 100%;
        padding: 38px 0 6px;
        &::after {
          width: 1px;
          height: 100%;
        }
      }
      .va-steps-icon {
        float: left;
        margin-right: 16px;
      }
      .va-steps-content {
        display: block;
        min-height: 48px;
        overflow: hidden;
        .va-steps-title {
          line-height: 32px;
        }
        .va-steps-description {
          padding-bottom: 12px;
        }
      }
    }
  }
}
.va-steps-small.va-steps-vertical {
  .va-steps-item {
    .va-steps-info-wrap {
      .va-steps-tail {
        left: 11px;
        padding: 30px 0 6px;
      }
      .va-steps-content {
        .va-steps-title {
          line-height: 24px;
        }
      }
    }
  }
}
.va-steps-vertical.va-steps-dotted {
  .va-steps-item {
    .va-steps-info-wrap {
      .va-steps-tail {
        top: 12px;
        left: 0;
        margin: 0;
        padding: 16px 0 8px;
        &::after {
          margin-left: 3.5px;
        }
      }
      .va-steps-icon {
        position: static;
        margin-top: 12px;
        margin-left: 0;
        background: none;
      }
      .va-steps-content {
        width: inherit;
        margin: 0;
      }
    }
  }
  .va-steps-process {
    .va-steps-info-wrap {
      .va-steps-icon {
        position: relative;
        margin-top: 11px;
        top: 0;
        left: -1px;
      }
    }
  }
}
.va-steps-small.va-steps-vertical.va-steps-dotted {
  .va-steps-item {
    .va-steps-info-wrap {
      .va-steps-tail {
        top: 8px;
      }
      .va-steps-icon {
        margin-top: 8px;
      }
    }
  }
  .va-steps-process {
    .va-steps-info-wrap {
      .va-steps-icon {
        margin-top: 7px;
      }
    }
  }
}
</style>
