import type { Component } from 'vue'
import {
  List,
  Money,
  Setting,
  ShoppingCartFull,
  Tickets,
  House,
  Box,
  Files,
  User,
  DataBoard,
  Document,
  Download
} from '@element-plus/icons-vue'

export interface NavigationItem {
  key: string
  title: string
  path?: string
  icon?: Component
  children?: NavigationItem[]
}

export const navigationTree: NavigationItem[] = [
  {
    key: 'home',
    title: '首页',
    icon: House,
    children: [{ key: 'home-dashboard', title: '工作台', path: '/dashboard', icon: House }]
  },
  {
    key: 'products',
    title: '产品',
    icon: Download,
    children: [
      {
        key: 'products-collection',
        title: '产品采集',
        children: [
          {
            key: 'products-collection-entry',
            title: '产品采集',
            path: '/products/collection',
            icon: Download
          }
        ]
      }
    ]
  },
  {
    key: 'orders',
    title: '订单',
    icon: ShoppingCartFull,
    children: [
      {
        key: 'orders-processing',
        title: '订单处理',
        children: [
          { key: 'orders-list', title: '订单处理', path: '/orders', icon: List },
          { key: 'orders-scan', title: '扫描发货', path: '/orders/scan', icon: Tickets },
        ]
      },
      {
        key: 'orders-settings',
        title: '基础配置',
        children: [
          { key: 'orders-shops', title: '店铺管理', path: '/settings/shops', icon: Setting },
          { key: 'orders-logistics', title: '物流渠道', path: '/settings/logistics', icon: Setting },
          { key: 'orders-templates', title: '打印模板', path: '/settings/print-templates', icon: Setting },
        ]
      },
    ]
  },
  {
    key: 'purchase',
    title: '采购',
    icon: ShoppingCartFull,
    children: [
      {
        key: 'purchase-module',
        title: '商品采购',
        children: [
          { key: 'purchase-suggest', title: '采购建议', path: '/capture/purchase/suggest', icon: ShoppingCartFull },
          { key: 'purchase-orders', title: '采购单', path: '/capture/purchase/orders', icon: ShoppingCartFull },
          { key: 'purchase-change-orders', title: '采购变更单', path: '/capture/purchase/change-orders', icon: Tickets },
        ]
      },
      {
        key: 'receipt-module',
        title: '收货管理',
        children: [
          { key: 'receipt-stock-in', title: '签收入库', path: '/capture/receipt/stock-in', icon: Tickets },
          { key: 'receipt-records', title: '签收记录', path: '/capture/receipt/records', icon: List },
          { key: 'receipt-exceptions', title: '收货异常', path: '/capture/receipt/exceptions', icon: Document },
        ]
      },
      {
        key: 'supply-module',
        title: '供货管理',
        children: [
          { key: 'supply-suppliers', title: '供货商管理', path: '/capture/supply/suppliers', icon: Files },
          { key: 'supply-buyers', title: '采购方管理', path: '/capture/supply/buyers', icon: Files },
        ]
      },
      {
        key: 'account-module',
        title: '往来管理',
        children: [
          { key: 'account-accounts', title: '账号管理', path: '/capture/account/accounts', icon: Money },
          { key: 'account-pay-approvals', title: '付款审批', path: '/capture/account/pay-approvals', icon: Money },
          { key: 'account-receipts', title: '收款登记', path: '/capture/account/receipts', icon: Money },
          { key: 'account-statement', title: '收支明细', path: '/capture/account/statement', icon: Money },
        ]
      },
    ]
  },
  {
    key: 'resources',
    title: '素材',
    icon: DataBoard,
    children: [
      {
        key: 'resources-module',
        title: '资源中心',
        children: [
          { key: 'resources-images', title: '图片素材', path: '/resources/images', icon: DataBoard },
          { key: 'resources-videos', title: '视频素材', path: '/resources/videos', icon: DataBoard },
          { key: 'resources-templates', title: '文档模板', path: '/resources/templates', icon: DataBoard },
          { key: 'resources-files', title: '文件归档', path: '/resources/files', icon: DataBoard },
        ]
      }
    ]
  },
  {
    key: 'starselect',
    title: '达人',
    icon: User,
    children: [
      {
        key: 'starselect-module',
        title: '达人中心',
        children: [
          { key: 'starselect-influencers', title: '达人检索', path: '/starselect/influencers', icon: User },
          { key: 'starselect-projects', title: '项目管理', path: '/starselect/projects', icon: Files },
          { key: 'starselect-tags', title: '标签管理', path: '/starselect/tags', icon: Tickets },
          { key: 'starselect-data', title: '数据源', path: '/starselect/data', icon: DataBoard },
        ]
      },
    ]
  },
  {
    key: 'warehouse-module',
    title: '仓库',
    icon: Setting,
    children: [
      {
        key: 'warehouse-main',
        title: '仓库管理',
        children: [
          { key: 'warehouse-dashboard', title: '仓库首页', path: '/warehouse', icon: House },
          { key: 'warehouse-inventory', title: '库存看板', path: '/warehouse/inventory', icon: DataBoard },
          { key: 'warehouse-stock', title: '库存查询', path: '/warehouse/stock', icon: List },
          { key: 'warehouse-ledger', title: '库存流水', path: '/warehouse/ledger', icon: List },
          { key: 'warehouse-inbound', title: '入库管理', path: '/warehouse/inbound', icon: Download },
          { key: 'warehouse-outbound', title: '出库管理', path: '/warehouse/outbound', icon: Tickets },
          { key: 'warehouse-slow-moving', title: '滞销分析', path: '/warehouse/slow-moving', icon: DataBoard },
        ]
      },
      {
        key: 'warehouse-settings',
        title: '基础资料',
        children: [
          { key: 'warehouse-items', title: '商品管理', path: '/warehouse/items', icon: Box },
          { key: 'warehouse-categories', title: '分类管理', path: '/warehouse/categories', icon: Box },
          { key: 'warehouse-suppliers', title: '供应商管理', path: '/warehouse/suppliers', icon: Files },
          { key: 'warehouse-warehouses', title: '仓库设置', path: '/warehouse/settings', icon: Setting },
          { key: 'warehouse-locations', title: '库位设置', path: '/warehouse/locations', icon: List },
          { key: 'warehouse-users', title: '人员权限', path: '/warehouse/users', icon: User },
          { key: 'warehouse-operation-logs', title: '操作日志', path: '/warehouse/operation-logs', icon: Document },
        ]
      },
    ]
  },
  {
    key: 'fulfillment',
    title: '铺货',
    icon: Tickets,
    children: [
      {
        key: 'fulfillment-module',
        title: '一键铺货',
        children: [
          { key: 'fulfillment-publish', title: '一键铺货', path: '/fulfillment/publish', icon: Tickets },
          { key: 'fulfillment-tasks', title: '任务列表', path: '/fulfillment/tasks', icon: List },
        ]
      },
    ]
  },
  {
    key: 'authorization',
    title: '商家入驻',
    icon: User,
    children: [
      {
        key: 'authorization-module',
        title: '商家入驻',
        children: [
          { key: 'authorization-stores', title: '店铺入驻', path: '/authorization/stores', icon: User },
          { key: 'authorization-sourcing', title: '货源账号', path: '/authorization/sourcing', icon: User },
          { key: 'authorization-other', title: '其他入驻', path: '/authorization/other', icon: User },
          { key: 'authorization-brazil', title: '海外发票', path: '/authorization/brazil', icon: Document },
        ]
      },
    ]
  },
]
