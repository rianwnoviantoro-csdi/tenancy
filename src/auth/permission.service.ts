import { Injectable, NotFoundException, Inject, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Permission } from '../entities/permission.entity';
import { BaseTenantService } from '../common/base-tenant.service';
import { TenantRequest } from '../interceptors/tenant.interceptor';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  PermissionResponseDto,
} from './dto/permission.dto';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from '../constants/injection-tokens';
import { IDatabaseConnectionManager } from '../interfaces/database-connection-manager.interface';

@Injectable({ scope: Scope.REQUEST })
export class PermissionService extends BaseTenantService<Permission> {
  protected entityClass = Permission;

  constructor(
    @Inject(REQUEST) request: TenantRequest,
    @Inject(DATABASE_CONNECTION_MANAGER_TOKEN)
    databaseConnectionManager: IDatabaseConnectionManager,
  ) {
    super(request, databaseConnectionManager);
  }

  async create(
    createPermissionDto: CreatePermissionDto,
  ): Promise<PermissionResponseDto> {
    await this.ensureRepository();

    const permission = this.repository.create(createPermissionDto);
    const savedPermissions = await this.repository.save(permission);
    const savedPermission = Array.isArray(savedPermissions)
      ? savedPermissions[0]
      : savedPermissions;

    return this.mapToPermissionResponse(savedPermission);
  }

  async findAll(): Promise<PermissionResponseDto[]> {
    await this.ensureRepository();

    const permissions = await this.repository.find();
    return permissions.map((permission) =>
      this.mapToPermissionResponse(permission),
    );
  }

  async findOne(id: string): Promise<PermissionResponseDto> {
    await this.ensureRepository();

    const permission = await this.repository.findOne({ where: { id } });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return this.mapToPermissionResponse(permission);
  }

  async update(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<PermissionResponseDto> {
    await this.ensureRepository();

    const permission = await this.repository.findOne({ where: { id } });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    Object.assign(permission, updatePermissionDto);
    const savedPermission = await this.repository.save(permission);

    return this.mapToPermissionResponse(savedPermission);
  }

  async remove(id: string): Promise<void> {
    await this.ensureRepository();

    const permission = await this.repository.findOne({ where: { id } });
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    await this.repository.remove(permission);
  }

  private mapToPermissionResponse(
    permission: Permission,
  ): PermissionResponseDto {
    return {
      id: permission.id,
      name: permission.name,
      description: permission.description,
      resource: permission.resource,
      action: permission.action,
      created_at: permission.created_at,
      updated_at: permission.updated_at,
    };
  }
}
