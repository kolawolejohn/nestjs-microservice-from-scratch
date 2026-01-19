import { Test, TestingModule } from '@nestjs/testing';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

describe('SearchController', () => {
  let searchController: SearchController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [SearchController],
      providers: [
        {
          provide: SearchService,
          useValue: {
            ping: jest.fn().mockReturnValue({
              ok: true,
              service: 'search',
              now: new Date().toISOString(),
            }),
          },
        },
      ],
    }).compile();

    searchController = app.get<SearchController>(SearchController);
  });

  describe('ping', () => {
    it('should return a valid ping payload', async () => {
      const context = {
        getChannelRef: jest.fn().mockReturnValue({
          ack: jest.fn(),
        }),
        getMessage: jest.fn().mockReturnValue({}),
      } as any;

      const result = (await searchController.ping(context)) as any;

      expect(result).toHaveProperty('ok', true);
      expect(result).toHaveProperty('service', 'search');
      expect(typeof result.now).toBe('string');
      expect(context.getChannelRef().ack).toHaveBeenCalled();
    });
  });
});
