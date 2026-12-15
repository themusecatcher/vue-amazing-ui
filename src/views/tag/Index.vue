<script setup lang="ts">
import { h, ref } from 'vue'
import {
  AppleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  MinusCircleOutlined,
  SyncOutlined,
  TwitterOutlined,
  YoutubeOutlined,
  InstagramOutlined
} from '@ant-design/icons-vue'
import type { TagItem } from 'vue-amazing-ui'
const onClose = (e: Event) => {
  console.log('close', e)
}
const onDynamicClose = (item: TagItem, index: number) => {
  console.log('dynamicClose', item, index)
}
// 可选择标签：每个标签各自独立受控，操作任一标签不联动其余标签
const checkableOptions = ['Movies', 'Books', 'Music', 'Sports']
const checkableTags = ref([false, true, false, false])
const onCheckableChange = (tag: string, checked: boolean) => {
  console.log('checkable', tag, checked)
}
// 动态添加和删除：字符串数组与对象数组分别独立绑定
const dynamicTags = ref<string[]>(['天空', '大海', '湖泊'])
const objectTags = ref<TagItem[]>([
  { label: '天空', color: 'processing' },
  { label: '大海', closable: false, color: 'error' },
  { label: '湖泊', color: 'pink' }
])
// 热门标签：选中项汇总为父侧集合，标签只上报变更，结果实时回显
const hotTags = ['Movies', 'Books', 'Music', 'Sports']
const selectedTags = ref<string[]>([])
function toggleTag(list: string[], tag: string, checked: boolean) {
  return checked ? [...list, tag] : list.filter((value) => value !== tag)
}
const onHotTagChange = (tag: string, checked: boolean) => {
  selectedTags.value = toggleTag(selectedTags.value, tag, checked)
}
const sizeTags = ref<string[]>(['天空', '大海', '湖泊'])
const layoutTags = ref<string[]>(['天空', '大海', '湖泊'])
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本用法</h2>
    <va-space gap="small">
      <va-tag>Tag 1</va-tag>
      <va-tag><a href="https://themusecatcher.blog.csdn.net">Link</a></va-tag>
      <va-tag closable @close="onClose">Tag 2</va-tag>
      <va-tag closable @close.prevent>Prevent Default</va-tag>
    </va-space>
    <h2 class="mt30 mb10">可选择标签</h2>
    <p class="mb10">通过 <code>CheckableTag</code> 实现 Checkbox 效果，点击或按 Enter / Space 切换。</p>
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
    <h2 class="mt30 mb10">多彩标签</h2>
    <p class="mb10">预设色板覆盖常用场景；预设值不满足需求时可直接传具体色值。</p>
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
    <br />
    <br />
    <va-space gap="small">
      <va-tag color="pink-inverse">pink-inverse</va-tag>
      <va-tag color="blue-inverse">blue-inverse</va-tag>
      <va-tag color="green-inverse">green-inverse</va-tag>
    </va-space>
    <br />
    <br />
    <va-space gap="small">
      <va-tag color="#f50">#f50</va-tag>
      <va-tag color="#2db7f5">#2db7f5</va-tag>
      <va-tag color="#87d068">#87d068</va-tag>
      <va-tag color="#108ee9">#108ee9</va-tag>
    </va-space>
    <h2 class="mt30 mb10">动态添加和删除</h2>
    <p class="mb10">使用字符串格式数组</p>
    <va-tag dynamic v-model:value="dynamicTags" @dynamic-close="onDynamicClose" />
    <p class="mt30 mb10"> 使用对象格式数组，配合 <code>label</code> / <code>icon</code> 插槽自定义单项内容 </p>
    <va-tag dynamic v-model:value="objectTags">
      <template #label="{ label, index }">
        <template v-if="index === 1">{{ label }} {{ index }}</template>
        <template v-else>{{ label }}</template>
      </template>
      <template #icon="{ index }">
        <template v-if="index === 0">
          <CheckCircleOutlined />
        </template>
      </template>
    </va-tag>
    <h2 class="mt30 mb10">热门标签</h2>
    <p class="mb10">选择你感兴趣的话题，选中项汇总成集合实时回显（与「可选择标签」的独立受控不同）。</p>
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
    <p class="mt10 demo-label">已选话题：{{ selectedTags.length ? selectedTags.join('、') : '暂无' }}</p>
    <h2 class="mt30 mb10">图标按钮</h2>
    <p class="mb10">设置 <code>icon</code> 属性或在 <code>icon</code> 插槽内放置图标。</p>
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
    <h2 class="mt30 mb10">预设状态的标签</h2>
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
    <h2 class="mt30 mb10">无边框</h2>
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
    <h2 class="mt30 mb10">三种尺寸</h2>
    <va-space gap="small" align="center">
      <va-tag size="small" closable @close="onClose">爱在西元前</va-tag>
      <va-tag color="warning" closable @close="onClose">超人不会飞</va-tag>
      <va-tag color="blue" size="large" dynamic v-model:value="sizeTags" @dynamic-close="onDynamicClose" />
    </va-space>
    <h2 class="mt30 mb10">自定义动态标签排列</h2>
    <p class="mb10">通过 <code>spaceProps</code> 配置标签组的排列方式，<code>Space</code> 支持的全部配置均可透传</p>
    <va-tag
      dynamic
      color="blue"
      size="large"
      :space-props="{ vertical: true, gap: 12 }"
      v-model:value="layoutTags"
      @dynamic-close="onDynamicClose"
    />
    <h2 class="mt30 mb10">自定义配色</h2>
    <p class="mb10">对象形式可分别指定背景、文字与边框色，适合浅色底等需要自定义文字色的场景</p>
    <va-space gap="small">
      <va-tag :color="{ color: '#f0f0f0', textColor: '#333333', borderColor: '#d9d9d9' }">浅色底</va-tag>
      <va-tag :color="{ color: '#ffe7ba', textColor: '#ad4e00' }">文字色独立</va-tag>
      <va-tag :color="{ textColor: '#1677ff', borderColor: '#1677ff' }">仅文字与边框</va-tag>
    </va-space>
    <h2 class="mt30 mb10">禁用</h2>
    <p class="mb10">禁用后不再响应点击与关闭，可选择标签也不再切换选中态</p>
    <va-space gap="small">
      <va-tag disabled>不可点击</va-tag>
      <va-tag disabled closable>不可关闭</va-tag>
      <va-tag disabled color="success">success</va-tag>
      <va-checkable-tag disabled>不可选择</va-checkable-tag>
      <va-checkable-tag disabled checked>已选中且禁用</va-checkable-tag>
    </va-space>
    <h2 class="mt30 mb10">圆角</h2>
    <va-space gap="small">
      <va-tag round>圆角标签</va-tag>
      <va-tag round color="processing">processing</va-tag>
      <va-tag round closable>可关闭</va-tag>
      <va-checkable-tag round checked>可选</va-checkable-tag>
    </va-space>
    <h2 class="mt30 mb10">自定义关闭图标</h2>
    <p class="mb10"><code>closeIcon</code> 属性或同名插槽均可替换默认关闭图标。</p>
    <va-space gap="small">
      <va-tag closable :close-icon="h(CloseOutlined)">属性形态</va-tag>
      <va-tag closable>
        <template #closeIcon>
          <CloseOutlined />
        </template>
        插槽形态
      </va-tag>
    </va-space>
  </div>
</template>
