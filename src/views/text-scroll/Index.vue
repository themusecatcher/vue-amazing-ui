<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { TextScroll, TextScrollItem } from 'vue-amazing-ui'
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
const singleItem: TextScrollItem = {
  title: '请用一只玫瑰纪念我 🌹'
}
const textScrollRef = ref<InstanceType<typeof TextScroll> | null>(null)
const disabled = ref<boolean>(true)
const vertical = ref<boolean>(false)
const ellipsis = ref<boolean>(true)
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
function handleStart() {
  textScrollRef.value?.start()
  disabled.value = true
}
function handleStop() {
  textScrollRef.value?.stop()
  disabled.value = false
}
function handleReset() {
  textScrollRef.value?.reset()
  disabled.value = true
}
const state = reactive({
  single: false,
  height: 50,
  fontSize: 16,
  fontWeight: 400,
  color: 'rgba(0, 0, 0, 0.88)',
  backgroundColor: '#fff',
  hrefHoverColor: '#1677ff',
  amount: 4,
  gap: 20,
  speed: 48,
  vertical: false,
  duration: 1000,
  interval: 3000,
  ellipsis: true,
  pauseOnMouseEnter: true
})
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">水平文字滚动</h2>
    <va-text-scroll :items="scrollItems" @click="onClick" />
    <h2 class="mt30 mb10">垂直文字滚动</h2>
    <va-text-scroll vertical :items="scrollItems" @click="onClick" />
    <h2 class="mt30 mb10">单条文字滚动</h2>
    <va-flex vertical>
      <va-text-scroll
        :items="singleItem"
        single
        :width="300"
        :item-style="{ fontSize: '24px', fontWeight: 600, color: 'darkred' }"
        @click="onClick"
      />
      <va-text-scroll
        :items="[singleItem]"
        vertical
        :width="300"
        :item-style="{ fontSize: '24px', fontWeight: 600, color: 'darkred' }"
        @click="onClick"
      />
    </va-flex>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-text-scroll
      style="background-color: #e6f4ff; border-radius: 12px"
      :items="scrollItems"
      :item-style="{ fontSize: '20px', fontWeight: 500, color: '#FF9800' }"
      :height="60"
      @click="onClick"
    />
    <h2 class="mt30 mb10">链接悬浮色</h2>
    <va-text-scroll :items="scrollItems" href-hover-color="#ff6900" @click="onClick" />
    <h2 class="mt30 mb10">展示条数和间距</h2>
    <va-flex vertical>
      <va-text-scroll :items="scrollItems" :amount="3" :gap="30" @click="onClick" />
      <va-text-scroll :items="scrollItems" :amount="false" :gap="30" @click="onClick" />
    </va-flex>
    <h2 class="mt30 mb10">滚动速度</h2>
    <va-flex vertical>
      <va-text-scroll :items="scrollItems" :speed="72" @click="onClick" />
      <va-text-scroll :items="scrollItems" vertical :duration="800" :interval="2000" @click="onClick" />
    </va-flex>
    <h2 class="mt30 mb10">文本省略弹出提示</h2>
    <va-flex vertical>
      <va-text-scroll :items="scrollItems" ellipsis pause-on-mouse-enter @click="onClick" />
      <va-text-scroll :items="scrollItems" ellipsis pause-on-mouse-enter vertical @click="onClick" />
    </va-flex>
    <h2 class="mt30 mb10">鼠标移入暂停</h2>
    <va-flex vertical>
      <va-text-scroll :items="scrollItems" pause-on-mouse-enter @click="onClick" />
      <va-text-scroll :items="scrollItems" vertical pause-on-mouse-enter @click="onClick" />
    </va-flex>
    <h2 class="mt30 mb10">使用 Methods</h2>
    <va-flex vertical>
      <va-space vertical>
        <va-space align="center">
          vertical:
          <va-switch v-model:value="vertical" />
          ellipsis:
          <va-switch v-model:value="ellipsis" />
        </va-space>
        <va-space>
          <va-button type="primary" :disabled="disabled" @click="handleStart">开始</va-button>
          <va-button @click="handleStop">暂停</va-button>
          <va-button type="primary" ghost @click="handleReset">重置</va-button>
        </va-space>
      </va-space>
      <va-text-scroll
        ref="textScrollRef"
        :vertical="vertical"
        :ellipsis="ellipsis"
        :items="scrollItems"
        @click="onClick"
      />
    </va-flex>
    <h2 class="mt30 mb10">文字滚动配置器</h2>
    <va-flex vertical>
      <va-row :gutter="[24, 12]">
        <va-col :span="6">
          <va-flex gap="small" vertical>
            height:
            <va-slider v-model:value="state.height" :min="6" :max="180" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            fontSize:
            <va-slider v-model:value="state.fontSize" :min="6" :max="180" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            fontWeight:
            <va-input-number v-model:value="state.fontWeight" :step="100" :min="100" :max="1000" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            color:
            <va-color-picker v-model:value="state.color" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            backgroundColor:
            <va-color-picker v-model:value="state.backgroundColor" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            hrefHoverColor:
            <va-color-picker v-model:value="state.hrefHoverColor" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            amount:
            <va-slider v-model:value="state.amount" :min="1" :max="scrollItems.length" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            gap:
            <va-slider v-model:value="state.gap" :min="10" :max="100" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            speed:
            <va-slider v-model:value="state.speed" :min="10" :max="100" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            vertical:
            <va-switch v-model:value="state.vertical" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            duration:
            <va-slider v-model:value="state.duration" :min="100" :step="100" :max="3000" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            interval:
            <va-slider v-model:value="state.interval" :min="1000" :step="100" :max="10000" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            ellipsis:
            <va-switch v-model:value="state.ellipsis" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            pauseOnMouseEnter:
            <va-switch v-model:value="state.pauseOnMouseEnter" />
          </va-space>
        </va-col>
      </va-row>
      <va-text-scroll
        :style="`background-color: ${state.backgroundColor}`"
        :items="scrollItems"
        :single="state.single"
        :height="state.height"
        :item-style="{
          fontSize: state.fontSize + 'px',
          fontWeight: state.fontWeight,
          color: state.color
        }"
        :href-hover-color="state.hrefHoverColor"
        :amount="state.amount"
        :gap="state.gap"
        :speed="state.speed"
        :vertical="state.vertical"
        :duration="state.duration"
        :interval="state.interval"
        :ellipsis="state.ellipsis"
        :pause-on-mouse-enter="state.pauseOnMouseEnter"
        @click="onClick"
      />
    </va-flex>
  </div>
</template>
