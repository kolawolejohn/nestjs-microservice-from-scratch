import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CurrentUser } from '../auth/current_user.decorator';
import type { UserContext } from '../auth/auth.types';
import { CreateProductDto } from 'apps/catalog/src/products/product.dto';
import { ProductStatus } from 'apps/catalog/src/products/product.schema';
import { mapRpcErrorToHttp } from '@app/rpc';
import { firstValueFrom, timeout } from 'rxjs';
import { AdminOnly } from '../auth/admin.decorator';
import { Public } from '../auth/public.decorator';
import { FileInterceptor } from '@nestjs/platform-express';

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
    @Inject('MEDIA_CLIENT') private readonly mediaClient: ClientProxy,
  ) {}

  @Post('products')
  @AdminOnly()
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fieldSize: 5 * 1024 * 1024,
      },
    }),
  )
  async createProduct(
    @CurrentUser() user: UserContext,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: CreateProductDto,
  ) {
    let imageUrl: string | undefined = undefined;
    let mediaId: string | undefined = undefined;

    if (file) {
      const base64 = file.buffer.toString('base64');
      try {
        const uploadResult = await firstValueFrom(
          this.mediaClient.send('media.uploadProductImage', {
            fileName: file.originalname,
            mimeType: file.mimetype,
            base64,
            uploadedByUserId: user.clerkUserId,
          }),
        );

        imageUrl = uploadResult.url;
        mediaId = uploadResult.mediaId;
      } catch (error) {
        mapRpcErrorToHttp(error);
      }
    }
    const payload = {
      ...body,
      imageUrl,
      createdByClerkUserId: user.clerkUserId,
    };

    try {
      const product: Product = await firstValueFrom(
        this.catalogClient.send('product.create', payload).pipe(timeout(5000)),
      );

      if (mediaId) {
        try {
          await firstValueFrom(
            this.mediaClient.send('media.attachToProduct', {
              mediaId,
              productId: String(product._id),
              attachedByUserId: user.clerkUserId,
            }),
          );
        } catch (error) {
          mapRpcErrorToHttp(error);
        }
      }

      return {
        ...(product as any),
        imageUrl: imageUrl ?? (product as any).imageUrl ?? '',
      } as Product;
    } catch (error) {
      mapRpcErrorToHttp(error);
    }
  }

  @Patch('products/:id')
  @AdminOnly()
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fieldSize: 5 * 1024 * 1024,
      },
    }),
  )
  async updateProduct(
    @Param('id') id: string,
    @CurrentUser() user: UserContext,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: Partial<CreateProductDto>,
  ) {
    let imageUrl: string | undefined = undefined;
    let mediaId: string | undefined = undefined;

    if (file) {
      const base64 = file.buffer.toString('base64');
      try {
        const uploadResult = await firstValueFrom(
          this.mediaClient.send('media.uploadProductImage', {
            fileName: file.originalname,
            mimeType: file.mimetype,
            base64,
            uploadedByUserId: user.clerkUserId,
          }),
        );

        imageUrl = uploadResult.url;
        mediaId = uploadResult.mediaId;
      } catch (error) {
        mapRpcErrorToHttp(error);
      }
    }

    const payload: any = {
      ...body,
    };

    if (typeof imageUrl !== 'undefined') {
      payload.imageUrl = imageUrl;
    }

    try {
      const product: Product = await firstValueFrom(
        this.catalogClient
          .send('product.update', {
            id,
            data: payload,
          })
          .pipe(timeout(5000)),
      );

      if (mediaId) {
        try {
          await firstValueFrom(
            this.mediaClient.send('media.deleteForProduct', {
              productId: String(product._id),
            }),
          );

          await firstValueFrom(
            this.mediaClient.send('media.attachToProduct', {
              mediaId,
              productId: String(product._id),
              attachedByUserId: user.clerkUserId,
            }),
          );
        } catch (error) {
          mapRpcErrorToHttp(error);
        }
      }

      return {
        ...(product as any),
        imageUrl: imageUrl ?? (product as any).imageUrl ?? '',
      } as Product;
    } catch (error) {
      mapRpcErrorToHttp(error);
    }
  }

  @Delete('products/:id')
  @AdminOnly()
  async deleteProduct(@Param('id') id: string) {
    try {
      const product: Product = await firstValueFrom(
        this.catalogClient
          .send('product.delete', {
            id,
          })
          .pipe(timeout(5000)),
      );

      await firstValueFrom(
        this.mediaClient.send('media.deleteForProduct', {
          productId: String(product._id),
        }),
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

  @Get('me/products')
  async getMyProducts(@CurrentUser() user: UserContext) {
    try {
      const products = await firstValueFrom(
        this.catalogClient
          .send('product.listByOwner', {
            clerkUserId: user.clerkUserId,
          })
          .pipe(timeout(2000)),
      );
      return products;
    } catch (error) {
      mapRpcErrorToHttp(error);
    }
  }
}
