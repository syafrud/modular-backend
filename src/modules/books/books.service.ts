import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

/** Kontrak data Buku. */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/** Data yang dikirim klien untuk menambah buku (id dibuat oleh server). */
export type CreateBookDto = Omit<Book, 'id'>;

/**
 * BooksService — business logic domain Buku.
 *
 * Menyimpan data buku di memori dan menjadi satu-satunya tempat yang boleh
 * mengubah stok. Modul lain (Loans) mengubah stok lewat decreaseStock() dan
 * increaseStock(), bukan dengan mengubah objek Book secara langsung.
 */
@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  // Penyimpanan sementara di memori (database menyusul di pertemuan berikutnya)
  private books: Book[] = [
    {
      id: 1,
      title: 'Laskar Pelangi',
      author: 'Andrea Hirata',
      isbn: '9789793062792',
      stock: 3,
    },
    {
      id: 2,
      title: 'Bumi Manusia',
      author: 'Pramoedya Ananta Toer',
      isbn: '9789799731234',
      stock: 2,
    },
    {
      id: 3,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '9780132350884',
      stock: 0,
    },
  ];

  /** Mengembalikan semua buku. */
  findAll(): Book[] {
    return this.books;
  }

  /** Mengembalikan satu buku; melempar 404 bila id tidak ada. */
  findOne(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) {
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  /** Menambah buku baru setelah memvalidasi isi body. */
  create(data: CreateBookDto): Book {
    const { title, author, isbn, stock } = data ?? ({} as CreateBookDto);
    for (const [field, value] of Object.entries({ title, author, isbn })) {
      if (typeof value !== 'string' || value.trim() === '') {
        throw new BadRequestException(`${field} wajib diisi (string)`);
      }
    }
    if (!Number.isInteger(stock) || stock < 0) {
      throw new BadRequestException('stock harus bilangan bulat >= 0');
    }

    const book: Book = {
      id: this.books.length + 1,
      title,
      author,
      isbn,
      stock,
    };
    this.books.push(book);
    this.logger.log(`Buku baru ditambahkan: #${book.id} "${book.title}"`);
    return book;
  }

  /** Mengurangi stok 1 saat buku dipinjam; 400 bila stok habis. */
  decreaseStock(id: number): Book {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      throw new BadRequestException(`Stok buku "${book.title}" habis`);
    }
    book.stock -= 1;
    return book;
  }

  /** Menambah stok 1 saat buku dikembalikan. */
  increaseStock(id: number): Book {
    const book = this.findOne(id);
    book.stock += 1;
    return book;
  }
}
