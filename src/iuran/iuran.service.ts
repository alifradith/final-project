import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Iuran } from '../entities/iuran.entity';
import { KelasAccessService } from '../kelas/kelas-access.service';
import { CreateIuranDto } from './dto/create-iuran.dto';
import { UpdateIuranDto } from './dto/update-iuran.dto';

@Injectable()
export class IuranService {
  constructor(
    @InjectRepository(Iuran) private readonly iuranRepo: Repository<Iuran>,
    private readonly access: KelasAccessService,
  ) {}

  private async getOrFail(id: string): Promise<Iuran> {
    const iuran = await this.iuranRepo.findOneBy({ id });
    if (!iuran) throw new NotFoundException('Iuran tidak ditemukan');
    return iuran;
  }

  async create(userId: string, kelasId: string, dto: CreateIuranDto) {
    await this.access.assertBendahara(userId, kelasId);
    return this.iuranRepo.save(
      this.iuranRepo.create({
        kelasId,
        judul: dto.judul,
        nominal: dto.nominal,
        jatuhTempo: dto.jatuhTempo ?? null,
      }),
    );
  }

  async findAll(userId: string, kelasId: string) {
    await this.access.assertMember(userId, kelasId);
    return this.iuranRepo.find({ where: { kelasId }, order: { createdAt: 'DESC' } });
  }

  async findOne(userId: string, id: string) {
    const iuran = await this.getOrFail(id);
    await this.access.assertMember(userId, iuran.kelasId);
    return iuran;
  }

  async update(userId: string, id: string, dto: UpdateIuranDto) {
    const iuran = await this.getOrFail(id);
    await this.access.assertBendahara(userId, iuran.kelasId);
    Object.assign(iuran, dto);
    return this.iuranRepo.save(iuran);
  }

  async remove(userId: string, id: string) {
    const iuran = await this.getOrFail(id);
    await this.access.assertBendahara(userId, iuran.kelasId);
    await this.iuranRepo.delete({ id });
    return { message: 'Iuran berhasil dihapus' };
  }
}
