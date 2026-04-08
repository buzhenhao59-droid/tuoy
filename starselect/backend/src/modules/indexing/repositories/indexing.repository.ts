import { Injectable } from '@nestjs/common';
import { SearchService } from '../../search/search.service';

@Injectable()
export class IndexingRepository {
  constructor(private readonly searchService: SearchService) {}

  async upsertInfluencerDocument(influencerId: string) {
    return this.searchService.upsertInfluencerDocument(influencerId);
  }
}
