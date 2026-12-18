# 0.1.3-beta 发布执行记录

日期：2026-12-18。**十包已发布，正式门禁、同次产物与 registry 核验通过；生产部署未启用。**
发布命令成功、registry 可见性与消费者验证分别记录，不相互替代。

## 版本与授权

- 十个公共包统一为 `0.1.3-beta`，工作区内部依赖同步为 `^0.1.3-beta`；
  私有应用保持 `0.0.0`，只更新内部依赖。
- 代码提交 `82d0bf1` 与版本准备提交 `e2dc0aa` 推送至 `master`，附注标签 `v0.1.3-beta`
  指向 `e2dc0aa`；标签创建后不移动。
- 维护者明确要求提交、推送全部代码并发布 `0.1.3-beta`。本记录不代表授权生产部署，
  正式发布时 `DEPLOY_PRODUCTION` 未启用，deploy 为 skipped。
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
- 更新 `docs/core-api.md` 中 `table.tableProps` 说明、公共包更新日志与总更新日志。

## 本地预检

- `pnpm release:verify`：十包版本、内部依赖与 lockfile 一致。
- `pnpm lint`、`pnpm format:check`、`pnpm release:boundaries`、`pnpm release:workflows` 通过。
- `@lumal/core` 单测 37 文件 / 434 项与类型检查通过；`pnpm test:scripts` 161 项通过。
- 完整生产 E2E、独立 tarball 消费者与站点构建由下方正式门禁在 Ubuntu / Windows 复核。

## 正式门禁

[Release Gate 50211645927](https://github.com/cuteyuchen/lumal/actions/runs/50211645927)
由 `v0.1.3-beta` 标签 push 触发，源提交
`e2dc0aa968c1c88c8028257aeb43d562bff14437`，四个校验全部成功后才发布十包，
没有复用历史通过状态。

| 校验 / 作业 | Job | 结果 / 时间（UTC） |
| --- | --- | --- |
| 版本、lockfile、tag、工作流安全与 actionlint | `154857391458` | success，02:43:52–02:44:21 |
| Windows lint、格式、单测、类型、构建与视觉检查 | `154857636734` | success，02:44:23–02:52:02 |
| Ubuntu 完整 `pnpm release:check` | `154857636816` | success，02:44:27–03:11:04 |
| Docs / Cockpit / DataV 静态站点构建与预算 | `154869018479` | success，03:11:27–03:17:28 |
| 十包串行发布，复用本次校验的 npm dist | `154871760553` | success，03:17:34–03:18:14 |
| 生产部署 | `154872087235` | skipped（`DEPLOY_PRODUCTION` 未启用） |

master 分支 CI `50211603016` 同样通过；本版未使用分支手动 dry-run 代替正式门禁。

## Registry 与同次产物

正式 npm artifact：`17190054146`，
`lumal-npm-dist-e2dc0aa968c1c88c8028257aeb43d562bff14437`。
解压后为 **704 个 dist 文件 / 1,890,390 bytes**，不是工作区遗留 dist。
相较 `0.1.2-beta` 的 704 文件 / 1,887,686 bytes，文件数不变，增加 2,704 bytes，
对应 `LumalCrudTable` `tableProps` 与菜单父级弱选中态实现。

十包 `beta` 均指向 `0.1.3-beta`，`latest` 与发布前快照一致：
`@lumal/viewport` 为 `0.0.6-beta`，其余九包为 `0.0.1-beta`。
逐包 `version` 与 `dist.integrity` 已通过 registry 查询核对；同次产物中
`@lumal/core` 的 `dist` 包含 `is-parent-active` 与 `tableProps` 实现。

| 包 | `dist.integrity` |
| --- | --- |
| `@lumal/viewport` | `sha512-NrEjCEJmIBhuBsvpi66+/d0qbV850+waLzcJTmNF72C48FsqFuOI3fD0Ixw7rNruHbuQDlQQT7FOl2GqxWSnog==` |
| `@lumal/icons` | `sha512-rjIBsnooUCI71ZfOsd1FlFVxiBXlL79aSviaWUULtq5Z/36MPrk/ODIcASjLYTHRkIdZELAYdCBKISDM+cvrQg==` |
| `@lumal/icons-vue` | `sha512-P5UQcjA7TIiXV3ScE+Cpsv3dUoERzxJEM7kUUhkL+9gYacCNl2ReQrIu8KLwUQusc0hJBlrs9psfey+Bi+PCxg==` |
| `@lumal/core` | `sha512-vku8uMscXmCFY7lGgArbnFpe2EwkgVgTNJUV/LhI5y+G5XLd1fmEUkHunRdb3ucm0Dsr+2hV9xMK1sNaPfirWw==` |
| `@lumal/charts` | `sha512-cRuMASUxxExlF9neGebpY8+Gucii4URKgLcv/Sl01Pc7s1KZaMxyZDn1H1VU5S455HSzq1Rs0scp+cEDe5rLJQ==` |
| `@lumal/datav` | `sha512-qnXA2zSji3YFoanqskAOOdNRlgnQ4FM32aT6+0RvlU2YOwSbtvFFo4bWyxZ3Wl+ZkEueB+GjO8UGtHiik5QzZw==` |
| `@lumal/cockpit` | `sha512-MMKWYziI6Ix+WDMVM+HOn+3gn7m+mu9jEkyGqLCaTAmt6+7+Ygn2XQRjKGrmLPp775No3ZMPW4D+hWm/hBiLwQ==` |
| `@lumal/vben-compat` | `sha512-v4ZZkPAYraq4KciS9FVdLPd+h00PC/ajhrAvdpITJocRoZq/O3NLu/8I5GCIYczwDFl7cw5m4N6XAvgh32rTow==` |
| `@lumal/vite` | `sha512-tzWpSvQg72Wv5B8e2auCjRAFlIR9d0zc1KGr7njgZQe1sO3RBWP/PF1rsNpq9kXedMaAURbwJEb3mwf2ploRmA==` |
| `create-lumal-admin` | `sha512-flmw9ty5xseXjFXnySLumR0kUGJ9gIa2QcRjd/z2xkbnOlYR/QBYQ3tQusYHU392b9XRjScMMzvuVL6xmFbWbw==` |

## 风险与边界

- 菜单父级弱选中态为纯样式增强，不改变既有路由与权限行为。
- `table.tableProps` 透传会覆盖默认的 `height` / `border`，使用方需自行保证表格尺寸约束。
- 本次未启用生产部署，Docs / Admin / Cockpit / DataV Guide / Compat 线上站点未随本版更新，
  仍以各自最近一次部署记录为准。