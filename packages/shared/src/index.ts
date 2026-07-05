export const PRODUCT_TCP_HOST = process.env.PRODUCT_TCP_HOST ?? '127.0.0.1';
export const PRODUCT_TCP_PORT = Number(process.env.PRODUCT_TCP_PORT ?? 4001);

export const PRODUCT_PATTERNS = {
  findByIds: 'products.findByIds',
  reserveStock: 'products.reserveStock',
  releaseStock: 'products.releaseStock'
} as const;

export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export interface ProductSnapshot {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category?: string;
  status: ProductStatus;
}

export interface OrderProductRequest {
  productId: string;
  quantity: number;
}

export interface StockMovement {
  productId: string;
  quantity: number;
}
