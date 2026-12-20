# 组件设计规范 Component Design

> 描述单个组件的实现约定：SFC 结构、Props 定义、样式、主题、函数式组件等模式。

## SFC 结构骨架

组件统一为单文件组件（SFC），三段式结构：

```vue
<script setup lang="ts">
// 逻辑
</script>
<template>
  <!-- 模板 -->
</template>
<style lang="less">
/* 样式 */
</style>
```

- `<script setup lang="ts">`：组合式 API，全量 TypeScript。
- `<style lang="less">`：Less 预处理器，全局命名空间（类名统一带 `va-` 前缀，不使用 `scoped`）。

**模板必须保持单一根节点**：根位置多出任何节点（HTML 注释 `<!-- -->`、`<template>` 包裹层、并列元素）都会让组件退化为 `Fragment`，`$attrs`（`class` / `style` / `role` / `tabindex` / 原生事件）不再自动落到根元素 —— 包装型组件（如 `CheckableTag` → `Tag`）会**静默丢掉样式与无障碍属性且不报错**。说明性文字写在 `<script>` 注释里或属性行上方，不要写在根节点之前；确需多根时（浮层 / Provider）必须显式 `inheritAttrs: false` 并手动绑定 `$attrs`。

## 命名空间约定

组件库对外暴露的全局名字统一带库前缀，避免与宿主应用或其它组件库撞名。当前维护两类前缀：全局组件名用大写 `Va`（`components/utils/type.ts` 的 `COMPONENT_PREFIX`），CSS 类名用小写 `va-`（命名约定，由 `scripts/verify-namespace.ts` 门禁守护），两者分别定义、互不推导。

### 组件注册名

- 全局注册名 = `Va` + 组件 PascalName：`Button` → `VaButton`、`CheckboxGroup` → `VaCheckboxGroup`。`app.use(VueAmazingUI)` 与单组件 `app.use(Button)` 均经 `withInstall` 包装，只注册 `VaXxx`；文档与演示模板统一使用 kebab-case 写法（如 `<va-button>`，与 naive-ui / antdv 演示一致），PascalCase 写法同样可用。
- 导出名与类型名不变：`import { Button, type ButtonProps } from 'vue-amazing-ui'`；`Button` 是导出名，不是全局注册名。
- **不保留旧名别名**：不再注册 `Button`。理由：宿主的同名组件会与库组件发生全局冲突；双名并存还会让迁移状态不可见。只注册 `VaXxx` 时，漏改的模板会立刻得到 `Failed to resolve component: Button` 的响亮失败，而不是静默命中旧别名。
- **自动按需引入**：`VueAmazingUIResolver` 默认配置 `'va'` 并派生 `Va` 前缀（`prefix` 选项只接受小写单词或连字符连接的小写多词，按词首大写派生内部前缀，如 `'my-va'` → `MyVa`，仅作用于自动按需引入，非法值在创建 resolver 时抛错；命中时返回短导出名供 unplugin 生成 `import { Button }`），未命中返回 `undefined`，不加旧键回退。
- 局部注册不受影响：`<script setup>` 中 `import { Button }` 后，模板以局部绑定名 `Button` 使用仍然有效；库不提供的是 `Button` 这个全局名与自动引入键。文档不得表述为「完全禁止 `Button` 模板标签」。
- 动态与编程式用法：`<component :is="...">` 与 `h(Button, ...)` 直接使用导入的组件值，不受全局注册名影响；通过 `resolveComponent` 读取全局注册组件时必须传 `Va` 前缀（如 `resolveComponent('VaButton')`）。
- 守护：`tests/resolver.spec.ts` 锁定 resolver 的默认/自定义前缀识别、短导出名返回与样式入口映射；`tests/with-install.spec.ts` 锁定 `app.use(Button)` 只注册 `VaButton`、`Button` 解析不命中。

## Props 定义规范

Props 在 SFC 内以 `interface Props` 定义，配合 `withDefaults` 声明默认值：

```ts
export interface Props {
  type?: 'default' | 'primary' | 'danger' // 设置按钮类型
  size?: 'small' | 'middle' | 'large'      // 设置按钮尺寸
  disabled?: boolean                       // 是否禁用
}
const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  size: 'middle',
  disabled: false
})
```

约定：

- 接口名统一为 `Props`，并通过 `export` 导出（供入口转出为 `XxxProps`）。
- 每个字段必须带**中文注释**（文档与类型提示共用）。
- 联合类型直接内联在接口中（`'small' | 'middle' | 'large'`），可选字段用 `?`。
- **字段之间不留空行**：接口内的分组语义由**字段顺序 + 行尾注释**表达，不用空行分段；全文件不保留连续空行。空行不承载语义，删掉不影响理解的一律删除（同类要求适用于 `{组件名}Slots`、类型对象与 `withDefaults` 默认值对象）。
- **数据载体接口的索引签名口径**：允许用户携带自定义字段的数据载体接口（选项 / 列 / 菜单项 / 文件 / 路由参数等）统一以 `[propName: string]: any` 收尾，行尾注释写用户视角的透传表述（如「允许携带任意自定义字段，会随原始对象透传」）；❌ 不写 `[key: string]` 等名称变体，❌ 不用 `unknown`——读取侧需收窄与「透传后直接读取」的核心用法相悖，且 minor 版本收紧属破坏性变更。文档表格由「索引签名」口径同步列出该行（见 demo-doc-guide 表格规范）。

### Props 运行时类型约定

`defineProps<Props>()` 的运行时校验由编译器**按可映射类型**推导（`String` / `Number` / `Boolean` / `Object` / `Array` / `Function` / `Date` / `Symbol`）。**DOM 接口（`HTMLElement` / `Document`）与 `keyof typeof` 派生类型推断不出来，会被静默丢弃**：库内 dev 站丢弃后带 `skipCheck`（跳过校验）→ 永远复现不出问题；发布包（生产编译会剥掉 `skipCheck`）里 `to` 只剩 `[String, Boolean]`、`listenTo` 只剩 `[String, Function]`、缓动只剩 `[Array, Function]` → 使用方开发环境传元素 / 传预设名便误报 `Invalid prop: type check failed`。故约定：

- **DOM 元素 / `Document` 一律经替身类型**：`MountElement` / `MountDocument`（`components/utils` 的 `floating-mount.ts`，`interface extends HTMLElement` 形态，编译为 `Object` 分支）；❌ 不把裸 `HTMLElement` / `Document` 直接作为联合成员（函数返回值位置不受限，如 `() => HTMLElement | Document` 映射为 `Function` 分支）。
- **`keyof typeof` 派生的字符串联合补 `LiteralUnion`**：`LiteralUnion<EasingPreset> | CubicBezierPoints | EasingFunction` —— `(string & {})` 让 `String` 进入运行时类型，同时保留预设名的 IDE 补全；❌ 直接写 `EasingPreset | ...`（编译不出 `String`）。
- **不可映射的类型：要么映射，要么有意不校验**：`VNode`、其他组件的 `XxxProps` 等无法校验的类型，容忍产物里没有 `type`（等价于不校验，不误报）；❌ 不允许「本应可校验的联合因写法不当而丢失分支」。
- **无 `Boolean` / `Function` 分支的联合**（如 `string | MountElement`）在生产编译里 `type` 会被整体省略 —— 属预期（零校验、不误报），不必为了「有 type」硬加成员。
- 该约定由 `scripts/check-prop-runtime-types.ts` 兜底（`pnpm guard` 第 ⑥ 项）：源码用到 DOM 类型 / 字面量联合的 prop，产物运行时类型必须含 `Object` / `String`，否则发布守卫直接失败。

### v-model 声明约定（受控判据 = 传值即受控）

`v-model` 本质是「一个 prop + 一个 `update:` 事件」。全库统一一条判据，**不使用 `defineModel`**：

> **受控判据 = 父是否传了值（`props.x !== undefined`）**：传了即受控（值归父，组件只上报），未传则组件自持。

