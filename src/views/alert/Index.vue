<script setup lang="ts">
import { AlertFilled, AlertOutlined, SmileOutlined } from '@ant-design/icons-vue'
function onClose(e: Event) {
  console.log(e, 'I was closed.')
}
</script>
<template>
  <div style="width: 100%">
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-alert message="Default Text" />
    <h2 class="mt30 mb10">不同类型</h2>
    <va-flex vertical>
      <va-alert message="Info Text" type="info" />
      <va-alert message="Success Text" type="success" />
      <va-alert message="Warning Text" type="warning" />
      <va-alert message="Error Text" type="error" />
    </va-flex>
    <h2 class="mt30 mb10">无边框</h2>
    <va-flex vertical>
      <va-alert message="Default Text" :bordered="false" />
      <va-alert message="Info Text" type="info" :bordered="false" />
      <va-alert message="Success Text" type="success" :bordered="false" />
      <va-alert message="Warning Text" type="warning" :bordered="false" />
      <va-alert message="Error Text" type="error" :bordered="false" />
    </va-flex>
    <h2 class="mt30 mb10">可关闭</h2>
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
    <h2 class="mt30 mb10">辅助性文字介绍</h2>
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
    <h2 class="mt30 mb10">辅助图标</h2>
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
      <va-alert message="Warning" description="This is a warning notice about copywriting." type="warning" show-icon />
      <va-alert message="Error" description="This is an error message about copywriting." type="error" show-icon />
    </va-flex>
    <h2 class="mt30 mb10">自定义图标</h2>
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
          <va-avatar size="small" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/1.jpg" />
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
          <va-avatar size="large" src="https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.1.2/2.jpg" />
        </template>
      </va-alert>
    </va-flex>
    <h2 class="mt30 mb10">自定义关闭文字</h2>
    <va-alert message="Info Text" type="info" closable close-text="Close Now" @close="onClose" />
    <h2 class="mt30 mb10">自定义操作项</h2>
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
  </div>
</template>
