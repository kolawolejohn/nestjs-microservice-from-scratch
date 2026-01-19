import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  ProductCreatedEvent,
  ProductDeletedEvent,
  ProductUpdatedEvent,
} from '../products/product.events';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProductEventPublisher implements OnModuleInit {
  private readonly logger = new Logger(ProductEventPublisher.name);

  constructor(
    @Inject('SEARCH_EVENTS_CLIENT')
    private readonly searchEventsClient: ClientProxy,
  ) {}

  async onModuleInit() {
    await this.searchEventsClient.connect();

    this.logger.log('Connected to search queue');
  }

  async productCreated(event: ProductCreatedEvent) {
    try {
      this.logger.log(event, 'Event is now logging here!!');
      await firstValueFrom(
        this.searchEventsClient.emit('product.created', event),
      );
    } catch (error) {
      this.logger.warn('Failed to publish product created event');
    }
  }

  async productUpdated(event: ProductUpdatedEvent) {
    try {
      this.logger.log(event, 'Product Updated Event');
      await firstValueFrom(
        this.searchEventsClient.emit('product.updated', event),
      );
    } catch (error) {
      this.logger.warn('Failed to publish product updated event');
    }
  }

  async productDeleted(event: ProductDeletedEvent) {
    try {
      this.logger.log(event, 'Product Deleted Event');
      await firstValueFrom(
        this.searchEventsClient.emit('product.deleted', event),
      );
    } catch (error) {
      this.logger.warn('Failed to publish product deleted event');
    }
  }
}
