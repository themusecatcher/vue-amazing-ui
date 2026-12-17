# 头像 Avatar

<GlobalElement />

_用来代表用户或事物，支持图片、图标或字符展示_

<script setup lang="ts">
import { ref, h } from 'vue'
import { UserOutlined, TeamOutlined, SketchOutlined } from '@ant-design/icons-vue'
const color = ref('#87d068')
</script>

## 基本使用

_三种尺寸，两种形状可选_

<br/>

<va-space vertical>
  <va-space align="center">
    <va-avatar :size="64">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar size="large">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar>
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar size="small">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
  </va-space>
  <va-space align="center">
    <va-avatar shape="square" :size="64">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar shape="square" size="large">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar shape="square">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar shape="square" size="small">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
  </va-space>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { UserOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space vertical>
    <va-space align="center">
      <va-avatar :size="64">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar size="large">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar>
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar size="small">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
    </va-space>
    <va-space align="center">
      <va-avatar shape="square" :size="64">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar shape="square" size="large">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar shape="square">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
      <va-avatar shape="square" size="small">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
    </va-space>
  </va-space>
</template>
```

:::

## 自定义背景色

<va-space>
  <va-avatar color="#1677ff">
    <template #icon>
      <UserOutlined />
    </template>
  </va-avatar>
  <va-avatar color="#ff6900" shape="square">
    <template #icon>
      <UserOutlined />
    </template>
  </va-avatar>
  <va-avatar :color="color">
    <template #icon>
      <UserOutlined />
    </template>
  </va-avatar>
  <va-color-picker style="width: 200px" v-model:value="color" />
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
const color = ref('#87d068')
</script>
<template>
  <va-space>
    <va-avatar color="#1677ff">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar color="#ff6900" shape="square">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar :color="color">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-color-picker style="width: 200px" v-model:value="color" />
  </va-space>
</template>
```

:::

## 自定义图标类型

<va-space align="center">
  <va-avatar :icon="() => h(TeamOutlined)" />
  <va-avatar>
    <template #icon>
      <UserOutlined />
    </template>
  </va-avatar>
  <va-avatar>U</va-avatar>
  <va-avatar :size="40">USER</va-avatar>
  <va-avatar :size="40" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
  <va-avatar style="color: #f56a00; background-color: #fde3cf">U</va-avatar>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { h } from 'vue'
import { UserOutlined, TeamOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space align="center">
    <va-avatar :icon="() => h(TeamOutlined)" />
    <va-avatar>
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
    <va-avatar>U</va-avatar>
    <va-avatar :size="40">USER</va-avatar>
    <va-avatar :size="40" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
    <va-avatar style="color: #f56a00; background-color: #fde3cf">U</va-avatar>
  </va-space>
</template>
```

:::

## 带徽标的头像

<va-space>
  <va-badge :value="1">
    <va-avatar shape="square">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
  </va-badge>
  <va-badge dot>
    <va-avatar shape="square">
      <template #icon>
        <UserOutlined />
      </template>
    </va-avatar>
  </va-badge>
</va-space>

::: details Show Code

```vue
<script setup lang="ts">
import { UserOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-space>
    <va-badge :value="1">
      <va-avatar shape="square">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
    </va-badge>
    <va-badge dot>
      <va-avatar shape="square">
        <template #icon>
          <UserOutlined />
        </template>
      </va-avatar>
    </va-badge>
  </va-space>
</template>
```

:::

## 响应式尺寸

<va-avatar :size="{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }">
  <template #icon>
    <SketchOutlined />
  </template>
</va-avatar>

::: details Show Code

```vue
<script setup lang="ts">
import { SketchOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-avatar :size="{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }">
    <template #icon>
      <SketchOutlined />
    </template>
  </va-avatar>
</template>
```

:::

## 链接跳转

<va-tooltip tooltip="GitHub@themusecatcher">
  <va-avatar
    :size="36"
    src="https://github.com/themusecatcher.png"
    href="https://github.com/themusecatcher"
    target="_blank"
  />
</va-tooltip>

::: details Show Code

```vue
<template>
  <va-tooltip tooltip="GitHub@themusecatcher">
    <va-avatar
      :size="36"
      src="https://github.com/themusecatcher.png"
      href="https://github.com/themusecatcher"
      target="_blank"
    />
  </va-tooltip>
</template>
```

:::

## APIs

### Avatar Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| color | 头像的背景色，不传时取主题变量 `--va-text-color-disabled` | string | 'var(--va-text-color-disabled)' |
| shape | 指定头像的形状 | 'circle' &#124; 'square' | 'circle' |
| size | 设置头像的大小，为数值时单位 `px` | number &#124; 'small' &#124; 'middle' &#124; 'large' &#124; [AvatarResponsive](#avatarresponsive-type) | 'middle' |
| src | 图片类头像资源地址 | string | undefined |
| alt | 图片无法显示时的替代文本 | string | undefined |
| icon | 设置头像的图标，`prop` 支持 `VNode` / 组件 / 渲染函数；插槽形态请用同名 `#icon` 插槽（组件对象被 `ref` / `reactive` 包裹时会触发 `Vue` 警告，可改用 `markRaw` 或渲染函数） | VNode &#124; Component &#124; (() => VNode) | undefined |
| href | 点击跳转的地址，指定此属性按钮的行为和 `a` 链接一致 | string | undefined |
| target | 相当于 `a` 标签的 `target` 属性，`href` 存在时生效 | '_self' &#124; '_blank' | '_self' |

### AvatarResponsive Type

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| xs? | `<576px` 响应式栅格 | number |
| sm? | `≥576px` 响应式栅格 | number |
| md? | `≥768px` 响应式栅格 | number |
| lg? | `≥992px` 响应式栅格 | number |
| xl? | `≥1200px` 响应式栅格 | number |
| xxl? | `≥1600px` 响应式栅格 | number |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 字符类型的头像内容 | v-slot:default |
| icon | 自定义头像图标 | v-slot:icon |
