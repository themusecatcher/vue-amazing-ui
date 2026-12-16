/**
 * 组件样式依赖表的唯一数据源（SSOT）
 *
 * 「组件 → 样式依赖」这份知识只在这里维护，四处消费：
 * 1. `components/utils/resolver.ts` —— 按需引入时回答「该组件的样式入口在哪」；
 * 2. `build/generate-style-entries.ts` —— 构建期生成每组件样式入口 `es|lib/<dir>/style/index.{js,cjs}`；
 * 3. `scripts/prepublish-guard.ts` / `scripts/verify-style-deps.ts` —— 产物存在性与依赖闭包校验；
 * 4. `tests/*.spec.ts` —— 单测直接查表。
 *
 * 为什么数据与类型能同处一个 `.ts`：脚本侧入口由 `tsx` 执行，
 * 不依赖 Node 原生类型擦除（`engines` 下限 Node 22.12 仍没有该能力）。因此跨表引用完整性回到编译期：
 * `styleSources` / `componentDependencies` / `stylelessComponents` 的键与值都必须是 `componentsMap`
 * 已收录的组件，由 `Partial<Record<ComponentName, ComponentName>>` 保证；`pnpm verify:deps` 的运行期
 * 断言保留为第二道防线（它另外校验「依赖顺序」与产物闭包，不可替代）。
 */

/**
 * 组件名 → 组件产物目录（相对产物 es|lib 根目录）
 *
 * 有自身样式的组件，其样式入口就落在该目录下的 `style/`；无自身样式的子组件（如 `RadioButton` /
 * `DescriptionsItem`）登记自身所在的子目录，样式来源另由 `styleSources` 指向父组件 —— 生成与按需
 * 解析都先经 `styleSources` 取目录，故子目录下不必（也不）存在 `style/`。
 */
export const componentsMap = {
  Alert: 'alert',
  AutoComplete: 'auto-complete',
  Avatar: 'avatar',
  BackTop: 'back-top',
  Badge: 'badge',
  Breadcrumb: 'breadcrumb',
  Button: 'button',
  Calendar: 'calendar',
  Card: 'card',
  Carousel: 'carousel',
  Cascader: 'cascader',
  Checkbox: 'checkbox',
  CheckboxGroup: 'checkbox/checkbox-group',
  Collapse: 'collapse',
  ColorPicker: 'color-picker',
  Comment: 'comment',
  ConfigProvider: 'config-provider',
  Countdown: 'countdown',
  DatePanel: 'picker',
  DatePicker: 'date-picker',
  DatetimePanel: 'picker',
  Descriptions: 'descriptions',
  DescriptionsItem: 'descriptions/descriptions-item',
  Dialog: 'dialog',
  Divider: 'divider',
  Drawer: 'drawer',
  Dropdown: 'dropdown',
  DropdownButton: 'dropdown/dropdown-button',
  Ellipsis: 'ellipsis',
  Empty: 'empty',
  Flex: 'flex',
  FloatButton: 'float-button',
  GradientText: 'gradient-text',
  Row: 'grid/row',
  Col: 'grid/col',
  Highlight: 'highlight',
  Image: 'image',
  Input: 'input',
  InputNumber: 'input-number',
  InputSearch: 'input-search',
  Layout: 'layout',
  LayoutContent: 'layout/layout-content',
  LayoutFooter: 'layout/layout-footer',
  LayoutHeader: 'layout/layout-header',
  LayoutSider: 'layout/layout-sider',
  List: 'list',
  ListItem: 'list/list-item',
  LoadingBar: 'loading-bar',
  Menu: 'menu',
  MenuDivider: 'menu/menu-divider',
  MenuItem: 'menu/menu-item',
  MenuItemGroup: 'menu/menu-item-group',
  MenuSubMenu: 'menu/menu-sub-menu',
  Message: 'message',
  Modal: 'modal',
  Notification: 'notification',
  NumberAnimation: 'number-animation',
  Pagination: 'pagination',
  PickerIcon: 'picker',
  PickerPanel: 'picker',
  PickerPanelHeader: 'picker',
  PickerTrigger: 'picker',
  Popconfirm: 'popconfirm',
  Popover: 'popover',
  Popup: 'popup',
  PresetPanel: 'picker',
  Progress: 'progress',
  QRCode: 'qr-code',
  Radio: 'radio',
  RadioButton: 'radio/radio-button',
  RadioGroup: 'radio/radio-group',
  RangePanel: 'picker',
  Rate: 'rate',
  Result: 'result',
  Scrollbar: 'scrollbar',
  Segmented: 'segmented',
  Select: 'select',
  SelectOptGroup: 'select/select-optgroup',
  SelectOption: 'select/select-option',
  Skeleton: 'skeleton',
  Slider: 'slider',
  Space: 'space',
  Spin: 'spin',
  Statistic: 'statistic',
  Steps: 'steps',
  Swiper: 'swiper',
  Switch: 'switch',
  Table: 'table',
  TabPane: 'tabs/tab-pane',
  Tabs: 'tabs',
  Tag: 'tag',
  CheckableTag: 'tag/checkable-tag',
  Textarea: 'textarea',
  TextScroll: 'text-scroll',
  TimePanel: 'picker',
  TimePicker: 'time-picker',
  TimeUnitColumn: 'picker',
  Timeline: 'timeline',
  TimelineItem: 'timeline/timeline-item',
  Tooltip: 'tooltip',
  Upload: 'upload',
  Video: 'video',
  Waterfall: 'waterfall',
  Watermark: 'watermark',
  // 命令式调用入口组件：与底层组件同目录，自身无独立样式文件
  LoadingBarProvider: 'loading-bar',
  MessageProvider: 'message',
  NotificationProvider: 'notification',
  ModalProvider: 'modal',
  DialogProvider: 'dialog'
}

