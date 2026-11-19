import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Iuran } from '../entities/iuran.entity';
import { Pembayaran } from '../entities/pembayaran.entity';
import { KelasModule } from '../kelas/kelas.module';
import { PembayaranController } from './pembayaran.controller';
import { PembayaranService } from './pembayaran.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pembayaran, Iuran]), KelasModule],
  controllers: [PembayaranController],
  providers: [PembayaranService],
})
export class PembayaranModule {}
