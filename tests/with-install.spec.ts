import { describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, resolveComponent } from 'vue'
import Button from 'components/button'

/*
 * 全局注册名契约：withInstall 只注册 `VaXxx`，不再注册旧名（D3/D8）。
 *
 * `app.use(Button)` 后，模板/渲染函数里通过 `resolveComponent('VaButton')` 可命中 Button 组件；
 * `resolveComponent('Button')` 不命中（返回原始名字符串并由 Vue 告警），不再保留兼容别名。
 */
describe('withInstall - 全局注册名使用 Va 前缀', () => {
  it('app.use(Button) 只注册 VaButton，不注册 Button', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let resolvedVa: unknown
    let resolvedLegacy: unknown
    const Probe = defineComponent({
      setup() {
        resolvedVa = resolveComponent('VaButton')
        resolvedLegacy = resolveComponent('Button')
        return () => h('div')
      }
    })
    const app = createApp(Probe)
    app.use(Button)

    expect(app.component('VaButton')).toBe(Button)
    expect(app.component('Button')).toBeUndefined()

    const container = document.createElement('div')
    app.mount(container)
    expect(resolvedVa).toBe(Button)
    expect(resolvedLegacy).not.toBe(Button)
    expect(resolvedLegacy).toBe('Button')
    expect(warn).toHaveBeenCalled()
    expect(String(warn.mock.calls[0]?.[0])).toContain('Failed to resolve component: Button')

    app.unmount()
    warn.mockRestore()
  })
})
