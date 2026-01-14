import { Controller } from '@nestjs/common';
import { ProductsService } from './products.service';
import {
  CreateProductDto,
  GetProductByIdDto,
  UpdateProductDto,
} from './product.dto';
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

  @MessagePattern('product.listByOwner')
  async listByOwner(@Payload() payload: { clerkUserId: string }) {
    return this.productsService.listProductsByOwner(payload.clerkUserId);
  }

  @MessagePattern('product.getById')
  async getById(@Payload() payload: GetProductByIdDto) {
    return this.productsService.getProductById(payload);
  }

  @MessagePattern('product.update')
  async update(
    @Payload()
    payload: {
      id: string;
      data: UpdateProductDto;
    },
  ) {
    return this.productsService.updateProduct(payload.id, payload.data);
  }

  @MessagePattern('product.delete')
  async delete(@Payload() payload: GetProductByIdDto) {
    return this.productsService.deleteProduct(payload.id);
  }
}
