import { Module } from '@nestjs/common';
import { SearchModule } from '../search/search.module';
import { IndexingRepository } from './repositories/indexing.repository';
import { IndexingService } from './services/indexing.service';
import { IndexingUpdateConsumer } from './consumers/indexing-update.consumer';

@Module({
  imports: [SearchModule],
  providers: [IndexingRepository, IndexingService, IndexingUpdateConsumer],
  exports: [IndexingService],
})
export class IndexingModule {}
