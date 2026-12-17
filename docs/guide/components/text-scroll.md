# 文字滚动 TextScroll

<GlobalElement />

_水平或垂直文字滚动_

## 何时使用

- 当需要文字水平或垂直滚动展示时

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { TextScroll } from 'vue-amazing-ui'
import type { TextScrollItem } from 'vue-amazing-ui'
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

## 水平文字滚动

<va-text-scroll :items="scrollItems" @click="onClick" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-text-scroll :items="scrollItems" @click="onClick" />
</template>
```

:::

## 垂直文字滚动

<va-text-scroll vertical :items="scrollItems" @click="onClick" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-text-scroll vertical :items="scrollItems" @click="onClick" />
</template>
```

:::

## 单条文字滚动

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
const singleItem: TextScrollItem = {
  title: '请用一只玫瑰纪念我 🌹'
}
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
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
</template>
```

:::

## 自定义样式

<va-text-scroll style="background-color: #e6f4ff; border-radius: 12px" :items="scrollItems" :item-style="{ fontSize: '20px', fontWeight: 500, color: '#FF9800' }" :height="60" @click="onClick" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-text-scroll
    style="background-color: #e6f4ff; border-radius: 12px"
    :items="scrollItems"
    :item-style="{ fontSize: '20px', fontWeight: 500, color: '#FF9800' }"
    :height="60"
    @click="onClick"
  />
</template>
```

:::

## 链接悬浮色

<va-text-scroll :items="scrollItems" href-hover-color="#ff6900" @click="onClick" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-text-scroll :items="scrollItems" href-hover-color="#ff6900" @click="onClick" />
</template>
```

:::

## 展示条数和间距

<va-flex vertical>
  <va-text-scroll :items="scrollItems" :amount="3" :gap="30" @click="onClick" />
  <va-text-scroll :items="scrollItems" :amount="false" :gap="30" @click="onClick" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-flex vertical>
    <va-text-scroll :items="scrollItems" :amount="3" :gap="30" @click="onClick" />
    <va-text-scroll :items="scrollItems" :amount="false" :gap="30" @click="onClick" />
  </va-flex>
</template>
```

:::

## 滚动速度

<va-flex vertical>
  <va-text-scroll :items="scrollItems" :speed="72" @click="onClick" />
  <va-text-scroll :items="scrollItems" vertical :duration="800" :interval="2000" @click="onClick" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-flex vertical>
    <va-text-scroll :items="scrollItems" :speed="72" @click="onClick" />
    <va-text-scroll :items="scrollItems" vertical :duration="800" :interval="2000" @click="onClick" />
  </va-flex>
</template>
```

:::

## 文本省略弹出提示

<va-flex vertical>
  <va-text-scroll :items="scrollItems" ellipsis pause-on-mouse-enter @click="onClick" />
  <va-text-scroll :items="scrollItems" ellipsis pause-on-mouse-enter vertical @click="onClick" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-flex vertical>
    <va-text-scroll :items="scrollItems" ellipsis pause-on-mouse-enter @click="onClick" />
    <va-text-scroll :items="scrollItems" ellipsis pause-on-mouse-enter vertical @click="onClick" />
  </va-flex>
</template>
```

:::

## 鼠标移入暂停

<va-flex vertical>
  <va-text-scroll :items="scrollItems" pause-on-mouse-enter @click="onClick" />
  <va-text-scroll :items="scrollItems" vertical pause-on-mouse-enter @click="onClick" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
  <va-flex vertical>
    <va-text-scroll :items="scrollItems" pause-on-mouse-enter @click="onClick" />
    <va-text-scroll :items="scrollItems" vertical pause-on-mouse-enter @click="onClick" />
  </va-flex>
</template>
```

:::

## 使用 Methods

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
  <va-text-scroll ref="textScrollRef" :vertical="vertical" :ellipsis="ellipsis" :items="scrollItems" @click="onClick" />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TextScroll } from 'vue-amazing-ui'
import type { TextScrollItem } from 'vue-amazing-ui'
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
const textScrollRef = ref<InstanceType<typeof TextScroll> | null>(null)
const disabled = ref<boolean>(true)
const vertical = ref<boolean>(false)
const ellipsis = ref<boolean>(true)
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
}
</script>
<template>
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
    <va-text-scroll ref="textScrollRef" :vertical="vertical" :ellipsis="ellipsis" :items="scrollItems" @click="onClick" />
  </va-flex>
</template>
```

:::

## 文字滚动配置器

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { TextScrollItem } from 'vue-amazing-ui'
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
function onClick(item: TextScrollItem) {
  // 获取点击的 item
  console.log('item', item)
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
</template>
```

:::

## APIs

### TextScroll Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| items | 滚动文字数组，`single` 为 `true` 时，类型为 `TextScrollItem`；多条文字水平滚动时，数组长度必须大于等于 `amount` 才能滚动 | [TextScrollItem](#textscrollitem-type)[] &#124; [TextScrollItem](#textscrollitem-type) | [] |
| single | 是否启用单条文字滚动效果，水平滚动时生效，为 `true` 时，`amount` 自动设为 `1` | boolean | false |
| width | 滚动区域宽度，单位 `px` | string &#124; number | '100%' |
| height | 滚动区域高度，单位 `px` | number | 50 |
| itemStyle | 滚动文字样式；启用 `ellipsis` 时作用于文本省略组件的文本容器 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| hrefHoverColor | 链接文字鼠标悬浮颜色；仅当 `href` 存在时生效 | string | undefined |
| amount | 滚动区域展示条数，为 `false` 时所有文字平铺展示，水平滚动时生效 | number &#124; false | 4 |
| gap | 水平滚动文字各列间距或垂直滚动文字两边的间距，单位 `px` | number | 20 |
| speed | 水平滚动时移动的速度，单位是像素每秒，水平滚动时生效 | number | 48 |
| vertical | 是否垂直滚动 | boolean | false |
| duration | 垂直滚动过渡持续时间，单位 `ms`，垂直滚动时生效 | number | 1000 |
| interval | 垂直滚动每条文字的停留时长，单位 `ms`，过渡时长另由 `duration` 控制 | number | 3000 |
| ellipsis | 是否启用文本省略组件 | boolean | false |
| ellipsisProps | `Ellipsis` 组件属性配置，参考 [Ellipsis Props](./ellipsis.md#ellipsis-props)，用于配置文本省略弹出提示 | [EllipsisProps](./ellipsis.md#ellipsis-props) | {} |
| pauseOnMouseEnter | 鼠标移入是否暂停滚动 | boolean | false |

### TextScrollItem Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| title | 文字标题 | string |
| href? | 跳转链接 | string |
| target? | 跳转链接打开方式，`href` 存在时生效 | '\_self' &#124; '\_blank' |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| click | 点击标题时的回调 | (item: [TextScrollItem](#textscrollitem-type)) => void |

## Methods

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| start | 开始滚动 | () => void |
| stop | 暂停滚动 | () => void |
| reset | 重置滚动 | () => void |
