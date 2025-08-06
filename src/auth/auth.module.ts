import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Tenant } from '../entities/tenant.entity';
import { AuthController } from './auth.controller';
import { RoleController } from '../role/role.controller';
import { PermissionController } from '../permission/permission.controller';
import { UserManagementController } from '../user-management/user-management.controller';
import { AuthService } from './auth.service';
import { RoleService } from './role.service';
import { PermissionService } from './permission.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { RolesGuard } from './guards/roles.guard';
import { DatabaseConnectionManager } from '../database/database-connection-manager.service';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from '../constants/injection-tokens';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tenant]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_SECRET') || 'fallback-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [
    AuthController,
    RoleController,
    PermissionController,
    UserManagementController,
  ],
  providers: [
    AuthService,
    RoleService,
    PermissionService,
    JwtStrategy,
    JwtAuthGuard,
    PermissionsGuard,
    RolesGuard,
    {
      provide: DATABASE_CONNECTION_MANAGER_TOKEN,
      useClass: DatabaseConnectionManager,
    },
  ],
  exports: [
    AuthService,
    RoleService,
    PermissionService,
    JwtAuthGuard,
    PermissionsGuard,
    RolesGuard,
    PassportModule,
    JwtModule,
  ],
})
export class AuthModule {}
