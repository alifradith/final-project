import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Kelas } from '../entities/kelas.entity';
import { KelasAnggota, KelasRole } from '../entities/kelas-anggota.entity';

/**
 * Pusat aturan hak akses (otorisasi) per kelas.
 * Dipakai oleh semua modul: login saja tidak cukup, user juga harus
 * menjadi anggota (atau bendahara) dari kelas yang datanya diakses.
 */
@Injectable()
export class KelasAccessService {
  constructor(
    @InjectRepository(Kelas) private readonly kelasRepo: Repository<Kelas>,
    @InjectRepository(KelasAnggota) private readonly anggotaRepo: Repository<KelasAnggota>,
  ) {}

  getMembership(userId: string, kelasId: string) {
    return this.anggotaRepo.findOneBy({ userId, kelasId });
  }

  /** Pastikan kelas ada dan user adalah anggotanya. */
  async assertMember(userId: string, kelasId: string): Promise<KelasAnggota> {
    if (!(await this.kelasRepo.exists({ where: { id: kelasId } }))) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }
    const membership = await this.getMembership(userId, kelasId);
    if (!membership) {
      throw new ForbiddenException('Kamu bukan anggota kelas ini');
    }
    return membership;
  }

  /** Pastikan user adalah bendahara kelas tersebut. */
  async assertBendahara(userId: string, kelasId: string): Promise<KelasAnggota> {
    const membership = await this.assertMember(userId, kelasId);
    if (membership.role !== KelasRole.BENDAHARA) {
      throw new ForbiddenException('Hanya bendahara yang boleh melakukan aksi ini');
    }
    return membership;
  }
}
