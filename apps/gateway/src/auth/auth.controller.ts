import { Controller, Get, Injectable } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CurrentUser } from './current_user.decorator';
import type { UserContext } from './auth.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  async me(@CurrentUser() user: UserContext) {
    return { user };
  }
}
