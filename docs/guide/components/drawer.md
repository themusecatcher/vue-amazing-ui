# 抽屉 Drawer

<GlobalElement />

_屏幕边缘滑出的浮层面板_

## 何时使用

> 抽屉从父窗体边缘滑入，覆盖住部分父窗体内容。用户在抽屉内操作时不必离开当前任务，操作完成后，可以平滑地回到原任务。

- 当需要一个附加的面板来控制父窗体内容，这个面板在需要时呼出。比如，控制界面展示样式，往界面中添加内容
- 当需要在当前任务流中插入临时任务，创建或预览附加内容。比如展示协议条款，创建子对象

<script lang="ts" setup>
import { reactive, ref } from 'vue'
import type { RadioGroupOption, SelectOption } from 'vue-amazing-ui'
import { PlusOutlined } from '@ant-design/icons-vue'
const placementOptions = ref<RadioGroupOption[]>([
  { label: 'top', value: 'top' },
  { label: 'right', value: 'right' },
  { label: 'bottom', value: 'bottom' },
  { label: 'left', value: 'left' }
])
const ownerOptions = ref<SelectOption[]>([
  { label: 'Xiaoxiao Fu', value: 'xiao' },
  { label: 'Maomao Zhou', value: 'mao' }
])
const typeOptions = ref<SelectOption[]>([
  { label: 'Private', value: 'private' },
  { label: 'Public', value: 'public' }
])
const approverOptions = ref<SelectOption[]>([
  { label: 'Jack Ma', value: 'jack' },
  { label: 'Tom Liu', value: 'tom' }
])
const open1 = ref<boolean>(false)
const open2 = ref<boolean>(false)
const placement2 = ref<'top' | 'right' | 'bottom' | 'left'>('right')
const open3 = ref<boolean>(false)
const placement3 = ref<'top' | 'right' | 'bottom' | 'left'>('right')
const open4 = ref<boolean>(false)
const open5 = ref<boolean>(false)
const form5 = reactive({
  name: '',
  url: '',
  owner: undefined as string | undefined,
  type: undefined as string | undefined,
  approver: undefined as string | undefined,
  dateTime: undefined as number | undefined,
  description: ''
})
const open6 = ref<boolean>(false)
const innerOpen6 = ref<boolean>(false)
const open7 = ref<boolean>(false)
// 列表数据为两条同名 Lily
const profileList = ['Lily', 'Lily']
const open8 = ref<boolean>(false)
const size8 = ref<'default' | 'large'>('default')
const open9 = ref<boolean>(false)
const placement9 = ref<'top' | 'right' | 'bottom' | 'left'>('right')
const open10 = ref<boolean>(false)
function onAfterOpenChange(val: boolean) {
  console.log('open', val)
}
function onClose() {
  open1.value = false
  open2.value = false
  open3.value = false
  open4.value = false
  open5.value = false
  open6.value = false
  open7.value = false
  open8.value = false
  open9.value = false
}
function showDrawer8(val: 'default' | 'large') {
  size8.value = val
  open8.value = true
}
// 抽屉内浮层：Tooltip / Select 会自动排在遮罩与抽屉之上
const layerOpen = ref<boolean>(false)
const layerSelect = ref<string | undefined>(undefined)
const layerZIndexOpen = ref<boolean>(false)
</script>

## 基本用法

_基础抽屉，点击触发按钮抽屉从右滑出，点击遮罩区关闭_

<br/>

<va-button type="primary" @click="open1 = true">Open</va-button>
<va-drawer
  v-model:open="open1"
  class="custom-class"
  root-class-name="root-class-name"
  :root-style="{ color: 'blue' }"
  :content-wrapper-style="{ color: 'red' }"
  title="Basic Drawer"
  placement="right"
  @after-open-change="onAfterOpenChange"
  @close="onClose"
>
  <p>Some contents...</p>
  <p>Some contents...</p>
  <p>Some contents...</p>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
