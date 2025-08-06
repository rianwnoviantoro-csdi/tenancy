import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { RoleService } from '../auth/role.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import {
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponseDto,
} from '../auth/dto/role.dto';
import { Permissions } from '../auth/decorators/permissions.decorator';

@ApiTags('Role Management')
@Controller('roles')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('create_role')
  @ApiOperation({
    summary: 'Create a new role',
    description:
      'Create a new role with optional permissions. Requires create_role permission.',
  })
  @ApiBody({ type: CreateRoleDto })
  @ApiCreatedResponse({
    description: 'Role created successfully',
    type: RoleResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Insufficient permissions' })
  async create(@Body() createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('read_role')
  @ApiOperation({
    summary: 'Get all roles',
    description:
      'Retrieve all roles for the current tenant. Requires read_role permission.',
  })
  @ApiOkResponse({
    description: 'Roles retrieved successfully',
    type: [RoleResponseDto],
  })
  async findAll(): Promise<RoleResponseDto[]> {
    return this.roleService.findAll();
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('read_role')
  @ApiOperation({
    summary: 'Get role by ID',
    description:
      'Retrieve a specific role by ID. Requires read_role permission.',
  })
  @ApiParam({ name: 'id', description: 'Role ID', type: 'string' })
  @ApiOkResponse({
    description: 'Role retrieved successfully',
    type: RoleResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Role not found' })
  async findOne(@Param('id') id: string): Promise<RoleResponseDto> {
    return this.roleService.findOne(id);
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('update_role')
  @ApiOperation({
    summary: 'Update role',
    description: 'Update an existing role. Requires update_role permission.',
  })
  @ApiParam({ name: 'id', description: 'Role ID', type: 'string' })
  @ApiBody({ type: UpdateRoleDto })
  @ApiOkResponse({
    description: 'Role updated successfully',
    type: RoleResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Role not found' })
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<RoleResponseDto> {
    return this.roleService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('delete_role')
  @ApiOperation({
    summary: 'Delete role',
    description: 'Delete a role. Requires delete_role permission.',
  })
  @ApiParam({ name: 'id', description: 'Role ID', type: 'string' })
  @ApiOkResponse({ description: 'Role deleted successfully' })
  @ApiNotFoundResponse({ description: 'Role not found' })
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.roleService.remove(id);
    return { message: 'Role deleted successfully' };
  }

  @Post(':roleId/permissions/:permissionId')
  @UseGuards(PermissionsGuard)
  @Permissions('update_role')
  @ApiOperation({
    summary: 'Assign permission to role',
    description:
      'Assign a permission to a role. Requires update_role permission.',
  })
  @ApiParam({ name: 'roleId', description: 'Role ID', type: 'string' })
  @ApiParam({
    name: 'permissionId',
    description: 'Permission ID',
    type: 'string',
  })
  @ApiOkResponse({
    description: 'Permission assigned to role successfully',
    type: RoleResponseDto,
  })
  async assignPermission(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ): Promise<RoleResponseDto> {
    return this.roleService.assignPermission(roleId, permissionId);
  }

  @Delete(':roleId/permissions/:permissionId')
  @UseGuards(PermissionsGuard)
  @Permissions('update_role')
  @ApiOperation({
    summary: 'Remove permission from role',
    description:
      'Remove a permission from a role. Requires update_role permission.',
  })
  @ApiParam({ name: 'roleId', description: 'Role ID', type: 'string' })
  @ApiParam({
    name: 'permissionId',
    description: 'Permission ID',
    type: 'string',
  })
  @ApiOkResponse({
    description: 'Permission removed from role successfully',
    type: RoleResponseDto,
  })
  async removePermission(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ): Promise<RoleResponseDto> {
    return this.roleService.removePermission(roleId, permissionId);
  }
}
