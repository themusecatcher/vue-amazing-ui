<script setup lang="ts">
import { ref } from 'vue'
import type { CSSProperties } from 'vue'
import {
  AppstoreOutlined,
  BarChartOutlined,
  CloudOutlined,
  DesktopOutlined,
  FileOutlined,
  LaptopOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  NotificationOutlined,
  PieChartOutlined,
  ShopOutlined,
  TeamOutlined,
  UploadOutlined,
  UserOutlined,
  VideoCameraOutlined
} from '@ant-design/icons-vue'
import type { BreadcrumbRoute, MenuKey } from 'vue-amazing-ui'

// 基本结构用例的内联配色
const headerStyle: CSSProperties = {
  textAlign: 'center',
  color: '#fff',
  height: 64,
  paddingInline: 50,
  lineHeight: '64px',
  backgroundColor: '#7dbcea'
}
const contentStyle: CSSProperties = {
  textAlign: 'center',
  minHeight: 120,
  lineHeight: '120px',
  color: '#fff',
  backgroundColor: '#108ee9'
}
const siderStyle: CSSProperties = {
  textAlign: 'center',
  lineHeight: '120px',
  color: '#fff',
  backgroundColor: '#3ba0e9'
}
const footerStyle: CSSProperties = {
  textAlign: 'center',
  color: '#fff',
  backgroundColor: '#7dbcea'
}
// 面包屑数据：侧边布局用例的层级与其它用例不同，单独一份
const routes = ref<BreadcrumbRoute[]>([{ name: 'Home' }, { name: 'List' }, { name: 'App' }])
const sideRoutes = ref<BreadcrumbRoute[]>([{ name: 'User' }, { name: 'Bill' }])

