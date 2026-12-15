---
description: 4.0.0 命名空间迁移指南：组件标签、样式类名与全局样式基线的升级步骤
---

# 命名空间迁移指南

> 适用版本：`3.x` → `4.0.0`。`4.0.0` 为单一 major 版本，集中包含三部分彼此独立的破坏性变更；本页按「组件全局名与模板标签 → 样式类名与 scoped 移除 → 全局样式基线与动画名」说明，并给出「从 3.x 直达 4.0.0」的一趟合并路径。

## 变更总览

| 部分 | 变更 | 典型表现 |
| --- | --- | --- |
| [第一部分：组件全局名与模板标签](#第一部分组件全局名与模板标签) | 全局注册名统一加 `Va` 前缀，resolver 默认只识别 `Va` 前缀 | 仍按旧全局名书写的模板会触发 `Failed to resolve component` 并空渲染 |
| [第二部分：样式类名与 scoped 移除](#第二部分样式类名与-scoped-移除) | 样式类名加 `va-` 前缀、移除 SFC `scoped` | 依赖旧类名或 `:deep()` 的自定义样式命中不到（静默失效） |
| [第三部分：全局样式基线与动画名](#第三部分全局样式基线与动画名) | 解除全局 `margin` / `padding` 重置，收敛 `box-sizing` 与链接基座，动画名加 `va-` 前缀 | 整站间距、盒模型、链接色与动画引用变化 |

## 第一部分：组件全局名与模板标签

### 改名规则

- 全局注册名 = `Va` + 组件 `PascalCase` 名：`Button` → `VaButton`、`CheckboxGroup` → `VaCheckboxGroup`、`LayoutSider` → `VaLayoutSider`。
- 模板可写 PascalCase（`<VaButton>`）或 kebab-case（`<va-button>`），两种写法均可用。
- **不保留旧全局名**：`app.use(VueAmazingUI)` 与 `app.use(Button)` 都只注册 `VaButton`，`Button` 作为全局名不再存在。
- **导出名与类型名不变**：`import { Button, type ButtonProps } from 'vue-amazing-ui'`；`Button` 是导出名，不是全局注册名。
- **自动按需引入**：`VueAmazingUIResolver()` 默认只接受 `Va` 前缀（`<va-button>` → `VaButton` → 导入 `Button`）；旧写法 `Button` 标签不会被解析，需改模板写法。如确需其他标签前缀，可通过 `VueAmazingUIResolver({ prefix: 'My' })` 配置（按 PascalCase 传入，如 `<MyButton>` / `<my-button>`；空串等假值回退默认 `'Va'`），该配置仅作用于自动按需引入，不改变全局注册名、导出名与 CSS 前缀。

### 局部注册不受影响

库只移除 `Button` 这个**全局注册名**与 resolver 的**旧自动引入入口**，不禁止 `<script setup>` 中的局部导入与局部绑定名（Vue 模板局部绑定语义）：

```vue
<script setup lang="ts">
import { Button } from 'vue-amazing-ui'
// 也可以自行重命名绑定：import { Button as MyButton } from 'vue-amazing-ui'
</script>
```

也就是说，`<script setup>` 中 `import { Button }` 后，模板里写 <code>&lt;Button&gt;</code> 仍然有效（局部绑定名由导入决定，与全局注册名无关）；导入绑定改名后模板写对应绑定名即可。

- 若项目采用上述局部导入写法，本部分改名不是必须的；若一并执行下方的批量替换，需同步把导入改为 `import { Button as VaButton }`（或保留原来的局部 `Button` 写法，跳过该文件）。
- 编程式用法同样不受影响：`h(Button, ...)`、`<component :is="Button">` 直接使用导入的组件值；通过 `resolveComponent` 读取全局注册组件时须改传新名（如 `resolveComponent('VaButton')`）。

### 98 个组件标签映射

| 旧标签（全局名） | 新标签（PascalCase） | 新标签（kebab-case） |
| --- | --- | --- |
| `Alert` | `VaAlert` | `va-alert` |
| `AutoComplete` | `VaAutoComplete` | `va-auto-complete` |
| `Avatar` | `VaAvatar` | `va-avatar` |
| `BackTop` | `VaBackTop` | `va-back-top` |
| `Badge` | `VaBadge` | `va-badge` |
| `Breadcrumb` | `VaBreadcrumb` | `va-breadcrumb` |
| `Button` | `VaButton` | `va-button` |
| `Calendar` | `VaCalendar` | `va-calendar` |
| `Card` | `VaCard` | `va-card` |
| `Carousel` | `VaCarousel` | `va-carousel` |
| `Cascader` | `VaCascader` | `va-cascader` |
| `CheckableTag` | `VaCheckableTag` | `va-checkable-tag` |
| `Checkbox` | `VaCheckbox` | `va-checkbox` |
| `CheckboxGroup` | `VaCheckboxGroup` | `va-checkbox-group` |
| `Col` | `VaCol` | `va-col` |
| `Collapse` | `VaCollapse` | `va-collapse` |
| `ColorPicker` | `VaColorPicker` | `va-color-picker` |
| `Comment` | `VaComment` | `va-comment` |
| `ConfigProvider` | `VaConfigProvider` | `va-config-provider` |
| `Countdown` | `VaCountdown` | `va-countdown` |
| `DatePicker` | `VaDatePicker` | `va-date-picker` |
| `Descriptions` | `VaDescriptions` | `va-descriptions` |
| `DescriptionsItem` | `VaDescriptionsItem` | `va-descriptions-item` |
| `Dialog` | `VaDialog` | `va-dialog` |
| `DialogProvider` | `VaDialogProvider` | `va-dialog-provider` |
| `Divider` | `VaDivider` | `va-divider` |
| `Drawer` | `VaDrawer` | `va-drawer` |
| `Dropdown` | `VaDropdown` | `va-dropdown` |
| `DropdownButton` | `VaDropdownButton` | `va-dropdown-button` |
| `Ellipsis` | `VaEllipsis` | `va-ellipsis` |
| `Empty` | `VaEmpty` | `va-empty` |
| `Flex` | `VaFlex` | `va-flex` |
| `FloatButton` | `VaFloatButton` | `va-float-button` |
| `GradientText` | `VaGradientText` | `va-gradient-text` |
| `Highlight` | `VaHighlight` | `va-highlight` |
| `Image` | `VaImage` | `va-image` |
| `Input` | `VaInput` | `va-input` |
| `InputNumber` | `VaInputNumber` | `va-input-number` |
| `InputSearch` | `VaInputSearch` | `va-input-search` |
| `Layout` | `VaLayout` | `va-layout` |
| `LayoutContent` | `VaLayoutContent` | `va-layout-content` |
| `LayoutFooter` | `VaLayoutFooter` | `va-layout-footer` |
| `LayoutHeader` | `VaLayoutHeader` | `va-layout-header` |
| `LayoutSider` | `VaLayoutSider` | `va-layout-sider` |
| `List` | `VaList` | `va-list` |
| `ListItem` | `VaListItem` | `va-list-item` |
| `LoadingBar` | `VaLoadingBar` | `va-loading-bar` |
| `LoadingBarProvider` | `VaLoadingBarProvider` | `va-loading-bar-provider` |
| `Menu` | `VaMenu` | `va-menu` |
| `MenuDivider` | `VaMenuDivider` | `va-menu-divider` |
| `MenuItem` | `VaMenuItem` | `va-menu-item` |
| `MenuItemGroup` | `VaMenuItemGroup` | `va-menu-item-group` |
| `MenuSubMenu` | `VaMenuSubMenu` | `va-menu-sub-menu` |
| `Message` | `VaMessage` | `va-message` |
| `MessageProvider` | `VaMessageProvider` | `va-message-provider` |
| `Modal` | `VaModal` | `va-modal` |
| `ModalProvider` | `VaModalProvider` | `va-modal-provider` |
| `Notification` | `VaNotification` | `va-notification` |
| `NotificationProvider` | `VaNotificationProvider` | `va-notification-provider` |
| `NumberAnimation` | `VaNumberAnimation` | `va-number-animation` |
| `Pagination` | `VaPagination` | `va-pagination` |
| `Popconfirm` | `VaPopconfirm` | `va-popconfirm` |
| `Popover` | `VaPopover` | `va-popover` |
| `Progress` | `VaProgress` | `va-progress` |
| `QRCode` | `VaQRCode` | `va-qr-code` |
| `Radio` | `VaRadio` | `va-radio` |
| `RadioButton` | `VaRadioButton` | `va-radio-button` |
| `RadioGroup` | `VaRadioGroup` | `va-radio-group` |
| `Rate` | `VaRate` | `va-rate` |
| `Result` | `VaResult` | `va-result` |
| `Row` | `VaRow` | `va-row` |
| `Scrollbar` | `VaScrollbar` | `va-scrollbar` |
| `Segmented` | `VaSegmented` | `va-segmented` |
| `Select` | `VaSelect` | `va-select` |
| `SelectOptGroup` | `VaSelectOptGroup` | `va-select-opt-group` |
| `SelectOption` | `VaSelectOption` | `va-select-option` |
| `Skeleton` | `VaSkeleton` | `va-skeleton` |
| `Slider` | `VaSlider` | `va-slider` |
| `Space` | `VaSpace` | `va-space` |
| `Spin` | `VaSpin` | `va-spin` |
| `Statistic` | `VaStatistic` | `va-statistic` |
| `Steps` | `VaSteps` | `va-steps` |
| `Swiper` | `VaSwiper` | `va-swiper` |
| `Switch` | `VaSwitch` | `va-switch` |
| `Table` | `VaTable` | `va-table` |
| `TabPane` | `VaTabPane` | `va-tab-pane` |
| `Tabs` | `VaTabs` | `va-tabs` |
| `Tag` | `VaTag` | `va-tag` |
| `Textarea` | `VaTextarea` | `va-textarea` |
| `TextScroll` | `VaTextScroll` | `va-text-scroll` |
| `Timeline` | `VaTimeline` | `va-timeline` |
| `TimelineItem` | `VaTimelineItem` | `va-timeline-item` |
| `TimePicker` | `VaTimePicker` | `va-time-picker` |
| `Tooltip` | `VaTooltip` | `va-tooltip` |
| `Upload` | `VaUpload` | `va-upload` |
| `Video` | `VaVideo` | `va-video` |
| `Waterfall` | `VaWaterfall` | `va-waterfall` |
| `Watermark` | `VaWatermark` | `va-watermark` |

### 批量替换正则

以下脚本在源码文本中同时处理开始标签、闭合标签与自闭合标签：正则捕获可选的 `/`，因此开始标签与闭合标签会统一加前缀（如 `Button` → `VaButton`）；前瞻 `(?=[\s/>])` 保证只匹配完整标签名（避免 `Button` 误伤 `ButtonGroup` 这类前缀相同的名字），组件名按长度倒序排列以进一步避免短名抢先匹配。

```js
// 98 个旧组件名（与上表一致，按长度倒序）
const componentNames = [
  'NotificationProvider',
  'LoadingBarProvider',
  'DescriptionsItem',
  'MessageProvider',
  'NumberAnimation',
  'ConfigProvider',
  'DialogProvider',
  'DropdownButton',
  'SelectOptGroup',
  'CheckboxGroup',
  'LayoutContent',
  'MenuItemGroup',
  'ModalProvider',
  'AutoComplete',
  'CheckableTag',
  'Descriptions',
  'GradientText',
  'LayoutFooter',
  'LayoutHeader',
  'Notification',
  'SelectOption',
  'TimelineItem',
  'ColorPicker',
  'FloatButton',
  'InputNumber',
  'InputSearch',
  'LayoutSider',
  'MenuDivider',
  'MenuSubMenu',
  'RadioButton',
  'Breadcrumb',
  'DatePicker',
  'LoadingBar',
  'Pagination',
  'Popconfirm',
  'RadioGroup',
  'TextScroll',
  'TimePicker',
  'Countdown',
  'Highlight',
  'Scrollbar',
  'Segmented',
  'Statistic',
  'Waterfall',
  'Watermark',
  'Calendar',
  'Carousel',
  'Cascader',
  'Checkbox',
  'Collapse',
  'Dropdown',
  'Ellipsis',
  'ListItem',
  'MenuItem',
  'Progress',
  'Skeleton',
  'Textarea',
  'Timeline',
  'BackTop',
  'Comment',
  'Divider',
  'Message',
  'Popover',
  'TabPane',
  'Tooltip',
  'Avatar',
  'Button',
  'Dialog',
  'Drawer',
  'Layout',
  'QRCode',
  'Result',
  'Select',
  'Slider',
  'Swiper',
  'Switch',
  'Upload',
  'Alert',
  'Badge',
  'Empty',
  'Image',
  'Input',
  'Modal',
  'Radio',
  'Space',
  'Steps',
  'Table',
  'Video',
  'Card',
  'Flex',
  'List',
  'Menu',
  'Rate',
  'Spin',
  'Tabs',
  'Col',
  'Row',
  'Tag'
]

const tagPattern = new RegExp(`<(\\/?)(${componentNames.join('|')})(?=[\\s/>])`, 'g')
const result = source.replace(tagPattern, '<$1Va$2')
```

- 只对模板中的**组件标签**执行替换；`<component :is="...">` 动态标签与 `<script>` / `h()` 中的组件值引用不参与。
- 若模板使用 kebab-case 标签，按同一规则替换非原生标签：旧 kebab 标签名（如 `tab-pane`）改为 `va-tab-pane`，开始与闭合标签一并替换。与原生 HTML 同名的 9 个 kebab 名（`button` / `dialog` / `input` / `menu` / `progress` / `select` / `table` / `textarea` / `video`）不是组件标签，不要替换。
- 替换后检查构建与运行时控制台，不应再出现 `Failed to resolve component: <旧名>` 警告。

## 第二部分：样式类名与 scoped 移除

> 本节对应组件样式的命名空间化阶段（R1–R4）。完整的新旧类名映射表（按组件分组）与批量替换片段待 R 阶段完成后补充到本节。

### 4.0.0 的样式契约

- 类名统一加 `va-` 前缀：`btn-wrap` → `va-btn-wrap`、`menu-item` → `va-menu-item`；动态拼接同步改，如 `btn-${type}` → `va-btn-${type}`。
- 组件短名沿用现状、不要求统一（如 `Button` → `btn`、`InputSearch` → `input-search`）。
- 裸类名（`.icon-svg`、`.path`、`.circle` 等通用名）改为 `va-<组件短名>-<原名>`，避免跨组件串扰。
- 移除 SFC 的 `scoped`：库产物不再带 `data-v-*` 作用域哈希，组件类名本身即全局唯一命名空间；库源码内的 `:deep()` / `:slotted()` 等 scoped 专属语法随阶段一并清理。
- CSS 变量名不变：公共令牌 `--va-*` 与组件私有变量（如 `--button-ripple-color`、`--timeline-head-bg`）保持原样。

### 迁移步骤（待补充）

::: warning 待补充
R1–R4 完成后在本节补齐：

- 新旧类名对照表（按组件短名分组）与批量替换片段；
- 自定义样式 / 演示站 / 文档站对库类名的引用改动清单；
- `:deep()` 改写为普通后代选择器、移除 `scoped` 相关语法（`:slotted()` / `&:deep()` 等）的示例。
:::

### 升级自查（待补充）

- [ ] 将自定义 CSS 中引用的旧类名替换为带 `va-` 前缀的新类名；
- [ ] 检查原为穿透库组件 `scoped` 而写的 `:deep()` 选择器（宿主自身组件的 `scoped` 机制不受本库影响）；
- [ ] 检查脚本中按旧类名查询 DOM 的 `querySelector` / `classList` 用法；
- [ ] 检查覆盖浮层类组件样式时依赖 `data-v-*` 特异性堆叠的写法。

## 第三部分：全局样式基线与动画名

> 本节对应全局样式基线与动画名阶段（B1–B3）。完整的 reset / `box-sizing` / 链接色 / 动画名自查清单待 B 阶段完成后补充到本节。

### 4.0.0 的调整方向

::: warning 待补充
以下为方案约定的目标形态（具体自查清单待 B1–B3 完成后补齐）：

- 不再通过 `*` 重置页面元素的 `margin` / `padding`；依赖库全局清零的页面需自行处理间距，受影响组件在 B1 补齐自身声明。
- `box-sizing: border-box` 收敛到带 `va-` 类名的库元素范围（`:where(...)`），不再作用于宿主全部元素。
- 链接基座仅在显式主题作用域内生效（`ConfigProvider` 非 `abstract` 根节点加 `.va-scope`，`abstract` 模式经 `[data-va-mode]` 兜底）。
- 动画名统一加 `va-` 前缀（如 `fadeIn` → `va-fade-in`），自定义样式引用旧 `@keyframes` 名需同步；Swiper 官方 API 类名（`swiper` / `swiper-wrapper` / `swiper-slide` / `swiper-no-swiping`）保持原样。
- 需要页面级 reset 基线时，可显式引入可选 `reset.css`（`import 'vue-amazing-ui/reset.css'`），不会自动注入。
:::

### 升级自查（待补充）

- [ ] 页面是否依赖库的全局 `margin` / `padding` 清零；
- [ ] 是否存在不套 `ConfigProvider` 裸用组件的页面，确认盒模型与链接样式符合预期；
- [ ] 自定义样式是否引用了旧动画名；
- [ ] 需要页面基线时是否已显式引入可选 `reset.css`。

## 从 3.x 直达 4.0.0（合并路径）

4.0.0 只发布单一版本，不提供中间过渡版本；三部分改动可在同一趟升级中按「标签 → 类名 → 基座」顺序完成，先让未解析组件（响亮失败）清零，再逐页核对样式与全局基线的静默变化。

1. **升级依赖**：将 `vue-amazing-ui` 升级到 `4.0.0`，通读本页三部分再开始改动。
2. **改模板标签（第一部分）**：按上方映射与批量替换正则处理全局注册与自动按需引入的模板标签；保留局部导入写法或同步改别名；处理 `resolveComponent`、文档示例等残留。
3. **改样式类名（第二部分）**：按本节映射替换自定义样式与脚本中的库类名，处理 `:deep()` 与 `scoped` 相关写法（映射表与替换片段待 R 阶段完成后补充）。
4. **核对全局基线与动画（第三部分）**：确认页面间距、盒模型、链接色与动画引用符合预期；按需引入 `reset.css`（自查清单待 B 阶段完成后补充）。
5. **验证**：
   - 执行类型检查、构建与单测，确认无 `Failed to resolve component` 警告；
   - 逐页目视检查组件样式、浮层、全局间距与动画效果；
   - 回归使用 `resolveComponent`、`<component :is>` 与 `h()` 的代码路径。
