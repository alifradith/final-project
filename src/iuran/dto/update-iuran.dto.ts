import { PartialType } from '@nestjs/swagger';
import { CreateIuranDto } from './create-iuran.dto';

export class UpdateIuranDto extends PartialType(CreateIuranDto) {}
