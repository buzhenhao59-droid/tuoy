import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { InfluencerTag } from './influencer-tag.entity';

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true, nullable: false })
  tag_key: string;

  @Column({ type: 'text', nullable: false })
  display_name: string;

  @Column({ type: 'text', nullable: true })
  language_code: string;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  created_at: Date;

  @OneToMany(() => InfluencerTag, (influencerTag) => influencerTag.tag)
  influencer_tags: InfluencerTag[];
}
