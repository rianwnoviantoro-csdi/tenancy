import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './auth-user.entity';
import { Permission } from './permission.entity';

@Entity('roles')
export class Role {
  @ApiProperty({
    description: 'Unique identifier for the role',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Name of the role',
    example: 'admin',
  })
  @Column({ unique: true })
  name: string;

  @ApiProperty({
    description: 'Display name of the role',
    example: 'Administrator',
  })
  @Column()
  display_name: string;

  @ApiProperty({
    description: 'Description of the role',
    example: 'Full access to all resources',
    nullable: true,
  })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: 'Whether the role is active',
    example: true,
    default: true,
  })
  @Column({ default: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Whether this is a system role (cannot be deleted)',
    example: false,
    default: false,
  })
  @Column({ default: false })
  is_system: boolean;

  @ApiProperty({
    description: 'Users assigned to this role',
    type: () => [User],
  })
  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  @ApiProperty({
    description: 'Permissions assigned to this role',
    type: () => [Permission],
  })
  @ManyToMany(() => Permission, (permission) => permission.roles, {
    eager: true,
  })
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  })
  permissions: Permission[];

  @ApiProperty({
    description: 'Timestamp when the role was created',
    format: 'date-time',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the role was last updated',
    format: 'date-time',
  })
  @UpdateDateColumn()
  updated_at: Date;
}
