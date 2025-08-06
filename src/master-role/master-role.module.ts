import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MasterRole } from '../entities/master-role.entity';
import { MasterPermission } from '../entities/master-permission.entity';
import { MasterRoleController } from './master-role.controller';
import { MasterRoleService } from './master-role.service';

@Module({
  imports: [TypeOrmModule.forFeature([MasterRole, MasterPermission])],
  controllers: [MasterRoleController],
  providers: [MasterRoleService],
  exports: [MasterRoleService],
})
export class MasterRoleModule {}