依据（2026-11 复核，均核对过源码）：

- **Vue `useModel` 的判据不同**：它要求「prop key 存在**且** `onUpdate:x` 监听器存在」（`@vue/runtime-core` 的 `hasVModel`）。于是「父只传值、不监听回写」时组件会本地自写 —— UI 正常但数据不回流，正是本库最不能接受的**静默分叉**；而 `!== undefined` 判据的失败是「点了没反应」，开发期立即暴露。响亮失败优于静默失败。
- **生态惯例**：主流同类组件库的可写状态合并实现普遍以 `value !== undefined` 判据，且极少使用 `useModel` / `defineModel`（2026-11 逐库核对源码确认）；本库跟随这一惯例。
- **类型单一真相源**：`defineModel` 生成的 prop 不在 `interface Props` 里，须额外维护一份 `Props & { x?: T }` 合并块，同一字段两个出处；手写声明天然只有一个。

落地细则：

- **声明形态**：字段写进 `interface Props`（带中文注释），`defineEmits` 声明 `update:x`。双模字段用 `components/utils` 的 `useControlledModel(name, default)` 取可写 ref，**禁止**再手写 `innerX` + `watch(() => props.x)` + `mergedX` 三件套。
- **`defineModel` 全库禁用**：其受控判据与全库冲突（见上文依据），公共 API 与内部组件一律适用，无白名单例外。该条与「`update:x` 必须声明」「默认值只能是 `undefined`」两条同由 `pnpm guard` 第 ⑦ 项强制。
- **受控字段的 prop 默认值必须是 `undefined`**：否则 `!== undefined` 判据恒真，组件永久受控、彻底不可交互（布尔字段连「不写」也不行——缺省会被强转 `false`，必须显式写 `undefined`）。非受控初值由 `useControlledModel` 的第二个参数承担，对外按需暴露 `defaultXxx`。该条由 `pnpm guard` 第 ⑦ 项强制。
- **需要知道「当前是否受控」时用 `useIsControlled(name)`**：`useControlledModel` 只负责读写，不对外暴露判据；组件中若还有「只在非受控时才做」的旁路逻辑（典型：非受控才派发 `panelChange`、非受控 `defaultOpen` 才生效），统一调用 `useIsControlled`，**禁止**再直接写 `props.x === undefined` —— 两处判据一旦分叉，就会重现「事件扣了但界面不动」这类问题。
- **写入必须整体赋值**（`model.value = [...model.value, x]`），禁止 `push` / `splice`：受控时该 ref 读到的是父数组引用，原地修改会直接污染父级数据且不触发上报。
- **「要不要双模」是组件特性，逐字段定**：不绑 `v-model` 时是否必须可交互。`Switch` / `Tag` / `Steps` / `AutoComplete` 的 `value` 保持纯受控（无内部态）。**取值类字段提供非受控入口 `defaultXxx`**（`defaultValue` / `defaultActiveKey` / `defaultPage` / `defaultCollapsed`）：非受控初值直接作为 `useControlledModel` 的第二个参数；原生表单四件套手写实现，初值写入内部 `ref` 的初始值。**尚未提供的存量字段**：`Menu` 的 `selectedKeys` / `openKeys`、`Table` 的 `expandedRowKeys`（补入口前须确认初值可观察，不因对称而补）。**布尔选中态不提供**（`Checkbox` / `Radio` / `RadioButton` 的 `checked`：三者 prop 默认 `false` 是「选中态默认关闭」的语义前提，改判据会牵动组内选中 / 半选 / 派发三条路径，且无跨库共识；脱离组单独使用时使用方自持 `ref(false)` 即可等价）。**开合类字段默认不提供**（`open` / `show`），存量 `Select` / `AutoComplete` / `ColorPicker` 的 `defaultOpen` 保留；纯受控字段不提供（需先改双模）。
- **原生表单元素**（`Input` / `Textarea` / `InputSearch` / `InputNumber`）保持手写：**写入真相源在 DOM**（`target.value` 决定值、决定上报、决定受控判定），受控时回写元素、非受控时元素自持；组件内的 JS 值只是**渲染镜像**（唯一用途是给模板 `:value` 提供值），必须**无条件追随 DOM** —— 落后一次，下一次重渲染（悬浮 / 聚焦态变化即会触发）就会把拼音写回旧值。除镜像外只允许存在**只读派生镜像**（如字数计数 `countValue`）：仅用于展示，不参与写入判定、不上报、不承担状态真相；除此用途外不得再引入第三份状态。四者的 `value` 默认值统一为 `undefined`。`InputNumber` 的**空值**用 `null` 表达：`null` 是受控的空值，按 `value !== undefined` 判据仍算受控，清空输入上报 `null`、空值步进按 `0` 起算；`undefined` 只表示父未传值（非受控），两者不可混用。
- **双轨字段**（`DatePicker` / `TimePicker` 的 `formattedValue`）保持手写：需区分「父写」与「组件派生」，可写 ref 无法提供来源信息。
- **唯一的结构性例外是 `Carousel.currentIndex`**：自动播放会在**无用户交互**时持续推进下标并改变展示，组件内的动画下标才是展示真相，`currentIndex` 只是「父可驱动 + 变更上报」的通道。判别条件只有一条：**组件是否会在无用户交互时自动改值** —— 会（自动播放）则 R1 不适用；只在用户交互时改值（点击 / 键盘 / 拖拽）则一律 R1。
- **存量迁移已全部完成**（3.7.0）：31 个双模字段统一走 `useControlledModel`；其余字段按性质保留 —— 纯受控（`Switch` / `Tag` / `Steps` / `AutoComplete` 的 `value` / `Dialog` / `Modal`）、原生表单元素（`Input` / `Textarea` / `InputSearch` / `InputNumber` / `Radio` / `RadioButton` / `Checkbox`）、双轨（`DatePicker` / `TimePicker` 的 `formattedValue`），以及上文唯一的结构性例外 `Carousel.currentIndex`。`scripts/check-model-props.ts` 已取消白名单机制：任何 SFC（含内部组件）使用 `defineModel` 都会让守卫失败。

#### `defineModel` → `useControlledModel` 迁移清单

五条必踩项（均实测踩到）：

1. **布尔字段必须在 `withDefaults` 里显式给 `undefined`**：`open?: boolean` 会被编译成 `{ type: Boolean }`，父未传时 Vue 强转成 `false` → 判据读到 `false` → 永久受控、交互全失效（表现为「事件正常派发但界面不动」）。
2. **`update:x` 事件要手动补进 `defineEmits`**：`defineModel` 会自动注册，换成 composable 后必须自己写。父侧仍能收到事件（Vue 从 `vnode.props` 取监听器），但开发期会 warn「emitted event ... neither declared」，且该监听器会落进 `$attrs` 透传到根节点。
3. **字段名不能与 prop 同名**：`const open = useControlledModel('open', false)` 会被 `vue/no-dupe-keys` 直接拦下（`Duplicate key 'open'. May cause name collision in script or template tag`），故统一改名为 `openModel` / `valueModel` —— 改名本身是被动结果，真正的坑在改名之后（见下两条）。
4. **模板里的裸引用命中 prop，不会命中改名后的模型变量**：`const openModel = useControlledModel('open', false)` 之后，模板中的 `:show="open"` / `:active="open"` 仍解析为 `props.open`（未传值即 `undefined`）—— 症状与第 1 项相同（事件正常派发、面板却永不渲染），且单测若只断言 `update:open` 会漏过。改名后须把模板里的同名裸引用逐处换成 `openModel`，并补一条「不传 `open`、点击唤起后断言面板真的渲染」的用例。
5. **脚本里的裸引用同样不会报错**：`watch(open, ...)` 这类写法在改名后仍能编译 —— DOM 类型声明自带全局 `open` / `close`，`vue-tsc` 与 ESLint 都不报，运行期却落到 `window.open()`（挂载即调用），依赖它的副作用（如收起后复位键盘态）静默失效。改名后须连脚本一起搜一遍同名标识符，并补一条「展开 → 收起」不触碰 `window.open` 的用例。

