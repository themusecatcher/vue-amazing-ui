<script setup lang="ts">
import { h, ref } from 'vue'
import type { SpinProps } from 'vue-amazing-ui'
import { LoadingOutlined } from '@ant-design/icons-vue'
// 各分节独立绑定加载状态：操作任一用例不会联动其余用例
const basicSpinning = ref(true)
const dotWheelSpinning = ref(true)
const lineWheelSpinning = ref(true)
const ringCircleSpinning = ref(true)
const ringRailSpinning = ref(true)
const dynamicCircleSpinning = ref(true)
const magicRingSpinning = ref(true)
const sizeSpinning = ref(true)
const tipSpinning = ref(true)
const colorSpinning = ref(true)
const indicatorSpinning = ref(true)
const fitContentSpinning = ref(true)
/**
 * 自定义指示符的两条属性路径：已构造的 VNode 与返回 VNode 的渲染函数（第三条路径为 #indicator 插槽）
 * 颜色取主题语义变量：三种路径仍是三种可区分的颜色，但两种明暗模式都跟随色板，
 * 硬编码浅色蓝（#1677ff）在暗色页面上几乎不可见
 */
function renderCustomIndicator(color: string) {
  return h(LoadingOutlined, { spin: true, style: `font-size: 24px; color: ${color}` })
}
const customIndicatorVNode = renderCustomIndicator('var(--va-primary-color)')
const customIndicatorFn = () => renderCustomIndicator('var(--va-success-color)')
const sizeOptions = [
  {
    label: 'small',
    value: 'small'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'large',
    value: 'large'
  }
]
const tipSize = ref<SpinProps['size']>('middle') // 「自定义描述文案」用例的尺寸
const colorSize = ref<SpinProps['size']>('middle') // 「自定义样式」用例的尺寸
// delay 演示：手动切换状态，观察「切换过快时不出现加载效果」
const delaySpinning = ref(false)
const delay = ref(500)
// 「动画速度、环宽与配色」用例：参数与加载状态独立，便于逐个参数核对
const rotateSpinning = ref(true)
const speed = ref(800)
const circleWidth = ref(13)
const color = ref('#1677ff')
const ringColor = ref('#4096ff')
const rotate = ref(false)
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="basicSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="basicSpinning">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">八点轮</h2>
    <p class="mb10"><code>indicator</code> 取值 <code>dot-wheel</code></p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="dotWheelSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="dotWheelSpinning" indicator="dot-wheel">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">八线轮</h2>
    <p class="mb10"><code>indicator</code> 取值 <code>line-wheel</code></p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="lineWheelSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="lineWheelSpinning" indicator="line-wheel">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">圆环</h2>
    <p class="mb10"><code>indicator</code> 取值 <code>ring-circle</code></p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="ringCircleSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="ringCircleSpinning" indicator="ring-circle">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">圆环轨道</h2>
    <p class="mb10"><code>indicator</code> 取值 <code>ring-rail</code></p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="ringRailSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="ringRailSpinning" indicator="ring-rail">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">动态圆环</h2>
    <p class="mb10"><code>indicator</code> 取值 <code>dynamic-circle</code></p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="dynamicCircleSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="dynamicCircleSpinning" indicator="dynamic-circle">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">翻转双环</h2>
    <p class="mb10"><code>indicator</code> 取值 <code>magic-ring</code></p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="magicRingSpinning" /> </va-flex>
      <va-spin style="width: 100%" :spinning="magicRingSpinning" indicator="magic-ring">
        <p class="spin-content">
          当 spinning 为 false 时，不显示 loading 状态；当 spinning 为 true 时，显示 loading 效果；如果不设置 tip
          描述文案时，则只有 loading 效果水平垂直居中；如果设置了 tip 描述文案，则 loading 效果和 tip
          描述文案一起水平垂直居中。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">各种大小</h2>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="sizeSpinning" /> </va-flex>
      <va-space vertical>
        <va-space>
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" />
          <va-spin class="spin-size" :spinning="sizeSpinning" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" indicator="dot-wheel" />
          <va-spin class="spin-size" :spinning="sizeSpinning" indicator="dot-wheel" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" indicator="dot-wheel" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" indicator="line-wheel" />
          <va-spin class="spin-size" :spinning="sizeSpinning" indicator="line-wheel" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" indicator="line-wheel" />
        </va-space>
        <va-space>
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" indicator="ring-circle" />
          <va-spin class="spin-size" :spinning="sizeSpinning" indicator="ring-circle" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" indicator="ring-circle" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" indicator="ring-rail" />
          <va-spin class="spin-size" :spinning="sizeSpinning" indicator="ring-rail" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" indicator="ring-rail" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" indicator="dynamic-circle" />
          <va-spin class="spin-size" :spinning="sizeSpinning" indicator="dynamic-circle" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" indicator="dynamic-circle" />
        </va-space>
        <va-space>
          <va-spin class="spin-size" :spinning="sizeSpinning" size="small" indicator="magic-ring" />
          <va-spin class="spin-size" :spinning="sizeSpinning" indicator="magic-ring" />
          <va-spin class="spin-size" :spinning="sizeSpinning" size="large" indicator="magic-ring" />
        </va-space>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">自定义描述文案</h2>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="tipSpinning" /> </va-flex>
      <va-space vertical>
        <va-radio-group :options="sizeOptions" v-model:value="tipSize" button button-style="solid" />
        <va-space>
          <va-spin class="spin-item" :size="tipSize" tip="加载中..." :spinning="tipSpinning" />
          <va-spin class="spin-item" :size="tipSize" tip="加载中..." :spinning="tipSpinning" indicator="dot-wheel" />
          <va-spin class="spin-item" :size="tipSize" tip="加载中..." :spinning="tipSpinning" indicator="line-wheel" />
          <va-spin class="spin-item" :size="tipSize" tip="加载中..." :spinning="tipSpinning" indicator="ring-circle" />
          <va-spin class="spin-item" :size="tipSize" tip="加载中..." :spinning="tipSpinning" indicator="ring-rail" />
          <va-spin
            class="spin-item"
            :size="tipSize"
            tip="加载中..."
            :spinning="tipSpinning"
            indicator="dynamic-circle"
          />
          <va-spin class="spin-item" :size="tipSize" :spinning="tipSpinning" indicator="magic-ring">
            <template #tip>加载中...</template>
          </va-spin>
        </va-space>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="colorSpinning" /> </va-flex>
      <va-space vertical>
        <va-radio-group :options="sizeOptions" v-model:value="colorSize" button button-style="solid" />
        <va-space>
          <va-spin class="spin-item" :size="colorSize" color="#fadb14" :spinning="colorSpinning" />
          <va-spin
            class="spin-item"
            :size="colorSize"
            color="#fadb14"
            :spinning="colorSpinning"
            indicator="dot-wheel"
          />
          <va-spin
            class="spin-item"
            :size="colorSize"
            color="#fadb14"
            :spinning="colorSpinning"
            indicator="line-wheel"
          />
          <va-spin
            class="spin-item"
            :size="colorSize"
            color="#fadb14"
            :spinning="colorSpinning"
            :spin-circle-percent="50"
            indicator="ring-circle"
          />
          <va-spin
            class="spin-item"
            :size="colorSize"
            color="#fadb14"
            :spin-circle-percent="50"
            ring-rail-color="rgba(212, 136, 6, 0.6)"
            :spinning="colorSpinning"
            indicator="ring-rail"
          />
          <va-spin
            class="spin-item"
            :size="colorSize"
            color="#fadb14"
            :spinning="colorSpinning"
            indicator="dynamic-circle"
          />
          <va-spin
            class="spin-item"
            :size="colorSize"
            color="#fadb14"
            magic-ring-color="#ffe58f"
            :spinning="colorSpinning"
            indicator="magic-ring"
          />
        </va-space>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">延迟显示</h2>
    <p class="mb10">打开开关后，加载效果需等 <code>delay</code> 时长才出现，从而避免请求过快时闪烁</p>
    <va-flex vertical>
      <va-flex align="center"> loading state:<va-switch v-model:value="delaySpinning" /> </va-flex>
      <va-flex align="center"> delay:<va-input-number v-model:value="delay" :min="0" /> ms </va-flex>
      <va-spin style="width: 100%" :spinning="delaySpinning" :delay="delay" tip="加载中...">
        <p class="spin-content spin-content-fixed">
          请求进行中时，此区域会变淡且不可交互；若在这段时间内请求已经结束（再次关闭开关），加载效果不会出现。
        </p>
      </va-spin>
    </va-flex>
    <h2 class="mt30 mb10">自定义指示符</h2>
    <p class="mb10">
      通过 <code>indicator</code> 传入 <code>VNode</code> 或渲染函数，或用 <code>#indicator</code> 插槽，替换内置指示符
    </p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="indicatorSpinning" /> </va-flex>
      <va-space>
        <va-spin class="spin-item" :spinning="indicatorSpinning" :indicator="customIndicatorVNode" />
        <va-spin class="spin-item" :spinning="indicatorSpinning" :indicator="customIndicatorFn" />
        <va-spin class="spin-item" :spinning="indicatorSpinning">
          <template #indicator>
            <LoadingOutlined spin style="font-size: 24px; color: var(--va-warning-color)" />
          </template>
        </va-spin>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">宽度贴合内容</h2>
    <p class="mb10">
      内容比父容器窄时，<code>fitContent</code> 让遮罩与加载效果一起按内容宽度居中；不开启时二者以父容器为基准
    </p>
    <va-flex vertical>
      <va-flex align="center"> Loading state:<va-switch v-model:value="fitContentSpinning" /> </va-flex>
      <va-space vertical width="100%" align="stretch">
        <va-flex vertical gap="small">
          <span class="spin-parent-label">不开启：遮罩与加载效果以父容器为基准</span>
          <div class="spin-parent">
            <va-spin :spinning="fitContentSpinning">
              <p class="spin-content spin-content-narrow">内容盒宽度固定为 600px</p>
            </va-spin>
          </div>
        </va-flex>
        <va-flex vertical gap="small">
          <span class="spin-parent-label">开启 <code>fitContent</code>：遮罩与加载效果随 600px 内容盒居中</span>
          <div class="spin-parent">
            <va-spin fit-content :spinning="fitContentSpinning">
              <p class="spin-content spin-content-narrow">内容盒宽度固定为 600px</p>
            </va-spin>
          </div>
        </va-flex>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">动画速度、环宽与配色</h2>
    <p class="mb10">
      通过 <code>speed</code> 调节动画周期（值越小越快），<code>spinCircleWidth</code> 调节
      <code>magic-ring</code> 的环宽（内外环同步），<code>color</code> /
      <code>magicRingColor</code> 分别设置外环与内环颜色（未传 <code>magicRingColor</code> 时内环取
      <code>color</code> 的浅一档）；开启 <code>rotate</code> 后，<code>dot-wheel</code> /
      <code>line-wheel</code> 出现时会整体旋转一圈
    </p>
    <va-space vertical>
      <va-flex align="center"> loading state:<va-switch v-model:value="rotateSpinning" /> </va-flex>
      <va-flex align="center"> speed:<va-input-number v-model:value="speed" :min="1" :step="100" /> ms </va-flex>
      <va-flex align="center">
        spinCircleWidth:<va-input-number v-model:value="circleWidth" :min="6" :max="26" /> %
      </va-flex>
      <va-flex align="center"> color:<va-color-picker :width="200" v-model:value="color" /> </va-flex>
      <va-flex align="center"> magicRingColor:<va-color-picker :width="200" v-model:value="ringColor" /> </va-flex>
      <va-flex align="center"> rotate:<va-switch v-model:value="rotate" /> </va-flex>
      <va-space>
        <va-spin
          class="spin-item"
          :spinning="rotateSpinning"
          :speed="speed"
          :color="color"
          :rotate="rotate"
          indicator="dot-wheel"
        />
        <va-spin
          class="spin-item"
          :spinning="rotateSpinning"
          :speed="speed"
          :color="color"
          :rotate="rotate"
          indicator="line-wheel"
        />
        <va-spin
          class="spin-item"
          :spinning="rotateSpinning"
          :speed="speed"
          :color="color"
          :magic-ring-color="ringColor"
          :spin-circle-width="circleWidth"
          indicator="magic-ring"
        />
      </va-space>
    </va-space>
  </div>
