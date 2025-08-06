import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsUUID,
  Min,
  Length,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    description: 'Name of the product',
    example: 'Premium Widget',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the product',
    example: 'A high-quality widget with premium features',
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  description?: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 29.99,
    minimum: 0,
    type: 'number',
    format: 'decimal',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Available stock quantity',
    example: 100,
    minimum: 0,
    type: 'integer',
  })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({
    description: 'UUID of the user who created this product',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  @IsUUID()
  @IsNotEmpty()
  created_by: string;
}

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: 'Name of the product',
    example: 'Updated Premium Widget',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the product',
    example: 'An updated description of the widget',
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Price of the product',
    example: 39.99,
    minimum: 0,
    type: 'number',
    format: 'decimal',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    description: 'Available stock quantity',
    example: 150,
    minimum: 0,
    type: 'integer',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  stock?: number;
}
