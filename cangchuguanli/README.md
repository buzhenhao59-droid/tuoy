# 仓储管理系统

基于 Django + Vue 3 + Element Plus 的仓储管理系统，包含用户权限、物品与供应商、库位、入库/出库、库存流水、低库存预警、滞销品分析、Excel 导出等。

## 技术栈

- **后端**: Django 4.x + Django REST Framework + JWT + SQLite
- **前端**: Vue 3 + Vite + Element Plus + Pinia + ECharts

## 快速开始

### 后端

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser   # 创建管理员（用于登录与用户管理）
python manage.py runserver
```

默认运行在 http://127.0.0.1:8000

### 前端

```bash
cd frontend
npm install
npm run dev
```

默认运行在 http://localhost:5173，代理 `/api` 到后端。

### 首次使用

1. 创建管理员并启动：
   - 方式一：`python manage.py createsuperuser` 按提示输入用户名、邮箱、密码。
   - 方式二：`python manage.py init_demo` 自动创建演示账号 **admin / admin123**（仅当不存在 admin 用户时）。
2. 使用上述账号登录后，在 **用户管理** 中可创建仓管员、查看者（需管理员权限）。
3. 在 **分类管理**、**供应商管理**、**仓库/库位管理** 中维护基础数据。
4. 在 **物品管理** 中维护物品档案（含最低库存警戒线）。
5. 在 **入库管理** 新建入库单并审核，库存自动增加；**出库管理** 同理，审核后扣减库存（会校验库存是否足够）。

## 功能概览

| 模块         | 说明 |
|--------------|------|
| 用户与权限   | 管理员 / 仓管员 / 查看者；前端按角色动态菜单，后端接口鉴权 |
| 物品信息     | 多级分类、物品档案（编码/名称/规格/单位/供应商/警戒线）、条形码/二维码 |
| 库存核心     | 入库单/出库单、审核后更新库存；事务与行锁防超卖；库存按物品或按库位查询 |
| 库位管理     | 仓库-区域-货架-层数，库位编码可自动生成 |
| 库存流水     | 每次出入库写入流水（时间、操作人、变动前后数量） |
| 操作日志     | 记录物品等关键操作的修改/删除 |
| 低库存预警   | Dashboard 展示低于警戒线的数量；可定时执行 `python manage.py check_low_stock` |
| 滞销品分析   | 按近 3/6 个月出库次数统计，出库次数越少越滞销 |
| 报表导出     | 库存列表、入库记录、出库记录导出 Excel |
| 数据备份     | 支持定期备份数据库与 media，保留最近 N 份，可压缩 |

## 数据定期备份

本系统使用 SQLite，数据文件为 `backend/db.sqlite3`。可通过以下方式做**定期备份**。

### 1. 手动执行备份命令

```bash
cd backend
venv\Scripts\activate   # Windows
python manage.py backup_db
```

- 备份到项目下的 `backups/` 目录（按时间戳建子目录，内含数据库副本和 `media/`）。
- 默认保留最近 **30** 份，超过则自动删除最旧的。

**常用参数：**

| 参数 | 说明 |
|------|------|
| `--dir D:\backups` | 指定备份根目录 |
| `--keep 7` | 只保留最近 7 份 |
| `--no-media` | 只备份数据库，不备份 media |
| `--zip` | 打成 zip 压缩包（推荐，省空间） |

示例：每天备份并压缩，只保留 7 天：

```bash
python manage.py backup_db --zip --keep 7
```

### 2. Windows 定时任务（每日自动备份）

1. 打开 **任务计划程序**，创建基本任务。
2. 触发器：每天，选择执行时间（如凌晨 2:00）。
3. 操作：启动程序  
   - 程序：`D:\tuoyue\cangchuguanli\backend\venv\Scripts\python.exe`  
   - 参数：`manage.py backup_db --zip --keep 7`  
   - 起始于：`D:\tuoyue\cangchuguanli\backend`

（路径请按你本机实际安装位置修改。）

### 3. Linux / Mac 定时任务（cron）

每天凌晨 2 点执行备份并保留 7 份：

```bash
0 2 * * * cd /path/to/cangchuguanli/backend && /path/to/venv/bin/python manage.py backup_db --zip --keep 7
```

用 `crontab -e` 添加上面一行即可。

### 恢复备份

- **未压缩**：把对应 `backup_日期时间` 目录里的 `db.sqlite3` 覆盖回 `backend/db.sqlite3`，如有 `media` 则覆盖 `backend/media/`。
- **zip 包**：解压后同样用其中的 `db.sqlite3` 和 `media/` 覆盖当前项目对应位置。恢复前请先停止 Django 服务。

## 目录结构

```
cangchuguanli/
├── backend/                 # Django 项目
│   ├── config/              # 配置、URL、异常处理
│   ├── apps/
│   │   ├── users/           # 用户、角色、登录/JWT
│   │   ├── items/           # 分类、供应商、物品、条形码/二维码
│   │   ├── warehouse/       # 仓库、库位
│   │   └── inventory/       # 库存、流水、入库/出库、Dashboard、导出、滞销、操作日志
│   ├── manage.py
│   └── requirements.txt
├── frontend/                # Vue 3 项目
│   ├── src/
│   │   ├── api/             # 请求封装与各模块 API
│   │   ├── layout/          # 主布局与动态菜单
│   │   ├── router/          # 路由与按角色菜单
│   │   ├── stores/          # Pinia 用户状态
│   │   └── views/           # 各业务页面
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 接口规范

- 统一响应格式：`{ "code": 200, "data": ..., "message": "成功" }`
- 列表分页：`GET /api/xxx/` 返回 `data.results`、`data.count`
- 认证：Header `Authorization: Bearer <access_token>`

## 定时任务（可选）

低库存每日扫描（需可联网环境安装依赖后使用）：

- 方式一：系统 cron 执行  
  `0 8 * * * cd /path/to/backend && python manage.py check_low_stock`
- 方式二：在 `config/settings.py` 中取消注释 `CRONJOBS` 并安装 `django-crontab` 后执行  
  `python manage.py crontab add`
