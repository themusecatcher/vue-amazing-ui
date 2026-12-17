<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-divider>Center Text</va-divider>
    <va-divider border-style="dashed">Center Text</va-divider>
    <h2 class="mt30 mb10">中间无文字</h2>
    <va-divider />
    <va-divider border-style="dashed" />
    <h2 class="mt30 mb10">指定文字位置</h2>
    <va-divider>Center Text</va-divider>
    <va-divider orientation="left">Left Text</va-divider>
    <va-divider orientation="right">Right Text</va-divider>
    <h2 class="mt30 mb10">自定义文字边距</h2>
    <p class="mb10">文字居左(右)并距左(右)边 <code>120px</code></p>
    <va-divider orientation="left" :orientation-margin="120">Left Text</va-divider>
    <va-divider orientation="right" :orientation-margin="120">Right Text</va-divider>
    <h2 class="mt30 mb10">垂直分割线</h2>
    <div>
      Text
      <va-divider vertical />
      <a href="#">Link</a>
      <va-divider vertical />
      <a href="#">Link</a>
    </div>
    <h2 class="mt30 mb10">自定义垂直线高度</h2>
    <va-divider vertical :border-width="3" :height="60" />
    <va-divider vertical :border-width="3" :height="60" border-style="dashed" />
    <va-divider vertical :border-width="3" :height="60" border-style="dotted" />
    <h2 class="mt30 mb10">自定义样式</h2>
    <va-divider :border-width="3" border-color="orange" />
    <va-divider :border-width="3" border-style="dashed" border-color="orange" />
    <va-divider :border-width="3" border-style="dotted" border-color="orange" />
    <va-flex style="height: 120px">
      <va-divider vertical :border-width="3" border-color="orange" height="auto" />
      <va-divider vertical :border-width="3" border-style="dashed" border-color="orange" :height="120" />
      <va-divider vertical :border-width="3" border-style="dotted" border-color="orange" height="100%" />
    </va-flex>
  </div>
</template>
