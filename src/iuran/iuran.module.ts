import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Iuran } from '../entities/iuran.entity';
import { KelasModule } from '../kelas/kelas.module';
import { IuranController } from './iuran.controller';
import { IuranService } from './iuran.service';

@Module({
  imports: [TypeOrmModule.forFeature([Iuran]), KelasModule],
  controllers: [IuranController],
  providers: [IuranService],
})
export class IuranModule {}
