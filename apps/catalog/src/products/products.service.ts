import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from './product.schema';
import { isValidObjectId, Model } from 'mongoose';
import {
  CreateProductDto,
  GetProductByIdDto,
  UpdateProductDto,
} from './product.dto';
import { rpcBadRequest, rpcNotFoundRequest } from '@app/rpc';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async createNewProduct(input: CreateProductDto) {
    const newlyCreatedProduct = await this.productModel.create(input);
    return newlyCreatedProduct;
  }

  async listProducts() {
    return await this.productModel.find().sort({ createdAt: -1 }).exec();
  }

  async listProductsByOwner(clerkUserId: string) {
    return await this.productModel
      .find({ createdByClerkUserId: clerkUserId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async getProductById(input: GetProductByIdDto) {
    if (!isValidObjectId(input.id)) {
      rpcBadRequest('invalid product ID');
    }

    const product = await this.productModel.findById(input.id).exec();

    if (!product) {
      rpcNotFoundRequest('product not found');
    }

    return product;
  }

  async updateProduct(id: string, input: UpdateProductDto) {
    if (!isValidObjectId(id)) {
      rpcBadRequest('invalid product ID');
    }

    const update: Partial<Product> = {};

    if (typeof input.name !== 'undefined') {
      update.name = input.name;
    }
    if (typeof input.description !== 'undefined') {
      update.description = input.description;
    }
    if (typeof input.price !== 'undefined') {
      update.price = input.price;
    }
    if (typeof input.status !== 'undefined') {
      update.status = input.status;
    }
    if (typeof input.imageUrl !== 'undefined') {
      update.imageUrl = input.imageUrl;
    }

    const updated = await this.productModel
      .findByIdAndUpdate(
        id,
        {
          $set: update,
        },
        { new: true },
      )
      .exec();

    if (!updated) {
      rpcNotFoundRequest('product not found');
    }

    return updated;
  }

  async deleteProduct(id: string) {
    if (!isValidObjectId(id)) {
      rpcBadRequest('invalid product ID');
    }

    const deleted = await this.productModel.findByIdAndDelete(id).exec();

    if (!deleted) {
      rpcNotFoundRequest('product not found');
    }

    return deleted;
  }
}
