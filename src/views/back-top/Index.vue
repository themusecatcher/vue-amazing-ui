<script setup lang="ts">
import { h, ref } from 'vue'
import { DoubleLeftOutlined, VerticalAlignTopOutlined, ArrowUpOutlined } from '@ant-design/icons-vue'
const backTopTheme = {
  components: {
    BackTop: { primaryColor: '#d4380d' }
  }
}
const defaultCustomStyle = {
  '--back-top-width': '54px',
  '--back-top-height': '54px',
  '--back-top-icon-size': '32px'
}
const primaryCustomStyle = {
  '--back-top-width': '54px',
  '--back-top-height': '54px',
  '--back-top-icon-size': '32px',
  '--back-top-square-border-radius': '18px'
}
const primaryDescCustomStyle = {
  '--back-top-width': '54px',
  '--back-top-height': '54px',
  '--back-top-icon-with-description-size': '30px',
  '--back-top-description-font-size': '16px',
  '--back-top-square-border-radius': '18px'
}
const scrollContainer = ref<HTMLDivElement>()
function onShow(show: boolean) {
  console.log('show', show)
}
</script>
<template>
  <div style="height: 200vh">
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <p class="mb10"><code>BackTop</code> 会找到首个可滚动的祖先元素并且监听它的滚动事件</p>
    <va-back-top @show="onShow" />
    <h2 class="mt30 mb10">自定义图标</h2>
    <va-back-top :right="100" :icon="() => h(VerticalAlignTopOutlined)" />
    <va-back-top :right="160">
      <template #icon>
        <DoubleLeftOutlined :rotate="90" />
      </template>
    </va-back-top>
    <va-back-top :right="220">
      <template #icon>
        <ArrowUpOutlined />
      </template>
    </va-back-top>
    <h2 class="mt30 mb10">自定义类型和形状</h2>
    <va-back-top shape="square" :right="100" :bottom="100" />
    <va-back-top shape="square" description="顶部" :right="160" :bottom="100" />
    <va-back-top type="primary" :right="220" :bottom="100" />
    <va-back-top type="primary" shape="square" :right="280" :bottom="100" />
    <va-back-top type="primary" shape="square" description="顶部" :right="340" :bottom="100" />
    <h2 class="mt30 mb10">文字描述</h2>
    <va-back-top description="顶部" :right="100" :bottom="160" />
    <h2 class="mt30 mb10">悬浮提示</h2>
    <va-back-top tooltip="回到顶部" :right="160" :bottom="160" />
    <va-back-top
      type="primary"
      shape="square"
      tooltip="回到顶部"
      :tooltip-props="{
        bgColor: '#fff',
        tooltipStyle: {
          padding: '8px 12px',
          borderRadius: '12px',
          fontSize: '16px',
          color: 'rgba(0, 0, 0, 0.88)',
          fontWeight: 500
        }
      }"
      :right="220"
      :bottom="160"
    />
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-config-provider :theme="backTopTheme">
      <va-back-top :style="defaultCustomStyle" :right="280" :bottom="160" />
      <va-back-top :style="primaryCustomStyle" type="primary" shape="square" :right="350" :bottom="160" />
      <va-back-top
        :style="primaryDescCustomStyle"
        type="primary"
        shape="square"
        description="顶部"
        :right="420"
        :bottom="160"
      />
    </va-config-provider>
    <h2 class="mt30 mb10">自定义可视高度</h2>
    <p class="mb10">自定义滚动时触发显示回到顶部的高度</p>
    <va-back-top :bottom="280" :visibility-height="300">
      <div style="width: 200px; height: 40px; line-height: 40px; text-align: center; font-size: 14px">
        可视高度：300px
      </div>
    </va-back-top>
    <h2 class="mt30 mb10">自定义位置</h2>
    <va-back-top :right="260" :bottom="280">
      <div style="width: 200px; height: 40px; line-height: 40px; text-align: center; font-size: 14px">改变位置</div>
    </va-back-top>
    <h2 class="mt30 mb10">自定义层级</h2>
    <p class="mb10"> 通过 <code>zIndex</code> 调整按钮层级；按钮上的气泡为浮层（默认 1070），恒在按钮之上 </p>
    <va-back-top tooltip="回到顶部" :right="280" />
    <va-back-top tooltip="回到顶部" :z-index="3000" :right="340" />
    <h2 class="mt30 mb10">监听目标</h2>
    <p class="mb10">自定义设定监听哪个元素来触发 <code>BackTop</code></p>
    <va-back-top :listen-to="scrollContainer" :bottom="340" :visibility-height="10">
      <div style="width: 200px; height: 40px; line-height: 40px; text-align: center; font-size: 14px"> 指定目标 </div>
    </va-back-top>
    <div ref="scrollContainer" style="width: 100%; overflow: auto; height: 100px; line-height: 1.57">
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
      这块应该写一个有意思的笑话。<br />
    </div>
    <br />
    <p class="mb10">自动监听 <code>Scrollbar</code> 来触发 <code>BackTop</code></p>
    <va-scrollbar style="width: 100%; height: 100px">
      <va-back-top :bottom="340" :right="260" :visibility-height="10">
        <div style="width: 200px; height: 40px; line-height: 40px; text-align: center; font-size: 14px">
          监听 Scrollbar
        </div>
      </va-back-top>
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
      这块应该写一个有意思的笑话。
      <br />
    </va-scrollbar>
  </div>
</template>
