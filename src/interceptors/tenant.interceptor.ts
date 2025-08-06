import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';

export interface TenantRequest extends Request {
  tenantId?: string;
}

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<TenantRequest>();

    // Extract tenant from header, subdomain, or query parameter
    const tenantId = this.extractTenantId(request);

    if (!tenantId) {
      throw new BadRequestException('Tenant identifier is required');
    }

    // Attach tenant ID to request
    request.tenantId = tenantId;

    return next.handle();
  }

  private extractTenantId(request: TenantRequest): string | null {
    // Method 1: From header
    const headerTenant = request.headers['x-tenant-id'] as string;
    if (headerTenant) {
      return headerTenant;
    }

    // Method 2: From subdomain
    const host = request.headers.host;
    if (host) {
      const subdomain = host.split('.')[0];
      if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
        return subdomain;
      }
    }

    // Method 3: From query parameter
    const queryTenant = request.query.tenant as string;
    if (queryTenant) {
      return queryTenant;
    }

    return null;
  }
}
