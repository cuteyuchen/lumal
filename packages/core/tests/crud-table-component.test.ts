import type { CrudToolbarSlotProps } from '../src/exports/components'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { computed, h, nextTick } from 'vue'
import { deriveCrudFormSchemas, LumalCrudTable } from '../src/components/crud-table'
import { useCrudDialog } from '../src/components/crud-table/useCrudDialog'
import { LumalPagination } from '../src/components/pagination'
import { LumalSchemaForm } from '../src/components/schema-form'
import { LumalSchemaTable } from '../src/components/schema-table'
import { createDictionaryStore, dictionaryContextKey } from '../src/dictionary'
import { elementPlusStubs } from './helpers/element-plus-stubs'

async function flushPromises(): Promise<void> {
  await Promise.resolve()
  await nextTick()
}

describe('lumal crud table', () => {
  it('会从列配置派生编辑表单并保留字典及显示范围', () => {
    expect(deriveCrudFormSchemas([
      { type: 'index', label: '序号', showInForm: true },
      {
        dictionary: 'status',
        field: 'status',
        label: '状态',
        showInTable: false,
      },
      {
        component: 'textarea',
        field: 'remark',
        label: '备注',
        showInForm: false,
      },
      {
        field: 'action',
        label: '操作',
      },
    ])).toEqual([
      expect.objectContaining({
        component: 'select',
        dictionary: 'status',
        field: 'status',
        label: '状态',
      }),
    ])

    expect(deriveCrudFormSchemas(
      [{ dictionary: 'status', field: 'status', label: '状态' }],
      [{ component: 'input', field: 'name', label: '显式字段' }],
    )).toEqual([{ component: 'input', field: 'name', label: '显式字段' }])
  })

  it('序号列从当前CRUD分页计算，但不生成第二个分页器或编辑字段', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        columns: [{ type: 'index', label: '序号' }, { field: 'name', label: '名称' }],
        rows: [{ id: 1, name: '项目' }],
        total: 100,
        page: 3,
        pageSize: 20,
      },
    })
    const table = wrapper.findComponent(LumalSchemaTable)
    expect(table.props()).toMatchObject({ page: 3, pageSize: 20, pagination: true })
    expect(wrapper.findAllComponents(LumalPagination)).toHaveLength(1)
    const indexColumn = table.findAllComponents({ name: 'ElTableColumn' })[0]!
    expect(indexColumn.props('type')).toBe('index')
    expect(indexColumn.props('formatter')({}, {}, undefined, 0)).toBe('41')
    await wrapper.get('[data-action="create"]').trigger('click')
    expect(wrapper.findAll('.el-dialog [data-field]').map(field => field.attributes('data-field'))).toEqual(['name'])
  })

  it('合并 table.tableProps 透传给底层表格，并保持引用稳定避免重渲染丢失', async () => {
    const spanMethod = vi.fn()
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        rows: [{ id: 'row-1', name: '第一个' }],
        table: {
          columns: [{ field: 'name', label: '名称' }],
          tableProps: {
            spanMethod,
            stripe: true,
          },
        },
      },
    })

    const table = wrapper.findComponent(LumalSchemaTable)
    const tableProps = table.props('tableProps')
    expect(tableProps).toMatchObject({
      border: true,
      height: '100%',
      spanMethod,
      stripe: true,
    })

    await wrapper.setProps({ rows: [{ id: 'row-2', name: '第二个' }] })
    expect(wrapper.findComponent(LumalSchemaTable).props('tableProps')).toBe(tableProps)
  })

  it('会组合查询表单、表格、分页和 Element Plus 操作按钮', () => {
    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        title: '项目列表',
        querySchemas: [
          {
            field: 'keyword',
            label: '关键词',
            component: 'input',
          },
        ],
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rows: [
          {
            id: 'row-1',
            name: 'Lumal',
          },
        ],
        rowKey: 'id',
        total: 1,
      },
    })

    expect(wrapper.find('.lumal-page').exists()).toBe(false)
    expect(wrapper.find('.lumal-schema-table__toolbar-title').text()).toBe('项目列表')
    expect(wrapper.find('.lumal-crud-table__query').exists()).toBe(true)
    expect(wrapper.findComponent(LumalSchemaForm).exists()).toBe(true)
    expect(wrapper.findComponent(LumalSchemaTable).exists()).toBe(true)
    expect(wrapper.findComponent(LumalPagination).exists()).toBe(true)
    expect(wrapper.find('[data-action="search"]').exists()).toBe(true)
    expect(wrapper.find('[data-action="reset"]').exists()).toBe(true)
    expect(wrapper.find('[data-action="create"]').exists()).toBe(true)
  })

  it('会把表格标题、默认右侧新增和筛选、刷新、全屏、列设置放在同一工具栏', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        dataSource: {
          create: vi.fn().mockResolvedValue({}),
          fetch: vi.fn().mockResolvedValue({ items: [], total: 0 }),
        },
        table: {
          columns: [{ field: 'name', label: '名称' }],
          showColumnSettings: true,
        },
        title: '项目列表',
        query: {
          schemas: [{ field: 'keyword', label: '关键词' }],
        },
      },
    })

    await flushPromises()

    const toolbar = wrapper.find('.lumal-schema-table__toolbar')
    const toolbarTitle = toolbar.find('.lumal-schema-table__toolbar-title')
    const actions = toolbar.find('.lumal-crud-table__toolbar')
    const tools = toolbar.find('.lumal-schema-table__toolbar-tools')
    const createButton = actions.find('[data-action="create"]')
    const queryToggleButton = tools.find('[data-action="toggle-query-panel"]')
    const refreshButton = tools.find('[data-action="refresh"]')
    const fullscreenButton = tools.find('[data-action="fullscreen"]')
    const columnSettingsButton = tools.find('[aria-label="列设置"]')

    expect(toolbarTitle.text()).toBe('项目列表')
    expect(actions.classes()).toContain('is-right')
    expect(createButton.text()).toContain('新增')
    expect(tools.find('[data-action="create"]').exists()).toBe(false)
    expect(refreshButton.text()).toBe('')
    expect(refreshButton.attributes('aria-label')).toBe('刷新')
    expect(fullscreenButton.text()).toBe('')
    expect(fullscreenButton.attributes('aria-label')).toBe('全屏')
    expect(columnSettingsButton.exists()).toBe(true)
    expect(queryToggleButton.attributes('aria-label')).toBe('隐藏筛选条件')

    await queryToggleButton.trigger('click')
    expect(wrapper.find('.lumal-crud-table__query').isVisible()).toBe(false)
    expect(queryToggleButton.attributes('aria-label')).toBe('显示筛选条件')
  })

  it('移动端使用独立的查询默认状态并透传紧凑操作列宽', async () => {
    const listeners = new Set<(event: MediaQueryListEvent) => void>()
    const mediaQuery = {
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.add(listener),
      matches: true,
      removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.delete(listener),
    }
    vi.stubGlobal('matchMedia', vi.fn(() => mediaQuery))

    try {
      const wrapper = mount(LumalCrudTable, {
        global: { stubs: elementPlusStubs },
        props: {
          query: {
            mobileDefaultVisible: false,
            schemas: [{ field: 'keyword', label: '关键词' }],
          },
          rows: [{ id: 'row-1', name: 'Lumal' }],
          table: {
            columns: [{ field: 'name', label: '名称' }],
            mobileActionWidth: 72,
          },
        },
      })
      await flushPromises()

      const isQueryPanelShown = () => {
        const panel = wrapper.find('.lumal-crud-table__query')
        const style = panel.attributes('style') ?? ''
        return panel.exists() && !/display:\s*none/.test(style)
      }
      const queryToggle = wrapper.find('[data-action="toggle-query-panel"]')
      expect(isQueryPanelShown()).toBe(false)
      expect(queryToggle.attributes('aria-expanded')).toBe('false')
      expect(wrapper.findComponent(LumalSchemaTable).props('mobileActionWidth')).toBe(72)

      await queryToggle.trigger('click')
      await flushPromises()
      expect(wrapper.find('[data-action="toggle-query-panel"]').attributes('aria-expanded')).toBe('true')
      expect(isQueryPanelShown()).toBe(true)

      listeners.forEach(listener => listener({ matches: false } as MediaQueryListEvent))
      await nextTick()
      expect(isQueryPanelShown()).toBe(true)

      listeners.forEach(listener => listener({ matches: true } as MediaQueryListEvent))
      await nextTick()
      expect(isQueryPanelShown()).toBe(true)

      wrapper.unmount()
    }
    finally {
      vi.unstubAllGlobals()
    }
  })

  it('仅在传入标题时显示工具栏标题，并允许业务操作显式放在左侧', () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        columns: [{ field: 'name', label: '名称' }],
        formSchemas: [{ field: 'name', label: '名称' }],
        rows: [],
        title: '数据列表',
        toolbar: {
          actionsPosition: 'left',
        },
      },
    })

    expect(wrapper.find('.lumal-schema-table__toolbar-title').text()).toBe('数据列表')
    expect(wrapper.find('.lumal-crud-table__toolbar').classes()).toContain('is-left')

    const wrapperWithoutTitle = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        columns: [{ field: 'name', label: '名称' }],
        rows: [],
      },
    })
    expect(wrapperWithoutTitle.find('.lumal-schema-table__toolbar-title').exists()).toBe(false)
  })

  it('toolbar-actions 插槽会实时提供选择状态并可清空选择', async () => {
    const row = { id: 'row-1', name: 'Lumal' }
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        columns: [{ field: 'name', label: '名称' }],
        rowKey: 'id',
        rows: [row],
        selection: true,
      },
      slots: {
        'toolbar-actions': ({
          clearSelection,
          selectedRowKeys,
          selectedRows,
        }: CrudToolbarSlotProps) => h('button', {
          'data-action': 'clear-toolbar-selection',
          'data-selected-keys': selectedRowKeys.join(','),
          'data-selected-rows': String(selectedRows.length),
          'onClick': clearSelection,
        }, '清空选择'),
      },
    })

    const table = wrapper.findComponent(LumalSchemaTable)
    table.vm.$emit('selectionChange', [row], ['row-1'])
    await nextTick()

    const clearButton = wrapper.find('[data-action="clear-toolbar-selection"]')
    expect(clearButton.attributes('data-selected-rows')).toBe('1')
    expect(clearButton.attributes('data-selected-keys')).toBe('row-1')

    await clearButton.trigger('click')

    expect(clearButton.attributes('data-selected-rows')).toBe('0')
    expect(clearButton.attributes('data-selected-keys')).toBe('')
  })

  it('查询列数会按容器宽度自适应，并允许 query.columns 显式覆盖', async () => {
    let resizeCallback: ResizeObserverCallback | undefined
    class ResizeObserverMock implements ResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = callback
      }

      disconnect(): void {}
      observe(): void {}
      unobserve(): void {}
    }
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)

    try {
      const wrapper = mount(LumalCrudTable, {
        global: { stubs: elementPlusStubs },
        props: {
          columns: [{ field: 'name', label: '名称' }],
          query: {
            schemas: [{ field: 'keyword', label: '关键词' }],
          },
          rows: [],
        },
      })
      const queryForm = wrapper.findComponent(LumalSchemaForm)

      resizeCallback?.([{ contentRect: { width: 600 } } as ResizeObserverEntry], {} as ResizeObserver)
      await nextTick()
      expect(queryForm.props('columns')).toBe(1)
      expect(queryForm.props('labelWidth')).toBe(88)

      resizeCallback?.([{ contentRect: { width: 800 } } as ResizeObserverEntry], {} as ResizeObserver)
      await nextTick()
      expect(queryForm.props('columns')).toBe(2)

      resizeCallback?.([{ contentRect: { width: 1100 } } as ResizeObserverEntry], {} as ResizeObserver)
      await nextTick()
      expect(queryForm.props('columns')).toBe(3)

      resizeCallback?.([{ contentRect: { width: 1300 } } as ResizeObserverEntry], {} as ResizeObserver)
      await nextTick()
      expect(queryForm.props('columns')).toBe(4)

      await wrapper.setProps({
        query: {
          columns: 5,
          schemas: [{ field: 'keyword', label: '关键词' }],
        },
      })
      resizeCallback?.([{ contentRect: { width: 600 } } as ResizeObserverEntry], {} as ResizeObserver)
      await nextTick()
      expect(queryForm.props('columns')).toBe(5)
    }
    finally {
      vi.unstubAllGlobals()
    }
  })

  it('允许应用通过 create-action 插槽替换默认新增按钮', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        formSchemas: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rows: [],
      },
      slots: {
        'create-action': (slotProps: { openCreate: () => void }) => h('button', {
          class: 'custom-create',
          onClick: slotProps.openCreate,
        }, '新增用户'),
      },
    })

    expect(wrapper.find('[data-action="create"]').exists()).toBe(false)
    expect(wrapper.find('.custom-create').text()).toBe('新增用户')

    await wrapper.find('.custom-create').trigger('click')

    expect(wrapper.find('.el-dialog').attributes('data-title')).toBe('新增')
  })

  it('点击搜索会触发 search 并携带查询模型', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        queryModel: {
          keyword: 'Lumal',
        },
        querySchemas: [
          {
            field: 'keyword',
            label: '关键词',
            component: 'input',
          },
        ],
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rows: [],
      },
    })

    await wrapper.find('[data-action="search"]').trigger('click')

    expect(wrapper.emitted('search')?.[0]).toEqual([
      {
        keyword: 'Lumal',
      },
    ])
  })

  it('点击重置会恢复查询默认值并触发 reset', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        queryModel: {
          keyword: '旧值',
        },
        querySchemas: [
          {
            field: 'keyword',
            label: '关键词',
            component: 'input',
            defaultValue: '默认值',
          },
        ],
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rows: [],
      },
    })

    await wrapper.find('[data-action="reset"]').trigger('click')

    expect(wrapper.emitted('update:queryModel')?.[0]).toEqual([
      {
        keyword: '默认值',
      },
    ])
    expect(wrapper.emitted('reset')?.[0]).toEqual([
      {
        keyword: '默认值',
      },
    ])
  })

  it('分页变化会透传 page-change', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rows: [],
        page: 1,
        pageSize: 10,
        total: 35,
      },
    })

    await wrapper.find('[data-action="next"]').trigger('click')

    expect(wrapper.emitted('update:page')?.[0]).toEqual([2])
    expect(wrapper.emitted('pageChange')?.[0]).toEqual([
      {
        page: 2,
        pageSize: 10,
      },
    ])
  })

  it('会渲染默认插槽作为表格扩展内容', () => {
    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rows: [],
      },
      slots: {
        default: '<span class="extra-message">当前展示示例数据</span>',
      },
    })

    expect(wrapper.find('.lumal-crud-table__extra').text()).toBe('当前展示示例数据')
  })

  it('查询表单和表格列会复用 dictionary 字典能力', async () => {
    const rows = [
      {
        id: 'row-1',
        status: 'enabled',
      },
    ]
    const store = createDictionaryStore({
      fetcher: async () => ({
        items: [
          { label: '启用', value: 'enabled' },
          { label: '停用', value: 'disabled' },
        ],
      }),
    })

    const wrapper = mount(LumalCrudTable, {
      global: {
        provide: {
          [dictionaryContextKey as symbol]: {
            store,
          },
        },
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            dictionary: 'status',
            field: 'status',
            label: '状态',
          },
        ],
        querySchemas: [
          {
            dictionary: 'status',
            field: 'status',
            label: '状态',
          },
        ],
        rowKey: 'id',
        rows,
      },
    })

    await Promise.resolve()
    await wrapper.vm.$nextTick()

    expect(wrapper.findAllComponents({ name: 'ElOption' }).map(item => item.props('label'))).toEqual(['启用', '停用'])

    const formatter = wrapper.findComponent({ name: 'ElTableColumn' }).props('formatter') as
      | ((row: Record<string, unknown>, column: unknown, value: unknown, index: number) => unknown)
      | undefined

    expect(formatter?.(rows[0], {}, 'enabled', 0)).toBe('启用')
  })

  it('列上的字典键会同时驱动表格翻译和派生弹窗 options', async () => {
    const rows = [{ id: 'row-1', internal: '隐藏值', status: 1 }]
    const store = createDictionaryStore({
      fetcher: async () => ({
        items: [
          { color: '#16a34a', label: '启用', value: '1' },
          { color: '#94a3b8', label: '停用', value: '0' },
        ],
      }),
    })
    const wrapper = mount(LumalCrudTable, {
      global: {
        provide: {
          [dictionaryContextKey as symbol]: { store },
        },
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            dictType: 'status',
            field: 'status',
            label: '状态',
          },
          {
            field: 'internal',
            label: '内部字段',
            showInForm: false,
          },
          {
            field: 'remark',
            label: '备注',
            showInTable: false,
          },
        ],
        dataSource: {
          create: vi.fn().mockResolvedValue({}),
          fetch: vi.fn().mockResolvedValue({ items: rows, total: 1 }),
        },
      },
    })

    await flushPromises()

    const table = wrapper.findComponent(LumalSchemaTable)
    expect(table.props('columns').map((column: { field: string }) => column.field)).toEqual(['status', 'internal'])

    const formatter = table.findAllComponents({ name: 'ElTableColumn' })[0]?.props('formatter') as
      | ((row: Record<string, unknown>, column: unknown, value: unknown, index: number) => unknown)
      | undefined
    expect(formatter?.(rows[0], {}, 1, 0)).toBe('启用')

    await wrapper.find('[data-action="create"]').trigger('click')
    await flushPromises()

    const dialogForm = wrapper.findAllComponents(LumalSchemaForm).at(-1)
    expect(dialogForm?.props('schemas').map((schema: { field: string }) => schema.field)).toEqual(['status', 'remark'])
    expect(dialogForm?.props('labelWidth')).toBe(88)
    expect(dialogForm?.findAllComponents({ name: 'ElOption' }).map(item => item.props('label'))).toEqual(['启用', '停用'])
  })

  it('会通过标准 dataSource 加载数据并随查询分页刷新', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce({
        items: [{ id: 'row-1', name: 'Lumal' }],
        total: 21,
      })
      .mockResolvedValueOnce({
        items: [{ id: 'row-2', name: 'Admin' }],
        total: 21,
      })

    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        dataSource: {
          fetch,
        },
        queryModel: {
          keyword: 'Lumal',
        },
        querySchemas: [
          {
            field: 'keyword',
            label: '关键词',
          },
        ],
      },
    })

    await flushPromises()

    expect(fetch).toHaveBeenCalledWith({
      page: 1,
      pageSize: 10,
      query: {
        keyword: 'Lumal',
      },
    })
    expect(wrapper.findComponent(LumalSchemaTable).props('rows')).toEqual([{ id: 'row-1', name: 'Lumal' }])
    expect(wrapper.findComponent(LumalPagination).props('total')).toBe(21)

    await wrapper.find('[data-action="next"]').trigger('click')
    await flushPromises()

    expect(fetch).toHaveBeenLastCalledWith({
      page: 2,
      pageSize: 10,
      query: {
        keyword: 'Lumal',
      },
    })
    expect(wrapper.findComponent(LumalSchemaTable).props('rows')).toEqual([{ id: 'row-2', name: 'Admin' }])
  })

  it('会通过 dataSource 执行新增、编辑、删除和批量删除', async () => {
    const row = { id: 'row-1', name: '旧名称' }
    const dataSource = {
      create: vi.fn().mockResolvedValue({}),
      fetch: vi.fn().mockResolvedValue({
        items: [row],
        total: 1,
      }),
      remove: vi.fn().mockResolvedValue({}),
      removeMany: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
    }

    const wrapper = mount(LumalCrudTable, {
      global: {
        stubs: elementPlusStubs,
      },
      props: {
        columns: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        actions: {
          confirmRemove: false,
        },
        dataSource,
        formSchemas: [
          {
            field: 'name',
            label: '名称',
          },
        ],
        rowKey: 'id',
        selection: true,
      },
    })

    await flushPromises()

    const api = wrapper.vm as unknown as {
      openCreate: () => void
      openEdit: (row: Record<string, unknown>) => void
      removeRow: (row: Record<string, unknown>) => Promise<void>
    }

    api.openCreate()
    await nextTick()
    wrapper.findAllComponents(LumalSchemaForm).at(-1)?.vm.$emit('submit', { name: '新名称' })
    await flushPromises()
    expect(dataSource.create).toHaveBeenCalledWith({ name: '新名称' })
    await vi.waitFor(() => expect(wrapper.find('.el-dialog').exists()).toBe(false))

    api.openEdit(row)
    await nextTick()
    wrapper.findAllComponents(LumalSchemaForm).at(-1)?.vm.$emit('submit', { name: '修改后' })
    await flushPromises()
    expect(dataSource.update).toHaveBeenCalledWith(row, { name: '修改后' })

    await api.removeRow(row)
    expect(dataSource.remove).toHaveBeenCalledWith(row)

    wrapper.findComponent(LumalSchemaTable).vm.$emit('selectionChange', [row], ['row-1'])
    await nextTick()
    await wrapper.find('[data-action="batch-remove"]').trigger('click')
    await flushPromises()
    expect(dataSource.removeMany).toHaveBeenCalledWith([row])
  })

  it('表单校验期间重复提交只会校验并保存一次', async () => {
    let resolveValidation!: (valid: boolean) => void
    const validation = new Promise<boolean>((resolve) => {
      resolveValidation = resolve
    })
    const create = vi.fn().mockResolvedValue({})
    const afterSave = vi.fn().mockResolvedValue(undefined)
    const dialog = useCrudDialog({
      dataSource: computed(() => ({ create })),
      afterSave,
    })
    const validate = vi.fn().mockReturnValue(validation)
    dialog.open('create')

    const firstSubmit = dialog.submit({ name: '新项目' }, validate)
    const secondSubmit = dialog.submit({ name: '新项目' }, validate)

    expect(validate).toHaveBeenCalledTimes(1)
    expect(create).not.toHaveBeenCalled()
    await expect(secondSubmit).resolves.toBe(false)

    resolveValidation(true)
    await expect(firstSubmit).resolves.toBe(true)
    expect(create).toHaveBeenCalledTimes(1)
    expect(create).toHaveBeenCalledWith({ name: '新项目' })
    expect(afterSave).toHaveBeenCalledTimes(1)
  })

  it('删除确认优先使用 actions 配置并可阻止数据变更', async () => {
    const row = { id: 'row-1', name: 'Lumal' }
    const confirmRemove = vi.fn().mockResolvedValue(false)
    const remove = vi.fn().mockResolvedValue({})
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        actions: { confirmRemove },
        columns: [{ field: 'name', label: '名称' }],
        dataSource: {
          fetch: vi.fn().mockResolvedValue({ items: [row], total: 1 }),
          remove,
        },
      },
    })

    await flushPromises()
    const api = wrapper.vm as unknown as {
      removeRow: (row: Record<string, unknown>) => Promise<void>
    }
    await api.removeRow(row)

    expect(confirmRemove).toHaveBeenCalledWith([row])
    expect(remove).not.toHaveBeenCalled()
  })

  it('支持配置对象、查询折叠、列设置和导出事件', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        query: {
          collapsible: true,
          collapsedRows: 1,
          columns: 2,
          defaultCollapsed: true,
          schemas: [
            { component: 'input', field: 'keyword', label: '关键词' },
            { component: 'select', field: 'status', label: '状态' },
            { component: 'input', field: 'owner', label: '负责人' },
          ],
        },
        table: {
          columns: [{ field: 'name', label: '名称' }],
          rowKey: 'id',
          selection: true,
          showColumnSettings: true,
        },
        toolbar: { export: true },
        rows: [{ id: 'row-1', name: 'Lumal' }],
      },
    })

    expect(wrapper.findAll('.lumal-schema-form__item')).toHaveLength(2)
    expect(wrapper.find('.lumal-schema-table__column-settings').exists()).toBe(true)

    await wrapper.find('[data-action="toggle-query"]').trigger('click')
    expect(wrapper.findAll('.lumal-schema-form__item')).toHaveLength(3)

    wrapper.findComponent(LumalSchemaTable).vm.$emit('selectionChange', [{ id: 'row-1', name: 'Lumal' }], ['row-1'])
    await wrapper.find('[data-action="export"]').trigger('click')

    expect(wrapper.emitted('export')?.[0]).toEqual([{
      query: {},
      selectedRows: [{ id: 'row-1', name: 'Lumal' }],
    }])
    const api = wrapper.vm as unknown as {
      getSelectedRowKeys: () => Array<string | number>
    }
    expect(api.getSelectedRowKeys()).toEqual(['row-1'])
  })

  it('支持按行控制默认操作按钮', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        actions: {
          edit: false,
          remove: row => row.id !== 'stub-row',
          viewText: '详情',
        },
        columns: [{ field: 'name', label: '名称' }],
        dataSource: {
          fetch: vi.fn().mockResolvedValue({ items: [], total: 0 }),
          remove: vi.fn().mockResolvedValue({}),
        },
        formSchemas: [{ field: 'name', label: '名称' }],
      },
    })

    await flushPromises()
    expect(wrapper.find('[data-action="view"]').text()).toBe('详情')
    expect(wrapper.find('[data-action="edit"]').exists()).toBe(false)
    expect(wrapper.find('[data-action="remove"]').exists()).toBe(false)
  })

  it('请求失败后显示错误并允许重试恢复', async () => {
    const fetch = vi.fn()
      .mockRejectedValueOnce(new Error('列表加载失败'))
      .mockResolvedValueOnce({ items: [{ id: 'row-1', name: '恢复成功' }], total: 1 })
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        columns: [{ field: 'name', label: '名称' }],
        dataSource: { fetch },
      },
    })

    await flushPromises()
    expect(wrapper.find('.lumal-crud-table__error').text()).toContain('列表加载失败')

    await wrapper.find('[data-action="retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('.lumal-crud-table__error').exists()).toBe(false)
    expect(wrapper.findComponent(LumalSchemaTable).props('rows')).toEqual([{ id: 'row-1', name: '恢复成功' }])
  })

  it('保存失败时保留弹窗并恢复可提交状态', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        columns: [{ field: 'name', label: '名称' }],
        dataSource: {
          create: vi.fn().mockRejectedValue(new Error('保存失败')),
          fetch: vi.fn().mockResolvedValue({ items: [], total: 0 }),
        },
        formSchemas: [{ field: 'name', label: '名称' }],
      },
    })
    const api = wrapper.vm as unknown as { openCreate: () => void, isLoading: () => boolean }

    api.openCreate()
    await nextTick()
    wrapper.findAllComponents(LumalSchemaForm).at(-1)?.vm.$emit('submit', { name: '新项目' })
    await flushPromises()
    await flushPromises()

    expect(wrapper.find('.el-dialog').exists()).toBe(true)
    expect(wrapper.find('.lumal-crud-table__dialog-error').text()).toContain('保存失败')
    expect(api.isLoading()).toBe(false)
    expect(wrapper.emitted('operationError')).toHaveLength(1)
  })

  it('支持 Drawer 编辑器并转发 query、table、form 和 footer 插槽', async () => {
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        dataSource: {
          create: vi.fn().mockResolvedValue({}),
          fetch: vi.fn().mockResolvedValue({ items: [{ id: 'row-1', name: 'Lumal' }], total: 1 }),
        },
        editor: { type: 'drawer', width: '640px' },
        query: {
          schemas: [{ field: 'keyword', label: '关键词' }],
        },
        table: {
          columns: [{ field: 'name', label: '名称' }],
        },
      },
      slots: {
        'footer': () => h('div', { class: 'custom-editor-footer' }, '自定义底部'),
        'form-name': () => h('div', { class: 'custom-form-field' }, '自定义表单'),
        'query-keyword': () => h('div', { class: 'custom-query-field' }, '自定义查询'),
        'table-name': () => h('div', { class: 'custom-table-field' }, '自定义表格'),
      },
    })

    await flushPromises()
    expect(wrapper.find('.custom-query-field').exists()).toBe(true)
    expect(wrapper.find('.custom-table-field').exists()).toBe(true)

    await wrapper.find('[data-action="create"]').trigger('click')
    await nextTick()
    expect(wrapper.find('.el-drawer').attributes('data-size')).toBe('640px')
    expect(wrapper.find('.custom-form-field').exists()).toBe(true)
    expect(wrapper.find('.custom-editor-footer').text()).toBe('自定义底部')
  })

  it('支持查询值变化防抖提交、定制导出和全屏控制器', async () => {
    const exportHandler = vi.fn()
    const fetch = vi.fn().mockResolvedValue({ items: [{ id: 'row-1', name: 'Lumal' }], total: 1 })
    const wrapper = mount(LumalCrudTable, {
      global: { stubs: elementPlusStubs },
      props: {
        dataSource: { fetch },
        query: {
          schemas: [{ field: 'keyword', label: '关键词' }],
          submitDebounce: 0,
          submitOnChange: true,
        },
        table: {
          columns: [{ field: 'name', label: '名称' }],
        },
        toolbar: {
          export: { filename: 'projects.csv', handler: exportHandler },
          fullscreen: true,
        },
      },
    })

    await flushPromises()
    fetch.mockClear()
    await wrapper.find('input[name="keyword"]').setValue('Lumal')
    await new Promise(resolve => setTimeout(resolve, 1))
    await flushPromises()
    expect(fetch).toHaveBeenCalledWith(expect.objectContaining({ query: { keyword: 'Lumal' } }))

    await wrapper.find('[data-action="export"]').trigger('click')
    await flushPromises()
    expect(exportHandler).toHaveBeenCalledWith(expect.objectContaining({
      rows: [{ id: 'row-1', name: 'Lumal' }],
      selectedRows: [],
    }))

    const requestFullscreen = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(wrapper.element, 'requestFullscreen', { configurable: true, value: requestFullscreen })
    await wrapper.find('[data-action="fullscreen"]').trigger('click')
    expect(requestFullscreen).toHaveBeenCalled()
  })
})
