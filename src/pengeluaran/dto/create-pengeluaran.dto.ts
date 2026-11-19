import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePengeluaranDto {
  @ApiProperty({ example: 'Beli spidol dan penghapus' })
  @IsString()
  @IsNotEmpty({ message: 'Judul pengeluaran wajib diisi' })
  @MaxLength(150)
  judul: string;

  @ApiProperty({ example: 25000 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Jumlah harus berupa angka' })
  @Min(1, { message: 'Jumlah minimal 1' })
  @Max(1_000_000_000)
  jumlah: number;

  @ApiPropertyOptional({ example: '2026-11-19', description: 'Format YYYY-MM-DD. Default: hari ini.' })
  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal harus YYYY-MM-DD' })
  tanggal?: string;

  @ApiPropertyOptional({ example: 'Dibeli di koperasi sekolah' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  keterangan?: string;
}
