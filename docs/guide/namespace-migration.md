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

> 本节对应组件样式的命名空间化阶段（R1–R4）。R1–R4 已完成组件的映射见下方「已迁移组件与类名映射（R1）」至「已迁移组件与类名映射（R4）」。

### 4.0.0 的样式契约

- 类名统一加 `va-` 前缀：`btn-wrap` → `va-btn-wrap`、`menu-item` → `va-menu-item`；动态拼接同步改，如 `btn-${type}` → `va-btn-${type}`。
- 组件短名沿用现状、不要求统一（如 `Button` → `btn`、`InputSearch` → `input-search`）。
- 裸类名（`.icon-svg`、`.path`、`.circle` 等通用名）改为 `va-<组件短名>-<原名>`，避免跨组件串扰。
- 移除 SFC 的 `scoped`：库产物不再带 `data-v-*` 作用域哈希，组件类名本身即全局唯一命名空间；库源码内的 `:deep()` / `:slotted()` 等 scoped 专属语法随阶段一并清理。
- CSS 变量名不变：公共令牌 `--va-*` 与组件私有变量（如 `--button-ripple-color`、`--timeline-head-bg`）保持原样。

### 已迁移组件与类名映射（R1）

第一批完成命名空间化的组件（12 个，含子组件）：

`Tabs`（含 `TabPane`）、`Menu`（含 `MenuItem` / `MenuSubMenu` / `MenuItemGroup` / `MenuDivider`）、`Select`（含 `SelectOption` / `SelectOptGroup`）、`Tag`（含 `CheckableTag`）、`Dropdown`（含 `DropdownButton`）、`Tooltip`、`Empty`、`AutoComplete`、`Cascader`、`DatePicker`、`TimePicker`、`ColorPicker`。

- **带组件短名的类名**：直接在旧名上加 `va-` 前缀。如 `tabs-wrap` → `va-tabs-wrap`、`menu-item` → `va-menu-item`、`select-option` → `va-select-option`、`tag-wrap` → `va-tag-wrap`、`dropdown-menu-item` → `va-dropdown-menu-item`、`tooltip-card` → `va-tooltip-card`、`empty-wrap` → `va-empty-wrap`、`auto-complete-panel` → `va-auto-complete-panel`、`cascader-option` → `va-cascader-option`、`datepicker-wrap` → `va-datepicker-wrap`、`timepicker-wrap` → `va-timepicker-wrap`、`color-picker-panel` → `va-color-picker-panel`。过渡类与动态拼接类同步加前缀（如 `auto-complete-slide-enter` → `va-auto-complete-slide-enter`、`tabs-${position}` → `va-tabs-${position}`、`tag-${color}` → `va-tag-${color}`、`color-picker-${size}` → `va-color-picker-${size}`）。
- **通用裸类名**：按组件短名收口为 `va-<组件短名>-<原名>`，对照如下：

