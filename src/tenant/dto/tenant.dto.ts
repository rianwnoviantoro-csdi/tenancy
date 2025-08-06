import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Length, IsOptional } from 'class-validator';

export class CreateTenantDto {
  @ApiProperty({
    description: 'The name of the tenant organization',
    example: 'Acme Corporation',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Unique subdomain identifier for the tenant',
    example: 'acme',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  subdomain: string;

  @ApiPropertyOptional({
    description: 'Optional description of the tenant',
    example: 'A leading technology company',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  description?: string;
}

export class UpdateTenantDto {
  @ApiPropertyOptional({
    description: 'The name of the tenant organization',
    example: 'Acme Corporation Updated',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Unique subdomain identifier for the tenant',
    example: 'acme-new',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @Length(1, 50)
  subdomain?: string;

  @ApiPropertyOptional({
    description: 'Optional description of the tenant',
    example: 'An updated description',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  description?: string;
}
