import { ProductSnapshot } from '@assignment/shared';

export type OrderStatus = 'CREATED' | 'PAID' | 'CANCELLED' | 'FULFILLED';

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  productName: string;
  sku: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderWithProducts extends Order {
  products: ProductSnapshot[];
}
