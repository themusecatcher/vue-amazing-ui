<script setup lang="ts">
import pkg from '/package.json'
import { ref, computed } from 'vue'
import { routes } from '@/router'
import { useFps } from 'components/utils'
const { fps } = useFps()
const installItems = ref([
  {
    header: 'Install',
    content: `npm install vue-amazing-ui\n# or\npnpm add vue-amazing-ui\n# or\nyarn add vue-amazing-ui\n# or\nbun add vue-amazing-ui`
  }
])
// import.meta.glob 都支持以字符串形式导入文件，类似于 以字符串形式导入资源
const modules = import.meta.glob('../../../package.json', { eager: true })
const url = '../../../package.json'
/** 字符串类型对象 */
type Recordable<T = any> = Record<string, T>
const dependencies = (modules as Recordable)[url].dependencies
const devDependencies = (modules as Recordable)[url].devDependencies
console.log('dependencies', dependencies)
console.log('devDependencies', devDependencies)
const toolFunctions = [
  {
    name: 'dateFormat',
    description: '格式化日期时间字符串函数'
  },
  {
    name: 'formatNumber',
    description: '数字格式化函数'
  },
  {
    name: 'throttle',
    description: '节流函数'
  },
  {
    name: 'debounce',
    description: '防抖函数'
  },
  {
    name: 'transition',
    description: '按缓动曲线将响应式值从起始值逐帧过渡到目标值的工具函数'
  },
  {
    name: 'add',
    description: '消除 js 加减精度问题的加法函数'
  },
  {
    name: 'downloadFile',
    description:
      '下载文件并自定义文件名，内置同源 anchor 与跨域 iframe 双下载策略，未传文件名时，从文件地址中自动提取文件名称'
  },
  {
    name: 'useEventListener',
    description: '在调用时添加事件监听器，支持事件监听选项与事件类型推导，随组件卸载或 effectScope 停止自动移除'
  },
  {
    name: 'useMutationObserver',
    description: '使用 MutationObserver 观察 DOM 元素的变化'
  },
  {
    name: 'useScroll',
    description: '实时监测滚动位置、方向与边界状态'
  },
  {
    name: 'useFps',
    description: '实时监测浏览器刷新率 FPS'
  },
  {
    name: 'useMediaQuery',
    description: '使用媒体查询来判断当前环境是否符合指定的媒体查询条件'
  },
  {
    name: 'useResizeObserver',
    description: '使用 ResizeObserver 观察 DOM 元素尺寸变化'
  },
  {
    name: 'useSlotsExist',
    description: '监听给定名称或名称数组的插槽是否存在，支持监听单个插槽或一组插槽的存在'
  },
  {
    name: 'useOptionsSupported',
    description: '检查浏览器是否支持给定的事件监听器选项'
  },
  {
    name: 'getScrollParent',
    description: '向上查找元素最近的可滚动父元素函数'
  },
  {
    name: 'useScrollParent',
    description: '查询并监听最近可滚动父元素，响应视口 resize 的组合式函数'
  }
]
const functionItems = [
  {
    header: '以上工具函数 API 使用时直接引入即可:',
    content: `\<script setup lang="ts">
import {
  dateFormat,
  formatNumber,
  throttle,
  debounce,
  transition,
  add,
  downloadFile,
  useEventListener,
  useMutationObserver,
  useScroll,
  useFps,
  useMediaQuery,
  useResizeObserver,
  useSlotsExist,
  useOptionsSupported,
  getScrollParent,
  useScrollParent
} from 'vue-amazing-ui'
<\/script>`
  }
]
// 各分节独立绑定，操作任一用例不会联动其余用例
const usageActiveKey = ref(0)
const utilsActiveKey = ref(0)
// 路由 children 为「首页 + 全部组件演示页」，减去首页自身即为组件总数
const componentsTotal = computed(() => {
  return (routes[0].children as Array<any>).length - 1
})
function onOpenWindow() {
  // 打开一个新的窗口，并导航到指定的URL
  // const newWindow = window.open() // 在当前浏览器窗口中打开一个空的标签页
  // const newWindow = window.open('http://localhost:9000/back-top') // 在当前浏览器窗口中打开新的标签页
  // const newWindow = window.open('http://localhost:9000/back-top', 'Backtop') // 在当前浏览器窗口中打开新的标签页
  // 使用弹窗形式打开新的标签页，不指定 left，top 时，默认紧靠电脑桌面左上角
  const newWindow = window.open('http://localhost:9000/back-top', '_blank', 'popup,width=800,height=600')
  // newWindow?.resizeTo(800, 600)
  // newWindow?.moveTo(100, 100)
}
</script>
<template>
  <div>
    <va-space gap="small">
      <h1>Vue Amazing UI</h1>
      <va-tag color="#FC5404">{{ pkg.version }}</va-tag>
    </va-space>
    <br />
    <br />
    <va-tag color="purple">FPS：{{ fps }}</va-tag>
    <br />
    <br />
    <va-button type="primary" @click="onOpenWindow">Open New Window</va-button>
    <p class="demo-tip mt30 mb10"
      >组件库采用 <va-tag color="magenta">Vue@{{ devDependencies['vue'] }}</va-tag> +
      <va-tag color="magenta">TypeScript@{{ devDependencies['typescript'] }}</va-tag> +
      <va-tag color="magenta">Vite@{{ devDependencies['vite'] }}</va-tag> +
      <va-tag color="magenta">Less@{{ devDependencies['less'] }}</va-tag> 实现！
    </p>
    <p class="demo-tip mb10">
      目前共包含
      <va-tag color="magenta">{{ componentsTotal }}</va-tag>
      个基础
      <va-tag color="magenta">UI</va-tag>
      组件以及
      <va-tag color="magenta">{{ toolFunctions.length }}</va-tag>
      个工具函数，并且持续探索更新中...
    </p>
    <p class="demo-tip mb10"> 顺便一提，它们全都可以 <va-tag color="magenta">treeshaking</va-tag> </p>
    <p class="demo-tip mb10"> 主题可调，你只需提供一个主题色，剩下的都交给我 </p>
    <p class="demo-tip mb10">
      <va-tag color="magenta">Vue Amazing UI</va-tag> 全量使用 <va-tag color="magenta">TypeScript</va-tag> 编写，和你的
      <va-tag color="magenta">TypeScript</va-tag> 项目无缝衔接
    </p>
    <p class="demo-tip mb10"> 全部组件均采用单文件组件 <va-tag color="magenta">SFC</va-tag>，可独立使用 </p>
    <p class="demo-tip"> 开箱即用，不墨迹 </p>
    <h2 class="mt30 mb10">使用方式：</h2>
    <va-collapse lang="bash" :fontSize="16" :items="installItems" v-model:activeKey="usageActiveKey" copyable />
    <ul class="demo-list">
      <li class="demo-tip mb10 mt10">全局完整注册所有组件（不推荐）</li>
      <li class="demo-tip mb10 mt10">全局部分注册组件</li>
      <li class="demo-tip mb10 mt10">局部注册组件</li>
      <li class="demo-tip mb10 mt10">自动按需引入（强烈推荐）</li>
      <li class="demo-tip mb10">无需任何安装引入，直接使用单文件组件 <va-tag color="magenta">SFC</va-tag> </li>
    </ul>
    <h2 class="mt30">常用工具函数：</h2>
    <ul class="demo-list">
      <li class="demo-tip mb10" :class="{ mt10: index === 0 }" v-for="(func, index) in toolFunctions" :key="index">
        <va-tag color="geekblue">{{ func.name }}</va-tag>
        : {{ func.description }}
      </li>
    </ul>
    <va-collapse lang="vue" :fontSize="16" :items="functionItems" v-model:activeKey="utilsActiveKey" copyable />
    <va-descriptions class="mb10 mt30" title="生产环境依赖 (dependencies)" :column="{ md: 2, lg: 3, xl: 4 }">
      <va-descriptions-item
        :label="String(dependency)"
        v-for="(version, dependency) in pkg.dependencies"
        :key="dependency"
      >
        <va-tag color="volcano">{{ version }}</va-tag>
      </va-descriptions-item>
    </va-descriptions>
    <va-descriptions class="mb10 mt30" title="开发环境依赖 (devDependencies)" :column="{ md: 2, lg: 3, xl: 4 }">
      <va-descriptions-item
        :label="String(dependency)"
        v-for="(version, dependency) in pkg.devDependencies"
        :key="dependency"
      >
        <va-tag color="cyan">{{ version }}</va-tag>
      </va-descriptions-item>
    </va-descriptions>
  </div>
</template>
