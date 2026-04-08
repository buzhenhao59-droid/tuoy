# ARCHITECTURE

## Frontend
- Vue 3 + TypeScript + Vite + Element Plus
- 模块化路由
- ERP 主布局（左侧导航 / 顶部区 / 标签页 / 主工作区）
- 页面级模块：Dashboard / Product Collection / Orders

## Backend
- Django + DRF
- apps: core / auth / dashboard / collections / orders / inventory / platforms
- MySQL 作为主库，Redis 作为缓存与异步任务基础

## Principles
- 从零开发，不继承旧版实现
- 大前端优先，统一 UI 语言
- 先完成壳层与模块边界，再补齐深层业务逻辑
