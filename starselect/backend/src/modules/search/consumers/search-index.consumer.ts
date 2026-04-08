import { Injectable, Logger } from '@nestjs/common';
import { SearchService } from '../search.service';

interface InfluencerProfileUpdatedEvent {
  influencerId: string;
  updatedAt: string;
}

@Injectable()
export class SearchIndexConsumer {
  private readonly logger = new Logger(SearchIndexConsumer.name);

  constructor(private readonly searchService: SearchService) {}

  // 骨架：后续可由 BullMQ / Kafka / Redis Stream handler 触发
  async handleInfluencerProfileUpdated(event: InfluencerProfileUpdatedEvent) {
    this.logger.log(`receive profile updated event: ${event.influencerId}`);
    return this.searchService.upsertInfluencerDocument(event.influencerId);
  }
}
