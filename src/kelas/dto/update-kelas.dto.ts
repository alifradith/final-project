import { PartialType } from '@nestjs/swagger';
import { CreateKelasDto } from './create-kelas.dto';

// PartialType: semua field jadi opsional (untuk PATCH), validasinya tetap diwarisi.
export class UpdateKelasDto extends PartialType(CreateKelasDto) {}
