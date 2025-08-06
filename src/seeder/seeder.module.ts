import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthUser } from '../entities/master-user.entity';
import { Tenant } from '../entities/tenant.entity';
import { MasterRole } from '../entities/master-role.entity';
import { MasterPermission } from '../entities/master-permission.entity';
import { DatabaseSeederService } from './database-seeder.service';
import { DatabaseCreationService } from './database-creation.service';
import { SeederCommand } from './seeder-command.service';
import { SeederController } from './seeder.controller';
import { DatabaseConnectionManager } from '../database/database-connection-manager.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuthUser, Tenant, MasterRole, MasterPermission]),
  ],
  providers: [
    DatabaseSeederService,
    DatabaseCreationService,
    SeederCommand,
    DatabaseConnectionManager,
  ],
  controllers: [SeederController],
  exports: [DatabaseSeederService, DatabaseCreationService, SeederCommand],
})
export class SeederModule {}