另：**开合类**字段的 `defaultOpen` 之类不要预置进模型初值，应由 setup 显式写一次（`if (props.defaultOpen && !isOpenControlled.value) openModel.value = true`），否则「显隐从未变化」会让 `openChange` 不派发；**取值类**字段（`defaultValue` / `defaultActiveKey` / `defaultPage`）没有这个问题，直接作为 `useControlledModel` 的第二个参数即可。

## 类型导出约定

- 主类型：`interface Props`，导出后由 `components.ts` 重命名为 `<组件名>Props`。
- 子类型：命名 `<组件名><语义>`，如 `AutoCompleteOption`、`CalendarDateItem`，在 SFC 内定义并 `export`。
- **同类 API 一致性**：同一语义的类型（渲染函数参数、插槽作用域参数、事件载荷）在各组件间的导出状态须一致 —— 同类类型已在某个组件导出时，其余组件同步导出（如 `CascaderTagRenderParams` 与 `SelectTagRenderParams`）。判据是「一致性」而非「完整性」：可内联替代的字面量联合（`ContentType`、`Mode`、`Placement`）保持不导出，使用者用 `Props['字段名']` 反推。
- **插槽类型全量导出**：每个公开组件（含 `XxxProvider`）的 `<组件名>Slots` 都从入口导出 —— 带作用域参数的插槽提供参数类型（库外封装透传、`h()` 渲染函数场景没有替代方案，`h()` 不推断插槽参数），纯无参插槽提供**插槽名校验**（业务侧写 `defineSlots<AlertSlots>()` 后，`#descripton` 这类拼写错误在编译期暴露）。内部组件（`picker` / `popup`）的 Slots 不导出。

## 注释规范

### 第一原理

注释只有成本，没有直接收益：成本是**漂移后变成误导**、**占用视觉带宽**、**维护负担**；唯一收益是传递**代码本身无法表达**的信息。由此推导出两条不可让渡的约束：

1. 能由**命名 / 类型 / 结构**表达的，一律不写注释。名字不会漂移，注释会。
2. 剩下的信息，**形式由消费者决定，不由篇幅决定**。

第 2 条是本规范的全部依据。不去参考任何既有代码库的比例，因为比例是历史结果，不是理由。

### 三种消费者，三种形式

| 消费者 | 信息性质 | 形式 |
| :-- | :-- | :-- |
| 机器（TS / 编辑器 / 文档工具）+ 后续维护者 | 声明的**签名级契约**：做什么、边界、副作用 | `/** */`（TSDoc） |
| 人（从上往下读代码的人） | **实现意图**：为什么这样写、规避了什么、为何不用更直白的写法 | `//` |
| 人 | 一段**跨行说明**（同一段话，不是多条并列） | `/* */` |

三种形式对应三种判定，机械可判、不需要品味：

判定按**优先级**从上到下命中即止：

| 序 | 判定 | 形式 |
| :-- | :-- | :-- |
| 1 | 注释说明的是 **`export` 的声明**（函数 / 类型 / 常量） | `/** */`（多行也用文档块，机器要读） |
| 2 | 紧邻 `function` / `class` / `interface` / `type` / `enum` 声明 | `/** */` |
| 3 | 紧邻右侧为**函数字面量**的绑定（`const fn = () => {}` / `= function () {}`） | `/** */` |
| 4 | 同一段话跨 ≥2 行，且落在**声明之间**（顶层）或**类型成员上**（`interface` / `type` 的字段） | `/* */` |
| 5 | 其余：内部值（`ref` / `computed` / 非函数常量）与**函数体内的语句说明**（含跨多行的连续说明） | `//`（行上或行尾） |

第 1 条优先于第 5 条：导出常量的说明必须留在机器通道里（外部使用方与 IDE 只能靠它）；内部值的类型由 TS 提供，一句话说明用 `//` 即可。

第 4 条按**位置**划线而不是按长度：声明之间与类型成员上的成段说明是「读者从上往下读时的路标」，用块注释与相邻声明区分开；函数体内的成段说明紧贴语句，连续 `//` 才能保持行级定位（报错行号、`grep`、逐行 diff 都按行生效），换成块注释反而把一段说明变成不可分割的整体。

两个容易判错的边界：

- `const x = (() => { … })()`：函数字面量被**立即调用**，绑定的是计算结果而非可调用对象 → 按值处理（`//`）。
- `export { … } from` / `export type { … } from`：是转出语句，本身没有契约（契约在被转出的源声明上）→ 按语句处理（`//`）。

形式与长度无关：一行的段落用 `//`，一行的声明说明用 `/** */`，顶层或字段上的两行段落用 `/* */`。

### 条文

1. `/** */` 只写「做什么 / 边界 / 副作用」，不写实现步骤；签名里已有的信息（参数名、类型、默认值）不重复。
2. `@param` / `@returns` **只出现在导出函数上**：导出项要被外部使用方与文档工具消费，参数语义属于对外契约；SFC 内部函数不写，签名即契约，重复描述只会与签名漂移。**反过来的强制约束**：内部函数一旦复杂到需要逐个说明参数，说明它已超出「内部辅助」的定位 —— 应抽到 `components/utils` 导出并按 TSDoc 写，而不是给内部函数放开 `@param`。
3. 禁止 `@param {type}`：类型由签名承担。
4. `<style>` 内一律 `/* */`：只有它是 CSS 原生注释，在 `.css` / `.less` / PostCSS 下语义一致。`//` 是预处理器扩展，样式块一旦迁到纯 CSS 即编译失败，且会让「这段注释会不会出现在产物里」变成需要记忆的隐性规则。
5. 字段与枚举取值用**行尾** `// 中文说明`：与值同行，读的时候不需要视线来回跳。字段需要成段说明时按第 4 条写在**上方**用 `/* */`，不要再写行尾。
6. 以下内容不写：复述代码、变更历史（「2024-05 改为 X」）、注释掉的代码、无负责人与条件的 `TODO`、只有动作没有对象的描述（「优化了逻辑」）。
7. **指令类注释保持原样**：`// eslint-disable-next-line`、`/* eslint-disable */`、`// @ts-expect-error`、`// prettier-ignore`、`/// <reference />` 由工具解析，改形式即失效 —— 块级指令改为行注释会改变生效范围（行内 vs 全文）。
8. **分区横幅用 `/* */`**（如 `/* ---- 类型契约 ---- */`）：它只做分组、没有契约内容，而 `/** */` 是契约的机器通道。横幅留在文档通道里的直接后果是：一旦紧随其后的声明说明被删改或移动，横幅就会顶替它成为该声明的契约（IDE hover 与文档生成器都会照读）。

### 形态校验与边界

- ESLint `spaced-comment`（`always`，`markers: ['/']` 放行三斜线指令）守护空格形态。
- **不启用 `multiline-comment-style`**：它会强制在 `//` 与块注释之间互转，而无视「消费者」这一唯一判据。
- 语义层面（是否存在、形式是否匹配消费者）无法机器判定，由评审按上述判据执行。
- **评审三问**（无法完全机器判定，逐条目视即可；括号内是检索关键词）：

  1. 有没有把**分区横幅**写成 `/** */`？（搜 `/**` 同时含连续破折线 `-` / `=` / `─` 的行）
  2. 有没有**声明上方**留着 `//`？（搜 `//`，看下一行是否为 `function` / `class` / `interface` / `type` / `enum`；指令类注释与 `export … from` 转出语句除外）
  3. 缩进的 `/** */` 是否只落在**类型成员**上？（搜行首缩进后的 `/**`，出现在函数体内的即为误用）

