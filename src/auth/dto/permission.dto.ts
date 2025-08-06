import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNotEmpty,
  MaxLength,
  IsEnum,
} from 'class-validator';
import {
  PermissionAction,
  PermissionResource,
} from '../../entities/permission.entity';

export class CreatePermissionDto {
  @ApiProperty({
    description: 'Permission name',
    example: 'create_user',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Permission description',
    example: 'Allows creating new users',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiProperty({
    description: 'Resource the permission applies to',
    example: PermissionResource.USER,
    enum: PermissionResource,
  })
  @IsEnum(PermissionResource)
  @IsNotEmpty()
  resource: PermissionResource;

  @ApiProperty({
    description: 'Action the permission allows',
    example: PermissionAction.CREATE,
    enum: PermissionAction,
  })
  @IsEnum(PermissionAction)
  @IsNotEmpty()
  action: PermissionAction;
}

export class UpdatePermissionDto {
  @ApiPropertyOptional({
    description: 'Permission name',
    example: 'create_user',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Permission description',
    example: 'Allows creating new users',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Resource the permission applies to',
    example: PermissionResource.USER,
    enum: PermissionResource,
  })
  @IsEnum(PermissionResource)
  @IsOptional()
  resource?: PermissionResource;

  @ApiPropertyOptional({
    description: 'Action the permission allows',
    example: PermissionAction.CREATE,
    enum: PermissionAction,
  })
  @IsEnum(PermissionAction)
  @IsOptional()
  action?: PermissionAction;
}

export class PermissionResponseDto {
  @ApiProperty({
    description: 'Permission ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Permission name',
    example: 'create_user',
  })
  name: string;

  @ApiProperty({
    description: 'Permission description',
    example: 'Allows creating new users',
  })
  description: string;

  @ApiProperty({
    description: 'Resource the permission applies to',
    example: PermissionResource.USER,
    enum: PermissionResource,
  })
  resource: PermissionResource;

  @ApiProperty({
    description: 'Action the permission allows',
    example: PermissionAction.CREATE,
    enum: PermissionAction,
  })
  action: PermissionAction;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2023-01-01T00:00:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2023-01-01T00:00:00.000Z',
  })
  updated_at: Date;
}
