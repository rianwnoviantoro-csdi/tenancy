import { Tenant } from '../entities/tenant.entity';
import { CreateTenantDto, UpdateTenantDto } from '../tenant/dto/tenant.dto';

export interface ITenantService {
  createTenant(createTenantDto: CreateTenantDto): Promise<Tenant>;
  findAllTenants(): Promise<Tenant[]>;
  findTenantById(id: string): Promise<Tenant>;
  findTenantBySubdomain(subdomain: string): Promise<Tenant>;
  updateTenant(id: string, updateData: UpdateTenantDto): Promise<Tenant>;
  deleteTenant(id: string): Promise<void>;
}
