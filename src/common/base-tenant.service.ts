import { Injectable, NotFoundException, Inject, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Repository, DataSource, ObjectLiteral, DeepPartial } from 'typeorm';
import { TenantRequest } from '../interceptors/tenant.interceptor';
import { IDatabaseConnectionManager } from '../interfaces/database-connection-manager.interface';
import { DATABASE_CONNECTION_MANAGER_TOKEN } from '../constants/injection-tokens';

@Injectable({ scope: Scope.REQUEST })
export abstract class BaseTenantService<T extends ObjectLiteral> {
  protected repository: Repository<T>;
  protected abstract entityClass: new () => T;

  constructor(
    @Inject(REQUEST) protected request: TenantRequest,
    @Inject(DATABASE_CONNECTION_MANAGER_TOKEN)
    protected databaseConnectionManager: IDatabaseConnectionManager,
  ) {
    this.initializeRepository();
  }

  private async initializeRepository(): Promise<void> {
    if (!this.request.tenantId) {
      throw new Error('Tenant ID not found in request');
    }

    const connection = await this.databaseConnectionManager.getConnection(
      this.request.tenantId,
    );
    this.repository = connection.getRepository(this.entityClass);
  }

  protected async ensureRepository(): Promise<void> {
    if (!this.repository) {
      await this.initializeRepository();
    }
  }

  protected async findEntityById(
    id: string,
    relations: string[] = [],
  ): Promise<T> {
    await this.ensureRepository();

    const entity = await this.repository.findOne({
      where: { id } as any,
      relations,
    });

    if (!entity) {
      throw new NotFoundException(
        `${this.entityClass.name} with ID ${id} not found`,
      );
    }
    return entity;
  }

  protected async saveEntity(entity: DeepPartial<T>): Promise<T> {
    await this.ensureRepository();
    return this.repository.save(entity);
  }

  protected async removeEntity(entity: T): Promise<void> {
    await this.ensureRepository();
    await this.repository.remove(entity);
  }

  protected async findAllEntities(relations: string[] = []): Promise<T[]> {
    await this.ensureRepository();
    return this.repository.find({ relations });
  }

  protected createEntity(data: DeepPartial<T>): T {
    return this.repository.create(data);
  }
}