const open = ref<boolean>(false)
function afterOpenChange(val: boolean) {
  console.log('open', val)
}
function onClose() {
  open.value = false
}
</script>
<template>
  <va-button type="primary" @click="open = true">Open</va-button>
  <va-drawer
    v-model:open="open"
    class="custom-class"
    root-class-name="root-class-name"
    :root-style="{ color: 'blue' }"
    :content-wrapper-style="{ color: 'red' }"
    title="Basic Drawer"
    placement="right"
    @after-open-change="afterOpenChange"
    @close="onClose"
  >
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </va-drawer>
</template>
```

:::

## 自定义位置

_自定义位置，点击触发按钮抽屉从相应的位置滑出，点击遮罩区关闭_

<br/>

<va-radio-group v-model:value="placement2" :options="placementOptions" style="margin-right: 8px" />
<va-button type="primary" @click="open2 = true">Open</va-button>
<va-drawer v-model:open="open2" title="Basic Drawer" :closable="false" :placement="placement2" @close="onClose">
  <p>Some contents...</p>
  <p>Some contents...</p>
  <p>Some contents...</p>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
import type { RadioGroupOption } from 'vue-amazing-ui'
const open = ref<boolean>(false)
const options = ref<RadioGroupOption[]>([
  { label: 'top', value: 'top' },
  { label: 'right', value: 'right' },
  { label: 'bottom', value: 'bottom' },
  { label: 'left', value: 'left' }
])
const placement = ref('right')
function onClose() {
  open.value = false
}
</script>
<template>
  <va-radio-group v-model:value="placement" :options="options" style="margin-right: 8px" />
  <va-button type="primary" @click="open = true">Open</va-button>
  <va-drawer v-model:open="open" title="Basic Drawer" :closable="false" :placement="placement" @close="onClose">
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </va-drawer>
</template>
```

:::

## 额外操作

_操作按钮建议放在抽屉的右上角，可以使用 `extra` 属性来实现_

<br/>

<va-radio-group v-model:value="placement3" :options="placementOptions" style="margin-right: 8px" />
<va-button type="primary" @click="open3 = true">Open</va-button>
<va-drawer v-model:open="open3" :width="500" title="Basic Drawer" :placement="placement3" @close="onClose">
  <template #extra>
    <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
    <va-button type="primary" @click="onClose">Submit</va-button>
  </template>
  <p>Some contents...</p>
  <p>Some contents...</p>
  <p>Some contents...</p>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
import type { RadioGroupOption } from 'vue-amazing-ui'
const open = ref<boolean>(false)
const options = ref<RadioGroupOption[]>([
  { label: 'top', value: 'top' },
  { label: 'right', value: 'right' },
  { label: 'bottom', value: 'bottom' },
  { label: 'left', value: 'left' }
])
const placement = ref('right')
function onClose() {
  open.value = false
}
</script>
<template>
  <va-radio-group v-model:value="placement" :options="options" style="margin-right: 8px" />
  <va-button type="primary" @click="open = true">Open</va-button>
  <va-drawer v-model:open="open" :width="500" title="Basic Drawer" :placement="placement" @close="onClose">
    <template #extra>
      <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
      <va-button type="primary" @click="onClose">Submit</va-button>
    </template>
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </va-drawer>
</template>
```

:::

## 渲染在当前 DOM

_渲染在当前 `DOM` 里。自定义容器，查看 `to`_

<br/>

<div class="inline-container">
  Render in this
  <div style="margin-top: 16px">
    <va-button type="primary" @click="open4 = true">Open</va-button>
  </div>
  <va-drawer
    v-model:open="open4"
    title="Basic Drawer"
    placement="right"
    :closable="false"
    :to="false"
    :style="{ position: 'absolute' }"
    @close="onClose"
  >
    <p>Some contents...</p>
  </va-drawer>
</div>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
const open = ref(false)
function onClose() {
  open.value = false
}
</script>
<template>
  <div
    :style="{
      height: '200px',
      overflow: 'hidden',
      position: 'relative',
      border: '1px solid var(--va-border-color)',
      borderRadius: '2px',
      padding: '48px',
      textAlign: 'center',
      background: 'var(--va-fill-color-4)'
    }"
  >
    Render in this
    <div style="margin-top: 16px">
      <va-button type="primary" @click="open = true">Open</va-button>
    </div>
    <va-drawer
      v-model:open="open"
      title="Basic Drawer"
      placement="right"
      :closable="false"
      :to="false"
      :style="{ position: 'absolute' }"
      @close="onClose"
    >
      <p>Some contents...</p>
    </va-drawer>
  </div>
</template>
```

