import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { User } from '../../entities/auth-user.entity';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) => {
  const { SetMetadata } = require('@nestjs/common');
  return SetMetadata(PERMISSIONS_KEY, permissions);
};

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) {
      return true; // No permissions required
    }

    const request = context.switchToHttp().getRequest();
    const user: User = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get user permissions from roles
    const userPermissions =
      user.roles?.flatMap(
        (role) => role.permissions?.map((permission) => permission.name) || [],
      ) || [];

    // Check if user has at least one of the required permissions
    const hasPermission = requiredPermissions.some(
      (permission) =>
        userPermissions.includes(permission) ||
        userPermissions.includes('all:manage'),
    );

    if (!hasPermission) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
