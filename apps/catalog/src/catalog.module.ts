import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProdutSchema } from './products/product.schema';
import { ProductController } from './products/product.controller';
import { ProductsService } from './products/products.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ProductEventPublisher } from './events/product-events.publisher';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI_CATALOG as string),
    MongooseModule.forFeature([{ name: Product.name, schema: ProdutSchema }]),

    //catalog talks directly to search via rmq client here (NOT VIA GATEWAY)
    ClientsModule.register([
      {
        name: 'SEARCH_EVENTS_CLIENT',
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'],
          queue: process.env.SEARCH_QUEUE ?? 'search_queue',
          queueOptions: {
            durable: false,
          },
        },
      },
    ]),
  ],
  controllers: [CatalogController, ProductController],
  providers: [CatalogService, ProductsService, ProductEventPublisher],
  exports: [CatalogService],
})
export class CatalogModule {}
