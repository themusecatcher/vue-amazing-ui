<script setup lang="ts">
// Provider 与 ConfigProvider 由 main.ts 的 app.use(VueAmazingUI) 全局注册（注册名 Va 前缀）
// 主题与 router/index.ts 的离散实例共用（见 src/stores/theme.ts）
import { useThemeStore } from '@/stores/theme'
const themeStore = useThemeStore()
</script>
<template>
  <!-- abstract 显式传 true：演示站有大量 Teleport 到 body 的浮层，只有写 <html> 才能让它们跟随主题 -->
  <va-config-provider :theme="themeStore.theme" :abstract="true">
    <va-loading-bar-provider>
      <va-message-provider>
        <va-modal-provider>
          <va-dialog-provider>
            <va-notification-provider>
              <RouterView />
            </va-notification-provider>
          </va-dialog-provider>
        </va-modal-provider>
      </va-message-provider>
    </va-loading-bar-provider>
  </va-config-provider>
</template>
