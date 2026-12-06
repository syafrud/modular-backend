import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { LoansService } from './loans.service.js';
import type { CreateLoanDto, Loan } from './loans.service.js';

/**
 * LoansController — lapisan HTTP untuk route /loans.
 */
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  /** GET /loans — semua peminjaman. */
  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  /** GET /loans/member/:memberId — peminjaman aktif milik satu anggota. */
  @Get('member/:memberId')
  findActiveByMember(
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  /** POST /loans — pinjam buku (201). Body: { bookId, memberId }. */
  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto);
  }

  /** PATCH /loans/:id/return — kembalikan buku, stok bertambah lagi (200). */
  @Patch(':id/return')
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}