- **第 4 条是定稿判据，不是过渡状态**：函数体内的成段说明保持连续 `//` 是刻意选择（行级定位：报错行号、逐行 diff、`grep` 都按行生效），不要再按「跨几行」把它改写成 `/* */`。
- **适用范围**：库源码与测试同一口径（`components` / `src` / `tests` / `types`），不按目录豁免 —— 决定形式的是注释的消费者，不是文件所在目录。
- **`scripts/` 例外**：构建脚本内含大量代码样例字符串（模板字面量），行级注释迁移会误伤样例内容、破坏生成逻辑（`gen-component-vars-doc` 的 CSS 样例即一例），收益不抵风险。
- **存量**：`components` / `src` / `tests` / `types` 已按本规范统一（声明说明、函数值绑定、顶层与类型成员的成段说明、分区横幅、`<style>` 内注释）；函数体内的语句说明保持连续 `//`（见第 4 条的位置判据），`scripts/` 保持原状。后续以 `spaced-comment` 守形态，语义判据由评审执行。

### 为什么不照搬参考库

naive-ui（`//` 约 96%）与 ant-design-vue（`//` 约 81%、`/**` 约 15%）的分布差异来自各自历史与工具链，不构成判据。照搬任一方都会违反第 2 条：`//` 无法被编辑器 hover 消费（契约丢失机器通道），`/**` 用于行内说明则制造虚假的 API 语义。本规范只认「谁读这条注释」。

## 事件（emit）

用 `defineEmits` 声明事件，必要时带类型：

```ts
const emit = defineEmits(['click'])
// 或带类型
const emit = defineEmits<{
  (e: 'change', value: string): void
}>()
```

## 插槽类型（defineSlots）

插槽统一用 `defineSlots` 声明类型，并在 SFC 内导出 `interface <组件名>Slots`（如 `ButtonSlots`），使模板与 `$slots` 获得类型提示：

```ts
// components/button/Button.vue
export interface ButtonSlots {
  icon?: () => VNode[]
  default?: () => VNode[]
}
defineSlots<ButtonSlots>()
```

- 插槽类型名统一为 `<组件名>Slots`，可选插槽用 `?`。
- 该类型对外导出的范围见上文「类型导出约定」：**公开组件（含 `XxxProvider`）一律经 `index.ts` → `components.ts` 导出**；仅库内组件（`picker` / `popup`）不导出。

## 主题样式约定

组件**不承担主题逻辑**：样式只消费 CSS 变量，没有主题 Hook、没有组件级主题注册表，也不自行派生颜色。

- 颜色只允许出现在两处：构建产物 `components/style/generated/theme.css`（42 个默认变量）与「按设计固定」的例外（见下）；
- 组件私有的结构色用 `--<comp>-*`（如 `--button-primary-color`）在自身 `<style>` 中声明，值必须是 `var(--va-*)` 或 `var(--va-cp-<component>-primary-*, var(--va-*))`；需要按实例覆盖时（如 `Button.color`）由脚本派生具体色值写到该私有变量上；
- **组件级主色桥**：组件内每一处「跟随主色」的消费都写成 `var(--va-cp-<component>-*, var(--va-*))`（如 `var(--va-cp-switch-primary-color, var(--va-primary-color))`；深色皮肤表面用 `var(--va-cp-<component>-dark-bg-color, var(--va-bg-brand-dark-color))`）。桥变量由 `ConfigProvider` 按 `theme.components.<Component>.primaryColor` 写在作用域节点上，组件不感知它的存在；未配置时回落到全局令牌，默认外观不变；
- 设计上不随主题变化的颜色保留字面量，不算主题泄漏：预设色板（`Tag` / `Badge` / `Timeline` / `Tooltip` / `GradientText` / `Result`）、深色 `Sider`、`Image` 预览与 `Video` 播放器的固定 chrome、中性投影；遮罩一律用 `--va-mask-color`（不要用 `--va-text-color-3`，否则暗色下会变白蒙层）；
- 浮层经 Teleport 脱离组件树时，主题变量有两条下发路径：① 作用域令牌（全局 42 个 + 组件级桥 / 公开令牌）由 `ConfigProvider` 经 `themeTeleportKey` 写到浮层容器；② 组件私有的面板变量（如 `--picker-*`）随面板 `:style` 下发，值仍写 `var(--va-*)` / `var(--va-cp-*)` 引用，不做 JS 取色；
- 新增组件若消费主色，把消费点接上桥变量即可支持 `theme.components`，并在 `components/theme/component-vars.ts` 的 `THEME_COMPONENTS` 登记（守护脚本会校验「登记了就必须有消费点」）；不消费主色的组件无需任何主题代码。`pnpm verify:theme` 会拦截回潮。

## 插槽检测 useSlotsExist

判断插槽是否被使用，用于条件渲染（如「仅图标」按钮）：

```ts
const slotsExist = useSlotsExist(['icon', 'default'])
const showIconOnly = computed(() => slotsExist.icon && !slotsExist.default)
```

判定口径：

- **默认统一用 `useSlotsExist`**：它判的是「是否真的渲染出内容」，并在更新前比对插槽名集合让探测失效（`slots` 本身不响应式）；非作用域插槽（`prefix` / `suffix` / `default` 等）一律走它；
- **只有该工具会误判的作用域插槽才改用「是否提供」**：探测以空对象调用插槽，渲染内容依赖作用域参数的**取值**（如只输出 `scope.label` / `item` / `index` / `isSelected`）时会被判为未渲染内容。此类插槽（含 `xxxRender` 这类渲染委托型）保留 `defineSlots` 返回值，模板写 `v-if="slots.xxx"`；
- **作用域参数只是回调、或与 props 同源时不构成误判**：如 `#clearIcon` 的 `clear`、`#removeIcon` 无参、`Tag` 静态分支的 `#icon` —— 渲染结果不随参数取值变化，仍走 `useSlotsExist`（空即回落属性 / 内置内容）。同一组件内可两种口径并存，按插槽性质分别选择；
- 按「是否提供」判断后，插槽内容可能为空：容器需要 `:empty` 之类的样式兜底，避免留下占位间距；
- **插槽转发层不做内容探测**：只是把插槽转交给内部组件时（如 `DropdownButton` 把 `#overlay` / `#label` 转给内部 `Dropdown`），按是否提供直接转发即可 —— 探测会让使用方的插槽被执行两次。

## 告警与日志 log

组件与工具函数内**禁止直写 `console.*`**（由 `eslint.config.js` 的 `custom/no-console-in-components` 守护，仅出口文件放行），统一走 `components/utils/log.ts` 的单一出口：

```ts
import { log } from 'components/utils'

log(level, component, message, error?)
// level: 'warn' | 'error' | 'debug'
log('warn', 'BackTop', '未找到容器元素，滚动监听未启用')
log('error', 'Dialog', 'onOk 执行出错', err)
log('debug', 'position', '浮层精确尺寸测量失败，跳过位移取整', err)
```

选择规则：**级别即环境策略**，记一句话即可 —— `error` 线上可观测，`warn` / `debug` 仅开发期：

| level | 输出环境 | 适用场景 |
| :-- | :-- | :-- |
| `error` | 全环境 | 运行时失败：回调抛错、编码 / 绘制 / 读取失败等导致功能不可用的问题 |
| `warn` | 仅开发期 | 调用方式有误、入参被忽略、配置不生效等使用提醒 |
| `debug` | 仅开发期 | 预期内降级（跨域限制、测量失败、字体检测失败），库内已兜底、用户无需处理 |

