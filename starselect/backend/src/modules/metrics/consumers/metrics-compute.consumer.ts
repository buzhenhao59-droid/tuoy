import { Injectable, Logger } from '@nestjs/common';
import { MetricsService } from '../services/metrics.service';

interface MetricsComputeEvent {
  influencerId: string;
  platform: string;
  windowEndDate: string; // ISO
}

@Injectable()
export class MetricsComputeConsumer {
  private readonly logger = new Logger(MetricsComputeConsumer.name);

  constructor(private readonly metricsService: MetricsService) {}

  /**
   * 队列消费者骨架：未来可由 RabbitMQ / Kafka / BullMQ 触发。
   */
  async handleMetricsCompute(event: MetricsComputeEvent) {
    this.logger.log(
      `receive metrics compute event: influencerId=${event.influencerId}, platform=${event.platform}`,
    );
    return this.metricsService.computeDerived30d({
      influencerId: event.influencerId,
      platform: event.platform,
      windowEndDate: new Date(event.windowEndDate),
    });
  }
}
