<script setup lang="ts">
import { ref } from 'vue'
import { LikeOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons-vue'
import type { NumberAnimation } from 'vue-amazing-ui'
const defaultNumsRef = ref<InstanceType<typeof NumberAnimation> | null>(null)
const tabularNumsRef = ref<InstanceType<typeof NumberAnimation> | null>(null)
function formatter(value: string): string {
  console.log('value', value)
  return '1年有 ' + value + ' 天'
}
function playNumsCompare() {
  defaultNumsRef.value?.play()
  tabularNumsRef.value?.play()
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-row>
      <va-col :span="12">
        <va-statistic title="Active Users" :value="112893" />
      </va-col>
      <va-col :span="12">
        <va-statistic title="Account Balance (CNY)" :precision="2" :value="112893" />
      </va-col>
    </va-row>
    <h2 class="mt30 mb10">添加前缀和后缀</h2>
    <va-row :gutter="16">
      <va-col :span="12">
        <va-statistic title="Feedback" :value="1128">
          <template #suffix>
            <LikeOutlined />
          </template>
        </va-statistic>
      </va-col>
      <va-col :span="12">
        <va-statistic title="Unmerged" :value="90">
          <template #suffix>
            <span>%</span>
          </template>
        </va-statistic>
      </va-col>
    </va-row>
    <h2 class="mt30 mb10">在卡片中使用</h2>
    <div style="width: 100%; background: var(--va-fill-color-2); padding: 30px; border-radius: 8px">
      <va-row :gutter="16">
        <va-col :span="12">
          <va-card>
            <va-statistic
              title="Feedback"
              :value="11.28"
              :precision="2"
              suffix="%"
              :value-style="{ color: 'var(--va-success-color)' }"
              style="margin-right: 50px"
            >
              <template #prefix>
                <ArrowUpOutlined />
              </template>
            </va-statistic>
          </va-card>
        </va-col>
        <va-col :span="12">
          <va-card>
            <va-statistic
              title="Idle"
              :value="9.3"
              :precision="2"
              suffix="%"
              :value-style="{ color: 'var(--va-error-color)' }"
            >
              <template #prefix>
                <ArrowDownOutlined />
              </template>
            </va-statistic>
          </va-card>
        </va-col>
      </va-row>
    </div>
    <h2 class="mt30 mb10">自定义数值样式</h2>
    <va-statistic
      title="Worth"
      :value="1600000"
      :value-style="{ color: 'var(--va-success-color)' }"
      prefix="$"
      suffix="/ 天"
    />
    <h2 class="mt30 mb10">设置数值精度</h2>
    <va-statistic title="Precision" :value="100000000.1" :precision="2" />
    <h2 class="mt30 mb10">自定义千分位标识符</h2>
    <va-statistic title="Precision" :value="100000000.1" separator=";" :precision="3" />
    <h2 class="mt30 mb10">自定义数值展示</h2>
    <va-statistic title="Formatter" :value="365" :value-style="{ color: '#1677ff' }" :formatter="formatter" />
    <h2 class="mt30 mb10">等宽数字</h2>
    <p class="mb10">使用 <code>tabularNums</code> 使数值滚动时宽度保持稳定</p>
    <va-row>
      <va-col :span="12">
        <va-statistic title="默认">
          <va-number-animation ref="defaultNumsRef" :from="0" :to="100000000.12345" :precision="2" :autoplay="false" />
        </va-statistic>
      </va-col>
      <va-col :span="12">
        <va-statistic title="tabularNums" tabular-nums>
          <va-number-animation ref="tabularNumsRef" :from="0" :to="100000000.12345" :precision="2" :autoplay="false" />
        </va-statistic>
      </va-col>
    </va-row>
    <br />
    <va-button type="primary" @click="playNumsCompare">播放对比</va-button>
  </div>
</template>
