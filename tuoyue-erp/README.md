# Tuoyue ERP

从零重建的拓岳 ERP 应用级产品项目。

目标：
- 基于 Vue 3 + Element Plus + Django 从零开发
- 参考妙手 ERP 的信息架构、交互逻辑与功能编排
- 以可持续扩展的大前端架构为基础，便于后续融合新功能

当前阶段：
- Phase 1: 产品定义与界面/流程采集
- Phase 2: 大前端骨架与布局系统
- Phase 3: 核心模块（实时看板 / 产品采集 / 订单处理）
- Phase 4: Django API 与数据模型
- Phase 5: 集成、验收与持续扩展

## 当前进展
- 已补齐 Vue 3 + Element Plus 前端基础壳层
- 已落地主布局：侧边导航 / 顶部操作区 / 多标签工作区 / 主内容区
- 已完成三大核心页面首版骨架：实时看板、产品采集、订单处理
- 已初始化 Django + DRF 后端骨架
- 已提供首批接口：health / dashboard overview / collection tasks / order list
- 前端三大页面已改为通过 API 拉取数据

## 启动方式
### 前端
```bash
cd frontend
npm install
npm run dev
```

### 后端
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py runserver 0.0.0.0:8000
```

### Celery Worker
```bash
cd backend
source .venv/bin/activate
celery -A config worker -l info
```

## 当前接口
- `GET /api/health/`
- `GET /api/dashboard/overview/`
- `GET /api/collections/tasks/`
- `GET /api/orders/list/`

### 已支持的筛选参数
- `GET /api/collections/tasks/?platform=&status=&keyword=`
- `GET /api/orders/list/?platform=&status=&keyword=`

### 已支持的详情接口
- `GET /api/collections/tasks/<pk>/`
- `GET /api/orders/list/<order_no>/`

## 数据模型骨架
- `PlatformAuth`
- `GlobalProduct`
- `ScrapingTask`
- `OrderMain`
- `Inventory`
- `CaptureTask`

## 产品采集模块
已按妙手 ERP 风格补出第一版“链接采集”主页面，包含：
- 顶部 8 个采集模式 Tab
- 多行链接 / 商品 ID 输入区
- URL / 产品 ID 初步正则校验
- 平台分类筛选 + 平台矩阵
- 固定底部动作条
- 自动认领授权校验
- 采集任务进度轮询

### 产品采集接口
- `GET /api/collections/capture/platforms/`
- `POST /api/collections/capture/submit/`
- `GET /api/collections/capture/progress/`

## Demo 数据
初始化数据库后可执行：
```bash
python manage.py migrate
python manage.py seed_demo
```

## 配置说明
- 默认使用 SQLite 便于本地启动
- 设置 `MYSQL_ENABLED=true` 后切到 MySQL
- Redis / Celery 地址通过 `.env` 中的 `CELERY_BROKER_URL` 与 `CELERY_RESULT_BACKEND` 配置
