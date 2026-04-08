import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { InfluencerAccount } from './influencer-account.entity';
import { InfluencerMetricsDaily } from './influencer-metrics-daily.entity';
import { InfluencerMetricsDerived30d } from './influencer-metrics-derived-30d.entity';
import { InfluencerTag } from './influencer-tag.entity';
import { ProjectInfluencer } from '../../project/entities/project-influencer.entity';

@Entity('influencers')
export class Influencer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', nullable: false })
  display_name: string;

  @Column({ type: 'text', nullable: true })
  username: string;

  @Column({ type: 'text', nullable: true })
  external_account_id: string;

  @Column({ type: 'text', nullable: true })
  bio_text: string;

  @Column({ type: 'text', nullable: true })
  avatar_url: string;

  @Column('text', { array: true, default: '{}' })
  country_codes: string[];

  @Column('text', { array: true, default: '{}' })
  language_codes: string[];

  @Column('text', { array: true, default: '{}' })
  categories: string[];

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  quote_min_usd: number;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  quote_max_usd: number;

  @Column({ type: 'numeric', precision: 6, scale: 4, nullable: true })
  follower_quality_score: number;

  @Column({ type: 'text', nullable: true })
  last_profile_source: string;

  @Column({ type: 'timestamptz', nullable: true })
  last_profile_updated_at: Date;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz', nullable: false })
  updated_at: Date;

  @OneToMany(() => InfluencerAccount, (account) => account.influencer)
  accounts: InfluencerAccount[];

  @OneToMany(() => InfluencerMetricsDaily, (metrics) => metrics.influencer)
  metrics_daily: InfluencerMetricsDaily[];

  @OneToMany(() => InfluencerMetricsDerived30d, (metrics) => metrics.influencer)
  metrics_derived_30d: InfluencerMetricsDerived30d[];

  @OneToMany(() => InfluencerTag, (tag) => tag.influencer)
  influencer_tags: InfluencerTag[];

  @OneToMany(
    () => ProjectInfluencer,
    (projectInfluencer) => projectInfluencer.influencer,
  )
  project_influencers: ProjectInfluencer[];
}