:::

## 抽屉表单

_在抽屉中使用表单_

<br/>

<va-button type="primary" @click="open5 = true">
  <template #icon><PlusOutlined /></template>
  New account
</va-button>
<va-drawer
  v-model:open="open5"
  title="Create a new account"
  :width="720"
  :body-style="{ paddingBottom: '80px' }"
  :footer-style="{ textAlign: 'right' }"
  @close="onClose"
>
  <va-row :gutter="16">
    <va-col :span="12">
      <div class="form-item">
        <span class="form-label">Name</span>
        <va-input v-model:value="form5.name" placeholder="Please enter user name" />
      </div>
    </va-col>
    <va-col :span="12">
      <div class="form-item">
        <span class="form-label">Url</span>
        <va-input v-model:value="form5.url" addon-before="http://" addon-after=".com" placeholder="please enter url" />
      </div>
    </va-col>
  </va-row>
  <va-row :gutter="16">
    <va-col :span="12">
      <div class="form-item">
        <span class="form-label">Owner</span>
        <va-select
          v-model:value="form5.owner"
          :options="ownerOptions"
          placeholder="Please select an owner"
          style="width: 100%"
        />
      </div>
    </va-col>
    <va-col :span="12">
      <div class="form-item">
        <span class="form-label">Type</span>
        <va-select
          v-model:value="form5.type"
          :options="typeOptions"
          placeholder="Please choose the type"
          style="width: 100%"
        />
      </div>
    </va-col>
  </va-row>
  <va-row :gutter="16">
    <va-col :span="12">
      <div class="form-item">
        <span class="form-label">Approver</span>
        <va-select
          v-model:value="form5.approver"
          :options="approverOptions"
          placeholder="Please choose the approver"
          style="width: 100%"
        />
      </div>
    </va-col>
    <va-col :span="12">
      <div class="form-item">
        <span class="form-label">DateTime</span>
        <va-date-picker v-model:value="form5.dateTime" placeholder="Please choose the dateTime" style="width: 100%" />
      </div>
    </va-col>
  </va-row>
  <va-row :gutter="16">
    <va-col :span="24">
      <div class="form-item">
        <span class="form-label">Description</span>
        <va-textarea v-model:value="form5.description" :rows="4" placeholder="please enter url description" />
      </div>
    </va-col>
  </va-row>
  <template #extra>
    <va-space>
      <va-button @click="onClose">Cancel</va-button>
      <va-button type="primary" @click="onClose">Submit</va-button>
    </va-space>
  </template>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { reactive, ref } from 'vue'
