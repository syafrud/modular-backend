import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

/** Jenis keanggotaan perpustakaan. */
export enum MemberType {
  MAHASISWA = 'MAHASISWA',
  DOSEN = 'DOSEN',
  UMUM = 'UMUM',
}

/** Kontrak data Anggota. */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: MemberType;
}

/** Data yang dikirim klien untuk mendaftarkan anggota (id dibuat oleh server). */
export type CreateMemberDto = Omit<Member, 'id'>;

/**
 * MembersService — business logic domain Anggota.
 * Menyimpan data anggota di memori; dipakai LoansModule untuk memastikan
 * peminjam adalah anggota yang terdaftar.
 */
@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  private members: Member[] = [
    {
      id: 1,
      name: 'Andi Wijaya',
      email: 'andi@example.com',
      memberType: MemberType.MAHASISWA,
    },
    {
      id: 2,
      name: 'Siti Rahma',
      email: 'siti@example.com',
      memberType: MemberType.DOSEN,
    },
  ];

  /** Mengembalikan semua anggota. */
  findAll(): Member[] {
    return this.members;
  }

  /** Mengembalikan satu anggota; melempar 404 bila id tidak ada. */
  findOne(id: number): Member {
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      throw new NotFoundException(`Member dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /** Mendaftarkan anggota baru setelah memvalidasi isi body. */
  create(data: CreateMemberDto): Member {
    const { name, email, memberType } = data ?? ({} as CreateMemberDto);
    if (typeof name !== 'string' || name.trim() === '') {
      throw new BadRequestException('name wajib diisi (string)');
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+$/.test(email)) {
      throw new BadRequestException('email tidak valid');
    }
    const types = Object.values(MemberType);
    if (!types.includes(memberType)) {
      throw new BadRequestException(
        `memberType harus salah satu dari: ${types.join(', ')}`,
      );
    }

    const member: Member = {
      id: this.members.length + 1,
      name,
      email,
      memberType,
    };
    this.members.push(member);
    this.logger.log(`Member baru terdaftar: #${member.id} ${member.name}`);
    return member;
  }
}