| 组件 | 旧类名 → 新类名 |
| --- | --- |
| `Tabs` | `after-shadow-active` → `va-tabs-after-shadow-active`、`before-shadow-active` → `va-tabs-before-shadow-active`、`card-hidden` → `va-tabs-card-hidden`、`nav-transition` → `va-tabs-nav-transition`、`shadow` → `va-tabs-shadow` |
| `Select` | `arrow-rotate` → `va-select-arrow-rotate`、`arrow-svg` → `va-select-arrow-svg`、`caret-show` → `va-select-caret-show`、`clear-svg` → `va-select-clear-svg`、`icon-svg` → `va-select-icon-svg`、`loading-svg` → `va-select-loading-svg`、`option-disabled` → `va-select-option-disabled`、`option-grouped` → `va-select-option-grouped`、`option-hover` → `va-select-option-hover`、`option-selected` → `va-select-option-selected`、`options-panel-empty` → `va-select-options-panel-empty`、`search-input` → `va-select-search-input`、`search-svg` → `va-select-search-svg`、`show-svg` → `va-select-show-svg`；`search-select` → `va-search-select` |
| `Cascader` | `arrow-svg` → `va-cascader-arrow-svg`、`caret-show` → `va-cascader-caret-show`、`checkbox-checked` → `va-cascader-checkbox-checked`、`checkbox-half` → `va-cascader-checkbox-half`、`checkbox-wave` → `va-cascader-checkbox-wave`、`clear-svg` → `va-cascader-clear-svg`、`icon-svg` → `va-cascader-icon-svg`、`option-active` → `va-cascader-option-active`、`option-disabled` → `va-cascader-option-disabled`、`option-hover` → `va-cascader-option-hover`、`search-input` → `va-cascader-search-input`、`search-svg` → `va-cascader-search-svg`、`show-svg` → `va-cascader-show-svg`、`wave-active` → `va-cascader-wave-active`；`search-cascader` → `va-search-cascader` |
| `AutoComplete` | `clear-svg` → `va-auto-complete-clear-svg`、`show-svg` → `va-auto-complete-show-svg`、`option-grouped` → `va-auto-complete-option-grouped`、`option-hover` → `va-auto-complete-option-hover`、`option-disabled` → `va-auto-complete-option-disabled` |
| `Tag` | `close-svg` → `va-tag-close-svg`、`plus-svg` → `va-tag-plus-svg`、`input-small` → `va-tag-input-small`、`input-large` → `va-tag-input-large`（`CheckableTag` 的 `checkable-tag-*` 加 `va-` 前缀；其引用的 `tag-wrap` / `tag-disabled` 随 `Tag` 改为 `va-tag-wrap` / `va-tag-disabled`） |
| `ColorPicker` | `pallete-layer-shadowed` → `va-color-picker-pallete-layer-shadowed`、`panel-with-actions` → `va-color-picker-panel-with-actions`、`slider-empty` → `va-color-picker-slider-empty` |

- **未迁移组件的类名暂不改**：R1 中覆盖 Button / Picker / Input 的类名已在 R2 随所属组件同步更新；R2/R3 阶段保留的 R4 跨组件类名已在 R4 全部同步（见各阶段映射说明）。
- **演示站 / 文档站同步**：`src/` 与 `docs/` 中对上述类名的引用已同步改名（如 `SideMenu.vue` 的 `.va-menu-wrap .va-menu-item`、文档站主题的 `.va-tag-wrap`、Select 自定义面板示例的 `.va-select-options-panel` / `.va-select-option`）；`Select` 自定义面板示例不再需要 `body .custom-select-panel.custom-select-panel` 的特异性 hack，改为 `.custom-select-panel.custom-select-panel`。
- **`:deep()` 改写**：库源码内的 `:deep(.x)` 一律改为普通后代选择器 `.x`，`&:deep(.x)` 改为 `& .x`，`:deep(svg)` 改为 `svg`；宿主自身组件的 `scoped` 机制不受影响。

### 已迁移组件与类名映射（R2）

第二批完成命名空间化的组件（14 个目录，含子组件）：

`Button`、`Calendar`、`Checkbox`（含 `CheckboxGroup`）、`Input`、`InputNumber`、`InputSearch`、`Picker` 内核（`PickerPanel` / `PickerPanelHeader` / `PickerTrigger` / `PresetPanel` / `RangePanel` / `DatePanel` / `DatetimePanel` / `TimePanel` / `TimeUnitColumn` / `PickerIcon`）、`Radio`（含 `RadioGroup` / `RadioButton`）、`Rate`、`Slider`、`Spin`、`Switch`、`Textarea`、`Upload`。

