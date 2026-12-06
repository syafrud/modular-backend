import { Module } from '@nestjs/common';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';

/**
 * MembersModule — modul fitur domain Anggota.
 * exports MembersService agar LoansModule dapat memvalidasi peminjam.
 */
@Module({
  controllers: [MembersController],
  providers: [MembersService],
  exports: [MembersService],
})
export class MembersModule {}
