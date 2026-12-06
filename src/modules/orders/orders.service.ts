import { Injectable, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { ProductsService } from '../products/products.service.js';
export interface Order {
 id: number;
 userId: number;
 productId: number;
 quantity: number;
 totalPrice: number;
}
@Injectable()
export class OrdersService {
 private orders: Order[] = [];
 // DI lintas modul: instance yang sama (singleton) dengan yang dipakai modul asal
 constructor(
 private readonly usersService: UsersService,
 private readonly productsService: ProductsService,
 ) {}
 findAll(): Order[] {
 return this.orders;
 }
 create(userId: number, productId: number, quantity: number): Order {
 // Validasi 1: kuantitas harus positif
 if (!Number.isInteger(quantity) || quantity <= 0) {
 throw new BadRequestException('Quantity harus bilangan bulat > 0');
 }
 // Validasi 2 & 3: user dan produk harus ada.
 // findOne melempar NotFoundException (404) otomatis bila tidak ada.
 this.usersService.findOne(userId);
 const product = this.productsService.findOne(productId);
 // Validasi 4: stok mencukupi
 if (product.stock < quantity) {
 throw new BadRequestException(
 `Stok tidak cukup. Tersedia: ${product.stock}, diminta: ${quantity}`,
 );
 }
 const order: Order = {
 id: this.orders.length + 1,
 userId,
 productId,
 quantity,
 totalPrice: product.price * quantity,
 };
 this.orders.push(order);
 return order;
 }
}