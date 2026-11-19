import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pengeluaran } from '../entities/pengeluaran.entity';
import { KelasModule } from '../kelas/kelas.module';
import { PengeluaranController } from './pengeluaran.controller';
import { PengeluaranService } from './pengeluaran.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pengeluaran]), KelasModule],
  controllers: [PengeluaranController],
  providers: [PengeluaranService],
})
export class PengeluaranModule {}
