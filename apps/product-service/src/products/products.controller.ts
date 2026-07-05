import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PRODUCT_PATTERNS, StockMovement } from '@assignment/shared';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @MessagePattern(PRODUCT_PATTERNS.findByIds)
  findByIds(@Payload() ids: string[]) {
    return this.productsService.findByIds(ids);
  }

  @MessagePattern(PRODUCT_PATTERNS.reserveStock)
  reserveStock(@Payload() movements: StockMovement[]) {
    return this.productsService.reserveStock(movements);
  }

  @MessagePattern(PRODUCT_PATTERNS.releaseStock)
  releaseStock(@Payload() movements: StockMovement[]) {
    return this.productsService.releaseStock(movements);
  }
}