/** 已收录的组件名：由数据键推导，新增组件无需改类型 */
export type ComponentName = keyof typeof componentsMap

/**
 * 组件样式的来源表：键为「自身无样式文件的组件」，值为「承载其样式的组件」
 *
 * 两类来源：① 命令式 Provider 复用底层组件的样式；② 子组件样式定义在父组件 SFC 内（如 DescriptionsItem）。
 * 查不到时按「自身即样式来源」兜底（`styleSourceOf` 语义）。
 */
export const styleSources: Partial<Record<ComponentName, ComponentName>> = {
  LoadingBarProvider: 'LoadingBar',
  MessageProvider: 'Message',
  NotificationProvider: 'Notification',
  ModalProvider: 'Modal',
  DialogProvider: 'Dialog',
  DescriptionsItem: 'Descriptions',
  RadioButton: 'Radio',
  MenuDivider: 'Menu',
  MenuItem: 'Menu',
  MenuItemGroup: 'Menu',
  MenuSubMenu: 'Menu',
  SelectOption: 'Select',
  SelectOptGroup: 'Select',
  TabPane: 'Tabs'
}

/**
 * 组件样式依赖关系（仅声明「除自身外」的样式依赖；自身样式由 styleSources / componentsMap 兜底）
 *
 * - Tooltip / Select / AutoComplete 的浮层宿主为 Popup，故三者及其全部间接依赖组件都要追加 Popup；
 * - 生成器只展开一层依赖，不追溯间接依赖，因此「间接用到的有样式组件」须由各组件自行摊平登记
 *   （如日期时间形态的 `DatePicker` 需一并登记 `Button` 与全部 picker 内核组件）；
 * - 依赖项必须是「有自己 CSS 的组件」，不能是 styleSources 的键（复用他人样式）或 stylelessComponents
 *   （无样式），否则生成器会拼出不存在的 CSS 路径（构建期有存在性断言兜底）。
 *
 * 仅构建期使用：库内运行期没有消费者，产物 `es|lib/utils/style-deps.js` 经 tree-shaking 后
 * **不含该导出**（`style-deps.d.ts` 仍有声明）。请勿从产物深路径读取它。
 */