</template>
<style lang="less" scoped>
/* 内容盒配色走主题语义变量：浅色为主色浅底 + 主色描边，暗色自动换成深色主色底， */
/* 硬编码浅色会在暗色下变成一块发白底、浅色文字几乎不可读 */
.spin-content {
  display: inline-block;
  border: 1px solid var(--va-primary-border-color);
  background-color: var(--va-primary-bg-color);
  padding: 30px;
}
/* 演示内容盒宽度基准：演示页统一 800px（「延迟显示」用例）；max-width 兜底窄容器 */
.spin-content-fixed {
  width: 800px;
  max-width: 100%;
}
/* 窄内容盒：用于「宽度贴合内容」用例，内容窄于父容器时才能对比出「居中基准」的差异 */
.spin-content-narrow {
  width: 600px;
  max-width: 100%;
}
/* 「宽度贴合内容」用例的父容器：宽度即演示区宽度（由外层 Space 的 width + align 拉通），虚线框标示父容器边界； */
/* flex 消除 inline-block 的行盒空隙，outline 不参与布局（不挤动内容盒） */
.spin-parent {
  display: flex;
  width: 100%;
  padding: 12px 8px;
  /* 虚线框与标签同取主题中性色：硬编码浅灰 / 深灰在暗色下分别「过亮」与「不可见」 */
  outline: 1px dashed var(--va-border-color);
}
/* 「宽度贴合内容」用例的行标签：说明该行的遮罩居中基准 */
.spin-parent-label {
  color: var(--va-text-color-2);
}
/* 叠加组件根类名提高特异性：组件根节点为 width / height 100%，同特异性下会随样式注入顺序反转， */
/* 提高一级即可稳定覆盖，无需 !important */
div.va-spin-wrap.spin-item {
  width: 100px;
  height: 100px;
}
.spin-size {
  width: 80px;
  height: 80px;
}
</style>
