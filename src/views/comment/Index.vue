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
/** 回复框 */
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
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本评论</h2>
    <p class="mb10">一个基本的评论组件，带有作者、头像、时间和操作</p>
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
    <h2 class="mt30 mb10">配合 List 组件</h2>
    <p class="mb10">配合 <code>List</code> 组件展现评论列表</p>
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
    <h2 class="mt30 mb10">嵌套评论</h2>
    <p class="mb10">评论可以嵌套</p>
    <va-comment>
      <template #actions>
        <span key="comment-nested-reply-to">Reply to</span>
      </template>
      <template #author><a>Han Solo</a></template>
      <template #avatar>
        <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
      </template>
      <template #content>
        <p
          >We supply a series of design principles, practical patterns and high quality design resources (Sketch and
          Axure).</p
        >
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
          <p
            >We supply a series of design principles, practical patterns and high quality design resources (Sketch and
            Axure).</p
          >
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
            <p
              >We supply a series of design principles, practical patterns and high quality design resources (Sketch and
              Axure).</p
            >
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
            <p
              >We supply a series of design principles, practical patterns and high quality design resources (Sketch and
              Axure).</p
            >
          </template>
        </va-comment>
      </va-comment>
    </va-comment>
    <h2 class="mt30 mb10">回复框</h2>
    <p class="mb10">评论编辑器组件提供了相同样式的封装以支持自定义评论编辑器</p>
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
        <va-button html-type="submit" :loading="submitting" type="primary" class="mt10" @click="handleSubmit">
          Add Comment
        </va-button>
      </template>
    </va-comment>
    <h2 class="mt30 mb10">自定义头像</h2>
    <p class="mb10">头像属性支持 <code>VNode</code> / 渲染函数，也可继续使用 <code>#avatar</code> 插槽自定义</p>
    <va-comment author="Han Solo" datetime="2 days ago" :avatar="() => h(UserOutlined, { style: 'font-size: 32px' })">
      <template #content>
        <p>
          We supply a series of design principles, practical patterns and high quality design resources (Sketch and
          Axure), to help people create their product prototypes beautifully and efficiently.
        </p>
      </template>
    </va-comment>
    <va-comment author="Han Solo" datetime="2 days ago">
      <template #avatar>
        <va-avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=han" alt="Han Solo" />
      </template>
      <template #content>
        <p>
          We supply a series of design principles, practical patterns and high quality design resources (Sketch and
          Axure), to help people create their product prototypes beautifully and efficiently.
        </p>
      </template>
    </va-comment>
  </div>
</template>
