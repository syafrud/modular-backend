import { Module } from '@nestjs/common';
import { BooksModule } from '../books/books.module.js';
import { MembersModule } from '../members/members.module.js';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';

/**
 * LoansModule — modul fitur Peminjaman.
 * imports BooksModule & MembersModule untuk memakai service yang mereka export.
 * LoansService tidak di-export karena tidak dibutuhkan modul lain.
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
