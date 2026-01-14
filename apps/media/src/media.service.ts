import { Injectable } from '@nestjs/common';
import { initCloudinary } from './cloudinary/cloudinary.client';
import { InjectModel } from '@nestjs/mongoose';
import { Media, MediaDocument } from './media/media.schema';
import { Model } from 'mongoose';
import { AttachToProductDto, UploadProductImageDto } from './media/media.dto';
import { rpcBadRequest, rpcNotFoundRequest } from '@app/rpc';
import { UploadApiResponse } from 'cloudinary';

@Injectable()
export class MediaService {
  private readonly cloudinary = initCloudinary();

  constructor(
    @InjectModel(Media.name)
    private readonly mediaModel: Model<MediaDocument>,
  ) {}

  async uploadProductImage(input: UploadProductImageDto) {
    if (!input.base64) {
      rpcBadRequest('Images base64 is required');
    }
    if (!input.mimeType.startsWith('image/')) {
      rpcBadRequest('Only images are allowed for now');
    }

    const buffer = Buffer.from(input.base64, 'base64');

    if (!buffer.length) {
      rpcBadRequest('Invalid image data');
    }

    const uploadResult = await new Promise<UploadApiResponse | undefined>(
      (resolve, reject) => {
        const stream = this.cloudinary.uploader.upload_stream(
          {
            folder: 'nestjs-microservice/products',
            resource_type: 'image',
          },
          (err, result) => {
            if (err) {
              reject(err);
              return;
            }
            resolve(result);
          },
        );

        stream.end(buffer);
      },
    );

    const url = uploadResult?.secure_url || uploadResult?.url;
    const publicId = uploadResult?.public_id;

    if (!url || !publicId) {
      rpcBadRequest('Cloudinary upload did not return proper response');
    }

    const mediaDoc = await this.mediaModel.create({
      url,
      publicId,
      uploadedByUserId: input.uploadedByUserId,
      productId: undefined,
    });

    return {
      mediaId: String(mediaDoc._id),
      url: mediaDoc.url,
    };
  }

  async attachToProduct(input: AttachToProductDto) {
    const updated = await this.mediaModel
      .findByIdAndUpdate(
        input.mediaId,
        {
          $set: {
            productId: input.productId,
          },
        },
        { new: true },
      )
      .exec();

    if (!updated) {
      rpcNotFoundRequest('Media not found');
    }

    return {
      mediaId: String(updated._id),
      productId: updated.productId,
      url: updated.url,
      publicId: updated.publicId,
    };
  }

  async deleteForProduct(input: { productId: string }) {
    const docs = await this.mediaModel
      .find({
        productId: input.productId,
      })
      .exec();

    for (const doc of docs) {
      if (doc.publicId) {
        try {
          await this.cloudinary.uploader.destroy(doc.publicId);
        } catch (e) {}
      }

      await this.mediaModel.deleteOne({ _id: doc._id }).exec();
    }

    return {
      deletedCount: docs.length,
      productId: input.productId,
    };
  }

  ping(): {} {
    return { ok: true, service: 'media', now: new Date().toISOString() };
  }
}
