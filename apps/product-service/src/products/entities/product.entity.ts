import { ProductStatus } from '@assignment/shared';

export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  price: number;
  stock: number;
  category?: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}
