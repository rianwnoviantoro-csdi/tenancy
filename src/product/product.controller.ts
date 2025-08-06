import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ValidationPipe,
  UseInterceptors,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiHeader,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import {
  ProductResponseDto,
  DeleteProductResponseDto,
} from './dto/product-response.dto';
import { TenantInterceptor } from '../interceptors/tenant.interceptor';

@ApiTags('products')
@ApiHeader({
  name: 'X-Tenant-ID',
  description: 'Tenant identifier for multi-tenancy',
  required: true,
  example: 'acme',
})
@Controller('products')
@UseInterceptors(TenantInterceptor)
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new product',
    description: 'Creates a new product within the tenant context',
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Product created successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or missing tenant context',
  })
  async createProduct(
    @Body(ValidationPipe) createProductDto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productService.createProduct(createProductDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all products',
    description: 'Retrieves all products within the tenant context',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of products retrieved successfully',
    type: [ProductResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Missing tenant context',
  })
  async getAllProducts(): Promise<ProductResponseDto[]> {
    return this.productService.findAllProducts();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get product by ID',
    description:
      'Retrieves a specific product by its unique identifier within the tenant context',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the product',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product retrieved successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async getProductById(@Param('id') id: string): Promise<ProductResponseDto> {
    return this.productService.findProductById(id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update product',
    description:
      "Updates an existing product's information within the tenant context",
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the product',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product updated successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async updateProduct(
    @Param('id') id: string,
    @Body(ValidationPipe) updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productService.updateProduct(id, updateProductDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete product',
    description: 'Deletes a product from the tenant context',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the product',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product deleted successfully',
    type: DeleteProductResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async deleteProduct(
    @Param('id') id: string,
  ): Promise<DeleteProductResponseDto> {
    await this.productService.deleteProduct(id);
    return { message: 'Product deleted successfully' };
  }
}
