# @lumal/core

## 0.1.3-beta (2026-12-18)

- `LumalCrudTable` 新增 `table.tableProps` 配置，与默认 `height: '100%'`、`border: true`
  合并后透传给底层 `ElTable`，支持 `spanMethod` 单元格合并等表格能力；合并对象保持引用稳定。
- 修复菜单选中态展示：侧边栏与顶部导航的父级分组在子项命中当前路由时展示弱选中态
  （主色文字、极浅底色、中等字重），叶子当前项保留更强的填充底色与字重，父子状态清晰可区分。
- 与十包固定发布组同步为 0.1.3-beta，未更改其他组件、主题与 API。

## 0.1.2-beta (2026-11-12)

- 新增 `@lumal/core/composables` 版本检查：`createVersionChecker` / `useVersionCheck`、
  `resolveVersionManifestUrl` 与 `VersionCheckError`；首查直接比较客户端 `buildId`，
  支持轮询、隐藏暂停、联网恢复、单飞请求、超时与非法响应容错、关闭提示和刷新守卫。
- 停止或卸载会清理计时器、可见性/联网监听与在途请求；不新增运行时依赖。
- 与十包固定发布组同步为 0.1.2-beta，未更改既有组件、主题与 API。

## 0.1.1-beta (2026-10-30)

- 原生标签按钮显式继承主题字体，修复 vw 适配后按钮缩小而 UA 字号保持不变、文字溢出的问题。
- 包含下方未发布的 0.1.0-beta 纯 vw 与主题设置变更；同步固定包组内部依赖。

## 0.1.0-beta (2026-10-28)

- 主题 token、Header/Tabbar/侧栏、布局及表格/表单等数字设计尺寸遵循项目唯一 vw 配置。
- 纯 vw 时保留桌面结构，关闭适配时仍支持原响应式断点；实际定位坐标不重复缩放。
- Element Plus 主题改为逐 CSS 文件导入，消费者按明确来源授权转换。
- 纳入共享 Dropdown 主题样式修复；保留其他下拉菜单的点击、悬停与焦点反馈。
- 主题设置按外观、布局和通用分类，补齐键盘导航；新增 `visibility`、`LumalPreferencesVisibility`、`ResolvedPreferenceVisibility` 和 `resolvePreferenceVisibility`，只控制入口显隐，不改写或持久化隐藏项配置。
- 默认侧栏设计宽度调整为 200px，内容间距为 12px；Admin 的设置抽屉、主题切换入口和示例同步接线。

## 历史开发记录（已由后续候选吸收）

以下保留当时记录，不是当前适配菜单或公共 API 的使用说明。

- 补齐共享主题入口的 Dropdown 样式，修复 Admin 适配菜单及其他下拉菜单退化为原生列表、整行点击区域和交互反馈缺失的问题。

## 0.0.7-beta (2026-10-26)

### Patch Changes

- 与十包 fixed-group 同步为 0.0.7-beta；本轮未更改 Core 运行时 API，保留 minimal/request 和主题字号边界。

## 0.0.6-beta (2026-10-25)

### Patch Changes

- 隔离会话切换后的迟到 401、认证刷新、取消和不可重放写请求，保留公开 Parser / Hook / Adapter 契约。
- 修复无业务 field 的序号列、跨页序号、选中行导出和派生表单/字典过滤，普通字段列保持类型安全。
- 移除 Element Plus 已删除的空样式入口，保留主题字号偏好及 minimal/request 无 UI 消费边界。
- 同步内部依赖至 0.0.6-beta；联合列类型的升级注意事项见仓库升级指南。

## 0.0.5-beta (2026-10-20)

### Minor Changes

- Schema Form 新增保留值的动态 `visible` 和 `submitDisabled`，供高频迁移表单使用。

### Patch Changes

- 关闭原生 HTML 必填拦截，由 Schema 校验统一呈现错误；修复跨会话认证刷新任务复用。
- 同步内部图标依赖至 0.0.5-beta，维持 minimal/request 无 UI 消费边界。

## 0.0.4-beta (2026-10-20)

### Patch Changes

- 落实 onRequest URL 改写契约，缓存、认证作用域、重复提交、错误报告及刷新重放使用最终请求上下文。
- 修复多根路由页面的 Transition/KeepAlive 切换，保留标签关闭、刷新与缓存淘汰生命周期；关闭动画不启用 out-in。
- 修复内容最大化的零宽度和表格插槽回显，统一导航、全屏等状态图标，补齐 radio-button 主题样式。
- Core 与图标依赖同步为 0.0.4-beta，minimal/request 保持轻量边界。

## 0.0.3-beta (2026-10-16)

### Minor Changes

- 新增 `@lumal/core/minimal`，不引用默认 UI 注册表，按需接入组件与插件，字典默认关闭。
- 请求缓存增加身份与租户隔离、显式作用域及 `clearCache()`；默认仅缓存 GET，非 GET 需要显式 key。
- `LumalRouterView` 增加 `cacheKeys`，打通标签关闭和按标签刷新；缓存默认最多 20 项，并遵守 `meta.keepAlive=false`。

### Patch Changes

- 修复字典删除、清空和手动赋值后的旧请求回填、错误与 loading 竞态。
- 路由进度和 loading 改为反映真实导航状态；修复 Esc 退出最大化及新窗口 history/base 地址。
- 标签快照先恢复后持久化、恢复时限量，卸载不再写回已清理快照。
- 全局搜索补齐弹窗焦点约束与恢复，内存 Storage 兜底收敛为共享工具。

## 0.0.2-beta (2026-08-01)

### Minor Changes

- Add the unified static and remote menu route runtime, navigation discovery components, permission access control, and persisted navigation and font-size preferences. Nested route guards enforce ancestor permissions and roles, and generated admin projects now use the same menu runtime.
- Expose live selected rows, selected row keys, and a shared clear-selection action through the CRUD table toolbar actions slot.

### Patch Changes

- 让 mixed-nav 顶级目录默认只切换侧栏分组，并提供可配置的子菜单自动激活；同时保留后端菜单重定向，避免首个子项为外链时误跳转和菜单高亮错位。
- 修复应用插件安装顺序和脚手架发布后的依赖版本同步，并统一多包版本发布策略。
- 优化后台布局的面包屑落点、侧栏退场动画和普通路由页面自然高度，避免宽屏页面内容被强制拉伸。
