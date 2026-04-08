import { Entity, Column, PrimaryGeneratedColumn, ManyToMany } from 'typeorm';
import { User } from './user.entity';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true, nullable: false })
  role_key: string;

  @Column({ type: 'text', nullable: false })
  name: string;

  @ManyToMany(() => User, (user) => user.roles)
  users: User[];
}
