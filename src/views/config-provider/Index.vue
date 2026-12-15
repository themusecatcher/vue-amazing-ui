<script setup lang="ts">
import { ref, computed, h, onUnmounted } from 'vue'
import {
  AppstoreOutlined,
  CalendarOutlined,
  CommentOutlined,
  InboxOutlined,
  MailOutlined,
  MessageOutlined,
  MinusOutlined,
  PlusOutlined,
  SettingOutlined
} from '@ant-design/icons-vue'
import { createDiscreteApi } from 'vue-amazing-ui'
import type {
  ConfigProviderProps,
  ConfigProviderTheme,
  CarouselImage,
  CascaderOption,
  ItemType,
  LoadingBarApi,
  MenuKey,
  MessageApi,
  ModalApi,
  NotificationApi,
  SelectOption,
  SegmentedOption,
  StepsItem,
  TableColumn,
  TextScrollItem,
  ThemeMode,
  TimelineItemProps,
  UploadFileType
} from 'vue-amazing-ui'
// 暗色模式演示默认展示暗色，便于直观对比两套默认表
const mode = ref<ThemeMode>('dark')
const modeOptions: SegmentedOption[] = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'Auto', value: 'auto' }
]
const primaryColor = ref<string>('#ff6900')
const commonPrimaryColor = ref<string>('#1677ff')
const scopePrimaryColor = ref<string>('#18a058')
const linkPrimaryColor = ref<string>('#1677ff')
// 「所有组件一起变色」补充的 6 个主色消费点：Badge / Tag / GradientText / TimePicker / Timeline / Table
const themeTimeValue = ref<number | null>(null)
const themeTimelineItems: TimelineItemProps[] = [
  { content: 'Create a services site 2023-05-24' },
  { content: 'Solve initial network problems 2023-05-24', color: 'blue' }
]
const themeTableColumns: TableColumn[] = [
  {
    title: 'Name',
    dataIndex: 'name',
    sorter: (a: Record<string, unknown>, b: Record<string, unknown>) =>
      String(a.name ?? '').localeCompare(String(b.name ?? ''))
  },
  { title: 'Age', dataIndex: 'age' }
]
const themeTableData: Record<string, unknown>[] = [
  { key: '1', name: 'Alice', age: 32 },
  { key: '2', name: 'Bob', age: 28 }
]
const theme = computed<ConfigProviderTheme>(() => ({
  seed: {
    primary: commonPrimaryColor.value
  }
}))
const overrideEnabled = ref<boolean>(false)
// 运行期切换用的两个主题预设：仅换种子，其余颜色由派生函数统一生成
const themeWithoutOverride: ConfigProviderTheme = {
  seed: {
    primary: '#1677ff'
  }
}
const themeWithOverride: ConfigProviderTheme = {
  seed: {
    primary: '#18a058'
  }
}
const overrideTheme = computed<ConfigProviderTheme>(() =>
  overrideEnabled.value ? themeWithOverride : themeWithoutOverride
)
const autoCompleteValue = ref<string>('')
const autoCompleteOptions = ref<string[]>([])
const checkboxChecked = ref<boolean>(false)
const cardDate = ref<number>(Date.now())
const dateValue = ref<number>(Date.now())
// 各分节独立绑定，操作任一用例不会联动其余用例
const seedInputValue = ref<string>('')
const modeInputValue = ref<string>('')
const inputNumberValue = ref<number>(3)
const inputSearchValue = ref<string>('')
// 这三处刻意用组件形态 + @ready 取实例：useMessage() / useModal() / useNotification() 命中的是入口 App.vue 的 Provider，
// 弹层挂在 <body> 上只跟随页面级主题；只有组件形态落在本段 ConfigProvider 作用域内，才能演示「改种子 → 弹层同步换色」
const messageRef = ref<MessageApi>()
const modalRef = ref<ModalApi>()
const notificationRef = ref<NotificationApi>()
const cardRef = ref<HTMLDivElement>()
// 局部加载条挂载到 cardRef 容器，通过 <va-loading-bar-provider> 的 @ready 取到该作用域内的 api
const localLoadingBar = ref<LoadingBarApi>()
const page = ref<number>(1)
const radioChecked = ref<boolean>(false)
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
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/4.jpg'
  },
  {
    name: 'image-5',
    src: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/5.jpg'
  }
])
// 种子换色用例的菜单：深色皮肤的三层表面（根列表 / 浮层面板 / 内联子菜单）都取种子派生的品牌色暗底
const seedMenuOpenKeys = ref<MenuKey[]>(['sub1'])
const seedMenuSelectedKeys = ref<MenuKey[]>(['3'])
const seedMenuItems = ref<ItemType[]>([
  { key: '1', icon: () => h(MailOutlined), label: 'Navigation One' },
  { key: '2', icon: () => h(CalendarOutlined), label: 'Navigation Two' },
  {
    key: 'sub1',
    icon: () => h(AppstoreOutlined),
    label: 'Navigation Three',
    children: [
      { key: '3', label: 'Option 3' },
      { key: '4', label: 'Option 4' },
      {
        key: 'sub1-2',
        label: 'Submenu',
        children: [
          { key: '5', label: 'Option 5' },
          { key: '6', label: 'Option 6' }
        ]
      }
    ]
  },
  {
    key: 'sub2',
    icon: () => h(SettingOutlined),
    label: 'Navigation Four',
    children: [
      { key: '7', label: 'Option 7' },
      { key: '8', label: 'Option 8' }
    ]
  },
  { key: '9', icon: () => h(InboxOutlined), label: 'Navigation Five' }
])
const cascaderOptions: CascaderOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      {
        value: 'hangzhou',
        label: '杭州',
        children: [
          { value: 'xihu', label: '西湖' },
          { value: 'xiasha', label: '下沙' }
        ]
      },
      {
        value: 'ningbo',
        label: '宁波',
        children: [
          { value: 'yinzhou', label: '鄞州' },
          { value: 'beilun', label: '北仑' }
        ]
      }
    ]
  },
  {
    value: 'jiangsu',
    label: '江苏',
    children: [
      {
        value: 'nanjing',
        label: '南京',
        children: [
          { value: 'zhonghuamen', label: '中华门' },
          { value: 'xuanwu', label: '玄武' }
        ]
      },
      {
        value: 'wuxi',
        label: '无锡',
        children: [
          { value: 'jiangyin', label: '江阴' },
          { value: 'yixing', label: '宜兴' }
        ]
      }
    ]
  }
]
const cascaderValue = ref<(string | number)[]>(['zhejiang', 'hangzhou', 'xihu'])
const selectOptions = ref<SelectOption[]>([
  {
    label: '北京市',
    value: 1
  },
  {
    label: '上海市',
    value: 2
  },
  {
    label: '纽约市',
    value: 3
  },
  {
    label: '旧金山',
    value: 4
  },
  {
    label: '布宜诺斯艾利斯',
    value: 5
  },
  {
    label: '伊斯坦布尔',
    value: 6
  },
  {
    label: '拜占庭',
    value: 7
  },
  {
    label: '君士坦丁堡',
    value: 8
  }
])
const selectedValue = ref<number>(5)
const percent = ref<number>(80)
const sliderValue = ref<number>(50)
const stepsItems = ref<StepsItem[]>([
  {
    title: 'Step 1',
    description: 'description 1'
  },
  {
    title: 'Step 2',
    description: 'description 2'
  },
  {
    title: 'Step 3',
    description: 'description 3'
  }
])
const current = ref<number>(2)
const seedSwitchChecked = ref<boolean>(false)
const modeSwitchChecked = ref<boolean>(false)
const darkSelectValue = ref<number>(1)
const darkSelectOptions: SelectOption[] = [
  { label: 'Option 1', value: 1 },
  { label: 'Option 2', value: 2 },
  { label: 'Option 3', value: 3 }
]
const darkPage = ref<number>(1)
const activeKey = ref<string>('1')
const textareaValue = ref<string>('')
const scrollItems = ref<TextScrollItem[]>([
  {
    title: '美国作家杰罗姆·大卫·塞林格创作的唯一一部长篇小说',
    href: 'https://themusecatcher.blog.csdn.net',
    target: '_blank'
  },
  {
    title: '《麦田里的守望者》首次出版于1951年',
    href: 'https://themusecatcher.blog.csdn.net',
    target: '_blank'
  },
  {
    title: '塞林格将故事的起止局限于16岁的中学生霍尔顿·考尔菲德从离开学校到纽约游荡的三天时间内'
  },
  {
    title: '并借鉴了意识流天马行空的写作方法，充分探索了一个十几岁少年的内心世界',
    href: 'https://themusecatcher.blog.csdn.net',
    target: '_blank'
  },
  {
    title: '愤怒与焦虑是此书的两大主题，主人公的经历和思想在青少年中引起强烈共鸣',
    href: 'https://themusecatcher.blog.csdn.net',
    target: '_blank'
  }
])
const fileList = ref<UploadFileType[]>([
  {
    name: '1.jpg',
    url: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg'
  },
  {
    name: 'Markdown.pdf',
    url: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/Markdown.pdf'
  }
])
function onAutoCompleteSearch(searchText: string) {
  // 模拟远程搜索：根据输入动态生成联想选项
  autoCompleteOptions.value = !searchText
    ? []
    : [searchText, `${searchText}${searchText}`, `${searchText}${searchText}${searchText}`]
}
function onIncrease(scale: number) {
  const res = percent.value + scale
  if (res > 100) {
    percent.value = 100
  } else {
    percent.value = res
  }
}
function onDecline(scale: number) {
  const res = percent.value - scale
  if (res < 0) {
    percent.value = 0
  } else {
    percent.value = res
  }
}
// 离散实例 A：不传 configProviderProps，浮层挂在 body，CSS 变量从 <html> 继承，自动跟随主应用主题
const {
  message: discreteMessage,
  notification: discreteNotification,
  modal: discreteModal,
  dispose: disposeInherited
} = createDiscreteApi(['message', 'notification', 'modal'])
// 离散实例 B：传 configProviderProps.theme，浮层自带该作用域的令牌（不经 <html>），可独立换肤；
// 传 computed 时浮层随取色实时更新，不需要销毁重建实例
const discreteCustomPrimary = ref<string>('#eb2f96')
const discreteCustomConfig = computed<ConfigProviderProps>(() => ({
  theme: { seed: { primary: discreteCustomPrimary.value } }
}))
const {
  message: discreteCustomMessage,
  notification: discreteCustomNotification,
  modal: discreteCustomModal,
  dispose: disposeCustom
} = createDiscreteApi(['message', 'notification', 'modal'], {
  configProviderProps: discreteCustomConfig
})
// 离散实例是独立应用，离开页面必须显式销毁，否则其容器与浮层会一直挂在 body 上
onUnmounted(() => {
  disposeInherited()
  disposeCustom()
})
function onDiscreteMessage() {
  discreteMessage.info('Discrete Message 继承主应用主题变量')
}
function onDiscreteNotification() {
  discreteNotification.info({
    title: 'Discrete Notification',
    content: '主题变量继承自 <html>'
  })
}
function onDiscreteModal() {
  discreteModal.info({
    title: 'Discrete Modal',
    content: '主题变量继承自 <html>'
  })
}
function onDiscreteCustomMessage() {
  discreteCustomMessage.info('Discrete Message 使用 configProviderProps.theme 自定义主题')
}
function onDiscreteCustomNotification() {
  discreteCustomNotification.info({
    title: 'Discrete Notification',
    content: '主题令牌由 configProviderProps.theme 提供'
  })
}
function onDiscreteCustomModal() {
  discreteCustomModal.info({
    title: 'Discrete Modal',
    content: '主题令牌由 configProviderProps.theme 提供'
  })
}
// 浮层层级自动分配：弹窗内嵌套 Tooltip / Select
const layerModalOpen = ref<boolean>(false)
const layerSelectedValue = ref<number>(1)
// 语义色：success / warning / error / info 与主色走同一套色阶映射
const seedSuccess = ref<string>('#52c41a')
const seedWarning = ref<string>('#faad14')
const seedError = ref<string>('#ff4d4f')
// info 未传时复用 primary 的三件套；显式传入后独立派生（链接色也取 info）
const seedInfo = ref<string>('#1677ff')
const seedTheme = computed<ConfigProviderTheme>(() => ({
  seed: {
    success: seedSuccess.value,
    warning: seedWarning.value,
    error: seedError.value,
    info: seedInfo.value
  }
}))
// 组件级主色：同一个主色可以一次配置多个组件，各自派生悬停 / 按下 / 浅底
const componentPrimary = ref<string>('#18a058')
const componentTheme = computed<ConfigProviderTheme>(() => ({
  components: {
    Button: { primaryColor: componentPrimary.value },
    Slider: { primaryColor: componentPrimary.value },
    Progress: { primaryColor: componentPrimary.value }
  }
}))
// 组件令牌：纯 CSS 变量覆盖单个视觉面，不经过 Provider；整组覆盖才不会有「悬停跳回默认色」
const tokenStyle: Record<string, string> = {
  '--va-button-primary-color': '#722ed1',
  '--va-button-primary-color-hover': '#9254de',
  '--va-button-primary-color-active': '#531dab',
  '--va-slider-track-color': '#722ed1',
  '--va-slider-track-color-hover': '#9254de',
  // 滑块光环是独立令牌，只改轨道会让手柄停在默认主色
  '--va-slider-handle-shadow-color': '#722ed1',
  '--va-slider-handle-shadow-color-hover-focus': '#9254de'
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">配置面：从全局到实例</h2>
    <p class="mb10">
      自上而下，作用范围依次收窄。种子是派生整套色阶的起点色，派生出的 42 个 CSS 变量由组件读取，因此换肤不重建组件；
      四层冲突时按普通 CSS 级联处理。
    </p>
    <va-descriptions class="mb10" :column="1" bordered>
      <va-descriptions-item label="theme.seed">7 个颜色种子（主色 / 语义色 / 中性色），一次换整套</va-descriptions-item>
      <va-descriptions-item label="theme.mode">light / dark / auto，浅色与暗色共用同一组种子</va-descriptions-item>
      <va-descriptions-item label="theme.components"
        >只换某个组件的整套主色，悬停 / 按下 / 浅底 / 描边自动派生</va-descriptions-item
      >
      <va-descriptions-item label="组件令牌 --va-*"
        >只换某个组件的单个视觉面，纯 CSS、写在任意祖先即可</va-descriptions-item
      >
    </va-descriptions>
    <h2 class="mt30 mb10">种子换色：全组件联动</h2>
    <p class="mb10">
      只修改种子 <code>seed.primary</code> 一个值，<code>40</code> 个消费主色的组件同步换色，无需逐组件传色。
    </p>
    <!--
      用默认包裹元素形态（abstract: false）演示：本站 <html> 已被 App.vue 的应用级主题占用，
      abstract: true 只由最外层实例写入，内层再传既没有承载变量的节点、也不会写 <html>，主题会整体失效。
      包裹元素内的 Teleport 浮层（下拉、弹窗、消息）由边界转发自带当前令牌，同样一并跟随
    -->
    <va-config-provider :theme="{ seed: { primary: primaryColor } }">
      <va-card width="70%" title="修改主题色，以下组件配色实时联动">
        <va-space align="center">
          <span>primary:</span>
          <!-- 主题种子只接受不透明色：关闭 alpha 通道，避免拖拽后输出 #rrggbbaa 让种子失效 -->
          <va-color-picker style="width: 200px" v-model:value="primaryColor" :show-alpha="false" />
        </va-space>
        <div class="theme-swatches mt10">
          <span class="theme-swatch">
            <i class="swatch swatch-primary"></i>
            <code>--va-primary-color</code>
          </span>
          <span class="theme-swatch">
            <i class="swatch swatch-primary-hover"></i>
            <code>--va-primary-color-hover</code>
          </span>
          <span class="theme-swatch">
            <i class="swatch swatch-primary-active"></i>
            <code>--va-primary-color-active</code>
          </span>
          <span class="theme-swatch">
            <i class="swatch swatch-primary-bg"></i>
            <code>--va-primary-bg-color</code>
          </span>
          <span class="theme-swatch">
            <i class="swatch swatch-primary-border"></i>
            <code>--va-primary-border-color</code>
          </span>
          <span class="theme-swatch">
            <i class="swatch swatch-link"></i>
            <code>--va-link-color</code>
          </span>
        </div>
        <p class="theme-tip mt10">
          上排色块取的就是本作用域真实写入的变量（不是写死的示例色）。改一个种子只重算 15 个变量：主色 6（含上排 5
          个色块与主色文字）+ info 3 + 链接 3（末位色块，取 info，本例未单独传 info 故与主色同值）+ 焦点环 1 +
          深色皮肤底色 2（只被 <code>Menu</code> 的 <code>theme="dark"</code> 消费，故不单独占色块），其余 27
          个连值都不变。
        </p>
      </va-card>
      <br />
      <br />
      <va-flex vertical>
        <va-space align="center">
          <va-alert style="width: 200px" message="Info Text" type="info" show-icon />
          <va-auto-complete
            :width="200"
            v-model:value="autoCompleteValue"
            :options="autoCompleteOptions"
            placeholder="输入以远程搜索"
            @search="onAutoCompleteSearch"
          />
          <va-back-top />
          <va-button type="primary">Primary Button</va-button>
          <va-cascader v-model:value="cascaderValue" :options="cascaderOptions" />
          <va-checkbox v-model:checked="checkboxChecked">Checkbox</va-checkbox>
          <va-color-picker :width="200" />
          <va-date-picker v-model:value="dateValue" format="yyyy-MM-dd" placeholder="请选择日期" />
          <va-input :width="200" v-model:value="seedInputValue" placeholder="please input" />
          <va-input-number :width="120" v-model:value="inputNumberValue" placeholder="please input" />
          <va-input-search
            :width="200"
            v-model:value="inputSearchValue"
            :search-props="{ type: 'primary' }"
            placeholder="input search"
          />
          <va-button type="primary" @click="messageRef?.info('This is an info message')">Show Message</va-button>
          <va-message @ready="messageRef = $event" />
          <va-button
            type="primary"
            @click="modalRef?.info({ title: 'This is an info modal', content: 'Some descriptions ...' })"
            >Show Modal</va-button
          >
          <va-modal @ready="modalRef = $event" />
          <va-button
            type="primary"
            @click="notificationRef?.info({ title: 'Notification Title', content: 'This is a normal notification' })"
            >Show Notification</va-button
          >
          <va-notification @ready="notificationRef = $event" />
          <va-popconfirm title="Custom Theme" description="There will have some descriptions ..." icon="info">
            <va-button type="primary">Show Confirm</va-button>
          </va-popconfirm>
          <va-radio v-model:checked="radioChecked">Radio</va-radio>
          <va-select :options="selectOptions" v-model:value="selectedValue" />
          <va-switch v-model:value="seedSwitchChecked" />
          <va-textarea :width="360" v-model:value="textareaValue" placeholder="custom theme textarea" />
          <va-image src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg" />
        </va-space>
        <va-space align="center">
          <va-badge :value="5">
            <va-avatar shape="square" size="large" />
          </va-badge>
          <va-tag color="processing">Processing</va-tag>
          <va-gradient-text>Gradient Text</va-gradient-text>
          <va-time-picker v-model:value="themeTimeValue" placeholder="请选择时间" />
          <va-timeline>
            <va-timeline-item v-for="(item, index) in themeTimelineItems" :key="index" v-bind="item" />
          </va-timeline>
        </va-space>
        <va-card width="50%">
          <va-table :columns="themeTableColumns" :data-source="themeTableData" :show-pagination="false" size="small" />
        </va-card>
        <va-calendar v-model:value="cardDate" display="card" />
        <va-carousel style="margin-left: 0" :images="images" :width="800" :height="450" />
        <va-card width="50%">
          <va-menu
            v-model:openKeys="seedMenuOpenKeys"
            v-model:selectedKeys="seedMenuSelectedKeys"
            style="width: 256px"
            mode="inline"
            theme="dark"
            :items="seedMenuItems"
          />
        </va-card>
        <va-card width="50%" style="height: 300px; transform: translate(0)">
          <va-float-button type="primary" :right="96">
            <template #icon>
              <MessageOutlined />
            </template>
          </va-float-button>
          <va-float-button type="primary" shape="square">
            <template #icon>
              <CommentOutlined />
            </template>
          </va-float-button>
        </va-card>
        <!-- 就地演示：to / container-style 只能由局部 Provider 声明，加载条才会取本段种子的令牌（全局实例挂在 body，取页面级主色） -->
        <div
          style="
            position: relative;
            width: 50%;
            padding: 48px 36px;
            overflow: hidden;
            border: 1px solid var(--va-border-color);
            border-radius: 4px;
          "
        >
          <div ref="cardRef" style="position: absolute; inset: 0; pointer-events: none"></div>
          <va-loading-bar-provider
            :container-style="{ position: 'absolute' }"
            :to="cardRef"
            @ready="localLoadingBar = $event"
          >
            <va-space>
              <va-button type="primary" @click="localLoadingBar?.start()">Start</va-button>
              <va-button @click="localLoadingBar?.finish()">Finish</va-button>
              <va-button type="danger" @click="localLoadingBar?.error()">Error</va-button>
            </va-space>
          </va-loading-bar-provider>
        </div>
        <va-card width="50%">
          <va-pagination v-model:page="page" :total="500" show-quick-jumper />
        </va-card>
        <va-card width="50%">
          <va-flex vertical>
            <va-progress :percent="percent" />
            <va-space align="center">
              <va-progress type="circle" :percent="percent" />
              <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
              <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
            </va-space>
          </va-flex>
        </va-card>
        <va-card width="50%">
          <va-slider v-model:value="sliderValue" />
        </va-card>
        <va-card width="50%">
          <va-flex style="height: 60px">
            <va-spin spinning />
            <va-spin spinning indicator="dot-wheel" />
            <va-spin spinning indicator="line-wheel" />
            <va-spin spinning :spin-circle-percent="50" indicator="ring-circle" />
            <va-spin spinning :spin-circle-percent="50" indicator="ring-rail" />
            <va-spin spinning indicator="dynamic-circle" />
            <va-spin spinning indicator="magic-ring" />
          </va-flex>
        </va-card>
        <va-card width="50%">
          <va-steps :items="stepsItems" v-model:current="current" />
        </va-card>
        <va-swiper
          style="margin-left: 0"
          :images="images"
          :width="800"
          :height="450"
          :speed="800"
          :pagination="{
            dynamicBullets: true,
            clickable: true
          }"
        />
        <va-card width="50%">
          <va-tabs v-model:active-key="activeKey">
            <va-tab-pane key="1" tab="Tab 1">Content of Tab Pane 1</va-tab-pane>
            <va-tab-pane key="2" tab="Tab 2">Content of Tab Pane 2</va-tab-pane>
            <va-tab-pane key="3" tab="Tab 3">Content of Tab Pane 3</va-tab-pane>
          </va-tabs>
        </va-card>
        <va-text-scroll :items="scrollItems" />
        <va-upload v-model:fileList="fileList" />
      </va-flex>
    </va-config-provider>
    <ul class="mt10 mb10">
      <li class="mb10"
        >色块与下方组件读取同一组 <code>CSS</code> 变量：二者位于同一 Provider
        作用域，不存在第二份色值，因此始终同步；</li
      >
      <li class="mb10"
        >示例覆盖全部 40 个消费主色的组件；<code>Table</code> 排序箭头、<code>Badge</code> 计数底、<code>Timeline</code>
        的 <code>blue</code> 圆点、<code>GradientText</code> 渐变端点均取自种子（点击表头可见）；</li
      >
      <li class="mb10"
        ><code>Tag</code> 的 processing 预设取主色，success / warning / error 取语义色（见「语义种子」）；其余 13
        个命名色为组件自有色板，与种子无关；</li
      >
      <li class="mb10"
        >深色皮肤（如 <code>Menu</code> 的
        <code>theme="dark"</code>）底色取种子派生的品牌色暗底：改主色时根列表、浮层面板与内联子菜单一起换；
      </li>
      <li>组件样式只消费 <code>var(--va-*)</code>，不参与换色计算：切换种子不会重建组件，也不会触发重渲染。</li>
    </ul>
    <h2 class="mt30 mb10">语义种子：success / warning / error / info</h2>
    <p class="mb10">
      <code>seed</code> 的 <code>success</code> / <code>warning</code> / <code>error</code> / <code>info</code> 与
      <code>primary</code> 共用同一套色阶规则：修改单个色值，Alert / Tag / 危险按钮的常态 / 浅底 / 描边同步更新。
    </p>
    <va-flex vertical>
      <va-space align="center">
        <span>success:</span>
        <va-color-picker style="width: 160px" v-model:value="seedSuccess" :show-alpha="false" />
        <span>warning:</span>
        <va-color-picker style="width: 160px" v-model:value="seedWarning" :show-alpha="false" />
      </va-space>
      <va-space align="center">
        <span>error:</span>
        <va-color-picker style="width: 160px" v-model:value="seedError" :show-alpha="false" />
        <span>info:</span>
        <va-color-picker style="width: 160px" v-model:value="seedInfo" :show-alpha="false" />
      </va-space>
      <va-config-provider :abstract="false" :theme="seedTheme">
        <va-flex vertical>
          <va-space align="center">
            <va-alert style="width: 180px" type="success" message="Success" show-icon />
            <va-alert style="width: 180px" type="warning" message="Warning" show-icon />
            <va-alert style="width: 180px" type="error" message="Error" show-icon />
            <va-alert style="width: 180px" type="info" message="Info" show-icon />
          </va-space>
          <va-space align="center">
            <va-button type="danger">Danger</va-button>
            <va-tag color="success">Success</va-tag>
            <va-tag color="warning">Warning</va-tag>
            <va-tag color="error">Error</va-tag>
          </va-space>
        </va-flex>
      </va-config-provider>
    </va-flex>
    <ul class="mt10 mb10">
      <li class="mb10"
        >每个语义色各自派生「常态 / 浅底 / 描边」，组件读
        <code>--va-{success,warning,error,info}-*</code>，不用逐个组件配置；
      </li>
      <li class="mb10"
        ><code>info</code> 未传时复用主色（链接色也取 <code>info</code>）；本例单独传了
        <code>info</code>，它就不再跟主色走；
      </li>
      <li
        ><code>neutralText</code> /
        <code>neutralBg</code>
        控制中性色阶（文字透明度、背景明暗），一般不用动；色值格式与例外规则见文档站「定制主题」。
      </li>
    </ul>
    <h2 class="mt30 mb10">明暗模式：light / dark / auto</h2>
    <p class="mb10">
      <code>theme.mode</code> 决定派生使用的色阶，<code>auto</code> 跟随系统 <code>prefers-color-scheme</code>；
      种子无需重写。本节默认展示暗色，切换即可对比两套默认表。
    </p>
    <va-flex vertical>
      <va-space class="mb10" align="center">
        mode:
        <va-segmented v-model:value="mode" :options="modeOptions" />
      </va-space>
      <!-- 只切 mode：带包裹元素时派生结果写到本子树，不覆盖 <html> 上的页面级主题 -->
      <va-config-provider :abstract="false" :theme="{ mode }">
        <va-card width="70%" title="作用域内的明暗切换">
          <va-flex vertical>
            <va-space align="center">
              <va-button type="primary">Primary Button</va-button>
              <va-button>Default Button</va-button>
              <va-button type="danger">Danger Button</va-button>
              <va-tag color="blue">Tag</va-tag>
              <va-switch v-model:value="modeSwitchChecked" />
              <va-slider :value="60" style="width: 160px" />
              <va-progress :percent="percent" style="width: 180px" />
            </va-space>
            <va-space align="center">
              <va-input :width="180" v-model:value="modeInputValue" placeholder="please input" />
              <va-select :options="darkSelectOptions" v-model:value="darkSelectValue" :width="160" />
              <va-pagination v-model:page="darkPage" :total="50" :page-size="10" />
              <va-tooltip tooltip="浮层跟随当前作用域">
                <va-button>Hover me</va-button>
              </va-tooltip>
            </va-space>
            <va-space align="center">
              <va-alert style="width: 190px" message="Info Text" type="info" show-icon />
              <va-alert style="width: 190px" message="Success Text" type="success" show-icon />
              <va-alert style="width: 190px" message="Warning Text" type="warning" show-icon />
              <va-alert style="width: 190px" message="Error Text" type="error" show-icon />
            </va-space>
          </va-flex>
        </va-card>
      </va-config-provider>
    </va-flex>
    <h2 class="mt30 mb10">组件级主色：theme.components</h2>
    <p class="mb10">
      <code>theme.components.&lt;组件&gt;.primaryColor</code> 仅覆盖该组件的整套主色（常态 / 悬停 / 按下 / 浅底 /
      描边），其余组件仍取 <code>seed</code>。典型场景：按钮改为品牌绿，链接保持品牌蓝。
    </p>
    <va-flex vertical>
      <va-space align="center">
        <span>componentPrimary:</span>
        <va-color-picker style="width: 200px" v-model:value="componentPrimary" :show-alpha="false" />
      </va-space>
      <va-flex vertical gap="small">
        <span class="theme-caption">默认 seed（Button / Slider / Progress 全部跟随）</span>
        <va-space align="center">
          <va-button type="primary">Primary Button</va-button>
          <va-slider :value="40" style="width: 180px" />
          <va-progress :percent="60" style="width: 160px" />
        </va-space>
      </va-flex>
      <va-flex vertical gap="small">
        <span class="theme-caption">theme.components（只改这三个组件）</span>
        <va-config-provider :abstract="false" :theme="componentTheme">
          <va-space align="center">
            <va-button type="primary">Primary Button</va-button>
            <va-slider :value="40" style="width: 180px" />
            <va-progress :percent="60" style="width: 160px" />
          </va-space>
        </va-config-provider>
      </va-flex>
    </va-flex>
    <ul class="mt10 mb10">
      <li class="mb10"
        >组件配置优先于 <code>seed</code> 与外层祖先上的 <code>--va-primary-*</code>，删掉后回落到 <code>seed</code>；
      </li>
      <li class="mb10">同一色值可同时配置多个组件（Button / Slider / Progress），各自独立派生；</li>
      <li>仅影响该组件自身的主色使用点；Slider 的轨道 / 手柄 / 气泡等细部件仍使用组件令牌（见下一节）。</li>
    </ul>
    <h2 class="mt30 mb10">组件令牌：单组件细节覆盖</h2>
    <p class="mb10">
      <code>theme.components</code> 覆盖整套主色；仅调整单个视觉面（滑动条轨道、手柄光环等）时，使用组件令牌
      <code>--va-&lt;组件&gt;-*</code>。组件令牌是公开的 CSS 变量，写在任意祖先选择器上即生效，无需
      <code>ConfigProvider</code>。
    </p>
    <div class="token-zone" :style="tokenStyle">
      <va-flex vertical>
        <va-space align="center">
          <va-button type="primary">Token Button</va-button>
          <va-button>Default Button</va-button>
        </va-space>
        <va-slider :value="60" />
      </va-flex>
    </div>
    <ul class="mt10 mb10">
      <li class="mb10">状态是成组的：只改常态会出现「悬停跳回默认色」，请整组覆盖（常态 / 悬停 / 按下）；</li>
      <li class="mb10"
        >一个视觉元素可能拆成多个令牌：Slider 的轨道与滑块的光环分别取值，只改轨道会让手柄停在默认主色；</li
      >
      <li>完整清单与整组覆盖示例见文档站「定制主题 - 组件级令牌」。</li>
    </ul>
    <h2 class="mt30 mb10">作用域换肤：嵌套 ConfigProvider</h2>
    <p class="mb10">
      典型场景：深色侧边栏、活动页局部换肤。在该区域外层再包一个 <code>ConfigProvider</code>，变量仅作用于这棵子树，
      兄弟节点不受影响。
    </p>
    <va-flex vertical>
      <va-space align="center">
        commonPrimaryColor:
        <va-color-picker style="width: 200px" v-model:value="commonPrimaryColor" :show-alpha="false" />
      </va-space>
      <va-space align="center">
        scopePrimaryColor:
        <va-color-picker style="width: 200px" v-model:value="scopePrimaryColor" :show-alpha="false" />
      </va-space>
      <!-- 作用域换肤：外层也要带包裹元素，变量才能只落在本子树内、不覆盖 <html> 上的页面级主题 -->
      <va-config-provider :abstract="false" :theme="theme">
        <va-flex vertical>
          <va-space align="center">
            <span class="theme-caption">外层作用域</span>
            <va-alert style="width: 180px" message="Outer Alert" type="info" show-icon />
            <va-button type="primary">Outer Button</va-button>
          </va-space>
          <!-- 带包裹元素才能在子树内换肤；不加 abstract=false 时没有可承载变量的节点 -->
          <va-config-provider :abstract="false" :theme="{ seed: { primary: scopePrimaryColor } }">
            <va-flex vertical gap="small">
              <span class="theme-caption">子树作用域：只影响这里</span>
              <va-space align="center">
                <va-alert style="width: 180px" message="Scoped Alert" type="info" show-icon />
                <va-button type="primary">Scoped Button</va-button>
              </va-space>
            </va-flex>
          </va-config-provider>
        </va-flex>
      </va-config-provider>
    </va-flex>
    <ul class="mt10 mb10">
      <li class="mb10">变量写在包裹元素上、靠 CSS 继承生效，子树内的组件与更内层作用域都会取到它；</li>
      <li class="mb10"
        >内层只传 <code>seed</code> 的部分字段时是整个替换（不逐字段合并），没传的字段回落默认值；完全不传才继承外层；
      </li>
      <li class="mb10"
        >作用域内的浮层（Tooltip / Select 面板 / Modal）会带上当前令牌，不会因为挂到 body 就退回默认配色；</li
      >
      <li
        >页面级生效只能由最外层 <code>abstract: true</code> 写 <code>&lt;html&gt;</code>，嵌套层一律
        <code>abstract: false</code>。
      </li>
    </ul>
    <h2 class="mt30 mb10">运行期切换：响应式 theme</h2>
    <p class="mb10">
      <code>theme</code> 支持响应式传入：以 <code>computed</code> 包装后，切换种子，已挂载组件即时更新，无需刷新页面。
    </p>
    <va-flex vertical>
      <va-space align="center">
        <va-switch v-model:value="overrideEnabled" />
        <span>切换主色（#1677ff ↔ #18a058）</span>
      </va-space>
      <!-- 与上方的页面级主题并存：本段用包裹元素限定范围，避免覆盖 <html> 上的主题 -->
      <va-config-provider :abstract="false" :theme="overrideTheme">
        <va-space align="center">
          <va-alert style="width: 200px" message="Info Text" type="info" show-icon />
          <va-button type="primary">Primary Button</va-button>
        </va-space>
      </va-config-provider>
    </va-flex>
    <ul class="mt10 mb10">
      <li class="mb10"><code>theme</code> 为普通响应式数据：整体替换或就地改写 <code>seed.primary</code> 均生效；</li>
      <li>切换只重算 CSS 变量、不重建组件，因此输入内容与滚动位置不会丢失。</li>
    </ul>
    <h2 class="mt30 mb10">链接色：随种子派生</h2>
    <p class="mb10">
      链接色由种子派生：<code>--va-link-color</code> / <code>-hover</code> / <code>-active</code>
      随主色同步重算，页面链接与组件插槽内的链接一并更新，无需额外配置。
    </p>
    <va-flex vertical>
      <va-space align="center">
        linkPrimaryColor:
        <va-color-picker style="width: 200px" v-model:value="linkPrimaryColor" :show-alpha="false" />
      </va-space>
      <va-config-provider :abstract="false" :theme="{ seed: { primary: linkPrimaryColor } }">
        <va-card width="50%" title="链接颜色跟随主题">
          <template #extra>
            <a href="#">more</a>
          </template>
          <p> 页面链接：<a href="#">Link 1</a> 与 <a href="#">Link 2</a> </p>
        </va-card>
      </va-config-provider>
    </va-flex>
    <ul class="mt10 mb10">
      <li class="mb10"
        >链接基座是 <code>:where(a)</code>（特异性 0），你自己的 <code>a { color }</code> 会自然胜出，不需要
        <code>!important</code>；
      </li>
      <li
        >只想改链接、不动主色时，单独覆盖 <code>--va-link-color</code> / <code>-hover</code> /
        <code>-active</code> 三个变量即可。
      </li>
    </ul>
    <h2 class="mt30 mb10">自定义包裹元素：tag</h2>
    <p class="mb10">
      <code>abstract=false</code> 会渲染一层包裹元素，默认 <code>div</code>；<code>tag</code> 可改为
      <code>span</code> 等行内元素，避免在 <code>&lt;p&gt;</code> /
      <code>&lt;li&gt;</code> 内插入块级节点、破坏文档语义。
    </p>
    <va-config-provider :abstract="false" tag="span" :theme="{ seed: { primary: '#ff6900' } }">
      <va-button type="primary">Primary Button</va-button>
    </va-config-provider>
    <ul class="mt10 mb10">
      <li class="mb10"
        ><code>tag</code> 只在 <code>abstract=false</code> 时有效；<code>abstract=true</code> 不渲染包裹元素；</li
      >
      <li>包裹元素只承载变量与 <code>data-va-mode</code>，没有额外样式，不会影响原有布局。</li>
    </ul>
    <h2 class="mt30 mb10">离散 API 的主题</h2>
    <p class="mb10">
      <code>Tooltip</code>、<code>Select</code> 下拉、<code>Modal</code>、<code>Message</code> 等组件会
      <code>Teleport</code> 到 <code>body</code>，主题来源只有两条：页面内的组件自动携带所属 Provider 的令牌；
      组件树外调用 <code>createDiscreteApi()</code> 时按以下两种方式之一处理。
    </p>
    <h3 class="mt30 mb10">继承主应用主题</h3>
    <p class="mb10">
      不传 <code>configProviderProps</code>：浮层的 CSS 变量从 <code>&lt;html&gt;</code> 继承，跟随主应用主题实时变化。
    </p>
    <va-flex vertical>
      <va-space>
        <va-button type="primary" @click="onDiscreteMessage">Discrete Message</va-button>
        <va-button type="primary" @click="onDiscreteNotification">Discrete Notification</va-button>
        <va-button type="primary" @click="onDiscreteModal">Discrete Modal</va-button>
      </va-space>
    </va-flex>
    <h3 class="mt30 mb10">自定义主题</h3>
    <p class="mb10">
      传 <code>configProviderProps.theme</code>：浮层根节点内联该作用域的令牌与
      <code>data-va-mode</code>，与主应用主题互不影响；传 <code>computed</code> 时改色即时生效，无需重建实例。
    </p>
    <va-flex vertical gap="small">
      <va-space align="center">
        <span>customPrimary:</span>
        <va-color-picker style="width: 200px" v-model:value="discreteCustomPrimary" :show-alpha="false" />
      </va-space>
      <va-space>
        <va-button type="primary" @click="onDiscreteCustomMessage">Custom Theme Message</va-button>
        <va-button type="primary" @click="onDiscreteCustomNotification">Custom Theme Notification</va-button>
        <va-button type="primary" @click="onDiscreteCustomModal">Custom Theme Modal</va-button>
      </va-space>
    </va-flex>
    <p class="mt10">
      两种方式都不会改写 <code>&lt;html&gt;</code>，<code>dispose()</code> 也不会误清除主应用的变量。
    </p>
    <h2 class="mt30 mb10">浮层层级：baseZIndex</h2>
    <p class="mb10">
      浮层层级需同时满足两点：弹窗内的下拉、提示不被遮罩覆盖；多个弹窗并存时，后打开者位于上层。组件自带默认层级，
      也可传 <code>baseZIndex</code> 交由 Provider 统一分配（后出现者在上，隐藏即归还，数值不会无限增大）。
    </p>
    <va-config-provider :base-z-index="1000">
      <va-button type="primary" @click="layerModalOpen = true">Open Modal</va-button>
      <va-modal v-model:open="layerModalOpen" title="弹窗内浮层">
        <va-space align="center">
          <va-tooltip tooltip="Vue Amazing UI">
            <va-button>Hover me</va-button>
          </va-tooltip>
          <va-select :options="selectOptions" v-model:value="layerSelectedValue" :width="200" />
        </va-space>
      </va-modal>
    </va-config-provider>
    <h2 class="mt30 mb10">常见问题排查</h2>
    <ul class="mt10 mb10">
      <li class="mb10">只有某个组件不对：先看实例 <code>style</code> / <code>color</code> prop 是否覆盖。</li>
      <li class="mb10">悬停 / 按下跳回默认色：组件令牌只覆盖了常态，需整组覆盖（常态 / 悬停 / 按下）。</li>
      <li class="mb10">
        弹窗 / 下拉没跟随：检查是否在 Provider 子树内；页面级主题需在最外层用 <code>abstract: true</code>。
      </li>
      <li class="mb10">暗色只变了一半：纯 CSS 切暗色时 <code>data-va-mode</code> 要写在实际作用域节点上。</li>
      <li class="mb10"
        >自定义 SVG 不变色：<code>fill</code> 是 presentation attribute，不解析 <code>var()</code>，请写进
        <code>style</code>。
      </li>
      <li>完整排查表见文档站「定制主题 - 排查清单」。</li>
    </ul>
  </div>
</template>
<style lang="less" scoped>
.theme-tip {
  font-size: 12px;
  line-height: 1.6;
  color: var(--va-text-color-3);
}

.theme-caption {
  font-size: 12px;
  color: var(--va-text-color-3);
}

.theme-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.theme-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--va-text-color-2);
}

.swatch {
  width: 16px;
  height: 16px;
  border: 1px solid var(--va-border-color);
  border-radius: 4px;
}

.swatch-primary {
  background: var(--va-primary-color);
}

.swatch-primary-hover {
  background: var(--va-primary-color-hover);
}

.swatch-primary-active {
  background: var(--va-primary-color-active);
}

.swatch-primary-bg {
  background: var(--va-primary-bg-color);
}

.swatch-primary-border {
  background: var(--va-primary-border-color);
}

.swatch-link {
  background: var(--va-link-color);
}

.token-zone {
  padding: 16px;
  border: 1px dashed var(--va-border-color);
  border-radius: 8px;
}
</style>
