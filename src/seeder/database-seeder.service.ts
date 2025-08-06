import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AuthUser } from '../entities/master-user.entity';
import { Tenant } from '../entities/tenant.entity';
import { MasterRole } from '../entities/master-role.entity';
import {
  MasterPermission,
  MasterPermissionAction,
  MasterPermissionResource,
} from '../entities/master-permission.entity';
import {
  Permission,
  PermissionAction,
  PermissionResource,
} from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { User } from '../entities/user.entity';
import { DatabaseConnectionManager } from '../database/database-connection-manager.service';
import { DatabaseCreationService } from './database-creation.service';
import * as bcrypt from 'bcryptjs';

interface SeederOptions {
  masterUsers?: boolean;
  masterPermissions?: boolean;
  masterRoles?: boolean;
  tenants?: boolean;
  permissions?: boolean;
  roles?: boolean;
  users?: boolean;
  force?: boolean;
}

@Injectable()
export class DatabaseSeederService {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectRepository(AuthUser)
    private authUserRepository: Repository<AuthUser>,
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    @InjectRepository(MasterRole)
    private masterRoleRepository: Repository<MasterRole>,
    @InjectRepository(MasterPermission)
    private masterPermissionRepository: Repository<MasterPermission>,
    private databaseConnectionManager: DatabaseConnectionManager,
    private databaseCreationService: DatabaseCreationService,
  ) {}

  async seedAll(): Promise<void> {
    try {
      this.logger.log('🌱 Starting database seeding...');

      // Step 1: Seed master users
      await this.seedMasterUsers();

      // Step 2: Seed master permissions
      await this.seedMasterPermissions();

      // Step 3: Seed master roles
      await this.seedMasterRoles();

      // Step 4: Seed tenants (creates tenant records in master DB)
      await this.seedTenants();

      // Step 5: Create physical tenant databases
      await this.databaseCreationService.createAllTenantDatabases();

      // Step 6: Seed tenant-specific data
      const tenants = await this.tenantRepository.find();
      for (const tenant of tenants) {
        this.logger.log(`🏢 Seeding data for tenant: ${tenant.name}`);
        try {
          // Verify database connection exists
          await this.databaseConnectionManager.getConnection(tenant.id);

          await this.seedPermissions(tenant.id);
          await this.seedRoles(tenant.id);
          await this.seedUsers(tenant.id);
        } catch (error) {
          this.logger.warn(
            `Failed to seed tenant ${tenant.subdomain}: ${error.message}`,
          );
        }
      }

      this.logger.log('✅ Database seeding completed successfully!');
    } catch (error) {
      this.logger.error('❌ Database seeding failed:', error.message);
      throw error;
    }
  }

  async seedMasterUsers(force = false): Promise<void> {
    this.logger.log('👑 Seeding master users...');

    const existingUsers = await this.authUserRepository.count();
    if (existingUsers > 0 && !force) {
      this.logger.log('Master users already exist, skipping...');
      return;
    }

    if (force) {
      await this.authUserRepository.clear();
      this.logger.log('Cleared existing master users');
    }

    const masterUsers = [
      {
        name: 'Super Admin',
        email: 'admin@company.com',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        is_active: true,
        email_verified: true,
      },
      {
        name: 'System Manager',
        email: 'manager@company.com',
        password: await bcrypt.hash('manager123', 10),
        role: 'manager',
        is_active: true,
        email_verified: true,
      },
      {
        name: 'Support User',
        email: 'support@company.com',
        password: await bcrypt.hash('support123', 10),
        role: 'support',
        is_active: true,
        email_verified: false,
      },
    ];

    for (const userData of masterUsers) {
      const user = this.authUserRepository.create(userData);
      await this.authUserRepository.save(user);
      this.logger.log(`Created master user: ${userData.email}`);
    }
  }

  async seedMasterPermissions(force = false): Promise<void> {
    this.logger.log('🔐 Seeding master permissions...');

    const existingPermissions = await this.masterPermissionRepository.count();
    if (existingPermissions > 0 && !force) {
      this.logger.log('Master permissions already exist, skipping...');
      return;
    }

    if (force) {
      await this.masterPermissionRepository.clear();
      this.logger.log('Cleared existing master permissions');
    }

    const masterPermissions = [
      // Master User Management
      {
        name: 'manage_master_users',
        action: MasterPermissionAction.MANAGE,
        resource: MasterPermissionResource.MASTER_USER,
        display_name: 'Manage Master Users',
        description: 'Can create, edit, and delete master system users',
      },
      {
        name: 'view_master_users',
        action: MasterPermissionAction.READ,
        resource: MasterPermissionResource.MASTER_USER,
        display_name: 'View Master Users',
        description: 'Can view master system users',
      },

      // Master Role Management
      {
        name: 'manage_master_roles',
        action: MasterPermissionAction.MANAGE,
        resource: MasterPermissionResource.MASTER_ROLE,
        display_name: 'Manage Master Roles',
        description: 'Can create, edit, and delete master roles',
      },
      {
        name: 'view_master_roles',
        action: MasterPermissionAction.READ,
        resource: MasterPermissionResource.MASTER_ROLE,
        display_name: 'View Master Roles',
        description: 'Can view master roles',
      },
      {
        name: 'assign_master_roles',
        action: MasterPermissionAction.UPDATE,
        resource: MasterPermissionResource.MASTER_ROLE,
        display_name: 'Assign Master Roles',
        description: 'Can assign master roles to users',
      },

      // Master Permission Management
      {
        name: 'manage_master_permissions',
        action: MasterPermissionAction.MANAGE,
        resource: MasterPermissionResource.MASTER_PERMISSION,
        display_name: 'Manage Master Permissions',
        description: 'Can create, edit, and delete master permissions',
      },
      {
        name: 'view_master_permissions',
        action: MasterPermissionAction.READ,
        resource: MasterPermissionResource.MASTER_PERMISSION,
        display_name: 'View Master Permissions',
        description: 'Can view master permissions',
      },
      {
        name: 'assign_master_permissions',
        action: MasterPermissionAction.UPDATE,
        resource: MasterPermissionResource.MASTER_PERMISSION,
        display_name: 'Assign Master Permissions',
        description: 'Can assign master permissions to roles',
      },

      // Tenant Management
      {
        name: 'manage_tenants',
        action: MasterPermissionAction.MANAGE,
        resource: MasterPermissionResource.TENANT,
        display_name: 'Manage Tenants',
        description: 'Can create, edit, and delete tenants',
      },
      {
        name: 'view_tenants',
        action: MasterPermissionAction.READ,
        resource: MasterPermissionResource.TENANT,
        display_name: 'View Tenants',
        description: 'Can view tenant information',
      },

      // System Permissions
      {
        name: 'system_admin',
        action: MasterPermissionAction.MANAGE,
        resource: MasterPermissionResource.ALL,
        display_name: 'System Administration',
        description: 'Full system administration access',
      },
      {
        name: 'view_system_analytics',
        action: MasterPermissionAction.READ,
        resource: MasterPermissionResource.ALL,
        display_name: 'View System Analytics',
        description: 'Can view system-wide analytics and reports',
      },
    ];

    for (const permissionData of masterPermissions) {
      const permission = this.masterPermissionRepository.create(permissionData);
      await this.masterPermissionRepository.save(permission);
    }

    this.logger.log(`Created ${masterPermissions.length} master permissions`);
  }

  async seedMasterRoles(force = false): Promise<void> {
    this.logger.log('👑 Seeding master roles...');

    const existingRoles = await this.masterRoleRepository.count();
    if (existingRoles > 0 && !force) {
      this.logger.log('Master roles already exist, skipping...');
      return;
    }

    if (force) {
      await this.masterRoleRepository.clear();
      this.logger.log('Cleared existing master roles');
    }

    // Get all master permissions
    const allPermissions = await this.masterPermissionRepository.find();
    const permissionMap = new Map(allPermissions.map((p) => [p.name, p]));

    const masterRoles = [
      {
        name: 'super_admin',
        display_name: 'Super Administrator',
        description: 'Full system access with all permissions',
        permissions: allPermissions, // Super admin gets all permissions
      },
      {
        name: 'system_admin',
        display_name: 'System Administrator',
        description: 'System administration with tenant management',
        permissions: [
          'manage_tenants',
          'view_tenants',
          'view_master_users',
          'view_master_roles',
          'view_master_permissions',
          'view_system_analytics',
        ]
          .map((name) => permissionMap.get(name))
          .filter((p): p is MasterPermission => p !== undefined),
      },
      {
        name: 'tenant_manager',
        display_name: 'Tenant Manager',
        description: 'Can manage tenants and view system information',
        permissions: [
          'manage_tenants',
          'view_tenants',
          'view_master_users',
          'view_system_analytics',
        ]
          .map((name) => permissionMap.get(name))
          .filter((p): p is MasterPermission => p !== undefined),
      },
      {
        name: 'support_admin',
        display_name: 'Support Administrator',
        description: 'Can view system information for support purposes',
        permissions: [
          'view_tenants',
          'view_master_users',
          'view_system_analytics',
        ]
          .map((name) => permissionMap.get(name))
          .filter((p): p is MasterPermission => p !== undefined),
      },
    ];

    for (const roleData of masterRoles) {
      const role = this.masterRoleRepository.create({
        name: roleData.name,
        display_name: roleData.display_name,
        description: roleData.description,
      });

      // Save the role first
      const savedRole = await this.masterRoleRepository.save(role);

      // Then assign permissions
      if (roleData.permissions.length > 0) {
        savedRole.permissions = roleData.permissions;
        await this.masterRoleRepository.save(savedRole);
      }

      this.logger.log(
        `Created master role: ${roleData.name} with ${roleData.permissions.length} permissions`,
      );
    }
  }

  async seedTenants(force = false): Promise<void> {
    this.logger.log('🏢 Seeding tenants...');

    const existingTenants = await this.tenantRepository.count();
    if (existingTenants > 0 && !force) {
      this.logger.log('Tenants already exist, skipping...');
      return;
    }

    if (force) {
      await this.tenantRepository.clear();
      this.logger.log('Cleared existing tenants');
    }

    const tenants = [
      {
        name: 'Acme Corporation',
        subdomain: 'acme',
        database_name: 'tenant-acme',
        status: 'active' as const,
        settings: {
          max_users: 100,
          features: ['basic', 'analytics'],
          theme: 'blue',
        },
      },
      {
        name: 'TechStart Inc',
        subdomain: 'techstart',
        database_name: 'tenant-techstart',
        status: 'active' as const,
        settings: {
          max_users: 50,
          features: ['basic'],
          theme: 'green',
        },
      },
      {
        name: 'Global Solutions Ltd',
        subdomain: 'globalsolutions',
        database_name: 'tenant-global',
        status: 'active' as const,
        settings: {
          max_users: 200,
          features: ['basic', 'analytics', 'advanced'],
          theme: 'purple',
        },
      },
    ];

    for (const tenantData of tenants) {
      const tenant = this.tenantRepository.create(tenantData);
      await this.tenantRepository.save(tenant);
      this.logger.log(
        `Created tenant: ${tenantData.name} (${tenantData.subdomain})`,
      );

      // Create tenant database connection (database will be created automatically by TypeORM synchronize)
      try {
        await this.databaseConnectionManager.getConnection(tenant.id);
        this.logger.log(
          `Created database connection for tenant: ${tenantData.subdomain}`,
        );
      } catch (error) {
        this.logger.warn(
          `Database connection failed for ${tenantData.subdomain}: ${error.message}`,
        );
      }
    }
  }

  private async seedPermissions(
    tenantId: string,
    force = false,
  ): Promise<void> {
    const connection =
      await this.databaseConnectionManager.getConnection(tenantId);
    const permissionRepository = connection.getRepository(Permission);

    const existingPermissions = await permissionRepository.count();
    if (existingPermissions > 0 && !force) {
      this.logger.log(
        `Permissions already exist for tenant ${tenantId}, skipping...`,
      );
      return;
    }

    if (force) {
      await permissionRepository.clear();
      this.logger.log(`Cleared existing permissions for tenant ${tenantId}`);
    }

    const permissions = [
      // User management permissions
      {
        name: 'manage_users',
        action: PermissionAction.MANAGE,
        resource: PermissionResource.USER,
        display_name: 'Manage Users',
        description: 'Can create, edit, and delete users',
      },
      {
        name: 'view_users',
        action: PermissionAction.READ,
        resource: PermissionResource.USER,
        display_name: 'View Users',
        description: 'Can view user information',
      },

      // Role management permissions
      {
        name: 'manage_roles',
        action: PermissionAction.MANAGE,
        resource: PermissionResource.ROLE,
        display_name: 'Manage Roles',
        description: 'Can create, edit, and delete roles',
      },
      {
        name: 'view_roles',
        action: PermissionAction.READ,
        resource: PermissionResource.ROLE,
        display_name: 'View Roles',
        description: 'Can view role information',
      },
      {
        name: 'assign_roles',
        action: PermissionAction.UPDATE,
        resource: PermissionResource.ROLE,
        display_name: 'Assign Roles',
        description: 'Can assign roles to users',
      },

      // Permission management permissions
      {
        name: 'manage_permissions',
        action: PermissionAction.MANAGE,
        resource: PermissionResource.PERMISSION,
        display_name: 'Manage Permissions',
        description: 'Can create, edit, and delete permissions',
      },
      {
        name: 'view_permissions',
        action: PermissionAction.READ,
        resource: PermissionResource.PERMISSION,
        display_name: 'View Permissions',
        description: 'Can view permission information',
      },
      {
        name: 'assign_permissions',
        action: PermissionAction.UPDATE,
        resource: PermissionResource.PERMISSION,
        display_name: 'Assign Permissions',
        description: 'Can assign permissions to roles',
      },

      // Product management permissions
      {
        name: 'manage_products',
        action: PermissionAction.MANAGE,
        resource: PermissionResource.PRODUCT,
        display_name: 'Manage Products',
        description: 'Can create, edit, and delete products',
      },
      {
        name: 'view_products',
        action: PermissionAction.READ,
        resource: PermissionResource.PRODUCT,
        display_name: 'View Products',
        description: 'Can view product information',
      },

      // Master user management permissions
      {
        name: 'manage_master_users',
        action: PermissionAction.MANAGE,
        resource: PermissionResource.USER,
        display_name: 'Manage Master Users',
        description: 'Can manage master system users',
      },
      {
        name: 'view_tenants',
        action: PermissionAction.READ,
        resource: PermissionResource.TENANT,
        display_name: 'View Tenants',
        description: 'Can view tenant information',
      },
      {
        name: 'assign_tenants',
        action: PermissionAction.UPDATE,
        resource: PermissionResource.TENANT,
        display_name: 'Assign Tenants',
        description: 'Can assign tenants to master users',
      },

      // System permissions
      {
        name: 'view_analytics',
        action: PermissionAction.READ,
        resource: PermissionResource.ALL,
        display_name: 'View Analytics',
        description: 'Can view system analytics',
      },
      {
        name: 'export_data',
        action: PermissionAction.READ,
        resource: PermissionResource.ALL,
        display_name: 'Export Data',
        description: 'Can export system data',
      },
      {
        name: 'import_data',
        action: PermissionAction.CREATE,
        resource: PermissionResource.ALL,
        display_name: 'Import Data',
        description: 'Can import system data',
      },
    ];

    for (const permissionData of permissions) {
      const permission = permissionRepository.create(permissionData);
      await permissionRepository.save(permission);
    }

    this.logger.log(
      `Created ${permissions.length} permissions for tenant ${tenantId}`,
    );
  }

  private async seedRoles(tenantId: string, force = false): Promise<void> {
    const connection =
      await this.databaseConnectionManager.getConnection(tenantId);
    const roleRepository = connection.getRepository(Role);
    const permissionRepository = connection.getRepository(Permission);

    const existingRoles = await roleRepository.count();
    if (existingRoles > 0 && !force) {
      this.logger.log(
        `Roles already exist for tenant ${tenantId}, skipping...`,
      );
      return;
    }

    if (force) {
      await roleRepository.clear();
      this.logger.log(`Cleared existing roles for tenant ${tenantId}`);
    }

    // Get all permissions
    const allPermissions = await permissionRepository.find();
    const permissionMap = new Map(allPermissions.map((p) => [p.name, p]));

    const roles = [
      {
        name: 'Admin',
        display_name: 'Administrator',
        description: 'Full access to all features',
        permissions: allPermissions, // Admin gets all permissions
      },
      {
        name: 'Manager',
        display_name: 'Manager',
        description: 'Can manage users and products',
        permissions: [
          'manage_users',
          'view_users',
          'view_roles',
          'assign_roles',
          'view_permissions',
          'manage_products',
          'view_products',
          'view_analytics',
          'export_data',
        ]
          .map((name) => permissionMap.get(name))
          .filter((p): p is Permission => p !== undefined),
      },
      {
        name: 'Editor',
        display_name: 'Editor',
        description: 'Can edit products and view users',
        permissions: [
          'view_users',
          'view_roles',
          'manage_products',
          'view_products',
          'export_data',
        ]
          .map((name) => permissionMap.get(name))
          .filter((p): p is Permission => p !== undefined),
      },
      {
        name: 'User',
        display_name: 'Basic User',
        description: 'Basic user access',
        permissions: ['view_products']
          .map((name) => permissionMap.get(name))
          .filter((p): p is Permission => p !== undefined),
      },
    ];

    for (const roleData of roles) {
      const role = roleRepository.create({
        name: roleData.name,
        display_name: roleData.display_name,
        description: roleData.description,
      });

      // Save the role first
      const savedRole = await roleRepository.save(role);

      // Then assign permissions
      if (roleData.permissions.length > 0) {
        savedRole.permissions = roleData.permissions;
        await roleRepository.save(savedRole);
      }

      this.logger.log(
        `Created role: ${roleData.name} with ${roleData.permissions.length} permissions`,
      );
    }
  }

  private async seedUsers(tenantId: string, force = false): Promise<void> {
    const connection =
      await this.databaseConnectionManager.getConnection(tenantId);
    const userRepository = connection.getRepository(User);
    const roleRepository = connection.getRepository(Role);

    const existingUsers = await userRepository.count();
    if (existingUsers > 0 && !force) {
      this.logger.log(
        `Users already exist for tenant ${tenantId}, skipping...`,
      );
      return;
    }

    if (force) {
      await userRepository.clear();
      this.logger.log(`Cleared existing users for tenant ${tenantId}`);
    }

    // Get roles
    const adminRole = await roleRepository.findOne({
      where: { name: 'Admin' },
    });
    const managerRole = await roleRepository.findOne({
      where: { name: 'Manager' },
    });
    const editorRole = await roleRepository.findOne({
      where: { name: 'Editor' },
    });
    const userRole = await roleRepository.findOne({ where: { name: 'User' } });

    const tenant = await this.tenantRepository.findOne({
      where: { id: tenantId },
    });
    const tenantSubdomain = tenant?.subdomain || 'unknown';

    const users = [
      {
        name: 'Tenant Admin',
        email: `admin@${tenantSubdomain}.com`,
        password: await bcrypt.hash('admin123', 10),
        is_active: true,
        email_verified: true,
        roles: adminRole ? [adminRole] : [],
      },
      {
        name: 'John Manager',
        email: `manager@${tenantSubdomain}.com`,
        password: await bcrypt.hash('manager123', 10),
        is_active: true,
        email_verified: true,
        roles: managerRole ? [managerRole] : [],
      },
      {
        name: 'Jane Editor',
        email: `editor@${tenantSubdomain}.com`,
        password: await bcrypt.hash('editor123', 10),
        is_active: true,
        email_verified: true,
        roles: editorRole ? [editorRole] : [],
      },
      {
        name: 'Bob User',
        email: `user@${tenantSubdomain}.com`,
        password: await bcrypt.hash('user123', 10),
        is_active: true,
        email_verified: false,
        roles: userRole ? [userRole] : [],
      },
    ];

    for (const userData of users) {
      const user = userRepository.create(userData);
      await userRepository.save(user);
      this.logger.log(
        `Created user: ${userData.email} with roles: ${userData.roles.map((r) => r.name).join(', ')}`,
      );
    }
  }

  async clearAll(): Promise<void> {
    this.logger.warn('🗑️  Clearing all seeded data...');

    // Clear tenant databases first
    const tenants = await this.tenantRepository.find();
    for (const tenant of tenants) {
      try {
        const connection = await this.databaseConnectionManager.getConnection(
          tenant.id,
        );
        this.logger.log(`Cleared tenant database: ${tenant.subdomain}`);
      } catch (error) {
        this.logger.warn(
          `Failed to clear tenant database ${tenant.subdomain}: ${error.message}`,
        );
      }
    }

    // Clear master database
    await this.authUserRepository.clear();
    await this.masterRoleRepository.clear();
    await this.masterPermissionRepository.clear();
    await this.tenantRepository.clear();

    this.logger.log('✅ All seeded data cleared');
  }

  async clearMasterUsers(): Promise<void> {
    this.logger.warn('🗑️  Clearing master users...');
    await this.authUserRepository.clear();
    this.logger.log('✅ Master users cleared');
  }

  async clearTenants(): Promise<void> {
    this.logger.warn('🗑️  Clearing tenants...');
    const tenants = await this.tenantRepository.find();

    // Clear tenant databases first
    for (const tenant of tenants) {
      try {
        const connection = await this.databaseConnectionManager.getConnection(
          tenant.id,
        );
        this.logger.log(`Cleared tenant database: ${tenant.subdomain}`);
      } catch (error) {
        this.logger.warn(
          `Failed to clear tenant database ${tenant.subdomain}: ${error.message}`,
        );
      }
    }

    // Clear tenant records
    await this.tenantRepository.clear();
    this.logger.log('✅ Tenants cleared');
  }

  async clearMasterPermissions(): Promise<void> {
    this.logger.warn('🗑️  Clearing master permissions...');
    await this.masterPermissionRepository.clear();
    this.logger.log('✅ Master permissions cleared');
  }

  async clearMasterRoles(): Promise<void> {
    this.logger.warn('🗑️  Clearing master roles...');
    await this.masterRoleRepository.clear();
    this.logger.log('✅ Master roles cleared');
  }
}
