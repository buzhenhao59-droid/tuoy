# Tuoyue ERP Backend

当前为 Django + DRF 后端骨架，并默认支持 SQLite 开发模式。

## 依赖安装

### 开发环境（默认 SQLite）
```bash
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

### MySQL 环境（可选）
当你需要启用 `MYSQL_ENABLED=true` 时，再额外安装：
```bash
pip install -r requirements-mysql.txt
```

如果 `mysqlclient` 安装失败，通常是系统缺少 MySQL/MariaDB 开发库与编译环境；这不影响默认 SQLite 开发模式。

## 环境变量
参考 `.env.example`，默认情况下保持 `MYSQL_ENABLED=false` 即可。

## 当前应用
- core
- dashboard
- collections
- orders
- inventory
- platforms
