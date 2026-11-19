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
import { CreateIuranDto } from './dto/create-iuran.dto';
import { UpdateIuranDto } from './dto/update-iuran.dto';
import { IuranService } from './iuran.service';

@ApiTags('Iuran')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class IuranController {
  constructor(private readonly iuranService: IuranService) {}

  @Post('kelas/:kelasId/iuran')
  @ApiOperation({ summary: 'Buat iuran/tagihan baru di sebuah kelas (bendahara)' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('kelasId', ParseUUIDPipe) kelasId: string,
    @Body() dto: CreateIuranDto,
  ) {
    return this.iuranService.create(user.id, kelasId, dto);
  }

  @Get('kelas/:kelasId/iuran')
  @ApiOperation({ summary: 'Daftar iuran di sebuah kelas' })
  findAll(@CurrentUser() user: AuthUser, @Param('kelasId', ParseUUIDPipe) kelasId: string) {
    return this.iuranService.findAll(user.id, kelasId);
  }

  @Get('iuran/:id')
  @ApiOperation({ summary: 'Detail iuran' })
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.iuranService.findOne(user.id, id);
  }

  @Patch('iuran/:id')
  @ApiOperation({ summary: 'Ubah iuran (bendahara)' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateIuranDto,
  ) {
    return this.iuranService.update(user.id, id, dto);
  }

  @Delete('iuran/:id')
  @ApiOperation({ summary: 'Hapus iuran beserta pembayarannya (bendahara)' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.iuranService.remove(user.id, id);
  }
}