import type { SelectOption } from 'vue-amazing-ui'
import { PlusOutlined } from '@ant-design/icons-vue'
const open = ref<boolean>(false)
const form = reactive({
  name: '',
  url: '',
  owner: undefined as string | undefined,
  type: undefined as string | undefined,
  approver: undefined as string | undefined,
  dateTime: undefined as number | undefined,
  description: ''
})
const ownerOptions = ref<SelectOption[]>([
  { label: 'Xiaoxiao Fu', value: 'xiao' },
  { label: 'Maomao Zhou', value: 'mao' }
])
const typeOptions = ref<SelectOption[]>([
  { label: 'Private', value: 'private' },
  { label: 'Public', value: 'public' }
])
const approverOptions = ref<SelectOption[]>([
  { label: 'Jack Ma', value: 'jack' },
  { label: 'Tom Liu', value: 'tom' }
])
function onClose() {
  open.value = false
}
</script>
<template>
  <va-button type="primary" @click="open = true">
    <template #icon><PlusOutlined /></template>
    New account
  </va-button>
  <va-drawer
    v-model:open="open"
    title="Create a new account"
    :width="720"
    :body-style="{ paddingBottom: '80px' }"
    :footer-style="{ textAlign: 'right' }"
    @close="onClose"
  >
    <va-row :gutter="16">
      <va-col :span="12">
        <div class="form-item">
          <span class="form-label">Name</span>
          <va-input v-model:value="form.name" placeholder="Please enter user name" />
        </div>
      </va-col>
      <va-col :span="12">
        <div class="form-item">
          <span class="form-label">Url</span>
          <va-input v-model:value="form.url" addon-before="http://" addon-after=".com" placeholder="please enter url" />
        </div>
      </va-col>
    </va-row>
    <va-row :gutter="16">
      <va-col :span="12">
        <div class="form-item">
          <span class="form-label">Owner</span>
          <va-select
            v-model:value="form.owner"
            :options="ownerOptions"
            placeholder="Please select an owner"
            style="width: 100%"
          />
        </div>
      </va-col>
      <va-col :span="12">
        <div class="form-item">
          <span class="form-label">Type</span>
          <va-select
            v-model:value="form.type"
            :options="typeOptions"
            placeholder="Please choose the type"
            style="width: 100%"
          />
        </div>
      </va-col>
    </va-row>
    <va-row :gutter="16">
      <va-col :span="12">
        <div class="form-item">
          <span class="form-label">Approver</span>
          <va-select
            v-model:value="form.approver"
            :options="approverOptions"
            placeholder="Please choose the approver"
            style="width: 100%"
          />
        </div>
      </va-col>
      <va-col :span="12">
        <div class="form-item">
          <span class="form-label">DateTime</span>
          <va-date-picker v-model:value="form.dateTime" placeholder="Please choose the dateTime" style="width: 100%" />
        </div>
      </va-col>
    </va-row>
    <va-row :gutter="16">
      <va-col :span="24">
        <div class="form-item">
          <span class="form-label">Description</span>
          <va-textarea v-model:value="form.description" :rows="4" placeholder="please enter url description" />
        </div>
      </va-col>
    </va-row>
    <template #extra>
      <va-space>
        <va-button @click="onClose">Cancel</va-button>
        <va-button type="primary" @click="onClose">Submit</va-button>
      </va-space>
    </template>
  </va-drawer>
</template>
```

:::

## 多层抽屉

_在抽屉内打开新的抽屉，用以解决多分支任务的复杂状况_

<br/>

<va-button type="primary" @click="open6 = true">Open</va-button>
<va-drawer
  v-model:open="open6"
  title="Multi-level drawer"
  width="520"
  :closable="false"
  :footer-style="{ textAlign: 'right' }"
  @close="onClose"
>
  <va-button type="primary" @click="innerOpen6 = true">Two-level drawer</va-button>
  <va-drawer v-model:open="innerOpen6" title="Two-level Drawer" width="320" :closable="false">
    <p>This is two-level drawer</p>
  </va-drawer>
  <template #footer>
    <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
    <va-button type="primary" @click="onClose">Submit</va-button>
  </template>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
const open = ref<boolean>(false)
const childrenDrawer = ref<boolean>(false)
function onClose() {
  open.value = false
}
</script>
<template>
  <va-button type="primary" @click="open = true">Open</va-button>
  <va-drawer
    v-model:open="open"
    title="Multi-level drawer"
    width="520"
    :closable="false"
    :footer-style="{ textAlign: 'right' }"
    @close="onClose"
  >
    <va-button type="primary" @click="childrenDrawer = true">Two-level drawer</va-button>
    <va-drawer v-model:open="childrenDrawer" title="Two-level Drawer" width="320" :closable="false">
      <p>This is two-level drawer</p>
    </va-drawer>
    <template #footer>
      <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
      <va-button type="primary" @click="onClose">Submit</va-button>
    </template>
  </va-drawer>
</template>
```

:::

## 抽屉内浮层

_抽屉内的 `Tooltip` / `Select` 会自动排在遮罩与抽屉之上；也可用 `zIndex` 直接指定抽屉层级（优先级最高）_

<br/>

<va-space>
  <va-button type="primary" @click="layerOpen = true">Open Drawer</va-button>
  <va-button type="primary" @click="layerZIndexOpen = true">Custom zIndex</va-button>
