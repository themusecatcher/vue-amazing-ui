# 标签 Tag

<GlobalElement />

_进行标记和分类的小标签_

## 何时使用

- 用于标记事物的属性和维度
- 进行分类

<script setup lang="ts">
import { h, ref } from 'vue'
import {
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  MinusCircleOutlined,
  AppleOutlined,
  TwitterOutlined,
  YoutubeOutlined,
  InstagramOutlined
} from '@ant-design/icons-vue'
import type { TagItem } from 'vue-amazing-ui'
const onClose = (e: MouseEvent) => {
  console.log('e', e)
}
// 可选择标签：每个标签各自独立受控，操作任一标签不联动其余标签
const checkableOptions = ['Movies', 'Books', 'Music', 'Sports']
const checkableTags = ref([false, true, false, false])
const onCheckableChange = (tag: string, checked: boolean) => {
  console.log(tag, checked)
}
// 动态添加和删除：字符串数组与对象数组分别独立绑定
const dynamicTags = ref<string[]>(['天空', '大海', '湖泊'])
const objTags = ref<TagItem[]>([
  {
    label: '天空',
    color: 'processing'
  },
  {
    label: '大海',
    closable: false,
    color: 'error'
  },
  {
    label: '湖泊',
    color: 'pink'
  }
])
const onDynamicClose = (item: TagItem, index: number) => {
  console.log('item', item)
  console.log('index', index)
}
// 热门标签：选中项汇总为父侧集合，标签只上报变更，结果实时回显
const hotTags = ['Movies', 'Books', 'Music', 'Sports']
const selectedTags = ref<string[]>([])
const onHotTagChange = (tag: string, checked: boolean) => {
  selectedTags.value = checked ? [...selectedTags.value, tag] : selectedTags.value.filter((value) => value !== tag)
}
const sizeTags = ref<string[]>(['天空', '大海', '湖泊'])
const customLayoutTags = ref<string[]>(['天空', '大海', '湖泊'])
</script>

## 基本用法

<va-space gap="small">
  <va-tag>Tag 1</va-tag>
  <va-tag><a href="https://themusecatcher.blog.csdn.net">Link</a></va-tag>
  <va-tag closable @close="onClose">Tag 2</va-tag>
  <va-tag closable @close.prevent>Prevent Default</va-tag>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
const onClose = (e: MouseEvent) => {
  console.log(e)
}
</script>
<template>
  <va-space gap="small">
    <va-tag>Tag 1</va-tag>
    <va-tag><a href="https://themusecatcher.blog.csdn.net">Link</a></va-tag>
    <va-tag closable @close="onClose">Tag 2</va-tag>
    <va-tag closable @close.prevent>Prevent Default</va-tag>
  </va-space>
</template>
```

:::

## 可选择标签

_通过 `CheckableTag` 实现类似 Checkbox 的效果，点击切换选中状态；也可用键盘聚焦后按 `Enter` / `Space` 切换。_

<br/>

<va-space gap="small" align="center">
  <span>Categories:</span>
  <va-checkable-tag
    v-for="(tag, index) in checkableOptions"
    :key="tag"
    v-model:checked="checkableTags[index]"
    @change="(checked: boolean) => onCheckableChange(tag, checked)"
  >
    {{ tag }}
  </va-checkable-tag>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const checkableOptions = ['Movies', 'Books', 'Music', 'Sports']
const checkableTags = ref([false, true, false, false])
const onCheckableChange = (tag: string, checked: boolean) => {
  console.log(tag, checked)
}
</script>
<template>
  <va-space gap="small" align="center">
    <span>Categories:</span>
    <va-checkable-tag
      v-for="(tag, index) in checkableOptions"
      :key="tag"
      v-model:checked="checkableTags[index]"
      @change="(checked: boolean) => onCheckableChange(tag, checked)"
    >
      {{ tag }}
    </va-checkable-tag>
  </va-space>
</template>
```

:::

## 多彩标签

_预设色板覆盖常用场景；预设值不满足需求时可直接传具体色值。_

<br/>

