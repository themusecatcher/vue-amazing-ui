<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useWindowWidth } from 'components/utils'
import SideMenu from './components/SideMenu.vue'
import ThemeColorButton from './components/ThemeColorButton.vue'
import ThemeModeButton from './components/ThemeModeButton.vue'
import type { SideMenuSize } from './components/SideMenu.vue'
import { useThemeStore } from '@/stores/theme'
import type { Scrollbar } from 'vue-amazing-ui'
const route = useRoute() // 返回当前路由地址，相当于在模板中使用 $route
const themeStore = useThemeStore()
// 侧栏菜单的明暗跟随共享主题（模式切换入口统一收敛到右下角的暗黑模式浮钮）
const isDark = computed<boolean>(() => themeStore.mode === 'dark')
const contentScrollRef = ref<InstanceType<typeof Scrollbar> | null>(null)
// 路由变化后把滚动位置复位：内容区滚动由 Scrollbar 承载（window 的 scrollBehavior 管不到）
watch(
  () => route.fullPath,
  () => {
    contentScrollRef.value?.scrollTo({ top: 0 })
  },
  { flush: 'post' }
)

// 侧栏分档：档位与库内 Col 断点口径一致（xl ≥1200 / lg ≥992 / md ≥768 / sm 更窄），
// 宽度与菜单密度（字号、行高、内边距、文案详略）一起变化，取值见 SideMenu.vue
const ASIDE_WIDTH: Record<SideMenuSize, number> = { xl: 232, lg: 204, md: 176, sm: 152 }
const viewportWidth = useWindowWidth()
const asideSize = computed<SideMenuSize>(() => {
  const width = viewportWidth.value
  if (width >= 1200) return 'xl'
  if (width >= 992) return 'lg'
  if (width >= 768) return 'md'
  return 'sm'
})
const asideWidth = computed<number>(() => ASIDE_WIDTH[asideSize.value])
// 侧栏为定位容器（宽度分档值随视口变化，故用计算属性下发）
const asideColStyle = computed(() => ({ position: 'relative' as const, width: `${asideWidth.value}px` }))
</script>
<template>
  <va-row style="width: 100%">
    <!--
      侧栏宽度按视口分档（232 / 204 / 176 / 152），档位随菜单密度一起变化，见上方 asideSize。
      宽度写在 `width` 上、flex-basis 交由 `0 0 auto` 遵循：flex-basis 直接写像素值会被 min-width: auto
      的 min-content（菜单最长项）撑开，`width` 则能提供 specified size suggestion 解除该限制
    -->
    <va-col :flex="'0 0 auto'" :style="asideColStyle">
      <SideMenu :theme="isDark ? 'dark' : 'light'" :size="asideSize" />
    </va-col>
    <va-col :flex="'1 1 0%'" style="min-width: 0">
      <!--
        不开 x-scrollable：该模式下 Scrollbar 会把内容层内联设为 `width: fit-content`，
        内容比容器宽时按 max-content 撑开（无上限），页面内所有 `width: 100%` 的组件会跟着变宽。
        这里要求内容宽度始终限制在内容区宽度内（溢出由容器自身承载），故保持默认
      -->
      <va-scrollbar ref="contentScrollRef" style="height: 100vh">
        <div class="router-view">
          <RouterView v-slot="{ Component }">
            <Transition name="fade" mode="out-in">
              <component :is="Component" />
            </Transition>
          </RouterView>
          <ThemeColorButton />
          <ThemeModeButton />
          <va-back-top v-if="route.meta.backTop !== false" />
        </div>
      </va-scrollbar>
    </va-col>
  </va-row>
</template>
<style lang="less" scoped>
.router-view {
  padding: 36px;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
