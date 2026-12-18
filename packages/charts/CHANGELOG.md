# @lumal/charts

## 0.1.3-beta (2026-12-18)

- 与十包 fixed-group 同步为 0.1.3-beta；本轮未更改本包运行时 API。

## 0.1.2-beta (2026-11-12)

- 与十包 fixed-group 同步为 0.1.2-beta；本轮未更改本包运行时 API。

## 0.1.1-beta (2026-10-30)

- 包含下方未发布的 0.1.0-beta 设计尺寸接线；同步固定发布组及内部依赖。
- 保持 ECharts 业务数据、实际测量与外部动态 option 的显式适配边界。

## 0.1.0-beta (2026-10-28)

- 公共 CSS 支持消费者统一 vw 转换，同步固定发布包组依赖。
- 数字宽高与面板宽度为设计 px，内部通过轻量 Viewport 工具换算；显式字符串保留单位语义。
- 引擎业务数据、实际测量和外部动态 option 不自动扫描或换算。

## 0.0.7-beta (2026-10-26)

### Patch Changes

- 与十包 fixed-group 同步为 0.0.7-beta；本轮未更改图表 API 或引擎 peer。

## 0.0.6-beta (2026-10-25)

### Patch Changes

- 与十包 fixed-group 同步为 0.0.6-beta；保持 ECharts / vue-echarts peer 和现有公开 API。

## 0.0.5-beta (2026-10-20)

### Patch Changes

- 与 fixed-group 公共包同步为 0.0.5-beta；本轮无图表运行时 API 变化。

## 0.0.4-beta (2026-10-20)

### Patch Changes

- 仅统一九包版本，无新增运行时 API；继续使用 ECharts 6 / vue-echarts 8 peer。

## 0.0.3-beta (2026-10-16)

### Minor Changes

- 图表 peer 依赖升级为 ECharts 6 / vue-echarts 8，开发与示例使用 ECharts 6.1.0 / vue-echarts 8.3.2。
- 不再声明兼容 ECharts 5 / vue-echarts 7；默认主题、图例及标签布局遵循 ECharts 6。

### Patch Changes

- 正确转发 VChart 图表事件，动画优先级调整为显式 prop、option、reduced-motion 默认值。
- 移除重复 resize 监听，接通 chartWidth/tableWidth 布局样式。
- 增加真实 SVG 引擎的更新、系列删除与销毁回归。

## 0.0.2-beta (2026-08-01)

- Version bump only, to stay in lockstep with the other @lumal packages.
