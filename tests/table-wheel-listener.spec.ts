import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import Table from 'components/table/Table.vue'
import { getEventTargetPrototype, wheelListenerCount } from './helpers'

/*
 * 表头横向滚轮监听的挂载时机
 *
 * 表头只在「设置了纵向滚动或粘性表头」的分支被拆出来，用 wheel 代理 body 的横向滚动；
 * 未开启水平滚动时该代理没有任何用途，监听应整体不挂，避免滚轮事件无谓地等待主线程。
 */

// 断言失败时也要归还被打桩的原型属性，否则泄漏到同文件的后续用例
afterEach(() => {
  vi.restoreAllMocks()
})

const columns = [
  { title: '姓名', dataIndex: 'name' },
  { title: '年龄', dataIndex: 'age' }
]
const dataSource = [
  { key: '1', name: 'Bob', age: 32 },
  { key: '2', name: 'Alice', age: 28 }
]

describe('Table 表头滚轮监听', () => {
  it('未开启水平滚动时不挂 wheel 监听', async () => {
    const addSpy = vi.spyOn(getEventTargetPrototype() as EventTarget, 'addEventListener')
    const wrapper = mount(Table, { props: { columns, dataSource, sticky: true } })
    await nextTick()

    expect(wheelListenerCount(addSpy, wrapper.find('.va-table-head table').element)).toBe(0)

    addSpy.mockRestore()
    wrapper.unmount()
  })

  it('开启水平滚动时挂上 wheel 监听', async () => {
    const addSpy = vi.spyOn(getEventTargetPrototype() as EventTarget, 'addEventListener')
    // 伪造几何尺寸：内容宽 800 > 可视宽 300，使 xScrollable 为真
    const scrollWidthSpy = vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(800)
    const clientWidthSpy = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300)
    const wrapper = mount(Table, { props: { columns, dataSource, scroll: { x: 800, y: 300 } } })
    await nextTick()

    expect(wheelListenerCount(addSpy, wrapper.find('.va-table-head table').element)).toBe(1)

    scrollWidthSpy.mockRestore()
    clientWidthSpy.mockRestore()
    addSpy.mockRestore()
    wrapper.unmount()
  })
})
