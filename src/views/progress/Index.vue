<script setup lang="ts">
import { ref, h } from 'vue'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
import type { ProgressProps } from 'vue-amazing-ui'
const percent = ref(80)
const lineCapOptions = [
  {
    label: 'round',
    value: 'round'
  },
  {
    label: 'butt',
    value: 'butt'
  }
]
const lineCap = ref<ProgressProps['lineCap']>('butt')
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
</script>
<template>
  <div style="width: 100%">
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-progress :percent="percent" />
    <h2 class="mt30 mb10">进度圈</h2>
    <va-space align="center">
      <va-progress type="circle" :percent="percent" />
      <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
      <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
    </va-space>
    <h2 class="mt30 mb10">完成进度条</h2>
    <va-flex vertical>
      <va-progress :percent="100" />
      <va-progress type="circle" :percent="100" />
    </va-flex>
    <h2 class="mt30">渐变进度条</h2>
    <p class="mb10"> 渐变进度条到达 100% 时保留渐变、不套用成功色；完成态的文案与图标仍转为成功色 </p>
    <p class="mb10">
      <code>strokeColor</code>: <code>{ '0%': '#108ee9', '100%': '#87d068', direction: 'right' }</code> 或
      <code>{ from: '#108ee9', to: '#87d068', direction: 'right' }</code>
    </p>
    <va-flex vertical>
      <va-progress
        :line-color="{
          '0%': '#108ee9',
          '100%': '#87d068'
        }"
        :percent="percent"
      />
      <va-space align="center">
        <va-progress
          type="circle"
          :line-color="{
            '0%': '#108ee9',
            '100%': '#87d068'
          }"
          :percent="percent"
        />
        <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
        <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-flex vertical>
      <va-progress
        style="--va-success-color: #ff6900"
        :line-size="24"
        :line-color="{
          '0%': '#108ee9',
          '100%': '#87d068',
          direction: 'left'
        }"
        :info-size="24"
        :percent="percent"
      />
      <va-space align="center">
        <va-progress
          style="--va-success-color: #ff6900"
          type="circle"
          :width="180"
          :line-size="14"
          :line-color="{
            '0%': '#108ee9',
            '100%': '#87d068',
            direction: 'left'
          }"
          :info-size="28"
          :percent="percent"
        />
        <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
        <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">自定义边缘形状</h2>
    <va-flex vertical>
      <va-radio-group :options="lineCapOptions" v-model:value="lineCap" button button-style="solid" />
      <va-progress
        :line-size="20"
        :line-color="{
          '0%': 'white',
          '100%': 'pink'
        }"
        :line-cap="lineCap"
        :info-size="20"
        :percent="percent"
      />
      <va-space align="center">
        <va-progress
          type="circle"
          :width="160"
          :line-size="12"
          :line-color="{
            '0%': '#e3f2fd',
            '100%': '#2080f0'
          }"
          :line-cap="lineCap"
          :info-size="24"
          :percent="percent"
        />
        <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
        <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
      </va-space>
    </va-flex>
    <h2 class="mt30 mb10">自定义文字</h2>
    <va-flex vertical>
      <va-progress
        :line-size="20"
        :info-size="20"
        :percent="percent"
        :format="(percent: number) => `$${percent}`"
        success="Done"
      />
      <va-progress style="--va-success-color: #d48806" :line-size="20" :info-size="20" :percent="percent">
        <template #format="{ percent }">
          <span style="color: #d4380d">{{ percent }}%</span>
        </template>
        <template #success>
          <span style="color: #d48806">Bingo</span>
        </template>
      </va-progress>
      <va-space align="center">
        <va-progress
          type="circle"
          :width="160"
          :line-size="12"
          :info-size="24"
          :percent="percent"
          :format="(percent: number) => `${percent} Days`"
          success="Done"
        />
        <va-progress
          style="--va-success-color: #d48806"
          type="circle"
          :width="160"
          :line-size="12"
          :info-size="24"
          :percent="percent"
        >
          <template #format="{ percent }">
            <span style="color: #d4380d">{{ percent }}%</span>
          </template>
          <template #success>
            <span style="color: #d48806">Bingo</span>
          </template>
        </va-progress>
        <va-button @click="onDecline(5)" size="large" :icon="h(MinusOutlined)">Decline</va-button>
        <va-button @click="onIncrease(5)" size="large" :icon="h(PlusOutlined)">Increase</va-button>
      </va-space>
    </va-flex>
  </div>
</template>
