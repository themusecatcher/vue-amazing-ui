组件令牌是**组件内部颜色变量的公开名字**（`--va-<组件>-*`），与全局令牌一样是普通的 `CSS` 自定义属性：直接写在任意祖先选择器上即生效，无需覆盖库内部类名，也不需要 `ConfigProvider`。

::: tip 组件级主色的支持范围
当前支持 `40` 个组件：`Alert` / `AutoComplete` / `BackTop` / `Badge` / `Button` / `Calendar` / `Carousel` / `Cascader` / `Checkbox` / `ColorPicker` / `DatePicker` / `FloatButton` / `GradientText` / `Image` / `Input` / `InputNumber` / `InputSearch` / `LoadingBar` / `Menu` / `Message` / `Modal` / `Notification` / `Pagination` / `Popconfirm` / `Progress` / `Radio` / `Select` / `Slider` / `Spin` / `Steps` / `Swiper` / `Switch` / `Table` / `Tabs` / `Tag` / `TextScroll` / `Textarea` / `TimePicker` / `Timeline` / `Upload`。写错组件名会在编译期报错。
:::

说明列标注「跟随组件主色」的令牌会随 `ConfigProvider` 的 `theme.components.<组件>.primaryColor` 自动派生，其余令牌用 `CSS` 直接覆盖。

### 成组覆盖

<br/>

同一个视觉元素的状态是**成组**的：只改常态会出现「悬停跳回默认色」，只改底色会出现
「文字不可读」。请整组覆盖，或改用 `ConfigProvider.seed` 让系统派生整套状态。

```css
/* 主色按钮：常态 / 悬停 / 按下 */
.my-zone {
  --va-button-primary-color: #18a058;
  --va-button-primary-color-hover: #36ad6a;
  --va-button-primary-color-active: #0c7a43;
}

/* 危险按钮：只覆盖常态即可，悬停 / 按下默认跟随常态色 */
.my-zone {
  --va-button-danger-color: #d03050;
}

/* 滑动输入条：轨道（已选 / 未选）各两态 */
.my-zone {
  --va-slider-track-color: #18a058;
  --va-slider-track-color-hover: #36ad6a;
  --va-slider-rail-color: #eef1f5;
  --va-slider-rail-color-hover: #e3e8ef;
}

/* 数值气泡：底色与文字色必须成对 */
.my-zone {
  --va-slider-tooltip-bg-color: #ffffff;
  --va-slider-tooltip-color: #333639;
}
```

### 变量清单

#### 按钮 Button

<br/>

传了 `color` 的实例会内联覆盖下面这些令牌（实例级，优先级最高）。`DropdownButton` 分割线跟随 `--va-button-primary-color-hover` / `--va-button-danger-color-hover`。

**主色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-button-primary-color` | 主按钮底色（常态）（跟随组件主色） | `var(--va-primary-color)` |
| `--va-button-primary-color-hover` | 主按钮底色（悬停）（跟随组件主色） | `var(--va-primary-color-hover)` |
| `--va-button-primary-color-active` | 主按钮底色（按下）（跟随组件主色） | `var(--va-primary-color-active)` |

**前景色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-button-solid-text-color` | 实色底上的文字色（`primary` / `danger` / `reverse` 共用）（跟随组件主色） | `var(--va-text-color-solid)` |

**危险色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-button-danger-color` | 危险按钮底色（常态） | `var(--va-error-color)` |
| `--va-button-danger-color-hover` | 危险按钮底色（悬停）；默认跟随常态色，只覆盖常态色时不会跳回全局红 | `var(--va-button-danger-color, var(--va-error-color))` |
| `--va-button-danger-color-active` | 危险按钮底色（按下）；默认跟随常态色 | `var(--va-button-danger-color, var(--va-error-color))` |

#### 滑动输入条 Slider

<br/>

**已选轨道**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-slider-track-color` | 已选轨道底色（常态）（跟随组件主色） | `var(--va-primary-border-color)` |
| `--va-slider-track-color-hover` | 已选轨道底色（悬停）（跟随组件主色） | `var(--va-primary-color)` |

