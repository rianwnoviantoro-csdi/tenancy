import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from './role.entity';

export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  MANAGE = 'manage',
}

export enum PermissionResource {
  USER = 'user',
  ROLE = 'role',
  PERMISSION = 'permission',
  PRODUCT = 'product',
  TENANT = 'tenant',
  ALL = 'all',
}

@Entity('permissions')
export class Permission {
  @ApiProperty({
    description: 'Unique identifier for the permission',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Name of the permission',
    example: 'users:create',
  })
  @Column({ unique: true })
  name: string;

  @ApiProperty({
    description: 'Action that can be performed',
    example: 'create',
    enum: PermissionAction,
  })
  @Column({
    type: 'enum',
    enum: PermissionAction,
  })
  action: PermissionAction;

  @ApiProperty({
    description: 'Resource the action applies to',
    example: 'user',
    enum: PermissionResource,
  })
  @Column({
    type: 'enum',
    enum: PermissionResource,
  })
  resource: PermissionResource;

  @ApiProperty({
    description: 'Display name of the permission',
    example: 'Create Users',
  })
  @Column()
  display_name: string;

  @ApiProperty({
    description: 'Description of the permission',
    example: 'Allows creating new users in the tenant',
    nullable: true,
  })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: 'Whether the permission is active',
    example: true,
    default: true,
  })
  @Column({ default: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Whether this is a system permission (cannot be deleted)',
    example: false,
    default: false,
  })
  @Column({ default: false })
  is_system: boolean;

  @ApiProperty({
    description: 'Roles that have this permission',
    type: () => [Role],
  })
  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];

  @ApiProperty({
    description: 'Timestamp when the permission was created',
    format: 'date-time',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the permission was last updated',
    format: 'date-time',
  })
  @UpdateDateColumn()
  updated_at: Date;
}
