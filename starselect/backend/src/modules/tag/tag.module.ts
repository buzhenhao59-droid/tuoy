import { Module } from '@nestjs/common';
import { TagController } from './controllers/tag.controller';
import { TagService } from './services/tag.service';
import { TagRepository } from './repositories/tag.repository';
import { TagSyncConsumer } from './consumers/tag-sync.consumer';

@Module({
  imports: [],
  controllers: [TagController],
  providers: [TagService, TagRepository, TagSyncConsumer],
  exports: [TagService],
})
export class TagModule {}