- 输出结构固定为 `[vue-amazing-ui] {组件名或工具名}: {中文说明}`，前缀由出口拼装，组件内不要手写。
- **作用域取公开 API 名**：组件用 PascalCase 公开组件名（如 `Modal` / `ColorPicker`），工具函数用 camelCase 公开函数名（如 `position` / `formatNumber`）；组件目录内的辅助文件沿用所属组件的公开名（如 `upload/accept.ts` 用 `Upload`），不写内部文件名或模块名，文案里也不重复函数名。
- **提醒类（`warn` / `debug`）按「前缀 + 说明」自动去重**，同一问题只输出一次；`error` 不去重。提醒类告警常写在 `computed` / `getter` 等渲染路径上，去重是避免刷屏的必要条件。测试用例里用 `resetLogDedup()` 清空记录，避免模块级状态跨用例累积。
- 「开发期」指**最终构建 / 运行这份代码时的模式**（`NODE_ENV !== 'production'`），不是「库作者写代码期间」：库自身演示站与单测、第三方项目的 dev server 都算开发期；第三方项目的 build 产物算生产。同一份库产物在两种场景下表现不同，这是设计目的。
- **环境判定必须经 `components/utils/log.ts`（内部用 `process.env.NODE_ENV`），禁止手写 `import.meta.env.DEV`**：后者在库构建中会被内联为 `false`，导致使用方任何环境都收不到告警；前者原样保留在产物中（`dist` / `es` / `lib` 已核对），由使用方的打包工具按其自身环境替换。
- 不经打包工具直接引产物（`<script>` 引 `UMD` / `CDN`）时 `process` 不存在，按非开发环境处理，`warn` / `debug` 静默 —— 属该模式的已知限制。

### 文案与职责边界

- **原因归错误对象，文案归处置**：`error` 级**必须**把原始错误作为第 4 个参数传入（原因与堆栈由它承载，且 `console.error` 可被 Sentry / Datadog 等 SDK 采集上报）；文案只描述「库做了什么兜底」或「用户会看到什么后果」，不猜原因、不复述堆栈。
  - ✅ `log('error', 'QRCode', '二维码编码失败，已降级为空渲染', error)`
  - ❌ `log('error', 'QRCode', '二维码内容超出容量，请缩短内容')` —— 猜原因，且没说明处置
- `warn` 必须给出**可执行指引**（如「显示刻度前请先设置 marks 属性」）；`debug` 必须说明**降级到哪一步**（如「跳过位移取整」）。
- 一条告警只描述一个问题，多个原因分别输出（提醒类去重负责防刷屏）。
- 不写级别词（`Warning:` / `注意：`），不写文件名 / 行号 / 内部变量名，不写「请联系作者」；句末不加句号；属性名与取值用原文，不用反引号包裹（控制台不渲染 markdown）。
- **运行期故障禁止 `throw`**：渲染期抛错会被 `app.config.errorHandler` 兜住并卸载组件树（白屏），异步回调用抛错则变成 unhandled rejection。库的取向是「忽略 + 告警 + 降级」，把局部失败控制在局部；结构性误用同理（本库组件是松耦合设计，不依赖强制嵌套）。

## 样式规范

- Less + 全局命名空间，类名统一带 `va-` 前缀并沿用组件短名（如 `va-btn-wrap` / `va-btn-primary` / `va-btn-icon-only`），不再使用 `scoped`；通用裸类名改为 `va-<组件短名>-<原名>`（如 `icon-svg` → `va-select-icon-svg`）。
- **盒模型与 UA 默认样式（2026-12-17 定）**：`components/style/global.less` 不再使用 `*` 全局重置，仅对带 `va-` 类名的库元素及其伪元素设置 `box-sizing: border-box`；新增或改动组件样式时须自行兜底：
  - 组件内使用的原生标签若自带 UA `margin` / `padding`，必须在组件样式中显式重置或声明（如 `p`、`ul`、`h1`~`h6`、`button`、`input`、`textarea` 的 `margin: 0; padding: 0`，`table` 的 `margin: 0`，`th` / `td` 的 `padding: 0` 或具体内边距，`a` 的 `color` / `text-decoration` / `cursor`）；`div` / `span` / `svg` 等 UA 默认值为 `0`，无需机械添加。
  - 不带 `va-` 类名的裸元素仍为 `content-box`；若同时设置宽高与 `padding` / `border`，须显式声明 `box-sizing: border-box`（或为该元素加 `va-` 类名）。
  - 原因：避免用 `*` 重置污染宿主页面与插槽内容；`verify:namespace` 只校验命名空间，不校验 UA 默认样式，漏写需靠评审与目视发现。
- 主题相关颜色**必须使用语义变量**，禁止硬编码主题色：

```less
.va-btn-primary {
  // 私有变量的默认值指向全局别名
  --button-primary-color: var(--va-primary-color);
  --button-primary-color-hover: var(--va-primary-color-hover);

  background-color: var(--button-primary-color);
  &:hover {
    background-color: var(--button-primary-color-hover);
  }
}
```

- 只有「按实例覆盖颜色」（如 `Button.color`）才在脚本里派生具体色值，并把值写到**组件私有变量**上；组件不得写入 `--va-*` 别名。

```vue
:style="buttonThemeStyle"
```

- 嵌套不超过 3 层。
- **行内控件与文字混排（2026-10-17 定）**：需要「文字 + 控件（`Input` / `Select` 等行内元素）」同处一行且位置稳定时，该行容器必须用**盒对齐**并固定行高，禁止用基线对齐：
  - 写法：容器 `display: flex; align-items: center;`，行高取控件高度（`small` 24 / `middle` 32 / `large` 40）；不得矮于控件，否则控件从行底溢出。
  - 原因：控件是行内元素，出现 / 消失会改变所在行盒的基线，`align-items: baseline` 的容器会因此产生 1px 级整行位移（原生控件同样如此，属 CSS 固有行为）。
  - 禁止用改控件自身 `vertical-align` 的方式消除该位移：那只是在「参与基线（与文字对齐最好、但会带动整行）」与「不参与基线（不带动整行、但控件内文字与相邻文字错开约 5px）」之间换一种缺陷，两者不可兼得。控件保持与原生输入框同口径的基线对齐。
- 组件内的 CSS 变量必须带**组件名前缀**（如 `--divider-border-color`、`--flex-align`；允许组件名的稳定缩写，如 `--float-btn-*`），避免与其它组件或宿主页面的同名变量相互污染；`va-` 前缀只用于对外暴露的全局命名（`components/style/global.less` 的 `--va-link-*` 与页面滚动锁写入 `<html>` 的 `--va-scrollbar-width`，后者由 `components/utils/dom.ts` 经 `html.style` 设置、消费方带 `0px` 兜底读取）。
- **厂商前缀（2026-10-01 定）**：源码中手写的 `-webkit-` / `-moz-` / `-ms-` 前缀是**有意保留**的，禁止以「去冗余」「消除 IDE 的 `vendorPrefix` 提示」为由批量删除：
  - 本库以 SFC 形态分发，组件文件可能被使用方**单独复制**到自己的项目中使用，此时样式由**使用方的构建链**编译。`autoprefixer` 在 Vite 生态中并非默认必备（需使用方自行安装并配置 `postcss.config.js`），其 `browserslist` 也未必与本库（见 `package.json`）一致 —— 手写前缀是这条「源码分发」路径上唯一的兼容兜底。
  - `autoprefixer` 只补齐它认识的属性：`-webkit-box-orient`、`display: -webkit-inline-box`、`-webkit-tap-highlight-color`、`::-webkit-scrollbar*`、`-webkit-line-clamp` 均不在其处理范围内，删除即等于放弃对应兼容（如 `Ellipsis` 的多行截断会在 Safari < 18.2 失效）。这类**无标准等价物**的前缀属不可替代写法，保持原样。
  - 库构建时 `autoprefixer` 的角色是「补齐」而非「清理」：按 `package.json` 的 `browserslist` 实测，产物会在手写的 `-webkit-user-select` 之外补出 `-moz-user-select`；而在「标准属性在前、前缀属性在后」的书写顺序下，手写的 `-webkit-animation` 等会原样保留进 `es` / `lib` 产物。手写前缀与构建期前缀是**互补**关系，不是重复。
  - 新增样式时：**有标准等价物的一律成对写**，标准属性在前（如 `line-clamp: 3;` + `-webkit-line-clamp: 3;`）；没有标准等价物的（如 `-webkit-box-orient`）保持现状，并保证配套依赖完整（`display: -webkit-inline-box` + `-webkit-box-orient: vertical` + `-webkit-line-clamp` 三者必须同时存在）。
  - IDE 报 `Also define the standard property 'line-clamp' for compatibility` 时，正确处置是**补上标准属性**，而不是删掉前缀。
