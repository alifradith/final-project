import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  Unique,
} from 'typeorm';
import { Kelas } from './kelas.entity';
import { User } from './user.entity';

export enum KelasRole {
  BENDAHARA = 'bendahara',
  ANGGOTA = 'anggota',
}

/**
 * Tabel penghubung antara users dan kelas (relasi many-to-many).
 * Role disimpan di sini, bukan di users, karena satu orang bisa menjadi
 * bendahara di satu kelas dan anggota biasa di kelas lain.
 */
@Entity('kelas_anggota')
@Unique(['userId', 'kelasId']) // satu user hanya boleh tercatat sekali per kelas
export class KelasAnggota {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'kelas_id', type: 'uuid' })
  kelasId: string;

  @Column({ type: 'enum', enum: KelasRole, default: KelasRole.ANGGOTA })
  role: KelasRole;

  @CreateDateColumn({ name: 'joined_at' })
  joinedAt: Date;

  @ManyToOne(() => User, (u) => u.keanggotaan, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  @ManyToOne(() => Kelas, (k) => k.anggota, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'kelas_id' })
  kelas: Relation<Kelas>;
}
