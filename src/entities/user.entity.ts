import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { KelasAnggota } from './kelas-anggota.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nama: string;

  @Column({ length: 150, unique: true })
  email: string;

  // select: false -> kolom ini tidak ikut terbaca kecuali diminta eksplisit (saat login)
  @Column({ select: false })
  password: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => KelasAnggota, (a) => a.user)
  keanggotaan: Relation<KelasAnggota[]>;
}
