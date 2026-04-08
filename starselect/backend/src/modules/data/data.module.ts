import { Module } from '@nestjs/common';
import { DataController } from './data.controller';
import { DataService } from './data.service';
import { TiktokApiService } from './tiktok-api.service';

@Module({
  controllers: [DataController],
  providers: [DataService, TiktokApiService],
  exports: [DataService, TiktokApiService],
})
export class DataModule {}
