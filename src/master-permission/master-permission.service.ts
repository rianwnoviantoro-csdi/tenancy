import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MasterPermission } from '../entities/master-permission.entity';
import {
  CreateMasterPermissionDto,
  UpdateMasterPermissionDto,
} from './dto/master-permission.dto';

@Injectable()
export class MasterPermissionService {
  constructor(
    @InjectRepository(MasterPermission)
    private readonly masterPermissionRepository: Repository<MasterPermission>,
  ) {}

  async findAll(): Promise<MasterPermission[]> {
    return this.masterPermissionRepository.find({
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  async findOne(id: string): Promise<MasterPermission> {
    const permission = await this.masterPermissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(`Master permission with ID ${id} not found`);
    }

    return permission;
  }

  async findByName(name: string): Promise<MasterPermission> {
    const permission = await this.masterPermissionRepository.findOne({
      where: { name },
    });

    if (!permission) {
      throw new NotFoundException(
        `Master permission with name ${name} not found`,
      );
    }

    return permission;
  }

  async create(
    createPermissionDto: CreateMasterPermissionDto,
  ): Promise<MasterPermission> {
    // Check if permission name already exists
    const existingPermission = await this.masterPermissionRepository.findOne({
      where: { name: createPermissionDto.name },
    });

    if (existingPermission) {
      throw new ConflictException(
        `Master permission with name ${createPermissionDto.name} already exists`,
      );
    }

    const permission =
      this.masterPermissionRepository.create(createPermissionDto);
    return this.masterPermissionRepository.save(permission);
  }

  async update(
    id: string,
    updatePermissionDto: UpdateMasterPermissionDto,
  ): Promise<MasterPermission> {
    const permission = await this.findOne(id);

    // Check if new name conflicts with existing permission
    if (
      updatePermissionDto.name &&
      updatePermissionDto.name !== permission.name
    ) {
      const existingPermission = await this.masterPermissionRepository.findOne({
        where: { name: updatePermissionDto.name },
      });

      if (existingPermission) {
        throw new ConflictException(
          `Master permission with name ${updatePermissionDto.name} already exists`,
        );
      }
    }

    await this.masterPermissionRepository.update(id, updatePermissionDto);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const permission = await this.findOne(id);

    if (permission.is_system) {
      throw new ConflictException('Cannot delete system permission');
    }

    await this.masterPermissionRepository.delete(id);
  }
}
