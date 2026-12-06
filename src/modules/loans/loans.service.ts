import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { MembersService } from '../members/members.service.js';

/** Kontrak data Peminjaman. returnDate bernilai null selama buku belum dikembalikan. */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string; // format YYYY-MM-DD
  returnDate: string | null; // format YYYY-MM-DD, null = masih dipinjam
}

/** Body request pembuatan peminjaman. */
export interface CreateLoanDto {
  bookId: number;
  memberId: number;
}

/** Batas buku yang boleh dipinjam seorang anggota secara bersamaan. */
export const MAX_ACTIVE_LOANS = 3;

const today = (): string => new Date().toISOString().slice(0, 10);

/**
 * LoansService — business logic Peminjaman.
 *
 * Bergantung pada BooksService dan MembersService dari modul lain. Keduanya
 * disuntikkan lewat constructor oleh DI container NestJS (bukan `new`), sehingga
 * instance yang dipakai sama (singleton) dengan yang dipakai BooksController dan
 * MembersController.
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private loans: Loan[] = [];

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /** Mengembalikan semua peminjaman (aktif maupun sudah dikembalikan). */
  findAll(): Loan[] {
    return this.loans;
  }

  /** Daftar peminjaman aktif milik satu anggota; 404 bila anggota tidak ada. */
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId);
    return this.loans.filter(
      (l) => l.memberId === memberId && l.returnDate === null,
    );
  }

  /**
   * Membuat peminjaman baru. Urutan validasi:
   * 1. bookId & memberId bilangan bulat         → 400
   * 2. anggota terdaftar (MembersService)        → 404
   * 3. buku terdaftar (BooksService)             → 404
   * 4. pinjaman aktif anggota < MAX_ACTIVE_LOANS → 400
   * 5. stok buku > 0, lalu stok dikurangi 1      → 400
   */
  create(dto: CreateLoanDto): Loan {
    const { bookId, memberId } = dto ?? ({} as CreateLoanDto);
    if (!Number.isInteger(bookId) || !Number.isInteger(memberId)) {
      throw new BadRequestException('bookId dan memberId harus bilangan bulat');
    }

    const member = this.membersService.findOne(memberId);
    const book = this.booksService.findOne(bookId);

    const active = this.findActiveByMember(memberId).length;
    if (active >= MAX_ACTIVE_LOANS) {
      throw new BadRequestException(
        `Member ${member.name} sudah meminjam ${active} buku (maksimal ${MAX_ACTIVE_LOANS})`,
      );
    }

    this.booksService.decreaseStock(bookId);

    const loan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: today(),
      returnDate: null,
    };
    this.loans.push(loan);
    this.logger.log(
      `Peminjaman #${loan.id}: "${book.title}" oleh ${member.name}`,
    );
    return loan;
  }

  /** Mengembalikan buku: isi returnDate dan tambah stok. 404 bila tidak ada, 400 bila sudah kembali. */
  returnBook(id: number): Loan {
    const loan = this.loans.find((l) => l.id === id);
    if (!loan) {
      throw new NotFoundException(`Peminjaman dengan id ${id} tidak ditemukan`);
    }
    if (loan.returnDate !== null) {
      throw new BadRequestException(
        `Peminjaman #${id} sudah dikembalikan pada ${loan.returnDate}`,
      );
    }

    this.booksService.increaseStock(loan.bookId);
    loan.returnDate = today();
    this.logger.log(`Peminjaman #${loan.id} dikembalikan`);
    return loan;
  }
}
