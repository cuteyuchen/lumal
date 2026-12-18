# 0.1.3-beta 发布执行记录

日期：2026-12-18。状态：版本与文档已准备，等待正式 Release Gate 与 npm 发布；
门禁 run、artifact 与 registry 证据在发布完成后补入本记录。

## 版本与授权

- 十个公共包统一为 `0.1.3-beta`，工作区内部依赖同步为 `^0.1.3-beta`；
  私有应用保持 `0.0.0`，只更新内部依赖。
- 代码提交与版本准备提交推送至 `master`，附注标签 `v0.1.3-beta`
  指向发布提交；标签创建后不移动。
- 维护者明确要求提交、推送全部代码并发布 `0.1.3-beta`。本记录不代表授权生产部署，
  正式发布时 `DEPLOY_PRODUCTION` 未启用，deploy 应为 skipped。
- 上一版 `0.1.2-beta` 已发布，不复用版本、不重跑旧发布链、不移动旧标签。
  发布作业在任一 `publish` 前逐包只读查询 registry，任一已发布、部分发布、
  网络或 registry 异常均中断。

## 变更内容

- `@lumal/core` 的 `LumalCrudTable` 新增 `table.tableProps`：与默认 `height: '100%'`、
  `border: true` 合并后透传给底层 `ElTable`，支持 `spanMethod` 单元格合并等能力；
  合并对象通过 `computed` 保持引用稳定，避免无谓重渲染。
- 菜单选中态修复：侧边栏与顶部导航的父级分组在子项命中当前路由时展示弱选中态
  （主色文字、极浅底色、中等字重、独立 `is-parent-active` 类），叶子当前项保留更强的
  填充底色与字重，父子选中状态清晰可区分；补充对应组件与导航单测。
- 其余九包仅同步固定发布组版本与内部依赖，未更改运行时 API。
- 新增文档 `docs/core-api.md` 中 `table.tableProps` 说明、公共包更新日志与总更新日志。

## 本地预检

- `pnpm release:verify`：十包版本、内部依赖与 lockfile 一致。
- `pnpm lint`、`pnpm format:check`、`@lumal/core` 单测通过。

## 正式门禁

待发布后补入：Release Gate run、四个校验作业、十包串行发布作业与
`lumal-npm-dist-<sha>` artifact。

## Registry 与同次产物

待发布后补入：十包 `npm view <name>@0.1.3-beta version dist.integrity dist-tags`、
`beta` 指向与既有 `latest` 快照对比。

## 风险与边界

- 菜单父级弱选中态为纯样式增强，不改变既有路由与权限行为。
- `table.tableProps` 透传会覆盖默认的 `height` / `border`，使用方需自行保证表格尺寸约束。