- **带组件短名的类名**：直接在旧名上加 `va-` 前缀。如 `btn-wrap` → `va-btn-wrap`、`input-wrap` → `va-input-wrap`、`input-number-wrap` → `va-input-number-wrap`、`input-search-wrap` → `va-input-search-wrap`、`picker-panel` → `va-picker-panel`、`picker-trigger` → `va-picker-trigger`、`calendar-wrap` → `va-calendar-wrap`、`spin-wrap` → `va-spin-wrap`、`textarea-wrap` → `va-textarea-wrap`、`upload-wrap` → `va-upload-wrap`、`radio-container` → `va-radio-container`、`checkbox-container` → `va-checkbox-container`、`switch-wrap` → `va-switch-wrap`、`slider-wrap` → `va-slider-wrap`、`rate-wrap` → `va-rate-wrap`。动态拼接类同步加前缀（`btn-${type}` → `va-btn-${type}`、`loading-${size}` → `va-btn-loading-${size}`、`input-${size}` → `va-input-${size}`、`input-search-${size}` → `va-input-search-${size}`、`addon-before-${size}` → `va-input-search-addon-before-${size}`、`slider-tooltip-${placement}` → `va-slider-tooltip-${placement}`、`calendar-${display}` → `va-calendar-${display}`、`spin-${size}` → `va-spin-${size}`、`spin-points-${indicator}` → `va-spin-points-${indicator}`）。
- **通用裸类名**：按组件短名收口为 `va-<组件短名>-<原名>`（`Button` 短名为 `btn`，`Picker` 为 `picker`，`InputNumber` 为 `input-number`，`InputSearch` 为 `input-search`），对照如下：

| 组件 | 旧类名 → 新类名 |
| --- | --- |
| `Button` | `button-wave` → `va-button-wave`、`circle` → `va-btn-loading-circle`、`path` → `va-btn-loading-path`（加载图标 SVG 类名避开既有形状类 `.va-btn-circle`）、`static-circle` → `va-btn-static-circle`、`dynamic-circle` → `va-btn-dynamic-circle`、`loading-small/middle/large` → `va-btn-loading-*`、`wave-active` → `va-btn-wave-active` |
| `Calendar` | `date-cell-disabled/in-view/inner/selected/today` → `va-calendar-date-cell-*`、`date-content` → `va-calendar-date-content`、`date-value` → `va-calendar-date-value` |
| `Input` | `addon-before/after` → `va-input-addon-*`、`clear-hidden` → `va-input-clear-hidden`、`clear-svg` → `va-input-clear-svg`、`eye-svg` → `va-input-eye-svg`、`suffix-item` → `va-input-suffix-item` |
| `InputNumber` | `arrow-disabled` → `va-input-number-arrow-disabled`、`down-arrow` → `va-input-number-down-arrow`、`up-arrow` → `va-input-number-up-arrow`、`icon-svg` → `va-input-number-icon-svg`、`input-prefix` → `va-input-number-input-prefix` |
| `InputSearch` | `addon-before-small/middle/large` → `va-input-search-addon-before-*`、`clear-hidden` → `va-input-search-clear-hidden`、`clear-svg` → `va-input-search-clear-svg`、`suffix-item` → `va-input-search-suffix-item`、`search-btn` → `va-input-search-search-btn` |
| `Rate` | `icon-character` → `va-rate-icon-character`、`star-first/full/half/second` → `va-rate-star-*`、`temp-gray` → `va-rate-temp-gray`、`temp-gray-first/second` → `va-rate-temp-gray-*` |
| `Switch` | `circular` → `va-switch-circular`、`inner-checked` → `va-switch-inner-checked`、`inner-unchecked` → `va-switch-inner-unchecked`、`path` → `va-switch-path`、`wave-active` → `va-switch-wave-active` |
| `Checkbox` / `Radio` | `wave-active` → `va-checkbox-wave-active` / `va-radio-wave-active` |
| `Textarea` | `clear-class` → `va-textarea-clear-class`、`clear-svg` → `va-textarea-clear-svg`、`show-count` → `va-textarea-show-count` |
| `Upload` | `file-icon/mask/preview/svg/uploading` → `va-upload-file-*`、`icon-svg` → `va-upload-icon-svg`、`plus-svg` → `va-upload-plus-svg`、`spin-uploading` → `va-upload-spin-uploading` |
| `Spin` | `circle` → `va-spin-circle`、`path` → `va-spin-path`、`point` → `va-spin-point`、`trail` → `va-spin-trail`、`inner-ring` / `outer-ring` → `va-spin-inner-ring` / `va-spin-outer-ring`、`dot-tip` → `va-spin-dot-tip`；过渡名 `fade` → `va-spin-fade`（`fade-enter-active` 等过渡类 → `va-spin-fade-*`） |

