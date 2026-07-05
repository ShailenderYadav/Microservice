import { BadRequestException, Inject, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { firstValueFrom, timeout } from 'rxjs';
import { PRODUCT_PATTERNS, ProductSnapshot, StockMovement } from '@assignment/shared';
import { JsonStore } from '../common/json-store';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderStatus, OrderWithProducts } from './entities/order.entity';

@Injectable()
export class OrdersService {
  private readonly store = new JsonStore<Order>(join(process.cwd(), 'data', 'orders.json'));

  constructor(@Inject('PRODUCT_SERVICE') private readonly productClient: ClientProxy) {}

  async create(dto: CreateOrderDto): Promise<Order> {
    const movements = this.mergeDuplicateItems(
      dto.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    );

    const reservedProducts = await this.reserveStock(movements);
    const reservedById = new Map(reservedProducts.map((product) => [product.id, product]));
    const now = new Date().toISOString();
    const items = movements.map((item) => {
      const product = reservedById.get(item.productId);
      if (!product) {
        throw new BadRequestException(`Product ${item.productId} could not be reserved.`);
      }

      return {
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
        productName: product.name,
        sku: product.sku
      };
    });

    const order: Order = {
      id: randomUUID(),
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      items,
      totalAmount: items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
      status: 'CREATED',
      createdAt: now,
      updatedAt: now
    };

    const orders = await this.store.findAll();
    await this.store.saveAll([...orders, order]);
    return order;
  }

  async findAllWithProducts(): Promise<OrderWithProducts[]> {
    const orders = await this.store.findAll();
    const productIds = [...new Set(orders.flatMap((order) => order.items.map((item) => item.productId)))];
    const products = await this.findProducts(productIds);
    return orders.map((order) => this.attachProducts(order, products));
  }

  async findOneWithProducts(id: string): Promise<OrderWithProducts> {
    const order = await this.findOne(id);
    const products = await this.findProducts(order.items.map((item) => item.productId));
    return this.attachProducts(order, products);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const orders = await this.store.findAll();
    const orderIndex = orders.findIndex((order) => order.id === id);
    if (orderIndex === -1) {
      throw new NotFoundException('Order not found.');
    }

    const order = orders[orderIndex];
    if (order.status === 'CANCELLED' && status !== 'CANCELLED') {
      throw new BadRequestException('Cancelled orders cannot be reopened.');
    }

    if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
      await this.releaseStock(
        order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      );
    }

    const updatedOrder = {
      ...order,
      status,
      updatedAt: new Date().toISOString()
    };

    orders[orderIndex] = updatedOrder;
    await this.store.saveAll(orders);
    return updatedOrder;
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    const orders = await this.store.findAll();
    const order = orders.find((item) => item.id === id);
    if (!order) {
      throw new NotFoundException('Order not found.');
    }

    if (order.status !== 'CANCELLED') {
      await this.releaseStock(
        order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      );
    }

    await this.store.saveAll(orders.filter((item) => item.id !== id));
    return { id, deleted: true };
  }

  private async findOne(id: string): Promise<Order> {
    const order = (await this.store.findAll()).find((item) => item.id === id);
    if (!order) {
      throw new NotFoundException('Order not found.');
    }
    return order;
  }

  private attachProducts(order: Order, products: ProductSnapshot[]): OrderWithProducts {
    const productIds = new Set(order.items.map((item) => item.productId));
    return {
      ...order,
      products: products.filter((product) => productIds.has(product.id))
    };
  }

  private mergeDuplicateItems(items: StockMovement[]): StockMovement[] {
    const merged = new Map<string, number>();
    for (const item of items) {
      merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity);
    }

    return [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity }));
  }

  private async findProducts(productIds: string[]): Promise<ProductSnapshot[]> {
    if (!productIds.length) {
      return [];
    }

    return this.callProductService<ProductSnapshot[]>(PRODUCT_PATTERNS.findByIds, productIds);
  }

  private async reserveStock(movements: StockMovement[]): Promise<ProductSnapshot[]> {
    return this.callProductService<ProductSnapshot[]>(PRODUCT_PATTERNS.reserveStock, movements);
  }

  private async releaseStock(movements: StockMovement[]): Promise<ProductSnapshot[]> {
    return this.callProductService<ProductSnapshot[]>(PRODUCT_PATTERNS.releaseStock, movements);
  }

  private async callProductService<T>(pattern: string, payload: unknown): Promise<T> {
    try {
      return await firstValueFrom(this.productClient.send<T>(pattern, payload).pipe(timeout(4000)));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Product service is unavailable.';
      throw new ServiceUnavailableException(message);
    }
  }
}
