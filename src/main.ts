import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Frontend (semester genap) nanti bisa memanggil API ini dari domain lain.
  app.enableCors();

  // Validasi otomatis semua request body berdasarkan DTO.
  // whitelist: buang field yang tidak ada di DTO
  // forbidNonWhitelisted: tolak request yang membawa field asing
  // transform: ubah tipe data otomatis (mis. "5000" -> 5000)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Semua error dikembalikan dengan format JSON yang seragam.
  app.useGlobalFilters(new AllExceptionsFilter());

  // Dokumentasi + alat uji API di /docs
  const config = new DocumentBuilder()
    .setTitle('API Kas Kelas')
    .setDescription(
      'Backend aplikasi pencatatan kas kelas: iuran, pembayaran, pengeluaran, dan laporan saldo.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Server berjalan di http://localhost:${port}`);
  console.log(`Swagger tersedia di http://localhost:${port}/docs`);
}
bootstrap();
