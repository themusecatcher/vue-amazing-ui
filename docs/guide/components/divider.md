# 分割线 Divider

<GlobalElement />

_区隔内容的分割线_

## 何时使用

- 对不同章节的文本段落进行分割
- 对行内文字/链接进行分割

## 基本使用

<va-divider>Center Text</va-divider>
<va-divider border-style="dashed">Center Text</va-divider>

::: details Show Code

```vue
<template>
  <va-divider>Center Text</va-divider>
  <va-divider border-style="dashed">Center Text</va-divider>
</template>
```

:::

## 中间无文字

<va-divider />
<va-divider border-style="dashed" />

::: details Show Code

```vue
<template>
  <va-divider />
  <va-divider border-style="dashed" />
</template>
```

:::

## 指定文字位置

<va-divider>Center Text</va-divider>
<va-divider orientation="left">Left Text</va-divider>
<va-divider orientation="right">Right Text</va-divider>

::: details Show Code

```vue
<template>
  <va-divider>Center Text</va-divider>
  <va-divider orientation="left">Left Text</va-divider>
  <va-divider orientation="right">Right Text</va-divider>
</template>
```

:::

## 自定义文字边距

_文字居左(右)并距左(右)边 `120px`_

<va-divider orientation="left" :orientation-margin="120">Left Text</va-divider>
<va-divider orientation="right" :orientation-margin="120">Right Text</va-divider>

::: details Show Code

```vue
<template>
  <va-divider orientation="left" :orientation-margin="120">Left Text</va-divider>
  <va-divider orientation="right" :orientation-margin="120">Right Text</va-divider>
</template>
```

:::

## 垂直分割线

<div>
  Text
  <va-divider vertical />
  <a href="#">Link</a>
  <va-divider vertical />
  <a href="#">Link</a>
</div>

::: details Show Code

```vue
<template>
  <div>
    Text
    <va-divider vertical />
    <a href="#">Link</a>
    <va-divider vertical />
    <a href="#">Link</a>
  </div>
</template>
```

:::

## 自定义垂直线高度

<va-divider vertical :border-width="3" :height="60" />
<va-divider vertical :border-width="3" :height="60" border-style="dashed" />
<va-divider vertical :border-width="3" :height="60" border-style="dotted" />

::: details Show Code

```vue
<template>
  <va-divider vertical :border-width="3" :height="60" />
  <va-divider vertical :border-width="3" :height="60" border-style="dashed" />
  <va-divider vertical :border-width="3" :height="60" border-style="dotted" />
</template>
```

:::

## 自定义样式

<va-divider :border-width="3" border-color="orange" />
<va-divider :border-width="3" border-style="dashed" border-color="orange" />
<va-divider :border-width="3" border-style="dotted" border-color="orange" />
<va-flex style="height: 120px;">
  <va-divider vertical :border-width="3" border-color="orange" height="auto" />
  <va-divider vertical :border-width="3" border-style="dashed" border-color="orange" :height="120" />
  <va-divider vertical :border-width="3" border-style="dotted" border-color="orange" height="100%" />
</va-flex>

::: details Show Code

```vue
<template>
  <va-divider :border-width="3" border-color="orange" />
  <va-divider :border-width="3" border-style="dashed" border-color="orange" />
  <va-divider :border-width="3" border-style="dotted" border-color="orange" />
  <va-flex style="height: 120px;">
    <va-divider vertical :border-width="3" border-color="orange" height="auto" />
    <va-divider vertical :border-width="3" border-style="dashed" border-color="orange" :height="120" />
    <va-divider vertical :border-width="3" border-style="dotted" border-color="orange" height="100%" />
  </va-flex>
</template>
```

:::

## APIs

### Divider Props

| 名称 | 说明 | 类型 | 默认值 |
| :-- | :-- | :-- | :-- |
| orientation | 分割线标题的位置 | 'left' &#124; 'center' &#124; 'right' | 'center' |
| orientationMargin | 标题和最近 `left` / `right` 边框之间的距离，去除了分割线，同时 `orientation` 必须为 `left` 或 `right` | string &#124; number | undefined |
| borderWidth | 分割线宽度，单位 `px` | number | 1 |
| borderStyle | 分割线样式 | 'solid' &#124; 'dashed' &#124; 'dotted' &#124; 'double' &#124; 'groove' &#124; 'ridge' &#124; 'inset' &#124; 'outset' | 'solid' |
| borderColor | 分割线颜色，不传时取主题变量 `--va-border-split-color` | string | 'var(--va-border-split-color)' |
| vertical | 是否垂直分割 | boolean | false |
| height | 垂直分割线高度，仅当 `vertical: true` 时生效 | string &#124; number | '0.9em' |

## Slots

| 名称 | 说明 | 用法 |
| :-- | :-- | :-- |
| default | 自定义内容 | v-slot:default |
