# 时间轴 Timeline

<GlobalElement />

_垂直或水平展示的时间流信息_

## 何时使用

- 当有一系列信息需按时间排列时
- 需要有一条时间轴进行视觉上的串联时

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

## 基本使用

<va-timeline>
  <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
</va-timeline>

::: details Show Code

```vue
<script setup lang="ts">
import type { TimelineItemProps } from 'vue-amazing-ui'
const timelineItems: TimelineItemProps[] = [
  { content: 'Create a services site 2025-06-24 10:10', color: 'green' },
  { content: 'Solve initial network problems 2025-06-24 10:10', color: 'red' },
  { content: 'Technical testing 2025-06-24 10:10', color: 'blue' },
  { content: 'Network problems being solved 2025-06-24 10:10' },
  { content: 'Network problems being solved 2 2025-06-24 10:10', color: 'gray' }
]
</script>
<template>
  <va-timeline>
    <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
  </va-timeline>
</template>
```

:::

## 圆圈颜色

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

::: details Show Code

```vue
<script setup lang="ts">
import { SmileOutlined } from '@ant-design/icons-vue'
</script>
<template>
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
</template>
```

:::

## 自定义时间轴点

_自定义轴点会盖住穿过它的连线，遮挡色默认取容器色；页面底色与容器色不同时（深色页面、整页演示），把 `--timeline-head-bg` 设为页面底色，否则轴点处会露出一截色差_

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ClockCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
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
</style>
```

:::

## 标题与时间

_节点按 `title` / `content` / `time` 渲染为三段结构，分别可用 `title` / `default` / `footer` 插槽覆盖；插槽优先于对应的属性，可按节点只覆盖其中一段_

<br/>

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

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ClockCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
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
  <br/>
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
</template>
<style lang="less" scoped>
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
</style>
```

:::

## 标签

_任一节点提供 `label` 时整条时间轴切换为左右分栏，可用 `mode` 镜像或交替_

