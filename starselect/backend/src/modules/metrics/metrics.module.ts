import { Module } from '@nestjs/common';
import { MetricsRepository } from './repositories/metrics.repository';
import { MetricsService } from './services/metrics.service';
import { MetricsComputeConsumer } from './consumers/metrics-compute.consumer';

@Module({
  providers: [MetricsRepository, MetricsService, MetricsComputeConsumer],
  exports: [MetricsService],
})
export class MetricsModule {}
