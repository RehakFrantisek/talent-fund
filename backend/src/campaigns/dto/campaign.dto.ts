import { CampaignStatus, Category } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, ValidateNested } from 'class-validator';

/**
 * Shared limits for campaigns. Keep in sync with
 * frontend/talent-web-app/src/lib/campaignValidation.ts.
 */
export const campaignValidation = {
  title: { min: 5, max: 120 },
  shortDesc: { min: 20, max: 240 },
  story: { min: 50, max: 5000 },
  goalAmount: { min: 1000, max: 100000000 },
  image: { maxCount: 5, maxFileSizeBytes: 5 * 1024 * 1024 },
  reward: { maxCount: 10, titleMin: 3, titleMax: 80, descriptionMin: 3, descriptionMax: 400, amountMin: 1, amountMax: 100000000 },
} as const;

export const campaignSortOptions = ['Nejpopulárnější', 'Nejnovější', 'Cíl vzestupně', 'Cíl sestupně'] as const;

// DTO classes guarantee the *types* of incoming fields (global ValidationPipe, whitelist: true strips
// unknown fields such as currentAmount / ownerKey / ownerId). Length/range rules and Czech error
// messages are enforced in CampaignsService.

export class CampaignRewardDto {
  @IsString() title!: string;
  @IsString() description!: string;
  @IsInt() amount!: number;
  @IsOptional() @IsString() imageUrl?: string | null;
}

export class CampaignQueryDto {
  @IsOptional() @IsEnum(Category) category?: Category;
  @IsOptional() @IsEnum(CampaignStatus) status?: CampaignStatus;
  @IsOptional() @IsString() @MaxLength(200) q?: string;
  @IsOptional() @IsString() @MaxLength(64) ownerId?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) minGoal?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) maxGoal?: number;
  @IsOptional() @IsIn(campaignSortOptions) sort?: (typeof campaignSortOptions)[number];
}

export class CreateCampaignDto {
  @IsString() title!: string;
  @IsString() shortDesc!: string;
  @IsString() story!: string;
  @IsEnum(Category) category!: Category;
  @IsInt() goalAmount!: number;
  @IsOptional() @IsString() coverImageUrl?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) imageUrls?: string[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => CampaignRewardDto) rewards?: CampaignRewardDto[];
}

export class UpdateCampaignDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() shortDesc?: string;
  @IsOptional() @IsString() story?: string;
  @IsOptional() @IsEnum(Category) category?: Category;
  @IsOptional() @IsInt() goalAmount?: number;
  @IsOptional() @IsString() coverImageUrl?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) imageUrls?: string[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => CampaignRewardDto) rewards?: CampaignRewardDto[];
  @IsOptional() @IsEnum(CampaignStatus) status?: CampaignStatus;
}

export class UploadImageDto {
  @IsString() @MaxLength(255) fileName!: string;
  // 5 MB of binary data is ~6.7 MB as base64.
  @IsString() @MaxLength(7 * 1024 * 1024) data!: string;
}
