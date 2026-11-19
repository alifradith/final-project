import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Iuran } from '../entities/iuran.entity';
import { KelasAnggota } from '../entities/kelas-anggota.entity';
import { Pembayaran } from '../entities/pembayaran.entity';
import { Pengeluaran } from '../entities/pengeluaran.entity';
import { KelasModule } from '../kelas/kelas.module';
import { LaporanController } from './laporan.controller';
import { LaporanService } from './laporan.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pembayaran, Pengeluaran, Iuran, KelasAnggota]), KelasModule],
  controllers: [LaporanController],
  providers: [LaporanService],
})
export class LaporanModule {}
