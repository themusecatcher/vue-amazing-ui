<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import Button, { type ButtonProps } from 'components/button'
import { debounce, log, useControlledModel } from 'components/utils'
export interface Item {
  key?: string | number // 对应 activeKey，如果没有传入 key 属性，则默认使用数据索引 (0,1,2...) 绑定
  disabled?: boolean // 是否禁用展开收起
  header?: string // 面板标题
  headerStyle?: CSSProperties // 设置面板标题的样式
  content?: string // 面板内容
  contentStyle?: CSSProperties // 设置面板内容的样式
  collapseStyle?: CSSProperties // 设置面板容器的样式
  arrow?: VNode | (() => VNode) // 自定义箭头切换图标
  showArrow?: boolean // 是否展示箭头
  arrowPlacement?: 'left' | 'right' // 箭头位置
  arrowStyle?: CSSProperties // 设置面板箭头的样式
  extra?: string // 面板标题右侧的额外内容
  lang?: string // 面板右上角固定内容，例如 language 标识
  copyable?: boolean // 是否可复制面板内容
  copyProps?: ButtonProps // 复制按钮属性配置，参考 Button Props
  copyText?: string // 复制按钮文本
  copiedText?: string // 已复制按钮文本
  [propName: string]: any // 允许携带任意自定义字段，会随原始对象透传
}

