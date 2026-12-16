import { describe, it, expect, afterEach, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import TimePicker from 'components/time-picker/TimePicker.vue'
import type { TimePickerRangeDisabledTime } from 'components/time-picker'
import { flushTransition } from './helpers'

/*
 * 独立时间选择器的交互守护
 *
 * 面板为**确认制**：点时间列只改草稿，点「确定」才提交并收起；「此刻」是取整后直接落值的快捷入口；
 * 面板收起即丢弃草稿。此外列显隐与 12 小时制由 `format` 推导，头部在独立形态下隐藏。
 */
const BASE = new Date(2026, 9, 15, 8, 30, 45).getTime()
// 当日 08:30:45 的展示文本（与默认 `format` 一致）
const BASE_TEXT = '08:30:45'

let wrapper: ReturnType<typeof mount> | null = null

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.querySelectorAll('.va-popup-container').forEach((el) => el.remove())
})

async function flush(): Promise<void> {
  await flushTransition()
}

/** 各时间列的候选文本（按列顺序） */
function columnTexts(index: number): string[] {
  const columns = document.querySelectorAll('.va-picker-time-column')
  return Array.from(columns[index]?.querySelectorAll('.va-picker-time-cell-inner') ?? []).map(
    (el) => el.textContent?.trim() ?? ''
  )
}

/** 面板中的候选格（按列顺序铺平） */
function cells(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.va-picker-time-cell'))
}

describe('时间面板结构', () => {
  it('默认渲染时 / 分 / 秒三列，且不渲染头部文本行', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE }
    })
    await flush()

    expect(document.querySelectorAll('.va-picker-time-column').length).toBe(3)
    // 面板由内核面板容器承载：底色 / 圆角 / 阴影 / 页脚分隔线都由它提供（面板透明即此处丢失）
    expect(document.querySelector('.va-picker-panel.va-timepicker-panel')).not.toBeNull()
    // 头部文本行只在日期时间形态下出现，独立形态由 hideHeader 隐藏
    expect(document.querySelector('.va-picker-time-panel-header')).toBeNull()
    expect(columnTexts(0)[0]).toBe('00')
    expect(columnTexts(1)[0]).toBe('00')
    expect(columnTexts(2)[0]).toBe('00')
  })

  it('列显隐随 format 推导：HH:mm 只保留时与分两列', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE, format: 'HH:mm' }
    })
    await flush()

    expect(document.querySelectorAll('.va-picker-time-column').length).toBe(2)
  })

  it('use12Hours 追加 AM / PM 列，小时列取 0-11 且 0 展示为 12', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: new Date(2026, 9, 15, 0, 5, 0).getTime(), use12Hours: true }
    })
    await flush()

    const columns = document.querySelectorAll('.va-picker-time-column')
    expect(columns.length).toBe(4)
    expect(columnTexts(3)).toEqual(['AM', 'PM'])
    expect(columnTexts(0).length).toBe(12)
    expect(columnTexts(0)[0]).toBe('12')
  })

  it('use12Hours 且无值时上下午列默认选中上午', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, use12Hours: true }
    })
    await flush()

    // 小时列列的是上午半天的刻度，上下午列随之落在上午（两列不能自相矛盾）
    expect(columnTexts(0)[0]).toBe('12')
    const selected = document.querySelector('.va-picker-time-column:nth-child(4) .va-picker-time-cell-selected')
    expect(selected?.textContent?.trim()).toBe('AM')
    // 空值只承诺上下午，时 / 分 / 秒三列仍不预选
    expect(document.querySelectorAll('.va-picker-time-cell-selected').length).toBe(1)
  })
})

