/** 根据角色动态菜单：管理员看全部，仓管员不看用户管理，查看者同仓管员（仅看无编辑在按钮级控制） */
export function getMenuList(role) {
  const all = [
    { path: '/dashboard', title: '首页', icon: 'Odometer' },
    { path: '/items', title: '物品管理', icon: 'Box' },
    { path: '/categories', title: '分类管理', icon: 'Menu' },
    { path: '/suppliers', title: '供应商管理', icon: 'User' },
    { path: '/warehouses', title: '仓库管理', icon: 'OfficeBuilding' },
    { path: '/locations', title: '库位管理', icon: 'Location' },
    { path: '/stock', title: '库存查询', icon: 'DataAnalysis' },
    { path: '/inbound', title: '入库管理', icon: 'Download' },
    { path: '/outbound', title: '出库管理', icon: 'Upload' },
    { path: '/ledger', title: '库存流水', icon: 'List' },
    { path: '/slow-moving', title: '滞销品分析', icon: 'TrendCharts' },
    { path: '/operation-logs', title: '操作日志', icon: 'Document' },
    { path: '/users', title: '用户管理', icon: 'UserFilled', adminOnly: true },
  ]
  if (role === 'admin') return all
  return all.filter((m) => !m.adminOnly)
}