- **跨组件引用同步**：R1 组件中引用本轮组件的类名已同步改名（`DatePicker` / `TimePicker` 的 `.va-picker-trigger` / `.va-picker-panel*`、`ColorPicker` 的 `.va-input-wrap` / `.va-input-container` / `.va-input-item`、`Dropdown` / `DropdownButton` 的 `.va-btn-*`）；其它尚未迁移组件中的引用也已同步（`Image` 的 `.va-spin-content`、`Pagination` 的 `.va-input-*`、`Popconfirm` 的 `.va-btn-wrap`）。`PickerPanelHeader` 的 `:slotted(button)` 改为后代 `button` 选择器。
- **跨组件引用同步**：`CheckboxGroup` 的 `.va-grid-row-wrap`、`TimeUnitColumn` 的 `.va-scrollbar-container` 已随 R4 同步。

### 已迁移组件与类名映射（R3）

第三批完成命名空间化的组件（14 个目录，含子组件）：

`Popup`、`Popover`、`Popconfirm`、`Drawer`、`Dialog`（含 `DialogProvider`）、`Modal`（含 `ModalProvider`）、`Message`（含 `MessageProvider`）、`Notification`（含 `NotificationProvider`）、`LoadingBar`（含 `LoadingBarProvider`）、`BackTop`、`Breadcrumb`、`Pagination`、`Steps`、`FloatButton`。

- **带组件短名的类名**：直接在旧名上加 `va-` 前缀。如 `popover-title` → `va-popover-title`、`popconfirm-wrap` → `va-popconfirm-wrap`、`drawer-wrap` → `va-drawer-wrap`、`dialog-container` → `va-dialog-container`、`modal-container` → `va-modal-container`、`message-wrap` → `va-message-wrap`、`notification-wrap` → `va-notification-wrap`、`loading-bar-wrap` → `va-loading-bar-wrap`、`back-top-wrap` → `va-back-top-wrap`、`breadcrumb-item` → `va-breadcrumb-item`、`pagination-item` → `va-pagination-item`、`steps-item` → `va-steps-item`、`float-btn-wrap` → `va-float-btn-wrap`。动态拼接类同步加前缀（`drawer-${placement}` → `va-drawer-${placement}`、`motion-${placement}` → `va-motion-${placement}`、`notification-${group.placement}` → `va-notification-${group.placement}`、`icon-${mode}` → `va-message-icon-${mode}` / `va-notification-icon-${mode}` / `va-modal-icon-${mode}`、`back-top-${type}` → `va-back-top-${type}`、`float-btn-${type}` → `va-float-btn-${type}`、`loading-bar-${status}` → `va-loading-bar-${status}`、`pagination-${placement}` → `va-pagination-${placement}`）。过渡名与过渡类按组件作用域化（`va-<组件短名>-<原名>`：`Drawer` 的 `fade` → `va-drawer-fade`、`motion-*` → `va-drawer-motion-*`；`Dialog` 的 `fade` / `zoom` → `va-dialog-fade` / `va-dialog-zoom`；`Modal` 的 `fade` / `zoom` → `va-modal-fade` / `va-modal-zoom`；`Message` 的 `slide-fade` → `va-message-slide-fade`；`Notification` 的 `top/bottom/left/right` → `va-notification-top/bottom/left/right`；`LoadingBar` 的 `fade-in` → `va-loading-bar-fade-in`；`BackTop` 的 `zoom` → `va-back-top-zoom`；`FloatButton` 的 `fade` / `move` → `va-float-btn-fade` / `va-float-btn-move`）。过渡类同理加对应前缀，如 `fade-enter-active` → `va-dialog-fade-enter-active`、`zoom-enter` → `va-dialog-zoom-enter`、`slide-fade-enter-active` → `va-message-slide-fade-enter-active`。
- **通用裸类名**：按组件短名收口为 `va-<组件短名>-<原名>`，对照如下：