**未选轨道**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-slider-rail-color` | 未选轨道底色（常态） | `var(--va-fill-color-1)` |
| `--va-slider-rail-color-hover` | 未选轨道底色（悬停） | `var(--va-fill-color-2)` |

**滑块**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-slider-handle-color` | 滑块圆点底色 | `var(--va-bg-elevated-color)` |
| `--va-slider-handle-shadow-color` | 滑块光环色（常态，常驻 `2px`）（跟随组件主色） | `var(--va-primary-border-color)` |
| `--va-slider-handle-shadow-color-hover-focus` | 滑块光环色（悬停 / 聚焦，放大到 `4px`）（跟随组件主色） | `var(--va-primary-color)` |

**刻度点**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-slider-dot-border-color` | 刻度点描边色（常态） | `var(--va-border-split-color)` |
| `--va-slider-dot-border-color-hover` | 刻度点描边色（悬停） | `var(--va-fill-color-2)` |
| `--va-slider-dot-color-active` | 刻度点描边色（激活态，跟随组件级主色）（跟随组件主色） | `var(--va-primary-border-color)` |

**数值气泡**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-slider-tooltip-bg-color` | 数值气泡底色 | `var(--va-bg-spotlight-color)` |
| `--va-slider-tooltip-color` | 数值气泡文字色；改底色时需同步覆盖，否则浅底白字不可读 | `var(--va-text-color-solid)` |

#### 导航菜单 Menu

<br/>

下表的「浅色 / 深色」指 `theme` 属性（独立皮肤），**与 `data-va-mode` 暗色模式无关**。深色皮肤的容器令牌默认取品牌色暗底并随主色派生；选中态令牌默认跟随组件主色；直接覆盖令牌优先于派生值。

