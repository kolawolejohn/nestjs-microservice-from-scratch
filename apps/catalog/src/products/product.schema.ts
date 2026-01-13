import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

export enum ProductStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
}

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop({
    required: false,
    enum: Object.values(ProductStatus),
    default: ProductStatus.DRAFT,
  })
  status?: ProductStatus;

  @Prop({ required: false })
  imageUrl?: string;

  @Prop({ required: true })
  createdByClerkUserId: string;
}

export const ProdutSchema = SchemaFactory.createForClass(Product);
