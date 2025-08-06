import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  Inject,
  Scope,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { REQUEST } from '@nestjs/core';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from '../entities/auth-user.entity';
import { Role } from '../entities/role.entity';
import { BaseTenantService } from '../common/base-tenant.service';
import { TenantRequest } from '../interceptors/tenant.interceptor';
import { LoginDto, RegisterDto, ChangePasswordDto } from './dto/auth.dto';
import { AuthResponseDto, UserProfileDto } from './dto/auth-response.dto';
import { JwtPayload } from './strategies/jwt.strategy';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from '../constants/injection-tokens';
import { IDatabaseConnectionManager } from '../interfaces/database-connection-manager.interface';

@Injectable({ scope: Scope.REQUEST })
export class AuthService extends BaseTenantService<User> {
  protected entityClass = User;
  private roleRepository: Repository<Role>;

  constructor(
    @Inject(REQUEST) request: TenantRequest,
    @Inject(DATABASE_CONNECTION_MANAGER_TOKEN)
    databaseConnectionManager: IDatabaseConnectionManager,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    super(request, databaseConnectionManager);
    this.initializeRoleRepository();
  }

  private async initializeRoleRepository(): Promise<void> {
    if (!this.request.tenantId) {
      throw new Error('Tenant ID not found in request');
    }

    const connection = await this.databaseConnectionManager.getConnection(
      this.request.tenantId,
    );
    this.roleRepository = connection.getRepository(Role);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    await this.ensureRepository();

    const { email, password } = loginDto;

    // Find user with roles and permissions
    const user = await this.repository.findOne({
      where: { email, is_active: true },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    user.last_login = new Date();
    await this.repository.save(user);

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tenantId: this.request.tenantId!,
    };

    const access_token = this.jwtService.sign(payload);

    // Get token expiration from config
    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN') || '7d';
    const expires_in = this.parseExpirationTime(expiresIn);

    return {
      access_token,
      token_type: 'Bearer',
      expires_in,
      user: this.mapToUserProfile(user),
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    await this.ensureRepository();
    await this.initializeRoleRepository();

    const { email, password, name, roleIds } = registerDto;

    // Check if user already exists
    const existingUser = await this.repository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Get roles if provided
    let roles: Role[] = [];
    if (roleIds && roleIds.length > 0) {
      roles = await this.roleRepository.findByIds(roleIds);
      if (roles.length !== roleIds.length) {
        throw new NotFoundException('One or more roles not found');
      }
    }

    // Create user
    const user = this.repository.create({
      name,
      email,
      password: hashedPassword,
      roles,
    });

    const savedUser = await this.repository.save(user);

    // Load user with relations
    const userWithRoles = await this.repository.findOne({
      where: { id: savedUser.id },
      relations: ['roles', 'roles.permissions'],
    });

    // Generate JWT token
    const payload: JwtPayload = {
      sub: savedUser.id,
      email: savedUser.email,
      tenantId: this.request.tenantId!,
    };

    const access_token = this.jwtService.sign(payload);
    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN') || '7d';
    const expires_in = this.parseExpirationTime(expiresIn);

    return {
      access_token,
      token_type: 'Bearer',
      expires_in,
      user: this.mapToUserProfile(userWithRoles!),
    };
  }

  async validateUserById(
    userId: string,
    tenantId: string,
  ): Promise<User | null> {
    // This method is called by JWT strategy, need to ensure correct tenant context
    const connection =
      await this.databaseConnectionManager.getConnection(tenantId);
    const userRepository = connection.getRepository(User);

    const user = await userRepository.findOne({
      where: { id: userId, is_active: true },
      relations: ['roles', 'roles.permissions'],
    });

    return user;
  }

  async getProfile(user: User): Promise<UserProfileDto> {
    return this.mapToUserProfile(user);
  }

  async changePassword(
    user: User,
    changePasswordDto: ChangePasswordDto,
  ): Promise<void> {
    await this.ensureRepository();

    const { currentPassword, newPassword } = changePasswordDto;

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await this.repository.update(user.id, { password: hashedNewPassword });
  }

  private mapToUserProfile(user: User): UserProfileDto {
    const roles = user.roles?.map((role) => role.name) || [];
    const permissions =
      user.roles?.flatMap(
        (role) => role.permissions?.map((permission) => permission.name) || [],
      ) || [];

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      is_active: user.is_active,
      email_verified: user.email_verified,
      roles,
      permissions: [...new Set(permissions)], // Remove duplicates
      last_login: user.last_login,
    };
  }

  private parseExpirationTime(expiration: string): number {
    const timeUnit = expiration.slice(-1);
    const timeValue = parseInt(expiration.slice(0, -1), 10);

    switch (timeUnit) {
      case 's':
        return timeValue;
      case 'm':
        return timeValue * 60;
      case 'h':
        return timeValue * 60 * 60;
      case 'd':
        return timeValue * 24 * 60 * 60;
      default:
        return 604800; // 7 days default
    }
  }

  // User Role Management
  async assignRoleToUser(
    userId: string,
    roleId: string,
    tenantId: string,
  ): Promise<User> {
    const connection =
      await this.databaseConnectionManager.getConnection(tenantId);
    const userRepository = connection.getRepository(User);
    const roleRepository = connection.getRepository(Role);

    const user = await userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    const role = await roleRepository.findOne({ where: { id: roleId } });

    if (!user || !role) {
      throw new NotFoundException('User or Role not found');
    }

    if (!user.roles) {
      user.roles = [];
    }

    // Check if role is already assigned
    const hasRole = user.roles.some((userRole) => userRole.id === roleId);
    if (!hasRole) {
      user.roles.push(role);
      await userRepository.save(user);
    }

    const updatedUser = await userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions'],
    });

    if (!updatedUser) {
      throw new NotFoundException('User not found after update');
    }

    return updatedUser;
  }

  async removeRoleFromUser(
    userId: string,
    roleId: string,
    tenantId: string,
  ): Promise<User> {
    const connection =
      await this.databaseConnectionManager.getConnection(tenantId);
    const userRepository = connection.getRepository(User);

    const user = await userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.roles) {
      user.roles = user.roles.filter((role) => role.id !== roleId);
      await userRepository.save(user);
    }

    const updatedUser = await userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions'],
    });

    if (!updatedUser) {
      throw new NotFoundException('User not found after update');
    }

    return updatedUser;
  }
}
