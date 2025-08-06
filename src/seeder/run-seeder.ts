#!/usr/bin/env node

import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module';
import { SeederCommand } from './seeder-command.service';
import { DatabaseCreationService } from './database-creation.service';

const logger = new Logger('SeederScript');

async function runSeeder() {
  const args = process.argv.slice(2);
  const command = args[0];
  const forceFlag = args.includes('--force');

  logger.log('🌱 Starting database seeder script...');

  try {
    const app = await NestFactory.createApplicationContext(AppModule);
    const seederCommand = app.get(SeederCommand);
    const databaseCreationService = app.get(DatabaseCreationService);

    switch (command) {
      case 'all':
        await seederCommand.seedAll(forceFlag);
        break;
      case 'master-users':
        await seederCommand.seedMasterUsers(forceFlag);
        break;
      case 'tenants':
        await seederCommand.seedTenants(forceFlag);
        break;
      case 'create-databases':
        await databaseCreationService.createAllTenantDatabases();
        break;
      case 'clear':
        await seederCommand.clearAll();
        break;
      default:
        logger.error(
          '❌ Invalid command. Available commands: all, master-users, tenants, create-databases, clear',
        );
        logger.log('Usage: npm run seed [command] [--force]');
        logger.log('Commands:');
        logger.log(
          '  all              - Seed all data (master users, tenants, permissions, roles, users)',
        );
        logger.log('  master-users     - Seed only master users');
        logger.log(
          '  tenants          - Seed only tenants and tenant-specific data',
        );
        logger.log('  create-databases - Create physical tenant databases');
        logger.log('  clear            - Clear all seeded data');
        logger.log('Options:');
        logger.log(
          '  --force          - Force reseed (clear existing data before seeding)',
        );
        process.exit(1);
    }

    await app.close();
    logger.log('✅ Seeder script completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeder script failed:', error.message);
    process.exit(1);
  }
}

runSeeder();
