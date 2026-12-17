<script lang="ts" setup>
import { ref, h } from 'vue'
import type { QRCode, QRCodeProps, SpinProps } from 'vue-amazing-ui'
import { MinusOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons-vue'
const qrcodeRef = ref<InstanceType<typeof QRCode> | null>(null)
const size = ref(160)
const padding = ref(12)
const formatPadding = (value: number) => `${value}px`
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicValue = ref('hello world')
const customValue = ref('hello world')
const color = ref('#FF6900')
const bgColor = ref('#00000030')
const segmentedOptions = ['L', 'M', 'Q', 'H']
const level = ref<QRCodeProps['errorLevel']>('L')
const status = ref<'active' | 'expired' | 'loading' | 'scanned'>('expired')
// 遮罩配色改用语义变量：浅色淡黄蒙层、暗色暗黄蒙层，两种主题都随色板自适应
const maskStyle = {
  '--qr-code-mask-bg-color': 'var(--va-warning-bg-color)',
  '--qr-code-mask-text-color': 'var(--va-text-color-1)'
}
/** Spin 的 7 种内置指示符，直接用属性取值便于与组件文档对照 */
type BuiltinIndicator = Extract<SpinProps['indicator'], string>
const indicatorOptions: BuiltinIndicator[] = [
  'dot',
  'dot-wheel',
  'line-wheel',
  'ring-circle',
  'ring-rail',
  'dynamic-circle',
  'magic-ring'
]
const indicator = ref<BuiltinIndicator>('dot')
const decline = () => {
  size.value = size.value - 10
  if (size.value < 48) {
    size.value = 48
  }
}
const increase = () => {
  size.value = size.value + 10
  if (size.value > 300) {
    size.value = 300
  }
}
const refreshStatus = () => {
  status.value = 'loading'
  setTimeout(() => {
    status.value = 'active'
  }, 1500)
}
const downloadQRCode = () => {
  const url = qrcodeRef.value?.toDataURL()
  if (!url) return
  const a = document.createElement('a')
  a.download = 'QRCode.png'
  a.href = url
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <ul class="demo-list">
      <li>
        <a class="demo-file" href="https://www.nayuki.io/page/qr-code-generator-library" target="_blank"
          >QR Code generator library</a
        >
      </li>
    </ul>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-space vertical>
      <va-qr-code :value="basicValue" title="扫码查看当前内容" />
      <va-input v-model:value="basicValue" placeholder="-" :maxlength="60" />
    </va-space>
    <h2 class="mt30 mb10">带 Icon 的例子</h2>
    <va-qr-code
      error-level="H"
      value="https://themusecatcher.blog.csdn.net"
      icon="https://themusecatcher.github.io/vue-amazing-ui/amazing-logo.svg"
    />
    <h2 class="mt30 mb10">不同的状态</h2>
    <p class="mb10"
      >通过 <code>status</code> 控制二维码状态，可选
      <code>active</code>、<code>expired</code>、<code>loading</code>、<code>scanned</code> 四个取值；<code
        >expired</code
      >
      状态点击「点击刷新」时触发 <code>refresh</code> 事件
    </p>
    <va-space vertical align="center">
      <va-space>
        <va-qr-code value="https://themusecatcher.blog.csdn.net" status="loading" />
        <va-qr-code value="https://themusecatcher.blog.csdn.net" :status="status" @refresh="refreshStatus" />
        <va-qr-code value="https://themusecatcher.blog.csdn.net" status="scanned" />
      </va-space>
      <va-segmented v-model:value="status" :options="['active', 'expired', 'loading', 'scanned']" />
      <va-button :icon="h(ReloadOutlined)" @click="refreshStatus">重新获取二维码</va-button>
    </va-space>
    <h2 class="mt30 mb10">自定义遮罩配色</h2>
    <p class="mb10"
      >状态遮罩的底色、不透明度与文案色由
      <code>--qr-code-mask-bg-color</code>、<code>--qr-code-mask-opacity</code>、<code>--qr-code-mask-text-color</code>
      控制，在组件上重新声明即可覆盖；蒙层默认 <code>0.96</code> 不透明，二维码会隐约透出，需要完全遮住时设为
      <code>1</code>
    </p>
    <p class="mb10"
      >右侧示例取语义变量 <code>--va-warning-bg-color</code> 作为底色，遮罩会随浅色 /
      暗色主题自动切换，不会出现固定白色蒙层
    </p>
    <va-space>
      <va-qr-code value="https://themusecatcher.blog.csdn.net" status="expired" />
      <va-qr-code :style="maskStyle" value="https://themusecatcher.blog.csdn.net" status="expired" />
    </va-space>
    <h2 class="mt30 mb10">自定义渲染类型</h2>
    <p class="mb10"
      >通过设置 <code>type</code> 自定义渲染结果，可选 <code>svg</code>、<code>canvas</code>、<code>image</code>
      三种类型</p
    >
    <va-space>
      <va-qr-code value="https://themusecatcher.blog.csdn.net" type="svg" />
      <va-qr-code value="https://themusecatcher.blog.csdn.net" type="canvas" />
      <va-qr-code value="https://themusecatcher.blog.csdn.net" type="image" />
    </va-space>
    <h2 class="mt30 mb10">自定义尺寸</h2>
    <va-space vertical>
      <va-space>
        <va-button @click="decline" :icon="h(MinusOutlined)"> small </va-button>
        <va-button @click="increase" :icon="h(PlusOutlined)"> large </va-button>
      </va-space>
      <va-qr-code :size="size" value="https://themusecatcher.blog.csdn.net" />
    </va-space>
    <h2 class="mt30 mb10">自定义颜色</h2>
    <p class="mb10">通过设置 <code>color</code> 自定义二维码颜色，通过设置 <code>bgColor</code> 自定义背景颜色</p>
    <p class="mb10">
      <code>color</code> / <code>bgColor</code> 不传时分别取主题变量 <code>--va-text-color-1</code>（正文色）与
      <code>--va-bg-container-color</code
      >（容器底色），因此深色主题下二维码会自动反色融入页面，不会出现刺眼的白块；需要固定「白底黑码」时显式传入
      <code>color="#000"</code> <code>bg-color="#FFF"</code> 即可
    </p>
    <va-space>
      <va-qr-code value="https://themusecatcher.blog.csdn.net" color="#52c41a" />
      <va-qr-code value="https://themusecatcher.blog.csdn.net" color="#1677FF" bg-color="#f5f5f5" />
      <va-qr-code value="https://themusecatcher.blog.csdn.net" :color="color" :bg-color="bgColor" />
      <va-space vertical :width="164">
        <va-color-picker v-model:value="color" :modes="['hex']" />
        <va-color-picker v-model:value="bgColor" :modes="['hex']" />
      </va-space>
    </va-space>
    <h2 class="mt30 mb10">下载二维码</h2>
    <va-space vertical>
      <va-qr-code ref="qrcodeRef" value="https://themusecatcher.blog.csdn.net" />
      <va-button type="primary" @click="downloadQRCode">Download</va-button>
    </va-space>
    <h2 class="mt30 mb10">纠错比例</h2>
    <p class="mb10">纠错等级也叫纠错率，就是指二维码可以被遮挡后还能正常扫描，而这个能被遮挡的最大面积就是纠错率。</p>
    <p class="mb10">
      通常情况下二维码分为 4 个纠错级别：L级 可纠正约 7% 错误、M级 可纠正约 15% 错误、Q级 可纠正约 25% 错误、H级
      可纠正约 30%
      错误。并不是所有位置都可以缺损，像最明显的三个角上的方框，直接影响初始定位。中间零散的部分是内容编码，可以容忍缺损。当内容很少、最低版本即可容纳最高等级时，四个等级会生成完全相同的图案；内容增多后，选用不同等级生成的图案会有所不同。
    </p>
    <p class="mb10">
      传入的
      <code>errorLevel</code>
      是<b>最低等级</b>：当内容较少、提升等级不会增大二维码尺寸时，编码器会自动使用更高的纠错等级，因此内容越短实际纠错能力通常越强。
    </p>
    <p class="mb10">
      设置 <code>icon</code> 时建议使用 <code>M</code> 及以上等级（开发环境会对 <code>L</code>
      等级给出提示），避免图标遮挡点阵后影响识别。
    </p>
    <p class="mb10">
      有关更多信息，可参阅相关资料：<a href="https://www.qrcode.com/zh/about/error_correction.html" target="_blank"
        >https://www.qrcode.com/zh/about/error_correction.html</a
      >
    </p>
    <va-space vertical>
      <va-qr-code value="https://themusecatcher.blog.csdn.net" :error-level="level" />
      <va-segmented v-model:value="level" :options="segmentedOptions" />
    </va-space>
    <h2 class="mt30 mb10">高级用法</h2>
    <va-popover :tooltip-style="{ padding: 0 }">
      <template #content>
        <va-qr-code value="https://themusecatcher.blog.csdn.net" :bordered="false" />
      </template>
      <img width="100" height="100" src="https://themusecatcher.github.io/vue-amazing-ui/amazing-logo.svg" />
    </va-popover>
    <h2 class="mt30 mb10">自定义加载中</h2>
    <p class="mb10"
      >通过 <code>spinProps</code> 配置 <code>loading</code> 状态的指示符，参考
      <code>Spin</code> 组件属性；不传时按遮罩尺寸取 <code>small</code> 档
    </p>
    <p class="mb10"><strong>内置形态</strong>（<code>indicator</code>）：</p>
    <va-space vertical :gap="12">
      <va-segmented v-model:value="indicator" :options="indicatorOptions" />
      <va-qr-code value="https://themusecatcher.blog.csdn.net" status="loading" :spin-props="{ indicator }" />
    </va-space>
    <p class="mt30 mb10"><strong>自定义颜色与文案</strong>（<code>color</code> / <code>tip</code>）：</p>
    <va-space>
      <va-qr-code
        value="https://themusecatcher.blog.csdn.net"
        status="loading"
        :spin-props="{ indicator: 'ring-circle', color: '#52c41a' }"
      />
      <va-qr-code
        value="https://themusecatcher.blog.csdn.net"
        status="loading"
        :spin-props="{ indicator: 'dot-wheel', tip: '加载中' }"
      />
    </va-space>
    <h2 class="mt30 mb10">无边框</h2>
    <p class="mb10">通过设置 <code>bordered</code> 为 <code>false</code> 去掉外边框</p>
    <va-qr-code value="https://themusecatcher.blog.csdn.net" :bordered="false" />
    <h2 class="mt30 mb10">自定义内边距</h2>
    <p class="mb10">通过设置 <code>padding</code> 调整容器内边距，二维码绘制区随内边距变化</p>
    <va-space vertical>
      <va-space align="center">
        <span>padding</span>
        <va-slider v-model:value="padding" :min="0" :max="48" :step="4" :width="260" :format-tooltip="formatPadding" />
      </va-space>
      <va-qr-code value="https://themusecatcher.blog.csdn.net" :padding="padding" />
    </va-space>
    <h2 class="mt30 mb10">自定义生成二维码</h2>
    <va-space align="center" gap="large">
      <va-qr-code :value="customValue" />
      <va-textarea v-model:value="customValue" :width="200" allowClear />
    </va-space>
  </div>
</template>
