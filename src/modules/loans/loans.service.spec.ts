import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BooksService } from '../books/books.service.js';
import { LoansModule } from './loans.module.js';
import { LoansService } from './loans.service.js';

describe('LoansService', () => {
  let loans: LoansService;
  let books: BooksService;

  beforeEach(async () => {
    // Merakit LoansModule asli: membuktikan imports/exports & DI lintas modul bekerja
    const moduleRef = await Test.createTestingModule({
      imports: [LoansModule],
    }).compile();
    loans = moduleRef.get(LoansService);
    books = moduleRef.get(BooksService);
  });

  it('meminjam buku mengurangi stok, mengembalikan menambah stok', () => {
    const loan = loans.create({ bookId: 1, memberId: 1 });
    expect(loan).toMatchObject({
      id: 1,
      bookId: 1,
      memberId: 1,
      returnDate: null,
    });
    expect(books.findOne(1).stock).toBe(2);

    const returned = loans.returnBook(loan.id);
    expect(returned.returnDate).not.toBeNull();
    expect(books.findOne(1).stock).toBe(3);
  });

  it('menolak member/buku yang tidak ada (404) dan stok habis (400)', () => {
    expect(() => loans.create({ bookId: 1, memberId: 99 })).toThrow(
      NotFoundException,
    );
    expect(() => loans.create({ bookId: 99, memberId: 1 })).toThrow(
      NotFoundException,
    );
    expect(() => loans.create({ bookId: 3, memberId: 1 })).toThrow(
      BadRequestException,
    );
    expect(loans.findAll()).toHaveLength(0);
  });

  it('menolak id yang bukan bilangan bulat (400)', () => {
    expect(() =>
      loans.create({ bookId: '1' as unknown as number, memberId: 1 }),
    ).toThrow(BadRequestException);
  });

  it('membatasi maksimal 3 pinjaman aktif per member', () => {
    loans.create({ bookId: 1, memberId: 1 });
    loans.create({ bookId: 1, memberId: 1 });
    loans.create({ bookId: 2, memberId: 1 });
    expect(() => loans.create({ bookId: 2, memberId: 1 })).toThrow(
      /maksimal 3/,
    );
    expect(books.findOne(2).stock).toBe(1); // stok tidak berkurang saat ditolak

    loans.returnBook(1);
    expect(loans.findActiveByMember(1)).toHaveLength(2);
    expect(() => loans.create({ bookId: 2, memberId: 1 })).not.toThrow();
  });

  it('menolak pengembalian ganda (400) dan id tidak ada (404)', () => {
    const loan = loans.create({ bookId: 2, memberId: 2 });
    loans.returnBook(loan.id);
    expect(() => loans.returnBook(loan.id)).toThrow(BadRequestException);
    expect(() => loans.returnBook(99)).toThrow(NotFoundException);
    expect(books.findOne(2).stock).toBe(2);
  });
});
