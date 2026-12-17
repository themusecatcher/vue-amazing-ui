# 评论 Comment

<GlobalElement />

_对网站内容的反馈、评价和讨论_

## 何时使用

- 对于事物的讨论，比如评论、回复等

<script setup lang="ts">
import { h, ref } from 'vue'
import { LikeFilled, LikeOutlined, DislikeFilled, DislikeOutlined, UserOutlined } from '@ant-design/icons-vue'
// 基本评论
const likes = ref<number>(0)
const dislikes = ref<number>(0)
const action = ref<string>()
function like() {
  likes.value = 1
  dislikes.value = 0
  action.value = 'liked'
}
function dislike() {
  likes.value = 0
  dislikes.value = 1
  action.value = 'disliked'
}
// 配合 List 组件
const listData = [
  {
    actions: ['Reply to'],
    author: 'Han Solo',
    avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=1',
    content:
      'We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.',
    datetime: '2 days ago'
  },
  {
    actions: ['Reply to'],
    author: 'Han Solo',
    avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=2',
    content:
      'We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.',
    datetime: '3 days ago'
  }
]
// 回复框
interface CommentItem {
  author: string
  avatar: string
  content: string
  datetime: string
}
const comments = ref<CommentItem[]>([])
const submitting = ref<boolean>(false)
const value = ref<string>('')
function handleSubmit() {
  if (!value.value) {
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    comments.value = [
      {
        author: 'Han Solo',
        avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=me',
        content: value.value,
        datetime: 'just now'
      },
      ...comments.value
    ]
    value.value = ''
  }, 1000)
}
</script>

## 基本评论

_一个基本的评论组件，带有作者、头像、时间和操作_

<br/>

<va-comment>
  <template #actions>
    <span key="comment-basic-like">
      <va-tooltip tooltip="Like" style="display: inline-block">
        <LikeFilled v-if="action === 'liked'" @click="like" />
        <LikeOutlined v-else @click="like" />
      </va-tooltip>
      <span style="padding-left: 8px; cursor: auto">{{ likes }}</span>
    </span>
    <span key="comment-basic-dislike">
      <va-tooltip tooltip="Dislike" style="display: inline-block">
        <DislikeFilled v-if="action === 'disliked'" @click="dislike" />
        <DislikeOutlined v-else @click="dislike" />
      </va-tooltip>
      <span style="padding-left: 8px; cursor: auto">{{ dislikes }}</span>
    </span>
    <span key="comment-basic-reply-to">Reply to</span>
  </template>
  <template #author><a>Han Solo</a></template>
  <template #avatar>
    <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
  </template>
  <template #content>
    <p>
      We supply a series of design principles, practical patterns and high quality design resources (Sketch and
      Axure), to help people create their product prototypes beautifully and efficiently.
    </p>
  </template>
  <template #datetime>
    <va-tooltip tooltip="2016-11-22 11:22:33" style="display: inline-block">
      <span>8 hours ago</span>
    </va-tooltip>
  </template>
</va-comment>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { LikeFilled, LikeOutlined, DislikeFilled, DislikeOutlined } from '@ant-design/icons-vue'
const likes = ref<number>(0)
const dislikes = ref<number>(0)
const action = ref<string>()
function like() {
  likes.value = 1
  dislikes.value = 0
  action.value = 'liked'
}
function dislike() {
  likes.value = 0
  dislikes.value = 1
  action.value = 'disliked'
}
</script>
<template>
  <va-comment>
    <template #actions>
      <span key="comment-basic-like">
        <va-tooltip tooltip="Like" style="display: inline-block">
          <LikeFilled v-if="action === 'liked'" @click="like" />
          <LikeOutlined v-else @click="like" />
        </va-tooltip>
        <span style="padding-left: 8px; cursor: auto">{{ likes }}</span>
      </span>
      <span key="comment-basic-dislike">
        <va-tooltip tooltip="Dislike" style="display: inline-block">
          <DislikeFilled v-if="action === 'disliked'" @click="dislike" />
          <DislikeOutlined v-else @click="dislike" />
        </va-tooltip>
        <span style="padding-left: 8px; cursor: auto">{{ dislikes }}</span>
      </span>
      <span key="comment-basic-reply-to">Reply to</span>
    </template>
    <template #author><a>Han Solo</a></template>
    <template #avatar>
      <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
    </template>
    <template #content>
      <p>
        We supply a series of design principles, practical patterns and high quality design resources (Sketch and
        Axure), to help people create their product prototypes beautifully and efficiently.
      </p>
    </template>
    <template #datetime>
      <va-tooltip tooltip="2016-11-22 11:22:33" style="display: inline-block">
        <span>8 hours ago</span>
      </va-tooltip>
    </template>
  </va-comment>
