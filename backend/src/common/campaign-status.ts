import { CampaignStatus } from '@prisma/client';

/** Campaign statuses that are visible to anonymous visitors and on public profiles. */
export const PUBLIC_CAMPAIGN_STATUSES: CampaignStatus[] = [CampaignStatus.APPROVED, CampaignStatus.COMPLETED];
