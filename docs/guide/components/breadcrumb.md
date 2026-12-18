# 面包屑 Breadcrumb

<GlobalElement />

_显示当前页面在系统层级结构中的位置，并能向上返回_

## 何时使用

- 当系统拥有超过两级以上的层级结构时
- 当需要告知用户『你在哪里』时
- 当需要向上导航的功能时

<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRightOutlined, DoubleRightOutlined } from '@ant-design/icons-vue'
import type { BreadcrumbRoute } from 'vue-amazing-ui'
const routes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由',
    path: '/first'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '三级路由'
  }
])
const longNameRoutes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '我是一个名字超长的三级路由'
  }
])
const customStyle = {
  '--breadcrumb-color': 'var(--va-text-color-2)',
  '--breadcrumb-bg-color-hover': 'var(--va-fill-color-2)',
  '--breadcrumb-color-hover': '#ff6900',
  '--breadcrumb-color-active': '#ff6900',
  '--breadcrumb-padding': '4px 8px',
  '--breadcrumb-border-radius': '8px',
  '--breadcrumb-separator-color': 'var(--va-text-color-2)'
}
</script>

## 基本使用

<va-breadcrumb :routes="routes" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { BreadcrumbRoute } from 'vue-amazing-ui'
const routes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由',
    path: '/first'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '三级路由'
  }
])
</script>
<template>
  <va-breadcrumb :routes="routes" />
</template>
```

:::

## 自定义分隔符

<va-flex vertical>
  <va-breadcrumb :routes="routes" separator="/" />
  <va-breadcrumb :routes="routes">
    <template #separator>
      <ArrowRightOutlined />
    </template>
  </va-breadcrumb>
  <va-breadcrumb :routes="routes">
    <template #separator>
      <DoubleRightOutlined />
    </template>
  </va-breadcrumb>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRightOutlined, DoubleRightOutlined } from '@ant-design/icons-vue'
import type { BreadcrumbRoute } from 'vue-amazing-ui'
const routes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由',
    path: '/first'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '三级路由'
  }
])
</script>
<template>
  <va-flex vertical>
    <va-breadcrumb :routes="routes" separator="/" />
    <va-breadcrumb :routes="routes">
      <template #separator>
        <ArrowRightOutlined />
      </template>
    </va-breadcrumb>
    <va-breadcrumb :routes="routes">
      <template #separator>
        <DoubleRightOutlined />
      </template>
    </va-breadcrumb>
  </va-flex>
</template>
```

:::

## 自定义样式

<va-flex vertical>
  <va-breadcrumb
    :routes="longNameRoutes"
    breadcrumb-class="custom-breadcrumb-class"
    :max-width="210"
    :style="customStyle"
  />
  <va-breadcrumb
    :routes="longNameRoutes"
    :max-width="210"
    :breadcrumb-style="{ fontSize: '20px' }"
    :style="customStyle"
  />
  <va-breadcrumb
    :routes="longNameRoutes"
    :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
    :separator-style="{ fontSize: '18px' }"
    :max-width="210"
  />
  <va-breadcrumb
    :routes="longNameRoutes"
    :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
    :separator-style="{ fontSize: '18px' }"
    :max-width="210"
  >
    <template #separator>
      <ArrowRightOutlined />
    </template>
  </va-breadcrumb>
  <va-breadcrumb
    :routes="longNameRoutes"
    :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
    :separator-style="{ fontSize: '18px' }"
    :max-width="210"
  >
    <template #separator="{ index }">
      <ArrowRightOutlined v-if="index === 0" />
      <DoubleRightOutlined v-if="index === 1" />
    </template>
  </va-breadcrumb>
</va-flex>

