import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pengeluaran } from '../entities/pengeluaran.entity';
import { KelasAccessService } from '../kelas/kelas-access.service';
import { CreatePengeluaranDto } from './dto/create-pengeluaran.dto';
import { UpdatePengeluaranDto } from './dto/update-pengeluaran.dto';

@Injectable()
export class PengeluaranService {
  constructor(
    @InjectRepository(Pengeluaran) private readonly repo: Repository<Pengeluaran>,
    private readonly access: KelasAccessService,
  ) {}

  private async getOrFail(id: string): Promise<Pengeluaran> {
    const item = await this.repo.findOneBy({ id });
    if (!item) throw new NotFoundException('Pengeluaran tidak ditemukan');
    return item;
  }

  async create(userId: string, kelasId: string, dto: CreatePengeluaranDto) {
    await this.access.assertBendahara(userId, kelasId);
    return this.repo.save(
      this.repo.create({
        kelasId,
        judul: dto.judul,
        jumlah: dto.jumlah,
        tanggal: dto.tanggal,
        keterangan: dto.keterangan ?? null,
        dicatatOlehId: userId,
      }),
    );
  }

  async findAll(userId: string, kelasId: string) {
    await this.access.assertMember(userId, kelasId);
    const list = await this.repo.find({
      where: { kelasId },
      relations: { dicatatOleh: true },
      order: { tanggal: 'DESC', createdAt: 'DESC' },
    });
    return list.map((p) => ({
      id: p.id,
      judul: p.judul,
      jumlah: p.jumlah,
      tanggal: p.tanggal,
      keterangan: p.keterangan,
      dicatatOleh: p.dicatatOleh ? { id: p.dicatatOleh.id, nama: p.dicatatOleh.nama } : null,
    }));
  }

  async update(userId: string, id: string, dto: UpdatePengeluaranDto) {
    const item = await this.getOrFail(id);
    await this.access.assertBendahara(userId, item.kelasId);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async remove(userId: string, id: string) {
    const item = await this.getOrFail(id);
    await this.access.assertBendahara(userId, item.kelasId);
    await this.repo.delete({ id });
    return { message: 'Pengeluaran berhasil dihapus' };
  }
}
