<script setup lang="ts">
// 本页演示外壳刻意使用 `<va-space vertical>`，与 docs/guide/components/carousel.md 的 `<va-flex vertical>` 不同，
// 是既定例外：改动任何一侧都不要顺手同步另一侧（见 development/demo-doc-guide.md「表单与演示的纵向布局」）
import { ref, reactive, computed, watch } from 'vue'
import { LeftOutlined, RightOutlined } from '@ant-design/icons-vue'
import { TransitionPresets } from '@vueuse/core'
import type { EasingFunction } from '@vueuse/core'
import type { Carousel, CarouselEasingPreset, CarouselImage, CarouselProps } from 'vue-amazing-ui'
const images = ref<CarouselImage[]>([
  {
    name: 'image-1',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg',
    link: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg'
  },
  {
    name: 'image-2',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/2.jpg',
    link: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/2.jpg'
  },
  {
    name: 'image-3',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/3.jpg',
    link: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/3.jpg'
  },
  {
    name: 'image-4',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/4.jpg',
    link: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/4.jpg'
  },
  {
    name: 'image-5',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/5.jpg',
    link: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/5.jpg'
  },
  {
    name: 'image-6',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/6.jpg'
  },
  {
    name: 'image-7',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/7.jpg'
  },
  {
    name: 'image-8',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/8.jpg'
  },
  {
    name: 'image-9',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/9.jpg'
  }
])
const singleImage = ref<CarouselImage[]>([
  {
    name: 'image-1',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg'
  }
])
const showArrow = ref<boolean>(false)
const positionOptions = [
  {
    label: 'top',
    value: 'top'
  },
  {
    label: 'bottom',
    value: 'bottom'
  },
  {
    label: 'left',
    value: 'left'
  },
  {
    label: 'right',
    value: 'right'
  }
]
const dotPosition = ref<CarouselProps['dotPosition']>('top')
const effectOptions = [
  {
    label: 'slide',
    value: 'slide'
  },
  {
    label: 'fade',
    value: 'fade'
  }
]
const effect = ref<CarouselProps['effect']>('fade')
const triggerOptions = [
  {
    label: 'click',
    value: 'click'
  },
  {
    label: 'hover',
    value: 'hover'
  }
]
const dotTrigger = ref<CarouselProps['dotTrigger']>('hover')
const loop = ref<boolean>(true)
const initialIndex = ref<number>(3)
const controlledIndex = ref<number>(1)
const beforeChangeInfo = ref<string>('-')
const afterChangeInfo = ref<string>('-')
function onBeforeChange(from: number, to: number) {
  beforeChangeInfo.value = `${from} → ${to}`
}
function onAfterChange(current: number) {
  afterChangeInfo.value = `${current}`
}
const objectFitOptions = [
  {
    label: 'fill',
    value: 'fill'
  },
  {
    label: 'contain',
    value: 'contain'
  },
  {
    label: 'cover',
    value: 'cover'
  },
  {
    label: 'none',
    value: 'none'
  },
  {
    label: 'scale-down',
    value: 'scale-down'
  }
]
const objectFit = ref<CarouselProps['objectFit']>('fill')
const draggable = ref<boolean>(true)
const mousewheel = ref<boolean>(true)
function clickImage(image: CarouselImage) {
  console.log('image', image)
}
// slideFunction 的三种取值形式：缓动预设名 / 三次贝塞尔控制点数组 / 缓动函数
const slideEasingType = ref<'preset' | 'bezier' | 'function'>('preset')
const slideEasingTypeOptions = [
  { label: '缓动预设名', value: 'preset' },
  { label: '贝塞尔数组', value: 'bezier' },
  { label: '缓动函数', value: 'function' }
]
// 预设名派生自 @vueuse/core 的 TransitionPresets，随上游自动同步
const slideEasingPresetOptions = Object.keys(TransitionPresets).map((preset) => ({ label: preset, value: preset }))
const slideEasingPreset = ref<CarouselEasingPreset>('easeOutBack')
// 三次贝塞尔控制点：x1 / x2 需落在 [0, 1] 内，y1 / y2 可超出该区间以产生回弹过冲（如 back-out）
const slideEasingBezier = reactive({ x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 })
const bezierPointControls = [
  { key: 'x1', min: 0, max: 1 },
  { key: 'y1', min: -1, max: 2 },
  { key: 'x2', min: 0, max: 1 },
  { key: 'y2', min: -1, max: 2 }
] as const
/** 贝塞尔数组必须是四个有效数字：InputNumber 清空时会回传 null，此时不改写数组，输入框失焦后回滚显示 */
function updateBezierPoint(key: keyof typeof slideEasingBezier, value?: number | null) {
  if (value !== undefined && value !== null) {
    slideEasingBezier[key] = value
  }
}
/** 缓动函数形态示例：smoothstep，入参 t 为 0~1 的进度，返回缓动后的进度 */
const slideEasingFunction: EasingFunction = (t) => t * t * (3 - 2 * t)
const slideEasing = computed<CarouselProps['slideFunction']>(() => {
  const { x1, y1, x2, y2 } = slideEasingBezier
  if (slideEasingType.value === 'preset') {
    return slideEasingPreset.value
  }
  if (slideEasingType.value === 'function') {
    return slideEasingFunction
  }
  return [x1, y1, x2, y2]
})
// fadeFunction 的两种取值形式：四个贝塞尔控制点 / CSS transition-timing-function 写法
const fadeEasingType = ref<'bezier' | 'css'>('bezier')
const fadeEasingTypeOptions = [
  { label: '贝塞尔控制点', value: 'bezier' },
  { label: 'CSS 写法', value: 'css' }
]
const fadeEasing = computed<CarouselProps['fadeFunction']>(() =>
  fadeEasingType.value === 'bezier' ? [0.25, 0.1, 0.25, 1] : 'ease-in-out'
)
// 配置器的 fadeFunction 下拉项：CSS transition-timing-function 取值
const fadeFunctionOptions = [
  { label: 'ease', value: 'ease' },
  { label: 'linear', value: 'linear' },
  { label: 'ease-in-out', value: 'ease-in-out' },
  { label: 'cubic-bezier(0.4, 0, 0.2, 1)', value: 'cubic-bezier(0.4, 0, 0.2, 1)' },
  { label: 'steps(5, end)', value: 'steps(5, end)' }
]
const carousel = ref<InstanceType<typeof Carousel> | null>(null)
const toIndex = ref(1)
const currentIndex = ref(1)
function getCurrentIndex() {
  currentIndex.value = carousel.value?.getCurrentIndex() ?? currentIndex.value
}
const slideFunctionOptions = [
  { label: 'smooth', value: 'smooth' },
  { label: 'ease', value: 'ease' },
  { label: 'back-out', value: 'back-out' }
]
const slideFunctionMap: Record<string, [number, number, number, number]> = {
  smooth: [0.65, 0, 0.35, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'back-out': [0.34, 1.56, 0.64, 1]
}
const slideFunctionName = ref<string>('smooth')
const slideFunction = computed(() => slideFunctionMap[slideFunctionName.value])
/**
 * 配置器状态：字段顺序与组件 Props 定义顺序保持一致
 * height 在 Props 中为 number | string，此处收窄为 number，便于用 InputNumber 调节
 * fadeFunction 在 Props 中为 string | [number, number, number, number]，此处收窄为 string，便于用 Select 调节
 */
type CarouselConfigState = CarouselProps & { height: number; fadeFunction: string }
const state = reactive<CarouselConfigState>({
  width: 800,
  height: 450,
  autoplay: true,
  pauseOnMouseEnter: false,
  effect: 'slide',
  interval: 3000,
  loop: true,
  initialIndex: 1,
  currentIndex: 1,
  showArrow: true,
  arrowColor: '#FFF',
  arrowSize: 36,
  dots: true,
  dotSize: 10,
  dotColor: 'rgba(255, 255, 255, 0.3)',
  dotActiveColor: '#1677FF',
  dotPosition: 'bottom',
  dotTrigger: 'click',
  objectFit: 'fill',
  draggable: true,
  mousewheel: true,
  fadeDuration: 500,
  fadeFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
  slideDuration: 800
})
// width 输入框：纯数字按 px 处理转成 number（组件只对 number 补 px 单位），带单位 / 百分比则原样传递，留空回退组件默认值
const widthInput = computed({
  get: () => (state.width === undefined ? '' : String(state.width)),
  set: (value: string) => {
    const input = value.trim()
    if (!input) {
      state.width = undefined
      return
    }
    state.width = /^\d+(\.\d+)?$/.test(input) ? Number(input) : input
  }
})
/** height 输入框清空时不回写，避免组件回退到默认的 100vh 撑爆预览 */
function onHeightChange(value?: number) {
  if (value !== undefined) {
    state.height = value
  }
}
// initialIndex 仅在初始化时生效，变更时清空受控值，避免受控 currentIndex 抢占新的初始页
watch(
  () => state.initialIndex,
  () => {
    state.currentIndex = undefined
  }
)
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <p class="mb10">当焦点在 <code>Arrow</code> 或 <code>Dots</code> 上时，可以通过键盘上、下、左、右按键切换</p>
    <va-carousel :images="images" :width="800" :height="450" @click="clickImage" />
    <h2 class="mt30 mb10">箭头</h2>
    <va-space vertical>
      <va-space align="center"> showArrow: <va-switch v-model:value="showArrow" /> </va-space>
      <va-carousel :images="images" :width="800" :height="450" :show-arrow="showArrow" @click="clickImage" />
    </va-space>
    <h2 class="mt30 mb10">自动轮播</h2>
    <va-carousel :images="images" :width="800" :height="450" autoplay @click="clickImage" />
    <h2 class="mt30 mb10">指示点位置</h2>
    <va-space vertical>
      <va-radio-group :options="positionOptions" v-model:value="dotPosition" button button-style="solid" />
      <va-carousel :images="images" :width="800" :height="450" autoplay :dotPosition="dotPosition" />
    </va-space>
    <h2 class="mt30 mb10">垂直</h2>
    <va-carousel :images="images" :width="800" :height="450" autoplay dotPosition="right" />
    <h2 class="mt30 mb10">移入暂停</h2>
    <va-carousel :images="images" :width="800" :height="450" autoplay pause-on-mouse-enter dotPosition="right" />
    <h2 class="mt30 mb10">过渡效果</h2>
    <va-space vertical>
      <va-radio-group :options="effectOptions" v-model:value="effect" button button-style="solid" />
      <va-carousel :images="images" :width="800" :height="450" :effect="effect" :fade-duration="1500" />
    </va-space>
    <h2 class="mt30 mb10">鼠标经过指示点切换轮播图</h2>
    <va-space vertical>
      <va-radio-group :options="triggerOptions" v-model:value="dotTrigger" button button-style="solid" />
      <va-carousel :images="images" :width="800" :height="450" :dot-trigger="dotTrigger" />
    </va-space>
    <h2 class="mt30 mb10">自定义滑动动画</h2>
    <p class="mb10">
      <code>slideFunction</code> 支持缓动预设名、三次贝塞尔控制点数组与缓动函数，预设名与 <code>@vueuse/core</code> 的
      <a href="https://vueuse.org/core/useTransition/#usage" target="_blank"><code>TransitionPresets</code></a> 一致
    </p>
    <va-space vertical>
      <va-space>
        <va-radio-group :options="slideEasingTypeOptions" v-model:value="slideEasingType" button button-style="solid" />
        <va-select
          v-if="slideEasingType === 'preset'"
          :options="slideEasingPresetOptions"
          v-model:value="slideEasingPreset"
          width="200"
          show-search
        />
      </va-space>
      <va-space v-if="slideEasingType === 'bezier'" align="center">
        <template v-for="point in bezierPointControls" :key="point.key">
          <span>{{ point.key }}</span>
          <va-input-number
            :value="slideEasingBezier[point.key]"
            :min="point.min"
            :max="point.max"
            :step="0.01"
            @update:value="updateBezierPoint(point.key, $event)"
          />
        </template>
      </va-space>
      <p v-else-if="slideEasingType === 'function'"> 缓动函数：<code>t => t * t * (3 - 2 * t)</code> </p>
      <va-carousel :images="images" :width="800" :height="450" :slide-duration="800" :slide-function="slideEasing" />
    </va-space>
    <h2 class="mt30 mb10">自定义渐变动画</h2>
    <p class="mb10">
      <code>fadeFunction</code> 可传四个三次贝塞尔控制点（自动转为 CSS
      <a href="https://developer.mozilla.org/zh-CN/docs/Web/CSS/easing-function/cubic-bezier" target="_blank"
        ><code>cubic-bezier()</code></a
      >
      写法），也可直接传 CSS
      <a href="https://developer.mozilla.org/zh-CN/docs/Web/CSS/transition-timing-function" target="_blank"
        ><code>transition-timing-function</code></a
      >
      写法
    </p>
    <va-space vertical>
      <va-radio-group :options="fadeEasingTypeOptions" v-model:value="fadeEasingType" button button-style="solid" />
      <va-carousel
        :images="images"
        :width="800"
        :height="450"
        effect="fade"
        :fade-duration="1500"
        :fade-function="fadeEasing"
      />
    </va-space>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-carousel
      :images="images"
      :width="800"
      :height="450"
      arrow-color="#13C2C2"
      :arrow-size="48"
      dot-active-color="#13C2C2"
      :dot-style="{ backgroundColor: '#FFF' }"
      :dot-active-style="{ width: '25px', backgroundColor: 'gold' }"
      :spin-props="{ indicator: 'dot', color: '#13C2C2' }"
    />
    <h2 class="mt30 mb10">循环切换</h2>
    <p class="mb10"
      >关闭
      <code>loop</code> 后到达首尾时，该方向的切换（箭头、键盘、滚轮、拖拽、自动轮播）均失效，该方向的箭头同时置灰</p
    >
    <va-space vertical>
      <va-space align="center"> loop: <va-switch v-model:value="loop" /> </va-space>
      <va-carousel :images="images" :width="800" :height="450" :loop="loop" />
    </va-space>
    <h2 class="mt30 mb10">单张图片</h2>
    <p class="mb10">图片只有一张时不渲染箭头，也不会自动轮播或响应键盘、滚轮、拖拽切换（指示点仍显示）</p>
    <va-carousel :images="singleImage" :width="800" :height="450" />
    <h2 class="mt30 mb10">初始展示页</h2>
    <p class="mb10">通过 <code>initial-index</code> 指定初始展示的图片下标，仅在初始化时生效</p>
    <va-space vertical>
      <va-space align="center">
        initialIndex: <va-input-number :min="1" :max="images.length" v-model:value="initialIndex" />
      </va-space>
      <va-carousel :key="initialIndex" :images="images" :width="800" :height="450" :initial-index="initialIndex" />
    </va-space>
    <h2 class="mt30 mb10">受控当前页</h2>
    <p class="mb10">
      通过 <code>v-model:current-index</code> 双向绑定当前页：外部改值即可跳转，点击指示点或箭头切换也会实时回写
    </p>
    <va-space vertical>
      <va-space align="center">
        当前页：<va-input-number :min="1" :max="images.length" v-model:value="controlledIndex" />
        <va-button @click="controlledIndex = 1">跳转到第 1 张</va-button>
        <va-button @click="controlledIndex = images.length">跳转到最后一张</va-button>
      </va-space>
      <va-carousel v-model:current-index="controlledIndex" :images="images" :width="800" :height="450" />
    </va-space>
    <h2 class="mt30 mb10">切换回调</h2>
    <p class="mb10"><code>beforeChange</code> 在切换开始时触发，<code>afterChange</code> 在切换结束后触发</p>
    <va-space vertical>
      <va-space align="center"> 最近一次： {{ beforeChangeInfo }} / {{ afterChangeInfo }} </va-space>
      <va-carousel
        :images="images"
        :width="800"
        :height="450"
        @before-change="onBeforeChange"
        @after-change="onAfterChange"
      />
    </va-space>
    <h2 class="mt30 mb10">图片填充方式</h2>
    <p class="mb10">与 CSS 同名属性一致，默认 <code>fill</code> 拉伸填满容器</p>
    <va-space vertical>
      <va-space align="center">
        objectFit: <va-select :options="objectFitOptions" v-model:value="objectFit" style="width: 160px" />
      </va-space>
      <va-carousel :images="images" :width="800" :height="450" :object-fit="objectFit" />
    </va-space>
    <h2 class="mt30 mb10">拖拽切换</h2>
    <p class="mb10">
      开启 <code>draggable</code> 后支持鼠标与触摸拖拽，位移超过容器宽度一半或速度超过 <code>0.4px/ms</code> 即翻页
    </p>
    <va-space vertical>
      <va-space align="center"> draggable: <va-switch v-model:value="draggable" /> </va-space>
      <va-carousel :images="images" :width="800" :height="450" :draggable="draggable" />
    </va-space>
    <h2 class="mt30 mb10">滚轮切换</h2>
    <p class="mb10">开启 <code>mousewheel</code> 后滚轮切换，单次滚动量需超过 <code>10</code></p>
    <va-space vertical>
      <va-space align="center"> mousewheel: <va-switch v-model:value="mousewheel" /> </va-space>
      <va-carousel :images="images" :width="800" :height="450" :mousewheel="mousewheel" />
    </va-space>
    <h2 class="mt30 mb10">自定义箭头</h2>
    <p class="mb10">
      通过 <code>prevArrow</code>、<code>nextArrow</code> 插槽自定义箭头，插槽内容仅负责外观，点击切换由组件接管
    </p>
    <va-carousel :images="images" :width="800" :height="450">
      <template #prevArrow="{ isPrevDisabled }">
        <span class="custom-arrow" :class="{ 'custom-arrow-disabled': isPrevDisabled }">
          <LeftOutlined />
        </span>
      </template>
      <template #nextArrow="{ isNextDisabled }">
        <span class="custom-arrow" :class="{ 'custom-arrow-disabled': isNextDisabled }">
          <RightOutlined />
        </span>
      </template>
    </va-carousel>
    <h2 class="mt30 mb10">自定义指示点</h2>
    <p class="mb10">通过 <code>dots</code> 插槽自定义指示点，需自行调用 <code>to(n)</code> 切换</p>
    <va-carousel :images="images" :width="800" :height="450">
      <template #dots="{ to, total, currentIndex }">
        <span
          class="custom-dot"
          :class="{ 'custom-dot-active': n === currentIndex }"
          v-for="n in total"
          :key="n"
          @click="to(n)"
        ></span>
      </template>
    </va-carousel>
    <h2 class="mt30 mb10">使用 Methods</h2>
    <va-space vertical>
      <va-space>
        <va-input-number :min="1" :max="images.length" v-model:value="toIndex" />
        <va-button @click="carousel?.to(toIndex)">跳转到</va-button>
        <va-button @click="carousel?.to(toIndex, true)">跳转到（无动画）</va-button>
        <va-button @click="carousel?.prev()">前一页</va-button>
        <va-button @click="carousel?.next()">后一页</va-button>
        <va-button @click="getCurrentIndex">获取当前页：{{ currentIndex }}</va-button>
      </va-space>
      <va-carousel ref="carousel" :images="images" :width="800" :height="450" />
    </va-space>
    <h2 class="mt30 mb10">轮播图配置器</h2>
    <p class="mb10">currentIndex 为受控属性，留空时由组件自行维护当前页，设置后进入受控模式</p>
    <va-flex gap="large" vertical>
      <va-row :gutter="[24, 12]">
        <va-col :span="6">
          <va-flex gap="small" vertical>
            width：<va-input v-model:value="widthInput" placeholder="800 / 100% / 80vw" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            height：
            <va-input-number :value="state.height" :min="100" :max="800" :step="10" @update:value="onHeightChange" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> autoplay：<va-switch v-model:value="state.autoplay" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            pauseOnMouseEnter：<va-switch v-model:value="state.pauseOnMouseEnter" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            effect：<va-radio-group :options="effectOptions" v-model:value="state.effect" button button-style="solid" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            interval：<va-slider v-model:value="state.interval" :min="100" :step="10" :max="10000" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> loop：<va-switch v-model:value="state.loop" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            initialIndex：<va-input-number :min="1" :max="images.length" v-model:value="state.initialIndex" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            currentIndex：<va-input-number :min="1" :max="images.length" v-model:value="state.currentIndex" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> showArrow：<va-switch v-model:value="state.showArrow" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical> arrowColor：<va-color-picker v-model:value="state.arrowColor" /> </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical> arrowSize：<va-slider v-model:value="state.arrowSize" :min="1" /> </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> dots：<va-switch v-model:value="state.dots" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            dotSize：<va-slider v-model:value="state.dotSize" :min="4" :max="64" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical> dotColor：<va-color-picker v-model:value="state.dotColor" /> </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            dotActiveColor：<va-color-picker v-model:value="state.dotActiveColor" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            dotPosition：
            <va-select :options="positionOptions" v-model:value="state.dotPosition" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            dotTrigger：
            <va-radio-group :options="triggerOptions" v-model:value="state.dotTrigger" button button-style="solid" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            objectFit：<va-select :options="objectFitOptions" v-model:value="state.objectFit" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> draggable：<va-switch v-model:value="state.draggable" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> mousewheel：<va-switch v-model:value="state.mousewheel" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            fadeDuration：<va-slider v-model:value="state.fadeDuration" :min="100" :step="10" :max="10000" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            fadeFunction：<va-select :options="fadeFunctionOptions" v-model:value="state.fadeFunction" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            slideDuration：<va-slider v-model:value="state.slideDuration" :min="100" :step="10" :max="10000" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            slideFunction：<va-select :options="slideFunctionOptions" v-model:value="slideFunctionName" />
          </va-flex>
        </va-col>
      </va-row>
      <va-carousel
        :key="state.initialIndex"
        v-model:current-index="state.currentIndex"
        :images="images"
        :spin-props="{ indicator: 'dot', color: '#13C2C2' }"
        :slide-function="slideFunction"
        v-bind="state"
      />
    </va-flex>
  </div>
</template>
<style lang="less" scoped>
.custom-arrow {
  color: #fff;
  font-size: 30px;
  line-height: 1;
  opacity: 0.72;
  /* 图标是 inline SVG，text-shadow 对它不生效，需用 drop-shadow 沿轮廓生成柔和外晕 */
  filter: drop-shadow(0 0 6px rgba(0, 0, 0, 0.32));
  transition: opacity 0.3s;
  &:not(.custom-arrow-disabled):hover {
    opacity: 1;
  }
}
.custom-arrow-disabled {
  opacity: 0.32;
}
.custom-dot {
  display: inline-block;
  width: 24px;
  height: 6px;
  border-radius: 3px;
  background-color: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: background-color 0.3s;
}
.custom-dot-active {
  background-color: #1677ff;
}
</style>
