# BUILD_PLAN

## Product Goal
构建一个应用级、可持续扩展的拓岳 ERP，优先实现：
1. 整体布局与导航体系
2. 产品采集模块
3. 实时数据看板
4. 订单处理页面
5. Django 数据模型与接口骨架

## Non-Goals (当前阶段)
- 不继承旧版实现
- 不复用已删除版本的代码结构
- 不先做零散页面堆砌，先建立统一架构

## Execution Strategy
1. 采集妙手 ERP 已打开页面的 IA / 布局 / 关键交互
2. 搭建 Vue 3 + Element Plus 大前端骨架
3. 建立模块化路由、菜单、KeepAlive、多标签框架
4. 搭建 Django 项目与核心模型
5. 分模块做高保真页面和交互
6. 每阶段写文档并提交 git
