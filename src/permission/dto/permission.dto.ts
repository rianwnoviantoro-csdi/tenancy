import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  Length,
  IsOptional,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import {
  PermissionAction,
  PermissionResource,
} from '../../entities/permission.entity';

export class CreatePermissionDto {
  @ApiProperty({
    description: 'Action that can be performed',
    example: 'create',
    enum: PermissionAction,
  })
  @IsEnum(PermissionAction)
  @IsNotEmpty()
  action: PermissionAction;

  @ApiProperty({
    description: 'Resource the action applies to',
    example: 'user',
    enum: PermissionResource,
  })
  @IsEnum(PermissionResource)
  @IsNotEmpty()
  resource: PermissionResource;

  @ApiProperty({
    description: 'Display name of the permission',
    example: 'Create Users',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  display_name: string;

  @ApiPropertyOptional({
    description: 'Description of the permission',
    example: 'Allows creating new users in the tenant',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  description?: string;
}

export class UpdatePermissionDto {
  @ApiPropertyOptional({
    description: 'Display name of the permission',
    example: 'Create New Users',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  display_name?: string;

  @ApiPropertyOptional({
    description: 'Description of the permission',
    example: 'Allows creating new users and assigning basic roles',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether the permission is active',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
