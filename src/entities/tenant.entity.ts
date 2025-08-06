import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('tenants')
export class Tenant {
  @ApiProperty({
    description: 'Unique identifier for the tenant',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Name of the tenant organization',
    example: 'Acme Corporation',
  })
  @Column({ unique: true })
  name: string;

  @ApiProperty({
    description: 'Unique subdomain identifier',
    example: 'acme',
  })
  @Column({ unique: true })
  subdomain: string;

  @ApiProperty({
    description: 'Database name for the tenant',
    example: 'tenant-acme-1641234567890',
  })
  @Column()
  database_name: string;

  @ApiProperty({
    description: 'Whether the tenant is active',
    example: true,
    default: true,
  })
  @Column({ default: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Description of the tenant',
    example: 'A leading technology company',
    nullable: true,
  })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: 'Timestamp when the tenant was created',
    example: '2024-01-01T00:00:00.000Z',
    format: 'date-time',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the tenant was last updated',
    example: '2024-01-01T00:00:00.000Z',
    format: 'date-time',
  })
  @UpdateDateColumn()
  updated_at: Date;
}