/** 激活 key 的完整取值：数组为多项展开，单值为手风琴，null 为全部收起 */
export type CollapseActiveKey = (string | number)[] | string | number | null
export interface Props {
  items?: Item[] // 折叠面板数据，可使用 slot 替换指定 key 的 header、content、arrow、extra、lang
  activeKey?: CollapseActiveKey // (v-model) 当前激活面板的 key，传入单个值时即为手风琴模式
  defaultActiveKey?: CollapseActiveKey // 非受控时的初始激活 key（未绑 v-model:active-key 时生效）
  bordered?: boolean // 带边框风格的折叠面板
  disabled?: boolean // 是否禁用展开收起，较低优先级
  ghost?: boolean // 使折叠面板透明且无边框
  headerStyle?: CSSProperties // 设置面板标题的样式，较低优先级
  contentStyle?: CSSProperties // 设置面板内容的样式，较低优先级
  collapseStyle?: CSSProperties // 设置面板容器的样式，较低优先级
  arrow?: VNode | (() => VNode) // 自定义箭头切换图标，较低优先级，支持 VNode / 渲染函数；插槽形态请用 #arrow
  showArrow?: boolean // 是否展示箭头，较低优先级
  arrowPlacement?: 'left' | 'right' // 箭头位置，较低优先级
  arrowStyle?: CSSProperties // 设置面板箭头的样式，较低优先级
  extra?: string // 面板标题右侧的额外内容，较低优先级
  lang?: string // 面板右上角固定内容，例如 language 标识，较低优先级
  copyable?: boolean // 是否可复制面板内容，较低优先级
  copyProps?: ButtonProps // 复制按钮属性配置，参考 Button Props，较低优先级
  copyText?: string // 复制按钮文本，较低优先级
  copiedText?: string // 已复制按钮文本，较低优先级
}
export interface CollapseSlots {
  arrow?: (props: { item: Item; key: string | number; active: boolean }) => VNode[]
  header?: (props: { item: Item; header: string | undefined; key: string | number; active: boolean }) => VNode[]
  // extra / lang 经 getComputedValue 取值，会回退到 Props 同名配置，值类型随 key 变化无法收窄
  extra?: (props: { item: Item; extra: any; key: string | number; active: boolean }) => VNode[]
  lang?: (props: { item: Item; lang: any; key: string | number; active: boolean }) => VNode[]
  content?: (props: { item: Item; content: string | undefined; key: string | number; active: boolean }) => VNode[]
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  bordered: true,
  disabled: false,
  ghost: false,
  headerStyle: () => ({}),
  contentStyle: () => ({}),
  collapseStyle: () => ({}),
  arrow: undefined,
  showArrow: true,
  arrowPlacement: 'left',
  arrowStyle: () => ({}),
  extra: undefined,
  lang: undefined,
  copyable: false,
  copyProps: () => ({}),
  copyText: 'Copy',
  copiedText: 'Copied'
})
defineSlots<CollapseSlots>()
const contentRef = ref<HTMLElement[]>([]) // 面板内容的模板引用数组
const copyBtnTxt = ref<string>() // 复制按钮文本
const copyBtnClickedKeys = ref<(string | number)[]>([]) // 被点击的复制按钮的 key
const emits = defineEmits(['update:activeKey', 'change'])
// (v-model) 当前激活 key：传值即受控，未传时取 defaultActiveKey 自持（缺省为全部收起）
const activeKeyModel = useControlledModel<CollapseActiveKey>('activeKey', props.defaultActiveKey ?? null)
watchEffect(() => {
  copyBtnTxt.value = props.copyText
})
function getComputedValue(item: Item, key: keyof Props) {
  let computedValue = props[key as keyof Props]
  if (item?.[key as keyof Item] !== undefined) {
    computedValue = item[key as keyof Item]
  }
  return computedValue
}
function getComputedKey(key: number | string | undefined, index: number) {
  if (key !== undefined) {
    return key
  }
  return index
}
function setProperties(el: Element) {
  ;(el as HTMLElement).style.height =
    (el.lastElementChild as HTMLElement).offsetHeight + (props.bordered && !props.ghost ? 1 : 0) + 'px'
  ;(el as HTMLElement).style.opacity = '1'
}
function removeProperties(el: Element) {
  ;(el as HTMLElement).style.removeProperty('height')
  ;(el as HTMLElement).style.removeProperty('opacity')
}
function emitValue(value: CollapseActiveKey) {
  // 写模型即完成两种路径：受控时只上报，非受控时本地生效
  activeKeyModel.value = value
  emits('change', value)
}
function onClick(key: string | number) {
  if (activeCheck(key)) {
    if (Array.isArray(activeKeyModel.value)) {
      const res = (activeKeyModel.value as any[]).filter((actKey: string | number) => actKey !== key)
      emitValue(res)
    } else {
      emitValue(null)
    }
  } else {
    if (Array.isArray(activeKeyModel.value)) {
      emitValue([...activeKeyModel.value, key])
    } else {
      emitValue(key)
    }
  }
}
function activeCheck(key: string | number): boolean {
  if (Array.isArray(activeKeyModel.value)) {
    return (activeKeyModel.value as any[]).includes(key)
  } else {
    return activeKeyModel.value === key
  }
}
function getCopyBtnTxt(item: Item, index: number) {
  const copyText = getComputedValue(item, 'copyText')
  const copiedText = getComputedValue(item, 'copiedText')
  if (copyBtnClickedKeys.value.includes(getComputedKey(item.key, index))) {
    return copiedText
  } else {
    return copyText
  }
}
const debounceRestCopyBtn = debounce((key: string | number) => {
  copyBtnClickedKeys.value = copyBtnClickedKeys.value.filter((clickedKey: string | number) => clickedKey !== key)
}, 3000)
function onCopy(index: number, key: string | number) {
  navigator.clipboard.writeText(contentRef.value[index].innerText || '').then(
    () => {
      if (!copyBtnClickedKeys.value.includes(key)) {
        copyBtnClickedKeys.value.push(key)
      }
      // clipboard successfully set
      debounceRestCopyBtn(key)
    },
    (err) => {
      // clipboard write failed
      log('error', 'Collapse', '复制失败，剪贴板内容未变更', err)
    }
  )
}
</script>
<template>
  <div
    class="va-collapse-wrap"
    :class="{
      'va-collapse-borderless': !bordered,
      'va-collapse-ghost': ghost
    }"
  >
    <div
      class="va-collapse-item"
      :class="{
        'va-collapse-arrow-left': getComputedValue(item, 'arrowPlacement') === 'left',
        'va-collapse-arrow-right': getComputedValue(item, 'arrowPlacement') === 'right',
        'va-collapse-item-disabled': getComputedValue(item, 'disabled')
      }"
      :style="getComputedValue(item, 'collapseStyle') as CSSProperties"
      v-for="(item, index) in items"
      :key="index"
    >
      <div
        tabindex="0"
        class="va-collapse-header-wrap"
        :class="{ 'va-collapse-header-no-arrow': getComputedValue(item, 'showArrow') }"
        :style="getComputedValue(item, 'headerStyle') as CSSProperties"
        @click="getComputedValue(item, 'disabled') ? () => false : onClick(getComputedKey(item.key, index))"
        @keydown.enter="onClick(getComputedKey(item.key, index))"
      >
        <div
          v-if="getComputedValue(item, 'showArrow')"
          class="va-collapse-arrow"
          :style="getComputedValue(item, 'arrowStyle') as CSSProperties"
        >
          <slot
            name="arrow"
            :item="item"
            :key="getComputedKey(item.key, index)"
            :active="activeCheck(getComputedKey(item.key, index))"
          >
            <component
              v-if="getComputedValue(item, 'arrow')"
              :is="getComputedValue(item, 'arrow')"
              class="va-collapse-arrow-svg"
              :class="{ 'va-collapse-arrow-rotate': activeCheck(getComputedKey(item.key, index)) }"
            />
            <svg
              v-else
              class="va-collapse-arrow-svg"
              :class="{ 'va-collapse-arrow-rotate': activeCheck(getComputedKey(item.key, index)) }"
              focusable="false"
              data-icon="right"
              width="1em"
              height="1em"
              fill="currentColor"
              aria-hidden="true"
              viewBox="64 64 896 896"
            >
              <path
                d="M765.7 486.8L314.9 134.7A7.97 7.97 0 00302 141v77.3c0 4.9 2.3 9.6 6.1 12.6l360 281.1-360 281.1c-3.9 3-6.1 7.7-6.1 12.6V883c0 6.7 7.7 10.4 12.9 6.3l450.8-352.1a31.96 31.96 0 000-50.4z"
              ></path>
            </svg>
          </slot>
        </div>
        <div class="va-collapse-header">
          <slot
            name="header"
            :item="item"
            :header="item.header"
            :key="getComputedKey(item.key, index)"
            :active="activeCheck(getComputedKey(item.key, index))"
          >
            {{ item.header }}
          </slot>
        </div>
        <div class="va-collapse-extra">
          <slot
            name="extra"
            :item="item"
            :extra="getComputedValue(item, 'extra')"
            :key="getComputedKey(item.key, index)"
            :active="activeCheck(getComputedKey(item.key, index))"
          >
            {{ getComputedValue(item, 'extra') }}
          </slot>
        </div>
      </div>
      <Transition
        name="va-collapse"
        @enter="setProperties"
        @after-enter="removeProperties"
        @leave="setProperties"
        @after-leave="removeProperties"
      >
        <div
          v-show="activeCheck(getComputedKey(item.key, index))"
          class="va-collapse-content-wrap"
          :class="{ 'va-collapse-copyable': getComputedValue(item, 'copyable') }"
        >
          <div class="va-collapse-lang">
            <slot
              name="lang"
              :item="item"
              :lang="getComputedValue(item, 'lang')"
              :key="getComputedKey(item.key, index)"
              :active="activeCheck(getComputedKey(item.key, index))"
            >
              {{ getComputedValue(item, 'lang') }}
            </slot>
          </div>
          <Button
            class="va-collapse-copy"
            size="small"
            type="primary"
            @click="onCopy(index, getComputedKey(item.key, index))"
            v-bind="getComputedValue(item, 'copyProps') as object"
          >
            {{ getCopyBtnTxt(item, index) }}
          </Button>
          <div
            ref="contentRef"
            class="va-collapse-content"
            :style="getComputedValue(item, 'contentStyle') as CSSProperties"
          >
            <slot
              name="content"
              :item="item"
              :content="item.content"
              :key="getComputedKey(item.key, index)"
              :active="activeCheck(getComputedKey(item.key, index))"
            >
              {{ item.content }}
            </slot>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>