::: tip 提示
左右分栏由 `:has()` 选择器实现（`Chrome` `105+` / `Safari` `15.4+` / `Firefox` `121+`）：更低的浏览器版本会退化为「标签在内容上方」的普通布局，其余特性不受影响。判定只扫描直接子项，嵌套在内容里的时间轴不会影响外层是否分栏。
:::

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TimelineProps } from 'vue-amazing-ui'
type TimelineMode = NonNullable<TimelineProps['mode']>
const mode = ref<TimelineMode>('left')
const modeOptions: { label: string; value: TimelineMode }[] = [
  { label: 'left', value: 'left' },
  { label: 'right', value: 'right' },
  { label: 'alternate', value: 'alternate' }
]
</script>
<template>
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
</template>
<style lang="less" scoped>
.label-strong {
  color: var(--va-error-color);
}
</style>
```

:::

## 尺寸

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

::: details Show Code

```vue
<script setup lang="ts">
import { ClockCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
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
</template>
```

:::

## 线型

_容器级 `line-type` 统一设置线型，节点级 `line-type` 可单独覆盖_

<br/>

<va-flex vertical>
  <va-space align="center">
    line-type:
    <va-segmented v-model:value="lineType" :options="lineTypeOptions" />
  </va-space>
  <va-timeline :line-type="lineType">
    <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
  </va-timeline>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TimelineItemProps, TimelineProps } from 'vue-amazing-ui'
type TimelineLineType = NonNullable<TimelineProps['lineType']>
const timelineItems: TimelineItemProps[] = [
  { content: 'Create a services site 2025-06-24 10:10', color: 'green' },
  { content: 'Solve initial network problems 2025-06-24 10:10', color: 'red' },
  { content: 'Technical testing 2025-06-24 10:10', color: 'blue' },
  { content: 'Network problems being solved 2025-06-24 10:10' },
  { content: 'Network problems being solved 2 2025-06-24 10:10', color: 'gray' }
]
const lineType = ref<TimelineLineType>('solid')
const lineTypeOptions: { label: string; value: TimelineLineType }[] = [
  { label: 'solid', value: 'solid' },
  { label: 'dashed', value: 'dashed' },
  { label: 'dotted', value: 'dotted' }
]
</script>
<template>
  <va-flex vertical>
    <va-space align="center">
      line-type:
      <va-segmented v-model:value="lineType" :options="lineTypeOptions" />
    </va-space>
    <va-timeline :line-type="lineType">
      <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
    </va-timeline>
  </va-flex>
</template>
```

:::

## 右侧时间轴点

<va-timeline mode="right">
  <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
</va-timeline>

::: details Show Code

```vue
<script setup lang="ts">
import type { TimelineItemProps } from 'vue-amazing-ui'
const timelineItems: TimelineItemProps[] = [
  { content: 'Create a services site 2025-06-24 10:10', color: 'green' },
  { content: 'Solve initial network problems 2025-06-24 10:10', color: 'red' },
  { content: 'Technical testing 2025-06-24 10:10', color: 'blue' },
  { content: 'Network problems being solved 2025-06-24 10:10' },
  { content: 'Network problems being solved 2 2025-06-24 10:10', color: 'gray' }
]
</script>
<template>
  <va-timeline mode="right">
    <va-timeline-item v-for="(item, index) in timelineItems" :key="index" v-bind="item" />
  </va-timeline>
</template>
```

:::

## 交替展现

_`alternate` 模式轴线居中、内容左右交替，`start` 决定首个内容出现的一侧_

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { TimelineItemProps, TimelineProps } from 'vue-amazing-ui'
type TimelineStart = NonNullable<TimelineProps['start']>
const timelineItems: TimelineItemProps[] = [
  { content: 'Create a services site 2025-06-24 10:10', color: 'green' },
  { content: 'Solve initial network problems 2025-06-24 10:10', color: 'red' },
  { content: 'Technical testing 2025-06-24 10:10', color: 'blue' },
  { content: 'Network problems being solved 2025-06-24 10:10' },
  { content: 'Network problems being solved 2 2025-06-24 10:10', color: 'gray' }
]
const start = ref<TimelineStart>('right')
const startOptions: { label: string; value: TimelineStart }[] = [
  { label: 'right', value: 'right' },
  { label: 'left', value: 'left' }
]
</script>
<template>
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
</template>
<style lang="less" scoped>
.big-dot {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 4px solid var(--va-primary-color);
  border-radius: 50%;
}
</style>
```

:::

## 节点位置

_`alternate` 模式下节点的 `position` 可单独指定内容所在侧，覆盖奇偶默认位置_

<br/>

<va-timeline mode="alternate">
  <va-timeline-item content="Create a services site 2025-06-24 10:10" time="2025-06-24 10:10" color="success" />
  <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" color="error" position="right" />
  <va-timeline-item content="Technical testing" time="2025-06-24 10:10" color="warning" position="left" />
  <va-timeline-item content="Network problems being solved" time="2025-06-24 10:10" color="info" />
</va-timeline>

::: details Show Code

```vue
<template>
  <va-timeline mode="alternate">
    <va-timeline-item content="Create a services site 2025-06-24 10:10" time="2025-06-24 10:10" color="success" />
    <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" color="error" position="right" />
    <va-timeline-item content="Technical testing" time="2025-06-24 10:10" color="warning" position="left" />
    <va-timeline-item content="Network problems being solved" time="2025-06-24 10:10" color="info" />
  </va-timeline>
</template>
```

:::

## 水平时间轴

_水平排列，可与 `reverse` 倒序组合；内容超出时容器可横向滚动_

<br/>

<va-flex vertical>
  <va-space align="center">
    horizontal:
    <va-switch v-model:value="horizontal" />
    reverse:
    <va-switch v-model:value="horizontalReverse" />
  </va-space>
  <va-timeline :horizontal="horizontal" :reverse="horizontalReverse">
    <va-timeline-item title="Create" content="Create a services site" time="2025-06-24 10:10" color="success" />
    <va-timeline-item title="Error" content="Solve initial network problems" time="2025-06-24 10:10" color="error" />
    <va-timeline-item title="Warning" content="Technical testing" time="2025-06-24 10:10" color="warning" />
    <va-timeline-item title="Info" content="Network problems being solved" time="2025-06-24 10:10" color="info" />
  </va-timeline>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const horizontal = ref(true)
const horizontalReverse = ref(false)
</script>
<template>
  <va-flex vertical>
    <va-space align="center">
      horizontal:
      <va-switch v-model:value="horizontal" />
      reverse:
      <va-switch v-model:value="horizontalReverse" />
    </va-space>
    <va-timeline :horizontal="horizontal" :reverse="horizontalReverse">
      <va-timeline-item title="Create" content="Create a services site" time="2025-06-24 10:10" color="success" />
      <va-timeline-item title="Error" content="Solve initial network problems" time="2025-06-24 10:10" color="error" />
      <va-timeline-item title="Warning" content="Technical testing" time="2025-06-24 10:10" color="warning" />
      <va-timeline-item title="Info" content="Network problems being solved" time="2025-06-24 10:10" color="info" />
    </va-timeline>
  </va-flex>
</template>
```

:::

## 嵌套时间轴

_嵌套在内容里的时间轴不保留整轴的收尾留白，末项内容也不再被撑高；需要给内层留出收尾间距时，在嵌套的那条时间轴上用 `--timeline-end-gap` 覆盖_

<br/>

<va-timeline>
  <va-timeline-item title="Release" content="Create a services site" time="2025-06-24 10:10" color="success">
    <va-timeline>
      <va-timeline-item content="Technical testing 1" time="2025-06-24 10:10" />
      <va-timeline-item content="Technical testing 2" time="2025-06-24 10:10" color="error" />
    </va-timeline>
  </va-timeline-item>
  <va-timeline-item content="Network problems being solved" time="2025-06-24 10:10" color="warning" />
</va-timeline>

::: details Show Code

```vue
<template>
  <va-timeline>
    <va-timeline-item title="Release" content="Create a services site" time="2025-06-24 10:10" color="success">
      <va-timeline>
        <va-timeline-item content="Technical testing 1" time="2025-06-24 10:10" />
        <va-timeline-item content="Technical testing 2" time="2025-06-24 10:10" color="error" />
      </va-timeline>
    </va-timeline-item>
    <va-timeline-item content="Network problems being solved" time="2025-06-24 10:10" color="warning" />
  </va-timeline>
</template>
```

:::

## 进行中与倒序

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

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
const reverse = ref(false)
</script>
<template>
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
</template>
```

:::

## 自定义幽灵节点

_`pending` 传 `true` 时只表示进行中、不渲染内容；`pendingDot` 属性或 `#pendingDot` 插槽可替换内置加载环，`#pending` 插槽可替换内容_

<br/>

<va-timeline :pending="true">
  <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
  <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
</va-timeline>

<br/>

<va-timeline pending="Recording...">
  <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
  <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
  <template #pendingDot>
    <ClockCircleOutlined class="dot-icon" />
  </template>
</va-timeline>

<br/>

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

::: details Show Code

```vue
<script setup lang="ts">
import { ClockCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-timeline :pending="true">
    <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
    <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
  </va-timeline>
  <br/>
  <va-timeline pending="Recording...">
    <va-timeline-item content="Create a services site" time="2025-06-24 10:10" />
    <va-timeline-item content="Solve initial network problems" time="2025-06-24 10:10" />
    <template #pendingDot>
      <ClockCircleOutlined class="dot-icon" />
    </template>
  </va-timeline>
  <br/>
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
</template>
<style lang="less" scoped>
.dot-icon {
  font-size: 16px;
  color: var(--va-primary-color);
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
```

:::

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

## APIs

### Timeline Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| mode | 时间轴与内容的相对位置，`alternate` 为轴线居中、内容左右交替 | 'left' &#124; 'alternate' &#124; 'right' | 'left' |
| start | `alternate` 模式下内容先从哪一侧出现 | 'left' &#124; 'right' | 'right' |
| reverse | 节点是否倒序排列 | boolean | false |
| horizontal | 是否水平排列，内容超出时容器可横向滚动 | boolean | false |
| size | 尺寸档位，控制轴点大小、节点间距与标题字号 | 'small' &#124; 'middle' &#124; 'large' | 'middle' |
| iconSize | 轴点区域的边长，同时决定连线起点与内容偏移，单位 `px` | number | undefined |
| lineType | 整轴线型，时间轴项可通过同名属性覆盖 | 'solid' &#124; 'dashed' &#124; 'dotted' | 'solid' |
| pending | 幽灵节点：为 `true` 时只表示进行中，字符串或 `VNode` 作为其内容 | boolean &#124; string &#124; VNode | false |
| pendingDot | 幽灵节点的轴点，未指定时使用内置加载环 | string &#124; VNode | undefined |

### TimelineItem Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| title | 标题，位于内容上方 | string | undefined |
| content | 内容 | string | undefined |
| time | 时间，位于内容下方 | string &#124; number | undefined |
| label | 左侧标签，任一节点带 `label` 时整条时间轴切换为左右分栏布局 | string | undefined |
| color | 轴点颜色，支持预设语义色（`primary` / `success` / `warning` / `error` / `info` / `default`）、色名（`blue` / `green` / `red` / `gray`）与任意 CSS 颜色，预设名大小写不敏感；未指定时轴点走主题主色 | string | undefined |
| lineType | 单独覆盖该节点的线型 | 'solid' &#124; 'dashed' &#124; 'dotted' | 继承 `Timeline` 的 `lineType` |
| position | `alternate` 模式下单独指定该节点内容所在侧（`label` 左右分栏与水平排列下不生效） | 'left' &#124; 'right' | undefined |

## Slots

### Timeline Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 时间轴节点 | v-slot:default |
| pending | 幽灵节点的内容 | v-slot:pending |
| pendingDot | 幽灵节点的轴点 | v-slot:pendingDot |

### TimelineItem Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 内容区，优先于 `content` | v-slot:default |
| dot | 自定义轴点 | v-slot:dot |
| label | 左侧标签，优先于 `label` | v-slot:label |
| title | 标题，优先于 `title` | v-slot:title |
| footer | 底部信息，优先于 `time` | v-slot:footer |
