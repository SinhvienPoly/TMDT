import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';

import { AuthResponse } from 'common/types/response.type';
import { UsersService } from 'users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(
    email: string,
    pass: string,
  ): Promise<{ access_token: string } | AuthResponse> {
    const user = await this.usersService.findOneByEmail(email);

    if (!user) {
      return {
        success: false,
        message: 'Tài khoản không tồn tại',
      };
    }

    const comparePassword = await bcrypt.compare(pass, user.password);

    if (!comparePassword) {
      throw new UnauthorizedException();
    }

    const payload = { sub: user.id, username: user.email, roles: user.roles };

    // TODO: Generate a JWT and return it here
    // instead of the user object
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
