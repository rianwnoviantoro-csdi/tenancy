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
  ApiConflictResponse,
} from '@nestjs/swagger';
import { MasterRoleService } from './master-role.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CreateMasterRoleDto,
  UpdateMasterRoleDto,
  AssignMasterPermissionsDto,
  MasterRoleResponseDto,
} from './dto/master-role.dto';

@ApiTags('Master Role Management')
@Controller('master/roles')
// @UseGuards(JwtAuthGuard) // Temporarily disabled for initial testing
// @ApiBearerAuth()
export class MasterRoleController {
  constructor(private readonly masterRoleService: MasterRoleService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all master roles',
    description: 'Retrieve all master roles with their permissions',
  })
  @ApiOkResponse({
    description: 'List of master roles retrieved successfully',
    type: [MasterRoleResponseDto],
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async findAll() {
    return this.masterRoleService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get master role by ID',
    description: 'Retrieve a specific master role with its permissions',
  })
  @ApiParam({ name: 'id', description: 'Master role ID' })
  @ApiOkResponse({
    description: 'Master role retrieved successfully',
    type: MasterRoleResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master role not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async findOne(@Param('id') id: string) {
    return this.masterRoleService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create master role',
    description: 'Create a new master role with optional permissions',
  })
  @ApiBody({ type: CreateMasterRoleDto })
  @ApiCreatedResponse({
    description: 'Master role created successfully',
    type: MasterRoleResponseDto,
  })
  @ApiConflictResponse({ description: 'Master role name already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async create(@Body() createRoleDto: CreateMasterRoleDto) {
    return this.masterRoleService.create(createRoleDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update master role',
    description: 'Update an existing master role',
  })
  @ApiParam({ name: 'id', description: 'Master role ID' })
  @ApiBody({ type: UpdateMasterRoleDto })
  @ApiOkResponse({
    description: 'Master role updated successfully',
    type: MasterRoleResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master role not found' })
  @ApiConflictResponse({ description: 'Master role name already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateMasterRoleDto,
  ) {
    return this.masterRoleService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete master role',
    description: 'Delete a master role (cannot delete system roles)',
  })
  @ApiParam({ name: 'id', description: 'Master role ID' })
  @ApiOkResponse({ description: 'Master role deleted successfully' })
  @ApiNotFoundResponse({ description: 'Master role not found' })
  @ApiConflictResponse({ description: 'Cannot delete system role' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async delete(@Param('id') id: string) {
    return this.masterRoleService.delete(id);
  }

  @Post(':id/permissions')
  @ApiOperation({
    summary: 'Assign permissions to master role',
    description: 'Assign permissions to a master role',
  })
  @ApiParam({ name: 'id', description: 'Master role ID' })
  @ApiBody({ type: AssignMasterPermissionsDto })
  @ApiOkResponse({
    description: 'Permissions assigned successfully',
    type: MasterRoleResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master role or permissions not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async assignPermissions(
    @Param('id') id: string,
    @Body() assignPermissionsDto: AssignMasterPermissionsDto,
  ) {
    return this.masterRoleService.assignPermissions(id, assignPermissionsDto);
  }

  @Delete(':id/permissions')
  @ApiOperation({
    summary: 'Remove permissions from master role',
    description: 'Remove permissions from a master role',
  })
  @ApiParam({ name: 'id', description: 'Master role ID' })
  @ApiBody({ type: AssignMasterPermissionsDto })
  @ApiOkResponse({
    description: 'Permissions removed successfully',
    type: MasterRoleResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master role not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async removePermissions(
    @Param('id') id: string,
    @Body() assignPermissionsDto: AssignMasterPermissionsDto,
  ) {
    return this.masterRoleService.removePermissions(id, assignPermissionsDto);
  }
}