</va-space>

<va-drawer v-model:open="layerOpen" title="抽屉内浮层" :width="420">
  <va-space align="center">
    <va-tooltip tooltip="Vue Amazing UI">
      <va-button>Hover me</va-button>
    </va-tooltip>
    <va-select :options="ownerOptions" v-model:value="layerSelect" :width="160" placeholder="Please select" />
  </va-space>
</va-drawer>

<va-drawer v-model:open="layerZIndexOpen" title="Custom zIndex" :z-index="3000" :width="420">
  <p>zIndex 优先级最高，覆盖自动分配结果</p>
</va-drawer>

::: details Show Code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Drawer, Select, Tooltip } from 'vue-amazing-ui'
import type { SelectOption } from 'vue-amazing-ui'
const ownerOptions = ref<SelectOption[]>([
  { label: 'Xiaoxiao Fu', value: 'xiao' },
  { label: 'Maomao Zhou', value: 'mao' }
])
const layerOpen = ref(false)
const layerSelect = ref<string | undefined>(undefined)
const layerZIndexOpen = ref(false)
</script>
<template>
  <va-space>
    <va-button type="primary" @click="layerOpen = true">Open Drawer</va-button>
    <va-button type="primary" @click="layerZIndexOpen = true">Custom zIndex</va-button>
  </va-space>
  <va-drawer v-model:open="layerOpen" title="抽屉内浮层" :width="420">
    <va-space align="center">
      <va-tooltip tooltip="Vue Amazing UI">
        <va-button>Hover me</va-button>
      </va-tooltip>
      <va-select :options="ownerOptions" v-model:value="layerSelect" :width="160" placeholder="Please select" />
    </va-space>
  </va-drawer>
  <va-drawer v-model:open="layerZIndexOpen" title="Custom zIndex" :z-index="3000" :width="420">
    <p>zIndex 优先级最高，覆盖自动分配结果</p>
  </va-drawer>
