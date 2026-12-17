<script setup lang="ts">
import { ref } from 'vue'
import type { ImageItem } from 'vue-amazing-ui'
const images = ref<ImageItem[]>([
  {
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg',
    name: 'image-1.jpg'
  },
  {
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/2.jpg',
    name: 'image-2.jpg'
  },
  {
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/3.jpg',
    name: 'image-3.jpg'
  },
  {
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/4.jpg',
    name: 'image-4.jpg'
  },
  {
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/5.jpg',
    name: 'image-5.jpg'
  }
])
/**
 * 自定义下载示例：用 XHR + Blob 下载跨域图床图片
 * 内置 downloadFile 的 iframe 策略受图床 X-Frame-Options 限制，改用 XHR 取二进制后通过 Blob 触发下载，不受该限制
 */
function customDownload(url: string, fileName?: string) {
  // 以二进制流方式请求图片，需要图床开启 CORS 才能跨域读取
  const xhr = new XMLHttpRequest()
  xhr.open('GET', url, true)
  xhr.responseType = 'blob'
  xhr.onload = () => {
    if (xhr.status === 200) {
      // 将二进制流转为本地 Blob URL，再通过 a 标签的 download 属性强制下载（blob 同源，download 始终生效）
      const blobUrl = URL.createObjectURL(xhr.response)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = fileName || url.split('?')[0].split('/').pop() || 'download'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(blobUrl) // 释放 Blob URL，避免内存泄漏
    }
  }
  xhr.send()
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <va-alert class="mt10 mb10" type="warning" message="关于示例图片的下载功能" show-icon>
      <template #description>
        <p>示例图片以 <code>cdn.jsdelivr.net</code> 为入口，默认的「下载」按钮会失效，原因如下：</p>
        <p class="mb10 mt10"
          >内置 <code>downloadFile</code> 对跨域地址走 <code>iframe</code> 策略，需由服务端识别
          <code>response-content-disposition</code> 参数并下发
          <code>Content-Disposition: attachment</code>，浏览器才会触发下载；而 <code>cdn.jsdelivr.net</code> 是普通
          CDN，不识别该参数（仅 COS / OSS 等对象存储支持），响应中不含 <code>attachment</code>，图片仅在隐藏 iframe
          内渲染。因此请求虽返回 <code>200</code>，却不会触发下载，控制台也不会有任何报错——跨域 iframe
          内容禁止读取，内置的错误检测同样失效，表现为「静默失败」。</p
        >
        <p class="mt10"
          >下方的「自定义下载」小节演示了可用的 <code>XHR + Blob</code> 方案：以二进制流读取图片（需图床开启
          CORS，本示例图床返回 <code>Access-Control-Allow-Origin: *</code>）后转 Blob URL，再用 <code>a</code> 标签
          <code>download</code> 属性强制下载，不受上述限制。</p
        >
      </template>
    </va-alert>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-image src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg" />
    <h2 class="mt30 mb10">多张图片预览</h2>
    <p class="mb10"
      >可循环切换图片，并支持键盘 (<code>left</code> / <code>right</code> / <code>up</code> / <code>down</code>)
      按键切换</p
    >
    <va-image :src="images" loop />
    <h2 class="mt30 mb10">禁用预览</h2>
    <va-image src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg" disabled />
    <h2 class="mt30 mb10">自定义样式</h2>
    <p class="mb10">自定义宽高；同时图片覆盖容器；预览文本设为 <code>preview</code></p>
    <va-image :src="images" :width="[100, 200, 100, 200, 100]" :space-props="{ width: 416 }" fit="cover" loop>
      <template #preview>
        <p class="preview-txt">preview</p>
      </template>
    </va-image>
    <h2 class="mt30 mb10">自定义预览图片样式</h2>
    <va-image :src="images" :preview-image-style="{ background: '#fff', padding: '12px', borderRadius: '8px' }" loop />
    <h2 class="mt30 mb10">自定义排列方式 & 加载中样式</h2>
    <va-image
      :src="images"
      :space-props="{ width: 332, gap: 16 }"
      :spin-props="{ tip: 'loading', indicator: 'line-wheel', color: '#fadb14' }"
      :preview-spin-props="{ tip: 'loading', indicator: 'line-wheel', color: '#fadb14' }"
      loop
    />
    <h2 class="mt30 mb10">无边框</h2>
    <va-image :src="images" :bordered="false" fit="cover" loop />
    <h2 class="mt30 mb10">相册模式</h2>
    <va-image :src="images" album loop />
    <h2 class="mt30 mb10">自定义预览配置</h2>
    <p class="mb10">更改缩放比率和最大最小缩放比例</p>
    <va-image
      :zoom-ratio="0.2"
      :min-zoom-scale="0.5"
      :max-zoom-scale="2"
      src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg"
    />
    <h2 class="mt30 mb10">自定义预览层级</h2>
    <p class="mb10">
      通过 <code>zIndex</code> 指定预览遮罩层级（预览容器取该值 <code>+ 10</code>），未传入时由
      <code>ConfigProvider</code> 的 <code>baseZIndex</code> 统一分配
    </p>
    <va-space>
      <va-image src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/2.jpg" />
      <va-image src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/3.jpg" :z-index="3000" />
    </va-space>
    <h2 class="mt30 mb10">下载配置</h2>
    <p class="mb10">
      通过 <code>downloadOptions</code> 配置内置下载策略（<code>anchor</code> / <code>iframe</code>）与打开方式 （<code
        >_self</code
      >
      / <code>_blank</code>）。
    </p>
    <p class="mb10">
      下方示例强制 <code>anchor</code> 策略并设 <code>target="_blank"</code>，跨域下
      <code>download</code> 属性失效，点击后在新窗口打开图片。
    </p>
    <va-image album :src="images" :download-options="{ strategy: 'anchor', target: '_blank' }" loop />
    <h2 class="mt30 mb10">自定义下载</h2>
    <p class="mb10"
      >跨域图床（如设置 <code>X-Frame-Options</code> 拒绝 <code>iframe</code> 的 CDN）下载受限时，内置
      <code>downloadFile</code> 可能无法满足：可通过 <code>downloadOptions</code> 调整内置下载策略，或通过
      <code>customDownload</code> 提供完全自定义的下载方法。
    </p>
    <p class="mb10"> 下方示例演示了用 XHR + Blob 绕过<code>X-Frame-Options</code> 限制下载跨域图床图片 </p>
    <va-image album :src="images" :custom-download="customDownload" loop />
  </div>
</template>
<style lang="less" scoped>
.preview-txt {
  display: inline-block;
  font-size: 16px;
}
</style>
