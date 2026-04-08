import { Injectable } from '@nestjs/common';
import { IndexingRepository } from '../repositories/indexing.repository';

@Injectable()
export class IndexingService {
  constructor(private readonly indexingRepository: IndexingRepository) {}

  async upsertInfluencerToSearch(influencerId: string) {
    return this.indexingRepository.upsertInfluencerDocument(influencerId);
  }
}
