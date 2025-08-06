import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('auth_users')
export class AuthUser {
  @ApiProperty({
    description: 'Unique identifier for the auth user',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Full name of the auth user',
    example: 'John Doe',
  })
  @Column()
  name: string;

  @ApiProperty({
    description: 'Email address of the auth user',
    example: 'admin@company.com',
  })
  @Column({ unique: true })
  email: string;

  @ApiProperty({
    description: 'Hashed password',
    writeOnly: true,
  })
  @Column()
  password: string;

  @ApiProperty({
    description: 'User role in the master system',
    example: 'admin',
    enum: ['admin', 'manager', 'support'],
  })
  @Column({ default: 'support' })
  role: string;

  @ApiProperty({
    description: 'Whether the auth user account is active',
    example: true,
    default: true,
  })
  @Column({ default: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Whether the auth user email is verified',
    example: false,
    default: false,
  })
  @Column({ default: false })
  email_verified: boolean;

  @ApiProperty({
    description: 'Last login timestamp',
    nullable: true,
    format: 'date-time',
  })
  @Column({ type: 'timestamp', nullable: true })
  last_login: Date;

  @ApiProperty({
    description: 'Timestamp when the auth user was created',
    format: 'date-time',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the auth user was last updated',
    format: 'date-time',
  })
  @UpdateDateColumn()
  updated_at: Date;
}
