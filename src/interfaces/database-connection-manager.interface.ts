import { DataSource } from 'typeorm';

export interface IDatabaseConnectionManager {
  getConnection(tenantId: string): Promise<DataSource>;
  closeTenantConnection(tenantId: string): Promise<void>;
  closeAllConnections(): Promise<void>;
}
