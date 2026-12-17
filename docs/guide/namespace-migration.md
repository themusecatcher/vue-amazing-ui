---
description: 从 3.x 升级到 V4 的迁移指南：变更总览、迁移步骤与核心要点
---

# 升级到 V4

> 适用版本：`3.x` → `4.x`（V4 首个版本为 `4.0.0`）。

V4 包含三组破坏性变更：组件注册名、样式类名与 `scoped` 移除、全局样式基线与动画名。完整的新旧映射与批量替换脚本见文末[附录：完整映射与脚本](#附录-完整映射与脚本)，按需查阅即可。

## 变更总览

| 变更域 | 主要变化 | 典型症状 |
| --- | --- | --- |
| [组件注册名与模板标签](#组件注册名与模板标签) | 全局注册名统一加 `Va` 前缀，resolver 默认只识别 `Va` 前缀 | 旧全局名模板报 `Failed to resolve component` 并空渲染 |
| [样式类名与 scoped 移除](#样式类名与-scoped-移除) | 类名加 `va-` 前缀、移除 SFC `scoped` | 旧类名或 `:deep()` 自定义样式命中不到 |
| [全局样式基线与动画名](#全局样式基线与动画名) | 解除全局 `margin` / `padding` 重置，动画与过渡名加 `va-` 前缀 | 整站间距、盒模型、链接色与动画引用变化 |

## 迁移步骤

1. **升级到 V4 最新版本**：如 `pnpm add vue-amazing-ui@4` / `npm i vue-amazing-ui@4`。升级前建议提交代码，并全仓检索旧组件标签、旧类名、`:deep(`、`[data-v-`、旧动画名及全局 reset 依赖。
2. **更新组件标签**：按[组件注册名与模板标签](#组件注册名与模板标签)处理全局注册、自动按需引入与 `resolveComponent` 等残留；批量替换脚本见文末附录[组件标签映射](#组件标签映射)。
3. **更新样式与动画**：替换旧类名，清理 `:deep()` / `data-v-*` 写法及旧动画、过渡名，规则见[样式类名与 scoped 移除](#样式类名与-scoped-移除)与[全局样式基线与动画名](#全局样式基线与动画名)。
4. **验证**：完成[升级检查清单](#升级检查清单)；执行类型检查、构建与单测，确认无 `Failed to resolve component` 警告，并逐页目视组件样式、浮层、间距与动画。

## 组件注册名与模板标签

- 全局注册名统一为 `Va` + 组件名（`Button` → `VaButton` / `<va-button>`），不再注册旧全局名 `Button`；导出名与类型名不变（`import { Button, type ButtonProps } from 'vue-amazing-ui'`）。
- `VueAmazingUIResolver()` 默认只识别 `Va` 前缀；如需其他前缀可传 `prefix`（仅作用于自动按需引入，不改变全局注册名、导出名与 CSS 前缀）。
- 局部导入与编程式用法不受影响：`import { Button }` 后模板写 <code>&lt;Button&gt;</code> 或 `h(Button, ...)` 仍有效；`resolveComponent` 读取全局组件时需传新名（如 `'VaButton'`）。若批量替换模板，`<script>` 中的导入别名需同步调整或跳过该文件。
- 批量替换只处理模板中的组件标签；不要替换与原生 HTML 同名的 9 个 kebab 标签（`button` / `dialog` / `input` / `menu` / `progress` / `select` / `table` / `textarea` / `video`）。完整 98 个标签映射与脚本见文末附录[组件标签映射](#组件标签映射)。

## 样式类名与 scoped 移除

- 所有库类名统一加 `va-` 前缀（`btn-wrap` → `va-btn-wrap`）；通用裸类名改为 `va-<组件短名>-<原名>`，动态拼接类名需确认前缀归属。
- 组件 SFC 移除 `scoped`，产物不再带 `data-v-*` 哈希；原先为穿透或压过库样式而写的 `:deep()`、重复类名可简化，宿主自身组件的 `scoped` 机制不受影响。
- CSS 变量名不变；`Swiper` 官方类名（`swiper-wrapper` 等）保留原样，组件自有 `swiper-*` 类已改为 `va-swiper-*`。
- 完整动态拼接类名、52 组裸类名对照与 Swiper 例外见文末附录[类名映射](#类名映射)。

## 全局样式基线与动画名

- 不再全局清零 `margin` / `padding`，组件内部间距已自行处理；依赖旧全局清零的宿主页面需自行补齐间距。
- `box-sizing` 与表单字体兜底只作用于带 `va-` 类名的库元素；链接基座只在 `.va-scope` / `[data-va-mode]` 主题作用域内生效，裸用组件不再改写页面 `a` 标签样式。
- 不再内置 `reset.css`；需要页面基线请在宿主侧引入 normalize.css / modern-normalize / Tailwind Preflight 或自写样式。
- `@keyframes` 统一为 `va-<组件短名>-<语义>`，过渡名与过渡类统一为 `va-<组件短名>-<原名>`；完整对照见文末附录[动画与过渡名](#动画与过渡名)。

## 升级检查清单

- [ ] **组件标签**：旧标签已替换，控制台无 `Failed to resolve component` 警告。
- [ ] **样式与脚本**：自定义 CSS / 脚本中的旧类名、`:deep()` 与依赖 `data-v-*` 的写法已清理。
- [ ] **全局样式**：页面间距与裸用组件的盒模型、链接样式已核对；需要页面基线时已在宿主侧引入 normalize / Preflight 或自写样式。
- [ ] **动画与回归**：旧 `@keyframes`、过渡名与过渡类名已替换；类型检查、构建与单测通过，组件样式与浮层已逐页目视检查。

## 反馈

升级中遇到问题，欢迎前往 [GitHub Issues](https://github.com/themusecatcher/vue-amazing-ui/issues) 反馈（请附升级前后的版本号、报错信息与最小复现）；版本变更见[更新日志](/guide/changelog.html)。


## 附录：完整映射与脚本

> 仅在需要核对新旧名称时展开；以下内容与主指南同页，避免另开参考页。

### 组件标签映射

::: details 展开查看批量替换脚本与 98 个组件标签映射

**批量替换脚本**

以下脚本在源码文本中同时处理开始标签、闭合标签与自闭合标签：正则捕获可选的 `/` 因此开始标签与闭合标签会统一加前缀（如 `Button` → `VaButton`）；前瞻 `(?=[\s/>])` 保证只匹配完整标签名（避免 `Button` 误伤 `ButtonGroup` 这类前缀相同的名字），组件名按长度倒序排列以进一步避免短名抢先匹配。

```js
// 98 个旧组件名（与下方完整标签映射一致，按长度倒序）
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

**完整标签映射**

98 个组件的旧全局名、新 PascalCase 标签与新 kebab-case 标签对照如下（按旧标签字母序）：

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

:::

### 类名映射

::: details 展开查看动态拼接类名、裸类名对照与 Swiper 例外

**动态拼接类名**

**动态拼接类名**需按下列对照检查前缀归属（部分旧名加 `va-` 后前缀归属会变化，如 `loading-${size}` → `va-btn-loading-${size}`）：

- `Tabs` / `Tag` / `ColorPicker`：`tabs-${position}` → `va-tabs-${position}`、`tag-${color}` → `va-tag-${color}`、`color-picker-${size}` → `va-color-picker-${size}`。
- `Button` / `Input` / `InputSearch` / `Slider` / `Calendar` / `Spin`：`btn-${type}` → `va-btn-${type}`、`loading-${size}` → `va-btn-loading-${size}`、`input-${size}` → `va-input-${size}`、`input-search-${size}` → `va-input-search-${size}`、`addon-before-${size}` → `va-input-search-addon-before-${size}`、`slider-tooltip-${placement}` → `va-slider-tooltip-${placement}`、`calendar-${display}` → `va-calendar-${display}`、`spin-${size}` → `va-spin-${size}`、`spin-points-${indicator}` → `va-spin-points-${indicator}`。
- `Drawer` / `Notification` / `Message` / `Modal` / `BackTop` / `FloatButton` / `LoadingBar` / `Pagination`：`drawer-${placement}` → `va-drawer-${placement}`、`motion-${placement}` → `va-motion-${placement}`、`notification-${group.placement}` → `va-notification-${group.placement}`、`icon-${mode}` → `va-message-icon-${mode}` / `va-notification-icon-${mode}` / `va-modal-icon-${mode}`、`back-top-${type}` → `va-back-top-${type}`、`float-btn-${type}` → `va-float-btn-${type}`、`loading-bar-${status}` → `va-loading-bar-${status}`、`pagination-${placement}` → `va-pagination-${placement}`。
- `Alert` / `Avatar` / `Badge` / `Carousel` / `Descriptions` / `Grid` / `LayoutSider` / `Scrollbar` / `Space` / `Timeline`：`alert-${type}` → `va-alert-${type}`、`avatar-${shape}` / `avatar-${size}` → `va-avatar-${shape}` / `va-avatar-${size}`、`color-${color}` / `status-${status}` → `va-badge-color-${color}` / `va-badge-status-${status}`、`switch-${dotPosition}` → `va-carousel-switch-${dotPosition}`、`descriptions-${size}` / `descriptions-label-align-${labelAlign}` → `va-descriptions-${size}` / `va-descriptions-label-align-${labelAlign}`、`col-${span}` / `offset-${offset}` → `va-col-${span}` / `va-col-offset-${offset}`、`layout-sider-${theme}` / `layout-sider-zero-width-trigger-${left|right}` → `va-layout-sider-${theme}` / `va-layout-sider-zero-width-trigger-${left|right}`、`rail-vertical-${placement}` / `rail-horizontal-${placement}` → `va-scrollbar-rail-vertical-${placement}` / `va-scrollbar-rail-horizontal-${placement}`、`space-${align}` → `va-space-${align}`、`timeline-${mode|size}` / `timeline-line-${lineType}` / `timeline-item-line-${lineType}` → `va-timeline-${mode|size}` / `va-timeline-line-${lineType}` / `va-timeline-item-line-${lineType}`。

**裸类名对照表**

通用裸类名（`.icon-svg`、`.path`、`.circle` 等）按组件短名收口为 `va-<组件短名>-<原名>`，不能靠直接加前缀推导，需按组件查表。组件短名沿用现状、不强制统一（如 `Button` 为 `btn`、`Picker` 为 `picker`、`InputNumber` 为 `input-number`、`InputSearch` 为 `input-search`），下表按组件名排序：

| 组件 | 旧类名 → 新类名 |
| --- | --- |
| `Alert` | `big-icon` → `va-alert-big-icon`、`big-icon-img` → `va-alert-big-icon-img`、`icon-img` → `va-alert-icon-img`、`icon-svg` → `va-alert-icon-svg` |
| `AutoComplete` | `clear-svg` → `va-auto-complete-clear-svg`、`show-svg` → `va-auto-complete-show-svg`、`option-grouped` → `va-auto-complete-option-grouped`、`option-hover` → `va-auto-complete-option-hover`、`option-disabled` → `va-auto-complete-option-disabled` |
| `Avatar` | `image-item` → `va-avatar-image-item`、`string-item` → `va-avatar-string-item` |
| `BackTop` | `icon-with-description` → `va-back-top-icon-with-description` |
| `Badge` | `badge-value` → `va-badge-value`、`badge-status-color` → `va-badge-status-color`、`count-text` → `va-badge-count-text`、`dot-ripple` → `va-badge-dot-ripple`、`only-dot` → `va-badge-only-dot`、`only-number` → `va-badge-only-number`、`small-num` → `va-badge-small-num`、`status-dot` → `va-badge-status-dot`、`status-text` → `va-badge-status-text`、`number-value` → `va-badge-number-value`、`number` → `va-badge-number`、自定义 `#value` 插槽包裹元素 `value` → `va-badge-slot-value` |
| `Breadcrumb` | `link-hover` → `va-breadcrumb-link-hover`、`link-active` → `va-breadcrumb-link-active` |
| `Button` | `button-wave` → `va-button-wave`、`circle` → `va-btn-loading-circle`、`path` → `va-btn-loading-path`（加载图标 SVG 类名避开既有形状类 `.va-btn-circle`）、`static-circle` → `va-btn-static-circle`、`dynamic-circle` → `va-btn-dynamic-circle`、`loading-small/middle/large` → `va-btn-loading-*`、`wave-active` → `va-btn-wave-active` |
| `Calendar` | `date-cell-disabled/in-view/inner/selected/today` → `va-calendar-date-cell-*`、`date-content` → `va-calendar-date-content`、`date-value` → `va-calendar-date-value` |
| `Card` | `head-wrapper` → `va-card-head-wrapper`、`head-title` → `va-card-head-title`、`head-extra` → `va-card-head-extra` |
| `Carousel` | `arrow-left/right/icon/custom/disabled` → `va-carousel-arrow-*`、`dot-item` → `va-carousel-dot-item`、`image-wrap/link/item/fade-active` → `va-carousel-image-*`、`link-cursor` → `va-carousel-link-cursor`、`switch-top/left/right` → `va-carousel-switch-*` |
| `Cascader` | `arrow-svg` → `va-cascader-arrow-svg`、`caret-show` → `va-cascader-caret-show`、`checkbox-checked` → `va-cascader-checkbox-checked`、`checkbox-half` → `va-cascader-checkbox-half`、`checkbox-wave` → `va-cascader-checkbox-wave`、`clear-svg` → `va-cascader-clear-svg`、`icon-svg` → `va-cascader-icon-svg`、`option-active` → `va-cascader-option-active`、`option-disabled` → `va-cascader-option-disabled`、`option-hover` → `va-cascader-option-hover`、`search-input` → `va-cascader-search-input`、`search-svg` → `va-cascader-search-svg`、`show-svg` → `va-cascader-show-svg`、`wave-active` → `va-cascader-wave-active`；`search-cascader` → `va-search-cascader` |
| `Checkbox` / `Radio` | `wave-active` → `va-checkbox-wave-active` / `va-radio-wave-active` |
| `Collapse` | `arrow-svg` → `va-collapse-arrow-svg`、`arrow-rotate` → `va-collapse-arrow-rotate` |
| `ColorPicker` | `pallete-layer-shadowed` → `va-color-picker-pallete-layer-shadowed`、`panel-with-actions` → `va-color-picker-panel-with-actions`、`slider-empty` → `va-color-picker-slider-empty` |
| `ConfigProvider` | `config-provider-wrap` → `va-config-provider-wrap` |
| `Countdown` | `time-prefix/value/suffix` → `va-countdown-time-*` |
| `Dialog` | `close-action` → `va-dialog-close-action`、`fullscreen-action` → `va-dialog-fullscreen-action`、`fullscreen-only` → `va-dialog-fullscreen-only`、`header-with-close` → `va-dialog-header-with-close`、`header-with-switch` → `va-dialog-header-with-switch`、`icon-svg` → `va-dialog-icon-svg`、`is-centered` → `va-dialog-is-centered`、`mr8` → `va-dialog-mr8` |
| `Drawer` | `header-title` → `va-drawer-header-title`、`header-extra` → `va-drawer-header-extra`、`is-inline` → `va-drawer-is-inline`、`svg-close` → `va-drawer-svg-close` |
| `Ellipsis` | `not-ellipsis-line` → `va-ellipsis-not-ellipsis-line` |
| `FloatButton` | `close-svg` → `va-float-btn-close-svg` |
| `Grid Col` | `col-N` → `va-col-N`、`offset-N` → `va-col-offset-N` |
| `Grid Row` | `gutter-row` → `va-grid-row-gutter` |
| `Highlight` | `highlight-mark` → `va-highlight-mark` |
| `Image` | `eye-svg` → `va-image-eye-svg`、`icon-svg` → `va-image-icon-svg`、`mask-pre` → `va-image-mask-pre`、`operation-disabled` → `va-image-operation-disabled`、`preview-*` → `va-image-preview-*`、`switch-left/right/disabled/svg` → `va-image-switch-*` |
| `Input` | `addon-before/after` → `va-input-addon-*`、`clear-hidden` → `va-input-clear-hidden`、`clear-svg` → `va-input-clear-svg`、`eye-svg` → `va-input-eye-svg`、`suffix-item` → `va-input-suffix-item` |
| `InputNumber` | `arrow-disabled` → `va-input-number-arrow-disabled`、`down-arrow` → `va-input-number-down-arrow`、`up-arrow` → `va-input-number-up-arrow`、`icon-svg` → `va-input-number-icon-svg`、`input-prefix` → `va-input-number-input-prefix` |
| `InputSearch` | `addon-before-small/middle/large` → `va-input-search-addon-before-*`、`clear-hidden` → `va-input-search-clear-hidden`、`clear-svg` → `va-input-search-clear-svg`、`suffix-item` → `va-input-search-suffix-item`、`search-btn` → `va-input-search-search-btn` |
| `LayoutSider` | `arrow-svg` → `va-layout-sider-arrow-svg`、`bars-svg` → `va-layout-sider-bars-svg`、`rotate-arrow` → `va-layout-sider-rotate-arrow` |
| `Message` | `circle` → `va-message-circle`、`path` → `va-message-path`、`icon-open/info/loading/success/warning/error/svg` → `va-message-icon-*` |
| `Modal` | `close-action` → `va-modal-close-action`、`header-with-close` → `va-modal-header-with-close`、`icon-confirm/erase/error/info/success/warning/svg` → `va-modal-icon-*`、`is-centered` → `va-modal-is-centered`、`mr8` → `va-modal-mr8` |
| `Notification` | `close-svg` → `va-notification-close-svg`、`icon-error/info/success/warning/svg` → `va-notification-icon-*` |
| `Pagination` | `arrow-svg` → `va-pagination-arrow-svg`、`ellipsis-character` → `va-pagination-ellipsis-character`、`icon-svg` → `va-pagination-icon-svg` |
| `Popconfirm` | `icon-info/success/danger/warning/svg` → `va-popconfirm-icon-*`、`title-font-weight` → `va-popconfirm-title-font-weight` |
| `Popover` | `mb8` → `va-popover-mb8` |
| `Progress` | `circle-path` → `va-progress-circle-path`、`circle-path-success` → `va-progress-circle-path-success`、`circle-trail` → `va-progress-circle-trail`、`icon-svg` → `va-progress-icon-svg`、`line-success` → `va-progress-line-success` |
| `Rate` | `icon-character` → `va-rate-icon-character`、`star-first/full/half/second` → `va-rate-star-*`、`temp-gray` → `va-rate-temp-gray`、`temp-gray-first/second` → `va-rate-temp-gray-*` |
| `Result` | `icon-svg` → `va-result-icon-svg`、`icon-info/success/warning/error` → `va-result-icon-*` |
| `Scrollbar` | `container-scroll` → `va-scrollbar-container-scroll`、`rail-*` → `va-scrollbar-rail-*`、`track-visible` → `va-scrollbar-track-visible` |
| `Segmented` | `avatar-wrap`（引用 Avatar）→ `va-avatar-wrap` |
| `Select` | `arrow-rotate` → `va-select-arrow-rotate`、`arrow-svg` → `va-select-arrow-svg`、`caret-show` → `va-select-caret-show`、`clear-svg` → `va-select-clear-svg`、`icon-svg` → `va-select-icon-svg`、`loading-svg` → `va-select-loading-svg`、`option-disabled` → `va-select-option-disabled`、`option-grouped` → `va-select-option-grouped`、`option-hover` → `va-select-option-hover`、`option-selected` → `va-select-option-selected`、`options-panel-empty` → `va-select-options-panel-empty`、`search-input` → `va-select-search-input`、`search-svg` → `va-select-search-svg`、`show-svg` → `va-select-show-svg`；`search-select` → `va-search-select` |
| `Skeleton` | `button-round/circle/sm/lg/block` → `va-skeleton-button-*`、`input-sm/lg` → `va-skeleton-input-*`、`image-svg` → `va-skeleton-image-svg`、`svg-path` → `va-skeleton-svg-path`、`avatar-sm/lg/square` → `va-skeleton-avatar-*`、`mt24/mt28` → `va-skeleton-mt24/mt28` |
| `Spin` | `circle` → `va-spin-circle`、`path` → `va-spin-path`、`point` → `va-spin-point`、`trail` → `va-spin-trail`、`inner-ring` / `outer-ring` → `va-spin-inner-ring` / `va-spin-outer-ring`、`dot-tip` → `va-spin-dot-tip`；过渡名 `fade` → `va-spin-fade`（`fade-enter-active` 等过渡类 → `va-spin-fade-*`） |
| `Steps` | `icon-svg` → `va-steps-icon-svg` |
| `Switch` | `circular` → `va-switch-circular`、`inner-checked` → `va-switch-inner-checked`、`inner-unchecked` → `va-switch-inner-unchecked`、`path` → `va-switch-path`、`wave-active` → `va-switch-wave-active` |
| `Table` | `ascend-arrow` → `va-table-ascend-arrow`、`descend-arrow` → `va-table-descend-arrow`、`expand-btn` → `va-table-expand-btn`、`expand-btn-collapsed` → `va-table-expand-btn-collapsed`、`empty` → `va-table-empty-inner`、`rail-horizontal-bottom` → `va-scrollbar-rail-horizontal-bottom` |
| `Tabs` | `after-shadow-active` → `va-tabs-after-shadow-active`、`before-shadow-active` → `va-tabs-before-shadow-active`、`card-hidden` → `va-tabs-card-hidden`、`nav-transition` → `va-tabs-nav-transition`、`shadow` → `va-tabs-shadow` |
| `Tag` | `close-svg` → `va-tag-close-svg`、`plus-svg` → `va-tag-plus-svg`、`input-small` → `va-tag-input-small`、`input-large` → `va-tag-input-large`（`CheckableTag` 的 `checkable-tag-*` 加 `va-` 前缀；其引用的 `tag-wrap` / `tag-disabled` 随 `Tag` 改为 `va-tag-wrap` / `va-tag-disabled`） |
| `Textarea` | `clear-class` → `va-textarea-clear-class`、`clear-svg` → `va-textarea-clear-svg`、`show-count` → `va-textarea-show-count` |
| `TextScroll` | `scroll-items-group` → `va-text-scroll-items-group`、`scroll-items-reset` → `va-text-scroll-items-reset`、`scroll-item` → `va-text-scroll-item`、`scroll-item-wrap` → `va-text-scroll-item-wrap`、`href-item` → `va-text-scroll-href-item`、`ellipsis-container` → `va-ellipsis-container` |
| `Upload` | `file-icon/mask/preview/svg/uploading` → `va-upload-file-*`、`icon-svg` → `va-upload-icon-svg`、`plus-svg` → `va-upload-plus-svg`、`spin-uploading` → `va-upload-spin-uploading` |
| `Video` | `icon-play` → `va-video-icon-play`、`icon-show` → `va-video-icon-show`、`play-svg` → `va-video-play-svg` |
| `Waterfall` | `image-item` → `va-waterfall-image-item`、`image-visible` → `va-waterfall-image-visible`、`link-cursor` → `va-waterfall-link-cursor`、`placeholder-item/error/icon` → `va-waterfall-placeholder-*` |

**Swiper 例外**

::: warning Swiper 官方类名不要改名
`swiper`、`swiper-wrapper`、`swiper-slide`、`swiper-no-swiping`、`swiper-pagination-bullet`、`swiper-lazy-preloader` 是 Swiper 默认类名，改名即失效，保留原样；`Swiper` 组件自有类已同步改名：`swiper-banner` → `va-swiper-banner`、`swiper-carousel` → `va-swiper-carousel`、`swiper-broadcast` → `va-swiper-broadcast`、`swiper-link` → `va-swiper-link`、`swiper-image` → `va-swiper-image`、`swiper-lazy-preloader-theme` → `va-swiper-lazy-preloader-theme`（模板保留官方 `swiper-lazy-preloader-${preloaderColor}` 并追加 `va-swiper-lazy-preloader-${preloaderColor}`）。
:::

### 动画与过渡名

::: details 展开查看过渡名、过渡类与关键帧对照

**过渡名与过渡类**

- **组件作用域化**：过渡名与过渡类按组件作用域化（`va-<组件短名>-<原名>`：`Drawer` 的 `fade` → `va-drawer-fade`、`motion-*` → `va-drawer-motion-*`；`Dialog` 的 `fade` / `zoom` → `va-dialog-fade` / `va-dialog-zoom`；`Modal` 的 `fade` / `zoom` → `va-modal-fade` / `va-modal-zoom`；`Message` 的 `slide-fade` → `va-message-slide-fade`；`Notification` 的 `top/bottom/left/right` → `va-notification-top/bottom/left/right`；`LoadingBar` 的 `fade-in` → `va-loading-bar-fade-in`；`BackTop` 的 `zoom` → `va-back-top-zoom`；`FloatButton` 的 `fade` / `move` → `va-float-btn-fade` / `va-float-btn-move`）。过渡类同理加对应前缀，如 `fade-enter-active` → `va-dialog-fade-enter-active`、`zoom-enter` → `va-dialog-zoom-enter`、`slide-fade-enter-active` → `va-message-slide-fade-enter-active`。
- **过渡类示例**：`auto-complete-slide-enter` → `va-auto-complete-slide-enter`。
- **`Spin`**：过渡名 `fade` → `va-spin-fade`（`fade-enter-active` 等过渡类 → `va-spin-fade-*`），同样见下方裸类名对照表的 `Spin` 行。
- **过渡名与关键帧**（按组件作用域化）：`Alert` 的 `alert-motion` → `va-alert-motion`（`leave-*-class` 同步为 `va-alert-motion-leave` / `va-alert-motion-leave-active`）；`Badge` 的 `zoom` → `va-badge-zoom`（过渡类 `va-badge-zoom-enter/leave`，关键帧 `zoomBadgeIn/Out` → `va-badge-zoom-in/out`、`noWrapperZoomBadgeIn/Out` → `va-badge-no-wrapper-zoom-in/out`、`dotRipple` → `va-badge-dot-ripple`）；`Collapse` 的 `collapse` → `va-collapse`（过渡类 `va-collapse-enter-active/from` / `va-collapse-leave-active/to`）；`Image` 的 `fade` / `zoom` → `va-image-fade` / `va-image-zoom`（关键帧 `fadeIn/Out` → `va-image-fade-in/out`、`zoomIn/Out` → `va-image-zoom-in/out`）；`Progress` 的 `fade` → `va-progress-fade`（关键帧 `progressRipple` → `va-progress-ripple`）；`TextScroll` 的 `slide` → `va-text-scroll-slide`（关键帧 `horizontalScroll` → `va-text-scroll-horizontal-scroll`）；`Skeleton` 的 `skeletonLoading` → `va-skeleton-loading`；`Timeline` 的 `timeline-pending-rotate` → `va-timeline-pending-rotate`；`Waterfall` 的 `waterfall-breath` → `va-waterfall-breath`。

**关键帧名对照**

`@keyframes` 统一为 `va-<组件短名>-<语义>`（如 `fadeIn` → `va-fade-in`、`antCheckboxEffect` → `va-checkbox-effect`）。自定义样式、脚本或测试若引用旧关键帧名，按下表替换：

| 组件 | 旧动画名 → 新动画名 |
| --- | --- |
| `AutoComplete` | `autoCompleteSlideIn` → `va-auto-complete-slide-in`、`autoCompleteSlideOut` → `va-auto-complete-slide-out` |
| `Cascader` | `cascader-loading-spin` → `va-cascader-loading-spin`、`cascader-checkbox-wave` → `va-cascader-checkbox-wave`、`cascaderSlideIn` → `va-cascader-slide-in`、`cascaderSlideOut` → `va-cascader-slide-out` |
| `Checkbox` | `antCheckboxEffect` → `va-checkbox-effect` |
| `Radio` | `antRadioEffect` → `va-radio-effect` |
| `ColorPicker` | `colorPickerZoomIn` → `va-color-picker-zoom-in`、`colorPickerZoomOut` → `va-color-picker-zoom-out` |
| `DatePicker` | `datepickerZoomIn` → `va-datepicker-zoom-in`、`datepickerZoomOut` → `va-datepicker-zoom-out` |
| `Dropdown` | `dropdown-spin` → `va-dropdown-spin`、`dropdown-slide-in` → `va-dropdown-slide-in`、`dropdown-slide-out` → `va-dropdown-slide-out`、`dropdown-zoom-in` → `va-dropdown-zoom-in`、`dropdown-zoom-out` → `va-dropdown-zoom-out` |
| `Menu` | `menu-slide-in` → `va-menu-slide-in`、`menu-slide-out` → `va-menu-slide-out`、`menu-zoom-in` → `va-menu-zoom-in`、`menu-zoom-out` → `va-menu-zoom-out` |
| `Select` | `select-loading-spin` → `va-select-loading-spin`、`selectSlideIn` → `va-select-slide-in`、`selectSlideOut` → `va-select-slide-out` |
| `Spin` | `spinTrace` → `va-spin-trace`、`spinDotRotate` → `va-spin-dot-rotate`、`spinDotFade` → `va-spin-dot-fade`、`spinMagicRingRotate` → `va-spin-magic-ring-rotate`、`spinMagicRingFlip` → `va-spin-magic-ring-flip` |
| `Switch` | `loadingRotate` → `va-switch-loading-rotate` |
| `TimePicker` | `timepickerZoomIn` → `va-timepicker-zoom-in`、`timepickerZoomOut` → `va-timepicker-zoom-out` |
| `Tooltip` | `tooltip-zoom-in` → `va-tooltip-zoom-in`、`tooltip-zoom-out` → `va-tooltip-zoom-out` |

> 其余组件已按同规则完成关键帧前缀化（如 `va-btn-wave-spread`、`va-dialog-zoom-in`、`va-badge-zoom-in` 等），统一使用 `va-<组件短名>-<语义>`。

:::