describe('确认制提交', () => {
  it('点击时间列只落草稿：不派发 change、面板保持展开', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE }
    })
    await flush()

    // 小时列第 10 项（09:00 之后按 1 小时步长）
    cells()[10].click()
    await flush()

    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:value')).toBeUndefined()
    // 草稿已写入：展示文本随草稿更新
    expect((document.querySelector('.va-picker-trigger-input-inner') as HTMLInputElement).value).toBe('10:30:45')
  })

  it('点「确定」提交双轨值、派发 change 与 ok 并请求收起', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE }
    })
    await flush()

    cells()[10].click()
    await flush()
    ;(document.querySelector('.va-timepicker-panel-ok .va-btn-wrap') as HTMLElement).click()
    await flush()

    const changed = wrapper.emitted('change')
    expect(changed?.length).toBe(1)
    expect(changed?.[0][0]).toBe(new Date(2026, 9, 15, 10, 30, 45).getTime())
    expect(changed?.[0][1]).toBe('10:30:45')
    expect(wrapper.emitted('ok')?.length).toBe(1)
    expect(wrapper.emitted('update:formattedValue')?.pop()).toEqual(['10:30:45'])
    expect(wrapper.emitted('update:open')?.pop()).toEqual([false])
  })

  it('「此刻」取整后提交并收起，但不派发 ok', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      // 取值 08:33:47：分与秒都不是步长的整数倍，取整后应落到 08:30:45
      props: { open: true, value: new Date(2026, 9, 15, 8, 33, 47).getTime(), minuteStep: 15, secondStep: 15 }
    })
    await flush()
    ;(document.querySelector('.va-timepicker-panel-now-btn') as HTMLElement).click()
    await flush()

    const changed = wrapper.emitted('change')
    expect(changed?.length).toBe(1)
    // 「此刻」取当前时刻，故断言取整结果（分 / 秒都落在步长的整数倍上），不依赖运行时刻
    const submitted = new Date(changed?.[0][0] as number)
    expect(submitted.getMinutes() % 15).toBe(0)
    expect(submitted.getSeconds() % 15).toBe(0)
    expect(wrapper.emitted('ok')).toBeUndefined()
    expect(wrapper.emitted('update:open')?.pop()).toEqual([false])
  })

  it('无草稿且无值时「确定」不提交；showNow 关闭时不渲染「此刻」', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, showNow: false }
    })
    await flush()

    expect(document.querySelector('.va-timepicker-panel-now')).toBeNull()
    ;(document.querySelector('.va-timepicker-panel-ok .va-btn-wrap') as HTMLElement).click()
    await flush()

    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('ok')).toBeUndefined()
  })
})

describe('草稿与清空', () => {
  it('收起即丢弃草稿：重开后面板回到已提交值', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { value: BASE }
    })
    await flush()

    // 展开面板并写入草稿
    ;(document.querySelector('.va-picker-trigger') as HTMLElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )
    await flush()
    cells()[11].click()
    await flush()
    expect((document.querySelector('.va-picker-trigger-input-inner') as HTMLInputElement).value).toBe('11:30:45')

    // Esc 收起后再展开：草稿未提交，展示回到已提交值
    document
      .querySelector('.va-picker-trigger')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush()
    ;(document.querySelector('.va-picker-trigger') as HTMLElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )
    await flush()

    expect((document.querySelector('.va-picker-trigger-input-inner') as HTMLInputElement).value).toBe(BASE_TEXT)
  })

  it('清除按钮落空值并收起', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE }
    })
    await flush()
    ;(document.querySelector('.va-picker-trigger-clear') as HTMLElement).click()
    await flush()

    const changed = wrapper.emitted('change')
    expect(changed?.length).toBe(1)
    expect(changed?.[0][0]).toBeNull()
    expect(changed?.[0][1]).toBeNull()
  })

  it('手输文本按 valueFormat 解析，回车提交并收起', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true }
    })
    await flush()

    const input = document.querySelector('.va-picker-trigger-input-inner') as HTMLInputElement
    input.value = '07:08:09'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await flush()

    const changed = wrapper.emitted('change')
    expect(changed?.length).toBe(1)
    expect(new Date(changed?.[0][0] as number).getHours()).toBe(7)
    expect(new Date(changed?.[0][0] as number).getMinutes()).toBe(8)
    expect(new Date(changed?.[0][0] as number).getSeconds()).toBe(9)
    expect(wrapper.emitted('update:open')?.pop()).toEqual([false])
  })
})

