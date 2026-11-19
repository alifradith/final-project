import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Pasang dengan @UseGuards(JwtAuthGuard) pada controller/endpoint yang
 * hanya boleh diakses user yang sudah login (header Authorization: Bearer <token>).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