- 字体口径（2026-09-30 定，2026-10-01 补齐承接与档位；落地文件：`components/style/global.less` + `components/utils/inherit-font.ts` + 各组件样式）：
  - **字体族**：库**不**在 `body` / `html` 上声明字体，组件内也**不声明字体族**（字体归宿主，「谁提供字体谁声明」），内置组件不得依赖库级字体声明；确因字形需要写死的（如 `Pagination` 的省略号装饰字符），必须就地注释说明依据。原生表单控件因浏览器 UA 样式**不继承**页面字体，统一由 `components/style/global.less` 的 `:where([class^='va-'], [class*=' va-']) :where(input, textarea, select, button) { font-family: inherit }` 在库元素范围内兜底（不再影响宿主页面上的裸原生控件；`:where()` 使特异性为 0 —— 库只提供默认值，使用方任何同名规则均可覆盖，避免「库规则与宿主规则同特异性、胜负取决于加载顺序」）。
  - **浮层承接**：既然库不声明字体族，`Teleport` 到 `body` 的浮层（未命中承载层时）便脱离宿主字体继承链 → 由 `components/utils/inherit-font.ts` 的 `useInheritAnchorFont(anchor, container, visible)` 在每次「出现」时把**锚点的计算字体族**复制到浮层容器上（只承接 `font-family`，不承接字号；写在容器而非面板，面板自身的字体声明仍可覆盖它）。新增**带锚点的浮层容器**时须调用它一并承接（现由 `Popup` 统一调用，`Select` / `AutoComplete` 的面板已交给它承载）；无锚点的容器（`Modal` / `Drawer` / `Dialog`）没有可靠的字体来源，改用 `to` 指向宿主字体容器（见 `docs/guide/customize-theme.md`）。
  - **字号**：**呈现型文本必须显式声明 `font-size`**（组件根给出该组件的默认字号，逐元素按需覆盖），**禁止依赖宿主继承**。内容归属判定：文本由使用者传入、且组件**未为其提供视觉规格**的纯文本包装组件（如 `Ellipsis`）必须显式写 `font-size: inherit`；而容器类组件（`Card` / `Alert` / `Descriptions` / `Timeline` / `Collapse`）与**浮层面板内的内容**（如 `Popover`，字号由面板规格决定）已提供视觉规格，由容器根声明字号，**不**改为 `inherit`。⚠️ `Highlight` / `NumberAnimation` 属**无样式组件**（`tests/resolver.spec.ts` 有断言守护），不得为其新增 `<style>` 块，其隐式继承即为正确行为。
  - **字号档位**：正文基准 `14px`；辅助 `12px`；组件标题 / `large` 尺寸 `16px`（`16px` 不得用于正文）；展示型大标题 `20px` / `24px`；装饰性字号（图标微调 `10px`、`font-size: 0` 消隙）必须注释用途。**同一 `size` 档位（`small` / `middle` / `large`）在同类语义下必须取同值**。
  - 审计口径（抽查新增组件时可用）：把宿主 `body` 的字号扰动为 `20px`，组件内自绘文本的计算字号**不得变化**；字体族同理（扰动宿主字体，库内自绘文本随宿主变化是预期行为）。
  - 字体的「可配置性」由宿主的页面字体声明提供，**不进 `ConfigProvider.theme`**（该通道只承载颜色，见「主题系统」）。
- **高版本 CSS 特性（2026-11-09 定）**：支持矩阵与存量清单见 `development/compatibility.md`。`:has()` / `:focus-visible` / `scroll-behavior` 这类有明确引擎门槛的特性**只允许用于纯视觉增强**，且必须同时满足：
  - **必须有基础样式兜底**：正向分支之外要有 `:not(:has(...))` 或默认值分支，使不支持时退化为「正确但略简」的形态。判定标准是「去掉增强分支后不破版」，不是「写了兜底注释」。
  - **`:has()` 参数必须限定直接子项**：写 `:has(> .va-timeline-item-wrap.va-timeline-item-has-label)`，禁止 `:has(.xxx)`。后代参数会把**嵌套在内容里的同类组件**也算进来（`Timeline` 曾因此把内层 label 误判为外层分栏，实测表现为外层轴点被拉到 50%）。
  - **`:has()` 禁止与其他选择器共用逗号列表**：不支持该伪类的引擎会**丢弃整条规则**（选择器列表不是 forgiven），普通选择器会被连带失效（`Timeline` 曾因此让 `alternate` 模式的自定义节点不居中）。必须拆成两条规则。
  - **`:has()` 全库单点收口**：当前仅 `timeline/timeline-item/TimelineItem.vue`。新增使用前先改本节，并同步 `tests/has-usage-contract.spec.ts` 的白名单，否则 `pnpm test` 失败。
  - **禁止用 `:has()` 承担功能前提**（显隐、可交互区域、关键内容可见性、骨架布局）：失效即不可接受，只能走 JS 状态类。
  - 不支持该特性的引擎**不会报错**，只是静默不匹配；因此这类特性无法靠「跑起来看看」发现退化，只能靠兜底分支与真实低版本引擎验证。

## 函数式 / 全局组件模式

`message` / `modal` / `notification` / `dialog` / `loading-bar` 五个全局提示类组件采用「SFC + Hook + Provider」三段式，目录结构（以 message 为例，其余四个同构）：

```
components/message/
├── Message.vue          # 组件本体（含 Props 类型、Message/MessageReactive 类型）
├── MessageProvider.vue  # Provider：provide api
├── useMessage.ts        # useMessage Hook + MessageApi 类型 + injection key
└── index.ts             # 汇总导出（Message + MessageProvider + useMessage）
```

职责划分：

| 文件 | 职责 |
| :--- | :--- |
| `Message.vue` | 渲染与交互，`defineEmits(['ready'])` 就绪后回调 api |
| `useMessage.ts` | 定义 `MessageApi` 接口与 injection key，`useMessage()` 通过 `inject` 取 api |
| `MessageProvider.vue` | `provide` api 占位实现，子组件就绪后用真实实现覆盖 |

入口汇总导出（`message/index.ts`）——`Provider` 与组件本体一样经 `withInstall` 包装，以支持 `app.use(MessageProvider)`：

```ts
import Message from './Message.vue'
import MessageProviderComp from './MessageProvider.vue'
import { useMessage as useMessageImpl } from './useMessage'
import { withInstall } from '../utils/type'

export type { Props as MessageProps, MessageOptions, MessageReactive, MessageUpdate } from './Message.vue'
export type { MessageApi } from './useMessage'
// 经本地常量再导出（同 select）：纯 `export { useMessage } from './useMessage'` 会被 Rollup 转发优化
// 剔除该具名导出，致产物 index.js 缺它、而 index.d.ts 仍有声明（类型与运行时不一致）
export const useMessage = useMessageImpl

// 与普通组件一致，挂 install 以支持 app.use(MessageProvider) 单组件安装
export const MessageProvider = withInstall(MessageProviderComp)

export default withInstall(Message)
```

### createDiscreteApi

`components/discrete/createDiscreteApi.ts` 提供脱离组件树上下文的命令式 API（可在 axios 拦截器、路由守卫、Pinia action 中调用）。它创建独立 Vue 应用实例，依次包裹 `ConfigProvider` 与各 `XxxProvider`，内部通过「提取器」组件在 `setup` 中取出 api；主题采用 离散 API 形态，由调用方通过第二参 `configProviderProps`（及各 `XxxProviderProps`，支持 `Ref` / `computed` 响应式）显式传入，不依赖模块级全局状态。

