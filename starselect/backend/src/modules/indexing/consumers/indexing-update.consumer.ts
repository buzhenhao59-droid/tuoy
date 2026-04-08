import { Injectable, Logger } from '@nestjs/common';
import { IndexingService } from '../services/indexing.service';

interface InfluencerProfileUpdatedEvent {
  influencerId: string;
  updatedAt?: string;
}

@Injectable()
export class IndexingUpdateConsumer {
  private readonly logger = new Logger(IndexingUpdateConsumer.name);

  constructor(private readonly indexingService: IndexingService) {}

  /**
   * 队列消费者骨架：指标计算完成或资料更新后，触发索引文档更新。
   */
  async handleInfluencerProfileUpdated(event: InfluencerProfileUpdatedEvent) {
    this.logger.log(
      `receive influencer profile updated: ${event.influencerId}`,
    );
    return this.indexingService.upsertInfluencerToSearch(event.influencerId);
  }
}
