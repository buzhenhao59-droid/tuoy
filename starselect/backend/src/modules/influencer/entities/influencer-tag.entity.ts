import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryColumn,
} from 'typeorm';
import { Influencer } from './influencer.entity';
import { Tag } from './tag.entity';

@Entity('influencer_tags')
export class InfluencerTag {
  @PrimaryColumn({ type: 'uuid' })
  influencer_id: string;

  @PrimaryColumn({ type: 'uuid' })
  tag_id: string;

  @Column({ type: 'numeric', precision: 8, scale: 4, nullable: true })
  tag_score: number;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz', nullable: false })
  updated_at: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.influencer_tags, {
    onDelete: 'CASCADE',
  })
  influencer: Influencer;

  @ManyToOne(() => Tag, (tag) => tag.influencer_tags, { onDelete: 'CASCADE' })
  tag: Tag;
}
