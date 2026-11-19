import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();

    if (await this.usersRepo.exists({ where: { email } })) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // Password tidak pernah disimpan apa adanya, hanya hash bcrypt-nya.
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersRepo.save(
      this.usersRepo.create({ nama: dto.nama, email, password: hash }),
    );

    return { id: user.id, nama: user.nama, email: user.email, createdAt: user.createdAt };
  }

  async login(dto: LoginDto) {
    // password bersifat select:false, jadi harus diminta eksplisit di sini.
    const user = await this.usersRepo.findOne({
      where: { email: dto.email.toLowerCase() },
      select: { id: true, nama: true, email: true, password: true },
    });

    // Pesan sengaja sama untuk email salah dan password salah,
    // supaya orang tidak bisa menebak email mana yang terdaftar.
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = await this.jwtService.signAsync({ sub: user.id, email: user.email });
    return {
      accessToken,
      user: { id: user.id, nama: user.nama, email: user.email },
    };
  }

  async me(userId: string) {
    const user = await this.usersRepo.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User tidak ditemukan');
    return user;
  }
}
