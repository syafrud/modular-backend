import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { BooksService } from './books.service.js';
import type { Book, CreateBookDto } from './books.service.js';

/**
 * BooksController — lapisan HTTP untuk route /books.
 * Hanya menerima request dan meneruskannya ke BooksService.
 */
@Controller('books')
export class BooksController {
  // Dependency Injection: NestJS menyuntikkan instance BooksService
  constructor(private readonly booksService: BooksService) {}

  /** GET /books — daftar semua buku. */
  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  /** GET /books/:id — detail buku (400 bila id bukan angka, 404 bila tidak ada). */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Book {
    return this.booksService.findOne(id);
  }

  /** POST /books — tambah buku baru (201). */
  @Post()
  create(@Body() dto: CreateBookDto): Book {
    return this.booksService.create(dto);
  }
}
