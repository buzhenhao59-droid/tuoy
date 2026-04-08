import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  actor_user_id: string;

  @Column({ type: 'text', nullable: false })
  action_type: string;

  @Column({ type: 'text', nullable: false })
  target_type: string;

  @Column({ type: 'text', nullable: true })
  target_id: string;

  @Column({ type: 'jsonb', default: '{}', nullable: false })
  metadata: any;

  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  created_at: Date;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  actor: User;
}
