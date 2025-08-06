# NestJS Multi-Tenant Application with TypeORM, PostgreSQL & Swagger

This is a **SOLID-compliant** multi-tenant NestJS application that uses TypeORM with PostgreSQL. Each tenant gets their own database, ensuring complete data isolation. The application follows SOLID design principles and includes comprehensive Swagger API documentation.

## 🏗️ Features

- **Database-per-tenant** multi-tenancy pattern
- **SOLID Design Principles** implementation
- **PostgreSQL** with TypeORM
- **Swagger API Documentation** with OpenAPI 3.0
- **Automatic tenant database creation**
- **Tenant context detection** (header, subdomain, or query parameter)
- **Request-scoped services** for tenant isolation
- **Complete CRUD operations** for tenants, users, and products
- **Validation** with class-validator
- **TypeScript** with full type safety
- **Dependency Injection** with interfaces
- **Abstract base services** for code reusability

## 📐 SOLID Design Principles Implementation

### **S - Single Responsibility Principle**
- **Separate DTOs**: Each DTO class has a single responsibility (Create, Update, Response)
- **Service Segregation**: Each service handles only one entity type
- **Controller Focus**: Controllers only handle HTTP requests/responses

### **O - Open/Closed Principle**
- **Abstract Base Service**: `BaseTenantService<T>` can be extended without modification
- **Extensible Architecture**: New tenant-specific services can extend the base service
- **Plugin Pattern**: New features can be added without changing existing code

### **L - Liskov Substitution Principle**
- **Interface Implementation**: Services implement interfaces and can be substituted
- **Base Service Extension**: Derived services can replace base service without breaking functionality

### **I - Interface Segregation Principle**
- **Focused Interfaces**: Each interface (`ITenantService`, `IUserService`, `IProductService`) contains only relevant methods
- **No Fat Interfaces**: Clients depend only on methods they actually use

### **D - Dependency Inversion Principle**
- **Interface Dependencies**: Services depend on interfaces, not concrete implementations
- **Dependency Injection**: Uses NestJS DI container with injection tokens
- **Abstraction over Concretion**: High-level modules don't depend on low-level modules

## 🎯 Architecture Overview

### Multi-Tenancy Strategy
- **Master Database**: Stores tenant information
- **Tenant Databases**: Each tenant has their own database (`tenant-{tenantId}`)
- **Connection Management**: Dynamic database connections per tenant
- **Context Isolation**: Request-scoped services ensure tenant data isolation

### Database Schema
```
Master Database (tenancy-master):
├── tenants (tenant information)

Tenant Database (tenant-{id}):
├── users (tenant-specific users)
├── products (tenant-specific products)
```

## 📚 API Documentation

The application includes comprehensive **Swagger/OpenAPI 3.0** documentation:

- **Interactive API Explorer**: Test endpoints directly from the browser
- **Detailed Schemas**: Complete request/response models
- **Multi-tenancy Guide**: Built-in documentation for tenant context
- **Authentication Support**: JWT authentication documentation
- **Example Requests**: Sample data for all endpoints

### Accessing Swagger Documentation

```bash
# Start the application
yarn start:dev

# Open Swagger UI in browser
http://localhost:3000/api
```

### Swagger Features
- **Auto-generated documentation** from decorators
- **Request/Response validation** schemas
- **Multi-tenant context** examples
- **Authentication flows** documentation
- **Error response** documentation

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

```bash
# 1. Start PostgreSQL with Docker
docker-compose up -d

# 2. Install dependencies
yarn install

# 3. Start the application
yarn start:dev

# 4. Access the application
# API: http://localhost:3000
# Swagger: http://localhost:3000/api
# Database Admin: http://localhost:8080 (Adminer)
```

### Option 2: Local PostgreSQL Setup

```bash
# 1. Install PostgreSQL (if not installed)
# macOS: brew install postgresql
# Ubuntu: sudo apt-get install postgresql postgresql-contrib

# 2. Start PostgreSQL service
# macOS: brew services start postgresql
# Ubuntu: sudo systemctl start postgresql

# 3. Run the setup script
./setup.shs

# 4. Start the application
yarn start:dev
```

