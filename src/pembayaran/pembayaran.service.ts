import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Iuran } from '../entities/iuran.entity';
import { Pembayaran } from '../entities/pembayaran.entity';
import { KelasAccessService } from '../kelas/kelas-access.service';
import { CreatePembayaranDto } from './dto/create-pembayaran.dto';

@Injectable()
export class PembayaranService {
  constructor(
    @InjectRepository(Pembayaran) private readonly pembayaranRepo: Repository<Pembayaran>,
    @InjectRepository(Iuran) private readonly iuranRepo: Repository<Iuran>,
    private readonly access: KelasAccessService,
  ) {}

  private async getIuranOrFail(id: string): Promise<Iuran> {
    const iuran = await this.iuranRepo.findOneBy({ id });
    if (!iuran) throw new NotFoundException('Iuran tidak ditemukan');
    return iuran;
  }

  async create(userId: string, iuranId: string, dto: CreatePembayaranDto) {
    const iuran = await this.getIuranOrFail(iuranId);
    await this.access.assertBendahara(userId, iuran.kelasId);

    // Yang dicatat harus benar-benar anggota kelas ini
    const target = await this.access.getMembership(dto.userId, iuran.kelasId);
    if (!target) {
      throw new BadRequestException('Anggota tersebut tidak terdaftar di kelas ini');
    }

    return this.pembayaranRepo.save(
      this.pembayaranRepo.create({
        iuranId,
        userId: dto.userId,
        jumlah: dto.jumlah ?? iuran.nominal,
        tanggalBayar: dto.tanggalBayar,
        catatan: dto.catatan ?? null,
      }),
    );
  }

  async findAll(userId: string, iuranId: string) {
    const iuran = await this.getIuranOrFail(iuranId);
    await this.access.assertMember(userId, iuran.kelasId);

    const list = await this.pembayaranRepo.find({
      where: { iuranId },
      relations: { user: true },
      order: { tanggalBayar: 'DESC', createdAt: 'DESC' },
    });
    return list.map((p) => ({
      id: p.id,
      userId: p.userId,
      nama: p.user.nama,
      jumlah: p.jumlah,
      tanggalBayar: p.tanggalBayar,
      catatan: p.catatan,
    }));
  }

  async remove(userId: string, id: string) {
    const pembayaran = await this.pembayaranRepo.findOneBy({ id });
    if (!pembayaran) throw new NotFoundException('Pembayaran tidak ditemukan');

    const iuran = await this.getIuranOrFail(pembayaran.iuranId);
    await this.access.assertBendahara(userId, iuran.kelasId);

    await this.pembayaranRepo.delete({ id });
    return { message: 'Pembayaran berhasil dihapus' };
  }
}
