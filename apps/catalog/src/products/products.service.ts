import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from './product.schema';
import { isValidObjectId, Model } from 'mongoose';
import { CreateProductDto, GetProductByIdDto } from './product.dto';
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
}