## 复合组件模式

`Descriptions` / `Grid` / `List` 等一个目录对应多个组件：

```
components/grid/
├── row/
│   ├── Row.vue
│   └── index.ts
├── col/
│   ├── Col.vue
│   └── index.ts
└── index.ts        # 汇总导出 Row + Col
```

## provide / inject 注入契约

注入键是**内部契约**（不对外导出、不承诺稳定性），但命名与读取方式必须统一，否则改错键或读错通道只会静默退化为「未命中」。当前全库 21 个键，均由本节条文约束，其中键形态、调用通道与公共入口导出由 `scripts/verify-inject-keys.ts` 机器校验；S3 的语义后缀分层、S7 的「`docs/` 与 `types/` 不出现」、S9 的 JSDoc 说明仍靠评审把关。

### 条文

| # | 规则 |
| :-- | :-- |
| S1 | 键必须是 `Symbol`，且带 `: InjectionKey<T>` 注解；禁止字符串 / 数字键、`Symbol.for()`、`InjectionKey<any>`、省略泛型 |
| S2 | 变量名 `camelCase` + `Key` 后缀：`themeModeKey` ✅ / `THEME_MODE_KEY`、`DROPDOWN_MENU_KEY` ❌；不加 `Injection` 冗余词 |
| S3 | 语义后缀分层：`ContextKey`（组件组内共享上下文）、`ApiKey`（Provider 暴露的命令式 API）、`Key`（单一职责通道） |
| S4 | 描述串 = `'va' + PascalCase(变量名去 Key)`：`themeModeKey → Symbol('vaThemeMode')`；禁止空描述、动态拼接、含空格 |
| S5 | 类型标注用注解式（`const key: InjectionKey<T> = Symbol(...)`），不用 `as InjectionKey<T>` 断言 |
| S6 | 就近定义：一个组件族多键放 `components/<family>/context.ts`；与 hook 一一绑定则同文件（`modal/useModal.ts`）；跨族基础通道放 `components/utils/*.ts`。**禁止**在 `.vue` 内定义键，**禁止**建全库单一 `keys.ts`（会让 `utils` 反向依赖组件目录类型） |
| S7 | 键不进入公共 API：`components/index.ts`、`components/components.ts`、`types/global-components.d.ts`、`docs/` 一律不导出 / 不出现。键按 S6 就近直引实现文件；`components/config-provider/context` 尤其不能走目录入口（会把 `ConfigProvider.vue` 拖进每个组件的依赖图） |
| S8 | 组件内**一律用 `injectFromChain`**，禁止裸 `inject()`；默认值语义保持原样：`inject(K, null)` → `injectFromChain(K) ?? null`、`inject(K, false)` → `?? false`、`inject(K)` → 直接用返回值判空。**禁止** `as` 断言（键已携带类型） |
| S9 | 响应式契约写进 JSDoc：值会变化就注入 `Ref` / `ComputedRef` / 含 getter 的对象，禁止注入瞬时快照；每个键的 JSDoc 必须写明**提供方 / 消费方 / 值语义 / 是否响应式 / 未命中时的行为** |
| S10 | 新增键按「检查清单」逐项过（见下） |
| S11 | 非注入用途的内部哨兵 Symbol（不参与 provide / inject）允许无描述，但变量名同样 `camelCase` + 语义后缀；反之禁止用此类 Symbol 充当注入键 |

### 为什么必须 `injectFromChain`

`inject()` 内部是「二选一且不回退」：`currentApp ? currentApp._context.provides : instance.parent.provides`。`vue-router@4` 用 `app.runWithContext()` 执行导航守卫，而 `createDiscreteApi()` 恰恰推荐在守卫里调用 —— 此时 `currentApp` 非空，裸 `inject` 只翻宿主 app 的 **app 级** `provides`（组件级 `provide` 在那里不可见），于是层级管理器与主题转发通道全部丢失：浮层退回默认层级、浮层拿不到 `configProviderProps.theme`，且**不报错**。

`injectFromChain`（`components/utils/hooks.ts`）只读 `instance.provides`（原型链已含祖先组件级与 app 级 provides），必要时沿 `instance.parent` 上溯，完全不看 `currentApp`。

```ts
import { injectFromChain } from 'components/utils'

const teleportTheme = injectFromChain(themeTeleportKey) ?? null
```

例外：`components/utils/hooks.ts` 自身（实现文件：函数签名 `injectFromChain<T>(key)` 的首参是形参，会被「首参必须是已声明键」的文本检查误命中；实现本身直接读 `instance.provides`、不经 `inject()`），以及未来必须在 `setup` 同步期之外调用的位置 —— 后者保留裸 `inject` 并就地在注释里说明原因（`injectFromChain` 依赖 `getCurrentInstance()`，只能在 setup 同步执行期使用）。

与裸 `inject` 的差异要留意两处：

- **读取起点**：`injectFromChain` 从**自己实例**的 `provides` 起步（裸 `inject` 从父级起步）。同一实例内「先 `provide` 再 `inject` 同名键」会读到自己而非父级 —— 需要读父级透传时**必须先 `inject` 再 `provide`**（`theme-scope.ts` 的 `themeTeleportKey`、`Drawer` 的 `parentDrawerOptsKey` 均按此顺序书写）；
- **无告警**：不再输出 Vue 的 `injection "Symbol(...)" not found` 开发期告警。需要「缺失即报错」的通道由消费方显式抛错（`useModal` / `useMessage` / `useDialog` / `useNotification` / `useLoadingBar`），可选通道则显式兜底。

### 键定义范例

```ts
/**
 * 当前作用域的实际模式：嵌套实例未显式传 mode 时继承父级
 *
 * - 提供方：`ConfigProvider`（`useThemeScope`）
 * - 消费方：`useThemeScope`（嵌套实例继承父级模式）、`Button`（按模式取组件级主色）
 * - 响应式：是（`Ref<ResolvedMode>`）
 * - 未命中：`undefined`，按「无显式模式」处理
 */
export const themeModeKey: InjectionKey<Ref<ResolvedMode>> = Symbol('vaThemeMode')
```

### 新增键的检查清单

1. 值类型已定义接口 / 别名，无 `any`；
2. 变量名符合 S2 / S3，描述串符合 S4；
3. 定义位置符合 S6，未出现在 `.vue` 内；
4. `provide` 侧全库唯一；
5. 消费侧用 `injectFromChain` 且有明确兜底；
6. JSDoc 按 S9 填写；
7. 补测试：`typeof key === 'symbol'`、命中 / 未命中各一条；涉及外观或层级的键再补「`app.runWithContext` 上下文创建」场景一条（`tests/injection-contract.spec.ts`）。

### 守护

- ESLint（`eslint.config.js` 的 `custom/no-raw-injection-key`）：字符串字面量作键、裸 `inject()` 均报错，白名单只有 `components/utils/hooks.ts`；
- `pnpm verify:inject-keys`（`scripts/verify-inject-keys.ts`）8 条文本级检查：① 键必须是 `Symbol` 且带 `: InjectionKey<T>`；② 变量名 `camelCase` + `Key`；③ 描述串 = `va` + 变量名去 `Key`；④ 键不得定义在 `.vue`（含不带 `export` 的写法）；⑤ `provide` / `inject` / `injectFromChain` 不得用字符串字面量；⑥ 三者首参必须是已声明的 Symbol 键（拦 `export const menuKey = 'menu'` 这类字符串常量冒充）；⑦ 组件内不得裸 `inject`；⑧ 公共入口不得导出注入键（`MenuKey` / `DropdownKey` 等公开类型是合法导出，脚本按已识别的键名精确匹配）。
- 单测（`tests/injection-contract.spec.ts`）盯运行期语义，脚本盯文本形态 —— 两者不重叠：脚本不跑组件、单测不读源码。

