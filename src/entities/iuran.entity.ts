import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { numericTransformer } from '../common/transformers/numeric.transformer';
import { Kelas } from './kelas.entity';
import { Pembayaran } from './pembayaran.entity';

@Entity('iuran')
export class Iuran {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'kelas_id', type: 'uuid' })
  kelasId: string;

  @Column({ length: 150 })
  judul: string;

  // Nominal tagihan per anggota
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer })
  nominal: number;

  @Column({ name: 'jatuh_tempo', type: 'date', nullable: true })
  jatuhTempo: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Kelas, (k) => k.iuran, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'kelas_id' })
  kelas: Relation<Kelas>;

  @OneToMany(() => Pembayaran, (p) => p.iuran)
  pembayaran: Relation<Pembayaran[]>;
}
