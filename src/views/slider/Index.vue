<script setup lang="ts">
import { ref, h, watchEffect, isVNode } from 'vue'
import { FireFilled } from '@ant-design/icons-vue'
import type { SliderMarks } from 'vue-amazing-ui'
const singleValue = ref<number>(20)
const doubleValue = ref<number[]>([20, 80])
const disabledSingleValue = ref<number>(20)
const disabledDoubleValue = ref<number[]>([20, 80])
const customScaleSingleValue = ref<number>(0)
const customScaleDoubleValue = ref<number[]>([-5, 5])
const customStepSingleValue = ref<number>(30)
const customStepDoubleValue = ref<number[]>([30, 60])
const markSingleValue1 = ref<number>(37)
const markSingleValue2 = ref<number>(37)
const markSingleValue3 = ref<number>(37)
const markDoubleValue1 = ref<number[]>([20, 65])
const markDoubleValue2 = ref<number[]>([30, 60])
const markDoubleValue3 = ref<number[]>([26, 37])
const verticalSingleValue = ref<number>(37)
const verticalDoubleValue = ref<number[]>([20, 80])
const markVerticalSingleValue = ref<number>(37)
const markVerticalDoubleValue1 = ref<number[]>([20, 65])
const markVerticalDoubleValue2 = ref<number[]>([30, 60])
const markVerticalDoubleValue3 = ref<number[]>([26, 37])
const marks = ref<SliderMarks>({
  0: '0°C',
  26: '26°C',
  37: '37°C',
  100: {
    style: {
      color: '#f50'
    },
    label: '100°C'
  }
})
const verticalMarks = ref<SliderMarks>({
  0: '0°C',
  26: '26°C',
  37: '37°C',
  100: {
    style: {
      color: '#f50',
      fontWeight: 'bold'
    },
    label: h(FireFilled)
  }
})
const inputSingleValue = ref<number>(20)
const smallSingleValue = ref<number>(0.5)
const formatSingleValue = ref<number>(20)
const formatDoubleValue = ref<number[]>([20, 80])
const hideTooltipSingleValue = ref<number>(20)
const hideTooltipDoubleValue = ref<number[]>([20, 80])
const tooltipOpenSingleValue = ref<number>(36)
const tooltipOpenDoubleValue = ref<number[]>([20, 80])
const placementTopValue = ref<number>(20)
const placementBottomValue = ref<number>(80)
const placementLeftValue = ref<number>(20)
const placementRightValue = ref<number>(80)
const customTooltipValue = ref<number>(37)
const customStyleSingleValue = ref<number>(20)
const customStyleDoubleValue = ref<number[]>([20, 80])
const singleCustomStyle = {
  '--va-slider-track-color': '#ffbb96',
  '--va-slider-track-color-hover': '#d4380d',
  '--va-slider-handle-color': '#fff2e8',
  '--va-slider-handle-shadow-color': '#ffbb96',
  '--va-slider-handle-shadow-color-hover-focus': '#d4380d',
  '--va-slider-tooltip-color': 'rgba(0, 0, 0, 0.88)',
  '--va-slider-tooltip-bg-color': '#fff'
}
const rangeCustomStyle = {
  '--va-slider-rail-color': 'rgb(219, 219, 223)',
  '--va-slider-rail-color-hover': 'rgb(199, 199, 203)',
  '--va-slider-track-color': '#ffbb96',
  '--va-slider-track-color-hover': '#d4380d',
  '--va-slider-handle-color': '#fff2e8',
  '--va-slider-handle-shadow-color': '#ffbb96',
  '--va-slider-handle-shadow-color-hover-focus': '#d4380d',
  '--va-slider-dot-border-color': 'rgb(219, 219, 223)',
  '--va-slider-dot-border-color-hover': 'rgb(199, 199, 203)',
  '--va-slider-dot-color-active': '#ffbb96',
  '--va-slider-tooltip-color': 'rgba(0, 0, 0, 0.88)',
  '--va-slider-tooltip-bg-color': '#fff'
}
const tooltipStyle = {
  top: '-20px',
  fontSize: '16px',
  fontWeight: 500,
  lineHeight: 1.5,
  height: '40px',
  padding: '8px 12px',
  borderRadius: '8px'
}
watchEffect(() => {
  console.log('singleValue', singleValue.value)
})
watchEffect(() => {
  console.log('doubleValue', doubleValue.value)
})
watchEffect(() => {
  console.log('customScaleSingleValue', customScaleSingleValue.value)
})
watchEffect(() => {
  console.log('customScaleDoubleValue', customScaleDoubleValue.value)
})
watchEffect(() => {
  console.log('customStepSingleValue', customStepSingleValue.value)
})
watchEffect(() => {
  console.log('customStepDoubleValue', customStepDoubleValue.value)
})
watchEffect(() => {
  console.log('markSingleValue1', markSingleValue1.value)
})
watchEffect(() => {
  console.log('markSingleValue2', markSingleValue2.value)
})
watchEffect(() => {
  console.log('markSingleValue3', markSingleValue3.value)
})
watchEffect(() => {
  console.log('markDoubleValue1', markDoubleValue1.value)
})
watchEffect(() => {
  console.log('markDoubleValue2', markDoubleValue2.value)
})
watchEffect(() => {
  console.log('markDoubleValue3', markDoubleValue3.value)
})
watchEffect(() => {
  console.log('verticalSingleValue', verticalSingleValue.value)
})
watchEffect(() => {
  console.log('verticalDoubleValue', verticalDoubleValue.value)
})
watchEffect(() => {
  console.log('markVerticalSingleValue', markVerticalSingleValue.value)
})
watchEffect(() => {
  console.log('markVerticalDoubleValue1', markVerticalDoubleValue1.value)
})
watchEffect(() => {
  console.log('markVerticalDoubleValue2', markVerticalDoubleValue2.value)
})
watchEffect(() => {
  console.log('markVerticalDoubleValue3', markVerticalDoubleValue3.value)
})
watchEffect(() => {
  console.log('inputSingleValue', inputSingleValue.value)
})
watchEffect(() => {
  console.log('smallSingleValue', smallSingleValue.value)
})
watchEffect(() => {
  console.log('formatSingleValue', formatSingleValue.value)
})
watchEffect(() => {
  console.log('formatDoubleValue', formatDoubleValue.value)
})
watchEffect(() => {
  console.log('hideTooltipSingleValue', hideTooltipSingleValue.value)
})
watchEffect(() => {
  console.log('hideTooltipDoubleValue', hideTooltipDoubleValue.value)
})
watchEffect(() => {
  console.log('tooltipOpenSingleValue', tooltipOpenSingleValue.value)
})
watchEffect(() => {
  console.log('tooltipOpenDoubleValue', tooltipOpenDoubleValue.value)
})
watchEffect(() => {
  console.log('placementTopValue', placementTopValue.value)
})
watchEffect(() => {
  console.log('placementBottomValue', placementBottomValue.value)
})
watchEffect(() => {
  console.log('placementLeftValue', placementLeftValue.value)
})
watchEffect(() => {
  console.log('placementRightValue', placementRightValue.value)
})
watchEffect(() => {
  console.log('customTooltipValue', customTooltipValue.value)
})
watchEffect(() => {
  console.log('customStyleSingleValue', customStyleSingleValue.value)
})
watchEffect(() => {
  console.log('customStyleDoubleValue', customStyleDoubleValue.value)
})
function onChange(value: number | number[]) {
  console.log('change', value)
}
function formatter(value: number) {
  return `${value}%`
}
</script>
<template>
  <div style="width: 80%">
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-slider v-model:value="singleValue" @change="onChange" />
    <h2 class="mt30 mb10">双滑块</h2>
    <va-slider range v-model:value="doubleValue" @change="onChange" />
    <h2 class="mt30 mb10">禁用</h2>
    <va-flex vertical gap="large">
      <va-slider v-model:value="disabledSingleValue" disabled />
      <va-slider v-model:value="disabledDoubleValue" range disabled />
    </va-flex>
    <h2 class="mt30 mb10">自定义数值范围</h2>
    <va-flex vertical gap="large">
      <va-slider :min="-10" :max="10" v-model:value="customScaleSingleValue" />
      <va-slider :min="-10" :max="10" range v-model:value="customScaleDoubleValue" />
    </va-flex>
    <h2 class="mt30 mb10">自定义步长</h2>
    <va-flex vertical gap="large">
      <va-slider :step="5" v-model:value="customStepSingleValue" />
      <va-slider range :step="5" v-model:value="customStepDoubleValue" />
    </va-flex>
    <h2 class="mt30 mb10">自定义刻度标记</h2>
    <p class="mb10">使用 <code>marks</code> 属性可以添加刻度标记</p>
    <va-flex vertical>
      <va-slider v-model:value="markSingleValue1" :marks="marks">
        <template #mark="{ label, value }">
          <template v-if="value === 100">
            <strong>{{ label }}</strong>
          </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
      <va-slider range v-model:value="markDoubleValue1" :marks="marks">
        <template #mark="{ label, value }">
          <template v-if="value === 100">
            <strong>{{ label }}</strong>
          </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
    </va-flex>
    <p class="mb10">同时设置 <code>marks</code> & <code>step</code> 属性</p>
    <va-flex vertical>
      <va-slider v-model:value="markSingleValue2" :marks="marks" :step="10">
        <template #mark="{ label, value }">
          <template v-if="value === 100">
            <FireFilled />
          </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
      <va-slider range v-model:value="markDoubleValue2" :marks="marks" :step="10">
        <template #mark="{ label, value }">
          <template v-if="value === 100">
            <FireFilled />
          </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
    </va-flex>
    <p class="mb10"
      >设置 <code>step</code> 为 <code>'mark'</code>，此时 <code>Slider</code> 的可选值仅有
      <code>marks</code> 标记的部分</p
    >
    <va-flex vertical>
      <va-slider v-model:value="markSingleValue3" :marks="marks" step="mark">
        <template #mark="{ label, value }">
          <template v-if="value === 100">
            <strong>{{ label }}</strong>
          </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
      <va-slider range v-model:value="markDoubleValue3" :marks="marks" step="mark">
        <template #mark="{ label, value }">
          <template v-if="value === 100">
            <strong>{{ label }}</strong>
          </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
    </va-flex>
    <h2 class="mt30 mb10">垂直模式</h2>
    <va-space :gap="36" style="height: 300px">
      <va-slider vertical v-model:value="verticalSingleValue" />
      <va-slider range vertical v-model:value="verticalDoubleValue" />
      <va-slider vertical v-model:value="markVerticalSingleValue" :marks="marks" />
      <va-slider vertical range v-model:value="markVerticalDoubleValue1" :marks="marks" />
      <va-slider vertical range v-model:value="markVerticalDoubleValue2" :marks="verticalMarks" :step="10" />
      <va-slider vertical range v-model:value="markVerticalDoubleValue3" :marks="verticalMarks" step="mark">
        <template #mark="{ label, value }">
          <template v-if="isVNode(label)"> {{ value }}°C </template>
          <template v-else>{{ label }}</template>
        </template>
      </va-slider>
    </va-space>
    <h2 class="mt30 mb10">带输入框的滑块</h2>
    <va-row :gutter="[24, 16]">
      <va-col :span="18">
        <va-slider v-model:value="inputSingleValue" />
      </va-col>
      <va-col :span="6">
        <va-input-number v-model:value="inputSingleValue" :min="0" :max="100" />
      </va-col>
      <va-col :span="18">
        <va-slider v-model:value="smallSingleValue" :min="0" :max="1" :step="0.01" />
      </va-col>
      <va-col :span="6">
        <va-input-number v-model:value="smallSingleValue" :min="0" :max="1" :step="0.01" />
      </va-col>
    </va-row>
    <h2 class="mt30 mb10">格式化 tooltip</h2>
    <va-flex vertical gap="large">
      <va-slider :format-tooltip="formatter" v-model:value="formatSingleValue" />
      <va-slider range :format-tooltip="formatter" v-model:value="formatDoubleValue" />
    </va-flex>
    <h2 class="mt30 mb10">隐藏 tooltip</h2>
    <va-flex vertical gap="large">
      <va-slider :tooltip="false" v-model:value="hideTooltipSingleValue" />
      <va-slider range :tooltip="false" v-model:value="hideTooltipDoubleValue" />
    </va-flex>
    <h2 class="mt30 mb10">始终显示 Tooltip</h2>
    <va-flex vertical :gap="36">
      <va-slider tooltip-open v-model:value="tooltipOpenSingleValue" />
      <va-slider range tooltip-open v-model:value="tooltipOpenDoubleValue" />
    </va-flex>
    <h2 class="mt30 mb10">自定义 Tooltip 位置</h2>
    <p class="mb10"
      >默认水平模式在滑块上方、垂直模式在滑块右侧，可用
      <code>tooltipPlacement</code> 指定为四个方向之一；若该方向空间不足会自动翻转到对侧</p
    >
    <div class="placement-rect">
      <va-slider :width="488" tooltip-placement="top" v-model:value="placementTopValue" />
      <div class="rect-body">
        <va-slider vertical :height="120" tooltip-placement="left" v-model:value="placementLeftValue" />
        <va-slider vertical :height="120" tooltip-placement="right" v-model:value="placementRightValue" />
      </div>
      <va-slider :width="488" tooltip-placement="bottom" v-model:value="placementBottomValue" />
    </div>
    <h2 class="mt30 mb10">自定义 Tooltip 内容</h2>
    <p class="mb10"
      >通过 <code>tooltip</code> 插槽自定义气泡内容（<code>value</code> 为格式化后的当前值），配合
      <code>tooltipClass</code> 用外部样式类定制外观</p
    >
    <va-slider v-model:value="customTooltipValue" tooltip-class="custom-slider-tooltip">
      <template #tooltip="{ value }">
        <strong>{{ value }}</strong> °C
      </template>
    </va-slider>
    <h2 class="mt30 mb10">自定义样式</h2>
    <p class="mb10">通过修改样式变量可以自定义滑动输入条样式、标记样式、<code>Tooltip</code> 样式</p>
    <va-flex vertical gap="large">
      <va-slider :style="singleCustomStyle" v-model:value="customStyleSingleValue" />
      <va-slider
        :style="rangeCustomStyle"
        range
        v-model:value="customStyleDoubleValue"
        :marks="marks"
        :tooltip-style="tooltipStyle"
      />
    </va-flex>
  </div>
</template>
<style lang="less" scoped>
/* 四条 Slider 围成大致矩形：上 / 下为水平条（气泡朝上 / 朝下），左 / 右为竖直条（气泡朝左 / 朝右）。
   水平条取 488px（容器 520 减去两侧竖直条各 16px），两端即落在两侧轨道线上，不追求严格首尾相接 */
.placement-rect {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 520px;
  /* 左对齐到内容区（不用 auto 居中）；左缩进 64px = 朝左气泡的最小空间（气泡约 40px + 16px 间距），
     否则 left 方向会被定位内核翻转到右侧；上下留白：上方 40px 容气泡，下方不额外留 */
  margin: 40px 0 0 64px;
}
.rect-body {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
</style>
<style lang="less">
/* 全局样式（非 scoped）：气泡位于组件内部，scoped 选择器命中不到 */
.custom-slider-tooltip {
  border: 1px solid #ff6900;
  strong {
    font-size: 20px;
    font-weight: 600;
  }
}
</style>
