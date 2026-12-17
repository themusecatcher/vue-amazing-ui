import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitepress'
// 从 vitepress 取 Plugin（其内置 vite 5 的类型），避免与根依赖 vite 7 的 Plugin 类型冲突
import type { Plugin } from 'vitepress'

// 主题自定义配置项的类型扩充：docs/ 不在任何 tsconfig 的 include 中，
// 故在 config.ts 这个模块内扩充（而非全局 .d.ts，后者会覆盖 vitepress 原有类型）
declare module 'vitepress' {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- 扩充 vitepress 既有类型必须沿用其 DefaultTheme 命名空间
  namespace DefaultTheme {
    interface Config {
      version?: string
    }
  }
}

/** 目录下最新文件的 mtime（含子目录），用于判断 dist 产物是否落后于组件源码 */
function newestMtime(dir: string): number {
  let newest = 0
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue
    const full = resolve(dir, entry.name)
    newest = Math.max(newest, entry.isDirectory() ? newestMtime(full) : statSync(full).mtimeMs)
  }
  return newest
}

// 文档站统一从构建产物 dist 引入组件库（demo 说明符仍写作 'vue-amazing-ui'，展示真实用法）。
// 项目根 vite.config.ts 的同名 alias 指向源码出口（供 pnpm dev 演示环境热更新），
// 故用 enforce: 'pre' 的 resolveId 钩子先行拦截，使 docs 站解析到 dist 而非源码。
function docsResolveLibraryToDist(): Plugin {
  const distEntry = fileURLToPath(new URL('../../dist/index.js', import.meta.url))
  const componentsDir = fileURLToPath(new URL('../../components', import.meta.url))
  return {
    name: 'docs-resolve-library-to-dist',
    enforce: 'pre',
    resolveId(source) {
      return source === 'vue-amazing-ui' ? distEntry : null
    },
    // 只在 dev 启动时提示：dist 落后于源码时 demo 会静默跑旧实现（新增字段渲染为空白），
    // 这类失真不会报错，只能靠时间戳兜底 —— 否则改完源码刷新页面只会看到「数据没了」
    configResolved(config) {
      if (config.command !== 'serve' || !existsSync(distEntry)) return
      try {
        if (newestMtime(componentsDir) > statSync(distEntry).mtimeMs) {
          console.warn(
            '[docs] dist 产物早于组件源码：文档站 demo 跑的是 dist，源码的新改动不会生效。' +
              '请先执行 `pnpm build:dist`（或 `pnpm build`），再重启 docs:dev。'
          )
        }
      } catch (error) {
        console.warn('[docs] 检查 dist 产物时间戳失败', error)
      }
    }
  }
}

// 组件库版本号（文档站展示的单一可信源）：构建期读取根 package.json。
// 文档站 demo 经下方的 docsResolveLibraryToDist 跑同一份 dist 产物，二者在同一次 pnpm build 中生成，故版本一致
const pkg = JSON.parse(readFileSync(fileURLToPath(new URL('../../package.json', import.meta.url)), 'utf-8')) as {
  version: string
}

// 文档站对外地址（GitHub Pages）。社交卡片（Open Graph / Twitter Card）要求绝对地址
const SITE_URL = 'https://themusecatcher.github.io/vue-amazing-ui/'
const OG_IMAGE_URL = `${SITE_URL}og-image.png`

