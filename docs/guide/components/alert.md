# 警告提示 Alert

<GlobalElement />

_警告提示，展现需要关注的信息_

## 何时使用

- 当某个页面需要向用户显示警告的信息时
- 非浮层的静态展现形式，始终展现，不会自动消失，用户可以点击关闭

<script setup lang="ts">
import { AlertFilled, AlertOutlined, SmileOutlined } from '@ant-design/icons-vue'
function onClose(e: Event) {
  console.log(e, 'I was closed.')
}
</script>

## 基本使用

<va-alert message="Default Text" />

::: details Show Code

```vue
<template>
  <va-alert message="Default Text" />
</template>
```

:::

## 不同类型

<va-flex vertical>
  <va-alert message="Info Text" type="info" />
  <va-alert message="Success Text" type="success" />
  <va-alert message="Warning Text" type="warning" />
  <va-alert message="Error Text" type="error" />
</va-flex>

::: details Show Code

```vue
<template>
  <va-flex vertical>
    <va-alert message="Info Text" type="info" />
    <va-alert message="Success Text" type="success" />
    <va-alert message="Warning Text" type="warning" />
    <va-alert message="Error Text" type="error" />
  </va-flex>
</template>
```

:::

## 无边框

<va-flex vertical>
  <va-alert message="Default Text" :bordered="false" />
  <va-alert message="Info Text" type="info" :bordered="false" />
  <va-alert message="Success Text" type="success" :bordered="false" />
  <va-alert message="Warning Text" type="warning" :bordered="false" />
  <va-alert message="Error Text" type="error" :bordered="false" />
</va-flex>

::: details Show Code

```vue
<template>
  <va-flex vertical>
    <va-alert message="Default Text" :bordered="false" />
    <va-alert message="Info Text" type="info" :bordered="false" />
    <va-alert message="Success Text" type="success" :bordered="false" />
    <va-alert message="Warning Text" type="warning" :bordered="false" />
    <va-alert message="Error Text" type="error" :bordered="false" />
  </va-flex>
</template>
```

:::

## 可关闭

<va-flex vertical>
  <va-alert
    message="Warning Text Warning Text Warning Text Warning Text Warning Text Warning Text Warning Text"
    type="warning"
    closable
    @close="onClose"
  />
  <va-alert
    message="Error Text"
    description="Error Description Error Description Error Description Error Description Error Description"
    type="error"
    closable
    @close="onClose"
  />
  <va-alert
    :bordered="false"
    message="Info Text Info Text Info Text Info Text Info Text Info Text Info Text"
    type="info"
    closable
    @close="onClose"
  />
  <va-alert
    :bordered="false"
    message="Success Text"
    description="Success Description Success Description Success Description Success Description"
    type="success"
    closable
    @close="onClose"
  />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
function onClose(e: Event) {
  console.log(e, 'I was closed.')
}
</script>
<template>
  <va-flex vertical>
    <va-alert
      message="Warning Text Warning Text Warning Text Warning Text Warning Text Warning Text Warning Text"
      type="warning"
      closable
      @close="onClose"
    />
    <va-alert
      message="Error Text"
      description="Error Description Error Description Error Description Error Description Error Description"
      type="error"
      closable
      @close="onClose"
    />
    <va-alert
      :bordered="false"
      message="Info Text Info Text Info Text Info Text Info Text Info Text Info Text"
      type="info"
      closable
      @close="onClose"
    />
    <va-alert
      :bordered="false"
      message="Success Text"
      description="Success Description Success Description Success Description Success Description"
      type="success"
      closable
      @close="onClose"
    />
  </va-flex>
</template>
```

:::

## 辅助性文字介绍

<va-flex vertical>
  <va-alert
    message="Default Text"
    description="Default Description Default Description Default Description Default Description"
  />
  <va-alert type="success">
    Success Text
    <template #description>
      <p>
        Success Description
        <span style="color: red">Success</span>
        Description Success Description
      </p>
    </template>
  </va-alert>
  <va-alert
    message="Info Text"
    description="Info Description Info Description Info Description Info Description"
    type="info"
  />
  <va-alert
    message="Warning Text"
    description="Warning Description Warning Description Warning Description Warning Description"
    type="warning"
  />
  <va-alert
    message="Error Text"
    description="Error Description Error Description Error Description Error Description"
    type="error"
  />
</va-flex>

::: details Show Code

```vue
<template>
  <va-flex vertical>
    <va-alert
      message="Default Text"
      description="Default Description Default Description Default Description Default Description"
    />
    <va-alert type="success">
      Success Text
      <template #description>
        <p>
          Success Description
          <span style="color: red">Success</span>
          Description Success Description
        </p>
      </template>
    </va-alert>
    <va-alert
      message="Info Text"
      description="Info Description Info Description Info Description Info Description"
      type="info"
    />
    <va-alert
      message="Warning Text"
      description="Warning Description Warning Description Warning Description Warning Description"
      type="warning"
    />
    <va-alert
      message="Error Text"
      description="Error Description Error Description Error Description Error Description"
      type="error"
    />
  </va-flex>
