import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { LaporanService } from './laporan.service';

@ApiTags('Laporan')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class LaporanController {
  constructor(private readonly laporanService: LaporanService) {}

  @Get('kelas/:kelasId/saldo')
  @ApiOperation({ summary: 'Ringkasan kas: total pemasukan, pengeluaran, dan sisa saldo' })
  saldo(@CurrentUser() user: AuthUser, @Param('kelasId', ParseUUIDPipe) kelasId: string) {
    return this.laporanService.saldo(user.id, kelasId);
  }

  @Get('iuran/:iuranId/belum-bayar')
  @ApiOperation({ summary: 'Daftar anggota yang belum melunasi sebuah iuran' })
  belumBayar(@CurrentUser() user: AuthUser, @Param('iuranId', ParseUUIDPipe) iuranId: string) {
    return this.laporanService.belumBayar(user.id, iuranId);
  }
}
