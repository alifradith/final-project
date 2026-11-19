import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { KelasAnggota } from './kelas-anggota.entity';
import { Iuran } from './iuran.entity';
import { Pengeluaran } from './pengeluaran.entity';

@Entity('kelas')
export class Kelas {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nama: string;

  // Kode pendek yang dibagikan bendahara agar teman sekelas bisa bergabung
  @Column({ name: 'kode_kelas', length: 10, unique: true })
  kodeKelas: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => KelasAnggota, (a) => a.kelas)
  anggota: Relation<KelasAnggota[]>;

  @OneToMany(() => Iuran, (i) => i.kelas)
  iuran: Relation<Iuran[]>;

  @OneToMany(() => Pengeluaran, (p) => p.kelas)
  pengeluaran: Relation<Pengeluaran[]>;
}
