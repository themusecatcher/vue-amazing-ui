<script setup lang="ts">
import { ref, reactive, h } from 'vue'
import type { ListProps } from 'vue-amazing-ui'
import { UserOutlined, StarOutlined, LikeOutlined, MessageOutlined } from '@ant-design/icons-vue'
const listData = ref([
  {
    title: 'Vue Amazing UI Title 1',
    description: 'Vue Amazing UI, An Amazing Vue 3 UI Component Library.',
    content: 'content'
  },
  {
    title: 'Vue Amazing UI Title 2',
    description: 'Vue Amazing UI, An Amazing Vue 3 UI Component Library.',
    content: 'content'
  },
  {
    title: 'Vue Amazing UI Title 3',
    description: 'Vue Amazing UI, An Amazing Vue 3 UI Component Library.',
    content: 'content'
  },
  {
    title: 'Vue Amazing UI Title 4',
    description: 'Vue Amazing UI, An Amazing Vue 3 UI Component Library.',
    content: 'content'
  }
])
const bordered = ref(true)
const simpleListData = ref([
  {
    title: 'Vue Amazing UI Title 1',
    description: 'An Amazing Vue 3 UI Component Library.',
    content: 'content'
  },
  {
    title: 'Vue Amazing UI Title 2',
    description: 'An Amazing Vue 3 UI Component Library.',
    content: 'content'
  },
  {
    title: 'Vue Amazing UI Title 3',
    description: 'An Amazing Vue 3 UI Component Library.',
    content: 'content'
  },
  {
    title: 'Vue Amazing UI Title 4',
    description: 'An Amazing Vue 3 UI Component Library.',
    content: 'content'
  }
])
const simpleList = ref([
  'Vue Amazing UI is developed using TypeScript',
  'An Amazing Vue 3 UI Component Library',
  'Streamline web development with Vue Amazing UI',
  'Incredible Vue components for modern web design',
  'Transform your Vue interface with Vue Amazing UI'
])
const sizeOptions = [
  {
    label: 'small',
    value: 'small'
  },
  {
    label: 'middle',
    value: 'middle'
  },
  {
    label: 'large',
    value: 'large'
  }
]
const size = ref<ListProps['size']>('middle')
const loading = ref(true)
const allListData = ref<any[]>([])
for (let i = 1; i <= 8; i++) {
  allListData.value.push({
    href: 'https://themusecatcher.github.io/vue-amazing-ui/',
    title: `Vue Amazing UI part ${i}`,
    avatar: 'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg',
    description: 'Vue Amazing UI, An Amazing Vue 3 UI Component Library.',
    content:
      'Vue Amazing UI supplies streamline web development, incredible Vue components for modern web design and transform your Vue interface completely.'
  })
}
const paginationListData = ref<any[]>([])
paginationListData.value = allListData.value.slice(0, 3)
const pagination = {
  defaultPageSize: 3,
  total: 8,
  onChange: (page: number, pageSize: number) => {
    console.log('change page', page)
    console.log('change pageSize', pageSize)
    const start = (page - 1) * pageSize + 1
    const end = page * pageSize > 8 ? 8 : page * pageSize
    paginationListData.value = allListData.value.slice(start - 1, end)
  }
}
const allConfigListData = ref<any[]>([])
for (let i = 1; i <= 30; i++) {
  allConfigListData.value.push({
    href: 'https://themusecatcher.github.io/vue-amazing-ui/',
    title: `Vue Amazing UI Title ${i}`,
    description: 'Vue Amazing UI, An Amazing Vue 3 UI Component Library.',
    content: 'Incredible Vue components for modern web design'
  })
}
const configListData = ref<any[]>([])
configListData.value = allConfigListData.value.slice(0, 5)
const state = reactive({
  bordered: true,
  vertical: false,
  split: true,
  size: 'middle',
  loading: false,
  hoverable: true,
  header: 'list header',
  footer: 'list footer',
  extra: 'extra',
  showPagination: true,
  pagination: {
    page: 1,
    pageSize: 5,
    total: 30,
    showTotal: (total: number, range: number[]) => `${range[0]}-${range[1]} of ${total} items`,
    showSizeChanger: true,
    showQuickJumper: true,
    onChange: (page: number, pageSize: number) => {
      console.log('change page', page)
      console.log('change pageSize', pageSize)
      // page / pageSize 传值即受控，需在此回写，否则分页器停在初值
      state.pagination.page = page
      state.pagination.pageSize = pageSize
      const start = (page - 1) * pageSize + 1
      const end = page * pageSize > state.pagination.total ? state.pagination.total : page * pageSize
      configListData.value = allConfigListData.value.slice(start - 1, end)
    }
  }
})
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-list>
      <va-list-item v-for="(data, index) in listData" :key="index" :title="data.title">
        <template #avatar>
          <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
        </template>
        <template #description>
          {{ data.description }}
        </template>
      </va-list-item>
    </va-list>
    <h2 class="mt30 mb10">隐藏分割线</h2>
    <va-list :split="false">
      <va-list-item v-for="(data, index) in listData" :key="index" :title="data.title">
        <template #avatar>
          <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
        </template>
        <template #description>
          {{ data.description }}
        </template>
      </va-list-item>
    </va-list>
    <h2 class="mt30 mb10">带边框列表</h2>
    <va-flex vertical>
      <va-space align="center"> bordered:<va-switch v-model:value="bordered" /> </va-space>
      <va-list :bordered="bordered">
        <template #header>
          <div>Header</div>
        </template>
        <va-list-item v-for="(data, index) in listData" :key="index" :title="data.title">
          <template #avatar>
            <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
          </template>
          <template #description>
            {{ data.description }}
          </template>
        </va-list-item>
        <template #footer>
          <div>Footer</div>
        </template>
      </va-list>
    </va-flex>
    <h2 class="mt30 mb10">三种尺寸</h2>
    <va-flex vertical>
      <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
      <va-row :gutter="32">
        <va-col :span="12">
          <va-list bordered :size="size">
            <va-list-item v-for="(data, index) in simpleListData" :key="index">
              <template #avatar>
                <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
              </template>
              <template #title>
                <a href="https://themusecatcher.github.io/vue-amazing-ui/">{{ data.title }}</a>
              </template>
              <template #description>
                {{ data.description }}
              </template>
            </va-list-item>
          </va-list>
        </va-col>
        <va-col :span="12">
          <va-list bordered :size="size">
            <template #header>
              <div>Header</div>
            </template>
            <va-list-item v-for="(data, index) in simpleList" :key="index">
              {{ data }}
            </va-list-item>
            <template #footer>
              <div>Footer</div>
            </template>
          </va-list>
        </va-col>
      </va-row>
    </va-flex>
    <h2 class="mt30 mb10">加载中</h2>
    <va-flex vertical>
      <va-space align="center"> Loading state:<va-switch v-model:value="loading" /> </va-space>
      <va-row :gutter="32">
        <va-col :span="12">
          <va-list bordered :loading="loading">
            <va-list-item v-for="(data, index) in simpleListData" :key="index" :title="data.title">
              <template #avatar>
                <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
              </template>
              <template #description>
                {{ data.description }}
              </template>
            </va-list-item>
          </va-list>
        </va-col>
        <va-col :span="12">
          <va-list bordered :loading="loading" :spin-props="{ indicator: 'dynamic-circle' }">
            <template #header>
              <div>Header</div>
            </template>
            <va-list-item v-for="(data, index) in simpleList" :key="index">
              {{ data }}
            </va-list-item>
            <template #footer>
              <div>Footer</div>
            </template>
          </va-list>
        </va-col>
      </va-row>
    </va-flex>
    <h2 class="mt30 mb10">暂无数据</h2>
    <va-list>
      <va-list-item v-for="(data, index) in []" :key="index"></va-list-item>
    </va-list>
    <h2 class="mt30 mb10">显示悬浮样式</h2>
    <va-row :gutter="32">
      <va-col :span="12">
        <va-list bordered hoverable>
          <va-list-item v-for="(data, index) in simpleListData" :key="index" :title="data.title">
            <template #avatar>
              <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
            </template>
            <template #description>
              {{ data.description }}
            </template>
          </va-list-item>
        </va-list>
      </va-col>
      <va-col :span="12">
        <va-list bordered hoverable>
          <template #header>
            <div>Header</div>
          </template>
          <va-list-item v-for="(data, index) in simpleList" :key="index">
            {{ data }}
          </va-list-item>
          <template #footer>
            <div>Footer</div>
          </template>
        </va-list>
      </va-col>
    </va-row>
    <h2 class="mt30 mb10">列表添加操作项</h2>
    <va-list>
      <va-list-item v-for="(data, index) in listData" :key="index" :title="data.title">
        <template #avatar>
          <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
        </template>
        <template #description>
          {{ data.description }}
        </template>
        {{ data.content }}
        <template #actions>
          <a>edit</a>
          <a>more</a>
        </template>
      </va-list-item>
    </va-list>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-list>
      <va-list-item
        :avatar-props="{
          icon: () => h(UserOutlined),
          size: 56
        }"
        :avatar-style="{ alignSelf: 'center' }"
        :title-style="{ fontSize: '20px' }"
        :description-style="{ fontSize: '16px' }"
        :content-style="{ fontSize: '18px', color: '#f50', marginLeft: '16px' }"
        :extra-style="{ overflow: 'hidden', borderRadius: '12px' }"
        v-for="(data, index) in listData"
        :key="index"
        :title="data.title"
      >
        <template #description>
          {{ data.description }}
        </template>
        {{ data.content }}
        <template #actions>
          <a>edit</a>
          <a>more</a>
        </template>
        <template #extra>
          <img
            class="extra-img"
            width="200"
            alt="extra"
            src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/2.jpg"
          />
        </template>
      </va-list-item>
    </va-list>
    <h2 class="mt30 mb10">竖排分页列表</h2>
    <va-list vertical size="large" show-pagination :pagination="pagination">
      <va-list-item v-for="(data, index) in paginationListData" :key="index">
        <template #title>
          <a :href="data.href" target="_blank">{{ data.title }}</a>
        </template>
        <template #avatar>
          <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
        </template>
        <template #description>
          {{ data.description }}
        </template>
        {{ data.content }}
        <template #actions>
          <span> <StarOutlined style="margin-right: 8px" />156 </span>
          <span> <LikeOutlined style="margin-right: 8px" />156 </span>
          <span> <MessageOutlined style="margin-right: 8px" />6 </span>
        </template>
        <template #extra>
          <img
            class="extra-img"
            width="272"
            alt="extra"
            src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg"
          />
        </template>
      </va-list-item>
      <template #footer>
        <div>
          <b>Vue Amazing UI</b>
          footer part
        </div>
      </template>
    </va-list>
    <h2 class="mt30 mb10">列表配置器</h2>
    <va-flex gap="large" vertical>
      <va-row :gutter="[24, 12]">
        <va-col :span="6">
          <va-space gap="small" vertical> bordered:<va-switch v-model:value="state.bordered" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> vertical:<va-switch v-model:value="state.vertical" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> split:<va-switch v-model:value="state.split" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            size:<va-radio-group :options="sizeOptions" v-model:value="state.size" button button-style="solid" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> loading:<va-switch v-model:value="state.loading" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> hoverable:<va-switch v-model:value="state.hoverable" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            header:<va-input v-model:value="state.header" placeholder="header" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical>
            footer:<va-input v-model:value="state.footer" placeholder="footer" />
          </va-flex>
        </va-col>
        <va-col :span="6">
          <va-flex gap="small" vertical> extra:<va-input v-model:value="state.extra" placeholder="extra" /> </va-flex>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical> showPagination:<va-switch v-model:value="state.showPagination" /> </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            showSizeChanger:<va-switch v-model:value="state.pagination.showSizeChanger" />
          </va-space>
        </va-col>
        <va-col :span="6">
          <va-space gap="small" vertical>
            showQuickJumper:<va-switch v-model:value="state.pagination.showQuickJumper" />
          </va-space>
        </va-col>
      </va-row>
      <va-list
        :bordered="state.bordered"
        :vertical="state.vertical"
        :split="state.split"
        :size="state.size as ListProps['size']"
        :loading="state.loading"
        :hoverable="state.hoverable"
        :header="state.header"
        :footer="state.footer"
        :showPagination="state.showPagination"
        :pagination="state.pagination"
      >
        <va-list-item v-for="(data, index) in configListData" :key="index" :extra="state.extra">
          <template #title>
            <a :href="data.href" target="_blank">{{ data.title }}</a>
          </template>
          <template #avatar>
            <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
          </template>
          <template #description>
            {{ data.description }}
          </template>
          {{ data.content }}
        </va-list-item>
      </va-list>
    </va-flex>
  </div>
</template>
<style lang="less" scoped>
.extra-img {
  display: inline-block;
  vertical-align: bottom;
}
</style>
