import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class JoinKelasDto {
  @ApiProperty({ example: 'K7P3XA', description: 'Kode kelas dari bendahara' })
  @IsString()
  @IsNotEmpty({ message: 'Kode kelas wajib diisi' })
  @MaxLength(10)
  kodeKelas: string;
}
