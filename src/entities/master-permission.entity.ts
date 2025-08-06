import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum MasterPermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  MANAGE = 'manage',
}

export enum MasterPermissionResource {
  USER = 'user',
  ROLE = 'role',
  PERMISSION = 'permission',
  TENANT = 'tenant',
  MASTER_USER = 'master_user',
  MASTER_ROLE = 'master_role',
  MASTER_PERMISSION = 'master_permission',
  ALL = 'all',
}

@Entity('master_permissions')
export class MasterPermission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({
    type: 'enum',
    enum: MasterPermissionAction,
  })
  action: MasterPermissionAction;

  @Column({
    type: 'enum',
    enum: MasterPermissionResource,
  })
  resource: MasterPermissionResource;

  @Column()
  display_name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_system: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
