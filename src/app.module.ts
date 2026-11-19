import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { KelasModule } from './kelas/kelas.module';
import { IuranModule } from './iuran/iuran.module';
import { PembayaranModule } from './pembayaran/pembayaran.module';
import { PengeluaranModule } from './pengeluaran/pengeluaran.module';
import { LaporanModule } from './laporan/laporan.module';

@Module({
  imports: [
    // Membaca file .env dan menyediakan ConfigService ke seluruh modul.
    ConfigModule.forRoot({ isGlobal: true }),

    // Koneksi ke PostgreSQL (Supabase). "Async" karena nilai konfigurasi
    // baru tersedia setelah .env selesai dibaca.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.getOrThrow<string>('DATABASE_URL'),
        ssl: { rejectUnauthorized: false }, // Supabase mewajibkan koneksi terenkripsi
        autoLoadEntities: true, // entity didaftarkan lewat TypeOrmModule.forFeature di tiap modul
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true', // hanya untuk development
      }),
    }),

    AuthModule,
    KelasModule,
    IuranModule,
    PembayaranModule,
    PengeluaranModule,
    LaporanModule,
  ],
})
export class AppModule {}
