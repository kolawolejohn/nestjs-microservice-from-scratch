// events will be public contracts between services
//small and stable
export type ProductCreatedEvent = {
  productId: string;
  name: string;
  description: string;
  status: 'DRAFT' | 'ACTIVE';
  price: number;
  imageUrl?: string;
  createdByClerkUserId: string;
};

export type ProductUpdatedEvent = Partial<ProductCreatedEvent> & {
  productId: string;
};

export type ProductDeletedEvent = {
  productId: string;
};
