import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { join } from 'path';
import { ProductSnapshot, StockMovement } from '@assignment/shared';
import { JsonStore } from '../common/json-store';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  private readonly store = new JsonStore<Product>(join(process.cwd(), 'data', 'products.json'));

  async create(dto: CreateProductDto): Promise<Product> {
    const products = await this.store.findAll();
    if (products.some((product) => product.sku.toLowerCase() === dto.sku.toLowerCase())) {
      throw new BadRequestException('A product with this SKU already exists.');
    }

    const now = new Date().toISOString();
    const product: Product = {
      id: randomUUID(),
      ...dto,
      status: dto.status ?? 'ACTIVE',
      createdAt: now,
      updatedAt: now
    };

    await this.store.saveAll([...products, product]);
    return product;
  }

  async findAll(): Promise<Product[]> {
    return this.store.findAll();
  }

  async findOne(id: string): Promise<Product> {
    const product = (await this.store.findAll()).find((item) => item.id === id);
    if (!product) {
      throw new NotFoundException('Product not found.');
    }
    return product;
  }

  async findByIds(ids: string[]): Promise<ProductSnapshot[]> {
    const wantedIds = new Set(ids);
    return (await this.store.findAll())
      .filter((product) => wantedIds.has(product.id))
      .map(({ id, name, sku, price, stock, category, status }) => ({
        id,
        name,
        sku,
        price,
        stock,
        category,
        status
      }));
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const products = await this.store.findAll();
    const productIndex = products.findIndex((item) => item.id === id);
    if (productIndex === -1) {
      throw new NotFoundException('Product not found.');
    }

    if (
      dto.sku &&
      products.some((product) => product.id !== id && product.sku.toLowerCase() === dto.sku?.toLowerCase())
    ) {
      throw new BadRequestException('A product with this SKU already exists.');
    }

    const updatedProduct: Product = {
      ...products[productIndex],
      ...dto,
      updatedAt: new Date().toISOString()
    };

    products[productIndex] = updatedProduct;
    await this.store.saveAll(products);
    return updatedProduct;
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    const products = await this.store.findAll();
    const nextProducts = products.filter((product) => product.id !== id);
    if (nextProducts.length === products.length) {
      throw new NotFoundException('Product not found.');
    }

    await this.store.saveAll(nextProducts);
    return { id, deleted: true };
  }

  async reserveStock(movements: StockMovement[]): Promise<ProductSnapshot[]> {
    const products = await this.store.findAll();
    const updatedProducts = products.map((product) => ({ ...product }));

    for (const movement of movements) {
      const product = updatedProducts.find((item) => item.id === movement.productId);
      if (!product) {
        throw new NotFoundException(`Product ${movement.productId} not found.`);
      }
      if (product.status !== 'ACTIVE') {
        throw new BadRequestException(`${product.name} is not available for ordering.`);
      }
      if (product.stock < movement.quantity) {
        throw new BadRequestException(`${product.name} has only ${product.stock} item(s) available.`);
      }
      product.stock -= movement.quantity;
      product.updatedAt = new Date().toISOString();
    }

    await this.store.saveAll(updatedProducts);
    return this.findByIds(movements.map((movement) => movement.productId));
  }

  async releaseStock(movements: StockMovement[]): Promise<ProductSnapshot[]> {
    const products = await this.store.findAll();
    for (const movement of movements) {
      const product = products.find((item) => item.id === movement.productId);
      if (product) {
        product.stock += movement.quantity;
        product.updatedAt = new Date().toISOString();
      }
    }

    await this.store.saveAll(products);
    return this.findByIds(movements.map((movement) => movement.productId));
  }
}
