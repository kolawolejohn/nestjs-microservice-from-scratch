import { Test, TestingModule } from '@nestjs/testing';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';

describe('MediaController', () => {
  let mediaController: MediaController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [MediaController],
      providers: [
        {
          provide: MediaService,
          useValue: {
            ping: jest.fn().mockReturnValue({
              ok: true,
              service: 'media',
              now: new Date().toISOString(),
            }),
          },
        },
      ],
    }).compile();

    mediaController = app.get<MediaController>(MediaController);
  });

  describe('ping', () => {
    it('should return a valid ping payload', () => {
      const result = mediaController.ping() as any;

      expect(result).toHaveProperty('ok', true);
      expect(result).toHaveProperty('service', 'media');
      expect(typeof result.now).toBe('string');
    });
  });
});
