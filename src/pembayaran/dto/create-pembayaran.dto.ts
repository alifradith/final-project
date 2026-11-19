import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePembayaranDto {
  @ApiProperty({ description: 'ID user anggota yang membayar' })
  @IsUUID('4', { message: 'userId harus berupa UUID yang valid' })
  userId: string;

  @ApiPropertyOptional({
    example: 5000,
    description: 'Jumlah yang dibayar. Jika kosong, dipakai nominal iuran.',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Jumlah harus berupa angka' })
  @Min(1, { message: 'Jumlah minimal 1' })
  @Max(1_000_000_000)
  jumlah?: number;

  @ApiPropertyOptional({ example: '2026-11-19', description: 'Format YYYY-MM-DD. Default: hari ini.' })
  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal harus YYYY-MM-DD' })
  tanggalBayar?: string;

  @ApiPropertyOptional({ example: 'Bayar lewat transfer' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;
}
