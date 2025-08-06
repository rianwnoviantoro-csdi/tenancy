import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptionsWithRequest } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

export interface JwtPayload {
  sub: string; // user id
  email: string;
  tenantId: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
      passReqToCallback: true,
    } as StrategyOptionsWithRequest);
  }

  async validate(req: any, payload: JwtPayload) {
    // Extract tenant from request (same logic as TenantInterceptor)
    const tenantId = this.extractTenantId(req);

    if (!tenantId) {
      throw new UnauthorizedException('Tenant context required');
    }

    // Validate that the token's tenant matches the request tenant
    if (payload.tenantId !== tenantId) {
      throw new UnauthorizedException('Invalid tenant context');
    }

    // Get user with roles and permissions for this tenant
    const user = await this.authService.validateUserById(payload.sub, tenantId);

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Attach tenant context to user
    return {
      ...user,
      tenantId,
    };
  }

  private extractTenantId(req: any): string | null {
    // Method 1: From header
    const headerTenant = req.headers['x-tenant-id'] as string;
    if (headerTenant) {
      return headerTenant;
    }

    // Method 2: From subdomain
    const host = req.headers.host;
    if (host) {
      const subdomain = host.split('.')[0];
      if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
        return subdomain;
      }
    }

    // Method 3: From query parameter
    const queryTenant = req.query?.tenant as string;
    if (queryTenant) {
      return queryTenant;
    }

    return null;
  }
}
