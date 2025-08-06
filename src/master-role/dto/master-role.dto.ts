import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsArray,
} from 'class-validator';

export class CreateMasterRoleDto {
  @ApiProperty({
    description: 'Role name (unique identifier)',
    example: 'super_admin',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Human-readable display name',
    example: 'Super Administrator',
  })
  @IsString()
  display_name: string;

  @ApiPropertyOptional({
    description: 'Role description',
    example: 'Full access to all system features',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Permission IDs to assign to this role',
    type: [String],
    example: ['uuid1', 'uuid2'],
  })
  @IsOptional()
  @IsArray()
  @IsUUID(4, { each: true })
  permission_ids?: string[];
}

export class UpdateMasterRoleDto {
  @ApiPropertyOptional({
    description: 'Role name (unique identifier)',
    example: 'super_admin',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Human-readable display name',
    example: 'Super Administrator',
  })
  @IsOptional()
  @IsString()
  display_name?: string;

  @ApiPropertyOptional({
    description: 'Role description',
    example: 'Full access to all system features',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether the role is active',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class AssignMasterPermissionsDto {
  @ApiProperty({
    description: 'Permission IDs to assign to the role',
    type: [String],
    example: ['uuid1', 'uuid2'],
  })
  @IsArray()
  @IsUUID(4, { each: true })
  permission_ids: string[];
}

export class MasterRoleResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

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

  @ApiPropertyOptional({
    description: 'Role permissions (if included)',
    type: 'array',
  })
  permissions?: any[];
}
