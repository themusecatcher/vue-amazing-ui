<template>
  <div>
    <h1>{{ $route.name }} {{ $route.meta.title }}</h1>
    <h2 class="mt30 mb10">基本使用</h2>
    <va-space gap="small" vertical>
      <va-gradient-text>basic</va-gradient-text>
      <va-gradient-text type="info">info</va-gradient-text>
      <va-gradient-text type="success">success</va-gradient-text>
      <va-gradient-text type="warning">warning</va-gradient-text>
      <va-gradient-text type="error">error</va-gradient-text>
    </va-space>
    <h2 class="mt30 mb10">文字样式</h2>
    <va-space gap="small" vertical>
      <va-gradient-text type="info" :size="36" :weight="500">Live Forever</va-gradient-text>
      <va-gradient-text type="error" :size="36" :weight="600">Live Forever</va-gradient-text>
      <va-gradient-text type="warning" :size="24" :weight="700">Married with Children</va-gradient-text>
      <va-gradient-text type="success" :size="24" :weight="800">Back in the USSR</va-gradient-text>
    </va-space>
    <h2 class="mt30 mb10">自定义颜色</h2>
    <va-space gap="small" vertical>
      <va-gradient-text
        :size="24"
        :weight="500"
        :gradient="{
          from: 'rgb(85, 85, 85)',
          to: 'rgb(170, 170, 170)'
        }"
        >定制颜色</va-gradient-text
      >
      <va-gradient-text
        :size="24"
        :weight="500"
        :gradient="{
          deg: 180,
          from: 'rgb(85, 85, 85)',
          to: 'rgb(170, 170, 170)'
        }"
        >定制颜色</va-gradient-text
      >
      <va-gradient-text
        :size="28"
        :weight="500"
        :gradient="{
          deg: '90deg',
          from: '#09c8ce',
          to: '#eb2f96'
        }"
        >和标题一样的颜色</va-gradient-text
      >
      <va-gradient-text :size="24" :weight="500" gradient="linear-gradient(90deg, #1677ff 0%, lime 50%, #ff6900 100%)"
        >瞎写的颜色</va-gradient-text
      >
    </va-space>
  </div>
</template>
