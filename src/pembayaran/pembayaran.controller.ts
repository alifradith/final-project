import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { CreatePembayaranDto } from './dto/create-pembayaran.dto';
import { PembayaranService } from './pembayaran.service';

@ApiTags('Pembayaran')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class PembayaranController {
  constructor(private readonly pembayaranService: PembayaranService) {}

  @Post('iuran/:iuranId/pembayaran')
  @ApiOperation({ summary: 'Catat pembayaran seorang anggota untuk sebuah iuran (bendahara)' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('iuranId', ParseUUIDPipe) iuranId: string,
    @Body() dto: CreatePembayaranDto,
  ) {
    return this.pembayaranService.create(user.id, iuranId, dto);
  }

  @Get('iuran/:iuranId/pembayaran')
  @ApiOperation({ summary: 'Daftar pembayaran untuk sebuah iuran' })
  findAll(@CurrentUser() user: AuthUser, @Param('iuranId', ParseUUIDPipe) iuranId: string) {
    return this.pembayaranService.findAll(user.id, iuranId);
  }

  @Delete('pembayaran/:id')
  @ApiOperation({ summary: 'Hapus catatan pembayaran (bendahara)' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.pembayaranService.remove(user.id, id);
  }
}
