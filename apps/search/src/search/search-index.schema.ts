import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SearchProductStatus = 'DRAFT' | 'ACTIVE';

export type SearchProductDocument = HydratedDocument<SearchProduct>;

@Schema({ timestamps: true })
export class SearchProduct {
  @Prop({ required: true, unique: true })
  productId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  normalizedText: string;

  @Prop({ required: true, type: String, enum: ['DRAFT', 'ACTIVE'] })
  status: SearchProductStatus;

  @Prop({ required: true })
  price: number;
}

export const SearchProductSchema = SchemaFactory.createForClass(SearchProduct);
