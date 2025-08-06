import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import databaseConfig from './config/database.config';
import { Tenant } from './entities/tenant.entity';
import { AuthUser } from './entities/master-user.entity';
import { MasterRole } from './entities/master-role.entity';
import { MasterPermission } from './entities/master-permission.entity';
import { TenantController } from './tenant/tenant.controller';
import { TenantService } from './tenant/tenant.service';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { ProductController } from './product/product.controller';
import { ProductService } from './product/product.service';
import { DatabaseConnectionManager } from './database/database-connection-manager.service';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from './constants/injection-tokens';
import { AuthModule } from './auth/auth.module';
import { MasterUserModule } from './master-user/master-user.module';
import { MasterRoleModule } from './master-role/master-role.module';
import { MasterPermissionModule } from './master-permission/master-permission.module';
import { SeederModule } from './seeder/seeder.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        ...configService.get('database'),
        entities: [Tenant, AuthUser, MasterRole, MasterPermission], // Master database entities
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Tenant, AuthUser, MasterRole, MasterPermission]), // For tenant and master user management
    AuthModule,
    MasterUserModule,
    MasterRoleModule,
    MasterPermissionModule,
    SeederModule,
  ],
  controllers: [
    AppController,
    TenantController,
    UserController,
    ProductController,
  ],
  providers: [
    AppService,
    TenantService,
    UserService,
    ProductService,
    {
      provide: DATABASE_CONNECTION_MANAGER_TOKEN,
      useClass: DatabaseConnectionManager,
    },
  ],
})
export class AppModule {}