<style lang="less">
.va-collapse-enter-active,
.va-collapse-leave-active {
  overflow: hidden;
  transition:
    height 0.2s cubic-bezier(0.645, 0.045, 0.355, 1),
    opacity 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.va-collapse-enter-from,
.va-collapse-leave-to {
  height: 0 !important;
  opacity: 0 !important;
}
.va-collapse-wrap {
  font-size: 14px;
  color: var(--va-text-color-1);
  line-height: 1.5714285714285714;
  background-color: var(--va-fill-color-1);
  border: 1px solid var(--va-border-color);
  border-bottom: 0;
  border-radius: 8px;
  .va-collapse-item {
    border-bottom: 1px solid var(--va-border-color);
    &:first-child {
      border-radius: 8px 8px 0 0;
      .va-collapse-header-wrap {
        border-radius: 8px 8px 0 0;
      }
    }
    &:last-child {
      border-radius: 0 0 8px 8px;
      .va-collapse-header-wrap,
      .va-collapse-content-wrap {
        border-radius: 0 0 8px 8px;
      }
    }
    .va-collapse-header-wrap {
      position: relative;
      display: flex;
      flex-wrap: nowrap;
      align-items: flex-start;
      padding: 12px 16px;
      color: var(--va-text-color-1);
      line-height: 1.5714285714285714;
      cursor: pointer;
      transition: all 0.3s;
      &:focus {
        outline: none;
      }
      .va-collapse-arrow {
        font-size: 12px;
        height: 22px;
        display: flex;
        align-items: center;
        .va-collapse-arrow-svg {
          transition: transform 0.3s;
        }
        .va-collapse-arrow-rotate {
          transform: rotate(90deg);
        }
        svg {
          fill: currentColor;
          transition: transform 0.3s;
        }
      }
      .va-collapse-header {
        /* 元素会根据自身的宽度与高度来确定尺寸，但是会伸长并吸收 flex 容器中额外的自由空间，也会缩短自身来适应 flex 容器 */
        flex: auto; // 相当于 flex: 1 1 auto
        margin-right: auto;
        display: inline-block;
      }
      .va-collapse-extra {
        display: flex;
        align-items: center;
        svg {
          fill: currentColor;
        }
      }
    }
    .va-collapse-header-no-arrow {
      padding-left: 12px;
    }
    .va-collapse-content-wrap {
      position: relative;
      color: var(--va-text-color-1);
      background-color: var(--va-bg-container-color);
      border-top: 1px solid var(--va-border-color);
      .va-collapse-lang {
        position: absolute;
        right: 10px;
        top: 6px;
        font-size: 14px;
        color: var(--va-text-color-3);
        opacity: 1;
        transition: opacity 0.3s;
      }
      .va-collapse-copy {
        position: absolute;
        right: 8px;
        top: 8px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s;
      }
      .va-collapse-content {
        padding: 16px;
        white-space: pre-wrap;
      }
    }
    .va-collapse-copyable {
      &:hover {
        .va-collapse-lang {
          opacity: 0;
          pointer-events: none;
        }
        .va-collapse-copy {
          opacity: 1;
          pointer-events: auto;
        }
      }
    }
  }
  .va-collapse-arrow-left {
    .va-collapse-header-wrap .va-collapse-arrow {
      padding-right: 12px;
    }
  }
  .va-collapse-arrow-right {
    .va-collapse-header-wrap .va-collapse-arrow {
      order: 1; // order 属性定义项目的排列顺序。数值越小，排列越靠前，默认为 0
      padding-left: 12px;
    }
  }
  .va-collapse-item-disabled {
    .va-collapse-header-wrap {
      color: var(--va-text-color-disabled);
      cursor: not-allowed;
    }
  }
}
.va-collapse-borderless {
  background-color: var(--va-fill-color-1);
  border: 0;
  .va-collapse-item {
    &:last-child {
      border-bottom: 0;
      .va-collapse-header-wrap {
        border-radius: 0;
      }
    }
    .va-collapse-content-wrap {
      background-color: transparent;
      border-top: 0;
    }
  }
}
.va-collapse-ghost {
  background-color: transparent;
  border: 0;
  .va-collapse-item {
    border-bottom: 0;
    .va-collapse-content-wrap {
      background-color: transparent;
      border: 0;
    }
  }
}
</style>
