import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import { Public } from '../auth/public.decorator';

@Controller('search')
export class SearchHttpController {
  constructor(
    @Inject('SEARCH_CLIENT') private readonly searchClient: ClientProxy,
  ) {}

  @Get()
  @Public()
  async search(@Query('q') q: string, @Query('limit') limit: string) {
    const results = await firstValueFrom(
      this.searchClient
        .send('product.query', {
          q,
          limit: limit ? parseInt(limit, 10) : 10,
        })
        .pipe(timeout(5000)),
    );
    return {
      q,
      count: Array.isArray(results) ? results.length : 0,
      results,
    };
  }
}
