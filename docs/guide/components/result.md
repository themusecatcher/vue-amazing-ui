# 结果 Result

<GlobalElement />

_用于反馈一系列操作任务的处理结果_

## 何时使用

- 当有重要操作需告知用户处理结果，且反馈内容较为复杂时使用

<script setup lang="ts">
import { CloseCircleOutlined, SmileTwoTone } from '@ant-design/icons-vue'
</script>

## 成功的结果

<va-result
  status="success"
  title="Successfully Purchased Cloud Server ECS!"
  sub-title="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes, please wait."
>
  <template #extra>
    <va-button key="console" type="primary">Go Console</va-button>
    <va-button key="buy">Buy Again</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<template>
  <va-result
    status="success"
    title="Successfully Purchased Cloud Server ECS!"
    sub-title="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes, please wait."
  >
    <template #extra>
      <va-button key="console" type="primary">Go Console</va-button>
      <va-button key="buy">Buy Again</va-button>
    </template>
  </va-result>
</template>
```

:::

## 展示处理结果

<va-result title="Your operation has been executed">
  <template #extra>
    <va-button key="console" type="primary">Go Console</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<template>
  <va-result title="Your operation has been executed">
    <template #extra>
      <va-button key="console" type="primary">Go Console</va-button>
    </template>
  </va-result>
</template>
```

:::

## 警告类型的结果

<va-result status="warning" title="There are some problems with your operation.">
  <template #extra>
    <va-button key="console" type="primary">Go Console</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<template>
  <va-result status="warning" title="There are some problems with your operation.">
    <template #extra>
      <va-button key="console" type="primary">Go Console</va-button>
    </template>
  </va-result>
</template>
```

:::

## 复杂的错误反馈

<va-result
  status="error"
  title="Submission Failed"
  sub-title="Please check and modify the following information before resubmitting."
>
  <template #extra>
    <va-button key="console" type="primary">Go Console</va-button>
    <va-button key="buy">Buy Again</va-button>
  </template>
  <div class="desc">
    <p style="font-size: 16px">
      <strong>The content you submitted has the following error:</strong>
    </p>
    <p>
      <CloseCircleOutlined style="font-size: 14px; color: #ff4d4f" />
      Your account has been frozen
      <a>Thaw immediately &gt;</a>
    </p>
    <p>
      <CloseCircleOutlined :style="{ fontSize: '14px', color: '#ff4d4f' }" />
      Your account is not yet eligible to apply
      <a>Apply Unlock &gt;</a>
    </p>
  </div>
</va-result>

::: details Show Code

```vue
<script setup lang="ts">
import { CloseCircleOutlined } from '@ant-design/icons-vue'
</script>
<template>
  <va-result
    status="error"
    title="Submission Failed"
    sub-title="Please check and modify the following information before resubmitting."
  >
    <template #extra>
      <va-button key="console" type="primary">Go Console</va-button>
      <va-button key="buy">Buy Again</va-button>
    </template>
    <div class="desc">
      <p style="font-size: 16px">
        <strong>The content you submitted has the following error:</strong>
      </p>
      <p>
        <CloseCircleOutlined style="font-size: 14px; color: #ff4d4f" />
        Your account has been frozen
        <a>Thaw immediately &gt;</a>
      </p>
      <p>
        <CloseCircleOutlined :style="{ fontSize: '14px', color: '#ff4d4f' }" />
        Your account is not yet eligible to apply
        <a>Apply Unlock &gt;</a>
      </p>
    </div>
  </va-result>
</template>
<style lang="less" scoped>
.desc p {
  margin-bottom: 1em;
  line-height: 1;
}
</style>
```

:::

## 403 你没有此页面的访问权限

<va-result status="403" title="403" sub-title="Sorry, you are not authorized to access this page.">
  <template #extra>
    <va-button type="primary">Back Home</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<template>
  <va-result status="403" title="403" sub-title="Sorry, you are not authorized to access this page.">
    <template #extra>
      <va-button type="primary">Back Home</va-button>
    </template>
  </va-result>
</template>
```

:::

## 404 此页面未找到

<va-result status="404" title="404" sub-title="Sorry, the page you visited does not exist.">
  <template #extra>
    <va-button type="primary">Back Home</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<template>
  <va-result status="404" title="404" sub-title="Sorry, the page you visited does not exist.">
    <template #extra>
      <va-button type="primary">Back Home</va-button>
    </template>
  </va-result>
</template>
```

:::

## 500 服务器发生了错误

<va-result status="500" title="500" sub-title="Sorry, the server is wrong.">
  <template #extra>
    <va-button type="primary">Back Home</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<template>
  <va-result status="500" title="500" sub-title="Sorry, the server is wrong.">
    <template #extra>
      <va-button type="primary">Back Home</va-button>
    </template>
  </va-result>
</template>
```

:::

## 自定义 Icon

<va-result title="Great, we have done all the operations!">
  <template #icon>
    <SmileTwoTone />
  </template>
  <template #extra>
    <va-button type="primary">Next</va-button>
  </template>
</va-result>

::: details Show Code

```vue
<script setup lang="ts">
import { SmileTwoTone } from '@ant-design/icons-vue'
</script>
<template>
  <va-result title="Great, we have done all the operations!">
    <template #icon>
      <SmileTwoTone />
    </template>
    <template #extra>
      <va-button type="primary">Next</va-button>
    </template>
  </va-result>
</template>
```

:::

<style lang="less" scoped>
.desc p {
  margin-bottom: 1em;
  line-height: 1;
}
</style>

## APIs

### Result Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| status | 结果的状态，决定图标和颜色 | 'success' &#124; 'error' &#124; 'info' &#124; 'warning' &#124; '404' &#124; '403' &#124; '500' | 'info' |
| title | 标题文字 | string | undefined |
| subTitle | 副标题文字 | string | undefined |
| extra | 额外内容 | string | undefined |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| icon | 自定义图标 | v-slot:icon |
| title | 自定义标题文字 | v-slot:title |
| subTitle | 自定义副标题文字 | v-slot:subTitle |
| extra | 自定义额外内容 | v-slot:extra |
| default | 自定义内容 | v-slot:default |