// 组件文档在 H1 后统一写有一行斜体说明（如 `_按钮用于开始一个即时操作_`），取它作为页面描述。
// 页面级 description 会同时用于 <meta name="description"> 与社交卡片的 og:description
function extractPageSummary(filePath: string): string | undefined {
  let raw = ''
  try {
    raw = readFileSync(filePath, 'utf-8')
  } catch {
    // 仅虚拟页面（如 404）没有真实文件，取不到就回退站点描述
    return undefined
  }
  // 只看正文前言（首个二级标题之前），避开正文里零散的斜体行
  const intro = raw.replace(/^---[\s\S]*?\n---\n/, '').split(/^## /m)[0] ?? ''
  const summaryLine = intro.split('\n').find((line) => /^_[^_].*_$/.test(line.trim()))
  if (!summaryLine) return undefined
  return (
    summaryLine
      .trim()
      .replace(/^_|_$/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/`/g, '')
      // 描述最终写成 <meta content="..."> / og:description 的纯文本，去掉行内强调与 HTML 标签
      .replace(/\*\*/g, '')
      .replace(/<[^>]+>/g, '')
      .trim()
  )
}

export default defineConfig({
  vite: {
    plugins: [docsResolveLibraryToDist()]
  },

  title: `Vue Amazing UI`,
  description: 'Amazing UI 组件库',
  base: '/vue-amazing-ui/',
  // 生成型片段的存放目录：只被页面 include，不单独成页
  srcExclude: ['guide/parts/**'],

  head: [
    // 网站图标
    ['link', { rel: 'icon', href: '/vue-amazing-ui/amazing-icon.svg' }],
    // 社交分享卡片：图片类字段各页一致，写在站点级 head；标题/描述/链接随页面变化，见 transformHead
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Vue Amazing UI' }],
    ['meta', { property: 'og:image', content: OG_IMAGE_URL }],
    ['meta', { property: 'og:image:type', content: 'image/png' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Vue Amazing UI — Vue 3 + TypeScript + Vite 组件库' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    // 卡片协议沿用 twitter: 前缀，X 更名后未改（不存在 x:card，改写会失效）
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: OG_IMAGE_URL }],
    ['meta', { name: 'twitter:image:alt', content: 'Vue Amazing UI — Vue 3 + TypeScript + Vite 组件库' }]
  ],

  // 页面级描述：frontmatter 手写优先，缺省时从文档正文提取，都取不到则由 VitePress 回退站点描述
  transformPageData(pageData, { siteConfig }) {
    if (pageData.frontmatter?.description || !pageData.filePath) return
    // pageData.filePath 是相对 srcDir 的路径（如 'guide/components/button.md'）
    const summary = extractPageSummary(resolve(siteConfig.srcDir, pageData.filePath))
    if (summary) return { description: summary }
  },

  // 页面级分享信息：站点级 head 会把同一份标题/链接注入所有页面，分享子页面时会显示首页卡片，
  // 故按页面生成 og:title / og:description / og:url
  transformHead({ pageData, title, description }) {
    // relativePath: 'index.md' → ''；'guide/components/button.md' → 'guide/components/button.html'
    const pagePath = (pageData.relativePath ?? 'index.md').replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')
    return [
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: `${SITE_URL}${pagePath}` }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }]
    ]
  },

  appearance: true, // 默认 true，设为 false 则无法切换 dark/light 主题，可选 'dark' true false
  markdown: {
    lineNumbers: false // 是否显示行数，默认 false
  },
  themeConfig: {
    logo: '/amazing-icon.svg',

    // 自定义主题配置：版本号由 theme/components/VersionBadge.vue 经 useData().theme.version 读取
    version: pkg.version,

    editLink: {
      pattern: 'https://github.com/themusecatcher/vue-amazing-ui/tree/main/docs/:path',
      text: '在 GitHub 上编辑此页面' // Edit this page on GitHub
    },

    // lastUpdated: true, // 最后更新时间戳
    lastUpdated: {
      text: '最后更新于', // Last updated
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium'
      }
    },

    // 默认支持icon包括：'discord'|'facebook'|'github'|'instagram'|'linkedin'|'mastodon'|'slack'|'twitter'|'youtube'
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/themusecatcher/vue-amazing-ui',
        ariaLabel: 'GitHub 仓库'
      },
      {
        icon: 'npm',
        link: 'https://www.npmjs.com/package/vue-amazing-ui',
        ariaLabel: 'npm 包'
      }
    ],

    // search: { // vitepress 内置 search
    //   provider: 'local'
    // },

    algolia: {
      // algolia 搜索服务 与 内置 search 可二选一
      appId: 'SHDNEYGA8Z',
      apiKey: '91419401b0b0efd31b610e54e5b97249',
      indexName: 'vue-amazing-ui'
    },

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2023-present the Muse Catcher'
    },

    nav: [
      { text: '🔥 组件', link: '/guide/features', activeMatch: '/guide/' },
      { text: '🛠️ 工具', link: '/utils/getting-started', activeMatch: '/utils/' },
      { text: '✨ 赞助', link: '/sponsor/charge', activeMatch: '/sponsor/' },
      {
        text: '🔗 链接',
        items: [
          { text: 'GitHub', link: 'https://github.com/themusecatcher' },
          { text: 'CSDN', link: 'https://themusecatcher.blog.csdn.net' },
          { text: 'AI Coding Kit', link: 'https://themusecatcher.github.io/ai-coding-kit/' },
          { text: 'Front-end Notes', link: 'https://themusecatcher.github.io/front-end-notes/' },
          {
            items: [
              {
                text: 'Vue',
                link: 'https://cn.vuejs.org/'
              },
              {
                text: 'TypeScript',
                link: 'https://ts.nodejs.cn/docs/'
              },
              {
                text: 'Vite',
                link: 'https://cn.vitejs.dev/'
              },
              {
                text: 'Less',
                link: 'https://less.bootcss.com/'
              },
              {
                text: 'VitePress',
                link: 'https://vitepress.dev/'
              },
              {
                text: 'Markdown',
                link: 'https://markdown.com.cn/'
              }
            ]
          }
        ]
      }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指引',
          items: [
            {
              text: '特性',
              link: '/guide/features'
            },
            {
              text: '快速上手',
              link: '/guide/getting-started'
            },
            {
              text: '按需引入',
              link: '/guide/import-on-demand'
            },
            {
              text: '定制主题',
              link: '/guide/customize-theme'
            },
            {
              text: '升级到 V4',
              link: '/guide/namespace-migration'
            },
            {
              text: '更新日志',
              link: '/guide/changelog'
            }
          ]
        },
        {
          text: '组件',
          items: [
            {
              text: '警告提示 Alert',
              link: '/guide/components/alert'
            },
            {
              text: '自动完成 AutoComplete',
              link: '/guide/components/auto-complete'
            },
            {
              text: '头像 Avatar',
              link: '/guide/components/avatar'
            },
            {
              text: '回到顶部 BackTop',
              link: '/guide/components/back-top'
            },
            {
              text: '徽标 Badge',
              link: '/guide/components/badge'
            },
            {
              text: '面包屑 Breadcrumb',
              link: '/guide/components/breadcrumb'
            },
            {
              text: '按钮 Button',
              link: '/guide/components/button'
            },
            {
              text: '日历 Calendar',
              link: '/guide/components/calendar'
            },
            {
              text: '卡片 Card',
              link: '/guide/components/card'
            },
            {
              text: '轮播图 Carousel',
              link: '/guide/components/carousel'
            },
            {
              text: '级联选择 Cascader',
              link: '/guide/components/cascader'
            },
            {
              text: '复选框 Checkbox',
              link: '/guide/components/checkbox'
            },
            {
              text: '折叠面板 Collapse',
              link: '/guide/components/collapse'
            },
            {
              text: '颜色选择器 ColorPicker',
              link: '/guide/components/color-picker'
            },
            {
              text: '评论 Comment',
              link: '/guide/components/comment'
            },
            {
              text: '全局化配置 ConfigProvider',
              link: '/guide/components/config-provider'
            },
            {
              text: '倒计时 Countdown',
              link: '/guide/components/countdown'
            },
            {
              text: '日期选择器 DatePicker',
              link: '/guide/components/date-picker'
            },
            {
              text: '描述列表 Descriptions',
              link: '/guide/components/descriptions'
            },
            {
              text: '对话框 Dialog',
              link: '/guide/components/dialog'
            },
            {
              text: '分割线 Divider',
              link: '/guide/components/divider'
            },
            {
              text: '抽屉 Drawer',
              link: '/guide/components/drawer'
            },
            {
              text: '下拉菜单 Dropdown',
              link: '/guide/components/dropdown'
            },
            {
              text: '文本省略 Ellipsis',
              link: '/guide/components/ellipsis'
            },
            {
              text: '空状态 Empty',
              link: '/guide/components/empty'
            },
            {
              text: '弹性布局 Flex',
              link: '/guide/components/flex'
            },
            {
              text: '浮动按钮 FloatButton',
              link: '/guide/components/float-button'
            },
            {
              text: '渐变文字 GradientText',
              link: '/guide/components/gradient-text'
            },
            {
              text: '栅格 Grid',
              link: '/guide/components/grid'
            },
            {
              text: '高亮文本 Highlight',
              link: '/guide/components/highlight'
            },
            {
              text: '图片 Image',
              link: '/guide/components/image'
            },
            {
              text: '输入框 Input',
              link: '/guide/components/input'
            },
            {
              text: '数字输入框 InputNumber',
              link: '/guide/components/input-number'
            },
            {
              text: '搜索框 InputSearch',
              link: '/guide/components/input-search'
            },
            {
              text: '布局 Layout',
              link: '/guide/components/layout'
            },
            {
              text: '列表 List',
              link: '/guide/components/list'
            },
            {
              text: '加载条 LoadingBar',
              link: '/guide/components/loading-bar'
            },
            {
              text: '导航菜单 Menu',
              link: '/guide/components/menu'
            },
            {
              text: '全局提示 Message',
              link: '/guide/components/message'
            },
            {
              text: '模态框 Modal',
              link: '/guide/components/modal'
            },
            {
              text: '通知提醒 Notification',
              link: '/guide/components/notification'
            },
            {
              text: '数值动画 NumberAnimation',
              link: '/guide/components/number-animation'
            },
            {
              text: '分页 Pagination',
              link: '/guide/components/pagination'
            },
            {
              text: '弹出确认 Popconfirm',
              link: '/guide/components/popconfirm'
            },
            {
              text: '气泡卡片 Popover',
              link: '/guide/components/popover'
            },
            {
              text: '进度条 Progress',
              link: '/guide/components/progress'
            },
            {
              text: '二维码 QRCode',
              link: '/guide/components/qr-code'
            },
            {
              text: '单选框 Radio',
              link: '/guide/components/radio'
            },
            {
              text: '评分 Rate',
              link: '/guide/components/rate'
            },
            {
              text: '结果 Result',
              link: '/guide/components/result'
            },
            {
              text: '滚动条 Scrollbar',
              link: '/guide/components/scrollbar'
            },
            {
              text: '分段控制器 Segmented',
              link: '/guide/components/segmented'
            },
            {
              text: '选择器 Select',
              link: '/guide/components/select'
            },
            {
              text: '骨架屏 Skeleton',
              link: '/guide/components/skeleton'
            },
            {
              text: '滑动输入条 Slider',
              link: '/guide/components/slider'
            },
            {
              text: '间距 Space',
              link: '/guide/components/space'
            },
            {
              text: '加载中 Spin',
              link: '/guide/components/spin'
            },
            {
              text: '统计数值 Statistic',
              link: '/guide/components/statistic'
            },
            {
              text: '步骤条 Steps',
              link: '/guide/components/steps'
            },
            {
              text: '触摸滑动 Swiper',
              link: '/guide/components/swiper'
            },
            {
              text: '开关 Switch',
              link: '/guide/components/switch'
            },
            {
              text: '表格 Table',
              link: '/guide/components/table'
            },
            {
              text: '标签页 Tabs',
              link: '/guide/components/tabs'
            },
            {
              text: '标签 Tag',
              link: '/guide/components/tag'
            },
            {
              text: '文字滚动 TextScroll',
              link: '/guide/components/text-scroll'
            },
            {
              text: '文本域 Textarea',
              link: '/guide/components/textarea'
            },
            {
              text: '时间选择器 TimePicker',
              link: '/guide/components/time-picker'
            },
            {
              text: '时间轴 Timeline',
              link: '/guide/components/timeline'
            },
            {
              text: '文字提示 Tooltip',
              link: '/guide/components/tooltip'
            },
            {
              text: '上传 Upload',
              link: '/guide/components/upload'
            },
            {
              text: '播放器 Video',
              link: '/guide/components/video'
            },
            {
              text: '瀑布流 Waterfall',
              link: '/guide/components/waterfall'
            },
            {
              text: '水印 Watermark',
              link: '/guide/components/watermark'
            }
          ]
        }
      ],
      '/utils/': [
        {
          text: '指引',
          items: [
            {
              text: '快速上手',
              link: '/utils/getting-started'
            }
          ]
        },
        {
          text: '工具',
          items: [
            {
              text: 'dateFormat 日期格式化',
              link: '/utils/functions/date-format'
            },
            {
              text: 'formatNumber 数字格式化',
              link: '/utils/functions/format-number'
            },
            {
              text: 'throttle 节流',
              link: '/utils/functions/throttle'
            },
            {
              text: 'debounce 防抖',
              link: '/utils/functions/debounce'
            },
            {
              text: 'transition 过渡',
              link: '/utils/functions/transition'
            },
            {
              text: 'add 加法',
              link: '/utils/functions/add'
            },
            {
              text: 'downloadFile 下载文件',
              link: '/utils/functions/download-file'
            },
            {
              text: 'useEventListener 事件监听',
              link: '/utils/functions/use-event-listener'
            },
            {
              text: 'useMutationObserver DOM监听',
              link: '/utils/functions/use-mutation-observer'
            },
            {
              text: 'useScroll 滚动监测',
              link: '/utils/functions/use-scroll'
            },
            {
              text: 'useFps 刷新率',
              link: '/utils/functions/use-fps'
            },
            {
              text: 'useMediaQuery 媒体查询',
              link: '/utils/functions/use-media-query'
            },
            {
              text: 'useResizeObserver 监听DOM尺寸',
              link: '/utils/functions/use-resize-observer'
            },
            {
              text: 'useSlotsExist 监听插槽存在',
              link: '/utils/functions/use-slots-exist'
            },
            {
              text: 'useOptionsSupported 是否支持事件监听器选项',
              link: '/utils/functions/use-options-supported'
            },
            {
              text: 'getScrollParent 查找可滚动父元素',
              link: '/utils/functions/get-scroll-parent'
            },
            {
              text: 'useScrollParent 滚动感知',
              link: '/utils/functions/use-scroll-parent'
            }
          ]
        }
      ],
      '/sponsor/': [
        {
          text: '赞助',
          items: [
            {
              text: '✨ 成为赞助者',
              link: '/sponsor/charge'
            }
          ]
        }
      ]
    }
  }
})
