import { Controller, Get } from '@nestjs/common';
import { MediaService } from './media.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  AttachToProductDto,
  DeleteProductMediaDto,
  UploadProductImageDto,
} from './media/media.dto';

@Controller()
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @MessagePattern('media.uploadProductImage')
  async uploadProductImage(@Payload() payload: UploadProductImageDto) {
    return this.mediaService.uploadProductImage(payload);
  }

  @MessagePattern('media.attachToProduct')
  async attachToProduct(@Payload() payload: AttachToProductDto) {
    return this.mediaService.attachToProduct(payload);
  }

  @MessagePattern('media.deleteForProduct')
  async deleteForProduct(@Payload() payload: DeleteProductMediaDto) {
    return this.mediaService.deleteForProduct(payload);
  }

  @MessagePattern('service.ping')
  ping(): {} {
    return this.mediaService.ping();
  }
}
