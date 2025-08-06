import { Product } from '../entities/product.entity';
import { CreateProductDto, UpdateProductDto } from '../product/dto/product.dto';

export interface IProductService {
  createProduct(createProductDto: CreateProductDto): Promise<Product>;
  findAllProducts(): Promise<Product[]>;
  findProductById(id: string): Promise<Product>;
  updateProduct(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
}
