import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Kelas } from '../entities/kelas.entity';
import { KelasAnggota } from '../entities/kelas-anggota.entity';
import { KelasAccessService } from './kelas-access.service';
import { KelasController } from './kelas.controller';
import { KelasService } from './kelas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Kelas, KelasAnggota])],
  controllers: [KelasController],
  providers: [KelasService, KelasAccessService],
  // Diekspor agar modul lain (iuran, pembayaran, dst.) bisa memakai aturan hak akses yang sama
  exports: [KelasAccessService],
})
export class KelasModule {}
