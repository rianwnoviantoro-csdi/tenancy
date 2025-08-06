import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ValidationPipe,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantDto, UpdateTenantDto } from './dto/tenant.dto';
import {
  TenantResponseDto,
  DeleteTenantResponseDto,
} from './dto/tenant-response.dto';

@ApiTags('tenants')
@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new tenant',
    description: 'Creates a new tenant with its own isolated database',
  })
  @ApiBody({ type: CreateTenantDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tenant created successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async createTenant(
    @Body(ValidationPipe) createTenantDto: CreateTenantDto,
  ): Promise<TenantResponseDto> {
    return this.tenantService.createTenant(createTenantDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all tenants',
    description: 'Retrieves a list of all tenants in the system',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of tenants retrieved successfully',
    type: [TenantResponseDto],
  })
  async getAllTenants(): Promise<TenantResponseDto[]> {
    return this.tenantService.findAllTenants();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get tenant by ID',
    description: 'Retrieves a specific tenant by their unique identifier',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the tenant',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant retrieved successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tenant not found',
  })
  async getTenantById(@Param('id') id: string): Promise<TenantResponseDto> {
    return this.tenantService.findTenantById(id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update tenant',
    description: "Updates an existing tenant's information",
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the tenant',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateTenantDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant updated successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tenant not found',
  })
  async updateTenant(
    @Param('id') id: string,
    @Body(ValidationPipe) updateData: UpdateTenantDto,
  ): Promise<TenantResponseDto> {
    return this.tenantService.updateTenant(id, updateData);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete tenant',
    description: 'Deletes a tenant and all associated data (irreversible)',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the tenant',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant deleted successfully',
    type: DeleteTenantResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tenant not found',
  })
  async deleteTenant(
    @Param('id') id: string,
  ): Promise<DeleteTenantResponseDto> {
    await this.tenantService.deleteTenant(id);
    return { message: 'Tenant deleted successfully' };
  }
}