| 组件 | 旧类名 → 新类名 |
| --- | --- |
| `Popover` | `mb8` → `va-popover-mb8` |
| `Popconfirm` | `icon-info/success/danger/warning/svg` → `va-popconfirm-icon-*`、`title-font-weight` → `va-popconfirm-title-font-weight` |
| `Drawer` | `header-title` → `va-drawer-header-title`、`header-extra` → `va-drawer-header-extra`、`is-inline` → `va-drawer-is-inline`、`svg-close` → `va-drawer-svg-close` |
| `Dialog` | `close-action` → `va-dialog-close-action`、`fullscreen-action` → `va-dialog-fullscreen-action`、`fullscreen-only` → `va-dialog-fullscreen-only`、`header-with-close` → `va-dialog-header-with-close`、`header-with-switch` → `va-dialog-header-with-switch`、`icon-svg` → `va-dialog-icon-svg`、`is-centered` → `va-dialog-is-centered`、`mr8` → `va-dialog-mr8` |
| `Modal` | `close-action` → `va-modal-close-action`、`header-with-close` → `va-modal-header-with-close`、`icon-confirm/erase/error/info/success/warning/svg` → `va-modal-icon-*`、`is-centered` → `va-modal-is-centered`、`mr8` → `va-modal-mr8` |
| `Message` | `circle` → `va-message-circle`、`path` → `va-message-path`、`icon-open/info/loading/success/warning/error/svg` → `va-message-icon-*` |
| `Notification` | `close-svg` → `va-notification-close-svg`、`icon-error/info/success/warning/svg` → `va-notification-icon-*` |
| `BackTop` | `icon-with-description` → `va-back-top-icon-with-description` |
| `Breadcrumb` | `link-hover` → `va-breadcrumb-link-hover`、`link-active` → `va-breadcrumb-link-active` |
| `Pagination` | `arrow-svg` → `va-pagination-arrow-svg`、`ellipsis-character` → `va-pagination-ellipsis-character`、`icon-svg` → `va-pagination-icon-svg` |
| `Steps` | `icon-svg` → `va-steps-icon-svg` |
| `FloatButton` | `close-svg` → `va-float-btn-close-svg` |

- **跨组件引用同步**：`Pagination` 的 `.va-input-wrap` / `.va-input-container`、`Popconfirm` 的 `.va-btn-wrap` 已随 R2 同步；R3 中 `Notification` 的 `.va-scrollbar-container` 与 `FloatButton` 的 `.va-badge-wrap` / `.va-badge-value` / `.va-badge-only-dot` 已在 R4 统一同步。
- **演示站 / 文档站同步**：`src/` 与 `docs/` 中对上述类名的引用已同步改名（如 `ThemeColorButton.vue` 的 `.va-float-btn-wrap`、`breadcrumb` 页的 `.va-breadcrumb-*`、`modal` / `dialog` 页的 `.va-modal-*` / `.va-dialog-*`、`notification` 页的 `.va-notification-title`）。

### 已迁移组件与类名映射（R4）

第四批完成命名空间化的组件（展示 / 数据族 35 个目录，含子组件）：

`Alert`、`Avatar`、`Badge`、`Card`、`Carousel`、`Collapse`、`Comment`、`ConfigProvider`、`Countdown`、`Descriptions`（含 `DescriptionsItem`）、`Divider`、`Ellipsis`、`Flex`、`GradientText`、`Grid`（`Row` / `Col`）、`Highlight`、`Image`、`Layout`（含 `LayoutContent` / `LayoutFooter` / `LayoutHeader` / `LayoutSider`）、`List`（含 `ListItem`）、`NumberAnimation`、`Progress`、`QRCode`、`Result`、`Scrollbar`、`Segmented`、`Skeleton`、`Space`、`Statistic`、`Swiper`、`Table`、`TextScroll`、`Timeline`（含 `TimelineItem`）、`Video`、`Waterfall`、`Watermark`。

