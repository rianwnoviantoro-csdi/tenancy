import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'User account status',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Email verification status',
    example: true,
  })
  email_verified: boolean;

  @ApiProperty({
    description: 'User roles',
    example: ['admin', 'user'],
    type: [String],
  })
  roles: string[];

  @ApiProperty({
    description: 'User permissions',
    example: ['create_user', 'read_user', 'update_user'],
    type: [String],
  })
  permissions: string[];

  @ApiProperty({
    description: 'Last login timestamp',
    example: '2023-01-01T00:00:00.000Z',
    nullable: true,
  })
  last_login: Date | null;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;

  @ApiProperty({
    description: 'Token type',
    example: 'Bearer',
  })
  token_type: string;

  @ApiProperty({
    description: 'Token expiration time in seconds',
    example: 604800,
  })
  expires_in: number;

  @ApiProperty({
    description: 'User information',
    type: UserProfileDto,
  })
  user: UserProfileDto;
}
