import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class DatabaseCreationService {
  private readonly logger = new Logger(DatabaseCreationService.name);

  constructor(
    @InjectDataSource()
    private readonly masterDataSource: DataSource,
  ) {}

  async createTenantDatabase(databaseName: string): Promise<boolean> {
    try {
      this.logger.log(`🏗️ Creating database: ${databaseName}`);

      // Check if database exists first
      const checkQuery = `SELECT 1 FROM pg_database WHERE datname = $1`;
      const existingDb = await this.masterDataSource.query(checkQuery, [
        databaseName,
      ]);

      if (existingDb.length > 0) {
        this.logger.log(`Database ${databaseName} already exists`);
        return true;
      }

      // Create the database (can't use parameters for database name)
      const createQuery = `CREATE DATABASE "${databaseName}"`;
      await this.masterDataSource.query(createQuery);

      this.logger.log(`✅ Created database: ${databaseName}`);
      return true;
    } catch (error) {
      this.logger.error(
        `❌ Failed to create database ${databaseName}:`,
        error.message,
      );
      return false;
    }
  }

  async createAllTenantDatabases(): Promise<void> {
    try {
      this.logger.log('🏗️ Creating all tenant databases...');

      // Get all tenants from master database
      const tenants = await this.masterDataSource.query(
        'SELECT id, database_name FROM tenants WHERE is_active = true',
      );

      const results = await Promise.allSettled(
        tenants.map((tenant) =>
          this.createTenantDatabase(tenant.database_name),
        ),
      );

      const successful = results.filter(
        (result) => result.status === 'fulfilled' && result.value,
      ).length;
      const failed = results.length - successful;

      this.logger.log(
        `✅ Database creation completed: ${successful} successful, ${failed} failed`,
      );
    } catch (error) {
      this.logger.error('❌ Failed to create tenant databases:', error.message);
      throw error;
    }
  }

  async dropTenantDatabase(databaseName: string): Promise<boolean> {
    try {
      this.logger.log(`🗑️ Dropping database: ${databaseName}`);

      // Terminate connections to the database first
      await this.masterDataSource.query(
        `
        SELECT pg_terminate_backend(pid)
        FROM pg_stat_activity
        WHERE datname = $1 AND pid <> pg_backend_pid()
      `,
        [databaseName],
      );

      // Drop the database
      const dropQuery = `DROP DATABASE IF EXISTS "${databaseName}"`;
      await this.masterDataSource.query(dropQuery);

      this.logger.log(`✅ Dropped database: ${databaseName}`);
      return true;
    } catch (error) {
      this.logger.error(
        `❌ Failed to drop database ${databaseName}:`,
        error.message,
      );
      return false;
    }
  }

  async dropAllTenantDatabases(): Promise<void> {
    try {
      this.logger.log('🗑️ Dropping all tenant databases...');

      // Get all tenants from master database
      const tenants = await this.masterDataSource.query(
        'SELECT id, database_name FROM tenants',
      );

      const results = await Promise.allSettled(
        tenants.map((tenant) => this.dropTenantDatabase(tenant.database_name)),
      );

      const successful = results.filter(
        (result) => result.status === 'fulfilled' && result.value,
      ).length;
      const failed = results.length - successful;

      this.logger.log(
        `✅ Database cleanup completed: ${successful} successful, ${failed} failed`,
      );
    } catch (error) {
      this.logger.error('❌ Failed to drop tenant databases:', error.message);
      throw error;
    }
  }
}