</template>
```

:::

## 信息预览抽屉

_需要快速预览对象概要时使用，点击遮罩区关闭_

<br/>

<va-list bordered>
  <va-list-item v-for="(name, index) in profileList" :key="index" :title="name" description="Progresser XTech">
    <template #avatar>
      <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg" />
    </template>
    <template #actions>
      <a href="#" @click.prevent="open7 = true">View Profile</a>
    </template>
  </va-list-item>
</va-list>
<va-drawer v-model:open="open7" :width="640" placement="right" :closable="false" @close="onClose">
  <p class="profile-title">User Profile</p>
  <p class="profile-label">Personal</p>
  <va-descriptions :column="2">
    <va-descriptions-item label="Full Name">Lily</va-descriptions-item>
    <va-descriptions-item label="Account">themusecatcher</va-descriptions-item>
    <va-descriptions-item label="City">HangZhou</va-descriptions-item>
    <va-descriptions-item label="Country">China🇨🇳</va-descriptions-item>
    <va-descriptions-item label="Birthday">February 2,1900</va-descriptions-item>
    <va-descriptions-item label="Website">-</va-descriptions-item>
    <va-descriptions-item label="Message">Make things as simple as possible but no simpler.</va-descriptions-item>
  </va-descriptions>
  <va-divider />
  <p class="profile-label">Company</p>
  <va-descriptions :column="2">
    <va-descriptions-item label="Position">Programmer</va-descriptions-item>
    <va-descriptions-item label="Responsibilities">Coding</va-descriptions-item>
    <va-descriptions-item label="Department">XTech</va-descriptions-item>
    <va-descriptions-item label="Supervisor">
      <a>Lin</a>
    </va-descriptions-item>
    <va-descriptions-item label="Skills">
      C / C + +, data structures, software engineering, operating systems, computer networks, databases,
      compiler theory, computer architecture, Microcomputer Principle and Interface Technology, Computer English,
      Java, ASP, etc.
    </va-descriptions-item>
  </va-descriptions>
  <va-divider />
  <p class="profile-label">Contacts</p>
  <va-descriptions :column="2">
    <va-descriptions-item label="Email">themusecatcher@163.com</va-descriptions-item>
    <va-descriptions-item label="Phone Number">+86 181 0000 0000</va-descriptions-item>
    <va-descriptions-item label="Github">
      <a href="https://github.com/themusecatcher/vue-amazing-ui">
        github.com/themusecatcher/vue-amazing-ui
      </a>
    </va-descriptions-item>
  </va-descriptions>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
const open = ref<boolean>(false)
// 列表数据为两条同名 Lily
const profileList = ['Lily', 'Lily']
function onClose() {
  open.value = false
}
</script>
<template>
  <va-list bordered>
    <va-list-item v-for="(name, index) in profileList" :key="index" :title="name" description="Progresser XTech">
      <template #avatar>
        <va-avatar src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg" />
      </template>
      <template #actions>
        <a href="#" @click.prevent="open = true">View Profile</a>
      </template>
    </va-list-item>
  </va-list>
  <va-drawer v-model:open="open" :width="640" placement="right" :closable="false" @close="onClose">
    <p class="profile-title">User Profile</p>
    <p class="profile-label">Personal</p>
    <va-descriptions :column="2">
      <va-descriptions-item label="Full Name">Lily</va-descriptions-item>
      <va-descriptions-item label="Account">themusecatcher</va-descriptions-item>
      <va-descriptions-item label="City">HangZhou</va-descriptions-item>
      <va-descriptions-item label="Country">China🇨🇳</va-descriptions-item>
      <va-descriptions-item label="Birthday">February 2,1900</va-descriptions-item>
      <va-descriptions-item label="Website">-</va-descriptions-item>
      <va-descriptions-item label="Message">Make things as simple as possible but no simpler.</va-descriptions-item>
    </va-descriptions>
    <va-divider />
    <p class="profile-label">Company</p>
    <va-descriptions :column="2">
      <va-descriptions-item label="Position">Programmer</va-descriptions-item>
      <va-descriptions-item label="Responsibilities">Coding</va-descriptions-item>
      <va-descriptions-item label="Department">XTech</va-descriptions-item>
      <va-descriptions-item label="Supervisor">
        <a>Lin</a>
      </va-descriptions-item>
      <va-descriptions-item label="Skills">
        C / C + +, data structures, software engineering, operating systems, computer networks, databases,
        compiler theory, computer architecture, Microcomputer Principle and Interface Technology, Computer English,
        Java, ASP, etc.
      </va-descriptions-item>
    </va-descriptions>
    <va-divider />
    <p class="profile-label">Contacts</p>
    <va-descriptions :column="2">
      <va-descriptions-item label="Email">themusecatcher@163.com</va-descriptions-item>
      <va-descriptions-item label="Phone Number">+86 181 0000 0000</va-descriptions-item>
      <va-descriptions-item label="Github">
        <a href="https://github.com/themusecatcher/vue-amazing-ui">
          github.com/themusecatcher/vue-amazing-ui
        </a>
      </va-descriptions-item>
    </va-descriptions>
  </va-drawer>
</template>
```

:::

## 预设宽度

_抽屉的默认宽度为 `378px`，另外还提供一个大号抽屉 `736px`，可以用 `size` 属性来设置_

<br/>

<va-button type="primary" style="margin-right: 8px" @click="showDrawer8('default')">Open Default Size (378px)</va-button>
<va-button type="primary" @click="showDrawer8('large')">Open Large Size (736px)</va-button>
<va-drawer v-model:open="open8" title="Basic Drawer" :size="size8" @close="onClose">
  <template #extra>
    <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
    <va-button type="primary" @click="onClose">Submit</va-button>
  </template>
  <p>Some contents...</p>
  <p>Some contents...</p>
  <p>Some contents...</p>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
