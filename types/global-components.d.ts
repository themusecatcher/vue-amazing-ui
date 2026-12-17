// demo（src/views）通过 app.use(VueAmazingUI) 全量注册组件，模板中直接使用 <VaButton /> 等带 Va 前缀的标签。
// unplugin-vue-components 仅配置了 AntDesignVue / NaiveUi 的 resolver，不会为本地组件生成声明，
// 因此这里显式声明全部自有组件，使模板中的 props / slots 能够真正参与 vue-tsc 类型检查。
// 注意：components.d.ts 由 unplugin-vue-components 自动生成，会被覆盖，故不写入该文件。
import type * as VueAmazingUI from '../components/index'

declare module 'vue' {
  export interface GlobalComponents {
    VaAlert: typeof VueAmazingUI.Alert
    VaAutoComplete: typeof VueAmazingUI.AutoComplete
    VaAvatar: typeof VueAmazingUI.Avatar
    VaBackTop: typeof VueAmazingUI.BackTop
    VaBadge: typeof VueAmazingUI.Badge
    VaBreadcrumb: typeof VueAmazingUI.Breadcrumb
    VaButton: typeof VueAmazingUI.Button
    VaCalendar: typeof VueAmazingUI.Calendar
    VaCard: typeof VueAmazingUI.Card
    VaCarousel: typeof VueAmazingUI.Carousel
    VaCascader: typeof VueAmazingUI.Cascader
    VaCheckbox: typeof VueAmazingUI.Checkbox
    VaCheckboxGroup: typeof VueAmazingUI.CheckboxGroup
    VaCol: typeof VueAmazingUI.Col
    VaCollapse: typeof VueAmazingUI.Collapse
    VaColorPicker: typeof VueAmazingUI.ColorPicker
    VaComment: typeof VueAmazingUI.Comment
    VaConfigProvider: typeof VueAmazingUI.ConfigProvider
    VaCountdown: typeof VueAmazingUI.Countdown
    VaDatePicker: typeof VueAmazingUI.DatePicker
    VaDescriptions: typeof VueAmazingUI.Descriptions
    VaDescriptionsItem: typeof VueAmazingUI.DescriptionsItem
    VaDialog: typeof VueAmazingUI.Dialog
    VaDialogProvider: typeof VueAmazingUI.DialogProvider
    VaDivider: typeof VueAmazingUI.Divider
    VaDrawer: typeof VueAmazingUI.Drawer
    VaDropdown: typeof VueAmazingUI.Dropdown
    VaDropdownButton: typeof VueAmazingUI.DropdownButton
    VaEllipsis: typeof VueAmazingUI.Ellipsis
    VaEmpty: typeof VueAmazingUI.Empty
    VaFlex: typeof VueAmazingUI.Flex
    VaFloatButton: typeof VueAmazingUI.FloatButton
    VaGradientText: typeof VueAmazingUI.GradientText
    VaHighlight: typeof VueAmazingUI.Highlight
    VaImage: typeof VueAmazingUI.Image
    VaInput: typeof VueAmazingUI.Input
    VaInputNumber: typeof VueAmazingUI.InputNumber
    VaInputSearch: typeof VueAmazingUI.InputSearch
    VaLayout: typeof VueAmazingUI.Layout
    VaLayoutContent: typeof VueAmazingUI.LayoutContent
    VaLayoutFooter: typeof VueAmazingUI.LayoutFooter
    VaLayoutHeader: typeof VueAmazingUI.LayoutHeader
    VaLayoutSider: typeof VueAmazingUI.LayoutSider
    VaList: typeof VueAmazingUI.List
    VaListItem: typeof VueAmazingUI.ListItem
    VaLoadingBar: typeof VueAmazingUI.LoadingBar
    VaLoadingBarProvider: typeof VueAmazingUI.LoadingBarProvider
    VaMenu: typeof VueAmazingUI.Menu
    VaMenuDivider: typeof VueAmazingUI.MenuDivider
    VaMenuItem: typeof VueAmazingUI.MenuItem
    VaMenuItemGroup: typeof VueAmazingUI.MenuItemGroup
    VaMenuSubMenu: typeof VueAmazingUI.MenuSubMenu
    VaMessage: typeof VueAmazingUI.Message
    VaMessageProvider: typeof VueAmazingUI.MessageProvider
    VaModal: typeof VueAmazingUI.Modal
    VaModalProvider: typeof VueAmazingUI.ModalProvider
    VaNotification: typeof VueAmazingUI.Notification
    VaNotificationProvider: typeof VueAmazingUI.NotificationProvider
    VaNumberAnimation: typeof VueAmazingUI.NumberAnimation
    VaPagination: typeof VueAmazingUI.Pagination
    VaPopconfirm: typeof VueAmazingUI.Popconfirm
    VaPopover: typeof VueAmazingUI.Popover
    VaProgress: typeof VueAmazingUI.Progress
    VaQRCode: typeof VueAmazingUI.QRCode
    VaRadio: typeof VueAmazingUI.Radio
    VaRadioButton: typeof VueAmazingUI.RadioButton
    VaRadioGroup: typeof VueAmazingUI.RadioGroup
    VaRate: typeof VueAmazingUI.Rate
    VaResult: typeof VueAmazingUI.Result
    VaRow: typeof VueAmazingUI.Row
    VaScrollbar: typeof VueAmazingUI.Scrollbar
    VaSegmented: typeof VueAmazingUI.Segmented
    VaSelect: typeof VueAmazingUI.Select
    VaSelectOptGroup: typeof VueAmazingUI.SelectOptGroup
    VaSelectOption: typeof VueAmazingUI.SelectOption
    VaSkeleton: typeof VueAmazingUI.Skeleton
    VaSlider: typeof VueAmazingUI.Slider
    VaSpace: typeof VueAmazingUI.Space
    VaSpin: typeof VueAmazingUI.Spin
    VaStatistic: typeof VueAmazingUI.Statistic
    VaSteps: typeof VueAmazingUI.Steps
    VaSwiper: typeof VueAmazingUI.Swiper
    VaSwitch: typeof VueAmazingUI.Switch
    VaTable: typeof VueAmazingUI.Table
    VaTabs: typeof VueAmazingUI.Tabs
    VaTabPane: typeof VueAmazingUI.TabPane
    VaTag: typeof VueAmazingUI.Tag
    VaCheckableTag: typeof VueAmazingUI.CheckableTag
    VaTextScroll: typeof VueAmazingUI.TextScroll
    VaTextarea: typeof VueAmazingUI.Textarea
    VaTimePicker: typeof VueAmazingUI.TimePicker
    VaTimeline: typeof VueAmazingUI.Timeline
    VaTimelineItem: typeof VueAmazingUI.TimelineItem
    VaTooltip: typeof VueAmazingUI.Tooltip
    VaUpload: typeof VueAmazingUI.Upload
    VaVideo: typeof VueAmazingUI.Video
    VaWaterfall: typeof VueAmazingUI.Waterfall
    VaWatermark: typeof VueAmazingUI.Watermark
  }
}