describe('触发器文本与估宽', () => {
  it('12 小时制的默认文本按 `hh:mm:ss a` 生成（小时补零）', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { use12Hours: true, value: new Date(2026, 9, 15, 9, 5, 3).getTime() }
    })
    await flush()

    // 面板的小时列标签与头部时间文本都是两位口径，展示文本须与之一致
    expect((document.querySelector('.va-picker-trigger-input-inner') as HTMLInputElement).value).toBe('09:05:03 AM')
  })

  it('输入框按时间形态下限估宽：8 字符格式取 10', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } }
    })
    await flush()

    // 下限沿用日期形态的 10 会让触发器凭空宽出约 14px（时间格式短于日期格式）
    expect((document.querySelector('.va-picker-trigger-input-inner') as HTMLInputElement).getAttribute('size')).toBe(
      '10'
    )
  })
})

describe('范围形态', () => {
  const START = new Date(2026, 9, 15, 8, 0, 0).getTime()
  const END = new Date(2026, 9, 15, 18, 0, 0).getTime()
  /** 触发器的两段输入框 */
  function sideInputs(): HTMLInputElement[] {
    return Array.from(
      document.querySelectorAll<HTMLInputElement>('.va-picker-trigger-range-item .va-picker-trigger-input-inner')
    )
  }
  /** 聚焦某一段：范围形态下即把激活段切过去（面板展示值与「确定」随之作用于该段） */
  async function focusSide(index: 0 | 1): Promise<void> {
    sideInputs()[index].dispatchEvent(new FocusEvent('focus'))
    await flush()
  }
  /** 点面板底部的「确定」（无值可提交时按钮处于禁用态） */
  async function confirm(): Promise<void> {
    ;(document.querySelector('.va-timepicker-panel-ok .va-btn-wrap') as HTMLElement).click()
    await flush()
  }

  it('双段输入按展示格式生成文本', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END] }
    })
    await flush()

    const inputs = sideInputs()
    expect(inputs.length).toBe(2)
    expect(inputs[0].value).toBe('08:00:00')
    expect(inputs[1].value).toBe('18:00:00')
  })

  it('面板只有「确定」，且仍由单一时间列组承载', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true }
    })
    await flush()

    // 范围形态的提交落在单段上，无「此刻」可落值
    expect(document.querySelector('.va-timepicker-panel-now')).toBeNull()
    expect(document.querySelector('.va-timepicker-panel-ok')).not.toBeNull()
    expect(document.querySelectorAll('.va-picker-time-column').length).toBe(3)
  })

  it('「确定」提交激活段并切到另一端：两段都选过后才收起', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true }
    })
    await flush()

    // 小时列第 10 项 → 起点段草稿 10:00:00
    cells()[10].click()
    await flush()
    expect(sideInputs()[0].value).toBe('10:00:00')
    expect(wrapper.emitted('change')).toBeUndefined()

    await confirm()
    const changed = wrapper.emitted('change')
    expect(changed?.length).toBe(1)
    expect(changed?.[0][0]).toEqual([new Date(2026, 9, 15, 10, 0, 0).getTime(), END])
    expect(wrapper.emitted('calendarChange')?.[0][2]).toEqual({ range: 'start' })
    expect(wrapper.emitted('ok')?.length).toBe(1)
    // 终点段本次展开中尚未激活 → 继续编辑另一端，不收起
    expect(wrapper.emitted('update:open')).toBeUndefined()
    const items = document.querySelectorAll('.va-picker-trigger-range-item')
    expect(items[1].classList.contains('va-picker-trigger-range-item-active')).toBe(true)

    await confirm()
    expect(wrapper.emitted('update:open')?.pop()).toEqual([false])
  })

  it('起点晚于终点时丢弃另一端，且不对外提交半截区间', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true }
    })
    await flush()

    // 起点段选 20:00（晚于终点的 18:00）
    cells()[20].click()
    await flush()
    await confirm()

    expect(sideInputs()[0].value).toBe('20:00:00')
    expect(sideInputs()[1].value).toBe('')
    // 半截区间不落值：终点段未选，且未声明 allowEmpty
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:open')).toBeUndefined()
  })

  it('allowEmpty 声明后单段区间可对外提交', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true, allowEmpty: [false, true] }
    })
    await flush()

    cells()[20].click()
    await flush()
    await confirm()

    expect(wrapper.emitted('change')?.[0][0]).toEqual([new Date(2026, 9, 15, 20, 0, 0).getTime(), null])
  })

  it('聚焦另一段即切换激活段，禁用时间随之按段透传', async () => {
    // 显式声明签名，mock.calls 才能按段标识取参（否则参数元组为空）
    const disabledTime = vi.fn<TimePickerRangeDisabledTime>(() => ({}))
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true, disabledTime }
    })
    await flush()

    expect(disabledTime.mock.calls[0][1]).toBe('start')
    await focusSide(1)
    expect(disabledTime.mock.calls.at(-1)?.[1]).toBe('end')
  })

  it('清除按钮落空区间', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true }
    })
    await flush()
    ;(document.querySelector('.va-picker-trigger-clear') as HTMLElement).click()
    await flush()

    const changed = wrapper.emitted('change')
    expect(changed?.length).toBe(1)
    expect(changed?.[0][0]).toBeNull()
  })

  it('面板指示箭头：默认方位展示，showArrow 关闭即隐藏', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true }
    })
    await flush()
    expect(document.querySelector('.va-timepicker-range-arrow')).not.toBeNull()

    wrapper.unmount()
    document.querySelectorAll('.va-popup-container').forEach((el) => el.remove())
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', value: [START, END], open: true, showArrow: false }
    })
    await flush()
    expect(document.querySelector('.va-timepicker-range-arrow')).toBeNull()
  })

  it('字符串轨道为元组时以它为准', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { type: 'timerange', formattedValue: ['07:00:00', '09:30:00'] }
    })
    await flush()

    expect(sideInputs()[0].value).toBe('07:00:00')
    expect(sideInputs()[1].value).toBe('09:30:00')
  })
})

