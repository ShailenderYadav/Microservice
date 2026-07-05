import { IsIn } from 'class-validator';
import { OrderStatus } from '../entities/order.entity';

export class UpdateOrderStatusDto {
  @IsIn(['CREATED', 'PAID', 'CANCELLED', 'FULFILLED'])
  status: OrderStatus;
}
