import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { Project } from './project.entity';
import { Influencer } from '../../influencer/entities/influencer.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('project_influencers')
@Unique(['project_id', 'influencer_id'])
export class ProjectInfluencer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  project_id: string;

  @Column({ type: 'uuid', nullable: false })
  influencer_id: string;

  @Column({ type: 'uuid', nullable: false })
  added_by_user_id: string;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  added_at: Date;

  @ManyToOne(() => Project, (project) => project.project_influencers, {
    onDelete: 'CASCADE',
  })
  project: Project;

  @ManyToOne(() => Influencer, (influencer) => influencer.project_influencers, {
    onDelete: 'CASCADE',
  })
  influencer: Influencer;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  added_by: User;
}
