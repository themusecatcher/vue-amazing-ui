<script setup lang="ts">
import { ref } from 'vue'
import { ClockCircleOutlined, SmileOutlined } from '@ant-design/icons-vue'
import type { TimelineItemProps, TimelineProps } from 'vue-amazing-ui'
type TimelineMode = NonNullable<TimelineProps['mode']>
type TimelineStart = NonNullable<TimelineProps['start']>
type TimelineLineType = NonNullable<TimelineProps['lineType']>
const timelineItems: TimelineItemProps[] = [
  { content: 'Create a services site 2025-06-24 10:10', color: 'green' },
  { content: 'Solve initial network problems 2025-06-24 10:10', color: 'red' },
  { content: 'Technical testing 2025-06-24 10:10', color: 'blue' },
  { content: 'Network problems being solved 2025-06-24 10:10' },
  { content: 'Network problems being solved 2 2025-06-24 10:10', color: 'gray' }
]
const reverse = ref(false)
// 水平节演示用独立状态：与「进行中与倒序」节的 reverse 解耦，避免一节的操作串扰另一节
const horizontal = ref(true)
const horizontalReverse = ref(false)
const mode = ref<TimelineMode>('left')
const modeOptions: { label: string; value: TimelineMode }[] = [
  { label: 'left', value: 'left' },
  { label: 'right', value: 'right' },
  { label: 'alternate', value: 'alternate' }
]
const start = ref<TimelineStart>('right')
const startOptions: { label: string; value: TimelineStart }[] = [
  { label: 'right', value: 'right' },
  { label: 'left', value: 'left' }
]
const lineType = ref<TimelineLineType>('solid')
const lineTypeOptions: { label: string; value: TimelineLineType }[] = [
  { label: 'solid', value: 'solid' },
  { label: 'dashed', value: 'dashed' },
  { label: 'dotted', value: 'dotted' }
]
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-timeline>
      <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
    </va-timeline>
    <h2 class="mt30 mb10">圆圈颜色</h2>
    <va-timeline>
      <va-timeline-item color="green" content="Create a services site 2025-06-24 10:10" />
      <va-timeline-item color="red">
        <p>Solve initial network problems 1</p>
        <p>Solve initial network problems 2</p>
        <p>Solve initial network problems 3 2025-06-24 10:10</p>
      </va-timeline-item>
      <va-timeline-item>
        <p>Technical testing 1</p>
        <p>Technical testing 2</p>
        <p>Technical testing 3 2025-06-24 10:10</p>
      </va-timeline-item>
      <va-timeline-item color="gray">
        <p>Rolled back to 3.9.0</p>
        <p>Snapshot retained</p>
        <p>Cleanup finished 2025-06-24 10:10</p>
      </va-timeline-item>
      <va-timeline-item color="#00ccff">
        <template #dot>
          <SmileOutlined />
        </template>
        <p>Custom color testing</p>
      </va-timeline-item>
    </va-timeline>
    <h2 class="mt30 mb10">自定义时间轴点</h2>
    <va-timeline>
      <va-timeline-item content="Create a services site 2025-06-24 10:10" />
      <va-timeline-item content="Custom dot">
        <template #dot>
          <span class="big-dot"></span>
        </template>
      </va-timeline-item>
      <va-timeline-item content="Custom icon">
        <template #dot>
          <ClockCircleOutlined class="dot-icon" />
        </template>
      </va-timeline-item>
      <va-timeline-item>
        <template #dot>
          <span class="big-dot"></span>
        </template>
        <p class="desc">Custom content</p>
        <p>Create a services site 2025-06-24 10:10</p>
      </va-timeline-item>
    </va-timeline>
    <h2 class="mt30 mb10">标题与时间</h2>
    <p class="mb10">
      节点按 <code>title</code> / <code>content</code> / <code>time</code> 渲染为三段结构，分别可用 <code>title</code> /
      <code>default</code> / <code>footer</code> 插槽覆盖；插槽优先于对应的属性，可按节点只覆盖其中一段
    </p>
    <va-timeline>
      <va-timeline-item content="Create a services site" color="success" />
      <va-timeline-item title="Success" content="Build completed" time="2025-06-24 10:10" color="success" />
      <va-timeline-item content="Integration test failed" time="2025-06-24 10:10" color="error" />
      <va-timeline-item title="Warning" content="Bundle size exceeds limit" time="2025-06-24 10:10" color="warning" />
      <va-timeline-item
        title="Info"
        content="Release notes published"
        time="2025-06-24 10:10"
        color="info"
        line-type="dashed"
      />
      <va-timeline-item content="Release archived" color="gray" />
    </va-timeline>
    <br />
    <va-timeline>
      <va-timeline-item title="Build" time="2025-06-24" color="success">
        <template #title>
          <span class="slot-title">Build #128</span>
          <span class="slot-badge">已完成</span>
        </template>
        <span>Bundle published to CDN</span>
        <template #footer>
          <ClockCircleOutlined class="slot-meta-icon" />
          <span>2025-06-24 10:10</span>
        </template>
      </va-timeline-item>
      <va-timeline-item
        title="Deploy"
        content="Preview environment ready"
        time="2025-06-24 10:10"
        color="info"
        line-type="dashed"
      >
        <template #footer>2 小时前</template>
      </va-timeline-item>
    </va-timeline>
    <h2 class="mt30 mb10">标签</h2>
    <p class="mb10">任一节点提供 <code>label</code> 时整条时间轴切换为左右分栏，可用 <code>mode</code> 镜像或交替</p>
    <va-flex vertical>
      <va-space align="center">
        mode:
        <va-segmented v-model:value="mode" :options="modeOptions" />
      </va-space>
      <va-timeline :mode="mode">
        <va-timeline-item label="2025-06-24 10:10" content="Create a services" />
        <va-timeline-item label="2025-06-24 10:10" content="Solve initial network problems" />
        <va-timeline-item content="Technical testing" />
        <va-timeline-item label="2025-06-24 10:10" content="Network problems being solved">
          <template #label>
            <strong class="label-strong">2025-06-24 10:10</strong>
          </template>
        </va-timeline-item>
      </va-timeline>
    </va-flex>
    <h2 class="mt30 mb10">尺寸</h2>
    <va-flex gap="large" align="flex-start" wrap="wrap">
      <va-flex vertical gap="small" align="start">
        <span class="demo-label">small</span>
        <va-timeline size="small">
          <va-timeline-item content="Create a services site" color="success" />
          <va-timeline-item content="Network problems being solved" />
        </va-timeline>
      </va-flex>
      <va-flex vertical gap="small" align="start">
        <span class="demo-label">middle</span>
        <va-timeline size="middle">
          <va-timeline-item content="Create a services site" color="success" />
          <va-timeline-item content="Network problems being solved" />
        </va-timeline>
      </va-flex>
      <va-flex vertical gap="small" align="start">
        <span class="demo-label">large</span>
        <va-timeline size="large">
          <va-timeline-item content="Create a services site" color="success" />
          <va-timeline-item content="Network problems being solved" />
        </va-timeline>
      </va-flex>
      <va-flex vertical gap="small" align="start">
        <span class="demo-label">icon-size=20</span>
        <va-timeline :icon-size="20">
          <va-timeline-item content="Create a services site" color="success">
            <template #dot>
              <ClockCircleOutlined />
            </template>
          </va-timeline-item>
          <va-timeline-item content="Network problems being solved">
            <template #dot>
              <ClockCircleOutlined />
            </template>
          </va-timeline-item>
        </va-timeline>
      </va-flex>
    </va-flex>
    <h2 class="mt30 mb10">线型</h2>
    <p class="mb10">容器级 <code>line-type</code> 统一设置线型，节点级 <code>line-type</code> 可单独覆盖</p>
    <va-flex vertical>
      <va-space align="center">
        line-type:
        <va-segmented v-model:value="lineType" :options="lineTypeOptions" />
      </va-space>
      <va-timeline :line-type="lineType">
        <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
      </va-timeline>
    </va-flex>
    <h2 class="mt30 mb10">右侧时间轴点</h2>
    <va-timeline mode="right">
      <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
    </va-timeline>
    <h2 class="mt30 mb10">交替展现</h2>
    <p class="mb10"> <code>alternate</code> 模式轴线居中、内容左右交替，<code>start</code> 决定首个内容出现的一侧 </p>
    <va-flex vertical>
      <va-space align="center">
        start:
        <va-segmented v-model:value="start" :options="startOptions" />
      </va-space>
      <va-timeline mode="alternate" :start="start">
        <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item">
          <template #dot>
            <span class="big-dot" v-if="index === 2"></span>
          </template>
        </va-timeline-item>
      </va-timeline>
    </va-flex>
    <h2 class="mt30 mb10">节点位置</h2>
    <p class="mb10">
      <code>alternate</code> 模式下节点的 <code>position</code> 可单独指定内容所在侧，覆盖奇偶默认位置
    </p>
    <va-timeline mode="alternate">
      <va-timeline-item content="Create a services site 2025-06-24 10:10" time="2025-06-24 10:10" color="success" />
      <va-timeline-item
        content="Solve initial network problems"
        time="2025-06-24 10:10"
        color="error"
        position="right"
      />
      <va-timeline-item content="Technical testing" time="2025-06-24 10:10" color="warning" position="left" />
      <va-timeline-item content="Network problems being solved" time="2025-06-24 10:10" color="info" />
    </va-timeline>
    <h2 class="mt30 mb10">水平时间轴</h2>
    <p class="mb10">水平排列，可与 <code>reverse</code> 倒序组合；内容超出时容器可横向滚动</p>
    <va-flex vertical>
      <va-space align="center">
        horizontal:
        <va-switch v-model:value="horizontal" />
        reverse:
        <va-switch v-model:value="horizontalReverse" />
      </va-space>
      <va-timeline :horizontal="horizontal" :reverse="horizontalReverse">
        <va-timeline-item title="Create" content="Create a services site" time="2025-06-24 10:10" color="success" />
        <va-timeline-item
          title="Error"
          content="Solve initial network problems"
          time="2025-06-24 10:10"
          color="error"
        />
        <va-timeline-item title="Warning" content="Technical testing" time="2025-06-24 10:10" color="warning" />
        <va-timeline-item title="Info" content="Network problems being solved" time="2025-06-24 10:10" color="info" />
      </va-timeline>
    </va-flex>
    <h2 class="mt30 mb10">嵌套时间轴</h2>
    <p class="mb10">
      嵌套在内容里的时间轴不保留整轴的收尾留白，末项内容也不再被撑高；需要给内层留出收尾间距时，在嵌套的那条时间轴上用
      <code>--timeline-end-gap</code> 覆盖
    </p>
    <va-timeline>
      <va-timeline-item title="Release" content="Create a services site" time="2025-06-24 10:10" color="success">
        <va-timeline>
          <va-timeline-item content="Technical testing 1" time="2025-06-24 10:10" />
          <va-timeline-item content="Technical testing 2" time="2025-06-24 10:10" color="error" />
        </va-timeline>
      </va-timeline-item>
      <va-timeline-item content="Network problems being solved" time="2025-06-24 10:10" color="warning" />
    </va-timeline>
    <h2 class="mt30 mb10">进行中与倒序</h2>
    <va-flex vertical>
      <va-space>
        <va-button type="primary" @click="reverse = !reverse">Toggle Reverse</va-button>
      </va-space>
      <va-timeline pending="Recording..." :reverse="reverse">
        <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
        <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
        <va-timeline-item content="Technical testing" time="2025-06-24 10:10" />
      </va-timeline>
    </va-flex>
    <h2 class="mt30 mb10">自定义幽灵节点</h2>
    <p class="mb10">
      <code>pending</code> 传 <code>true</code> 时只表示进行中、不渲染内容；<code>pendingDot</code> 属性或
      <code>#pendingDot</code> 插槽可替换内置加载环，<code>#pending</code> 插槽可替换内容
    </p>
    <va-timeline :pending="true">
      <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
      <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
    </va-timeline>
    <br />
    <va-timeline pending="Recording...">
      <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
      <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
      <template #pendingDot>
        <ClockCircleOutlined class="dot-icon" />
      </template>
    </va-timeline>
    <br />
    <va-timeline pending="Recording...">
      <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
      <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
      <template #pending>
        <span class="slot-pending">
          <ClockCircleOutlined class="slot-meta-icon" />
          Recording in progress
        </span>
      </template>
    </va-timeline>
  </div>
</template>
<style lang="less" scoped>
.big-dot {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 4px solid var(--va-primary-color);
  border-radius: 50%;
}
.dot-icon {
  font-size: 16px;
  color: var(--va-primary-color);
}
.desc {
  margin-bottom: 4px;
  font-size: 16px;
  font-weight: 500;
}
.label-strong {
  color: var(--va-error-color);
}
.slot-title {
  margin-right: 6px;
}
.slot-badge {
  display: inline-block;
  padding: 0 6px;
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: var(--va-success-color);
  background: var(--va-success-bg-color);
  border-radius: 4px;
}
.slot-meta-icon {
  margin-right: 4px;
  font-size: 12px;
}
.slot-pending {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
</style>
