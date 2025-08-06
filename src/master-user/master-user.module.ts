import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthUser } from '../entities/master-user.entity';
import { MasterUserController } from './master-user.controller';
import { MasterUserService } from './master-user.service';

@Module({
  imports: [TypeOrmModule.forFeature([AuthUser])],
  controllers: [MasterUserController],
  providers: [MasterUserService],
  exports: [MasterUserService],
})
export class MasterUserModule {}
