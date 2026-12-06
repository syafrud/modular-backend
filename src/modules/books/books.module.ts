import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

/**
 * BooksModule — modul fitur domain Buku.
 * exports BooksService agar LoansModule dapat memeriksa dan mengubah stok buku.
 */
@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
