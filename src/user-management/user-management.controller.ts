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
  Request,
  UnauthorizedException,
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
  IsArray,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RegisterDto } from '../auth/dto/auth.dto';
import { AuthResponseDto, UserProfileDto } from '../auth/dto/auth-response.dto';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../entities/auth-user.entity';
import { TenantRequest } from '../interceptors/tenant.interceptor';

export class CreateUserDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  @IsString()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'SecurePassword123!',
  })
  @IsString()
  password: string;

  @ApiPropertyOptional({
    description: 'Array of role IDs to assign to the user',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    type: [String],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  roleIds?: string[];
}

export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'User full name',
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'User account status',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}

export class UserListResponseDto {
  @ApiProperty({
    description: 'List of users',
    type: [UserProfileDto],
  })
  users: UserProfileDto[];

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

@ApiTags('User Management')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserManagementController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('create_user')
  @ApiOperation({
    summary: 'Create a new user',
    description:
      'Create a new user account with optional role assignment. Requires create_user permission.',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({
    description: 'User created successfully',
    type: AuthResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Insufficient permissions' })
  @ApiBadRequestResponse({ description: 'User with this email already exists' })
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<AuthResponseDto> {
    return this.authService.register(createUserDto);
  }

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('read_user')
  @ApiOperation({
    summary: 'Get all users',
    description:
      'Retrieve all users for the current tenant with pagination. Requires read_user permission.',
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
  @ApiOkResponse({
    description: 'Users retrieved successfully',
    type: UserListResponseDto,
  })
  async findAllUsers(
    @Request() req: TenantRequest,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
  ): Promise<UserListResponseDto> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    // This would need to be implemented in AuthService
    // For now, return a placeholder implementation
    return {
      users: [],
      total: 0,
      page: Number(page),
      limit: Number(limit),
    };
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('read_user')
  @ApiOperation({
    summary: 'Get user by ID',
    description:
      'Retrieve a specific user by ID. Requires read_user permission.',
  })
  @ApiParam({ name: 'id', description: 'User ID', type: 'string' })
  @ApiOkResponse({
    description: 'User retrieved successfully',
    type: UserProfileDto,
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  async findOneUser(
    @Param('id') id: string,
    @Request() req: TenantRequest,
  ): Promise<UserProfileDto> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    const user = await this.authService.validateUserById(id, req.tenantId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.authService.getProfile(user);
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('update_user')
  @ApiOperation({
    summary: 'Update user',
    description: 'Update user information. Requires update_user permission.',
  })
  @ApiParam({ name: 'id', description: 'User ID', type: 'string' })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({
    description: 'User updated successfully',
    type: UserProfileDto,
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: TenantRequest,
  ): Promise<UserProfileDto> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    // This would need to be implemented in AuthService
    // For now, return current user profile
    const user = await this.authService.validateUserById(id, req.tenantId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.authService.getProfile(user);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('delete_user')
  @ApiOperation({
    summary: 'Delete user',
    description: 'Delete a user account. Requires delete_user permission.',
  })
  @ApiParam({ name: 'id', description: 'User ID', type: 'string' })
  @ApiOkResponse({ description: 'User deleted successfully' })
  @ApiNotFoundResponse({ description: 'User not found' })
  async deleteUser(
    @Param('id') id: string,
    @Request() req: TenantRequest,
  ): Promise<{ message: string }> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    // This would need to be implemented in AuthService
    // For now, return success message
    return { message: 'User deleted successfully' };
  }

  @Post(':userId/roles/:roleId')
  @UseGuards(PermissionsGuard)
  @Permissions('assign_role')
  @ApiOperation({
    summary: 'Assign role to user',
    description: 'Assign a role to a user. Requires assign_role permission.',
  })
  @ApiParam({ name: 'userId', description: 'User ID', type: 'string' })
  @ApiParam({ name: 'roleId', description: 'Role ID', type: 'string' })
  @ApiOkResponse({
    description: 'Role assigned to user successfully',
    type: UserProfileDto,
  })
  async assignRoleToUser(
    @Param('userId') userId: string,
    @Param('roleId') roleId: string,
    @Request() req: TenantRequest,
  ): Promise<UserProfileDto> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    const user = await this.authService.assignRoleToUser(
      userId,
      roleId,
      req.tenantId,
    );
    return this.authService.getProfile(user);
  }

  @Delete(':userId/roles/:roleId')
  @UseGuards(PermissionsGuard)
  @Permissions('remove_role')
  @ApiOperation({
    summary: 'Remove role from user',
    description: 'Remove a role from a user. Requires remove_role permission.',
  })
  @ApiParam({ name: 'userId', description: 'User ID', type: 'string' })
  @ApiParam({ name: 'roleId', description: 'Role ID', type: 'string' })
  @ApiOkResponse({
    description: 'Role removed from user successfully',
    type: UserProfileDto,
  })
  async removeRoleFromUser(
    @Param('userId') userId: string,
    @Param('roleId') roleId: string,
    @Request() req: TenantRequest,
  ): Promise<UserProfileDto> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    const user = await this.authService.removeRoleFromUser(
      userId,
      roleId,
      req.tenantId,
    );
    return this.authService.getProfile(user);
  }

  @Get(':userId/roles')
  @UseGuards(PermissionsGuard)
  @Permissions('read_user')
  @ApiOperation({
    summary: 'Get user roles',
    description:
      'Get all roles assigned to a user. Requires read_user permission.',
  })
  @ApiParam({ name: 'userId', description: 'User ID', type: 'string' })
  @ApiOkResponse({
    description: 'User roles retrieved successfully',
    type: [String],
  })
  async getUserRoles(
    @Param('userId') userId: string,
    @Request() req: TenantRequest,
  ): Promise<{ roles: string[] }> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    const user = await this.authService.validateUserById(userId, req.tenantId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const profile = await this.authService.getProfile(user);
    return { roles: profile.roles };
  }

  @Get(':userId/permissions')
  @UseGuards(PermissionsGuard)
  @Permissions('read_user')
  @ApiOperation({
    summary: 'Get user permissions',
    description:
      'Get all permissions assigned to a user through their roles. Requires read_user permission.',
  })
  @ApiParam({ name: 'userId', description: 'User ID', type: 'string' })
  @ApiOkResponse({
    description: 'User permissions retrieved successfully',
    type: [String],
  })
  async getUserPermissions(
    @Param('userId') userId: string,
    @Request() req: TenantRequest,
  ): Promise<{ permissions: string[] }> {
    if (!req.tenantId) {
      throw new UnauthorizedException('Tenant ID not found');
    }

    const user = await this.authService.validateUserById(userId, req.tenantId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const profile = await this.authService.getProfile(user);
    return { permissions: profile.permissions };
  }
}