describe('进阶能力', () => {
  it('后缀图标插槽优先于同名 prop', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { value: BASE, suffixIcon: () => h('i', { class: 'prop-suffix' }) },
      slots: { suffixIcon: () => h('i', { class: 'slot-suffix' }) }
    })
    await flush()

    expect(document.querySelector('.slot-suffix')).not.toBeNull()
    expect(document.querySelector('.prop-suffix')).toBeNull()
  })

  it('renderExtraFooter 渲染在操作行之上，并与面板主体分隔', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE },
      slots: { renderExtraFooter: () => h('span', { class: 'extra-footer' }, '附加内容') }
    })
    await flush()

    const extra = document.querySelector('.va-picker-panel-footer-extra')
    expect(extra?.querySelector('.extra-footer')).not.toBeNull()
    // 额外页脚落在操作行之前：页脚容器内，紧邻「确定」所在的操作行
    expect(extra?.nextElementSibling?.querySelector('.va-timepicker-panel-ok')).not.toBeNull()
  })
})

/*
 * 键盘操作的目标列标记
 *
 * 方向键移动时给目标列加底色，标明按键作用于哪一列。该标记属于**一次展开会话**：列下标是面板内
 * 的状态，而面板收起后 DOM 仍被复用，不随收起复位就会在下次展开时留下一列残留底色
 */
describe('键盘操作的目标列标记', () => {
  /** 派发一次按键：面板键盘入口挂在触发器包裹层上（真实场景里事件自输入框冒泡上来） */
  async function press(key: string): Promise<void> {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    document.querySelector<HTMLElement>('.va-timepicker-wrap')?.dispatchEvent(event)
    await flush()
  }
  /** 带目标列标记的列下标 */
  function activeColumns(): number[] {
    return Array.from(document.querySelectorAll('.va-picker-time-column')).reduce<number[]>(
      (result, column, index) =>
        column.classList.contains('va-picker-time-column-active') ? [...result, index] : result,
      []
    )
  }

  it('方向键把标记落在当前列，面板收起后清掉，重开不再残留', async () => {
    wrapper = mount(TimePicker, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      props: { open: true, value: BASE }
    })
    await flush()
    expect(activeColumns()).toEqual([])

    // Tab 把键盘交给面板；首键只把键盘落到第一列，左右键切列
    await press('Tab')
    await press('ArrowDown')
    expect(activeColumns()).toEqual([0])
    await press('ArrowRight')
    expect(activeColumns()).toEqual([1])

    // 收起后再展开：标记不跟着上一次的会话留下
    await wrapper.setProps({ open: false })
    await flush()
    expect(activeColumns()).toEqual([])

    await wrapper.setProps({ open: true })
    await flush()
    expect(activeColumns()).toEqual([])
  })
})