- **带组件短名的类名**：直接在旧名上加 `va-` 前缀。如 `alert-wrap` → `va-alert-wrap`、`avatar-wrap` → `va-avatar-wrap`、`badge-wrap` → `va-badge-wrap`、`card-wrap` → `va-card-wrap`、`carousel-wrap` → `va-carousel-wrap`、`collapse-wrap` → `va-collapse-wrap`、`comment-wrap` → `va-comment-wrap`、`countdown-wrap` → `va-countdown-wrap`、`descriptions-wrap` → `va-descriptions-wrap`、`divider-wrap` → `va-divider-wrap`、`ellipsis-container` → `va-ellipsis-container`、`flex-wrap` → `va-flex-wrap`、`gradient-text-wrap` → `va-gradient-text-wrap`、`grid-col` → `va-grid-col`、`grid-row-wrap` → `va-grid-row-wrap`、`highlight-wrap` → `va-highlight-wrap`、`image-wrap` → `va-image-wrap`、`layout-wrap` → `va-layout-wrap`、`layout-sider-wrap` → `va-layout-sider-wrap`、`list-wrap` → `va-list-wrap`、`progress-line-wrap` → `va-progress-line-wrap`、`qr-code-wrap` → `va-qr-code-wrap`、`result-wrap` → `va-result-wrap`、`scrollbar-wrap` → `va-scrollbar-wrap`、`segmented-wrap` → `va-segmented-wrap`、`skeleton-wrap` → `va-skeleton-wrap`、`space-wrap` → `va-space-wrap`、`statistic-wrap` → `va-statistic-wrap`、`table-wrap` → `va-table-wrap`、`text-scroll-horizontal/vertical` → `va-text-scroll-horizontal/vertical`、`timeline-wrap` → `va-timeline-wrap`、`timeline-item-wrap` → `va-timeline-item-wrap`、`video-wrap` → `va-video-wrap`、`waterfall-wrap` → `va-waterfall-wrap`、`watermark-wrap` → `va-watermark-wrap`。动态拼接类同步加前缀（`alert-${type}` → `va-alert-${type}`、`avatar-${shape}` / `avatar-${size}` → `va-avatar-${shape}` / `va-avatar-${size}`、`color-${color}` / `status-${status}` → `va-badge-color-${color}` / `va-badge-status-${status}`、`switch-${dotPosition}` → `va-carousel-switch-${dotPosition}`、`descriptions-${size}` / `descriptions-label-align-${labelAlign}` → `va-descriptions-${size}` / `va-descriptions-label-align-${labelAlign}`、`col-${span}` / `offset-${offset}` → `va-col-${span}` / `va-col-offset-${offset}`、`layout-sider-${theme}` / `layout-sider-zero-width-trigger-${left|right}` → `va-layout-sider-${theme}` / `va-layout-sider-zero-width-trigger-${left|right}`、`rail-vertical-${placement}` / `rail-horizontal-${placement}` → `va-scrollbar-rail-vertical-${placement}` / `va-scrollbar-rail-horizontal-${placement}`、`space-${align}` → `va-space-${align}`、`timeline-${mode|size}` / `timeline-line-${lineType}` / `timeline-item-line-${lineType}` → `va-timeline-${mode|size}` / `va-timeline-line-${lineType}` / `va-timeline-item-line-${lineType}`）。
- **通用裸类名**：按组件短名收口为 `va-<组件短名>-<原名>`，对照如下：