<va-space gap="small">
  <va-tag color="pink">pink</va-tag>
  <va-tag color="red">red</va-tag>
  <va-tag color="yellow">yellow</va-tag>
  <va-tag color="orange">orange</va-tag>
  <va-tag color="cyan">cyan</va-tag>
  <va-tag color="green">green</va-tag>
  <va-tag color="blue">blue</va-tag>
  <va-tag color="purple">purple</va-tag>
  <va-tag color="geekblue">geekblue</va-tag>
  <va-tag color="magenta">magenta</va-tag>
  <va-tag color="volcano">volcano</va-tag>
  <va-tag color="gold">gold</va-tag>
  <va-tag color="lime">lime</va-tag>
</va-space>
<br/>
<br/>
<va-space gap="small">
  <va-tag color="pink-inverse">pink-inverse</va-tag>
  <va-tag color="blue-inverse">blue-inverse</va-tag>
  <va-tag color="green-inverse">green-inverse</va-tag>
</va-space>
<br/>
<br/>
<va-space gap="small">
  <va-tag color="#f50">#f50</va-tag>
  <va-tag color="#2db7f5">#2db7f5</va-tag>
  <va-tag color="#87d068">#87d068</va-tag>
  <va-tag color="#108ee9">#108ee9</va-tag>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="small">
    <va-tag color="pink">pink</va-tag>
    <va-tag color="red">red</va-tag>
    <va-tag color="yellow">yellow</va-tag>
    <va-tag color="orange">orange</va-tag>
    <va-tag color="cyan">cyan</va-tag>
    <va-tag color="green">green</va-tag>
    <va-tag color="blue">blue</va-tag>
    <va-tag color="purple">purple</va-tag>
    <va-tag color="geekblue">geekblue</va-tag>
    <va-tag color="magenta">magenta</va-tag>
    <va-tag color="volcano">volcano</va-tag>
    <va-tag color="gold">gold</va-tag>
    <va-tag color="lime">lime</va-tag>
  </va-space>
  <br/>
  <br/>
  <va-space gap="small">
    <va-tag color="pink-inverse">pink-inverse</va-tag>
    <va-tag color="blue-inverse">blue-inverse</va-tag>
    <va-tag color="green-inverse">green-inverse</va-tag>
  </va-space>
  <br/>
  <br/>
  <va-space gap="small">
    <va-tag color="#f50">#f50</va-tag>
    <va-tag color="#2db7f5">#2db7f5</va-tag>
    <va-tag color="#87d068">#87d068</va-tag>
    <va-tag color="#108ee9">#108ee9</va-tag>
  </va-space>
</template>
```

:::

## 动态添加和删除

_使用字符串格式数组_

<br/>

<va-tag dynamic v-model:value="dynamicTags" @dynamic-close="onDynamicClose" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { TagItem } from 'vue-amazing-ui'
const strTags = ref<string[]>(['天空', '大海', '湖泊'])
watchEffect(() => {
  console.log('strTags', strTags.value)
})
const onDynamicClose = (item: TagItem, index: number) => {
  console.log('item', item)
  console.log('index', index)
}
</script>
<template>
  <va-tag dynamic v-model:value="strTags" @dynamic-close="onDynamicClose" />
</template>
```

:::

_使用对象格式数组，配合 `label` / `icon` 插槽自定义单项内容_

<br/>

<va-tag dynamic v-model:value="objTags" @dynamic-close="onDynamicClose">
  <template #label="{ label, index }">
    <template v-if="index === 1">
      {{ label }} {{ index }}
    </template>
    <template v-else>
      {{ label }}
    </template>
  </template>
  <template #icon="{ index }">
    <template v-if="index === 0">
      <CheckCircleOutlined />
    </template>
  </template>
</va-tag>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { CheckCircleOutlined } from '@ant-design/icons-vue'
import type { TagItem } from 'vue-amazing-ui'
const objTags = ref<TagItem[]>([
  {
    label: '天空',
    color: 'processing'
  },
  {
    label: '大海',
    closable: false,
    color: 'error'
  },
  {
    label: '湖泊',
    color: 'pink'
  }
])
watchEffect(() => {
  console.log('objTags', objTags.value)
})
const onDynamicClose = (item: TagItem, index: number) => {
  console.log('item', item)
  console.log('index', index)
}
</script>
<template>
  <va-tag dynamic v-model:value="objTags" @dynamic-close="onDynamicClose">
    <template #label="{ label, index }">
      <template v-if="index === 1">
        {{ label }} {{ index }}
      </template>
      <template v-else>
        {{ label }}
      </template>
    </template>
    <template #icon="{ index }">
      <template v-if="index === 0">
        <CheckCircleOutlined />
      </template>
    </template>
  </va-tag>
