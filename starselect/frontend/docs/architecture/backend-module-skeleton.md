# 后端 NestJS 模块划分骨架

本文档描述可落地的模块边界，以及每个模块的 `controller / service / repository / queue consumer` 责任。

## 1) 目标目录结构（建议）

```text
backend/src/modules/
  auth/
  influencer/
  project/
  data/
  audit/
  search/
    search.module.ts
    search.controller.ts
    search.service.ts
    repositories/
      search.repository.ts
    consumers/
      search-index.consumer.ts
```

## 2) 分层职责

### Controller（接口层）
- 仅处理 HTTP 协议相关逻辑：参数、鉴权、状态码、返回 DTO。  
- 不直接操作数据库和 ES 客户端。  
- 统一调用 Service。

### Service（领域编排层）
- 承载用例编排（如“搜索达人+落审计日志+缓存”）。  
- 处理事务边界、幂等校验、跨模块调用。  
- 依赖 Repository 完成持久化读写。

### Repository（数据访问层）
- 封装 TypeORM/ES 的查询细节。  
- 对 Service 暴露稳定方法，避免泄漏底层 DSL。  
- 负责索引名、字段映射和查询模板。

### Queue Consumer（异步消费层）
- 消费领域事件或任务消息（如达人画像更新）。  
- 做重试/死信/幂等保障。  
- 触发索引更新、衍生指标计算、缓存刷新。

## 3) 现状与补齐

- 已存在：`auth/influencer/project/data/audit/common` 基础模块。  
- 本次补齐：新增 `search` 模块骨架，用于承接 ES 搜索能力。  
- 下一步：将 `influencer.search` 与 `search` 模块职责收敛（建议由 `search` 模块统一承担 ES 查询）。

## 4) 典型调用链

1. API 请求：`GET /search/influencers`  
2. `SearchController` 参数标准化、鉴权  
3. `SearchService` 编排搜索条件  
4. `SearchRepository` 执行 ES 查询  
5. 返回分页结果

异步链路：

1. 达人资料更新事件（DB/MQ）  
2. `SearchIndexConsumer` 消费事件  
3. `SearchService.upsertInfluencerDocument`  
4. `SearchRepository` 更新 ES 文档