</template>
```

:::

## 配合 `List` 组件

_配合 `List` 组件展现评论列表_

<br/>

<va-list :header="`${listData.length} replies`">
  <va-list-item v-for="(item, index) in listData" :key="index">
    <va-comment :author="item.author" :avatar="item.avatar">
      <template #actions>
        <span v-for="(act, idx) in item.actions" :key="idx">{{ act }}</span>
      </template>
      <template #content>
        <p>{{ item.content }}</p>
      </template>
      <template #datetime>
        <va-tooltip :tooltip="item.datetime" style="display: inline-block">
          <span>{{ item.datetime }}</span>
        </va-tooltip>
      </template>
    </va-comment>
  </va-list-item>
</va-list>

::: details Show Code

```vue
<script setup lang="ts">
const listData = [
  {
    actions: ['Reply to'],
    author: 'Han Solo',
    avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=1',
    content:
      'We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.',
    datetime: '2 days ago'
  },
  {
    actions: ['Reply to'],
    author: 'Han Solo',
    avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=2',
    content:
      'We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.',
    datetime: '3 days ago'
  }
]
</script>
<template>
  <va-list :header="`${listData.length} replies`">
    <va-list-item v-for="(item, index) in listData" :key="index">
      <va-comment :author="item.author" :avatar="item.avatar">
        <template #actions>
          <span v-for="(act, idx) in item.actions" :key="idx">{{ act }}</span>
        </template>
        <template #content>
          <p>{{ item.content }}</p>
        </template>
        <template #datetime>
          <va-tooltip :tooltip="item.datetime" style="display: inline-block">
            <span>{{ item.datetime }}</span>
          </va-tooltip>
        </template>
      </va-comment>
    </va-list-item>
  </va-list>
</template>
```

:::

## 嵌套评论

_评论可以嵌套_

<br/>

<va-comment>
  <template #actions>
    <span key="comment-nested-reply-to">Reply to</span>
  </template>
  <template #author><a>Han Solo</a></template>
  <template #avatar>
    <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
  </template>
  <template #content>
    <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
  </template>
  <va-comment>
    <template #actions>
      <span>Reply to</span>
    </template>
    <template #author><a>Han Solo</a></template>
    <template #avatar>
      <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han2" alt="Han Solo" />
    </template>
    <template #content>
      <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
    </template>
    <va-comment>
      <template #actions>
        <span>Reply to</span>
      </template>
      <template #author><a>Han Solo</a></template>
      <template #avatar>
        <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han3" alt="Han Solo" />
      </template>
      <template #content>
        <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
      </template>
    </va-comment>
    <va-comment>
      <template #actions>
        <span>Reply to</span>
      </template>
      <template #author><a>Han Solo</a></template>
      <template #avatar>
        <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han4" alt="Han Solo" />
      </template>
      <template #content>
        <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
      </template>
    </va-comment>
  </va-comment>
</va-comment>

::: details Show Code

```vue
<template>
  <va-comment>
    <template #actions>
      <span key="comment-nested-reply-to">Reply to</span>
    </template>
    <template #author><a>Han Solo</a></template>
    <template #avatar>
      <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
    </template>
    <template #content>
      <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
    </template>
    <va-comment>
      <template #actions>
        <span>Reply to</span>
      </template>
      <template #author><a>Han Solo</a></template>
      <template #avatar>
        <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han2" alt="Han Solo" />
      </template>
      <template #content>
        <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
      </template>
      <va-comment>
        <template #actions>
          <span>Reply to</span>
        </template>
        <template #author><a>Han Solo</a></template>
        <template #avatar>
          <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han3" alt="Han Solo" />
        </template>
        <template #content>
          <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
        </template>
      </va-comment>
      <va-comment>
        <template #actions>
          <span>Reply to</span>
        </template>
        <template #author><a>Han Solo</a></template>
        <template #avatar>
          <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han4" alt="Han Solo" />
        </template>
        <template #content>
          <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure).</p>
        </template>
      </va-comment>
    </va-comment>
  </va-comment>
