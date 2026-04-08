import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { SearchRepository } from './repositories/search.repository';
import { SearchIndexConsumer } from './consumers/search-index.consumer';

@Module({
  imports: [],
  controllers: [SearchController],
  providers: [SearchService, SearchRepository, SearchIndexConsumer],
  exports: [SearchService, SearchRepository],
})
export class SearchModule {}
