import { describe, it, expect } from 'vitest'
import { computed, createApp, defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { createDiscreteApi } from 'components/discrete'
import type { DiscreteApiInstance } from 'components/discrete'
import { derive } from 'components/theme'
import { MessageProvider, useMessage } from 'components/message'

/*
 * S4 双入口 D+ 用例：
 * 1. createDiscreteApi 可脱离组件树调用（对应 axios 拦截器 / 路由守卫场景）
 * 2. 主题通过 options.configProviderProps 显式传入（支持 Ref / computed 响应式），不依赖模块级全局快照
 * 3. useXxx() 在 XxxProvider 内部可用
 */
describe('S4 - createDiscreteApi 可在任意位置调用', () => {
  it('setup 外调用 notification / message / modal 均可正常弹出', async () => {
    const { notification, message, modal, dispose } = createDiscreteApi(['notification', 'message', 'modal'])
    notification.info({ title: '离散通知', duration: null })
    message.info({ content: '离散消息', duration: null })
    modal.info({ content: '离散弹窗' })
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(document.querySelector('.va-notification-container')).not.toBeNull()
    expect(document.querySelector('.va-message-container')).not.toBeNull()
    expect(document.querySelector('.va-modal-container')).not.toBeNull()
    dispose()
  })
})

describe('S4 - createDiscreteApi 支持 dispose 销毁独立实例', () => {
  it('dispose 后消息容器应从 DOM 移除', async () => {
    const api = createDiscreteApi(['message'])
    api.message.info({ content: '待销毁', duration: null })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.querySelector('.va-message-container')).not.toBeNull()

    api.dispose()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.querySelector('.va-message-container')).toBeNull()
  })

  it('重复调用 dispose 不应抛错', () => {
    const api = createDiscreteApi(['message'])
    api.dispose()
    expect(() => api.dispose()).not.toThrow()
  })
})

describe('S4 - createDiscreteApi 的主题作用域', () => {
  it('不向 <html> 写入主题变量：浮层继承主应用主题，dispose 不误清除', async () => {
    document.documentElement.removeAttribute('style')
    const { message, dispose } = createDiscreteApi(['message'], {
      configProviderProps: {
        theme: { seed: { primary: '#ff0000' } }
      }
    })
    message.info({ content: '主题消息', duration: null })
    await new Promise((resolve) => setTimeout(resolve, 50))

    const wrap = document.querySelector('.va-message-wrap') as HTMLElement
    expect(wrap).not.toBeNull()
    // 离散实例跳过 <html> 写入：全局变量保持为空，浮层不再依赖主应用的全局主题
    expect(document.documentElement.style.getPropertyValue('--va-primary-color')).toBe('')
    dispose()
    expect(document.documentElement.style.getPropertyValue('--va-primary-color')).toBe('')
  })

  it('configProviderProps.theme 生效于浮层：浮层根节点内联该作用域的令牌与模式', async () => {
    document.documentElement.removeAttribute('style')
    const { message, dispose } = createDiscreteApi(['message'], {
      configProviderProps: {
        theme: { seed: { primary: '#ff0000' } }
      }
    })
    message.info({ content: '自定义主题消息', duration: null })
    await new Promise((resolve) => setTimeout(resolve, 50))

    const wrap = document.querySelector('.va-message-wrap') as HTMLElement
    expect(wrap.style.getPropertyValue('--va-primary-color')).toBe(
      derive({ primary: '#ff0000' }, 'light')['--va-primary-color']
    )
    expect(wrap.getAttribute('data-va-mode')).toBe('light')
    dispose()
  })

  it('configProviderProps 支持 computed 响应式：主题变化不报错且浮层正常渲染', async () => {
    const primaryColor = ref<string>('#1677ff')
    // configProviderProps 本身作为 computed，根渲染读取其值以建立响应式依赖
    const configProviderProps = computed(() => ({
      theme: { seed: { primary: primaryColor.value } }
    }))
    const { message, dispose } = createDiscreteApi(['message'], { configProviderProps })
    message.info({ content: '默认主题', duration: null })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.querySelector('.va-message-wrap')).not.toBeNull()

    primaryColor.value = '#ff6900'
    await new Promise((resolve) => setTimeout(resolve, 50))
    message.info({ content: '切换主题', duration: null })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.querySelector('.va-message-wrap')).not.toBeNull()
    dispose()
  })
})

describe('S4 - createDiscreteApi 支持透传各 Provider props', () => {
  it('messageProviderProps 透传到内部消息容器（如 top）', async () => {
    const { message, dispose } = createDiscreteApi(['message'], {
      messageProviderProps: { top: 66 }
    })
    message.info({ content: '顶部 66', duration: null })
    await new Promise((resolve) => setTimeout(resolve, 50))

    const wrap = document.querySelector('.va-message-wrap') as HTMLElement
    expect(wrap).not.toBeNull()
    expect(wrap.getAttribute('style')).toContain('top: 66px')
    dispose()
  })
})

describe('S4 - useXxx 在 Provider 内部可用', () => {
  it('useMessage 在 MessageProvider 内可取到 api 并弹出消息', async () => {
    let api: ReturnType<typeof useMessage> | null = null
    const Child = defineComponent({
      setup() {
        api = useMessage()
        return () => null
      }
    })
    const wrapper = mount(MessageProvider, {
      slots: { default: () => h(Child) },
      attachTo: document.body
    })
    await wrapper.vm.$nextTick()

    expect(api).not.toBeNull()
    api!.info({ content: '来自 Provider 的消息', duration: null })
    await wrapper.vm.$nextTick()

    expect(document.body.textContent).toContain('来自 Provider 的消息')
    wrapper.unmount()
  })
})

describe('S4 - createDiscreteApi 在 app.runWithContext 上下文内可用（路由守卫场景）', () => {
  it('currentApp 存在时仍能取到 <XxxProvider> 组件级 provide 的 api', async () => {
    // 回归守护：vue-router 4.6 以 app.runWithContext() 执行导航守卫，此时 Vue 的 inject()
    // 会优先读取 app 级 provides 而绕过组件链，导致离散实例内的提取器取不到 Provider 提供的 api
    const host = createApp({ render: () => null })
    host.mount(document.createElement('div'))

    let api!: DiscreteApiInstance<'loadingBar'>
    host.runWithContext(() => {
      api = createDiscreteApi(['loadingBar'])
    })

    api.loadingBar.start()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.querySelector('.va-loading-bar-wrap')).not.toBeNull()

    api.dispose()
    host.unmount()
  })
})

describe('S4 - createDiscreteApi 支持 loadingBar', () => {
  it('setup 外调用 loadingBar.start 可渲染，dispose 后应从 DOM 移除', async () => {
    const { loadingBar, dispose } = createDiscreteApi(['loadingBar'])
    loadingBar.start()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.querySelector('.va-loading-bar-wrap')).not.toBeNull()

    dispose()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.querySelector('.va-loading-bar-wrap')).toBeNull()
  })
})

describe('S4 - createDiscreteApi 支持 dialog', () => {
  it('setup 外调用 dialog.open 可弹出对话框，dispose 后应从 DOM 移除', async () => {
    const { dialog, dispose } = createDiscreteApi(['dialog'])
    dialog.open({ title: '离散弹窗', content: '脱离组件树调用' })
    await new Promise((resolve) => setTimeout(resolve, 50))

    const dialogEl = document.querySelector('[role="dialog"]')
    expect(dialogEl).not.toBeNull()
    expect(dialogEl?.textContent).toContain('脱离组件树调用')

    dispose()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.querySelector('.va-dialog-container')).toBeNull()
  })
})