</template>
```

:::

## 热门标签

_选择你感兴趣的话题，选中项汇总成集合实时回显（与「可选择标签」的独立受控不同）。_

<br/>

<va-space gap="small" align="center">
  <span>Categories:</span>
  <va-checkable-tag
    v-for="tag in hotTags"
    :key="tag"
    :checked="selectedTags.includes(tag)"
    @change="(checked: boolean) => onHotTagChange(tag, checked)"
  >
    {{ tag }}
  </va-checkable-tag>
</va-space>
<p>已选话题：{{ selectedTags.length ? selectedTags.join('、') : '暂无' }}</p>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const hotTags = ['Movies', 'Books', 'Music', 'Sports']
const selectedTags = ref<string[]>([])
const onHotTagChange = (tag: string, checked: boolean) => {
  selectedTags.value = checked ? [...selectedTags.value, tag] : selectedTags.value.filter(value => value !== tag)
}
</script>
<template>
  <va-space gap="small" align="center">
    <span>Categories:</span>
    <va-checkable-tag
      v-for="tag in hotTags"
      :key="tag"
      :checked="selectedTags.includes(tag)"
      @change="(checked: boolean) => onHotTagChange(tag, checked)"
    >
      {{ tag }}
    </va-checkable-tag>
  </va-space>
  <p>已选话题：{{ selectedTags.length ? selectedTags.join('、') : '暂无' }}</p>
</template>
```

:::

## 图标按钮

_设置 `icon` 属性或在 `icon` 插槽内放置图标。_

<br/>

