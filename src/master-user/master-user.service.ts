import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AuthUser } from '../entities/master-user.entity';
import {
  CreateMasterUserDto,
  UpdateMasterUserDto,
  MasterUserResponseDto,
  MasterUserListResponseDto,
  ChangeMasterUserPasswordDto,
} from './master-user.controller';

@Injectable()
export class MasterUserService {
  constructor(
    @InjectRepository(AuthUser)
    private authUserRepository: Repository<AuthUser>,
  ) {}

  async create(
    createUserDto: CreateMasterUserDto,
  ): Promise<MasterUserResponseDto> {
    // Check if user with email already exists
    const existingUser = await this.authUserRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Create new user
    const user = this.authUserRepository.create({
      name: createUserDto.name,
      email: createUserDto.email,
      password: hashedPassword,
      role: createUserDto.role || 'support',
      is_active:
        createUserDto.is_active !== undefined ? createUserDto.is_active : true,
      email_verified: false,
    });

    const savedUser = await this.authUserRepository.save(user);
    return this.mapToResponseDto(savedUser);
  }

  async findAll(
    page = 1,
    limit = 10,
    search?: string,
    role?: string,
    is_active?: boolean,
  ): Promise<MasterUserListResponseDto> {
    const skip = (page - 1) * limit;

    const whereConditions: any = {};

    if (search) {
      whereConditions.name = Like(`%${search}%`);
      // Note: For email search, you might want to use OR condition
      // This simplified version only searches by name
    }

    if (role) {
      whereConditions.role = role;
    }

    if (is_active !== undefined) {
      whereConditions.is_active = is_active;
    }

    const findOptions: FindManyOptions<AuthUser> = {
      where: whereConditions,
      take: limit,
      skip,
      order: { created_at: 'DESC' },
    };

    const [users, total] =
      await this.authUserRepository.findAndCount(findOptions);

    return {
      users: users.map((user) => this.mapToResponseDto(user)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<MasterUserResponseDto> {
    const user = await this.authUserRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Master user not found');
    }

    return this.mapToResponseDto(user);
  }

  async update(
    id: string,
    updateUserDto: UpdateMasterUserDto,
  ): Promise<MasterUserResponseDto> {
    const user = await this.authUserRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Master user not found');
    }

    // Check if email is being updated and if it already exists
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.authUserRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    // Update user fields
    Object.assign(user, updateUserDto);
    user.updated_at = new Date();

    const updatedUser = await this.authUserRepository.save(user);
    return this.mapToResponseDto(updatedUser);
  }

  async remove(id: string): Promise<void> {
    const user = await this.authUserRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Master user not found');
    }

    // Don't allow deletion of the last admin user
    if (user.role === 'admin') {
      const adminCount = await this.authUserRepository.count({
        where: { role: 'admin', is_active: true },
      });

      if (adminCount <= 1) {
        throw new BadRequestException(
          'Cannot delete the last active admin user',
        );
      }
    }

    await this.authUserRepository.remove(user);
  }

  async changePassword(
    id: string,
    changePasswordDto: ChangeMasterUserPasswordDto,
  ): Promise<void> {
    const user = await this.authUserRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Master user not found');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(
      changePasswordDto.new_password,
      10,
    );

    user.password = hashedPassword;
    user.updated_at = new Date();

    await this.authUserRepository.save(user);
  }

  async activate(id: string): Promise<MasterUserResponseDto> {
    const user = await this.authUserRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Master user not found');
    }

    user.is_active = true;
    user.updated_at = new Date();

    const updatedUser = await this.authUserRepository.save(user);
    return this.mapToResponseDto(updatedUser);
  }

  async deactivate(id: string): Promise<MasterUserResponseDto> {
    const user = await this.authUserRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Master user not found');
    }

    // Don't allow deactivating the last admin user
    if (user.role === 'admin') {
      const activeAdminCount = await this.authUserRepository.count({
        where: { role: 'admin', is_active: true },
      });

      if (activeAdminCount <= 1) {
        throw new BadRequestException(
          'Cannot deactivate the last active admin user',
        );
      }
    }

    user.is_active = false;
    user.updated_at = new Date();

    const updatedUser = await this.authUserRepository.save(user);
    return this.mapToResponseDto(updatedUser);
  }

  private mapToResponseDto(user: AuthUser): MasterUserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
      email_verified: user.email_verified,
      last_login: user.last_login,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }
}
