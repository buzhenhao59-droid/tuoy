import { Injectable } from '@nestjs/common';
import { SearchRepository } from './repositories/search.repository';

export interface SearchInfluencerQuery {
  keyword?: string;
  page: number;
  limit: number;
}

@Injectable()
export class SearchService {
  constructor(private readonly searchRepository: SearchRepository) {}

  async searchInfluencers(query: SearchInfluencerQuery) {
    return this.searchRepository.searchInfluencers(query);
  }

  async upsertInfluencerDocument(influencerId: string) {
    return this.searchRepository.upsertInfluencerDocument(influencerId);
  }
}
