import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { Influencer } from './influencer.entity';

@Entity('influencer_metrics_derived_30d')
@Unique(['influencer_id', 'platform', 'window_end_date'])
export class InfluencerMetricsDerived30d {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  influencer_id: string;

  @Column({ type: 'text', nullable: false })
  platform: string;

  @Column({ type: 'date', nullable: false })
  window_end_date: Date;

  @Column({ type: 'date', nullable: false })
  window_start_date: Date;

  @Column({ type: 'numeric', precision: 10, scale: 8, nullable: false })
  follower_growth_rate_30d: number;

  @Column({ type: 'numeric', precision: 10, scale: 8, nullable: false })
  engagement_rate_avg_30d: number;

  @Column({ type: 'numeric', precision: 10, scale: 6, nullable: false })
  active_score_30d: number;

  // 基于粉丝/互动/质量的“转化潜力”v1口径（0~1，best-effort）
  @Column({ type: 'numeric', precision: 10, scale: 8, nullable: false })
  follower_conversion_rate_30d: number;

  // 雇佣价值（0~100，best-effort）v1：融合转化潜力/规模/增长/报价（若有）
  @Column({ type: 'numeric', precision: 8, scale: 4, nullable: false })
  employment_value_score_30d: number;

  @Column({ type: 'bigint', nullable: false })
  follower_count_latest: number;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  computed_at: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.metrics_derived_30d, {
    onDelete: 'CASCADE',
  })
  influencer: Influencer;
}
