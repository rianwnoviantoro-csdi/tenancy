import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import {
  MasterPermissionAction,
  MasterPermissionResource,
} from '../../entities/master-permission.entity';

export class CreateMasterPermissionDto {
  @ApiProperty({
    description: 'Permission name (unique identifier)',
    example: 'manage_master_users',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Permission action',
    enum: MasterPermissionAction,
    example: MasterPermissionAction.MANAGE,
  })
  @IsEnum(MasterPermissionAction)
  action: MasterPermissionAction;

  @ApiProperty({
    description: 'Permission resource',
    enum: MasterPermissionResource,
    example: MasterPermissionResource.MASTER_USER,
  })
  @IsEnum(MasterPermissionResource)
  resource: MasterPermissionResource;

  @ApiProperty({
    description: 'Human-readable display name',
    example: 'Manage Master Users',
  })
  @IsString()
  display_name: string;

  @ApiPropertyOptional({
    description: 'Permission description',
    example: 'Can create, edit, and delete master users',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateMasterPermissionDto {
  @ApiPropertyOptional({
    description: 'Permission name (unique identifier)',
    example: 'manage_master_users',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Permission action',
    enum: MasterPermissionAction,
    example: MasterPermissionAction.MANAGE,
  })
  @IsOptional()
  @IsEnum(MasterPermissionAction)
  action?: MasterPermissionAction;

  @ApiPropertyOptional({
    description: 'Permission resource',
    enum: MasterPermissionResource,
    example: MasterPermissionResource.MASTER_USER,
  })
  @IsOptional()
  @IsEnum(MasterPermissionResource)
  resource?: MasterPermissionResource;

  @ApiPropertyOptional({
    description: 'Human-readable display name',
    example: 'Manage Master Users',
  })
  @IsOptional()
  @IsString()
  display_name?: string;

  @ApiPropertyOptional({
    description: 'Permission description',
    example: 'Can create, edit, and delete master users',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether the permission is active',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class MasterPermissionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: MasterPermissionAction })
  action: MasterPermissionAction;

  @ApiProperty({ enum: MasterPermissionResource })
  resource: MasterPermissionResource;

  @ApiProperty()
  display_name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  is_active: boolean;

  @ApiProperty()
  is_system: boolean;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  updated_at: Date;
}
