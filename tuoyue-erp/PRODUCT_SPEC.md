# PRODUCT_SPEC

## Product Positioning
拓岳 ERP 是面向跨境电商运营团队的应用级 ERP 产品，强调高频切换、多任务处理、数据密集展示与流程自动化。

## Core Design Principles
1. 大前端优先：先保证可扩展的信息架构与模块边界
2. 高密度工作台：适配 ERP 高频操作
3. 模块统一：筛选区、状态 Tab、表格、批量操作栏统一规范
4. 可持续扩展：便于后续融合新业务模块
5. 高保真复刻：尽可能对齐妙手 ERP 的交互逻辑与布局节奏

## Phase 1 Scope
- Layout 主框架
- 实时看板页面
- 产品采集页面
- 订单处理页面
- Django 核心模型与 API 骨架

## Core Entities
- PlatformAuth
- GlobalProduct
- PlatformProduct
- ScrapingTask
- OrderMain
- Inventory