</template>
```

:::

## 回复框

_评论编辑器组件提供了相同样式的封装以支持自定义评论编辑器_

<br/>

<va-list v-if="comments.length" :header="`${comments.length} ${comments.length > 1 ? 'replies' : 'reply'}`">
  <va-list-item v-for="(item, index) in comments" :key="index">
    <va-comment :author="item.author" :avatar="item.avatar" :content="item.content" :datetime="item.datetime" />
  </va-list-item>
</va-list>
<va-comment>
  <template #avatar>
    <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=me" alt="Han Solo" />
  </template>
  <template #content>
    <va-textarea v-model:value="value" :rows="4" />
    <va-button html-type="submit" :loading="submitting" type="primary" style="margin-top: 10px;" @click="handleSubmit">
      Add Comment
    </va-button>
  </template>
</va-comment>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
interface CommentItem {
  author: string
  avatar: string
  content: string
  datetime: string
}
const comments = ref<CommentItem[]>([])
const submitting = ref<boolean>(false)
const value = ref<string>('')
function handleSubmit() {
  if (!value.value) {
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    comments.value = [
      {
        author: 'Han Solo',
        avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=me',
        content: value.value,
        datetime: 'just now'
      },
      ...comments.value
    ]
    value.value = ''
  }, 1000)
}
</script>
<template>
  <va-list v-if="comments.length" :header="`${comments.length} ${comments.length > 1 ? 'replies' : 'reply'}`">
    <va-list-item v-for="(item, index) in comments" :key="index">
      <va-comment :author="item.author" :avatar="item.avatar" :content="item.content" :datetime="item.datetime" />
    </va-list-item>
  </va-list>
  <va-comment>
    <template #avatar>
      <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=me" alt="Han Solo" />
    </template>
    <template #content>
      <va-textarea v-model:value="value" :rows="4" />
      <va-button html-type="submit" :loading="submitting" type="primary" style="margin-top: 10px;" @click="handleSubmit">
        Add Comment
      </va-button>
    </template>
  </va-comment>
</template>
```

:::

## 自定义头像

_头像属性支持 `VNode` / 渲染函数，也可继续使用 `#avatar` 插槽自定义_

<br/>

<va-comment author="Han Solo" datetime="2 days ago" :avatar="() => h(UserOutlined, { style: 'font-size: 32px' })">
  <template #content>
    <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.</p>
  </template>
</va-comment>
<va-comment author="Han Solo" datetime="2 days ago">
  <template #avatar>
    <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
  </template>
  <template #content>
    <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.</p>
  </template>
</va-comment>

::: details Show Code

```vue
<script setup lang="ts">
import { h } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-comment author="Han Solo" datetime="2 days ago" :avatar="() => h(UserOutlined, { style: 'font-size: 32px' })">
    <template #content>
      <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.</p>
    </template>
  </va-comment>
  <va-comment author="Han Solo" datetime="2 days ago">
    <template #avatar>
      <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
    </template>
    <template #content>
      <p>We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.</p>
    </template>
  </va-comment>
</template>
```

:::

## APIs

### Comment Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| actions | 在评论内容下面呈现的操作项列表 | Array<string &#124; VNode> | undefined |
| author | 要显示为评论作者的元素 | string | undefined |
| avatar | 要显示为评论头像的元素，通常为头像图片地址；`prop` 支持 `VNode` / 渲染函数，插槽形态请用同名 `#avatar` 插槽 | string &#124; VNode &#124; (() => VNode) | undefined |
| content | 评论的主要内容 | string | undefined |
| datetime | 展示时间描述 | string | undefined |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| actions | 在评论内容下面呈现的操作项列表 | v-slot:actions |
| author | 要显示为评论作者的元素 | v-slot:author |
| avatar | 要显示为评论头像的元素 | v-slot:avatar |
| content | 评论的主要内容 | v-slot:content |
| datetime | 展示时间描述 | v-slot:datetime |
| default | 嵌套评论，通常用于展示评论回复 | v-slot:default |