import type { DrawerProps } from 'vue-amazing-ui'
const open = ref<boolean>(false)
const size = ref<DrawerProps['size']>('default')
function showDrawer(val: DrawerProps['size']) {
  size.value = val
  open.value = true
}
function onClose() {
  open.value = false
}
</script>
<template>
  <va-button type="primary" style="margin-right: 8px" @click="showDrawer('default')">Open Default Size (378px)</va-button>
  <va-button type="primary" @click="showDrawer('large')">Open Large Size (736px)</va-button>
  <va-drawer v-model:open="open" title="Basic Drawer" :size="size" @close="onClose">
    <template #extra>
      <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
      <va-button type="primary" @click="onClose">Submit</va-button>
    </template>
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </va-drawer>
</template>
```

:::

## 抽屉页脚

<va-radio-group v-model:value="placement9" :options="placementOptions" style="margin-right: 8px" />
<va-button type="primary" @click="open9 = true">Open</va-button>
<va-drawer
  v-model:open="open9"
  title="Basic Drawer"
  :placement="placement9"
  :footer-style="{ textAlign: 'right' }"
  @close="onClose"
>
  <p>Some contents...</p>
  <p>Some contents...</p>
  <p>Some contents...</p>
  <template #footer>
    <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
    <va-button type="primary" @click="onClose">Submit</va-button>
  </template>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
import type { RadioGroupOption } from 'vue-amazing-ui'
const open = ref<boolean>(false)
const options = ref<RadioGroupOption[]>([
  { label: 'top', value: 'top' },
  { label: 'right', value: 'right' },
  { label: 'bottom', value: 'bottom' },
  { label: 'left', value: 'left' }
])
const placement = ref('right')
function onClose() {
  open.value = false
}
</script>
<template>
  <va-radio-group v-model:value="placement" :options="options" style="margin-right: 8px" />
  <va-button type="primary" @click="open = true">Open</va-button>
  <va-drawer
    v-model:open="open"
    title="Basic Drawer"
    :placement="placement"
    :footer-style="{ textAlign: 'right' }"
    @close="onClose"
  >
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
    <template #footer>
      <va-button style="margin-right: 8px" @click="onClose">Cancel</va-button>
      <va-button type="primary" @click="onClose">Submit</va-button>
    </template>
  </va-drawer>
</template>
```

:::

## 自定义 header & body 样式

_通过 `header-style` 与 `body-style` 自定义抽屉头部与内容区域样式，并设置背景色便于观察。背景色取主题令牌 `--va-primary-bg-color`，明暗两种模式下标题都保持可读_

<br/>

<va-button type="primary" @click="open10 = true">Open</va-button>
<va-drawer
  v-model:open="open10"
  :closable="false"
  title="Basic Drawer"
  :header-style="{ textAlign: 'center', background: 'var(--va-primary-bg-color)' }"
  :body-style="{ textAlign: 'center' }"
>
  <p>Some contents...</p>
  <p>Some contents...</p>
  <p>Some contents...</p>
</va-drawer>

::: details Show Code

```vue
<script lang="ts" setup>
import { ref } from 'vue'
const open = ref<boolean>(false)
</script>
<template>
  <va-button type="primary" @click="open = true">Open</va-button>
  <va-drawer
    v-model:open="open"
    :closable="false"
    title="Basic Drawer"
    :header-style="{ textAlign: 'center', background: 'var(--va-primary-bg-color)' }"
    :body-style="{ textAlign: 'center' }"
  >
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </va-drawer>
</template>
```

:::

<style lang="less" scoped>
p {
  color: var(--va-text-color-1);
}
.inline-container {
  height: 200px;
  overflow: hidden;
  position: relative;
  border: 1px solid var(--va-border-color);
  border-radius: 2px;
  padding: 48px;
  text-align: center;
  background: var(--va-fill-color-4);
}
.form-item {
  margin-bottom: 16px;
}
.form-label {
  display: block;
  margin-bottom: 8px;
  color: var(--va-text-color-1);
}
.vp-doc .profile-title {
  font-size: 16px;
  line-height: 24px;
  margin-bottom: 24px;
  color: var(--va-text-color-1);
}
.vp-doc .profile-label {
  font-size: 16px;
  line-height: 24px;
  margin-bottom: 16px;
  color: var(--va-text-color-1);
}
</style>

## APIs

