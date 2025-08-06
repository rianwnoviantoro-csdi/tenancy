import { ApiProperty } from '@nestjs/swagger';

export class TenantResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the tenant',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the tenant organization',
    example: 'Acme Corporation',
  })
  name: string;

  @ApiProperty({
    description: 'Unique subdomain identifier',
    example: 'acme',
  })
  subdomain: string;

  @ApiProperty({
    description: 'Database name for the tenant',
    example: 'tenant-acme_1641234567890',
  })
  database_name: string;

  @ApiProperty({
    description: 'Whether the tenant is active',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Description of the tenant',
    example: 'A leading technology company',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'Timestamp when the tenant was created',
    example: '2024-01-01T00:00:00.000Z',
    format: 'date-time',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the tenant was last updated',
    example: '2024-01-01T00:00:00.000Z',
    format: 'date-time',
  })
  updated_at: Date;
}

export class DeleteTenantResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Tenant deleted successfully',
  })
  message: string;
}
