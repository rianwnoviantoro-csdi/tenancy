import { Injectable, Logger } from '@nestjs/common';
import { DatabaseSeederService } from './database-seeder.service';

@Injectable()
export class SeederCommand {
  private readonly logger = new Logger(SeederCommand.name);

  constructor(private readonly seederService: DatabaseSeederService) {}

  async seedAll(force = false): Promise<void> {
    this.logger.log('🌱 Starting database seeding...');

    try {
      if (force) {
        await this.seederService.clearAll();
      }
      await this.seederService.seedAll();
      this.logger.log('✅ Seeding completed successfully!');
    } catch (error) {
      this.logger.error('❌ Seeding failed:', error.message);
      throw error;
    }
  }

  async seedMasterUsers(force = false): Promise<void> {
    this.logger.log('👑 Seeding master users...');

    try {
      if (force) {
        await this.seederService.clearMasterUsers();
      }
      await this.seederService.seedMasterUsers();
      this.logger.log('✅ Master users seeded successfully!');
    } catch (error) {
      this.logger.error('❌ Master users seeding failed:', error.message);
      throw error;
    }
  }

  async seedTenants(force = false): Promise<void> {
    this.logger.log('🏢 Seeding tenants...');

    try {
      if (force) {
        await this.seederService.clearTenants();
      }
      await this.seederService.seedTenants();
      this.logger.log('✅ Tenants seeded successfully!');
    } catch (error) {
      this.logger.error('❌ Tenants seeding failed:', error.message);
      throw error;
    }
  }

  async seedMasterPermissions(force = false): Promise<void> {
    this.logger.log('🔐 Seeding master permissions...');

    try {
      if (force) {
        await this.seederService.clearMasterPermissions();
      }
      await this.seederService.seedMasterPermissions();
      this.logger.log('✅ Master permissions seeded successfully!');
    } catch (error) {
      this.logger.error('❌ Master permissions seeding failed:', error.message);
      throw error;
    }
  }

  async seedMasterRoles(force = false): Promise<void> {
    this.logger.log('👑 Seeding master roles...');

    try {
      if (force) {
        await this.seederService.clearMasterRoles();
      }
      await this.seederService.seedMasterRoles();
      this.logger.log('✅ Master roles seeded successfully!');
    } catch (error) {
      this.logger.error('❌ Master roles seeding failed:', error.message);
      throw error;
    }
  }

  async clearAll(): Promise<void> {
    this.logger.warn('🗑️  Clearing all seeded data...');

    try {
      await this.seederService.clearAll();
      this.logger.log('✅ All data cleared successfully!');
    } catch (error) {
      this.logger.error('❌ Clearing data failed:', error.message);
      throw error;
    }
  }
}