<style lang="less" scoped>
.custom-breadcrumb-class {
  font-size: 20px;
  color: #1677ff;
  height: 40px;
  :deep(.va-breadcrumb-item) {
    .va-breadcrumb-link {
      color: rgba(22, 119, 255, 0.72);
      padding: 0 8px;
      border-radius: 8px;
    }
    .va-breadcrumb-link-hover {
      &:hover {
        color: #fff;
        background: #4096ff;
      }
    }
    .va-breadcrumb-link-active {
      color: #1677ff;
    }
    .va-breadcrumb-separator {
      color: rgba(22, 119, 255, 0.72);
    }
  }
}
</style>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRightOutlined, DoubleRightOutlined } from '@ant-design/icons-vue'
import type { BreadcrumbRoute } from 'vue-amazing-ui'
const longNameRoutes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '我是一个名字超长的三级路由'
  }
])
const customStyle = {
  '--breadcrumb-color': 'var(--va-text-color-2)',
  '--breadcrumb-bg-color-hover': 'var(--va-fill-color-2)',
  '--breadcrumb-color-hover': '#ff6900',
  '--breadcrumb-color-active': '#ff6900',
  '--breadcrumb-padding': '4px 8px',
  '--breadcrumb-border-radius': '8px',
  '--breadcrumb-separator-color': 'var(--va-text-color-2)'
}
</script>
<template>
  <va-flex vertical>
    <va-breadcrumb
      :routes="longNameRoutes"
      breadcrumb-class="custom-breadcrumb-class"
      :max-width="210"
      :style="customStyle"
    />
    <va-breadcrumb
      :routes="longNameRoutes"
      :max-width="210"
      :breadcrumb-style="{ fontSize: '20px' }"
      :style="customStyle"
    />
    <va-breadcrumb
      :routes="longNameRoutes"
      :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
      :separator-style="{ fontSize: '18px' }"
      :max-width="210"
    />
    <va-breadcrumb
      :routes="longNameRoutes"
      :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
      :separator-style="{ fontSize: '18px' }"
      :max-width="210"
    >
      <template #separator>
        <ArrowRightOutlined />
      </template>
    </va-breadcrumb>
    <va-breadcrumb
      :routes="longNameRoutes"
      :breadcrumb-style="{ fontSize: '20px', height: '40px' }"
      :separator-style="{ fontSize: '18px' }"
      :max-width="210"
    >
      <template #separator="{ index }">
        <ArrowRightOutlined v-if="index === 0" />
        <DoubleRightOutlined v-if="index === 1" />
      </template>
    </va-breadcrumb>
  </va-flex>
</template>
<style lang="less" scoped>
.custom-breadcrumb-class {
  font-size: 20px;
  color: #1677ff;
  height: 40px;
  :deep(.va-breadcrumb-item) {
    .va-breadcrumb-link {
      color: rgba(22, 119, 255, 0.72);
      padding: 0 8px;
      border-radius: 8px;
    }
    .va-breadcrumb-link-hover {
      &:hover {
        color: #fff;
        background: #4096ff;
      }
    }
    .va-breadcrumb-link-active {
      color: #1677ff;
    }
    .va-breadcrumb-separator {
      color: rgba(22, 119, 255, 0.72);
    }
  }
}
</style>
```

:::

## 新页面打开目标链接

<va-breadcrumb :routes="routes" target="_blank" />

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { BreadcrumbRoute } from 'vue-amazing-ui'
const routes = ref<BreadcrumbRoute[]>([
  {
    name: '一级路由',
    path: '/first'
  },
  {
    name: '二级路由',
    path: '/second',
    query: { id: 1, tab: 2 }
  },
  {
    name: '三级路由'
  }
])
</script>
<template>
  <va-breadcrumb :routes="routes" target="_blank" />
</template>
```

:::

## APIs

### Breadcrumb Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| routes | 路由数组 | [BreadcrumbRoute](#breadcrumbroute-type)[] | [] |
| breadcrumbClass | 设置面包屑类名 | string | undefined |
| breadcrumbStyle | 设置面包屑样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| maxWidth | 设置文本最大显示宽度，超出后显示省略号，单位 `px` | string &#124; number | '100%' |
| separator | 自定义分隔符，默认为 `>` | string | undefined |
| separatorStyle | 设置分隔符样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| target | 如何打开目标`URL` | '_self' &#124; '_blank' | '_self' |

### BreadcrumbRoute Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| name | 路由名称 | string |
| path? | 路由地址 | string |
| query? | 路由查询参数 | [BreadcrumbRouteQuery](#breadcrumbroutequery-type) |

### BreadcrumbRouteQuery Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| [propName: string] | 允许携带任意 query 参数 | any |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| separator | 自定义分隔符 | v-slot:separator="{ route, index }" |
