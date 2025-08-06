import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable validation pipes globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS for cross-origin requests
  app.enableCors();

  // Setup Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Multi-Tenant NestJS API')
    .setDescription(
      `
      A comprehensive multi-tenant NestJS application with TypeORM and PostgreSQL.

      ## Multi-Tenancy Architecture
      This API implements a database-per-tenant multi-tenancy pattern where:
      - Each tenant has their own isolated database
      - Master database stores tenant metadata
      - Tenant context is extracted from headers, subdomains, or query parameters

      ## Authentication
      For tenant-specific endpoints, you must provide the tenant context using one of:
      - **Header**: \`X-Tenant-ID: your-tenant-id\`
      - **Subdomain**: \`your-tenant.example.com\`
      - **Query Parameter**: \`?tenant=your-tenant-id\`

      ## Authentication & Authorization
      This API implements role-based access control (RBAC) with JWT tokens:
      - Each tenant has isolated user accounts with roles and permissions
      - JWT tokens contain tenant context for security
      - Users can have multiple roles with specific permissions per tenant

      ## Getting Started
      1. Create a tenant using the \`/tenants\` endpoint
      2. Register a user in the tenant using \`/auth/register\`
      3. Login to get a JWT token using \`/auth/login\`
      4. Use the token for authenticated requests with tenant context
    `,
    )
    .setVersion('1.0')
    .setContact(
      'API Support',
      'https://example.com/support',
      'support@example.com',
    )
    .setLicense('MIT License', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Development Server')
    .addServer('https://api.example.com', 'Production Server')
    .addTag('tenants', 'Tenant management operations (Master database)')
    .addTag('Authentication', 'User authentication and authorization')
    .addTag(
      'Role Management',
      'Role and permission management (Tenant-specific)',
    )
    .addTag('Permission Management', 'Permission management (Tenant-specific)')
    .addTag('User Management', 'User role assignment (Tenant-specific)')
    .addTag(
      'Master User Management',
      'Master user management (Master database)',
    )
    .addTag('products', 'Product management operations (Tenant-specific)')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
    deepScanRoutes: true,
  });

  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'Multi-Tenant API Documentation',
    customfavIcon: 'https://nestjs.com/img/logo_text.svg',
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-standalone-preset.min.js',
    ],
    customCssUrl: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',
    ],
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      showRequestDuration: true,
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api`);
  console.log(`🏢 Multi-tenant architecture with database-per-tenant pattern`);
}
bootstrap();
