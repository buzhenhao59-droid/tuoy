import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { Influencer } from './influencer.entity';

@Entity('influencer_metrics_daily')
@Unique(['influencer_id', 'platform', 'metric_date'])
export class InfluencerMetricsDaily {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  influencer_id: string;

  @Column({ type: 'text', nullable: false })
  platform: string;

  @Column({ type: 'date', nullable: false })
  metric_date: Date;

  @Column({ type: 'bigint', nullable: true })
  follower_count: number | null;

  @Column({ type: 'numeric', precision: 10, scale: 6, nullable: true })
  engagement_rate: number | null;

  @Column({ type: 'numeric', precision: 16, scale: 2, nullable: true })
  avg_views: number | null;

  @Column({ type: 'int', nullable: true })
  active_days_30d_hint: number | null;

  @UpdateDateColumn({ type: 'timestamptz', nullable: false })
  updated_at: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.metrics_daily, {
    onDelete: 'CASCADE',
  })
  influencer: Influencer;
}