export const componentDependencies: Partial<Record<ComponentName, ComponentName[]>> = {
  AutoComplete: ['Scrollbar', 'Popup'],
  BackTop: ['Tooltip', 'Popup'],
  // RadioGroup 的样式入口含 Radio.css，但依赖表只展开一层，故 Radio 需一并摊平登记
  Calendar: ['RadioGroup', 'Radio', 'Select', 'Empty', 'Scrollbar', 'Popup'],
  Card: ['Skeleton'],
  Carousel: ['Spin'],
  Cascader: ['Empty', 'Scrollbar', 'Popup'],
  // CheckableTag 内嵌 Tag，Tag 的样式入口含 Space.css，依赖表只展开一层，故 Space 需一并摊平登记
  CheckableTag: ['Tag', 'Space'],
  CheckboxGroup: ['Checkbox'],
  Collapse: ['Button'],
  DatePicker: [
    'DatetimePanel',
    'DatePanel',
    'PresetPanel',
    'RangePanel',
    'TimePanel',
    'TimeUnitColumn',
    'PickerPanel',
    'PickerPanelHeader',
    'PickerTrigger',
    'Button',
    'Scrollbar',
    'Popup'
  ],
  DatePanel: ['PickerPanel', 'PickerPanelHeader'],
  DatetimePanel: [
    'DatePanel',
    'TimePanel',
    'TimeUnitColumn',
    'PickerPanel',
    'PickerPanelHeader',
    'Button',
    'Scrollbar'
  ],
  RangePanel: [
    'DatetimePanel',
    'DatePanel',
    'TimePanel',
    'TimeUnitColumn',
    'PickerPanel',
    'PickerPanelHeader',
    'Button',
    'Scrollbar'
  ],
  ColorPicker: ['Button', 'Input', 'Popup'],
  Dialog: ['Button', 'Scrollbar'],
  DialogProvider: ['Button', 'Scrollbar'],
  Drawer: ['Scrollbar'],
  Dropdown: ['Popup'],
  DropdownButton: ['Button', 'Dropdown', 'Popup'],
  Ellipsis: ['Tooltip', 'Popup'],
  FloatButton: ['Badge', 'Tooltip', 'Popup'],
  Image: ['Space', 'Spin'],
  InputSearch: ['Button'],
  List: ['Empty', 'Pagination', 'Input', 'Select', 'Scrollbar', 'Spin', 'Popup'],
  ListItem: ['Avatar'],
  Menu: ['Popup'],
  Modal: ['Button', 'Scrollbar'],
  ModalProvider: ['Button', 'Scrollbar'],
  Notification: ['Scrollbar'],
  NotificationProvider: ['Scrollbar'],
  Pagination: ['Input', 'Select', 'Empty', 'Scrollbar', 'Popup'],
  Popconfirm: ['Button', 'Tooltip', 'Popup'],
  Popover: ['Tooltip', 'Popup'],
  QRCode: ['Button', 'Spin'],
  RadioGroup: ['Radio'],
  Rate: ['Tooltip', 'Popup'],
  Select: ['Empty', 'Scrollbar', 'Popup'],
  Table: [
    'Checkbox',
    'Ellipsis',
    'Empty',
    'Pagination',
    'Input',
    'Select',
    'Radio',
    'Scrollbar',
    'Spin',
    'Tooltip',
    'Popup'
  ],
  Tabs: ['Dropdown', 'Popup'],
  Tag: ['Space'],
  TextScroll: ['Ellipsis', 'Tooltip', 'Popup'],
  TimePanel: ['TimeUnitColumn', 'Scrollbar'],
  TimePicker: ['TimePanel', 'TimeUnitColumn', 'PickerPanel', 'PickerTrigger', 'Button', 'Scrollbar', 'Popup'],
  TimeUnitColumn: ['Scrollbar'],
  Timeline: ['TimelineItem'],
  Tooltip: ['Popup'],
  Upload: ['Image', 'Space', 'Spin']
}

/**
 * 完全没有样式的组件（SFC 内不存在 <style> 块，且不复用其它组件的样式）
 *
 * 与 styleSources 的区别：styleSources 是「无样式但有来源」，本表是「无样式且无来源」，按需引入返回空。
 */
export const stylelessComponents: ComponentName[] = [
  'ConfigProvider',
  'Highlight',
  'NumberAnimation',
  'PickerIcon',
  'Watermark'
]

/** 类型守卫：判断传入的组件名是否已被 componentsMap 收录 */
export function isComponentName(name: string): name is ComponentName {
  return name in componentsMap
}

/**
 * 连续大写缩写组件名的 kebab-Pascal 别名
 *
 * Vue 解析 `<va-qr-code>` 时会转成 `VaQrCode`（而不是 `VaQRCode`），
 * 因此需要把别名映射回真实组件名 `QRCode`；普通组件名原样返回。
 */
export function toKebabPascalName(name: string): string {
  const kebab = name
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

const componentNameAliases: Record<string, ComponentName> = {}
;(Object.keys(componentsMap) as ComponentName[]).forEach((name) => {
  const alias = toKebabPascalName(name)
  if (alias !== name) {
    componentNameAliases[alias] = name
  }
})

/** 按导出名或 kebab-Pascal 别名解析组件名 */
export function resolveComponentName(name: string): ComponentName | undefined {
  if (isComponentName(name)) {
    return name
  }
  return componentNameAliases[name]
}
