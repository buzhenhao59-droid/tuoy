import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { InfluencerModule } from './modules/influencer/influencer.module';
import { ProjectModule } from './modules/project/project.module';
import { TagModule } from './modules/tag/tag.module';
import { AuditModule } from './modules/audit/audit.module';
import { DataModule } from './modules/data/data.module';
import { CommonModule } from './modules/common/common.module';
import { SearchModule } from './modules/search/search.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { IndexingModule } from './modules/indexing/indexing.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    InfluencerModule,
    ProjectModule,
    TagModule,
    AuditModule,
    DataModule,
    CommonModule,
    SearchModule,
    MetricsModule,
    IndexingModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
