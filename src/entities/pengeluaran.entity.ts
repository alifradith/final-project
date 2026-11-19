import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { numericTransformer } from '../common/transformers/numeric.transformer';
import { Kelas } from './kelas.entity';
import { User } from './user.entity';

@Entity('pengeluaran')
export class Pengeluaran {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'kelas_id', type: 'uuid' })
  kelasId: string;

  @Column({ length: 150 })
  judul: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer })
  jumlah: number;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  tanggal: string;

  @Column({ type: 'text', nullable: true })
  keterangan: string | null;

  // Bendahara yang mencatat pengeluaran (jejak audit)
  @Column({ name: 'dicatat_oleh_id', type: 'uuid', nullable: true })
  dicatatOlehId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Kelas, (k) => k.pengeluaran, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'kelas_id' })
  kelas: Relation<Kelas>;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'dicatat_oleh_id' })
  dicatatOleh: Relation<User> | null;
}
