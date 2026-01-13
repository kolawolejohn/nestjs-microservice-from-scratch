import { Controller } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, GetProductByIdDto } from './product.dto';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class ProductController {
  constructor(private readonly productsService: ProductsService) {}

  @MessagePattern('product.create')
  async create(@Payload() payload: CreateProductDto) {
    return this.productsService.createNewProduct(payload);
  }

  @MessagePattern('product.list')
  async list() {
    return this.productsService.listProducts();
  }

  @MessagePattern('product.getById')
  async getById(@Payload() payload: GetProductByIdDto) {
    return this.productsService.getProductById(payload);
  }
}
