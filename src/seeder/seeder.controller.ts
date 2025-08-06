import { Controller, Post, Delete, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { SeederCommand } from './seeder-command.service';

@ApiTags('Database Seeder')
@Controller('seeder')
// @UseGuards(JwtAuthGuard) // Temporarily disabled for initial seeding
// @ApiBearerAuth()
export class SeederController {
  constructor(private readonly seederCommand: SeederCommand) {}

  @Post('all')
  // @UseGuards(PermissionsGuard) // Temporarily disabled for initial seeding
  // @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Seed all data',
    description:
      'Seed the database with initial master users, tenants, roles, permissions, and users. No authentication required for initial setup.',
  })
  @ApiQuery({
    name: 'force',
    required: false,
    description: 'Force reseed (clear existing data)',
    type: Boolean,
  })
  @ApiOkResponse({
    description: 'Database seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Database seeded successfully' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Insufficient permissions' })
  @ApiBadRequestResponse({ description: 'Seeding failed' })
  async seedAll(
    @Query('force') force = false,
  ): Promise<{ message: string; timestamp: string }> {
    await this.seederCommand.seedAll(force);
    return {
      message: 'Database seeded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('master-users')
  // @UseGuards(PermissionsGuard) // Temporarily disabled for initial seeding
  // @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Seed master users',
    description:
      'Seed only master users. No authentication required for initial setup.',
  })
  @ApiQuery({
    name: 'force',
    required: false,
    description: 'Force reseed (clear existing master users)',
    type: Boolean,
  })
  @ApiOkResponse({
    description: 'Master users seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Master users seeded successfully',
        },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  async seedMasterUsers(
    @Query('force') force = false,
  ): Promise<{ message: string; timestamp: string }> {
    await this.seederCommand.seedMasterUsers(force);
    return {
      message: 'Master users seeded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('tenants')
  // @UseGuards(PermissionsGuard) // Temporarily disabled for initial seeding
  // @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Seed tenants',
    description:
      'Seed tenants and tenant-specific data (permissions, roles, users). No authentication required for initial setup.',
  })
  @ApiQuery({
    name: 'force',
    required: false,
    description: 'Force reseed (clear existing tenant data)',
    type: Boolean,
  })
  @ApiOkResponse({
    description: 'Tenants seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Tenants seeded successfully' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  async seedTenants(
    @Query('force') force = false,
  ): Promise<{ message: string; timestamp: string }> {
    await this.seederCommand.seedTenants(force);
    return {
      message: 'Tenants seeded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('master-permissions')
  // @UseGuards(PermissionsGuard) // Temporarily disabled for initial seeding
  // @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Seed master permissions',
    description:
      'Seed master permissions for system administration. No authentication required for initial setup.',
  })
  @ApiQuery({
    name: 'force',
    required: false,
    description: 'Force reseed (clear existing master permissions)',
    type: Boolean,
  })
  @ApiOkResponse({
    description: 'Master permissions seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Master permissions seeded successfully',
        },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  async seedMasterPermissions(
    @Query('force') force = false,
  ): Promise<{ message: string; timestamp: string }> {
    await this.seederCommand.seedMasterPermissions(force);
    return {
      message: 'Master permissions seeded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('master-roles')
  // @UseGuards(PermissionsGuard) // Temporarily disabled for initial seeding
  // @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Seed master roles',
    description:
      'Seed master roles for system administration. No authentication required for initial setup.',
  })
  @ApiQuery({
    name: 'force',
    required: false,
    description: 'Force reseed (clear existing master roles)',
    type: Boolean,
  })
  @ApiOkResponse({
    description: 'Master roles seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Master roles seeded successfully',
        },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  async seedMasterRoles(
    @Query('force') force = false,
  ): Promise<{ message: string; timestamp: string }> {
    await this.seederCommand.seedMasterRoles(force);
    return {
      message: 'Master roles seeded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Delete('clear')
  // @UseGuards(PermissionsGuard) // Temporarily disabled for initial seeding
  // @Permissions('manage_master_users')
  @ApiOperation({
    summary: 'Clear all seeded data',
    description:
      'Clear all seeded data from the database. This is a destructive operation! No authentication required for initial setup.',
  })
  @ApiOkResponse({
    description: 'All seeded data cleared successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'All seeded data cleared successfully',
        },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  async clearAll(): Promise<{ message: string; timestamp: string }> {
    await this.seederCommand.clearAll();
    return {
      message: 'All seeded data cleared successfully',
      timestamp: new Date().toISOString(),
    };
  }
}
