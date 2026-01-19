import { Controller, Get } from '@nestjs/common';
import { SearchService } from './search.service';
import {
  Ctx,
  EventPattern,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { SearchQueryDto } from './search/search-query.dto';

@Controller()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @MessagePattern('product.query')
  async query(@Payload() payload: SearchQueryDto, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    channel.ack(originalMsg);

    return this.searchService.query({
      q: payload.q ?? '',
      limit: payload.limit,
    });
  }

  @EventPattern('product.created')
  async productCreated(@Payload() data: any, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      await this.searchService.upsertFromCatalogEvent(data);
      channel.ack(originalMsg);
    } catch (e) {
      // In a real app, you might nack or dead-letter depending on the error
      // channel.nack(originalMsg);
    }
  }

  @EventPattern('product.updated')
  async productUpdated(@Payload() data: any, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      await this.searchService.upsertFromCatalogEvent(data);
      channel.ack(originalMsg);
    } catch (e) {
      // channel.nack(originalMsg);
    }
  }

  @EventPattern('product.deleted')
  async productDeleted(@Payload() data: any, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      await this.searchService.deleteProduct(data.productId);
      channel.ack(originalMsg);
    } catch (e) {
      // channel.nack(originalMsg);
    }
  }

  @MessagePattern('service.ping')
  async ping(@Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    channel.ack(originalMsg);

    return this.searchService.ping();
  }
}