</template>
```

:::

## 辅助图标

<va-flex vertical>
  <va-alert message="Default Tips" show-icon>
    <template #icon>
      <AlertFilled />
    </template>
  </va-alert>
  <va-alert message="Success Tips" type="success" show-icon />
  <va-alert message="Informational Notes" type="info" show-icon />
  <va-alert message="Warning" type="warning" show-icon />
  <va-alert message="Error" type="error" show-icon />
  <va-alert
    message="Default Tips"
    description="Detailed description and advices about successful copywriting."
    show-icon
  >
    <template #icon>
      <AlertOutlined />
    </template>
  </va-alert>
  <va-alert
    message="Success Tips"
    description="Detailed description and advices about successful copywriting."
    type="success"
    show-icon
  />
  <va-alert
    message="Informational Notes"
    description="Additional description and informations about copywriting."
    type="info"
    show-icon
  />
  <va-alert
    message="Warning"
    description="This is a warning notice about copywriting."
    type="warning"
    show-icon
  />
  <va-alert
    message="Error"
    description="This is an error message about copywriting."
    type="error"
    show-icon
  />
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { AlertFilled, AlertOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-flex vertical>
    <va-alert message="Default Tips" show-icon>
      <template #icon>
        <AlertFilled />
      </template>
    </va-alert>
    <va-alert message="Success Tips" type="success" show-icon />
    <va-alert message="Informational Notes" type="info" show-icon />
    <va-alert message="Warning" type="warning" show-icon />
    <va-alert message="Error" type="error" show-icon />
    <va-alert
      message="Default Tips"
      description="Detailed description and advices about successful copywriting."
      show-icon
    >
      <template #icon>
        <AlertOutlined />
      </template>
    </va-alert>
    <va-alert
      message="Success Tips"
      description="Detailed description and advices about successful copywriting."
      type="success"
      show-icon
    />
    <va-alert
      message="Informational Notes"
      description="Additional description and informations about copywriting."
      type="info"
      show-icon
    />
    <va-alert
      message="Warning"
      description="This is a warning notice about copywriting."
      type="warning"
      show-icon
    />
    <va-alert
      message="Error"
      description="This is an error message about copywriting."
      type="error"
      show-icon
    />
  </va-flex>
</template>
```

:::

## 自定义图标

<va-flex vertical>
  <va-alert type="success" show-icon>
    <template #icon>
      <SmileOutlined />
    </template>
    Success Tips
  </va-alert>
  <va-alert type="info" show-icon>
    <template #icon>
      <SmileOutlined />
    </template>
    Informational Notes
  </va-alert>
  <va-alert type="warning" show-icon>
    <template #icon>
      <SmileOutlined />
    </template>
    Warning
  </va-alert>
  <va-alert type="error" show-icon>
    <template #icon>
      <SmileOutlined />
    </template>
    Error
  </va-alert>
  <va-alert type="success" show-icon>
    <template #icon>
      <va-avatar size="small" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
    </template>
    Success
  </va-alert>
  <va-alert
    message="Success Tips"
    description="Detailed description and advices about successful copywriting."
    type="success"
    show-icon
  >
    <template #icon>
      <smile-outlined />
    </template>
  </va-alert>
  <va-alert
    message="Informational Notes"
    description="Additional description and informations about copywriting."
    type="info"
    show-icon
  >
    <template #icon>
      <smile-outlined />
    </template>
  </va-alert>
  <va-alert message="Warning" description="This is a warning notice about copywriting." type="warning" show-icon>
    <template #icon>
      <smile-outlined />
    </template>
  </va-alert>
  <va-alert message="Error" description="This is an error message about copywriting." type="error" show-icon>
    <template #icon>
      <smile-outlined />
    </template>
  </va-alert>
  <va-alert
    message="Info Tips"
    description="Detailed description and advices about successful copywriting."
    type="info"
    show-icon
  >
    <template #icon>
      <va-avatar size="large" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/2.jpg" />
    </template>
  </va-alert>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
import { SmileOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-flex vertical>
    <va-alert type="success" show-icon>
      <template #icon>
        <SmileOutlined />
      </template>
      Success Tips
    </va-alert>
    <va-alert type="info" show-icon>
      <template #icon>
        <SmileOutlined />
      </template>
      Informational Notes
    </va-alert>
    <va-alert type="warning" show-icon>
      <template #icon>
        <SmileOutlined />
      </template>
      Warning
    </va-alert>
    <va-alert type="error" show-icon>
      <template #icon>
        <SmileOutlined />
      </template>
      Error
    </va-alert>
    <va-alert type="success" show-icon>
      <template #icon>
        <va-avatar size="small" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/1.jpg" />
      </template>
      Success
    </va-alert>
    <va-alert
      message="Success Tips"
      description="Detailed description and advices about successful copywriting."
      type="success"
      show-icon
    >
      <template #icon>
        <smile-outlined />
      </template>
    </va-alert>
    <va-alert
      message="Informational Notes"
      description="Additional description and informations about copywriting."
      type="info"
      show-icon
    >
      <template #icon>
        <smile-outlined />
      </template>
    </va-alert>
    <va-alert message="Warning" description="This is a warning notice about copywriting." type="warning" show-icon>
      <template #icon>
        <smile-outlined />
      </template>
    </va-alert>
    <va-alert message="Error" description="This is an error message about copywriting." type="error" show-icon>
      <template #icon>
        <smile-outlined />
      </template>
    </va-alert>
    <va-alert
      message="Info Tips"
      description="Detailed description and advices about successful copywriting."
      type="info"
      show-icon
    >
      <template #icon>
        <va-avatar size="large" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.5/2.jpg" />
      </template>
    </va-alert>
  </va-flex>
</template>
```

:::

## 自定义关闭文字

<va-alert message="Info Text" type="info" closable close-text="Close Now" @close="onClose" />

::: details Show Code

```vue
<script setup lang="ts">
function onClose(e: Event) {
  console.log(e, 'I was closed.')
}
</script>
<template>
  <va-alert message="Info Text" type="info" closable close-text="Close Now" @close="onClose" />
</template>
```

:::

## 自定义操作项

<va-flex vertical>
  <va-alert message="Success Tips" type="success" show-icon closable>
    <template #actions>
      <va-button size="small" type="text">UNDO</va-button>
    </template>
  </va-alert>
  <va-alert
    message="Error Text"
    show-icon
    description="Error Description Error Description Error Description Error Description"
    type="error"
  >
    <template #actions>
      <va-button size="small" type="danger" ghost>Detail</va-button>
    </template>
  </va-alert>
  <va-alert message="Warning Text" type="warning" closable>
    <template #actions>
      <va-button size="small" type="text">Done</va-button>
    </template>
  </va-alert>
  <va-alert
    message="Info Text"
    description="Info Description Info Description Info Description Info Description"
    type="info"
    closable
  >
    <template #actions>
      <va-space vertical gap="small" align="center">
        <va-button size="small" type="primary">Accept</va-button>
        <va-button size="small" type="danger" ghost>Decline</va-button>
      </va-space>
    </template>
  </va-alert>
</va-flex>

::: details Show Code

```vue
<script setup lang="ts">
function onClose(e: Event) {
  console.log(e, 'I was closed.')
}
</script>
<template>
  <va-flex vertical>
    <va-alert message="Success Tips" type="success" show-icon closable>
      <template #actions>
        <va-button size="small" type="text">UNDO</va-button>
      </template>
    </va-alert>
    <va-alert
      message="Error Text"
      show-icon
      description="Error Description Error Description Error Description Error Description"
      type="error"
    >
      <template #actions>
        <va-button size="small" type="danger" ghost>Detail</va-button>
      </template>
    </va-alert>
    <va-alert message="Warning Text" type="warning" closable>
      <template #actions>
        <va-button size="small" type="text">Done</va-button>
      </template>
    </va-alert>
    <va-alert
      message="Info Text"
      description="Info Description Info Description Info Description Info Description"
      type="info"
      closable
    >
      <template #actions>
        <va-space vertical gap="small" align="center">
          <va-button size="small" type="primary">Accept</va-button>
          <va-button size="small" type="danger" ghost>Decline</va-button>
        </va-space>
      </template>
    </va-alert>
  </va-flex>
</template>
```

:::

## APIs

### Alert Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| message | 警告提示内容 | string | undefined |
| description | 警告提示的辅助性文字介绍 | string | undefined |
| type | 警告提示的类型 | 'default' &#124; 'success' &#124; 'info' &#124; 'warning' &#124; 'error' | 'default' |
| bordered | 是否显示边框 | boolean | true |
| closable | 是否显示关闭按钮 | boolean | false |
| closeText | 自定义关闭按钮 | string | undefined |
| icon | 自定义图标，`showIcon` 为 `true` 时有效 | string | undefined |
| showIcon | 是否显示辅助图标 | boolean | false |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 警告提示内容 | v-slot:default |
| description | 警告提示的辅助性文字介绍 | v-slot:description |
| closeText | 自定义关闭按钮 | v-slot:closeText |
| icon | 自定义图标 | v-slot:icon |
| actions | 自定义操作项 | v-slot:actions |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| close | 关闭时触发的回调函数 | (e: Event) => void |
| afterClose | 离场动画结束后触发的回调函数 | () => void |
