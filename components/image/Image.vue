<script setup lang="ts">
import { computed, ref, watchEffect, nextTick } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import Space, { type SpaceProps } from 'components/space'
import Spin, { type SpinProps } from 'components/spin'
import { add, downloadFile, getImageName, useZIndex, FLOATING_LAYER_Z_INDEX } from 'components/utils'
export interface Image {
  src: string // 图像地址
  name?: string // 图像名称，未设置时自动从图像地址 src 中提取
}

export interface Props {
  src?: string | Image[] // 图像地址或图像地址数组
  name?: string // 图像名称，未设置时自动从图像地址 src 中提取
  width?: string | number | (string | number)[] // 图像宽度，单位 px
  height?: string | number | (string | number)[] // 图像高度，单位 px
  disabled?: boolean // 是否禁用图像预览
  bordered?: boolean // 是否显示边框
  fit?: 'contain' | 'fill' | 'cover' | 'none' | 'scale-down' // 图片在容器内的的适应类型
  preview?: string // 预览文本
  previewImageStyle?: CSSProperties // 自定义预览图片时 img 元素的样式
  zIndex?: number // 预览遮罩层级，预览容器取该值 + 10；不传时由 ConfigProvider 的 baseZIndex 分配（默认遮罩 1070 / 预览 1080）
  spaceProps?: SpaceProps // Space 组件属性配置，用于配置多张展示图片时的排列方式
  spinProps?: SpinProps // Spin 组件属性配置，用于配置图片加载中样式
  previewSpinProps?: SpinProps // Spin 组件属性配置，用于配置预览图片加载中样式
  zoomRatio?: number // 每次缩放比率
  minZoomScale?: number // 最小缩放比例
  maxZoomScale?: number // 最大缩放比例
  resetOnDbclick?: boolean // 缩放移动旋转图片后，是否可以双击还原
  draggable?: boolean // 是否可以拖动图片
  loop?: boolean // 是否可以循环切换图片
  album?: boolean // 是否相册模式，即从一张展示图片点开相册
  downloadOptions?: {
    target?: '_self' | '_blank' // 打开方式
    strategy?: 'auto' | 'anchor' | 'iframe' // 下载策略
  } // 图片下载配置，透传给内置 downloadFile 的第三个参数 options；默认 auto 策略（同源 anchor / 跨域 iframe）
  customDownload?: (url: string, fileName?: string) => void | Promise<void> // 自定义下载方法，提供时优先于内置 downloadFile，用于解决跨域图床下载受限等内置策略无法满足的场景
}
export interface ImageSlots {
  preview?: () => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  src: undefined,
  name: undefined,
  width: 100,
  height: 100,
  disabled: false,
  bordered: true,
  fit: 'contain',
  preview: '预览',
  previewImageStyle: () => ({}),
  zIndex: undefined,
  spaceProps: () => ({}),
  spinProps: () => ({}),
  previewSpinProps: () => ({}),
  zoomRatio: 0.1,
  minZoomScale: 0.1,
  maxZoomScale: 10,
  resetOnDbclick: true,
  draggable: false,
  loop: false,
  album: false,
  downloadOptions: undefined,
  customDownload: undefined
})
defineSlots<ImageSlots>()
const images = ref<Image[]>([]) // 图片数组
const previewRef = ref<HTMLElement | null>(null) // 预览 DOM 引用
const previewIndex = ref<number>(0) // 当前预览的图片索引
const showPreview = ref<boolean>(false) // 是否显示预览
const imagesRef = ref<HTMLImageElement[]>([]) // 图片 DOM 引用
const imagesCompleted = ref<boolean[]>([]) // 图片是否加载完成
// 层级：ConfigProvider 传入 baseZIndex 时按「后出现者在上」自增分配，未传则沿用默认层级
// （遮罩 1070 / 预览 1080）；本层需连续占用 2 段
// 领取 / 归还由「出现」驱动（allocateOnMount: false）：未打开预览时不占槽位、预览关闭即归还，
// 使层级数值随「同时可见的浮层数」增长（与 Modal / Select / Message 等持层组件同一不变量）
const {
  zIndex: layerZIndex,
  allocate: allocateZIndex,
  release: releaseZIndex
} = useZIndex(FLOATING_LAYER_Z_INDEX.image, 2, { allocateOnMount: false })
// 显式 zIndex 优先级最高（与 Modal / Dialog / Drawer 等浮层组件一致）
const previewZIndex = computed(() => props.zIndex ?? layerZIndex.value)
// 每次「出现」重新领取层级、隐藏即归还（未注入管理器时均为空操作）
watchEffect(() => {
  if (showPreview.value) {
    allocateZIndex()
  } else {
    releaseZIndex()
  }
})
const previewImagesRef = ref<HTMLImageElement[]>([]) // 预览图片 DOM 引用
const previewCompleted = ref<boolean[]>([]) // 预览图片是否加载完成
const rotate = ref<number>(0) // 预览图片旋转角度
const scale = ref<number>(1) // 缩放比例
const swapX = ref<number>(1) // 水平镜像数值符号
const swapY = ref<number>(1) // 垂直镜像数值符号
const sourceX = ref<number>(0) // 拖动开始时位置
const sourceY = ref<number>(0) // 拖动开始时位置
const dragX = ref<number>(0) // 拖动横向距离
const dragY = ref<number>(0) // 拖动纵向距离
const sourceDragX = ref<number>(0) // 鼠标按下时图片的X轴偏移量
const sourceDragY = ref<number>(0) // 鼠标按下时图片的Y轴偏移量
const top = ref<number>(0) // 图片上边缘距浏览器窗口上边界的距离
const bottom = ref<number>(0) // 图片下边缘距浏览器窗口上边界的距离
const right = ref<number>(0) // 图片右边缘距浏览器窗口左边界的距离
const left = ref<number>(0) // 图片左边缘距浏览器窗口左边界的距离
const viewportWidth = ref<number>(0) // 视口宽度
const viewportHeight = ref<number>(0) // 视口高度
const imageAmount = computed(() => {
  return images.value.length
})
const dragTransitionDuration = computed(() => {
  return props.draggable ? '100ms' : '200ms'
})
watchEffect(() => {
  images.value = getImages()
})
function getImages(): Image[] {
  if (Array.isArray(props.src)) {
    return props.src
  } else {
    return [
      {
        src: props.src || '',
        name: props.name
      }
    ]
  }
}
/** 图片加载完成 */
function onImageLoaded(index: number): void {
  imagesCompleted.value[index] = true
}
/** 预览图片加载完成（例如相册模式，可在预览中切换到未加载完成的图片） */
function onPreviewLoaded(index: number): void {
  previewCompleted.value[index] = true
}
function getImageSize(size: string | number | (string | number)[], index: number): string {
  if (Array.isArray(size)) {
    if (typeof size[index] === 'number') {
      return `${size[index]}px`
    }
    return size[index]
  } else {
    if (typeof size === 'number') {
      return `${size}px`
    }
    return size
  }
}
/** 使用键盘切换图片 */
function onKeyboard(e: KeyboardEvent): void {
  if (showPreview.value && imageAmount.value > 1) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      onSwitchLeft()
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      onSwitchRight()
    }
  }
}
/** 预览 */
async function onPreview(index: number): Promise<void> {
  scale.value = 1
  rotate.value = 0
  dragX.value = 0
  dragY.value = 0
  previewCompleted.value = []
  showPreview.value = true
  previewIndex.value = index
  await nextTick()
  previewRef.value?.focus()
}
defineExpose({
  preview: onPreview
})
/** 关闭 */
function onClose(): void {
  showPreview.value = false
}
/** 下载 */
function onDownload(): void {
  const image = images.value[previewIndex.value]
  // 提供自定义下载方法时优先使用，绕开内置下载方法
  if (props.customDownload) {
    props.customDownload(image.src, getImageName(image))
    return
  }
  // 未自定义时走内置 downloadFile，透传下载配置
  downloadFile(image.src, getImageName(image), props.downloadOptions)
}
/** 放大 */
function onZoomin(): void {
  if (scale.value + props.zoomRatio > props.maxZoomScale) {
    scale.value = props.maxZoomScale
  } else {
    scale.value = add(scale.value, props.zoomRatio)
  }
}
/** 缩小 */
function onZoomout(): void {
  if (scale.value - props.zoomRatio < props.minZoomScale) {
    scale.value = props.minZoomScale
  } else {
    scale.value = add(scale.value, -props.zoomRatio)
  }
}
/** 重置图片为初始状态 */
function onResetOrigin(): void {
  scale.value = 1
  swapX.value = 1
  swapY.value = 1
  rotate.value = 0
  dragX.value = 0
  dragY.value = 0
}
/** 顺时针旋转 */
function onClockwiseRotate(): void {
  rotate.value += 90
}
/** 逆时针旋转 */
function onAnticlockwiseRotate(): void {
  rotate.value -= 90
}
/** 水平镜像 */
function onHorizontalMirror(): void {
  swapX.value *= -1
}
/** 垂直镜像 */
function onVerticalMirror(): void {
  swapY.value *= -1
}
/** 鼠标滚轮缩放 */
function onWheel(e: WheelEvent) {
  // e.preventDefault() // 禁止浏览器捕获滑动事件
  const scrollZoom = e.deltaY * props.zoomRatio * 0.1 // 滚轮的纵向滚动量
  if (scale.value === props.minZoomScale && scrollZoom > 0) {
    return
  }
  if (scale.value === props.maxZoomScale && scrollZoom < 0) {
    return
  }
  if (scale.value - scrollZoom < props.minZoomScale) {
    scale.value = props.minZoomScale
  } else if (scale.value - scrollZoom > props.maxZoomScale) {
    scale.value = props.maxZoomScale
  } else {
    scale.value = add(scale.value, -scrollZoom)
  }
}
function handlePointerDown(e: PointerEvent) {
  // event.preventDefault() // 消除拖动元素时的阴影
  if (!e.target) return
  const el = e.target // 当前点击的元素
  const imageRect = (el as Element).getBoundingClientRect()
  top.value = imageRect.top // 图片上边缘距浏览器窗口上边界的距离
  bottom.value = imageRect.bottom // 图片下边缘距浏览器窗口上边界的距离
  right.value = imageRect.right // 图片右边缘距浏览器窗口左边界的距离
  left.value = imageRect.left // 图片左边缘距浏览器窗口左边界的距离
  viewportWidth.value = window.innerWidth // 视口宽度
  viewportHeight.value = window.innerHeight // 视口高度
  sourceX.value = e.clientX // 指针按下时相对于视口左边缘的X坐标
  sourceY.value = e.clientY // 指针按下时相对于视口上边缘的Y坐标
  sourceDragX.value = dragX.value // 指针按下时图片的X轴偏移量
  sourceDragY.value = dragY.value // 指针按下时图片的Y轴偏移量
  // 捕获指针，确保即使移出元素也能继续跟踪
  ;(el as HTMLElement).setPointerCapture(e.pointerId)
  document.addEventListener('pointermove', handlePointerMove)
  document.addEventListener('pointerup', handlePointerUp)
  document.addEventListener('pointercancel', handlePointerUp)
  handlePointerMove(e)
}
function handlePointerMove(e: PointerEvent) {
  // e.clientX 返回事件被触发时指针相对于浏览器可视窗口的水平坐标
  dragX.value = sourceDragX.value + e.clientX - sourceX.value
  dragY.value = sourceDragY.value + e.clientY - sourceY.value
}
function handlePointerUp() {
  if (props.draggable) {
    if (dragX.value > sourceDragX.value + viewportWidth.value - right.value) {
      // 溢出视口右边缘
      dragX.value = sourceDragX.value + viewportWidth.value - right.value
    }
    if (dragX.value < sourceDragX.value - left.value) {
      // 溢出视口左边缘
      dragX.value = sourceDragX.value - left.value
    }
    if (dragY.value > sourceDragY.value + viewportHeight.value - bottom.value) {
      // 溢出视口下边缘
      dragY.value = sourceDragY.value + viewportHeight.value - bottom.value
    }
    if (dragY.value < sourceDragY.value - top.value) {
      // 溢出视口上边缘
      dragY.value = sourceDragY.value - top.value
    }
  } else {
    dragX.value = 0
    dragY.value = 0
  }
  document.removeEventListener('pointermove', handlePointerMove)
  document.removeEventListener('pointerup', handlePointerUp)
  document.removeEventListener('pointercancel', handlePointerUp)
}
/** 切换到上一张 */
function onSwitchLeft(): void {
  if (props.loop) {
    previewIndex.value = (previewIndex.value - 1 + imageAmount.value) % imageAmount.value
  } else {
    if (previewIndex.value > 0) {
      previewIndex.value--
    }
  }
  onResetOrigin()
}
/** 切换到下一张 */
function onSwitchRight(): void {
  if (props.loop) {
    previewIndex.value = (previewIndex.value + 1) % imageAmount.value
  } else {
    if (previewIndex.value < imageAmount.value - 1) {
      previewIndex.value++
    }
  }
  onResetOrigin()
}
</script>
<template>
  <div class="va-image-wrap" :style="``">
    <Space gap="small" v-bind="spaceProps">
      <div
        v-for="(image, index) in images"
        :key="index"
        v-show="!album || (album && index === 0)"
        class="va-image-container"
        :class="{
          'va-image-bordered': bordered,
          'va-image-hover-mask': !disabled && (imagesCompleted[index] || imagesRef[index]?.naturalWidth)
        }"
        :style="`width: ${getImageSize(props.width, index)}; height: ${getImageSize(props.height, index)};`"
      >
        <Spin
          :spinning="!(imagesCompleted[index] || imagesRef[index]?.naturalWidth)"
          color="var(--va-cp-image-primary-color, var(--va-primary-color))"
          indicator="dynamic-circle"
          size="small"
          v-bind="spinProps"
        >
          <img
            ref="imagesRef"
            class="va-image-item"
            :style="`object-fit: ${fit};`"
            @load="onImageLoaded(index)"
            :src="image.src"
            :alt="getImageName(image)"
          />
        </Spin>
        <div v-if="!disabled" class="va-image-mask" @click="onPreview(index)">
          <div class="va-image-mask-info">
            <svg
              class="va-image-eye-svg"
              focusable="false"
              data-icon="eye"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M942.2 486.2C847.4 286.5 704.1 186 512 186c-192.2 0-335.4 100.5-430.2 300.3a60.3 60.3 0 000 51.5C176.6 737.5 319.9 838 512 838c192.2 0 335.4-100.5 430.2-300.3 7.7-16.2 7.7-35 0-51.5zM512 766c-161.3 0-279.4-81.8-362.7-254C232.6 339.8 350.7 258 512 258c161.3 0 279.4 81.8 362.7 254C791.5 684.2 673.4 766 512 766zm-4-430c-97.2 0-176 78.8-176 176s78.8 176 176 176 176-78.8 176-176-78.8-176-176-176zm0 288c-61.9 0-112-50.1-112-112s50.1-112 112-112 112 50.1 112 112-50.1 112-112 112z"
              ></path>
            </svg>
            <p class="va-image-mask-pre">
              <slot name="preview">{{ preview }}</slot>
            </p>
          </div>
        </div>
      </div>
    </Space>
    <Transition
      name="va-image-fade"
      enter-from-class="va-image-fade-enter"
      enter-active-class="va-image-fade-enter"
      enter-to-class="va-image-fade-enter va-image-fade-enter-active"
      leave-from-class="va-image-fade-leave"
      leave-active-class="va-image-fade-leave va-image-fade-leave-active"
      leave-to-class="va-image-fade-leave va-image-fade-leave-active"
    >
      <div v-show="showPreview" class="va-image-preview-mask" :style="{ zIndex: previewZIndex }"></div>
    </Transition>
    <Transition
      name="va-image-zoom"
      enter-from-class="va-image-zoom-enter"
      enter-active-class="va-image-zoom-enter"
      enter-to-class="va-image-zoom-enter va-image-zoom-enter-active"
      leave-from-class="va-image-zoom-leave"
      leave-active-class="va-image-zoom-leave va-image-zoom-leave-active"
      leave-to-class="va-image-zoom-leave va-image-zoom-leave-active"
    >
      <div
        v-show="showPreview"
        ref="previewRef"
        class="va-image-preview-container"
        :style="{ zIndex: previewZIndex + 10 }"
        tabindex="-1"
        @click.self="onClose"
        @wheel.prevent="onWheel"
        @keydown="onKeyboard"
        @keydown.esc="onClose"
      >
        <div class="va-image-preview-body">
          <div class="va-image-preview-operations">
            <a
              class="va-image-preview-name"
              :href="images[previewIndex].src"
              target="_blank"
              :title="getImageName(images[previewIndex])"
            >
              {{ getImageName(images[previewIndex]) }}
            </a>
            <p class="va-image-preview-progress" v-show="Array.isArray(src)"
              >{{ previewIndex + 1 }} / {{ imageAmount }}</p
            >
            <div class="va-image-preview-operation" title="关闭" @click="onClose">
              <svg
                class="va-image-icon-svg"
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
            </div>
            <div
              class="va-image-preview-operation"
              :class="{ 'va-image-operation-disabled': scale === maxZoomScale }"
              title="下载"
              @click="onDownload"
            >
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="download"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M505.7 661a8 8 0 0012.6 0l112-141.7c4.1-5.2.4-12.9-6.3-12.9h-74.1V168c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v338.3H400c-6.7 0-10.4 7.7-6.3 12.9l112 141.8zM878 626h-60c-4.4 0-8 3.6-8 8v154H214V634c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v198c0 17.7 14.3 32 32 32h684c17.7 0 32-14.3 32-32V634c0-4.4-3.6-8-8-8z"
                ></path>
              </svg>
            </div>
            <div
              class="va-image-preview-operation"
              :class="{ 'va-image-operation-disabled': scale === maxZoomScale }"
              title="放大"
              @click="onZoomin"
            >
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="zoom-in"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M637 443H519V309c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v134H325c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h118v134c0 4.4 3.6 8 8 8h60c4.4 0 8-3.6 8-8V519h118c4.4 0 8-3.6 8-8v-60c0-4.4-3.6-8-8-8zm284 424L775 721c122.1-148.9 113.6-369.5-26-509-148-148.1-388.4-148.1-537 0-148.1 148.6-148.1 389 0 537 139.5 139.6 360.1 148.1 509 26l146 146c3.2 2.8 8.3 2.8 11 0l43-43c2.8-2.7 2.8-7.8 0-11zM696 696c-118.8 118.7-311.2 118.7-430 0-118.7-118.8-118.7-311.2 0-430 118.8-118.7 311.2-118.7 430 0 118.7 118.8 118.7 311.2 0 430z"
                ></path>
              </svg>
            </div>
            <div
              class="va-image-preview-operation"
              :class="{ 'va-image-operation-disabled': scale === minZoomScale }"
              title="缩小"
              @click="onZoomout"
            >
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="zoom-out"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M637 443H325c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h312c4.4 0 8-3.6 8-8v-60c0-4.4-3.6-8-8-8zm284 424L775 721c122.1-148.9 113.6-369.5-26-509-148-148.1-388.4-148.1-537 0-148.1 148.6-148.1 389 0 537 139.5 139.6 360.1 148.1 509 26l146 146c3.2 2.8 8.3 2.8 11 0l43-43c2.8-2.7 2.8-7.8 0-11zM696 696c-118.8 118.7-311.2 118.7-430 0-118.7-118.8-118.7-311.2 0-430 118.8-118.7 311.2-118.7 430 0 118.7 118.8 118.7 311.2 0 430z"
                ></path>
              </svg>
            </div>
            <div class="va-image-preview-operation" title="还原" @click="onResetOrigin">
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="expand"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M342 88H120c-17.7 0-32 14.3-32 32v224c0 8.8 7.2 16 16 16h48c8.8 0 16-7.2 16-16V168h174c8.8 0 16-7.2 16-16v-48c0-8.8-7.2-16-16-16zm578 576h-48c-8.8 0-16 7.2-16 16v176H682c-8.8 0-16 7.2-16 16v48c0 8.8 7.2 16 16 16h222c17.7 0 32-14.3 32-32V680c0-8.8-7.2-16-16-16zM342 856H168V680c0-8.8-7.2-16-16-16h-48c-8.8 0-16 7.2-16 16v224c0 17.7 14.3 32 32 32h222c8.8 0 16-7.2 16-16v-48c0-8.8-7.2-16-16-16zM904 88H682c-8.8 0-16 7.2-16 16v48c0 8.8 7.2 16 16 16h174v176c0 8.8 7.2 16 16 16h48c8.8 0 16-7.2 16-16V120c0-17.7-14.3-32-32-32z"
                ></path>
              </svg>
            </div>
            <div class="va-image-preview-operation" title="向右旋转" @click="onClockwiseRotate">
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="rotate-right"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M480.5 251.2c13-1.6 25.9-2.4 38.8-2.5v63.9c0 6.5 7.5 10.1 12.6 6.1L660 217.6c4-3.2 4-9.2 0-12.3l-128-101c-5.1-4-12.6-.4-12.6 6.1l-.2 64c-118.6.5-235.8 53.4-314.6 154.2A399.75 399.75 0 00123.5 631h74.9c-.9-5.3-1.7-10.7-2.4-16.1-5.1-42.1-2.1-84.1 8.9-124.8 11.4-42.2 31-81.1 58.1-115.8 27.2-34.7 60.3-63.2 98.4-84.3 37-20.6 76.9-33.6 119.1-38.8z"
                ></path>
                <path
                  d="M880 418H352c-17.7 0-32 14.3-32 32v414c0 17.7 14.3 32 32 32h528c17.7 0 32-14.3 32-32V450c0-17.7-14.3-32-32-32zm-44 402H396V494h440v326z"
                ></path>
              </svg>
            </div>
            <div class="va-image-preview-operation" title="向左旋转" @click="onAnticlockwiseRotate">
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="rotate-left"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M672 418H144c-17.7 0-32 14.3-32 32v414c0 17.7 14.3 32 32 32h528c17.7 0 32-14.3 32-32V450c0-17.7-14.3-32-32-32zm-44 402H188V494h440v326z"
                ></path>
                <path
                  d="M819.3 328.5c-78.8-100.7-196-153.6-314.6-154.2l-.2-64c0-6.5-7.6-10.1-12.6-6.1l-128 101c-4 3.1-3.9 9.1 0 12.3L492 318.6c5.1 4 12.7.4 12.6-6.1v-63.9c12.9.1 25.9.9 38.8 2.5 42.1 5.2 82.1 18.2 119 38.7 38.1 21.2 71.2 49.7 98.4 84.3 27.1 34.7 46.7 73.7 58.1 115.8a325.95 325.95 0 016.5 140.9h74.9c14.8-103.6-11.3-213-81-302.3z"
                ></path>
              </svg>
            </div>
            <div class="va-image-preview-operation" title="水平镜像" @click="onHorizontalMirror">
              <svg
                class="va-image-icon-svg"
                focusable="false"
                data-icon="swap"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M847.9 592H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h605.2L612.9 851c-4.1 5.2-.4 13 6.3 13h72.5c4.9 0 9.5-2.2 12.6-6.1l168.8-214.1c16.5-21 1.6-51.8-25.2-51.8zM872 356H266.8l144.3-183c4.1-5.2.4-13-6.3-13h-72.5c-4.9 0-9.5 2.2-12.6 6.1L150.9 380.2c-16.5 21-1.6 51.8 25.1 51.8h696c4.4 0 8-3.6 8-8v-60c0-4.4-3.6-8-8-8z"
                ></path>
              </svg>
            </div>
            <div class="va-image-preview-operation" title="垂直镜像" @click="onVerticalMirror">
              <svg
                class="va-image-icon-svg"
                style="transform: rotate(90deg)"
                focusable="false"
                data-icon="swap"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M847.9 592H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h605.2L612.9 851c-4.1 5.2-.4 13 6.3 13h72.5c4.9 0 9.5-2.2 12.6-6.1l168.8-214.1c16.5-21 1.6-51.8-25.2-51.8zM872 356H266.8l144.3-183c4.1-5.2.4-13-6.3-13h-72.5c-4.9 0-9.5 2.2-12.6 6.1L150.9 380.2c-16.5 21-1.6 51.8 25.1 51.8h696c4.4 0 8-3.6 8-8v-60c0-4.4-3.6-8-8-8z"
                ></path>
              </svg>
            </div>
          </div>
          <template v-if="showPreview">
            <div
              v-for="(image, index) in images"
              :key="index"
              v-show="previewIndex === index"
              class="va-image-preview-image-container"
              :style="`--image-drag-transition-duration: ${dragTransitionDuration}; transform: translate3d(${dragX}px, ${dragY}px, 0px);`"
            >
              <Spin
                :spinning="!previewCompleted[index]"
                color="var(--va-cp-image-primary-color, var(--va-primary-color))"
                indicator="dynamic-circle"
                v-bind="previewSpinProps"
              >
                <img
                  ref="previewImagesRef"
                  class="va-image-preview-image"
                  :style="[
                    previewImageStyle,
                    `transform: scale3d(${swapX * scale}, ${swapY * scale}, 1) rotate(${rotate}deg);`
                  ]"
                  @load="onPreviewLoaded(index)"
                  :src="image.src"
                  :alt="getImageName(image)"
                  @pointerdown.prevent="handlePointerDown"
                  @dblclick="resetOnDbclick ? onResetOrigin() : () => false"
                />
              </Spin>
            </div>
          </template>
          <template v-if="imageAmount > 1">
            <div
              class="va-image-switch-left"
              :class="{ 'va-image-switch-disabled': previewIndex === 0 && !loop }"
              @click="onSwitchLeft"
            >
              <svg
                class="va-image-switch-svg"
                focusable="false"
                data-icon="left"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M724 218.3V141c0-6.7-7.7-10.4-12.9-6.3L260.3 486.8a31.86 31.86 0 000 50.3l450.8 352.1c5.3 4.1 12.9.4 12.9-6.3v-77.3c0-4.9-2.3-9.6-6.1-12.6l-360-281 360-281.1c3.8-3 6.1-7.7 6.1-12.6z"
                ></path>
              </svg>
            </div>
            <div
              class="va-image-switch-right"
              :class="{ 'va-image-switch-disabled': previewIndex === imageAmount - 1 && !loop }"
              @click="onSwitchRight"
            >
              <svg
                class="va-image-switch-svg"
                focusable="false"
                data-icon="right"
                width="1em"
                height="1em"
                fill="currentColor"
                aria-hidden="true"
                viewBox="64 64 896 896"
              >
                <path
                  d="M765.7 486.8L314.9 134.7A7.97 7.97 0 00302 141v77.3c0 4.9 2.3 9.6 6.1 12.6l360 281.1-360 281.1c-3.9 3-6.1 7.7-6.1 12.6V883c0 6.7 7.7 10.4 12.9 6.3l450.8-352.1a31.96 31.96 0 000-50.4z"
                ></path>
              </svg>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>