| 组件 | 旧类名 → 新类名 |
| --- | --- |
| `Alert` | `big-icon` → `va-alert-big-icon`、`big-icon-img` → `va-alert-big-icon-img`、`icon-img` → `va-alert-icon-img`、`icon-svg` → `va-alert-icon-svg` |
| `Avatar` | `image-item` → `va-avatar-image-item`、`string-item` → `va-avatar-string-item` |
| `Badge` | `badge-value` → `va-badge-value`、`badge-status-color` → `va-badge-status-color`、`count-text` → `va-badge-count-text`、`dot-ripple` → `va-badge-dot-ripple`、`only-dot` → `va-badge-only-dot`、`only-number` → `va-badge-only-number`、`small-num` → `va-badge-small-num`、`status-dot` → `va-badge-status-dot`、`status-text` → `va-badge-status-text`、`number-value` → `va-badge-number-value`、`number` → `va-badge-number`、自定义 `#value` 插槽包裹元素 `value` → `va-badge-slot-value` |
| `Card` | `head-wrapper` → `va-card-head-wrapper`、`head-title` → `va-card-head-title`、`head-extra` → `va-card-head-extra` |
| `Carousel` | `arrow-left/right/icon/custom/disabled` → `va-carousel-arrow-*`、`dot-item` → `va-carousel-dot-item`、`image-wrap/link/item/fade-active` → `va-carousel-image-*`、`link-cursor` → `va-carousel-link-cursor`、`switch-top/left/right` → `va-carousel-switch-*` |
| `Collapse` | `arrow-svg` → `va-collapse-arrow-svg`、`arrow-rotate` → `va-collapse-arrow-rotate` |
| `Countdown` | `time-prefix/value/suffix` → `va-countdown-time-*` |
| `Ellipsis` | `not-ellipsis-line` → `va-ellipsis-not-ellipsis-line` |
| `Grid Col` | `col-N` → `va-col-N`、`offset-N` → `va-col-offset-N` |
| `Grid Row` | `gutter-row` → `va-grid-row-gutter` |
| `Highlight` | `highlight-mark` → `va-highlight-mark` |
| `Image` | `eye-svg` → `va-image-eye-svg`、`icon-svg` → `va-image-icon-svg`、`mask-pre` → `va-image-mask-pre`、`operation-disabled` → `va-image-operation-disabled`、`preview-*` → `va-image-preview-*`、`switch-left/right/disabled/svg` → `va-image-switch-*` |
| `LayoutSider` | `arrow-svg` → `va-layout-sider-arrow-svg`、`bars-svg` → `va-layout-sider-bars-svg`、`rotate-arrow` → `va-layout-sider-rotate-arrow` |
| `Progress` | `circle-path` → `va-progress-circle-path`、`circle-path-success` → `va-progress-circle-path-success`、`circle-trail` → `va-progress-circle-trail`、`icon-svg` → `va-progress-icon-svg`、`line-success` → `va-progress-line-success` |
| `Result` | `icon-svg` → `va-result-icon-svg`、`icon-info/success/warning/error` → `va-result-icon-*` |
| `Scrollbar` | `container-scroll` → `va-scrollbar-container-scroll`、`rail-*` → `va-scrollbar-rail-*`、`track-visible` → `va-scrollbar-track-visible` |
| `Segmented` | `avatar-wrap`（引用 Avatar）→ `va-avatar-wrap` |
| `Skeleton` | `button-round/circle/sm/lg/block` → `va-skeleton-button-*`、`input-sm/lg` → `va-skeleton-input-*`、`image-svg` → `va-skeleton-image-svg`、`svg-path` → `va-skeleton-svg-path`、`avatar-sm/lg/square` → `va-skeleton-avatar-*`、`mt24/mt28` → `va-skeleton-mt24/mt28` |
| `Table` | `ascend-arrow` → `va-table-ascend-arrow`、`descend-arrow` → `va-table-descend-arrow`、`expand-btn` → `va-table-expand-btn`、`expand-btn-collapsed` → `va-table-expand-btn-collapsed`、`empty` → `va-table-empty-inner`、`rail-horizontal-bottom` → `va-scrollbar-rail-horizontal-bottom` |
| `TextScroll` | `scroll-items-group` → `va-text-scroll-items-group`、`scroll-items-reset` → `va-text-scroll-items-reset`、`scroll-item` → `va-text-scroll-item`、`scroll-item-wrap` → `va-text-scroll-item-wrap`、`href-item` → `va-text-scroll-href-item`、`ellipsis-container` → `va-ellipsis-container` |
| `Video` | `icon-play` → `va-video-icon-play`、`icon-show` → `va-video-icon-show`、`play-svg` → `va-video-play-svg` |
| `Waterfall` | `image-item` → `va-waterfall-image-item`、`image-visible` → `va-waterfall-image-visible`、`link-cursor` → `va-waterfall-link-cursor`、`placeholder-item/error/icon` → `va-waterfall-placeholder-*` |
| `ConfigProvider` | `config-provider-wrap` → `va-config-provider-wrap` |

