import { Injectable } from '@nestjs/common';
import { MetricsRepository } from '../repositories/metrics.repository';

@Injectable()
export class MetricsService {
  constructor(private readonly metricsRepository: MetricsRepository) {}

  /**
   * 指标计算骨架：用于 MQ consumer 触发的异步计算。
   */
  async computeDerived30d(params: {
    influencerId: string;
    platform: string;
    windowEndDate: Date;
  }) {
    return this.metricsRepository.upsertDerived30dForInfluencer(
      params.influencerId,
      params.platform,
      params.windowEndDate,
    );
  }
}
