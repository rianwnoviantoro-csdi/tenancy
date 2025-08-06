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
import { MasterPermissionService } from './master-permission.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CreateMasterPermissionDto,
  UpdateMasterPermissionDto,
  MasterPermissionResponseDto,
} from './dto/master-permission.dto';

@ApiTags('Master Permission Management')
@Controller('master/permissions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MasterPermissionController {
  constructor(
    private readonly masterPermissionService: MasterPermissionService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all master permissions',
    description: 'Retrieve all master permissions',
  })
  @ApiOkResponse({
    description: 'List of master permissions retrieved successfully',
    type: [MasterPermissionResponseDto],
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async findAll() {
    return this.masterPermissionService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get master permission by ID',
    description: 'Retrieve a specific master permission',
  })
  @ApiParam({ name: 'id', description: 'Master permission ID' })
  @ApiOkResponse({
    description: 'Master permission retrieved successfully',
    type: MasterPermissionResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master permission not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async findOne(@Param('id') id: string) {
    return this.masterPermissionService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create master permission',
    description: 'Create a new master permission',
  })
  @ApiBody({ type: CreateMasterPermissionDto })
  @ApiCreatedResponse({
    description: 'Master permission created successfully',
    type: MasterPermissionResponseDto,
  })
  @ApiConflictResponse({ description: 'Master permission name already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async create(@Body() createPermissionDto: CreateMasterPermissionDto) {
    return this.masterPermissionService.create(createPermissionDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update master permission',
    description: 'Update an existing master permission',
  })
  @ApiParam({ name: 'id', description: 'Master permission ID' })
  @ApiBody({ type: UpdateMasterPermissionDto })
  @ApiOkResponse({
    description: 'Master permission updated successfully',
    type: MasterPermissionResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Master permission not found' })
  @ApiConflictResponse({ description: 'Master permission name already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async update(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdateMasterPermissionDto,
  ) {
    return this.masterPermissionService.update(id, updatePermissionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete master permission',
    description:
      'Delete a master permission (cannot delete system permissions)',
  })
  @ApiParam({ name: 'id', description: 'Master permission ID' })
  @ApiOkResponse({ description: 'Master permission deleted successfully' })
  @ApiNotFoundResponse({ description: 'Master permission not found' })
  @ApiConflictResponse({ description: 'Cannot delete system permission' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async delete(@Param('id') id: string) {
    return this.masterPermissionService.delete(id);
  }
}