### Option 3: Manual Setup

#### 1. Environment Configuration
Create a `.env` file:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=tenancy-master

# Application Configuration
PORT=3000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

#### 2. Database Setup
```bash
# Create PostgreSQL master database
createdb tenancy-master

# Or using psql
psql -U postgres
CREATE DATABASE tenancy-master;
```

#### 3. Install Dependencies
```bash
yarn install
```

#### 4. Run the Application

### 2. Database Setup
```bash
# Create PostgreSQL master database
createdb tenancy-master

# Or using psql
psql -U postgres
CREATE DATABASE tenancy-master;
```

### 3. Install Dependencies
```bash
yarn install
```

### 4. Run the Application
```bash
# Development with hot reload
yarn start:dev

# Production build and start
yarn build
yarn start:prod
```

## 🐳 Docker Setup (Recommended)

The project includes a complete Docker setup for easy development:

```bash
# Start PostgreSQL and Adminer
docker-compose up -d

# Check if services are running
docker-compose ps

# View logs
docker-compose logs -f postgres

# Stop services
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v
```

### Docker Services
- **PostgreSQL**: Database server on port `5432`
- **Adminer**: Database admin interface on port `8080`

### Adminer Access
- URL: `http://localhost:8080`
- Server: `postgres`
- Username: `postgres`
- Password: `postgres`
- Database: `tenancy-master`

### 5. Access the Application
- **API Base URL**: `http://localhost:3000`
- **Swagger Documentation**: `http://localhost:3000/api`
- **Health Check**: `http://localhost:3000` (should return "Hello World!")

## 📖 API Usage with Swagger

### Using Swagger UI
1. Navigate to `http://localhost:3000/api`
2. Explore the interactive API documentation
3. Test endpoints directly from the browser
4. View detailed request/response schemas

### Swagger Features
- **Try it out**: Execute API calls directly from the documentation
- **Schema explorer**: View all data models and validation rules
- **Authentication**: Test with JWT tokens
- **Multi-tenant examples**: See how to pass tenant context

## API Usage

### Tenant Management

#### Create a Tenant
```bash
POST /tenants
Content-Type: application/json

{
  "name": "Acme Corporation",
  "subdomain": "acme",
  "description": "A sample tenant"
}
```

#### Get All Tenants
```bash
GET /tenants
```

#### Get Tenant by ID
```bash
GET /tenants/{tenant-id}
```

### Tenant-Specific Operations

For all tenant-specific operations, you need to specify the tenant context using one of these methods:

#### Method 1: Header
```bash
GET /users
X-Tenant-ID: acme
```

#### Method 2: Subdomain
```bash
GET http://acme.localhost:3000/users
```

#### Method 3: Query Parameter
```bash
GET /users?tenant=acme
```

### User Management (Tenant-Specific)

#### Create User
```bash
POST /users
X-Tenant-ID: acme
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### Get All Users
```bash
GET /users
X-Tenant-ID: acme
```

### Product Management (Tenant-Specific)

#### Create Product
```bash
POST /products
X-Tenant-ID: acme
Content-Type: application/json

