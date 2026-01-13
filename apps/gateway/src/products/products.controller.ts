import { Body, Controller, Get, Inject, Param, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CurrentUser } from '../auth/current_user.decorator';
import type { UserContext } from '../auth/auth.types';
import { CreateProductDto } from 'apps/catalog/src/products/product.dto';
import { ProductStatus } from 'apps/catalog/src/products/product.schema';
import { mapRpcErrorToHttp } from '@app/rpc';
import { firstValueFrom, timeout } from 'rxjs';
import { AdminOnly } from '../auth/admin.decorator';
import { Public } from '../auth/public.decorator';

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  status: ProductStatus;
  imageUrl: string | '';
  createdByClerkUserId: string;
};

@Controller()
export class ProductsHttpController {
  constructor(
    //gateway talks to catalog via RMQ client
    @Inject('CATALOG_CLIENT') private readonly catalogClient: ClientProxy,
  ) {}

  @Post('products')
  @AdminOnly()
  async createProduct(
    @CurrentUser() user: UserContext,
    @Body() body: CreateProductDto,
  ) {
    const payload = {
      ...body,
      createdByClerkUserId: user.clerkUserId,
    };

    try {
      const product: Product = await firstValueFrom(
        this.catalogClient.send('product.create', payload).pipe(timeout(5000)),
      );
      return product;
    } catch (error) {
      mapRpcErrorToHttp(error);
    }
  }

  @Get('products')
  async listProducts() {
    try {
      const products = await firstValueFrom(
        this.catalogClient.send('product.list', {}).pipe(timeout(2000)),
      );
      return products;
    } catch (error) {
      mapRpcErrorToHttp(error);
    }
  }

  @Get('products/:id')
  @Public()
  async getProductById(@Param('id') id: string) {
    try {
      const product = await firstValueFrom(
        this.catalogClient.send('product.getById', { id }).pipe(timeout(2000)),
      );
      return product;
    } catch (error) {
      mapRpcErrorToHttp(error);
    }
  }
}
