---
"@lumal/core": patch
---

`LumalCrudTable` 新增 `table.tableProps` 配置，与默认 `height: '100%'`、`border: true` 合并后透传给底层 `ElTable`，支持 `spanMethod` 单元格合并等表格能力，并保持透传对象引用稳定。
