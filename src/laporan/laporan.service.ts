import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Iuran } from '../entities/iuran.entity';
import { KelasAnggota } from '../entities/kelas-anggota.entity';
import { Pembayaran } from '../entities/pembayaran.entity';
import { Pengeluaran } from '../entities/pengeluaran.entity';
import { KelasAccessService } from '../kelas/kelas-access.service';

@Injectable()
export class LaporanService {
  constructor(
    @InjectRepository(Pembayaran) private readonly pembayaranRepo: Repository<Pembayaran>,
    @InjectRepository(Pengeluaran) private readonly pengeluaranRepo: Repository<Pengeluaran>,
    @InjectRepository(Iuran) private readonly iuranRepo: Repository<Iuran>,
    @InjectRepository(KelasAnggota) private readonly anggotaRepo: Repository<KelasAnggota>,
    private readonly access: KelasAccessService,
  ) {}

  /** Ringkasan kas: total pemasukan - total pengeluaran = saldo. */
  async saldo(userId: string, kelasId: string) {
    await this.access.assertMember(userId, kelasId);

    // Pemasukan = jumlah semua pembayaran pada iuran milik kelas ini
    const masuk = await this.pembayaranRepo
      .createQueryBuilder('p')
      .innerJoin('p.iuran', 'i')
      .select('COALESCE(SUM(p.jumlah), 0)', 'total')
      .where('i.kelasId = :kelasId', { kelasId })
      .getRawOne();

    const keluar = await this.pengeluaranRepo
      .createQueryBuilder('x')
      .select('COALESCE(SUM(x.jumlah), 0)', 'total')
      .where('x.kelasId = :kelasId', { kelasId })
      .getRawOne();

    const totalPemasukan = Number(masuk.total);
    const totalPengeluaran = Number(keluar.total);

    return {
      kelasId,
      totalPemasukan,
      totalPengeluaran,
      saldo: totalPemasukan - totalPengeluaran,
    };
  }

  /** Anggota yang belum melunasi sebuah iuran (total bayar < nominal). */
  async belumBayar(userId: string, iuranId: string) {
    const iuran = await this.iuranRepo.findOneBy({ id: iuranId });
    if (!iuran) throw new NotFoundException('Iuran tidak ditemukan');
    await this.access.assertMember(userId, iuran.kelasId);

    const anggota = await this.anggotaRepo.find({
      where: { kelasId: iuran.kelasId },
      relations: { user: true },
      order: { joinedAt: 'ASC' },
    });

    // Total yang sudah dibayar tiap anggota (boleh dicicil beberapa kali)
    const rows = await this.pembayaranRepo
      .createQueryBuilder('p')
      .select('p.userId', 'userId')
      .addSelect('SUM(p.jumlah)', 'total')
      .where('p.iuranId = :iuranId', { iuranId })
      .groupBy('p.userId')
      .getRawMany();
    const terbayar = new Map<string, number>(rows.map((r) => [r.userId, Number(r.total)]));

    const daftarBelumLunas = anggota
      .map((a) => {
        const sudahBayar = terbayar.get(a.userId) ?? 0;
        return {
          userId: a.userId,
          nama: a.user.nama,
          sudahBayar,
          kekurangan: Math.max(iuran.nominal - sudahBayar, 0),
        };
      })
      .filter((x) => x.kekurangan > 0);

    return {
      iuranId: iuran.id,
      judul: iuran.judul,
      nominal: iuran.nominal,
      jatuhTempo: iuran.jatuhTempo,
      jumlahAnggota: anggota.length,
      jumlahBelumLunas: daftarBelumLunas.length,
      daftarBelumLunas,
    };
  }
}