<style lang="less">
.va-image-fade-enter {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
  opacity: 0;
  animation-timing-function: linear;
}
.va-image-fade-enter-active {
  animation-name: va-image-fade-in;
  animation-play-state: running;
  @keyframes va-image-fade-in {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
}
.va-image-fade-leave {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
  animation-timing-function: linear;
}
.va-image-fade-leave-active {
  animation-name: va-image-fade-out;
  animation-play-state: running;
  pointer-events: none;
  @keyframes va-image-fade-out {
    0% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
}
.va-image-zoom-enter {
  transform: scale(0);
  opacity: 0;
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-timing-function: cubic-bezier(0.08, 0.82, 0.17, 1);
  animation-play-state: paused;
}
.va-image-zoom-enter-active {
  animation-name: va-image-zoom-in;
  animation-play-state: running;
  @keyframes va-image-zoom-in {
    0% {
      transform: scale(0.2);
      opacity: 0;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
}
.va-image-zoom-leave {
  animation-duration: 0.2s;
  animation-fill-mode: both;
  animation-play-state: paused;
  animation-timing-function: cubic-bezier(0.78, 0.14, 0.15, 0.86);
}
.va-image-zoom-leave-active {
  animation-name: va-image-zoom-out;
  animation-play-state: running;
  pointer-events: none;
  @keyframes va-image-zoom-out {
    0% {
      transform: scale(1);
    }
    100% {
      transform: scale(0.2);
      opacity: 0;
    }
  }
}

.va-image-wrap {
  display: inline-block;
  .va-image-hover-mask {
    &:hover {
      .va-image-mask {
        opacity: 1;
        pointer-events: auto;
      }
    }
  }
  .va-image-container {
    position: relative;
    display: inline-block;
    vertical-align: top;
    border-radius: 8px;
    overflow: hidden;
    .va-image-item {
      display: inline-block;
      width: 100%;
      height: 100%;
      vertical-align: bottom;
    }
    .va-image-mask {
      /* top right bottom left 简写为 inset: 0 */
      /* insert 无论元素的书写模式、行内方向和文本朝向如何，其所定义的都不是逻辑偏移而是实体偏移 */
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--va-text-color-solid);
      background: rgba(0, 0, 0, 0.5);
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s;
      .va-image-mask-info {
        display: inline-flex;
        align-items: center;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        padding: 0 4px;
        .va-image-eye-svg {
          margin-right: 4px;
          font-size: 14px;
          color: var(--va-text-color-solid);
        }
        .va-image-mask-pre {
          display: inline-block;
          margin: 0;
          color: var(--va-text-color-solid);
        }
      }
    }
  }
  .va-image-bordered {
    border: 1px solid var(--va-border-color);
  }
  .va-image-preview-mask {
    position: fixed;
    inset: 0;
    /* 默认层级与 useZIndex 的回退值一致；ConfigProvider 传入 baseZIndex 时由内联样式覆盖 */
    z-index: 1070;
    height: 100%;
    background-color: var(--va-mask-color);
  }
  .va-image-preview-container {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    overflow: auto;
    outline: none;
    /* 默认层级为预览层（遮罩 +10）；ConfigProvider 传入 baseZIndex 时由内联样式覆盖 */
    z-index: 1080;
    height: 100%;
    text-align: center;
    .va-image-preview-body {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      .va-image-preview-operations {
        position: fixed;
        width: 100%;
        z-index: 9;
        display: flex;
        flex-direction: row-reverse;
        align-items: center;
        background: rgba(0, 0, 0, 0.1);
        height: 42px;
        pointer-events: auto;
        .va-image-preview-name {
          position: absolute;
          left: 12px;
          font-size: 14px;
          color: var(--va-text-color-solid);
          text-decoration: none;
          line-height: 1.57;
          max-width: calc(50% - 60px);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: color 0.3s;
          &:hover {
            color: var(--va-cp-image-primary-color, var(--va-primary-color));
          }
        }
        .va-image-preview-progress {
          position: absolute;
          left: 50%;
          margin: 0;
          transform: translateX(-50%);
          font-size: 14px;
          color: var(--va-text-color-solid);
          line-height: 1.57;
        }
        .va-image-preview-operation {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 42px;
          height: 42px;
          padding: 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s;
          &:not(:last-child) {
            margin-left: 12px;
          }
          &:hover {
            background: var(--va-text-color-disabled);
          }
          .va-image-icon-svg {
            font-size: 18px;
            color: var(--va-text-color-solid);
          }
        }
        .va-image-operation-disabled {
          color: rgba(255, 255, 255, 0.25);
          pointer-events: none;
          .va-image-icon-svg {
            color: rgba(255, 255, 255, 0.25);
          }
        }
      }
      .va-image-preview-image-container {
        position: absolute;
        z-index: 3;
        inset: 0;
        transition: transform var(--image-drag-transition-duration) cubic-bezier(0.215, 0.61, 0.355, 1) 0s;
        .va-spin-content {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .va-image-preview-image {
          display: inline-block;
          vertical-align: middle;
          max-width: 100%;
          max-height: 100vh;
          cursor: grab;
          transition: transform 0.3s cubic-bezier(0.215, 0.61, 0.355, 1) 0s;
          user-select: none;
          pointer-events: auto;
          touch-action: none;
        }
      }
      .va-image-switch-left {
        left: 12px;
        position: fixed;
        top: 50%;
        /* 预览层操作按钮：位于预览内容之上 +1 */
        z-index: 1081;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        margin-top: -20px;
        color: var(--va-text-color-solid);
        background: rgba(0, 0, 0, 0.1);
        border-radius: 50%;
        transform: translateY(-50%);
        cursor: pointer;
        transition: all 0.3s;
        pointer-events: auto;
        user-select: none;
        &:hover {
          background: rgba(0, 0, 0, 0.2);
        }
        .va-image-switch-svg {
          font-size: 18px;
          color: var(--va-text-color-solid);
        }
      }
      .va-image-switch-right {
        right: 12px;
        position: fixed;
        top: 50%;
        /* 预览层操作按钮：位于预览内容之上 +1 */
        z-index: 1081;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        margin-top: -20px;
        color: var(--va-text-color-solid);
        background: rgba(0, 0, 0, 0.1);
        border-radius: 50%;
        transform: translateY(-50%);
        cursor: pointer;
        transition: all 0.3s;
        pointer-events: auto;
        &:hover {
          background: rgba(0, 0, 0, 0.2);
        }
        .va-image-switch-svg {
          font-size: 18px;
          color: var(--va-text-color-solid);
        }
      }
      .va-image-switch-disabled {
        color: rgba(255, 255, 255, 0.25);
        background: transparent;
        cursor: not-allowed;
        &:hover {
          background: transparent;
        }
        .va-image-switch-svg {
          color: rgba(255, 255, 255, 0.25);
        }
      }
    }
  }
}
</style>