**主色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-menu-primary-color` | 选中项文字 / 深色皮肤选中项底色 / 水平菜单下划线（跟随组件主色） | `var(--va-primary-color)` |
| `--va-menu-primary-palette` | 浅色皮肤选中项底色（深色皮肤改用 `--va-menu-primary-color`）（跟随组件主色） | `var(--va-primary-bg-color)` |
| `--va-menu-primary-text-color` | 浅色皮肤选中项文字 / 水平菜单下划线（跟随组件主色） | `var(--va-primary-text-color)` |

**容器**

| 名称 | 说明 | 默认值（浅色皮肤 / 深色皮肤） |
| :-- | :-- | :-- |
| `--va-menu-background` | 菜单根列表背景；弹出子菜单面板取 `--va-menu-popup-background`，不受它影响 | 浅色 `var(--va-bg-container-color)`<br>深色 `var(--va-bg-brand-dark-color, #001529)` |
| `--va-menu-popup-background` | 弹出子菜单（浮层面板）背景；深色皮肤与根列表同色 | 浅色 `var(--va-bg-elevated-color)`<br>深色 `var(--va-bg-brand-dark-color, #001529)` |
| `--va-menu-inline-submenu-background` | 内联子菜单（inline 展开的下一级列表）背景；深色皮肤比根列表再深一阶 | 浅色 `var(--va-fill-color-1)`<br>深色 `var(--va-bg-brand-dark-deep-color, #000c17)` |

**选中态**

| 名称 | 说明 | 默认值（浅色皮肤 / 深色皮肤） |
| :-- | :-- | :-- |
| `--va-menu-item-selected-background` | 选中项（含按下态）底色 | 浅色 `var(--va-primary-bg-color)`<br>深色 `var(--va-primary-color)` |
| `--va-menu-item-selected-color` | 选中项文字色 / 水平菜单下划线色 | 浅色 `var(--va-primary-text-color)`<br>深色 `#fff` |

#### 文字滚动 TextScroll

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-text-scroll-bg-color` | 滚动区域底色（横 / 纵两个变体共用） | `var(--va-bg-container-color)` |
| `--va-text-scroll-shadow-color` | 滚动区域外围阴影色（横 / 纵两个变体共用） | `var(--va-border-color)` |

#### 滚动条 Scrollbar

<br/>

**滚动条滑块**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-scrollbar-color` | 滚动条滑块底色（常态） | `var(--va-text-color-disabled)` |
| `--va-scrollbar-color-hover` | 滚动条滑块底色（悬停） | `var(--va-text-color-3)` |

#### 表格 Table

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-table-bg-color` | 表格容器 / 数据行 / 固定列底色 | `var(--va-bg-container-color)` |

**表头**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-table-header-bg-color` | 表头单元格底色（含排序列表头与固定列表头） | `var(--va-fill-color-4)` |

**底部**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-table-footer-bg-color` | 表格底部（分页区）底色 | `var(--va-fill-color-4)` |

**边框**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-table-border-color` | 单元格分隔线 / 外边框 / 固定列滚动阴影；另作可排序表头底与可排序行悬停底（改浅会连带变亮这两处底色） | `var(--va-border-split-color)` |

#### 卡片 Card

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-card-bg-color` | 卡片底色 | `var(--va-bg-container-color)` |

**边框**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-card-border-color` | 卡片外边框与标题分割线 | `var(--va-border-split-color)` |

#### 警告提示 Alert

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-alert-bg-color` | 默认态提示框底色（语义态用 --va-{success,warning,error,info}-* 控制） | `var(--va-fill-color-1)` |

**边框**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-alert-border-color` | 默认态提示框边框（语义态用 --va-{success,warning,error,info}-border-color 控制） | `var(--va-border-color)` |

#### 输入框 Input

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-input-bg-color` | 输入框底色（含自动填充背景） | `var(--va-bg-container-color)` |

**边框**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-input-border-color` | 输入框常态边框（聚焦 / 悬停仍由主色派生） | `var(--va-border-color)` |

**前景色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-input-text-color` | 输入文字与光标颜色 | `var(--va-text-color-1)` |
| `--va-input-placeholder-color` | 占位符文字颜色 | `var(--va-text-color-disabled)` |

#### 文本域 Textarea

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-textarea-bg-color` | 文本域底色（含自动填充背景） | `var(--va-bg-container-color)` |

**边框**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-textarea-border-color` | 文本域常态边框（聚焦 / 悬停仍由主色派生） | `var(--va-border-color)` |

**前景色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-textarea-text-color` | 输入文字与光标颜色 | `var(--va-text-color-1)` |
| `--va-textarea-placeholder-color` | 占位符文字颜色 | `var(--va-text-color-disabled)` |

#### 模态框 Modal

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-modal-bg-color` | 弹窗内容区底色 | `var(--va-bg-elevated-color)` |

**前景色**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-modal-title-color` | 弹窗标题颜色 | `var(--va-text-color-1)` |
| `--va-modal-text-color` | 弹窗正文颜色 | `var(--va-text-color-1)` |

#### 抽屉 Drawer

<br/>

**容器**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-drawer-bg-color` | 抽屉面板底色 | `var(--va-bg-elevated-color)` |

**边框**

| 名称 | 说明 | 默认值 |
| :-- | :-- | :-- |
| `--va-drawer-header-border-color` | 抽屉头部与内容区之间的分割线 | `var(--va-border-split-color)` |
| `--va-drawer-footer-border-color` | 抽屉底部操作区上方的分割线 | `var(--va-border-split-color)` |

### 已知限制

- **浮层不继承祖先手写的变量**：`Teleport` 到 `body` 的浮层只带 `ConfigProvider` 下发的变量，祖先上通过 `style` / 类覆盖的 `--va-*` 与组件令牌不会带进去，受影响的有 `Modal` / `Drawer`、`Menu` 弹出子菜单、`Popconfirm` 内按钮及其它浮层内组件。需要时改用 `ConfigProvider.theme`，或把覆盖写在 `<html>` / `body` / 浮层承载层上（组件令牌可写 `wrapClass` / `wrapStyle` 或组件 `style`，覆盖 Provider 内联变量须用内联样式）。`Menu` 的 `inline` 模式与 `Scrollbar` 的非浮层用法不受影响。
- **`--va-menu-background` 只改根列表背景**：弹出面板底色由 `--va-menu-popup-background` 控制、内联子菜单底色由 `--va-menu-inline-submenu-background` 控制。
- **`disabled` 态不受组件令牌影响**：禁用态统一走中性令牌。
- **`Button` 的 `danger` 默认为单档**：常态 / 悬停 / 按下默认同色；可只覆盖常态色（悬停 / 按下跟随）。
- `--va-scrollbar-width` 是**全局运行时变量**（页面滚动锁定时由库写入 `<html>`），不属于组件令牌，也不跟随主题派生。

### 契约说明

- 本清单**按需扩展**，不代表组件全覆盖：其余组件的配色用全局令牌 / `props` / 作用域 `seed`；
- 组件其它内部变量（尺寸、层级、`Tag` 色板、深色皮肤色板等）是私有实现，不在本节列出；
- 令牌名在 minor 版本内保持稳定，重命名按 major 处理。
