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

export class CreateIuranDto {
  @ApiProperty({ example: 'Kas Minggu 3 November' })
  @IsString()
  @IsNotEmpty({ message: 'Judul iuran wajib diisi' })
  @MaxLength(150)
  judul: string;

  @ApiProperty({ example: 5000, description: 'Nominal per anggota (Rupiah)' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nominal harus berupa angka' })
  @Min(1, { message: 'Nominal minimal 1' })
  @Max(1_000_000_000)
  nominal: number;

  @ApiPropertyOptional({ example: '2026-11-25', description: 'Format YYYY-MM-DD' })
  @IsOptional()
  @IsDateString({}, { message: 'Format jatuh tempo harus YYYY-MM-DD' })
  jatuhTempo?: string;
}
