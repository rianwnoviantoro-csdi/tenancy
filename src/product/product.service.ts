import { Injectable } from '@nestjs/common';
import { Product } from '../entities/product.entity';
import { BaseTenantService } from '../common/base-tenant.service';
import { IProductService } from '../interfaces/product-service.interface';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductService
  extends BaseTenantService<Product>
  implements IProductService
{
  protected entityClass = Product;

  async createProduct(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.createEntity(createProductDto);
    return this.saveEntity(product);
  }

  async findAllProducts(): Promise<Product[]> {
    return this.findAllEntities(['creator']);
  }

  async findProductById(id: string): Promise<Product> {
    return this.findEntityById(id, ['creator']);
  }

  async updateProduct(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.findProductById(id);
    Object.assign(product, updateProductDto);
    return this.saveEntity(product);
  }

  async deleteProduct(id: string): Promise<void> {
    const product = await this.findProductById(id);
    await this.removeEntity(product);
  }
}
