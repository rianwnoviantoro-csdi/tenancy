import { Injectable, Logger } from '@nestjs/common';
import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { User as AuthUser } from '../entities/auth-user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { Tenant } from '../entities/tenant.entity';
import { IDatabaseConnectionManager } from '../interfaces/database-connection-manager.interface';

@Injectable()
export class DatabaseConnectionManager implements IDatabaseConnectionManager {
  private readonly logger = new Logger(DatabaseConnectionManager.name);
  private connections: Map<string, DataSource> = new Map();

  constructor(
    private configService: ConfigService,
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
  ) {}

  async getConnection(tenantId: string): Promise<DataSource> {
    // Check if connection already exists
    if (this.connections.has(tenantId)) {
      const connection = this.connections.get(tenantId);
      if (connection && connection.isInitialized) {
        return connection;
      }
    }

    // Create new connection for tenant
    const connection = await this.createTenantConnection(tenantId);
    this.connections.set(tenantId, connection);
    return connection;
  }

  private async createTenantConnection(tenantId: string): Promise<DataSource> {
    // Fetch tenant record to get the actual database name
    const tenant = await this.tenantRepository.findOne({
      where: { id: tenantId },
    });
    if (!tenant) {
      throw new Error(`Tenant with ID ${tenantId} not found`);
    }

    const databaseConfig: DataSourceOptions = {
      type: 'postgres',
      host: this.configService.get('DB_HOST'),
      port: this.configService.get('DB_PORT'),
      username: this.configService.get('DB_USERNAME'),
      password: this.configService.get('DB_PASSWORD'),
      database: tenant.database_name, // Use the actual database_name from the tenant record
      entities: [User, Product, AuthUser, Role, Permission], // Tenant-specific entities
      synchronize: this.configService.get('NODE_ENV') === 'development',
      logging: this.configService.get('NODE_ENV') === 'development',
    };

    const dataSource = new DataSource(databaseConfig);

    try {
      await dataSource.initialize();
      this.logger.log(
        `Database connection established for tenant: ${tenantId}`,
      );
      return dataSource;
    } catch (error) {
      this.logger.error(
        `Failed to connect to tenant database: ${tenantId}`,
        error,
      );
      throw error;
    }
  }

  async closeTenantConnection(tenantId: string): Promise<void> {
    const connection = this.connections.get(tenantId);
    if (connection && connection.isInitialized) {
      await connection.destroy();
      this.connections.delete(tenantId);
      this.logger.log(`Database connection closed for tenant: ${tenantId}`);
    }
  }

  async closeAllConnections(): Promise<void> {
    const promises = Array.from(this.connections.keys()).map((tenantId) =>
      this.closeTenantConnection(tenantId),
    );
    await Promise.all(promises);
    this.logger.log('All tenant database connections closed');
  }
}
