import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
  Request,
} from '@nestjs/common';

import { Public } from 'common/decorators/public.decorator';
import { User } from 'users/entities/user.entity';
import { SignInDto } from './dto/sign-in.dto';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  signIn(@Body() signinDto: SignInDto) {
    return this.authService.signIn(signinDto.email, signinDto.password);
  }

  @HttpCode(HttpStatus.OK)
  @Get('profile')
  getProfile(@Request() req: { user: User }) {
    return req.user;
  }
}
