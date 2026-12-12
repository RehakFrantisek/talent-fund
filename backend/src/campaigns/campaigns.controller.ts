import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  BadRequestException,
  Headers,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { randomUUID } from 'crypto';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { UserRole } from '@prisma/client';
import { CampaignsService } from './campaigns.service';
import { CampaignQueryDto, CreateCampaignDto, UpdateCampaignDto, UploadImageDto, campaignValidation } from './dto/campaign.dto';
import { AuthService } from '../auth/auth.service';
import { detectImageType } from '../common/image-type';
import { uploadDir } from '../common/upload-dir';

@Controller('campaigns')
export class CampaignsController {
  constructor(
    private readonly campaignsService: CampaignsService,
    private readonly authService: AuthService,
  ) {}

  @Get('goal-bounds')
  async goalBounds(@Query() query: CampaignQueryDto, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    return this.campaignsService.getGoalBounds(query, requester);
  }

  @Get()
  async findAll(@Query() query: CampaignQueryDto, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    return this.campaignsService.findAll(query, requester);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    const campaign = await this.campaignsService.findOne(id, requester);
    if (!campaign) throw new NotFoundException('Projekt nebyl nalezen.');
    return campaign;
  }

  /**
   * Accepts a base64 encoded image (JSON body). The file type is detected from its content
   * (magic bytes); the client-provided file name/extension is ignored. SVG is not accepted.
   */
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('upload-image')
  async uploadImage(@Body() body: UploadImageDto, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    if (!requester) throw new UnauthorizedException('Pro upload se přihlaste.');

    if (!body.fileName || !body.data) throw new BadRequestException('Soubor je povinný.');
    const base64 = body.data.replace(/\s/g, '');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) throw new BadRequestException('Soubor není platně zakódovaný (base64).');

    const buffer = Buffer.from(base64, 'base64');
    if (buffer.byteLength > campaignValidation.image.maxFileSizeBytes) throw new BadRequestException('Soubor je příliš velký (max 5 MB).');

    const type = detectImageType(buffer);
    if (!type) throw new BadRequestException('Podporovány jsou pouze obrázky JPG, PNG, WEBP a GIF.');

    const fileName = `${randomUUID()}.${type.extension}`;
    const dir = uploadDir();
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, fileName), buffer, { flag: 'wx' });
    return { url: `/uploads/${fileName}` };
  }

  @Post()
  async create(@Body() body: CreateCampaignDto, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    if (!requester) throw new UnauthorizedException('Pro vytvoření projektu se přihlaste.');
    return this.campaignsService.create(body, requester);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: UpdateCampaignDto, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    if (!requester) throw new UnauthorizedException('Pro editaci projektu se přihlaste.');
    if (body.status && requester.role !== UserRole.ADMIN) throw new ForbiddenException('Status může měnit pouze admin.');

    const campaign = await this.campaignsService.update(id, body, requester);
    if (!campaign) throw new NotFoundException('Projekt nebyl nalezen.');
    return campaign;
  }

  @Post(':id/submit')
  async submit(@Param('id') id: string, @Headers('authorization') authorization?: string) {
    const requester = await this.authService.getUserFromAuthHeader(authorization);
    if (!requester) throw new UnauthorizedException('Pro odeslání projektu se přihlaste.');

    const campaign = await this.campaignsService.submit(id, requester);
    if (!campaign) throw new NotFoundException('Projekt nebyl nalezen.');
    return campaign;
  }
}
