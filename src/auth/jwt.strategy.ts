import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { User } from '../entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Dipanggil setelah tanda tangan token terbukti valid.
  // Hasil return disimpan di request.user.
  async validate(payload: { sub: string; email: string }): Promise<AuthUser> {
    const exists = await this.usersRepo.exists({ where: { id: payload.sub } });
    if (!exists) {
      throw new UnauthorizedException('Akun tidak ditemukan');
    }
    return { id: payload.sub, email: payload.email };
  }
}