<va-space gap="small">
  <va-tag color="#cd853f">
    <template #icon>
      <AppleOutlined />
    </template>
    Apple
  </va-tag>
  <va-tag color="#55acee">
    <template #icon>
      <TwitterOutlined />
    </template>
    Twitter
  </va-tag>
  <va-tag color="#cd201f">
    <template #icon>
      <YoutubeOutlined />
    </template>
    Youtube
  </va-tag>
  <va-tag color="#3b5999">
    <template #icon>
      <InstagramOutlined />
    </template>
    Instagram
  </va-tag>
  <va-tag color="processing" icon="😉">emoji</va-tag>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { AppleOutlined, TwitterOutlined, YoutubeOutlined, InstagramOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space gap="small">
    <va-tag color="#cd853f">
      <template #icon>
        <AppleOutlined />
      </template>
      Apple
    </va-tag>
    <va-tag color="#55acee">
      <template #icon>
        <TwitterOutlined />
      </template>
      Twitter
    </va-tag>
    <va-tag color="#cd201f">
      <template #icon>
        <YoutubeOutlined />
      </template>
      Youtube
    </va-tag>
    <va-tag color="#3b5999">
      <template #icon>
        <InstagramOutlined />
      </template>
      Instagram
    </va-tag>
    <va-tag color="processing" icon="😉">emoji</va-tag>
  </va-space>
</template>
```

:::

## 预设状态的标签

<va-divider orientation="left">Without icon</va-divider>
<va-space gap="small">
  <va-tag color="success">success</va-tag>
  <va-tag color="processing">processing</va-tag>
  <va-tag color="error">error</va-tag>
  <va-tag color="warning">warning</va-tag>
  <va-tag color="default">default</va-tag>
</va-space>
<va-divider orientation="left">With icon</va-divider>
<va-space gap="small">
  <va-tag color="success">
    <template #icon>
      <CheckCircleOutlined />
    </template>
    success
  </va-tag>
  <va-tag color="processing">
    <template #icon>
      <SyncOutlined spin />
    </template>
    processing
  </va-tag>
  <va-tag color="error">
    <template #icon>
      <CloseCircleOutlined />
    </template>
    error
  </va-tag>
  <va-tag color="warning">
    <template #icon>
      <ExclamationCircleOutlined />
    </template>
    warning
  </va-tag>
  <va-tag color="default">
    <template #icon>
      <ClockCircleOutlined />
    </template>
    waiting
  </va-tag>
  <va-tag color="default">
    <template #icon>
      <MinusCircleOutlined />
    </template>
    stop
  </va-tag>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import {
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  MinusCircleOutlined
} from '@ant-design/icons-vue'
</script>
<template>
  <va-divider orientation="left">Without icon</va-divider>
  <va-space gap="small">
    <va-tag color="success">success</va-tag>
    <va-tag color="processing">processing</va-tag>
    <va-tag color="error">error</va-tag>
    <va-tag color="warning">warning</va-tag>
    <va-tag color="default">default</va-tag>
  </va-space>
  <va-divider orientation="left">With icon</va-divider>
  <va-space gap="small">
    <va-tag color="success">
      <template #icon>
        <CheckCircleOutlined />
      </template>
      success
    </va-tag>
    <va-tag color="processing">
      <template #icon>
        <SyncOutlined spin />
      </template>
      processing
    </va-tag>
    <va-tag color="error">
      <template #icon>
        <CloseCircleOutlined />
      </template>
      error
    </va-tag>
    <va-tag color="warning">
      <template #icon>
        <ExclamationCircleOutlined />
      </template>
      warning
    </va-tag>
    <va-tag color="default">
      <template #icon>
        <ClockCircleOutlined />
      </template>
      waiting
    </va-tag>
    <va-tag color="default">
      <template #icon>
        <MinusCircleOutlined />
      </template>
      stop
    </va-tag>
  </va-space>
</template>
```

:::

## 无边框

<va-space gap="small">
  <va-tag :bordered="false">Tag 1</va-tag>
  <va-tag :bordered="false">Tag 2</va-tag>
  <va-tag :bordered="false" closable>Tag 3</va-tag>
  <va-tag :bordered="false" closable>Tag 4</va-tag>
</va-space>
<va-divider />
<va-space gap="small">
  <va-tag :bordered="false" color="processing">processing</va-tag>
  <va-tag :bordered="false" color="success">success</va-tag>
  <va-tag :bordered="false" color="error">error</va-tag>
  <va-tag :bordered="false" color="warning">warning</va-tag>
  <va-tag :bordered="false" color="magenta">magenta</va-tag>
  <va-tag :bordered="false" color="red">red</va-tag>
  <va-tag :bordered="false" color="volcano">volcano</va-tag>
  <va-tag :bordered="false" color="orange">orange</va-tag>
  <va-tag :bordered="false" color="gold">gold</va-tag>
  <va-tag :bordered="false" color="lime">lime</va-tag>
  <va-tag :bordered="false" color="green">green</va-tag>
  <va-tag :bordered="false" color="cyan">cyan</va-tag>
  <va-tag :bordered="false" color="blue">blue</va-tag>
  <va-tag :bordered="false" color="geekblue">geekblue</va-tag>
  <va-tag :bordered="false" color="purple">purple</va-tag>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="small">
    <va-tag :bordered="false">Tag 1</va-tag>
    <va-tag :bordered="false">Tag 2</va-tag>
    <va-tag :bordered="false" closable>Tag 3</va-tag>
    <va-tag :bordered="false" closable>Tag 4</va-tag>
  </va-space>
  <va-divider />
  <va-space gap="small">
    <va-tag :bordered="false" color="processing">processing</va-tag>
    <va-tag :bordered="false" color="success">success</va-tag>
    <va-tag :bordered="false" color="error">error</va-tag>
    <va-tag :bordered="false" color="warning">warning</va-tag>
    <va-tag :bordered="false" color="magenta">magenta</va-tag>
    <va-tag :bordered="false" color="red">red</va-tag>
    <va-tag :bordered="false" color="volcano">volcano</va-tag>
    <va-tag :bordered="false" color="orange">orange</va-tag>
    <va-tag :bordered="false" color="gold">gold</va-tag>
    <va-tag :bordered="false" color="lime">lime</va-tag>
    <va-tag :bordered="false" color="green">green</va-tag>
    <va-tag :bordered="false" color="cyan">cyan</va-tag>
    <va-tag :bordered="false" color="blue">blue</va-tag>
    <va-tag :bordered="false" color="geekblue">geekblue</va-tag>
    <va-tag :bordered="false" color="purple">purple</va-tag>
  </va-space>
</template>
```

:::

## 三种尺寸

<va-space gap="small" align="center">
  <va-tag size="small" closable @close="onClose">爱在西元前</va-tag>
  <va-tag color="warning" closable @close="onClose">超人不会飞</va-tag>
  <va-tag color="blue" size="large" dynamic v-model:value="sizeTags" @dynamic-close="onDynamicClose" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { TagItem } from 'vue-amazing-ui'
const strTags = ref<string[]>(['天空', '大海', '湖泊'])
watchEffect(() => {
  console.log('strTags', strTags.value)
})
const onClose = (e: MouseEvent) => {
  console.log('e', e)
}
const onDynamicClose = (item: TagItem, index: number) => {
  console.log('item', item)
  console.log('index', index)
}
</script>
<template>
  <va-space gap="small" align="center">
    <va-tag size="small" closable @close="onClose">爱在西元前</va-tag>
    <va-tag color="warning" closable @close="onClose">超人不会飞</va-tag>
    <va-tag color="blue" size="large" dynamic v-model:value="strTags" @dynamic-close="onDynamicClose" />
  </va-space>
</template>
```

:::

## 自定义动态标签排列

_通过 `spaceProps` 配置标签组的排列方式，`Space` 支持的全部配置均可透传_

<br/>

<va-tag dynamic color="blue" size="large" :space-props="{ vertical: true, gap: 12 }" v-model:value="customLayoutTags" @dynamic-close="onDynamicClose" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TagItem } from 'vue-amazing-ui'
const strTags = ref<string[]>(['天空', '大海', '湖泊'])
const onDynamicClose = (item: TagItem, index: number) => {
  console.log(item, index)
}
</script>
<template>
  <va-tag
    dynamic
    color="blue"
    size="large"
    :space-props="{ vertical: true, gap: 12 }"
    v-model:value="strTags"
    @dynamic-close="onDynamicClose"
  />
