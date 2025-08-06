import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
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
import { PermissionService } from '../auth/permission.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  PermissionResponseDto,
} from '../auth/dto/permission.dto';
import { Permissions } from '../auth/decorators/permissions.decorator';

@ApiTags('Permission Management')
@Controller('permissions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('create_permission')
  @ApiOperation({
    summary: 'Create a new permission',
    description:
      'Create a new permission for the current tenant. Requires create_permission permission.',
  })
  @ApiBody({ type: CreatePermissionDto })
  @ApiCreatedResponse({
    description: 'Permission created successfully',
    type: PermissionResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Insufficient permissions' })
  async create(
    @Body() createPermissionDto: CreatePermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.permissionService.create(createPermissionDto);
  }

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('read_permission')
  @ApiOperation({
    summary: 'Get all permissions',
    description:
      'Retrieve all permissions for the current tenant. Requires read_permission permission.',
  })
  @ApiOkResponse({
    description: 'Permissions retrieved successfully',
    type: [PermissionResponseDto],
  })
  async findAll(): Promise<PermissionResponseDto[]> {
    return this.permissionService.findAll();
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('read_permission')
  @ApiOperation({
    summary: 'Get permission by ID',
    description:
      'Retrieve a specific permission by ID. Requires read_permission permission.',
  })
  @ApiParam({ name: 'id', description: 'Permission ID', type: 'string' })
  @ApiOkResponse({
    description: 'Permission retrieved successfully',
    type: PermissionResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Permission not found' })
  async findOne(@Param('id') id: string): Promise<PermissionResponseDto> {
    return this.permissionService.findOne(id);
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('update_permission')
  @ApiOperation({
    summary: 'Update permission',
    description:
      'Update an existing permission. Requires update_permission permission.',
  })
  @ApiParam({ name: 'id', description: 'Permission ID', type: 'string' })
  @ApiBody({ type: UpdatePermissionDto })
  @ApiOkResponse({
    description: 'Permission updated successfully',
    type: PermissionResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Permission not found' })
  async update(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.permissionService.update(id, updatePermissionDto);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('delete_permission')
  @ApiOperation({
    summary: 'Delete permission',
    description: 'Delete a permission. Requires delete_permission permission.',
  })
  @ApiParam({ name: 'id', description: 'Permission ID', type: 'string' })
  @ApiOkResponse({ description: 'Permission deleted successfully' })
  @ApiNotFoundResponse({ description: 'Permission not found' })
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.permissionService.remove(id);
    return { message: 'Permission deleted successfully' };
  }
}
