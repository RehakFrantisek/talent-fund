import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CampaignsController } from './campaigns/campaigns.controller';
import { CampaignsService } from './campaigns/campaigns.service';
import { PrismaService } from './prisma/prisma.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';

@Module({
  imports: [
    // Global default: 120 requests per minute per IP. Stricter limits are set per route
    // (login, register, upload-image) with @Throttle().
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: Number(process.env.THROTTLE_LIMIT) || 120 }]),
  ],
  controllers: [CampaignsController, AuthController],
  providers: [CampaignsService, PrismaService, AuthService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