</template>
```

:::

## 自定义配色

_对象形式可分别指定背景、文字与边框色，适合浅色底等需要自定义文字色的场景_

<br/>

<va-space gap="small">
  <va-tag :color="{ color: '#f0f0f0', textColor: '#333333', borderColor: '#d9d9d9' }">浅色底</va-tag>
  <va-tag :color="{ color: '#ffe7ba', textColor: '#ad4e00' }">文字色独立</va-tag>
  <va-tag :color="{ textColor: '#1677ff', borderColor: '#1677ff' }">仅文字与边框</va-tag>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="small">
    <va-tag :color="{ color: '#f0f0f0', textColor: '#333333', borderColor: '#d9d9d9' }">浅色底</va-tag>
    <va-tag :color="{ color: '#ffe7ba', textColor: '#ad4e00' }">文字色独立</va-tag>
    <va-tag :color="{ textColor: '#1677ff', borderColor: '#1677ff' }">仅文字与边框</va-tag>
  </va-space>
</template>
```

:::

## 禁用

_禁用后不再响应点击与关闭，可选择标签也不再切换选中态_

<br/>

<va-space gap="small">
  <va-tag disabled>不可点击</va-tag>
  <va-tag disabled closable>不可关闭</va-tag>
  <va-tag disabled color="success">success</va-tag>
  <va-checkable-tag disabled>不可选择</va-checkable-tag>
  <va-checkable-tag disabled checked>已选中且禁用</va-checkable-tag>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="small">
    <va-tag disabled>不可点击</va-tag>
    <va-tag disabled closable>不可关闭</va-tag>
    <va-tag disabled color="success">success</va-tag>
    <va-checkable-tag disabled>不可选择</va-checkable-tag>
    <va-checkable-tag disabled checked>已选中且禁用</va-checkable-tag>
  </va-space>
</template>
```

:::

## 圆角

<va-space gap="small">
  <va-tag round>圆角标签</va-tag>
  <va-tag round color="processing">processing</va-tag>
  <va-tag round closable>可关闭</va-tag>
  <va-checkable-tag round checked>可选</va-checkable-tag>
</va-space>

::: details Show Code

```vue
<template>
  <va-space gap="small">
    <va-tag round>圆角标签</va-tag>
    <va-tag round color="processing">processing</va-tag>
    <va-tag round closable>可关闭</va-tag>
    <va-checkable-tag round checked>可选</va-checkable-tag>
  </va-space>
</template>
```

:::

## 自定义关闭图标

_`closeIcon` 属性接受字符串 / VNode / 渲染函数，也可用 `closeIcon` 插槽整体替换默认图标。_

<br/>

<va-space gap="small">
  <va-tag closable :close-icon="h(CloseOutlined)">属性形态</va-tag>
  <va-tag closable>
    <template #closeIcon>
      <CloseOutlined />
    </template>
    插槽形态
  </va-tag>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { h } from 'vue'
import { CloseOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space gap="small">
    <va-tag closable :close-icon="h(CloseOutlined)">属性形态</va-tag>
    <va-tag closable>
      <template #closeIcon>
        <CloseOutlined />
      </template>
      插槽形态
    </va-tag>
  </va-space>
</template>
```

