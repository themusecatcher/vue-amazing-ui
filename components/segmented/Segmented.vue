<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import { useControlledModel, useResizeObserver } from 'components/utils'
export interface Option {
  label?: string // 选项名
  value: string | number // 选项值
  disabled?: boolean // 是否禁用选项
  payload?: any // 自定义数据载体
}

export interface Props {
  block?: boolean // 是否将宽度调整为父元素宽度，同时所有选项占据相同的宽度
  disabled?: boolean // 是否禁用
  options?: (string | number | Option)[] // 选项数据
  size?: 'small' | 'middle' | 'large' // 控件尺寸
  value?: string | number // (v-model) 当前选中的值
  defaultValue?: string | number // 非受控初始值，未绑 v-model:value 时生效
}
export interface SegmentedSlots {
  label?: (props: {
    option: string | number | Option
    label: string | number | undefined
    index: number
    payload: any
  }) => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  block: false,
  disabled: false,
  options: () => [],
  size: 'middle',
  value: undefined,
  defaultValue: undefined
})
defineSlots<SegmentedSlots>()
const segmentedGroupRef = ref<HTMLElement | null>(null)
const segmentedItemRef = ref<HTMLElement[]>([])
// (v-model) 当前选中的值：传值即受控，未传时组件自持
const valueModel = useControlledModel<string | number | undefined>('value', props.defaultValue)
const selectedWallWidth = ref<number>(0) // selectedWall 的宽度
const selectedWallOffsetLeft = ref<number>(0) // selectedWall 的偏移量
const emits = defineEmits(['update:value', 'change'])
const selectedWallStyle = computed(() => {
  const borderRadiusMap = {
    small: '2px',
    middle: '4px',
    large: '8px'
  }
  const style: CSSProperties = {
    position: 'absolute',
    top: 0,
    left: `${selectedWallOffsetLeft.value}px`,
    // 选中滑块是「浮起」的元素：暗色下取 elevated，
    // 用 container 会与页面同色，只剩阴影区分（暗底上阴影不可见）
    backgroundColor: 'var(--va-bg-elevated-color)',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)',
    width: `${selectedWallWidth.value}px`,
    height: '100%',
    borderRadius: borderRadiusMap[props.size],
    pointerEvents: 'none',
    transition: 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
  }
  return style
})
// 值变化（父侧驱动或内部选中）后重算滑块位置
watch(
  valueModel,
  async () => {
    await nextTick()
    getSelectedWallState()
  },
  {
    immediate: true
  }
)
useResizeObserver(segmentedGroupRef, () => {
  getSelectedWallState()
})
function getSelectedWallState() {
  const selectedIndex = props.options.findIndex(
    (option: string | number | Option) => getOptionValue(option) === valueModel.value
  )
  const selectedTarget = segmentedItemRef.value?.[selectedIndex]
  if (selectedTarget && segmentedGroupRef.value) {
    const { width, left } = selectedTarget.getBoundingClientRect()
    const { left: groupLeft } = segmentedGroupRef.value.getBoundingClientRect()
    selectedWallWidth.value = width
    selectedWallOffsetLeft.value = left - groupLeft
  }
}
function onSelected(value: string | number) {
  if (value === valueModel.value) return
  // 写模型即完成两种路径：受控时只上报（显示以父侧回写为准），非受控时本地生效
  valueModel.value = value
  emits('change', value)
}
function getOptionDisabled(option: string | number | Option) {
  if (typeof option == 'object') {
    return option?.disabled || false
  }
  return false
}
function getOptionValue(option: string | number | Option) {
  if (typeof option == 'object') {
    return option.value
  }
  return option
}
function getOptionLabel(option: string | number | Option) {
  if (typeof option == 'object') {
    return option.label
  }
  return option
}
</script>
<template>
  <div
    class="va-segmented-wrap"
    :class="{
      'va-segmented-small': size == 'small',
      'va-segmented-large': size == 'large',
      'va-segmented-block': block
    }"
  >
    <div ref="segmentedGroupRef" class="va-segmented-group">
      <div
        ref="segmentedItemRef"
        class="va-segmented-item"
        :class="{
          'va-segmented-item-selected': valueModel === getOptionValue(option),
          'va-segmented-item-disabled': disabled || getOptionDisabled(option),
          'va-segmented-item-block': block
        }"
        v-for="(option, index) in options"
        :key="index"
        @click="disabled || getOptionDisabled(option) ? () => false : onSelected(getOptionValue(option))"
      >
        <input
          type="radio"
          class="va-segmented-item-input"
          :checked="valueModel === getOptionValue(option)"
          :disabled="disabled || getOptionDisabled(option)"
        />
        <div
          class="va-segmented-item-label"
          :title="typeof option === 'object' && option.payload ? undefined : String(getOptionLabel(option))"
        >
          <slot
            name="label"
            :option="option"
            :label="getOptionLabel(option)"
            :index="index"
            :payload="typeof option === 'object' ? option.payload : {}"
          >
            {{ getOptionLabel(option) }}
          </slot>
        </div>
      </div>
      <div :style="selectedWallStyle"></div>
    </div>
  </div>
</template>
<style lang="less">
.va-segmented-wrap {
  display: inline-block;
  padding: 2px;
  color: var(--va-text-color-2);
  font-size: 14px;
  line-height: 1.5714285714285714;
  background-color: var(--va-bg-layout-color);
  border-radius: 6px;
  transition: all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
  .va-segmented-group {
    position: relative;
    display: flex;
    align-items: stretch;
    justify-items: flex-start;
    width: 100%;
    .va-segmented-item {
      position: relative;
      z-index: 1;
      text-align: center;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
      border-radius: 4px;
      &:hover:not(.va-segmented-item-selected):not(.va-segmented-item-disabled) {
        color: var(--va-text-color-1);
        &::after {
          background-color: var(--va-fill-color-2);
        }
      }
      &::after {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        border-radius: inherit;
        transition: background-color 0.2s;
        pointer-events: none;
        content: '';
      }
      .va-segmented-item-input {
        position: absolute;
        top: 0;
        left: 0;
        width: 0;
        height: 0;
        opacity: 0;
        pointer-events: none;
      }
      .va-segmented-item-label {
        min-height: 28px;
        line-height: 28px;
        padding: 0 11px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        svg {
          fill: currentColor;
        }
        .va-avatar-wrap {
          cursor: pointer;
        }
      }
    }
    .va-segmented-item-selected {
      color: var(--va-text-color-1);
    }
    .va-segmented-item-disabled {
      color: var(--va-text-color-disabled);
      cursor: not-allowed;
    }
  }
}
.va-segmented-small {
  border-radius: 4px;
  .va-segmented-group .va-segmented-item {
    border-radius: 2px;
    .va-segmented-item-label {
      min-height: 20px;
      line-height: 20px;
      padding: 0 7px;
    }
  }
}
.va-segmented-large {
  border-radius: 8px;
  .va-segmented-group .va-segmented-item {
    border-radius: 6px;
    .va-segmented-item-label {
      min-height: 36px;
      line-height: 36px;
      padding: 0 11px;
      font-size: 16px;
    }
  }
}
.va-segmented-block {
  display: flex;
  width: 100%;
  .va-segmented-group .va-segmented-item {
    flex: 1;
    min-width: 0;
  }
}
</style>
