import { Module } from '@nestjs/common';
import { InfluencerController } from './influencer.controller';
import { InfluencerService } from './influencer.service';
import { DataModule } from '../data/data.module';
import { IndexingModule } from '../indexing/indexing.module';
import { SearchModule } from '../search/search.module';

@Module({
  imports: [
    DataModule,
    IndexingModule,
    SearchModule,
  ],
  controllers: [InfluencerController],
  providers: [InfluencerService],
  exports: [InfluencerService],
})
export class InfluencerModule {}
