import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { MembersService } from './members.service.js';
import type { CreateMemberDto, Member } from './members.service.js';

/**
 * MembersController — lapisan HTTP untuk route /members.
 */
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  /** GET /members — daftar semua anggota. */
  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  /** GET /members/:id — detail anggota (400 bila id bukan angka, 404 bila tidak ada). */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  /** POST /members — daftarkan anggota baru (201). */
  @Post()
  create(@Body() dto: CreateMemberDto): Member {
    return this.membersService.create(dto);
  }
}
