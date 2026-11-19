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
import { CreateKelasDto } from './dto/create-kelas.dto';
import { JoinKelasDto } from './dto/join-kelas.dto';
import { UpdateKelasDto } from './dto/update-kelas.dto';
import { KelasService } from './kelas.service';

@ApiTags('Kelas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('kelas')
export class KelasController {
  constructor(private readonly kelasService: KelasService) {}

  @Post()
  @ApiOperation({ summary: 'Buat kelas baru (pembuat otomatis menjadi bendahara)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateKelasDto) {
    return this.kelasService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Daftar kelas yang saya ikuti' })
  findAll(@CurrentUser() user: AuthUser) {
    return this.kelasService.findAll(user.id);
  }

  @Post('join')
  @ApiOperation({ summary: 'Bergabung ke kelas memakai kode kelas' })
  join(@CurrentUser() user: AuthUser, @Body() dto: JoinKelasDto) {
    return this.kelasService.join(user.id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail kelas' })
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.kelasService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Ubah data kelas (bendahara)' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateKelasDto,
  ) {
    return this.kelasService.update(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus kelas beserta seluruh datanya (bendahara)' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.kelasService.remove(user.id, id);
  }

  @Get(':id/anggota')
  @ApiOperation({ summary: 'Daftar anggota kelas' })
  listAnggota(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.kelasService.listAnggota(user.id, id);
  }

  @Delete(':id/anggota/:userId')
  @ApiOperation({ summary: 'Keluarkan anggota dari kelas (bendahara)' })
  removeAnggota(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.kelasService.removeAnggota(user.id, id, userId);
  }
}