### 取舍记录

| 决策 | 选择 | 理由 |
| :-- | :-- | :-- |
| 用字符串键 + 短前缀做注入令牌 | **不采用** | 字符串键的唯一收益是「跨副本匹配」，而 `vue` 是 peerDependency、库单实例；代价是宿主同名 `app.provide()` 可劫持（实测 `useZIndex` 抛 `manager.allocate is not a function`） |
| 用 `Symbol.for()` | **不用** | 注入链路依赖的 Vue 运行时本身无法跨副本共享 `provides`，收益不成立且污染全局注册表 |
| 集中到单一 `keys.ts` | **不集中** | 会形成 `utils → 组件目录类型` 的反向依赖与循环依赖 |
| 描述串用「小写空格短语 + 条件编译」 | **不采用** | 仓库无条件编译常量，条件描述串会让「描述串 = va + 变量名」无法静态校验 |

## 单组件目录的辅助文件

单组件目录并非固定为「`Xxx.vue` + `index.ts`」两个文件，可按需在同一目录内增加辅助模块，例如：

```
components/modal/
├── Modal.vue           # 组件本体
├── ModalProvider.vue   # Provider
├── useModal.ts         # Hook
├── ModalRenderHost.ts  # 辅助模块（渲染宿主等内部实现细节）
└── index.ts            # 入口
```

## 无样式组件

组件库的样式一律写在 SFC 的 `<style lang="less">` 块内（全局命名空间方案，不使用 `scoped`；唯一的独立样式文件是 `components/style/global.less`），因此「无样式组件」指的是 **SFC 内没有 `<style>` 块的组件**——按需引入时不能引用其并不存在的 `Xxx.css`。这类 SFC 分三种情况处理：

| 情况 | 组件 | 处理方式 |
| :--- | :--- | :--- |
| 业务组件，自身完全无样式 | `ConfigProvider` / `Highlight` / `NumberAnimation` / `PickerIcon` / `Watermark` | 登记在 `style-deps.ts` 的 `stylelessComponents` 白名单中：resolver 返回空 sideEffects，样式入口生成器跳过（自身样式入口不生成，但**与有自身 CSS 的组件共用产物目录**时，该目录的入口仍会产出，其中不得引用它的 `Xxx.css`） |
| 命令式 API 的 Provider | `MessageProvider` / `ModalProvider` / `DialogProvider` / `NotificationProvider` / `LoadingBarProvider` | 在 `styleSources` 中登记其底层组件（如 `MessageProvider: 'Message'`、`LoadingBarProvider: 'LoadingBar'`），与底层组件**共用同一个样式入口** |
| 子组件，样式定义在父 SFC 内 | `DescriptionsItem`（`Descriptions.vue`）、`SelectOption` / `SelectOptGroup`（`Select.vue`）、`MenuItem` / `MenuSubMenu` / `MenuItemGroup` / `MenuDivider`（`Menu.vue`） | 在 `styleSources` 中登记父组件（如 `DescriptionsItem: 'Descriptions'`、`MenuItem: 'Menu'`），否则 resolver 会指向并不存在的入口目录 |

> 新增无 `<style>` 块的 SFC 时，必须同步在 `components/utils/style-deps.ts` 中登记（白名单或 `styleSources`），
> 否则按需引入会引用不存在的样式入口。`tests/resolver.spec.ts` 会扫描 `components/**/*.vue` 自动校验登记完整性。

## 主题系统

- **配置面**：`components/theme/derive.ts` 中的 7 个颜色种子（`primary` / `success` / `warning` / `error` / `info` / `neutralText` / `neutralBg`），默认主色 `#1677ff`。
- **派生**：`components/theme/derive.ts`（单文件）按固定档位映射（`@ant-design/colors` 生成色阶 → 浅底 1 / 描边 3 / 链接悬停 4 / 悬停 5 / 常态与主色文字 6 / 按下 7）并组装 42 个变量，构建期与运行期共用；产物只含 sRGB `#hex` / `rgba()`。不做对比度兜底：品牌色偏浅时由使用者换色，而不是系统改写。
- **默认表**：`build/gen-theme.ts` 在 vite `buildStart` 生成 `components/style/generated/theme.css`（`:root` 浅色表 + `[data-va-mode='dark']` 暗色表，各 42 个变量；暗色表另带 `color-scheme: dark`，让原生滚动条与表单控件同步），由 `components/style/global.less` 以 `@import (inline)` 并入每份样式产物，因此按需引入天然携带默认表。
- **载体**：`ConfigProvider` 只做「合并种子 → 调派生 → 写作用域变量」。未传 `theme` 时不写任何变量；默认 `abstract=false`，写自己的包裹元素（SSR 可直接序列化，首帧即正确）；显式 `abstract=true` 的最外层实例写 `<html>`（`onMounted` 后，SSR 不执行）；卸载时恢复写入前的快照。
- **组件级主色**：`theme.components.<Component>.primaryColor` 只接受一个通用主色，Provider 用 `deriveColorStates` / `deriveFocusShadow` 展开成两组变量写到同一作用域节点：内部桥 `--va-cp-<component>-primary-*`（所有组件通用，覆盖该组件全部主色使用点）与注册表 `themeRole` 公开令牌（Button / Slider / Menu 的细粒度覆盖入口）。支持清单见 `component-vars.ts` 的 `THEME_COMPONENTS`，未登记键开发环境告警；只配置组件、没有 `seed` / `mode` 的 `abstract=true` 实例不参与 `<html>` 写入权仲裁（需改用 `false` 或补全局主题）。
- **暗色**：`mode` 是派生入参而不是第二套种子；只切 `mode` 时只写 `data-va-mode`，由静态表接管；`mode="auto"` 监听 `prefers-color-scheme` 并在卸载时解除。
- **填充档位**：`--va-fill-color-1/2/3/4` 依次为三级 / 二级 / 最强 / 最淡的中性叠加，编号不代表强度；最淡的底纹与默认标签底用 `fill-color-4`，水印等需要更高可见度的默认色用 `fill-color-3`。
- **只读快照**：`provide(themeSnapshotKey, snapshot)` 仅供 canvas / SVG / 第三方 JS 读取，禁止借它写行内变量。`Watermark` 是首个消费者：默认水印色取快照里的 `--va-fill-color-3`（浅色 .15 黑 / 暗色 .18 白），主题变化时重绘；无 Provider 时回读 `<html>` 上的静态变量表并监听其 `data-va-mode` / `class`（纯 CSS 暗色切换同样跟随），SSR 才回落浅色默认。
- **文档一致性口径**：机械清单（组件令牌）由 `scripts/gen-component-vars-doc.ts` 生成，`tests/component-vars.spec.ts` 逐字节守护，生成物需提交；`定制主题` 页的叙事段（颜色变量清单、已知限制的理由）手写、只保证结论正确，不做逐值自动化 —— 新增可枚举清单优先走生成，不要再手写第二张表。
- **取色出口**：公开 `derive(seed, mode)` 供 JS / canvas / SVG 场景取与 `--va-*` 逐值一致的结果；旧版色板 / 透明度色工具（`getColorPalettes` / `getAlphaColor`）已移除，焦点环所需的「等效半透明色」作为私有函数 `alphaOver` 留在 `theme/derive.ts`。
- **演示站 / 文档站的暗色**：两处的主题开关都直接驱动 `ConfigProvider.mode` —— 演示站改写 `src/theme.ts` 的共享 `theme`（`layouts/GlobalLayout.vue`），文档站把 VitePress 的 `useData().isDark` 映射成 `mode`（`docs/.vitepress/theme/index.ts`）；两处均不使用 `html.dark` + `filter: invert()` 模拟暗色（旧的 `toggleDark()` 工具函数已随本版本移除，暗色统一由 `mode` / `data-va-mode` 驱动）。