:::

## APIs

### Tag Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| value <va-tag color="cyan">v-model</va-tag> | 动态标签数组，仅当 `dynamic: true` 时生效；数组形态按首项类型判定，空数组时新增按对象项（`TagItem`）处理 | string[] &#124; [TagItem](#tagitem-type)[] | [] |
| icon | 设置图标，支持字符串 / VNode / 渲染函数；插槽形态请用 `#icon` | string &#124; VNode &#124; (() => VNode) | undefined |
| closeIcon | 自定义关闭图标，支持字符串 / VNode / 渲染函数；插槽形态请用 `#closeIcon` | string &#124; VNode &#124; (() => VNode) | undefined |
| color | 标签颜色。预置色板：`'pink'`, `'red'`, `'yellow'`, `'orange'`, `'cyan'`, `'green'`, `'blue'`, `'purple'`, `'geekblue'`, `'magenta'`, `'volcano'`, `'gold'`, `'lime'`；状态色：`'success'`, `'processing'`, `'error'`, `'warning'`, `'default'`；色板色支持 `-inverse` 深色底变体（如 `'pink-inverse'`）；也可传具体色值，或用 [TagColor](#tagcolor-type) 分别指定背景、文字与边框色 | string &#124; [TagColor](#tagcolor-type) | undefined |
| size | 标签尺寸 | 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| round | 是否圆角胶囊形 | boolean | false |
| bordered | 是否有边框 | boolean | true |
| disabled | 是否禁用，禁用后不响应点击与关闭 | boolean | false |
| closable | 标签是否可以关闭 | boolean | false |
| dynamic | 是否启用标签动态添加和删除 | boolean | false |
| triggerClickOnClose | 点击关闭按钮时是否同时触发标签的 `click` | boolean | false |
| spaceProps | `Space` 组件属性配置，参考 [Space Props](./space.md#space-props) ，仅当 `dynamic: true` 时生效 | [SpaceProps](./space.md#space-props) | {} |

### TagColor Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| color? | 背景色 | string |
| textColor? | 文字色，同时作用于关闭图标 | string |
| borderColor? | 边框色 | string |

### TagItem Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| label? | 标签文本 | string |
| closable? | 标签是否可以关闭，默认 `true` | boolean |
| color? | 标签颜色 | string |
| icon? | 设置图标，支持字符串 / VNode / 渲染函数 | string &#124; VNode &#124; (() => VNode) |
| size? | 标签尺寸，默认取组件的 `size` | 'small' &#124; 'middle' &#124; 'large' |
| bordered? | 是否有边框，默认取组件的 `bordered` | boolean |
| disabled? | 是否禁用，默认取组件的 `disabled` | boolean |

### CheckableTag Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| checked <va-tag color="cyan">v-model</va-tag> | 是否选中，未传时按非受控处理（初值 `false`） | boolean | undefined |
| disabled | 是否禁用，禁用后不响应点击与选中切换 | boolean | false |

> **属性透传**：`round` / `size` 等 `Tag` 的属性可直接写在 `CheckableTag` 上，会透传给内部的 `Tag`。

## Slots

`Tag` 的插槽如下；`CheckableTag` 只支持默认插槽。

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| icon | 自定义图标 | v-slot:icon="{ item, icon, index }" |
| closeIcon | 自定义关闭图标 | v-slot:closeIcon="{ item, index }" |
| label | 自定义标签文本 | v-slot:label="{ item, label, index }" |
| default | 自定义内容 | v-slot:default |

> `item` / `index` 由动态标签组（`dynamic`）提供：单个标签下 `#icon` 只带 `icon`（与自身 `icon` 属性同源），`#closeIcon` 无作用域参数，`#label` 不渲染。

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| close | 关闭时的回调，调用 `event.preventDefault()` 可阻止关闭（动态标签组下为不从数组中移除） | (e: MouseEvent) => void |
| click | 点击标签时的回调，`CheckableTag` 同样派发 | (e: MouseEvent) => void |
| dynamicClose | 启用标签动态添加和删除时关闭的回调 | (item: [TagItem](#tagitem-type), index: number) => void |
| change | `CheckableTag` 选中状态变化时的回调 | (checked: boolean) => void |
