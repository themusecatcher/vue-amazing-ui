import { readFileSync, readdirSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { describe, it, expect, expectTypeOf } from 'vitest'
import { VueAmazingUIResolver } from 'components/utils/resolver'
import type { VueAmazingUIResolverOptions } from 'components/utils/resolver'
import { componentsMap, styleSources, stylelessComponents } from 'components/utils/style-deps'
import type { ComponentName } from 'components/utils/style-deps'
import { toKebabPascalName } from 'components/utils/type'

/**
 * 按需引入 resolver 的回归防护（每组件一个样式入口）
 *
 * 背景：resolver 现在只回答一个问题「该组件的样式入口在哪」——返回**单条**
 * `es|lib/<dir>/style/index.{js,cjs}`。入口内部的 CSS 顺序（global → 自身 → 依赖 → vendor）由构建期
 * build/generate-style-entries.ts 依据 components/utils/style-deps.ts 固化，其断言集见
 * tests/generate-style-entries.spec.ts（原先「依赖是否注入齐全」的多条 CSS 列表断言已迁移到那里）。
 *
 * 本文件保留两类职责：
 *   1. 入口路径本身：无样式组件、Provider / 子组件的样式来源、嵌套目录、cjs 形态、未收录组件；
 *   2. 全量合法性扫描 + 无 `<style>` 块 SFC 的登记完整性 —— 表写错 / 漏登记时在此暴露。
 */
function sideEffectsOf(name: string, options?: VueAmazingUIResolverOptions): string[] {
  return VueAmazingUIResolver(options).resolve(name)?.sideEffects ?? []
}

/** 运行时校验用例：绕过编译期字面量约束，模拟 JS 消费方传入任意非法值 */
function resolveWithRawPrefix(prefix: unknown) {
  return VueAmazingUIResolver({ prefix } as VueAmazingUIResolverOptions<string>)
}

/** 递归收集目录下所有 SFC 的绝对路径 */
function collectVueFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      return collectVueFiles(fullPath)
    }
    return entry.name.endsWith('.vue') ? [fullPath] : []
  })
}
/** 从 components/components.ts 源码解析公开的运行时导出名（排除 export type），用于与登记名做差集 */
function parseExportedComponentNames(): string[] {
  const source = readFileSync(resolve(process.cwd(), 'components/components.ts'), 'utf-8')
  const names: string[] = []
  for (const line of source.split('\n')) {
    if (/^export type/.test(line)) {
      continue
    }
    const def = line.match(/export \{ default as ([A-Za-z0-9]+)/)
    if (def) {
      names.push(def[1])
    }
    const named = line.match(/^export \{ ([^}]+) \} from/)
    if (named) {
      named[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((n) => {
          const alias = n.match(/default as ([A-Za-z0-9]+)/)
          names.push(alias ? alias[1] : n)
        })
    }
  }
  return names
}

describe('resolver - 样式入口路径', () => {
  it('已知组件返回单条样式入口', () => {
    expect(sideEffectsOf('VaButton')).toEqual(['vue-amazing-ui/es/button/style/index.js'])
  })

  it('cjs 选项下入口指向 lib 的 .cjs 文件', () => {
    expect(sideEffectsOf('VaButton', { cjs: true })).toEqual(['vue-amazing-ui/lib/button/style/index.cjs'])
  })

  it.each(['VaConfigProvider', 'VaHighlight', 'VaNumberAnimation', 'VaWatermark'])('%s 不应引入任何样式', (name) => {
    expect(sideEffectsOf(name)).toEqual([])
  })

  it('Provider 复用底层组件的入口目录，不出现自身目录', () => {
    expect(sideEffectsOf('VaMessageProvider')).toEqual(['vue-amazing-ui/es/message/style/index.js'])
    expect(sideEffectsOf('VaNotificationProvider')).toEqual(['vue-amazing-ui/es/notification/style/index.js'])
    expect(sideEffectsOf('VaModalProvider')).toEqual(['vue-amazing-ui/es/modal/style/index.js'])
    expect(sideEffectsOf('VaDialogProvider')).toEqual(['vue-amazing-ui/es/dialog/style/index.js'])
    expect(sideEffectsOf('VaLoadingBarProvider')).toEqual(['vue-amazing-ui/es/loading-bar/style/index.js'])
  })

  it('子组件样式来源落在父组件目录下', () => {
    expect(sideEffectsOf('VaDescriptionsItem')).toEqual(['vue-amazing-ui/es/descriptions/style/index.js'])
  })

  it('嵌套目录组件的入口路径正确', () => {
    expect(sideEffectsOf('VaRow')).toEqual(['vue-amazing-ui/es/grid/row/style/index.js'])
    expect(sideEffectsOf('VaCol')).toEqual(['vue-amazing-ui/es/grid/col/style/index.js'])
    expect(sideEffectsOf('VaListItem')).toEqual(['vue-amazing-ui/es/list/list-item/style/index.js'])
  })

  it('五个命令式 Provider 均应能被解析', () => {
    ;['MessageProvider', 'NotificationProvider', 'ModalProvider', 'DialogProvider', 'LoadingBarProvider'].forEach(
      (name) => {
        const result = VueAmazingUIResolver().resolve(`Va${name}`)
        expect(result, `${name} 应能被 resolver 解析`).toBeDefined()
        expect(result?.from).toBe('vue-amazing-ui')
        expect(result?.name).toBe(name)
      }
    )
  })

  it('未收录组件应返回 undefined，交由其它 resolver 处理', () => {
    expect(VueAmazingUIResolver().resolve('NotExistComponent')).toBeUndefined()
    expect(VueAmazingUIResolver().resolve('VaNotExistComponent')).toBeUndefined()
  })

  it('不带 Va 前缀的旧组件名不命中（不保留兼容回退）', () => {
    ;['Button', 'Space', 'MessageProvider', 'Popup'].forEach((name) => {
      expect(VueAmazingUIResolver().resolve(name), `${name} 不应被 resolver 解析`).toBeUndefined()
    })
  })

  // 注意：`componentsMap` 收录的是「样式入口可解析」的全部名字，其中内部浮层宿主 `Popup` 为给
  // `componentDependencies` 提供样式来源而保留，但**未从 `components/components.ts` 导出**。
  // 因此在模板中直接写 `<VaPopup>` 时 resolver 仍会返回结果，消费方会得到
  // 「does not provide an export named …」的构建期报错 —— 未公开的内部组件本就不该被使用者书写，报错越早越明确。
  it('未公开的内部浮层宿主仍保留样式来源解析', () => {
    expect(VueAmazingUIResolver().resolve('VaPopup')?.sideEffects).toEqual(['vue-amazing-ui/es/popup/style/index.js'])
  })

  it('默认前缀命中时返回短导出名而非标签名', () => {
    expect(VueAmazingUIResolver().resolve('VaButton')).toEqual({
      name: 'Button',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/button/style/index.js']
    })
  })

  it('连续大写缩写组件（QRCode）经 kebab 解析出的 VaQrCode 仍返回真实导出名 QRCode', () => {
    expect(VueAmazingUIResolver().resolve('VaQrCode')).toEqual({
      name: 'QRCode',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/qr-code/style/index.js']
    })
    expect(VueAmazingUIResolver().resolve('VaQRCode')?.name).toBe('QRCode')
  })
})

describe('resolver - 可配置标签前缀（小写单词/连字符规范）', () => {
  it('省略或 undefined 回退默认 va，与显式 va 解析结果一致', () => {
    const resolvers = [
      VueAmazingUIResolver(),
      VueAmazingUIResolver({ prefix: undefined }),
      VueAmazingUIResolver({ prefix: 'va' })
    ]
    resolvers.forEach((resolver) => {
      expect(resolver.resolve('VaButton')).toEqual({
        name: 'Button',
        from: 'vue-amazing-ui',
        sideEffects: ['vue-amazing-ui/es/button/style/index.js']
      })
      expect(resolver.resolve('VaQrCode')).toEqual({
        name: 'QRCode',
        from: 'vue-amazing-ui',
        sideEffects: ['vue-amazing-ui/es/qr-code/style/index.js']
      })
      expect(resolver.resolve('VaQRCode')).toEqual({
        name: 'QRCode',
        from: 'vue-amazing-ui',
        sideEffects: ['vue-amazing-ui/es/qr-code/style/index.js']
      })
    })
  })

  it('my 前缀解析 MyButton 与缩写组件 MyQrCode', () => {
    const resolver = VueAmazingUIResolver({ prefix: 'my' })
    expect(resolver.resolve('MyButton')).toEqual({
      name: 'Button',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/button/style/index.js']
    })
    expect(resolver.resolve('MyQrCode')).toEqual({
      name: 'QRCode',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/qr-code/style/index.js']
    })
    expect(resolver.resolve('MyQRCode')?.name).toBe('QRCode')
  })

  it('my-va 多词前缀派生 MyVa，解析 MyVaButton / MyVaQrCode / MyVaQRCode', () => {
    const resolver = VueAmazingUIResolver({ prefix: 'my-va' })
    expect(resolver.resolve('MyVaButton')).toEqual({
      name: 'Button',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/button/style/index.js']
    })
    expect(resolver.resolve('MyVaQrCode')?.name).toBe('QRCode')
    expect(resolver.resolve('MyVaQRCode')).toEqual({
      name: 'QRCode',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/qr-code/style/index.js']
    })
  })

  it('acme-ui 多词前缀派生 AcmeUi', () => {
    const resolver = VueAmazingUIResolver({ prefix: 'acme-ui' })
    expect(resolver.resolve('AcmeUiButton')?.name).toBe('Button')
    expect(resolver.resolve('AcmeuiButton')).toBeUndefined()
  })

  it('va2 前缀派生 Va2', () => {
    expect(VueAmazingUIResolver({ prefix: 'va2' }).resolve('Va2Button')?.name).toBe('Button')
  })

  it('非法 prefix 在创建 resolver 时抛出 TypeError，错误信息包含原值与合法示例', () => {
    const invalidPrefixes: unknown[] = [
      '',
      '   ',
      'Va',
      'VA',
      'MY',
      'my_va',
      'my va',
      'my--va',
      '-va',
      'va-',
      '2va',
      123,
      null
    ]
    invalidPrefixes.forEach((prefix) => {
      const raw = typeof prefix === 'string' ? JSON.stringify(prefix) : String(prefix)
      const expected = `[vue-amazing-ui] Invalid resolver prefix ${raw}: prefix must be lowercase words joined by "-" (e.g. "va" or "my-va").`
      expect(() => resolveWithRawPrefix(prefix), `prefix=${raw} 应抛出 TypeError`).toThrowError(TypeError)
      expect(() => resolveWithRawPrefix(prefix), `prefix=${raw} 的错误信息含原值与合法示例`).toThrowError(expected)
    })
  })

  it('非规范标签（大写/全大写）在任意合法前缀下均不命中', () => {
    const prefixes = ['va', 'my', 'my-va', 'acme-ui'] as const
    prefixes.forEach((prefix) => {
      const resolver = VueAmazingUIResolver({ prefix })
      ;['VAButton', 'VABUTTON'].forEach((name) => {
        expect(resolver.resolve(name), `${prefix} 下 ${name} 不应命中`).toBeUndefined()
      })
    })
  })

  it('前缀精确匹配：非该前缀的组件与未收录组件均不命中', () => {
    expect(VueAmazingUIResolver({ prefix: 'my' }).resolve('VaButton')).toBeUndefined()
    expect(VueAmazingUIResolver({ prefix: 'my-va' }).resolve('MyButton')).toBeUndefined()
    expect(VueAmazingUIResolver({ prefix: 'my' }).resolve('Button')).toBeUndefined()
    expect(VueAmazingUIResolver({ prefix: 'my' }).resolve('MyNotExist')).toBeUndefined()
  })

  it('自定义前缀下子组件样式来源仍复用父组件目录', () => {
    expect(VueAmazingUIResolver({ prefix: 'my' }).resolve('MyDescriptionsItem')).toEqual({
      name: 'DescriptionsItem',
      from: 'vue-amazing-ui',
      sideEffects: ['vue-amazing-ui/es/descriptions/style/index.js']
    })
  })

  it('自定义前缀下 cjs 选项指向 lib 的 .cjs 入口', () => {
    const resolver = VueAmazingUIResolver({ prefix: 'my', cjs: true })
    expect(resolver.resolve('MyRow')?.sideEffects).toEqual(['vue-amazing-ui/lib/grid/row/style/index.cjs'])
    expect(resolver.resolve('MyDescriptionsItem')?.sideEffects).toEqual([
      'vue-amazing-ui/lib/descriptions/style/index.cjs'
    ])
  })

  it('自定义前缀下无样式组件仍返回空 sideEffects', () => {
    const resolver = VueAmazingUIResolver({ prefix: 'my' })
    ;['ConfigProvider', 'Highlight', 'NumberAnimation', 'Watermark'].forEach((name) => {
      const result = resolver.resolve(`My${name}`)
      expect(result?.name, `My${name} 应能被解析`).toBe(name)
      expect(result?.sideEffects, `My${name} 不应引入样式`).toEqual([])
    })
  })
})

describe('resolver - 组件名别名映射一致性', () => {
  it('kebab-Pascal 别名不与其它组件的精确名或别名冲突，且可被默认 resolver 解析回真实导出名', () => {
    const names = Object.keys(componentsMap) as ComponentName[]
    const exactNames = new Set<string>(names)
    const aliasOwners = new Map<string, ComponentName>()
    const resolver = VueAmazingUIResolver()
    names.forEach((name) => {
      const alias = toKebabPascalName(name)
      if (alias === name) {
        return
      }
      expect(exactNames.has(alias), `${name} 的别名 ${alias} 与其他组件的精确名冲突`).toBe(false)
      const existing = aliasOwners.get(alias)
      expect(existing, `${name} 的别名 ${alias} 与 ${existing} 冲突`).toBeUndefined()
      aliasOwners.set(alias, name)
      expect(resolver.resolve(`Va${alias}`)?.name, `Va${alias} 应解析回 ${name}`).toBe(name)
    })
  })
})

describe('resolver - TS 类型层约束', () => {
  it('合法字面量与 string 变量放行，非法字面量产生编译期错误', () => {
    const validResolvers = [
      VueAmazingUIResolver({ prefix: 'va' }),
      VueAmazingUIResolver({ prefix: 'my-va' }),
      VueAmazingUIResolver({ prefix: 'acme-ui' })
    ]
    validResolvers.forEach((resolver) => {
      expectTypeOf(resolver.type).toEqualTypeOf<'component'>()
    })

    const typedOptions: VueAmazingUIResolverOptions<'my-va'> = { prefix: 'my-va' }
    expect(VueAmazingUIResolver(typedOptions).resolve('MyVaButton')?.name).toBe('Button')

    const dynamicPrefix: string = 'my-va'
    const dynamicResolver = VueAmazingUIResolver({ prefix: dynamicPrefix })
    expectTypeOf(dynamicResolver.resolve('MyVaButton')).not.toBeAny()
    expect(dynamicResolver.resolve('MyVaButton')?.name).toBe('Button')

    // @ts-expect-error 非法字面量大写 'VA' 应在编译期报错
    expect(() => VueAmazingUIResolver({ prefix: 'VA' })).toThrowError(TypeError)
    // @ts-expect-error 非法字面量空串 '' 应在编译期报错
    expect(() => VueAmazingUIResolver({ prefix: '' })).toThrowError(TypeError)
    // @ts-expect-error 非法字面量下划线 'my_va' 应在编译期报错
    expect(() => VueAmazingUIResolver({ prefix: 'my_va' })).toThrowError(TypeError)
  })
})

describe('resolver - 全量组件映射', () => {
  const entries = Object.entries(componentsMap) as [ComponentName, string][]
  const dirMap = new Map(entries)

  it('应解析出全部组件映射', () => {
    expect(entries.length).toBeGreaterThanOrEqual(68)
  })

  it('每个组件都应返回其样式来源目录下的单条入口，且不含 undefined', () => {
    entries.forEach(([name]) => {
      const effects = sideEffectsOf(`Va${name}`)
      if (effects.length === 0) {
        return // 无样式组件，已由独立用例覆盖
      }
      expect(effects, `${name} 应只注入一条样式入口`).toHaveLength(1)
      const source = styleSources[name] ?? name
      const sourceDir = dirMap.get(source)
      expect(sourceDir, `${name} 的样式来源 ${source} 应已收录于 componentsMap`).toBeDefined()
      expect(effects[0], `${name} 的入口路径异常`).toBe(`vue-amazing-ui/es/${sourceDir}/style/index.js`)
    })
  })

  // 回归守护：`componentsMap` 中登记的名字都会进入 resolver 的解析范围，而 resolver 生成的
  // `import { X } from 'vue-amazing-ui'` 必须真实可解析 —— 两者一旦出现差集，消费方在模板中写下
  // 该名字时就会拿到「does not provide an export named …」的构建期报错。
  // 例外只有内部组件：浮层宿主 `Popup` 与日期选择内核（`picker/`）——
  // 它们仅为 `componentDependencies` 提供样式来源，不对外导出。
  it('登记名与公开导出名的差集只应有内部组件（浮层宿主与选择器内核）', () => {
    const exported = new Set(parseExportedComponentNames())
    const unexported = entries.map(([name]) => name).filter((name) => !exported.has(name))
    expect(unexported, `以下登记名未从主入口导出：${unexported.join('、')}`).toEqual([
      'DatePanel',
      'DatetimePanel',
      'PickerIcon',
      'PickerPanel',
      'PickerPanelHeader',
      'PickerTrigger',
      'Popup',
      'PresetPanel',
      'RangePanel',
      'TimePanel',
      'TimeUnitColumn'
    ])
  })
})

describe('resolver - 无 <style> 块 SFC 的登记完整性', () => {
  it('每个无 <style> 块的 SFC 都必须登记到白名单或样式来源表', () => {
    const styleless = stylelessComponents
    const unregistered = collectVueFiles(resolve(process.cwd(), 'components'))
      .filter((file) => !/<style[\s>]/.test(readFileSync(file, 'utf-8')))
      .map((file) => basename(file, '.vue') as ComponentName)
      .filter((name) => !styleless.includes(name) && styleSources[name] === undefined)
    expect(unregistered, `以下 SFC 无 <style> 块但未登记样式来源：${unregistered.join('、')}`).toEqual([])
  })
})