// 各用例的状态独立持有：同页多个用例共用会互相串联
const topNavKeys = ref<MenuKey[]>(['2'])
const topSide2NavKeys = ref<MenuKey[]>(['2'])
const topSide2SiderKeys = ref<MenuKey[]>(['1'])
const topSide2OpenKeys = ref<MenuKey[]>(['sub1'])
const topSideNavKeys = ref<MenuKey[]>(['2'])
const topSideSiderKeys = ref<MenuKey[]>(['1'])
const topSideOpenKeys = ref<MenuKey[]>(['sub1'])
const collapsedSide = ref(false)
const sideSelectedKeys = ref<MenuKey[]>(['1'])
const collapsedCustom = ref(false)
const customTriggerSelectedKeys = ref<MenuKey[]>(['1'])
const responsiveSelectedKeys = ref<MenuKey[]>(['4'])
const fixedSiderSelectedKeys = ref<MenuKey[]>(['4'])
const fixedNavKeys = ref<MenuKey[]>(['2'])
const collapsedResponsiveWidth = ref(true)
const responsiveWidthSelectedKeys = ref<MenuKey[]>(['4'])
const customScrollbarSelectedKeys = ref<MenuKey[]>(['1'])
const onCollapse = (collapsed: boolean, type: 'clickTrigger' | 'responsive') => {
  console.log('collapse', collapsed, type)
}
const onBreakpoint = (broken: boolean) => {
  console.log('breakpoint', broken)
}
</script>
<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本结构</h2>
    <p class="mb10">四种典型页面框架：仅上中下、含侧边栏、侧边栏在右、侧边栏在左</p>
    <va-flex vertical :gap="48">
      <va-layout>
        <va-layout-header :style="headerStyle">Header</va-layout-header>
        <va-layout-content :style="contentStyle">Content</va-layout-content>
        <va-layout-footer :style="footerStyle">Footer</va-layout-footer>
      </va-layout>
      <va-layout>
        <va-layout-header :style="headerStyle">Header</va-layout-header>
        <va-layout>
          <va-layout-sider :style="siderStyle">Sider</va-layout-sider>
          <va-layout-content :style="contentStyle">Content</va-layout-content>
        </va-layout>
        <va-layout-footer :style="footerStyle">Footer</va-layout-footer>
      </va-layout>
      <va-layout>
        <va-layout-header :style="headerStyle">Header</va-layout-header>
        <va-layout>
          <va-layout-content :style="contentStyle">Content</va-layout-content>
          <va-layout-sider :style="siderStyle">Sider</va-layout-sider>
        </va-layout>
        <va-layout-footer :style="footerStyle">Footer</va-layout-footer>
      </va-layout>
      <va-layout>
        <va-layout-sider :style="siderStyle">Sider</va-layout-sider>
        <va-layout>
          <va-layout-header :style="headerStyle">Header</va-layout-header>
          <va-layout-content :style="contentStyle">Content</va-layout-content>
          <va-layout-footer :style="footerStyle">Footer</va-layout-footer>
        </va-layout>
      </va-layout>
    </va-flex>
    <h2 class="mt30 mb10">上中下布局</h2>
    <p class="mb10">内容集中在定宽区域内，页面结构稳定，不受浏览区域宽度影响</p>
    <va-layout>
      <va-layout-header>
        <div class="logo" />
        <va-menu v-model:selectedKeys="topNavKeys" style="line-height: 64px" mode="horizontal" theme="dark">
          <va-menu-item key="1">nav 1</va-menu-item>
          <va-menu-item key="2">nav 2</va-menu-item>
          <va-menu-item key="3">nav 3</va-menu-item>
        </va-menu>
      </va-layout-header>
      <va-layout-content style="padding: 0 50px">
        <va-breadcrumb :routes="routes" style="margin: 16px 0" />
        <div style="padding: 24px; background: var(--va-bg-container-color); min-height: 280px">Content</div>
      </va-layout-content>
      <va-layout-footer style="text-align: center">Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer>
    </va-layout>
    <h2 class="mt30 mb10">顶部-侧边布局-通栏</h2>
    <p class="mb10">顶部导航与侧边栏贴合页面边缘、不留外边距，适合信息密度高的应用型页面</p>
    <va-layout>
      <va-layout-header>
        <div class="logo" />
        <va-menu v-model:selectedKeys="topSide2NavKeys" style="line-height: 64px" mode="horizontal" theme="dark">
          <va-menu-item key="1">nav 1</va-menu-item>
          <va-menu-item key="2">nav 2</va-menu-item>
          <va-menu-item key="3">nav 3</va-menu-item>
        </va-menu>
      </va-layout-header>
      <va-layout>
        <va-layout-sider width="200" style="background: var(--va-bg-container-color)">
          <va-menu
            v-model:selectedKeys="topSide2SiderKeys"
            v-model:openKeys="topSide2OpenKeys"
            style="height: 100%; border-right: 0"
            mode="inline"
          >
            <va-menu-sub-menu key="sub1">
              <template #title>
                <span>
                  <UserOutlined />
                  subnav 1
                </span>
              </template>
              <va-menu-item key="1">option1</va-menu-item>
              <va-menu-item key="2">option2</va-menu-item>
              <va-menu-item key="3">option3</va-menu-item>
              <va-menu-item key="4">option4</va-menu-item>
            </va-menu-sub-menu>
            <va-menu-sub-menu key="sub2">
              <template #title>
                <span>
                  <LaptopOutlined />
                  subnav 2
                </span>
              </template>
              <va-menu-item key="5">option5</va-menu-item>
              <va-menu-item key="6">option6</va-menu-item>
              <va-menu-item key="7">option7</va-menu-item>
              <va-menu-item key="8">option8</va-menu-item>
            </va-menu-sub-menu>
            <va-menu-sub-menu key="sub3">
              <template #title>
                <span>
                  <NotificationOutlined />
                  subnav 3
                </span>
              </template>
              <va-menu-item key="9">option9</va-menu-item>
              <va-menu-item key="10">option10</va-menu-item>
              <va-menu-item key="11">option11</va-menu-item>
              <va-menu-item key="12">option12</va-menu-item>
            </va-menu-sub-menu>
          </va-menu>
        </va-layout-sider>
        <va-layout style="padding: 0 24px 24px">
          <va-breadcrumb :routes="routes" style="margin: 16px 0" />
          <va-layout-content
            style="background: var(--va-bg-container-color); padding: 24px; margin: 0; min-height: 280px"
            >Content</va-layout-content
          >
        </va-layout>
      </va-layout>
    </va-layout>
    <h2 class="mt30 mb10">顶部-侧边布局</h2>
    <p class="mb10">相比通栏形态，内容区两侧留出边距，多用于展示类页面</p>
    <va-layout>
      <va-layout-header>
        <div class="logo" />
        <va-menu v-model:selectedKeys="topSideNavKeys" style="line-height: 64px" mode="horizontal" theme="dark">
          <va-menu-item key="1">nav 1</va-menu-item>
          <va-menu-item key="2">nav 2</va-menu-item>
          <va-menu-item key="3">nav 3</va-menu-item>
        </va-menu>
      </va-layout-header>
      <va-layout-content style="padding: 0 50px">
        <va-breadcrumb :routes="routes" style="margin: 16px 0" />
        <va-layout style="padding: 24px 0; background: var(--va-bg-container-color)">
          <va-layout-sider width="200" style="background: var(--va-bg-container-color)">
            <va-menu
              v-model:selectedKeys="topSideSiderKeys"
              v-model:openKeys="topSideOpenKeys"
              style="height: 100%"
              mode="inline"
            >
              <va-menu-sub-menu key="sub1">
                <template #title>
                  <span>
                    <UserOutlined />
                    subnav 1
                  </span>
                </template>
                <va-menu-item key="1">option1</va-menu-item>
                <va-menu-item key="2">option2</va-menu-item>
                <va-menu-item key="3">option3</va-menu-item>
                <va-menu-item key="4">option4</va-menu-item>
              </va-menu-sub-menu>
              <va-menu-sub-menu key="sub2">
                <template #title>
                  <span>
                    <LaptopOutlined />
                    subnav 2
                  </span>
                </template>
                <va-menu-item key="5">option5</va-menu-item>
                <va-menu-item key="6">option6</va-menu-item>
                <va-menu-item key="7">option7</va-menu-item>
                <va-menu-item key="8">option8</va-menu-item>
              </va-menu-sub-menu>
              <va-menu-sub-menu key="sub3">
                <template #title>
                  <span>
                    <NotificationOutlined />
                    subnav 3
                  </span>
                </template>
                <va-menu-item key="9">option9</va-menu-item>
                <va-menu-item key="10">option10</va-menu-item>
                <va-menu-item key="11">option11</va-menu-item>
                <va-menu-item key="12">option12</va-menu-item>
              </va-menu-sub-menu>
            </va-menu>
          </va-layout-sider>
          <va-layout-content style="padding: 0 24px; min-height: 280px">Content</va-layout-content>
        </va-layout>
      </va-layout-content>
      <va-layout-footer style="text-align: center">Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer>
    </va-layout>
    <h2 class="mt30 mb10">侧边布局</h2>
    <p class="mb10">侧边导航可收起，横向空间有限时能腾出内容区宽度；如需定制滚动条，可搭配 Scrollbar 组件</p>
    <div class="demo-container">
      <va-layout>
        <va-layout-sider v-model:collapsed="collapsedSide" collapsible>
          <div class="logo-1" />
          <va-menu v-model:selectedKeys="sideSelectedKeys" theme="dark" mode="inline">
            <va-menu-item key="1">
              <template #icon><PieChartOutlined /></template>
              Option 1
            </va-menu-item>
            <va-menu-item key="2">
              <template #icon><DesktopOutlined /></template>
              Option 2
            </va-menu-item>
            <va-menu-sub-menu key="sub1" title="User">
              <template #icon><UserOutlined /></template>
              <va-menu-item key="3">Tom</va-menu-item>
              <va-menu-item key="4">Bill</va-menu-item>
              <va-menu-item key="5">Alex</va-menu-item>
            </va-menu-sub-menu>
            <va-menu-sub-menu key="sub2" title="Team">
              <template #icon><TeamOutlined /></template>
              <va-menu-item key="6">Team 1</va-menu-item>
              <va-menu-item key="8">Team 2</va-menu-item>
            </va-menu-sub-menu>
            <va-menu-item key="9">
              <template #icon><FileOutlined /></template>
              File
            </va-menu-item>
          </va-menu>
        </va-layout-sider>
        <va-layout>
          <va-layout-header style="background: var(--va-bg-container-color); padding: 0" />
          <va-layout-content style="margin: 0 16px">
            <va-breadcrumb :routes="sideRoutes" style="margin: 16px 0" />
            <div style="padding: 24px; background: var(--va-bg-container-color); min-height: 360px">Bill is a cat.</div>
          </va-layout-content>
          <va-layout-footer style="text-align: center"
            >Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer
          >
        </va-layout>
      </va-layout>
    </div>
    <h2 class="mt30 mb10">自定义触发器</h2>
    <p class="mb10">设置 <code>:trigger="null"</code> 隐藏默认触发器，改用头部图标控制侧边栏开合</p>
    <va-layout>
      <va-layout-sider v-model:collapsed="collapsedCustom" :trigger="null" collapsible>
        <div class="logo-1" />
        <va-menu v-model:selectedKeys="customTriggerSelectedKeys" theme="dark" mode="inline">
          <va-menu-item key="1">
            <template #icon><UserOutlined /></template>
            nav 1
          </va-menu-item>
          <va-menu-item key="2">
            <template #icon><VideoCameraOutlined /></template>
            nav 2
          </va-menu-item>
          <va-menu-item key="3">
            <template #icon><UploadOutlined /></template>
            nav 3
          </va-menu-item>
        </va-menu>
      </va-layout-sider>
      <va-layout>
        <va-layout-header style="background: var(--va-bg-container-color); padding: 0">
          <MenuUnfoldOutlined v-if="collapsedCustom" class="trigger" @click="collapsedCustom = !collapsedCustom" />
          <MenuFoldOutlined v-else class="trigger" @click="collapsedCustom = !collapsedCustom" />
        </va-layout-header>
        <va-layout-content
          style="margin: 24px 16px; padding: 24px; background: var(--va-bg-container-color); min-height: 280px"
        >
          Content
        </va-layout-content>
      </va-layout>
    </va-layout>
    <h2 class="mt30 mb10">响应式布局</h2>
    <p class="mb10">
      视窗宽度低于 <code>breakpoint</code> 时侧边栏自动收起到 <code>collapsedWidth</code>；收起宽度为
      <code>0</code> 时侧边栏完全收起，改用悬浮在侧边栏外沿的方形按钮展开 —— 未开启
      <code>collapsible</code> 时，该按钮同样会随响应式收起出现
    </p>
    <va-layout>
      <va-layout-sider breakpoint="lg" :collapsed-width="0" @collapse="onCollapse" @breakpoint="onBreakpoint">
        <div class="logo-1 faint" />
        <va-menu v-model:selectedKeys="responsiveSelectedKeys" theme="dark" mode="inline">
          <va-menu-item key="1">
            <template #icon><UserOutlined /></template>
            nav 1
          </va-menu-item>
          <va-menu-item key="2">
            <template #icon><VideoCameraOutlined /></template>
            nav 2
          </va-menu-item>
          <va-menu-item key="3">
            <template #icon><UploadOutlined /></template>
            nav 3
          </va-menu-item>
          <va-menu-item key="4">
            <template #icon><UserOutlined /></template>
            nav 4
          </va-menu-item>
        </va-menu>
      </va-layout-sider>
      <va-layout>
        <va-layout-header style="background: var(--va-bg-container-color); padding: 0" />
        <va-layout-content style="margin: 24px 16px 0">
          <div style="padding: 24px; background: var(--va-bg-container-color); min-height: 360px">content</div>
        </va-layout-content>
        <va-layout-footer style="text-align: center">Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer>
      </va-layout>
    </va-layout>
    <h2 class="mt30 mb10">固定侧边栏</h2>
    <p class="mb10">内容超过一屏时侧边栏保持固定，滚动浏览时不会移出视口；如需定制滚动条，可搭配 Scrollbar 组件</p>
    <div class="demo-container">
      <va-layout has-sider>
        <va-layout-sider :style="{ overflow: 'auto', height: '360px', position: 'sticky', left: 0, top: 0, bottom: 0 }">
          <div class="logo-1 faint" />
          <va-menu v-model:selectedKeys="fixedSiderSelectedKeys" theme="dark" mode="inline">
            <va-menu-item key="1">
              <template #icon><UserOutlined /></template>
              nav 1
            </va-menu-item>
            <va-menu-item key="2">
              <template #icon><VideoCameraOutlined /></template>
              nav 2
            </va-menu-item>
            <va-menu-item key="3">
              <template #icon><UploadOutlined /></template>
              nav 3
            </va-menu-item>
            <va-menu-item key="4">
              <template #icon><BarChartOutlined /></template>
              nav 4
            </va-menu-item>
            <va-menu-item key="5">
              <template #icon><CloudOutlined /></template>
              nav 5
            </va-menu-item>
            <va-menu-item key="6">
              <template #icon><AppstoreOutlined /></template>
              nav 6
            </va-menu-item>
            <va-menu-item key="7">
              <template #icon><TeamOutlined /></template>
              nav 7
            </va-menu-item>
            <va-menu-item key="8">
              <template #icon><ShopOutlined /></template>
              nav 8
            </va-menu-item>
          </va-menu>
        </va-layout-sider>
        <va-layout>
          <va-layout-header style="background: var(--va-bg-container-color); padding: 0" />
          <va-layout-content style="margin: 24px 16px 0; overflow: initial">
            <div style="padding: 24px; background: var(--va-bg-container-color); text-align: center">
              ...<br />Really<br />...<br />...<br />...<br />...<br />...<br />...<br />long<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />...<br />content
            </div>
          </va-layout-content>
          <va-layout-footer style="text-align: center"
            >Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer
          >
        </va-layout>
      </va-layout>
    </div>
    <h2 class="mt30 mb10">固定头部</h2>
    <p class="mb10">顶部导航固定在顶部，长页面滚动时仍可随时切换</p>
    <div class="demo-container">
      <va-layout>
        <va-layout-header :style="{ position: 'sticky', zIndex: 1, top: 0, width: '100%' }">
          <div class="logo faint" />
          <va-menu v-model:selectedKeys="fixedNavKeys" style="line-height: 64px" mode="horizontal" theme="dark">
            <va-menu-item key="1">nav 1</va-menu-item>
            <va-menu-item key="2">nav 2</va-menu-item>
            <va-menu-item key="3">nav 3</va-menu-item>
          </va-menu>
        </va-layout-header>
        <va-layout-content style="padding: 0 50px">
          <va-breadcrumb :routes="routes" style="margin: 16px 0" />
          <div style="padding: 24px; background: var(--va-bg-container-color); min-height: 380px">Content</div>
        </va-layout-content>
        <va-layout-footer style="text-align: center">Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer>
      </va-layout>
    </div>
    <h2 class="mt30 mb10">响应式收起宽度</h2>
    <p class="mb10"><code>collapsedWidth</code> 支持响应式宽度，按不同视窗宽度设置不同的收起宽度</p>
    <va-layout>
      <va-layout-sider v-model:collapsed="collapsedResponsiveWidth" collapsible :collapsed-width="{ lg: 80, xl: 120 }">
        <div class="logo-1" />
        <va-menu v-model:selectedKeys="responsiveWidthSelectedKeys" theme="dark" mode="inline">
          <va-menu-item key="1">
            <template #icon><UserOutlined /></template>
            nav 1
          </va-menu-item>
          <va-menu-item key="2">
            <template #icon><VideoCameraOutlined /></template>
            nav 2
          </va-menu-item>
          <va-menu-item key="3">
            <template #icon><UploadOutlined /></template>
            nav 3
          </va-menu-item>
          <va-menu-item key="4">
            <template #icon><UserOutlined /></template>
            nav 4
          </va-menu-item>
        </va-menu>
      </va-layout-sider>
      <va-layout>
        <va-layout-header style="background: var(--va-bg-container-color); padding: 0" />
        <va-layout-content style="margin: 24px 16px 0">
          <div style="padding: 24px; background: var(--va-bg-container-color); min-height: 360px">content</div>
        </va-layout-content>
        <va-layout-footer style="text-align: center">Vue Amazing UI ©2023 Created by the Muse Catcher</va-layout-footer>
      </va-layout>
    </va-layout>
    <h2 class="mt30 mb10">自定义滚动条</h2>
    <p class="mb10">侧边栏与内容区的滚动条改用 Scrollbar 组件，滚动样式与交互由组件统一提供</p>
    <div class="demo-container demo-container-lg">
      <va-layout style="height: 100%">
        <va-layout-sider>
          <va-scrollbar style="height: 100%">
            <div class="logo-1 faint" />
            <va-menu v-model:selectedKeys="customScrollbarSelectedKeys" theme="dark" mode="inline">
              <va-menu-item key="1">
                <template #icon><UserOutlined /></template>
                nav 1
              </va-menu-item>
              <va-menu-item key="2">
                <template #icon><VideoCameraOutlined /></template>
                nav 2
              </va-menu-item>
              <va-menu-item key="3">
                <template #icon><UploadOutlined /></template>
                nav 3
              </va-menu-item>
              <va-menu-item key="4">
                <template #icon><BarChartOutlined /></template>
                nav 4
              </va-menu-item>
              <va-menu-item key="5">
                <template #icon><CloudOutlined /></template>
                nav 5
              </va-menu-item>
              <va-menu-item key="6">
                <template #icon><AppstoreOutlined /></template>
                nav 6
              </va-menu-item>
              <va-menu-item key="7">
                <template #icon><TeamOutlined /></template>
                nav 7
              </va-menu-item>
              <va-menu-item key="8">
                <template #icon><ShopOutlined /></template>
                nav 8
              </va-menu-item>
              <va-menu-item key="9">
                <template #icon><DesktopOutlined /></template>
                nav 9
              </va-menu-item>
              <va-menu-item key="10">
                <template #icon><LaptopOutlined /></template>
                nav 10
              </va-menu-item>
              <va-menu-item key="11">
                <template #icon><NotificationOutlined /></template>
                nav 11
              </va-menu-item>
              <va-menu-item key="12">
                <template #icon><PieChartOutlined /></template>
                nav 12
              </va-menu-item>
            </va-menu>
          </va-scrollbar>
        </va-layout-sider>
        <va-layout>
          <va-layout-header style="background: var(--va-bg-container-color); padding: 0" />
          <va-layout-content>
            <va-scrollbar style="height: 100%">
              <div style="padding: 24px; background: var(--va-bg-container-color)">
                <template v-for="i in 12" :key="i">
                  <h3 style="margin: 0 0 8px; font-size: 16px">Section {{ i }}</h3>
                  <p style="margin: 0 0 24px; color: var(--va-text-color-3)">
                    Sider 与内容区各自独立滚动，滚动条均由 Scrollbar 组件提供
                  </p>
                </template>
              </div>
            </va-scrollbar>
          </va-layout-content>
        </va-layout>
      </va-layout>
    </div>
  </div>
</template>
<style lang="less" scoped>
/* 承载「整页」形态的用例，限高并允许内部滚动，避免撑高文档页面 */
.demo-container {
  height: 360px;
  overflow: auto;
  border-radius: 6px;
  box-shadow: 0 2px 8px #00000047;
}
/* 自定义滚动条用例的承载盒：加高以放大滚动区域，滚动条的滚动幅度更易观察 */
.demo-container-lg {
  height: 480px;
}
.logo {
  float: left;
  width: 120px;
  height: 31px;
  margin: 16px 24px 16px 0;
  background: rgba(255, 255, 255, 0.3);
}
.logo-1 {
  height: 32px;
  margin: 16px;
  background: rgba(255, 255, 255, 0.3);
}
/* 占位块更淡的用例 */
.faint {
  background: rgba(255, 255, 255, 0.2);
}
.trigger {
  font-size: 18px;
  line-height: 64px;
  padding: 0 24px;
  cursor: pointer;
  transition: color 0.3s;
  &:hover {
    color: var(--va-link-color, #1677ff);
  }
}
</style>
