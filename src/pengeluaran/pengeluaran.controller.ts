import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { CreatePengeluaranDto } from './dto/create-pengeluaran.dto';
import { UpdatePengeluaranDto } from './dto/update-pengeluaran.dto';
import { PengeluaranService } from './pengeluaran.service';

@ApiTags('Pengeluaran')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class PengeluaranController {
  constructor(private readonly pengeluaranService: PengeluaranService) {}

  @Post('kelas/:kelasId/pengeluaran')
  @ApiOperation({ summary: 'Catat pengeluaran kas (bendahara)' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('kelasId', ParseUUIDPipe) kelasId: string,
    @Body() dto: CreatePengeluaranDto,
  ) {
    return this.pengeluaranService.create(user.id, kelasId, dto);
  }

  @Get('kelas/:kelasId/pengeluaran')
  @ApiOperation({ summary: 'Daftar pengeluaran kas sebuah kelas' })
  findAll(@CurrentUser() user: AuthUser, @Param('kelasId', ParseUUIDPipe) kelasId: string) {
    return this.pengeluaranService.findAll(user.id, kelasId);
  }

  @Patch('pengeluaran/:id')
  @ApiOperation({ summary: 'Ubah catatan pengeluaran (bendahara)' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePengeluaranDto,
  ) {
    return this.pengeluaranService.update(user.id, id, dto);
  }

  @Delete('pengeluaran/:id')
  @ApiOperation({ summary: 'Hapus catatan pengeluaran (bendahara)' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.pengeluaranService.remove(user.id, id);
  }
}
