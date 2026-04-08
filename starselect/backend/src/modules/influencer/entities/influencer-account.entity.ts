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

@Entity('influencer_accounts')
@Unique(['platform', 'platform_account_id'])
@Unique(['influencer_id', 'platform_account_id'])
export class InfluencerAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  influencer_id: string;

  @Column({ type: 'text', nullable: false })
  platform: string;

  @Column({ type: 'text', nullable: false })
  platform_account_id: string;

  @Column({ type: 'text', nullable: true })
  username: string;

  @Column({ type: 'text', nullable: true })
  url: string;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz', nullable: false })
  updated_at: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.accounts, {
    onDelete: 'CASCADE',
  })
  influencer: Influencer;
}
