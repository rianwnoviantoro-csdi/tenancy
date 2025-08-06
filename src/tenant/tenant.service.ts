import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Tenant } from '../entities/tenant.entity';
import { IDatabaseConnectionManager } from '../interfaces/database-connection-manager.interface';
import { ITenantService } from '../interfaces/tenant-service.interface';
import { CreateTenantDto, UpdateTenantDto } from './dto/tenant.dto';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from '../constants/injection-tokens';

@Injectable()
export class TenantService implements ITenantService {
  constructor(
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    @Inject(DATABASE_CONNECTION_MANAGER_TOKEN)
    private databaseConnectionManager: IDatabaseConnectionManager,
    private dataSource: DataSource,
  ) {}

  async createTenant(createTenantDto: CreateTenantDto): Promise<Tenant> {
    const { name, subdomain, description } = createTenantDto;

    // Generate unique database name
    const database_name = `tenant-${subdomain}_${Date.now()}`;

    // Create tenant record in master database
    const tenant = this.tenantRepository.create({
      name,
      subdomain,
      database_name,
      description,
    });

    const savedTenant = await this.tenantRepository.save(tenant);

    // Create tenant database
    await this.createTenantDatabase(database_name);

    // Initialize tenant connection and run migrations
    await this.databaseConnectionManager.getConnection(savedTenant.id);

    return savedTenant;
  }

  async findAllTenants(): Promise<Tenant[]> {
    return this.tenantRepository.find();
  }

  async findTenantById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID ${id} not found`);
    }
    return tenant;
  }

  async findTenantBySubdomain(subdomain: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { subdomain },
    });
    if (!tenant) {
      throw new NotFoundException(
        `Tenant with subdomain ${subdomain} not found`,
      );
    }
    return tenant;
  }

  async updateTenant(id: string, updateData: UpdateTenantDto): Promise<Tenant> {
    const tenant = await this.findTenantById(id);
    Object.assign(tenant, updateData);
    return this.tenantRepository.save(tenant);
  }

  async deleteTenant(id: string): Promise<void> {
    const tenant = await this.findTenantById(id);

    // Close tenant connection
    await this.databaseConnectionManager.closeTenantConnection(id);

    // Drop tenant database
    await this.dropTenantDatabase(tenant.database_name);

    // Remove tenant record
    await this.tenantRepository.remove(tenant);
  }

  private async createTenantDatabase(databaseName: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      // Create database for tenant
      await queryRunner.query(`CREATE DATABASE "${databaseName}"`);
    } catch (error) {
      // Database might already exist, log but don't throw
      console.warn(
        `Database ${databaseName} might already exist:`,
        error.message,
      );
    } finally {
      await queryRunner.release();
    }
  }

  private async dropTenantDatabase(databaseName: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      // Terminate all connections to the database
      await queryRunner.query(`
        SELECT pg_terminate_backend(pid)
        FROM pg_stat_activity
        WHERE datname = '${databaseName}' AND pid <> pg_backend_pid()
      `);

      // Drop the database
      await queryRunner.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
    } finally {
      await queryRunner.release();
    }
  }
}
