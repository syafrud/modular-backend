import { Module } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { ProductsController } from './products.controller.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService], // akan dipakai OrdersModule pada Langkah 7
})
export class ProductsModule {}
