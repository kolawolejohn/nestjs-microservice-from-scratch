import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProdutSchema } from './products/product.schema';
import { ProductController } from './products/product.controller';
import { ProductsService } from './products/products.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI_CATALOG as string),
    MongooseModule.forFeature([{ name: Product.name, schema: ProdutSchema }]),
  ],
  controllers: [CatalogController, ProductController],
  providers: [CatalogService, ProductsService],
  exports: [CatalogService],
})
export class CatalogModule {}