{
  "name": "Sample Product",
  "description": "A great product",
  "price": 29.99,
  "stock": 100,
  "created_by": "user-uuid-here"
}
```

#### Get All Products
```bash
GET /products
X-Tenant-ID: acme
```

## 📂 Project Structure (SOLID Compliant)

```
src/
├── common/
│   └── base-tenant.service.ts       # Abstract base service (Open/Closed)
├── config/
│   └── database.config.ts           # Database configuration
├── constants/
│   └── injection-tokens.ts          # DI tokens (Dependency Inversion)
├── database/
│   └── database-connection-manager.service.ts  # Connection management
├── dto/ (moved to feature folders)  # Single Responsibility
├── entities/
│   ├── tenant.entity.ts             # Master tenant entity
│   ├── user.entity.ts              # Tenant-specific user entity
│   └── product.entity.ts           # Tenant-specific product entity
├── interceptors/
│   └── tenant.interceptor.ts        # Tenant context extraction
├── interfaces/                     # Interface Segregation
│   ├── database-connection-manager.interface.ts
│   ├── tenant-service.interface.ts
│   ├── user-service.interface.ts
│   └── product-service.interface.ts
├── tenant/
│   ├── dto/
│   │   ├── tenant.dto.ts           # Input DTOs
│   │   └── tenant-response.dto.ts  # Output DTOs
│   ├── tenant.controller.ts         # HTTP layer with Swagger docs
│   └── tenant.service.ts            # Business logic
├── user/
│   ├── dto/
│   │   ├── user.dto.ts             # Input DTOs
│   │   └── user-response.dto.ts    # Output DTOs
│   ├── user.controller.ts          # Tenant-aware HTTP layer
│   └── user.service.ts             # Extends BaseTenantService
├── product/
│   ├── dto/
│   │   ├── product.dto.ts          # Input DTOs
│   │   └── product-response.dto.ts # Output DTOs
│   ├── product.controller.ts       # Tenant-aware HTTP layer
│   └── product.service.ts          # Extends BaseTenantService
├── app.module.ts                   # Dependency injection setup
└── main.ts                         # Swagger configuration
```

## 🔑 Key Components (SOLID Implementation)

### BaseTenantService (Open/Closed Principle)
Abstract base service that provides common tenant-scoped operations:
- Repository initialization and management
- Common CRUD operations
- Error handling and validation
- Extensible for specific entity needs

### Interface Segregation
- `IDatabaseConnectionManager`: Connection management contract
- `ITenantService`: Tenant operations contract
- `IUserService`: User operations contract
- `IProductService`: Product operations contract

### Dependency Inversion
- Services depend on interfaces, not concrete classes
- Injection tokens for loose coupling
- Configurable implementations through DI container

### TenantInterceptor
Automatically extracts tenant context from:
- `X-Tenant-ID` header
- Subdomain (e.g., `acme.example.com`)
- Query parameter (`?tenant=acme`)

### DatabaseConnectionManager
- Implements `IDatabaseConnectionManager` interface
- Manages database connections per tenant
- Creates connections on-demand
- Handles connection pooling and cleanup

### Request-Scoped Services
User and Product services are request-scoped, ensuring:
- Each request gets its own service instance
- Tenant context is maintained throughout the request
- Complete data isolation between tenants
- Extends `BaseTenantService` for common functionality

## Testing

### Using curl
```bash
# Create tenant
curl -X POST http://localhost:3000/tenants
  -H "Content-Type: application/json"
  -d '{"name":"Test Corp","subdomain":"test","description":"Test tenant"}'

# Create user for tenant
curl -X POST http://localhost:3000/users
  -H "Content-Type: application/json"
  -H "X-Tenant-ID: test"
  -d '{"name":"Jane Doe","email":"jane@test.com","password":"password123"}'

# Get users for tenant
curl http://localhost:3000/users -H "X-Tenant-ID: test"
```

## Security Considerations

1. **Database Isolation**: Each tenant has a separate database
2. **Connection Security**: Tenant databases use the same credentials (consider separate credentials per tenant in production)
3. **Validation**: Input validation on all endpoints
4. **Error Handling**: Proper error responses without exposing sensitive information

## Production Considerations

1. **Connection Pooling**: Configure appropriate pool sizes for tenant databases
2. **Database Monitoring**: Monitor connection usage across tenants
3. **Backup Strategy**: Implement per-tenant backup strategies
4. **Performance**: Consider indexing strategies for tenant identification
5. **Scaling**: Implement connection cleanup for inactive tenants

## License

This project is licensed under the MIT License.
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ yarn install
```

## Compile and run the project

```bash
# development
$ yarn run start

# watch mode
$ yarn run start:dev

# production mode
$ yarn run start:prod
```

## Run tests

```bash
# unit tests
$ yarn run test

# e2e tests
$ yarn run test:e2e

# test coverage
$ yarn run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ yarn install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