### Drawer Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| width | 抽屉宽度，在 `placement` 为 `right` 或 `left` 时使用，单位 `px`；未设置时由 `size` 推导（`default` 为 `378px`、`large` 为 `736px`） | string &#124; number | undefined |
| height | 抽屉高度，在 `placement` 为 `top` 或 `bottom` 时使用，单位 `px`；未设置时由 `size` 推导（`default` 为 `378px`、`large` 为 `736px`） | string &#124; number | undefined |
| size | 预设抽屉宽度（或高度），`default` 为 `378px`、`large` 为 `736px` | 'default' &#124; 'large' | 'default' |
| title | 标题 | string | undefined |
| closable | 是否显示左上角的关闭按钮 | boolean | true |
| closeIcon | 自定义关闭图标，插槽形态请用 `#closeIcon` | [VNode](https://cn.vuejs.org/api/utility-types.html#vnode) &#124; (() => VNode) | undefined |
| placement | 抽屉的方向 | 'top' &#124; 'right' &#124; 'bottom' &#124; 'left' | 'right' |
| headerClass | 设置 `Drawer` 头部的类名 | string | undefined |
| headerStyle | 设置 `Drawer` 头部的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| bodyClass | 设置 `Drawer` 内容部分的类名 | string | undefined |
| bodyStyle | 设置 `Drawer` 内容部分的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| scrollbarProps | `Scrollbar` 组件属性配置，参考 [Scrollbar Props](./scrollbar.md#scrollbar-props)，用于设置内容滚动条的样式 | [ScrollbarProps](./scrollbar.md#scrollbar-props) | {} |
| extra | 抽屉右上角的操作区域 | string | undefined |
| footer | 抽屉的页脚 | string | undefined |
| footerClass | 设置 `Drawer` 页脚的类名 | string | undefined |
| footerStyle | 设置 `Drawer` 页脚的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| destroyOnClose | 关闭时是否销毁 `Drawer` 里的子元素 | boolean | false |
| forceRender | 预渲染 `Drawer` 内元素 | boolean | false |
| contentWrapperStyle | 设置 `Drawer` 包裹内容部分的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| rootClassName | 最外层容器的类名 | string | undefined |
| rootStyle | 最外层容器的样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| to | `Drawer` 挂载的节点，可选：元素标签名（如 `'body'`）、元素本身或 `false`（渲染在当前 `DOM`） | string &#124; HTMLElement &#124; false | 'body' |
| zIndex | 设置 `Drawer` 的 `z-index`；未传时使用默认层级 `1000`，或由 `ConfigProvider` 的 `baseZIndex` 分配 | number | undefined |
| open <va-tag color="cyan">v-model</va-tag> | 抽屉是否可见；传入即受控，不传时由组件内部维护（缺省收起） | boolean | undefined |
| autofocus | 抽屉展开后是否将焦点切换至其 `DOM` 节点 | boolean | true |
| keyboard | 是否支持键盘 `esc` 关闭 | boolean | true |
| mask | 是否展示遮罩 | boolean | true |
| maskClosable | 点击蒙层是否允许关闭 | boolean | true |
| maskStyle | 遮罩样式 | [CSSProperties](https://cn.vuejs.org/api/utility-types.html#cssproperties) | {} |
| push | 用于设置多层 `Drawer` 的推动行为 | boolean &#124; { distance: string &#124; number } | \{ distance: 180 } |
| blockScroll | 是否在打开时禁用 `body` 滚动 | boolean | true |

> 组件上的 `class` / `style` 透传到最外层容器 `.va-drawer-wrap`（等价于 `rootClassName` / `rootStyle`）。

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| title | 自定义标题 | v-slot:title |
| extra | 自定义抽屉右上角的操作区域 | v-slot:extra |
| default | 自定义抽屉内容 | v-slot:default |
| footer | 自定义抽屉的页脚 | v-slot:footer |
| closeIcon | 自定义关闭图标 | v-slot:closeIcon |

## Events

| 名称 | 说明 | 类型 |
| :-- | :-- | :-- |
| close | 点击遮罩层或左上角叉或取消按钮的回调 | (e: Event) => void |
| afterOpenChange | 切换抽屉时动画结束后的回调 | (open: boolean) => void |
