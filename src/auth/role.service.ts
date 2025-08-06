import { Injectable, NotFoundException, Inject, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { BaseTenantService } from '../common/base-tenant.service';
import { TenantRequest } from '../interceptors/tenant.interceptor';
import { CreateRoleDto, UpdateRoleDto, RoleResponseDto } from './dto/role.dto';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from '../constants/injection-tokens';
import { IDatabaseConnectionManager } from '../interfaces/database-connection-manager.interface';

@Injectable({ scope: Scope.REQUEST })
export class RoleService extends BaseTenantService<Role> {
  protected entityClass = Role;
  private permissionRepository: Repository<Permission>;

  constructor(
    @Inject(REQUEST) request: TenantRequest,
    @Inject(DATABASE_CONNECTION_MANAGER_TOKEN)
    databaseConnectionManager: IDatabaseConnectionManager,
  ) {
    super(request, databaseConnectionManager);
    this.initializePermissionRepository();
  }

  private async initializePermissionRepository(): Promise<void> {
    if (!this.request.tenantId) {
      throw new Error('Tenant ID not found in request');
    }

    const connection = await this.databaseConnectionManager.getConnection(
      this.request.tenantId,
    );
    this.permissionRepository = connection.getRepository(Permission);
  }

  async create(createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    await this.ensureRepository();
    await this.initializePermissionRepository();

    const { name, description, permissionIds } = createRoleDto;

    // Find permissions if provided
    let permissions: Permission[] = [];
    if (permissionIds && permissionIds.length > 0) {
      permissions = await this.permissionRepository.findByIds(permissionIds);
      if (permissions.length !== permissionIds.length) {
        throw new NotFoundException('One or more permissions not found');
      }
    }

    const role = this.repository.create({
      name,
      description,
      permissions,
    });

    const savedRole = await this.repository.save(role);

    return this.mapToRoleResponse(savedRole);
  }

  async findAll(): Promise<RoleResponseDto[]> {
    await this.ensureRepository();

    const roles = await this.repository.find({
      relations: ['permissions'],
    });

    return roles.map((role) => this.mapToRoleResponse(role));
  }

  async findOne(id: string): Promise<RoleResponseDto> {
    await this.ensureRepository();

    const role = await this.repository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return this.mapToRoleResponse(role);
  }

  async update(
    id: string,
    updateRoleDto: UpdateRoleDto,
  ): Promise<RoleResponseDto> {
    await this.ensureRepository();
    await this.initializePermissionRepository();

    const role = await this.repository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Update basic fields
    if (updateRoleDto.name !== undefined) {
      role.name = updateRoleDto.name;
    }
    if (updateRoleDto.description !== undefined) {
      role.description = updateRoleDto.description;
    }

    // Update permissions if provided
    if (updateRoleDto.permissionIds !== undefined) {
      if (updateRoleDto.permissionIds.length > 0) {
        const permissions = await this.permissionRepository.findByIds(
          updateRoleDto.permissionIds,
        );
        if (permissions.length !== updateRoleDto.permissionIds.length) {
          throw new NotFoundException('One or more permissions not found');
        }
        role.permissions = permissions;
      } else {
        role.permissions = [];
      }
    }

    const savedRole = await this.repository.save(role);
    return this.mapToRoleResponse(savedRole);
  }

  async remove(id: string): Promise<void> {
    await this.ensureRepository();

    const role = await this.repository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    await this.repository.remove(role);
  }

  async assignPermission(
    roleId: string,
    permissionId: string,
  ): Promise<RoleResponseDto> {
    await this.ensureRepository();
    await this.initializePermissionRepository();

    const role = await this.repository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    // Check if permission is already assigned
    const hasPermission =
      role.permissions?.some((p) => p.id === permissionId) || false;
    if (!hasPermission) {
      if (!role.permissions) {
        role.permissions = [];
      }
      role.permissions.push(permission);
      await this.repository.save(role);
    }

    const updatedRole = await this.repository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });

    return this.mapToRoleResponse(updatedRole!);
  }

  async removePermission(
    roleId: string,
    permissionId: string,
  ): Promise<RoleResponseDto> {
    await this.ensureRepository();

    const role = await this.repository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.permissions) {
      role.permissions = role.permissions.filter((p) => p.id !== permissionId);
      await this.repository.save(role);
    }

    const updatedRole = await this.repository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });

    return this.mapToRoleResponse(updatedRole!);
  }

  private mapToRoleResponse(role: Role): RoleResponseDto {
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions:
        role.permissions?.map((permission) => ({
          id: permission.id,
          name: permission.name,
          description: permission.description,
          resource: permission.resource,
          action: permission.action,
        })) || [],
      created_at: role.created_at,
      updated_at: role.updated_at,
    };
  }
}