- **过渡名与关键帧**（按组件作用域化）：`Alert` 的 `alert-motion` → `va-alert-motion`（`leave-*-class` 同步为 `va-alert-motion-leave` / `va-alert-motion-leave-active`）；`Badge` 的 `zoom` → `va-badge-zoom`（过渡类 `va-badge-zoom-enter/leave`，关键帧 `zoomBadgeIn/Out` → `va-badge-zoom-in/out`、`noWrapperZoomBadgeIn/Out` → `va-badge-no-wrapper-zoom-in/out`、`dotRipple` → `va-badge-dot-ripple`）；`Collapse` 的 `collapse` → `va-collapse`（过渡类 `va-collapse-enter-active/from` / `va-collapse-leave-active/to`）；`Image` 的 `fade` / `zoom` → `va-image-fade` / `va-image-zoom`（关键帧 `fadeIn/Out` → `va-image-fade-in/out`、`zoomIn/Out` → `va-image-zoom-in/out`）；`Progress` 的 `fade` → `va-progress-fade`（关键帧 `progressRipple` → `va-progress-ripple`）；`TextScroll` 的 `slide` → `va-text-scroll-slide`（关键帧 `horizontalScroll` → `va-text-scroll-horizontal-scroll`）；`Skeleton` 的 `skeletonLoading` → `va-skeleton-loading`；`Timeline` 的 `timeline-pending-rotate` → `va-timeline-pending-rotate`；`Waterfall` 的 `waterfall-breath` → `va-waterfall-breath`。
- **Swiper API 类名保留原样**：`swiper`、`swiper-wrapper`、`swiper-slide`、`swiper-no-swiping`、`swiper-pagination-bullet`、`swiper-lazy-preloader`（Swiper 默认类名，改名即失效）；组件自有类同步改名：`swiper-banner` → `va-swiper-banner`、`swiper-carousel` → `va-swiper-carousel`、`swiper-broadcast` → `va-swiper-broadcast`、`swiper-link` → `va-swiper-link`、`swiper-image` → `va-swiper-image`、`swiper-lazy-preloader-theme` → `va-swiper-lazy-preloader-theme`（模板保留官方 `swiper-lazy-preloader-${preloaderColor}` 并追加 `va-swiper-lazy-preloader-${preloaderColor}`）。
- **跨组件引用同步**：`.va-scrollbar-container`（`AutoComplete` / `Cascader` / `Notification` / `Picker` / `Select` / `Table`）、`.va-grid-row-wrap`（`CheckboxGroup`）、`.va-badge-wrap` / `.va-badge-value` / `.va-badge-only-dot`（`FloatButton`）、`.va-ellipsis-container`（`TextScroll`）、`.va-avatar-wrap`（`Segmented`）、`.va-spin-content`（`Image`，去除 `:deep()`）。`Image` 原有的 `:deep(.va-spin-content)` 随去 scoped 改为普通后代选择器。
- **演示站 / 文档站同步**：`src/` 与 `docs/` 中对上述类名的引用已同步改名（如 `descriptions` 页的 `.va-descriptions-*`、`grid` 页样式中的 `.va-grid-col`、`table` 页的 `.va-table-td`、`waterfall` 页的 `.va-waterfall-image`、文档站主题 `global.less` 的 `.va-timeline-wrap`）；演示自有的 `.badge-value` / `.gutter-row` 与 VitePress 首屏 `.image-container` 属于页面自身类名，未改动。

### 升级自查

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
3. **改样式类名（第二部分）**：按本节 R1–R4 映射替换自定义样式与脚本中的库类名，处理 `:deep()` 与 `scoped` 相关写法。
4. **核对全局基线与动画（第三部分）**：确认页面间距、盒模型、链接色与动画引用符合预期；按需引入 `reset.css`（自查清单待 B 阶段完成后补充）。
5. **验证**：
   - 执行类型检查、构建与单测，确认无 `Failed to resolve component` 警告；
   - 逐页目视检查组件样式、浮层、全局间距与动画效果；
   - 回归使用 `resolveComponent`、`<component :is>` 与 `h()` 的代码路径。
