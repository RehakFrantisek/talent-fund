import { Body, Controller, ForbiddenException, Get, Headers, HttpCode, NotFoundException, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserRole } from '@prisma/client';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto } from './dto/auth.dto';

const ONE_MINUTE = 60_000;

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle({ default: { limit: 5, ttl: ONE_MINUTE } })
  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Throttle({ default: { limit: 10, ttl: ONE_MINUTE } })
  @HttpCode(200)
  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @HttpCode(200)
  @Post('logout')
  logout(@Headers('authorization') authorization?: string) {
    return this.authService.logout(authorization);
  }

  @Get('profiles')
  profiles() {
    return this.authService.getPublicProfiles();
  }

  @Get('profiles/:id')
  async profileById(@Param('id') id: string) {
    const user = await this.authService.getPublicProfileById(id);
    if (!user) throw new NotFoundException('Profil nebyl nalezen.');
    return user;
  }

  @Get('me')
  async me(@Headers('authorization') authorization?: string) {
    const user = await this.authService.getUserFromAuthHeader(authorization);
    if (!user) throw new UnauthorizedException('Nejste přihlášeni.');
    return user;
  }

  @Patch('me')
  async updateMe(@Body() body: UpdateProfileDto, @Headers('authorization') authorization?: string) {
    const user = await this.authService.getUserFromAuthHeader(authorization);
    if (!user) throw new UnauthorizedException('Nejste přihlášeni.');
    return this.authService.updateProfile(user.id, { ...body, role: undefined }, false, this.authService.extractToken(authorization));
  }

  @Get('admin/users')
  async listUsers(@Headers('authorization') authorization?: string) {
    const user = await this.authService.getUserFromAuthHeader(authorization);
    if (!user) throw new UnauthorizedException('Nejste přihlášeni.');
    if (user.role !== UserRole.ADMIN) throw new ForbiddenException('Pouze pro admina.');
    return this.authService.listUsersForAdmin();
  }

  @Patch('admin/users/:id')
  async updateUser(@Param('id') id: string, @Body() body: UpdateProfileDto, @Headers('authorization') authorization?: string) {
    const user = await this.authService.getUserFromAuthHeader(authorization);
    if (!user) throw new UnauthorizedException('Nejste přihlášeni.');
    if (user.role !== UserRole.ADMIN) throw new ForbiddenException('Pouze pro admina.');
    return this.authService.updateUserForAdmin(id, body);
  }
}
