import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEmail,
  IsBoolean,
  MinLength,
} from 'class-validator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { MasterUserService } from './master-user.service';

// Master User DTOs
export class CreateMasterUserDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'User email address',
    example: 'admin@company.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'SecurePassword123!',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({
    description: 'User role (admin, manager, support)',
    example: 'admin',
    default: 'support',
  })
  @IsString()
  @IsOptional()
  role?: string;

  @ApiPropertyOptional({
    description: 'User account status',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}

export class UpdateMasterUserDto {
  @ApiPropertyOptional({
    description: 'User full name',
    example: 'John Doe Updated',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'User email address',
    example: 'admin.updated@company.com',
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'User role (admin, manager, support)',
    example: 'manager',
  })
  @IsString()
  @IsOptional()
  role?: string;

  @ApiPropertyOptional({
    description: 'User account status',
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}

export class ChangeMasterUserPasswordDto {
  @ApiProperty({
    description: 'New password',
    example: 'NewSecurePassword123!',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  new_password: string;
}

export class MasterUserResponseDto {
  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'User email address',
    example: 'admin@company.com',
  })
  email: string;

  @ApiProperty({
    description: 'User role',
    example: 'admin',
  })
  role: string;

  @ApiProperty({
    description: 'User account status',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Email verification status',
    example: true,
  })
  email_verified: boolean;

  @ApiProperty({
    description: 'Last login timestamp',
    example: '2023-01-01T00:00:00.000Z',
    nullable: true,
  })
  last_login: Date | null;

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

export class MasterUserListResponseDto {
  @ApiProperty({
    description: 'List of master users',
    type: [MasterUserResponseDto],
  })
  users: MasterUserResponseDto[];

  @ApiProperty({
    description: 'Total number of users',
    example: 10,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of users per page',
    example: 10,
  })
  limit: number;
}

@ApiTags('Master User Management')
@Controller('master/users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MasterUserController {
  constructor(private readonly masterUserService: MasterUserService) {}

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Create a new master user',
    description:
      'Create a new master user account (for system administrators). Requires manage_master_users permission.',
  })
  @ApiBody({ type: CreateMasterUserDto })
  @ApiCreatedResponse({
    description: 'Master user created successfully',
    type: MasterUserResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Insufficient permissions' })
  @ApiBadRequestResponse({ description: 'User with this email already exists' })
  async createMasterUser(
    @Body() createUserDto: CreateMasterUserDto,
  ): Promise<MasterUserResponseDto> {
    return this.masterUserService.create(createUserDto);
  }

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Get all master users',
    description:
      'Retrieve all master users with pagination. Requires manage_master_users permission.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search by name or email',
  })
  @ApiQuery({ name: 'role', required: false, description: 'Filter by role' })
  @ApiQuery({
    name: 'is_active',
    required: false,
    description: 'Filter by active status',
  })
  @ApiOkResponse({
    description: 'Master users retrieved successfully',
    type: MasterUserListResponseDto,
  })
  async findAllMasterUsers(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('is_active') is_active?: boolean,
  ): Promise<MasterUserListResponseDto> {
    return this.masterUserService.findAll(page, limit, search, role, is_active);
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Get master user by ID',
    description:
      'Retrieve a specific master user by ID. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiOkResponse({
    description: 'Master user retrieved successfully',
    type: MasterUserResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master user not found' })
  async findOneMasterUser(
    @Param('id') id: string,
  ): Promise<MasterUserResponseDto> {
    return this.masterUserService.findOne(id);
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Update master user',
    description:
      'Update master user information. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiBody({ type: UpdateMasterUserDto })
  @ApiOkResponse({
    description: 'Master user updated successfully',
    type: MasterUserResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master user not found' })
  async updateMasterUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateMasterUserDto,
  ): Promise<MasterUserResponseDto> {
    return this.masterUserService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Delete master user',
    description:
      'Delete a master user account. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiOkResponse({ description: 'Master user deleted successfully' })
  @ApiNotFoundResponse({ description: 'Master user not found' })
  async deleteMasterUser(
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    await this.masterUserService.remove(id);
    return { message: 'Master user deleted successfully' };
  }

  @Put(':id/password')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Change master user password',
    description:
      'Change password for a master user. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiBody({ type: ChangeMasterUserPasswordDto })
  @ApiOkResponse({ description: 'Password changed successfully' })
  @ApiNotFoundResponse({ description: 'Master user not found' })
  async changeMasterUserPassword(
    @Param('id') id: string,
    @Body() changePasswordDto: ChangeMasterUserPasswordDto,
  ): Promise<{ message: string }> {
    await this.masterUserService.changePassword(id, changePasswordDto);
    return { message: 'Password changed successfully' };
  }

  @Put(':id/activate')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Activate master user',
    description:
      'Activate a master user account. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiOkResponse({
    description: 'Master user activated successfully',
    type: MasterUserResponseDto,
  })
  async activateMasterUser(
    @Param('id') id: string,
  ): Promise<MasterUserResponseDto> {
    return this.masterUserService.activate(id);
  }

  @Put(':id/deactivate')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Deactivate master user',
    description:
      'Deactivate a master user account. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiOkResponse({
    description: 'Master user deactivated successfully',
    type: MasterUserResponseDto,
  })
  async deactivateMasterUser(
    @Param('id') id: string,
  ): Promise<MasterUserResponseDto> {
    return this.masterUserService.deactivate(id);
  }

  @Get(':id/tenants')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users', 'view_tenants')
  @ApiOperation({
    summary: 'Get master user assigned tenants',
    description:
      'Get all tenants assigned to a master user. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiOkResponse({
    description: 'Master user tenants retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        tenants: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              subdomain: { type: 'string' },
              status: { type: 'string' },
            },
          },
        },
      },
    },
  })
  async getMasterUserTenants(
    @Param('id') id: string,
  ): Promise<{ tenants: any[] }> {
    // TODO: Implement master user tenants retrieval
    return { tenants: [] };
  }

  @Post(':id/tenants/:tenantId')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users', 'assign_tenants')
  @ApiOperation({
    summary: 'Assign tenant to master user',
    description:
      'Assign a tenant to a master user. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', type: 'string' })
  @ApiOkResponse({ description: 'Tenant assigned to master user successfully' })
  async assignTenantToMasterUser(
    @Param('id') id: string,
    @Param('tenantId') tenantId: string,
  ): Promise<{ message: string }> {
    // TODO: Implement tenant assignment to master user
    return { message: 'Tenant assigned to master user successfully' };
  }

  @Delete(':id/tenants/:tenantId')
  @UseGuards(PermissionsGuard)
  @Permissions('manage_master_users', 'assign_tenants')
  @ApiOperation({
    summary: 'Remove tenant from master user',
    description:
      'Remove a tenant from a master user. Requires manage_master_users permission.',
  })
  @ApiParam({ name: 'id', description: 'Master User ID', type: 'string' })
  @ApiParam({ name: 'tenantId', description: 'Tenant ID', type: 'string' })
  @ApiOkResponse({
    description: 'Tenant removed from master user successfully',
  })
  async removeTenantFromMasterUser(
    @Param('id') id: string,
    @Param('tenantId') tenantId: string,
  ): Promise<{ message: string }> {
    // TODO: Implement tenant removal from master user
    return { message: 'Tenant removed from master user successfully' };
  }
}
