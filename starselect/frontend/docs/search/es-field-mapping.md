# ES 文档字段映射表（Influencer Search Index）

> 索引建议：`influencers_v1`（alias：`influencers_current`）
> 主键建议：`influencer_id`（作为 ES `_id` 或 keyword 字段）

## 一、业务字段 -> ES 文档字段

| 业务字段 | ES 字段名 | 类型 | 来源（DB/API） | 说明 |
|---|---|---|---|---|
| 达人ID（influencer_id） | `influencer_id` | `keyword` | `influencers.id` / `external_account_id` | 全局唯一标识 |
| 展示名（display_name） | `display_name` | `text` + `keyword` | `influencers.display_name` | 全文检索 + 精确排序/回显 |
| 用户名（username） | `username` | `keyword` | `influencers.username` | 精确匹配（可做 lowercase normalizer） |
| 简介（bio_text） | `bio_text` | `text` | `influencers.bio_text` | 全文检索（可加载同义词/多语言策略） |
| 国家代码（country_codes） | `country_codes` | `keyword[]` | `influencers.country_codes` | 过滤条件 |
| 语言代码（language_codes） | `language_codes` | `keyword[]` | `influencers.language_codes` | 过滤条件 |
| 类目（categories） | `categories` | `keyword[]` | `influencers.categories` | 过滤条件 |
| 平台（platforms） | `platforms` | `keyword[]` | `influencer_accounts.platform` | 过滤/聚合 |
| 标签（tags） | `tags` | `keyword[]` | `influencer_tags` + `tags.tag_key` | 多标签过滤：ES `tags[]` 存储 `tag_key` |
| 粉丝数（最新） | `follower_count_latest` | `long` | `influencer_metrics_derived_30d.follower_count_latest` | 范围筛选/排序 |
| 平均互动率30d | `engagement_rate_avg_30d` | `scaled_float` | `influencer_metrics_derived_30d.engagement_rate_avg_30d` | `scaling_factor: 10000` |
| 粉丝增长率30d | `follower_growth_rate_30d` | `scaled_float` | `influencer_metrics_derived_30d.follower_growth_rate_30d` | `scaling_factor: 10000` |
| 粉丝转化率30d（v1） | `follower_conversion_rate_30d` | `scaled_float` | `influencer_metrics_derived_30d.follower_conversion_rate_30d` | `scaling_factor: 10000`，范围建议 0~1 |
| 雇佣价值分30d（v1） | `employment_value_score_30d` | `scaled_float` | `influencer_metrics_derived_30d.employment_value_score_30d` | `scaling_factor: 100`，范围建议 0~100 |
| 外部账号ID | `external_account_id` | `keyword` | `influencers.external_account_id` | 用于跨平台/账号维度定位 |
| 报价下限USD | `quote_min_usd` | `scaled_float` | `influencers.quote_min_usd` | `scaling_factor: 100`（USD 已统一） |
| 报价上限USD | `quote_max_usd` | `scaled_float` | `influencers.quote_max_usd` | `scaling_factor: 100`（USD 已统一） |
| 粉丝质量分 | `follower_quality_score` | `scaled_float` | `influencers.follower_quality_score` | `scaling_factor: 10000` |
| 最近资料更新时间 | `last_profile_updated_at` | `date` | `influencers.last_profile_updated_at` | 热门达人小时级刷新/增量同步 |
| 文档更新时间 | `updated_at` | `date` | `influencers.updated_at` | 增量同步基准/失败重试回放 |

| 头像 | `avatar_url` | `keyword` | `influencers.avatar_url`（当前系统建议补齐/或从 accounts/profile 拉取） | 前端卡片展示 |
| 资料来源 | `last_profile_source` | `keyword` | `influencers.last_profile_source` | 可用于排查数据来源 |

## 二、建议的 ES Mapping（骨架）

```json
{
  "settings": {
    "analysis": {
      "normalizer": {
        "lowercase_normalizer": {
          "type": "custom",
          "filter": ["lowercase", "asciifolding"]
        }
      },
      "filter": {
        "synonym_filter": {
          "type": "synonym",
          "synonyms_path": "analysis/synonyms.txt"
        }
      },
      "analyzer": {
        "search_with_synonyms": {
          "type": "custom",
          "tokenizer": "standard",
          "filter": ["lowercase", "asciifolding", "synonym_filter"]
        }
      }
    }
  },
  "mappings": {
    "dynamic": "strict",
    "properties": {
      "influencer_id": { "type": "keyword" },
      "display_name": {
        "type": "text",
        "fields": {
          "keyword": { "type": "keyword", "ignore_above": 256 }
        }
      },
      "username": { "type": "keyword", "normalizer": "lowercase_normalizer" },
      "bio_text": { "type": "text", "search_analyzer": "search_with_synonyms" },
      "external_account_id": { "type": "keyword" },

      "country_codes": { "type": "keyword" },
      "language_codes": { "type": "keyword" },
      "categories": { "type": "keyword" },
      "platforms": { "type": "keyword" },
      "tags": { "type": "keyword", "normalizer": "lowercase_normalizer" },

      "follower_count_latest": { "type": "long" },
      "engagement_rate_avg_30d": { "type": "scaled_float", "scaling_factor": 10000 },
      "follower_growth_rate_30d": { "type": "scaled_float", "scaling_factor": 10000 },

      "follower_conversion_rate_30d": { "type": "scaled_float", "scaling_factor": 10000 },
      "employment_value_score_30d": { "type": "scaled_float", "scaling_factor": 100 },

      "quote_min_usd": { "type": "scaled_float", "scaling_factor": 100 },
      "quote_max_usd": { "type": "scaled_float", "scaling_factor": 100 },

      "follower_quality_score": { "type": "scaled_float", "scaling_factor": 10000 },

      "last_profile_updated_at": { "type": "date" },
      "last_profile_source": { "type": "keyword" },
      "avatar_url": { "type": "keyword" },
      "updated_at": { "type": "date" }
    }
  }
}
```

## 三、同步策略建议

1. **全量建索引**：创建 `influencers_v2`，按 `updated_at` 游标分批拉取并 upsert（`_id=influencer_id`），完成后切 alias。
2. **增量更新**：基于 `updated_at > checkpoint` 或 MQ 事件驱动触发“upsert 单文档”。
3. **失败重试**：至少一次投递 + 幂等 upsert，避免重复写入造成数据不一致。
4. **热点刷新**：以 `last_profile_updated_at` 为基准，热门达人可小时级刷新；长尾达人日级刷新。
