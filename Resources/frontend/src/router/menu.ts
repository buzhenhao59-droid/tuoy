export interface MenuItem {
  name: string;
  path?: string;
  icon?: string;
  permission?: string;
  children?: MenuItem[];
}

export const menus: MenuItem[] = [
  {
    name: '资源中心',
    icon: 'Folder',
    children: [
      { name: '图片素材', path: '/images', permission: 'resources.images' },
      { name: '视频素材', path: '/videos', permission: 'resources.videos' },
      { name: '文档模板', path: '/templates', permission: 'resources.templates' },
      { name: '文件归档', path: '/files', permission: 'resources.files' },
    ],
  },
  {
    name: '今日实时',
    icon: 'Monitor',
    children: [
      { name: '实时概览', path: '/realtime/overview', permission: 'realtime.overview' },
      { name: '实时大屏', path: '/realtime/screen', permission: 'realtime.screen' },
    ],
  },
  {
    name: '利润分析',
    icon: 'Money',
    children: [
      { name: '利润明细', path: '/profit/detail', permission: 'profit.detail' },
      { name: '成本维护', path: '/profit/cost-maintain', permission: 'profit.cost_maintain' },
    ],
  },
  {
    name: '运营分析',
    icon: 'DataAnalysis',
    children: [
      { name: '动销分析', path: '/ops/move', permission: 'ops.move' },
      { name: '商品销量', path: '/ops/sales', permission: 'ops.sales' },
      { name: '售后分析', path: '/ops/after-sale', permission: 'ops.after_sale' },
      { name: '客户分布', path: '/ops/customer-dist', permission: 'ops.customer_dist' },
    ],
  },
  {
    name: '结算管理',
    icon: 'Tickets',
    children: [
      { name: 'Shopee', path: '/settle/shopee', permission: 'settle.shopee' },
      { name: 'TikTok', path: '/settle/tiktok', permission: 'settle.tiktok' },
      { name: 'Ozon', path: '/settle/ozon', permission: 'settle.ozon' },
      { name: 'SHEIN (半)', path: '/settle/shein-half', permission: 'settle.shein_half' },
    ],
  },
  {
    name: '店铺健康',
    icon: 'TrendCharts',
    children: [
      { name: 'Shopee', path: '/health/shopee', permission: 'health.shopee' },
      { name: 'Lazada', path: '/health/lazada', permission: 'health.lazada' },
      { name: 'Ozon', path: '/health/ozon', permission: 'health.ozon' },
    ],
  },
  {
    name: '仓库分析',
    icon: 'OfficeBuilding',
    children: [
      { name: '商品销售', path: '/wh/sales', permission: 'wh.sales' },
      { name: '出入统计', path: '/wh/inout', permission: 'wh.inout' },
      { name: '周转分析', path: '/wh/turnover', permission: 'wh.turnover' },
      { name: '库龄分析', path: '/wh/age', permission: 'wh.age' },
      { name: '包材统计', path: '/wh/package', permission: 'wh.package' },
    ],
  },
];

