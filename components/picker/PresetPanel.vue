<script setup lang="ts">
import type { PickerPreset, PickerPresetValue } from './types'
export interface PresetPanelProps {
  presets?: PickerPreset[] // 预设选项，值为单选时间戳或范围两段元组
}
const props = withDefaults(defineProps<PresetPanelProps>(), {
  presets: () => []
})
const emits = defineEmits<{
  select: [value: PickerPresetValue] // 点击预设：立即取值（函数值在此惰性求值）
  hover: [value: PickerPresetValue | null] // 悬浮预设：供宿主在面板上预览该区间，移出为 null
}>()
/** 解析预设值：函数值惰性求值，使「近 7 天」这类预设始终相对当前时刻 */
function resolvePresetValue(preset: PickerPreset): PickerPresetValue {
  const raw = preset.value
  return typeof raw === 'function' ? raw() : raw
}
function onPresetClick(preset: PickerPreset, event: MouseEvent) {
  // 阻止冒泡：避免点击穿透到触发器 / 面板容器的点击判定
  event.stopPropagation()
  emits('select', resolvePresetValue(preset))
}
function onPresetEnter(preset: PickerPreset) {
  emits('hover', resolvePresetValue(preset))
}
function onPresetLeave() {
  emits('hover', null)
}
</script>
<template>
  <div v-if="presets.length" class="va-picker-presets">
    <ul>
      <li
        v-for="(preset, index) in presets"
        :key="index"
        class="va-picker-presets-item"
        @click="onPresetClick(preset, $event)"
        @mouseenter="onPresetEnter(preset)"
        @mouseleave="onPresetLeave"
      >
        <template v-if="typeof preset.label === 'string'">{{ preset.label }}</template>
        <component :is="preset.label" v-else />
      </li>
    </ul>
  </div>
</template>
<style lang="less">
.va-picker-presets {
  display: flex;
  flex: none;
  flex-direction: column;
  min-width: 120px;
  max-width: 200px;
  ul {
    flex: auto;
    height: 0;
    margin: 0;
    padding: 8px;
    overflow: auto;
    /* 滚到边界不带动页面：预设较多时列表常被惯性推到顶 / 底，滚动链会带着整页跳走（同 Select 面板） */
    overscroll-behavior: none;
    list-style: none;
    border-inline-end: 1px solid var(--va-border-split-color);
  }
}
.va-picker-presets-item {
  padding-block: 1px;
  padding-inline: 8px;
  overflow: hidden;
  color: var(--va-text-color-1);
  text-align: left;
  white-space: nowrap;
  text-overflow: ellipsis;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  & + .va-picker-presets-item {
    margin-top: 8px;
  }
  &:hover {
    background: var(--va-fill-color-1);
  }
}
</style>
