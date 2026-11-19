import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomInt } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { Kelas } from '../entities/kelas.entity';
import { KelasAnggota, KelasRole } from '../entities/kelas-anggota.entity';
import { CreateKelasDto } from './dto/create-kelas.dto';
import { JoinKelasDto } from './dto/join-kelas.dto';
import { UpdateKelasDto } from './dto/update-kelas.dto';
import { KelasAccessService } from './kelas-access.service';

@Injectable()
export class KelasService {
  constructor(
    @InjectRepository(Kelas) private readonly kelasRepo: Repository<Kelas>,
    @InjectRepository(KelasAnggota) private readonly anggotaRepo: Repository<KelasAnggota>,
    private readonly access: KelasAccessService,
    private readonly dataSource: DataSource,
  ) {}

  // Kode 6 karakter tanpa huruf/angka yang mudah tertukar (0/O, 1/I)
  private async generateKode(): Promise<string> {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let percobaan = 0; percobaan < 10; percobaan++) {
      let kode = '';
      for (let i = 0; i < 6; i++) kode += alphabet[randomInt(alphabet.length)];
      if (!(await this.kelasRepo.exists({ where: { kodeKelas: kode } }))) return kode;
    }
    throw new InternalServerErrorException('Gagal membuat kode kelas, silakan coba lagi');
  }

  async create(userId: string, dto: CreateKelasDto) {
    const kodeKelas = await this.generateKode();

    // Transaksi: membuat kelas DAN menjadikan pembuatnya bendahara harus
    // berhasil bersamaan. Jika salah satu gagal, keduanya dibatalkan.
    return this.dataSource.transaction(async (manager) => {
      const kelas = await manager.save(manager.create(Kelas, { nama: dto.nama, kodeKelas }));
      await manager.save(
        manager.create(KelasAnggota, { userId, kelasId: kelas.id, role: KelasRole.BENDAHARA }),
      );
      return {
        id: kelas.id,
        nama: kelas.nama,
        kodeKelas: kelas.kodeKelas,
        role: KelasRole.BENDAHARA,
        createdAt: kelas.createdAt,
      };
    });
  }

  // Daftar kelas yang diikuti user beserta perannya di tiap kelas
  async findAll(userId: string) {
    const list = await this.anggotaRepo.find({
      where: { userId },
      relations: { kelas: true },
      order: { joinedAt: 'DESC' },
    });
    return list.map((a) => ({
      id: a.kelas.id,
      nama: a.kelas.nama,
      kodeKelas: a.kelas.kodeKelas,
      role: a.role,
      createdAt: a.kelas.createdAt,
    }));
  }

  async findOne(userId: string, kelasId: string) {
    const membership = await this.access.assertMember(userId, kelasId);
    const kelas = await this.kelasRepo.findOneByOrFail({ id: kelasId });
    const jumlahAnggota = await this.anggotaRepo.count({ where: { kelasId } });
    return {
      id: kelas.id,
      nama: kelas.nama,
      kodeKelas: kelas.kodeKelas,
      role: membership.role,
      jumlahAnggota,
      createdAt: kelas.createdAt,
    };
  }

  async update(userId: string, kelasId: string, dto: UpdateKelasDto) {
    await this.access.assertBendahara(userId, kelasId);
    const kelas = await this.kelasRepo.findOneByOrFail({ id: kelasId });
    Object.assign(kelas, dto);
    await this.kelasRepo.save(kelas);
    return this.findOne(userId, kelasId);
  }

  async remove(userId: string, kelasId: string) {
    await this.access.assertBendahara(userId, kelasId);
    // Data turunan (anggota, iuran, pembayaran, pengeluaran) ikut terhapus
    // karena foreign key dibuat dengan ON DELETE CASCADE.
    await this.kelasRepo.delete({ id: kelasId });
    return { message: 'Kelas berhasil dihapus' };
  }

  async join(userId: string, dto: JoinKelasDto) {
    const kelas = await this.kelasRepo.findOneBy({
      kodeKelas: dto.kodeKelas.trim().toUpperCase(),
    });
    if (!kelas) throw new NotFoundException('Kode kelas tidak ditemukan');

    if (await this.anggotaRepo.exists({ where: { userId, kelasId: kelas.id } })) {
      throw new ConflictException('Kamu sudah menjadi anggota kelas ini');
    }

    await this.anggotaRepo.save(
      this.anggotaRepo.create({ userId, kelasId: kelas.id, role: KelasRole.ANGGOTA }),
    );
    return { id: kelas.id, nama: kelas.nama, role: KelasRole.ANGGOTA };
  }

  async listAnggota(userId: string, kelasId: string) {
    await this.access.assertMember(userId, kelasId);
    const list = await this.anggotaRepo.find({
      where: { kelasId },
      relations: { user: true },
      order: { joinedAt: 'ASC' },
    });
    return list.map((a) => ({
      userId: a.userId,
      nama: a.user.nama,
      email: a.user.email,
      role: a.role,
      joinedAt: a.joinedAt,
    }));
  }

  async removeAnggota(userId: string, kelasId: string, targetUserId: string) {
    await this.access.assertBendahara(userId, kelasId);

    const target = await this.anggotaRepo.findOneBy({ kelasId, userId: targetUserId });
    if (!target) throw new NotFoundException('Anggota tidak ditemukan di kelas ini');
    if (target.role === KelasRole.BENDAHARA) {
      throw new BadRequestException('Bendahara tidak dapat dikeluarkan dari kelas');
    }

    await this.anggotaRepo.remove(target);
    return { message: 'Anggota berhasil dikeluarkan dari kelas' };
  }
}
