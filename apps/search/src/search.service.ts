import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  SearchProduct,
  SearchProductDocument,
} from './search/search-index.schema';

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(SearchProduct.name)
    private readonly searchProductModel: Model<SearchProductDocument>,
  ) {}

  normalizeText(input: { name: string; description: string }) {
    return `${input.name} ${input.description}`.toLowerCase();
  }

  async upsertFromCatalogEvent(input: {
    productId: string;
    name: string;
    description: string;
    status: 'DRAFT' | 'ACTIVE';
    price: number;
  }) {
    const normalizedText = this.normalizeText({
      name: input.name,
      description: input.description,
    });

    await this.searchProductModel.findOneAndUpdate(
      {
        productId: input.productId,
      },
      {
        $set: {
          name: input.name,
          normalizedText,
          status: input.status,
          price: input.price,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  async deleteProduct(productId: string) {
    await this.searchProductModel.deleteOne({ productId }).exec();
  }

  async query(input: { q?: string; limit?: number }) {
    const q = (input.q ?? '').trim().toLowerCase();

    if (!q) return [];

    const limit = Math.min(Math.max(input.limit ?? 10, 1), 20);
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    return await this.searchProductModel
      .find({
        normalizedText: { $regex: regex },
        status: 'ACTIVE',
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  ping(): {} {
    return { ok: true, service: 'search', now: new Date().toISOString() };
  }
}
