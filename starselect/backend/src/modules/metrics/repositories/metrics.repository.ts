import { Injectable } from '@nestjs/common';

// 内存存储
interface MemoryMetricsDerived30d {
  influencer_id: string;
  platform: string;
  window_end_date: Date;
  follower_count_latest: number;
  engagement_rate_avg_30d: number;
  follower_growth_rate_30d: number;
  follower_conversion_rate_30d: number;
  employment_value_score_30d: number;
}

// 内存存储
export const memoryMetrics: Map<string, MemoryMetricsDerived30d> = new Map();

@Injectable()
export class MetricsRepository {
  /**
   * 计算骨架：从 daily 表抽取近 30 天数据，写入 derived 表。
   * TODO: 按跨平台口径/缺失数据策略完成口径归一化与稳健统计。
   */
  async upsertDerived30dForInfluencer(
    influencerId: string,
    platform: string,
    windowEndDate: Date,
  ) {
    // Skeleton: keep empty to avoid breaking current flow.
    return;
  }
}
