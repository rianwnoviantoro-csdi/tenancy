import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../user/dto/user-response.dto';

export class ProductResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the product',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the product',
    example: 'Premium Widget',
  })
  name: string;

  @ApiProperty({
    description: 'Description of the product',
    example: 'A high-quality widget with premium features',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'Price of the product',
    example: 29.99,
    type: 'number',
    format: 'decimal',
  })
  price: number;

  @ApiProperty({
    description: 'Available stock quantity',
    example: 100,
    type: 'integer',
  })
  stock: number;

  @ApiProperty({
    description: 'UUID of the user who created this product',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  created_by: string;

  @ApiProperty({
    description: 'User who created this product',
    type: () => UserResponseDto,
    nullable: true,
  })
  creator?: UserResponseDto;

  @ApiProperty({
    description: 'Timestamp when the product was created',
    example: '2024-01-01T00:00:00.000Z',
    format: 'date-time',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp when the product was last updated',
    example: '2024-01-01T00:00:00.000Z',
    format: 'date-time',
  })
  updated_at: Date;
}

export class DeleteProductResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Product deleted successfully',
  })
  message: string;
}
