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
import { Iuran } from './iuran.entity';
import { User } from './user.entity';

@Entity('pembayaran')
export class Pembayaran {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'iuran_id', type: 'uuid' })
  iuranId: string;

  // Anggota yang membayar
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer })
  jumlah: number;

  @Column({ name: 'tanggal_bayar', type: 'date', default: () => 'CURRENT_DATE' })
  tanggalBayar: string;

  @Column({ type: 'text', nullable: true })
  catatan: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Iuran, (i) => i.pembayaran, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'iuran_id' })
  iuran: Relation<Iuran>;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;
}
