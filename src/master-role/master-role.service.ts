import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MasterRole } from '../entities/master-role.entity';
import { MasterPermission } from '../entities/master-permission.entity';
import {
  CreateMasterRoleDto,
  UpdateMasterRoleDto,
  AssignMasterPermissionsDto,
} from './dto/master-role.dto';

@Injectable()
export class MasterRoleService {
  constructor(
    @InjectRepository(MasterRole)
    private readonly masterRoleRepository: Repository<MasterRole>,
    @InjectRepository(MasterPermission)
    private readonly masterPermissionRepository: Repository<MasterPermission>,
  ) {}

  async findAll(): Promise<MasterRole[]> {
    return this.masterRoleRepository.find({
      relations: ['permissions'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string): Promise<MasterRole> {
    const role = await this.masterRoleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Master role with ID ${id} not found`);
    }

    return role;
  }

  async findByName(name: string): Promise<MasterRole> {
    const role = await this.masterRoleRepository.findOne({
      where: { name },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Master role with name ${name} not found`);
    }

    return role;
  }

  async create(createRoleDto: CreateMasterRoleDto): Promise<MasterRole> {
    // Check if role name already exists
    const existingRole = await this.masterRoleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new ConflictException(
        `Master role with name ${createRoleDto.name} already exists`,
      );
    }

    // Create role
    const role = this.masterRoleRepository.create({
      name: createRoleDto.name,
      display_name: createRoleDto.display_name,
      description: createRoleDto.description,
    });

    const savedRole = await this.masterRoleRepository.save(role);

    // Assign permissions if provided
    if (
      createRoleDto.permission_ids &&
      createRoleDto.permission_ids.length > 0
    ) {
      await this.assignPermissions(savedRole.id, {
        permission_ids: createRoleDto.permission_ids,
      });
    }

    return this.findOne(savedRole.id);
  }

  async update(
    id: string,
    updateRoleDto: UpdateMasterRoleDto,
  ): Promise<MasterRole> {
    const role = await this.findOne(id);

    // Check if new name conflicts with existing role
    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existingRole = await this.masterRoleRepository.findOne({
        where: { name: updateRoleDto.name },
      });

      if (existingRole) {
        throw new ConflictException(
          `Master role with name ${updateRoleDto.name} already exists`,
        );
      }
    }

    // Update role
    await this.masterRoleRepository.update(id, updateRoleDto);

    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const role = await this.findOne(id);

    if (role.is_system) {
      throw new ConflictException('Cannot delete system role');
    }

    await this.masterRoleRepository.delete(id);
  }

  async assignPermissions(
    id: string,
    assignPermissionsDto: AssignMasterPermissionsDto,
  ): Promise<MasterRole> {
    const role = await this.findOne(id);

    // Validate all permissions exist
    const permissions = await this.masterPermissionRepository.findByIds(
      assignPermissionsDto.permission_ids,
    );

    if (permissions.length !== assignPermissionsDto.permission_ids.length) {
      const foundIds = permissions.map((p) => p.id);
      const missingIds = assignPermissionsDto.permission_ids.filter(
        (id) => !foundIds.includes(id),
      );
      throw new NotFoundException(
        `Master permissions not found: ${missingIds.join(', ')}`,
      );
    }

    // Assign permissions
    role.permissions = permissions;
    await this.masterRoleRepository.save(role);

    return this.findOne(id);
  }

  async removePermissions(
    id: string,
    assignPermissionsDto: AssignMasterPermissionsDto,
  ): Promise<MasterRole> {
    const role = await this.findOne(id);

    // Remove specified permissions
    role.permissions = role.permissions.filter(
      (permission) =>
        !assignPermissionsDto.permission_ids.includes(permission.id),
    );

    await this.masterRoleRepository.save(role);

    return this.findOne(id);
  }
}
