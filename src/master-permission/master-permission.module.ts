import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MasterPermission } from '../entities/master-permission.entity';
import { MasterPermissionController } from './master-permission.controller';
import { MasterPermissionService } from './master-permission.service';

@Module({
  imports: [TypeOrmModule.forFeature([MasterPermission])],
  controllers: [MasterPermissionController],
  providers: [MasterPermissionService],
  exports: [MasterPermissionService],
})
export class MasterPermissionModule {}
