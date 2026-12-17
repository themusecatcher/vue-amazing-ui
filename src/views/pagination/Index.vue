<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { PaginationProps } from 'vue-amazing-ui'
// 各分节独立绑定，操作任一用例不会联动其余用例
const basicPage = ref(1)
const placementPage = ref(1)
const sizePage = ref(1)
const pageAmountPage = ref(1)
const borderedPage = ref(1)
const changerPage = ref(1)
const hideChangerPage = ref(1)
const quickJumperPage = ref(1)
const goButtonPage = ref(1)
const totalTextPage = ref(1)
const disabledPage = ref(1)
const customOptionsPage = ref(1)
const configPage = ref(1)
const changerPageSize = ref(10)
const customOptionsPageSize = ref(10)
const configPageSize = ref(10)
const total = ref(500)
const placementOptions = [
  {
    label: 'left',
    value: 'left'
  },
  {
    label: 'center',
    value: 'center'
  },
  {
    label: 'right',
    value: 'right'
  }
]
const placement = ref<PaginationProps['placement']>('left')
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
const size = ref<PaginationProps['size']>('middle')
const pageAmountOptions = [
  {
    label: '3',
    value: 3
  },
  {
    label: '5',
    value: 5
  },
  {
    label: '7',
    value: 7
  }
]
const pageAmount = ref(5)
const bordered = ref(false)
const goButton = ref(false)
const totalOptions = [
  {
    label: '0',
    value: 0
  },
  {
    label: '5',
    value: 5
  },
  {
    label: '500',
    value: 500
  }
]
// 配置器：一次覆盖全部展示型属性，初值一律取组件属性默认值；
// total 保留 500（组件默认为 0，但 total 为 0 时整块分页隐藏，配置器将无内容可看）
const config = reactive({
  bordered: true,
  size: 'large' as PaginationProps['size'],
  placement: 'center' as PaginationProps['placement'],
  pageAmount: 5,
  disabled: false,
  hideOnSinglePage: false,
  showTotal: false,
  showQuickJumper: false,
  // 组件默认 undefined，total 大于 50 时生效为 true；开关只能表达布尔值，故取当前实际默认
  showSizeChanger: true,
  total: 500
})
function onChange(page: number, pageSize: number) {
  // 页码 page 或每页条数 pageSize 改变的回调
  console.log('change page', page)
  console.log('change pageSize', pageSize)
}
function pageSizeChange(page: number, pageSize: number) {
  // 每页条数 pageSize 变化的回调
  console.log('pageSizeChange page', page)
  console.log('pageSizeChange pageSize', pageSize)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-pagination v-model:page="basicPage" :total="50" @change="onChange" />
    <h2 class="mt30 mb10">自定义位置</h2>
    <va-flex vertical>
      <va-space align="center">
        placement:
        <va-radio-group :options="placementOptions" v-model:value="placement" button button-style="solid" />
      </va-space>
      <va-pagination v-model:page="placementPage" :total="total" :placement="placement" @change="onChange" />
    </va-flex>
    <h2 class="mt30 mb10">三种尺寸</h2>
    <va-flex vertical>
      <va-space align="center">
        size:
        <va-radio-group :options="sizeOptions" v-model:value="size" button button-style="solid" />
      </va-space>
      <va-pagination v-model:page="sizePage" :size="size" :total="total" show-quick-jumper @change="onChange" />
    </va-flex>
    <h2 class="mt30 mb10">自定义页码数量</h2>
    <va-flex vertical>
      <va-space align="center">
        pageAmount:
        <va-radio-group :options="pageAmountOptions" v-model:value="pageAmount" button button-style="solid" />
      </va-space>
      <va-pagination v-model:page="pageAmountPage" :total="total" :page-amount="pageAmount" @change="onChange" />
    </va-flex>
    <h2 class="mt30 mb10">无边框风格</h2>
    <va-flex vertical>
      <va-space align="center">
        bordered:
        <va-switch v-model:value="bordered" />
      </va-space>
      <va-pagination v-model:page="borderedPage" :total="total" :bordered="bordered" @change="onChange" />
      <va-pagination v-model:page="borderedPage" :total="total" :bordered="bordered" disabled @change="onChange" />
    </va-flex>
    <h2 class="mt30 mb10">自定义 pageSize 切换选项</h2>
    <va-pagination
      v-model:page="changerPage"
      v-model:page-size="changerPageSize"
      :total="total"
      :page-size-options="[10, 20, 30, 40, 50]"
      @change="onChange"
      @pageSizeChange="pageSizeChange"
    />
    <h2 class="mt30 mb10">隐藏 pageSize 切换器</h2>
    <va-pagination v-model:page="hideChangerPage" :total="total" :show-size-changer="false" @change="onChange" />
    <h2 class="mt30 mb10">快速跳转</h2>
    <va-pagination v-model:page="quickJumperPage" :total="total" show-quick-jumper @change="onChange" />
    <h2 class="mt30 mb10">跳转确认按钮</h2>
    <p class="mb10">
      <code>goButton</code> 传 <code>true</code> 取默认文案「确定」，传字符串则作为自定义文案；有按钮时失焦不再自动跳转
    </p>
    <va-flex vertical>
      <va-pagination
        v-model:page="goButtonPage"
        :total="total"
        :show-quick-jumper="{ goButton: true }"
        @change="onChange"
      />
      <va-pagination
        v-model:page="goButtonPage"
        :total="total"
        :show-quick-jumper="{ goButton: '前往' }"
        @change="onChange"
      />
    </va-flex>
    <h2 class="mt30 mb10">数据总数</h2>
    <va-flex vertical>
      <va-pagination v-model:page="totalTextPage" :total="total" show-total @change="onChange" />
      <va-pagination
        v-model:page="totalTextPage"
        :total="total"
        :show-total="(total: number) => `Total ${total} items`"
        @change="onChange"
      />
      <va-pagination
        v-model:page="totalTextPage"
        :total="total"
        :show-total="(total: number, range: number[]) => `${range[0]}-${range[1]} of ${total} items`"
        @change="onChange"
      />
    </va-flex>
    <h2 class="mt30 mb10">禁用</h2>
    <va-pagination disabled v-model:page="disabledPage" :total="total" show-quick-jumper @change="onChange" />
    <h2 class="mt30 mb10">自定义切换器与跳转框</h2>
    <p class="mb10">
      <code>changerProps</code> 透传给每页条数切换器（参考 Select Props），<code>jumperProps</code>
      透传给跳转输入框（参考 Input Props）
    </p>
    <va-pagination
      v-model:page="customOptionsPage"
      v-model:page-size="customOptionsPageSize"
      :total="total"
      show-quick-jumper
      :changer-props="{ width: 120 }"
      :jumper-props="{ placeholder: '页码', width: 56 }"
      @change="onChange"
      @pageSizeChange="pageSizeChange"
    />
    <h2 class="mt30 mb10">分页配置器</h2>
    <va-row :gutter="[24, 12]">
      <va-col :span="6">
        <va-space gap="small" vertical>
          bordered:
          <va-switch v-model:value="config.bordered" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          size:
          <va-radio-group :options="sizeOptions" v-model:value="config.size" button button-style="solid" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          placement:
          <va-radio-group :options="placementOptions" v-model:value="config.placement" button button-style="solid" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          pageAmount:
          <va-radio-group :options="pageAmountOptions" v-model:value="config.pageAmount" button button-style="solid" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          disabled:
          <va-switch v-model:value="config.disabled" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          hideOnSinglePage:
          <va-switch v-model:value="config.hideOnSinglePage" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          showTotal:
          <va-switch v-model:value="config.showTotal" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          showQuickJumper:
          <va-switch v-model:value="config.showQuickJumper" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          showSizeChanger:
          <va-switch v-model:value="config.showSizeChanger" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          total:
          <va-radio-group :options="totalOptions" v-model:value="config.total" button button-style="solid" />
        </va-space>
      </va-col>
      <va-col :span="6">
        <va-space gap="small" vertical>
          showQuickJumper.goButton:
          <va-switch v-model:value="goButton" :disabled="!config.showQuickJumper" />
        </va-space>
      </va-col>
    </va-row>
    <va-pagination
      v-model:page="configPage"
      v-model:page-size="configPageSize"
      v-bind="config"
      :show-quick-jumper="config.showQuickJumper ? { goButton } : false"
      class="mt30"
      @change="onChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
