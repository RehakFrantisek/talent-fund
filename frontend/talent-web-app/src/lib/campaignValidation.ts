import { CampaignPayload, Category } from "@/src/lib/types";

/** Keep in sync with backend/src/campaigns/dto/campaign.dto.ts (campaignValidation). */
export const campaignValidation = {
  title: { min: 5, max: 120 },
  shortDesc: { min: 20, max: 240 },
  story: { min: 50, max: 5000 },
  goalAmount: { min: 1000, max: 100000000 },
  image: { maxCount: 5, maxFileSizeBytes: 5 * 1024 * 1024, maxTotalBytes: 20 * 1024 * 1024 },
  reward: { maxCount: 10, titleMin: 3, titleMax: 80, descriptionMin: 3, descriptionMax: 400, amountMin: 1, amountMax: 100000000 },
} as const;

/** Image types accepted by the upload endpoint (detected server-side from the file content). SVG is not allowed. */
export const supportedImageExtensions = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
export const supportedImageAccept = ".jpg,.jpeg,.png,.webp,.gif";
export const supportedImageLabel = "JPG, PNG, WEBP nebo GIF";

export function isSupportedImageFile(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return file.type.startsWith("image/") && file.type !== "image/svg+xml" && supportedImageExtensions.has(extension);
}

const validCategories = new Set<Category>(["Sport", "Hudba", "Věda", "Umění", "Technologie"]);

export function validateCampaignPayload(payload: CampaignPayload): Partial<Record<keyof CampaignPayload, string>> {
  const errors: Partial<Record<keyof CampaignPayload, string>> = {};

  const title = payload.title.trim();
  if (title.length < campaignValidation.title.min || title.length > campaignValidation.title.max) {
    errors.title = `Název musí mít ${campaignValidation.title.min} až ${campaignValidation.title.max} znaků.`;
  }

  const shortDesc = payload.shortDesc.trim();
  if (shortDesc.length < campaignValidation.shortDesc.min || shortDesc.length > campaignValidation.shortDesc.max) {
    errors.shortDesc = `Krátký popis musí mít ${campaignValidation.shortDesc.min} až ${campaignValidation.shortDesc.max} znaků.`;
  }

  const story = payload.story.trim();
  if (!story.length) {
    errors.story = "Podrobný popis je povinný.";
  } else if (story.length < campaignValidation.story.min || story.length > campaignValidation.story.max) {
    errors.story = `Podrobný popis musí mít ${campaignValidation.story.min} až ${campaignValidation.story.max} znaků.`;
  }

  if (!Number.isInteger(payload.goalAmount)) {
    errors.goalAmount = "Cílová částka musí být celé číslo.";
  } else if (payload.goalAmount < campaignValidation.goalAmount.min || payload.goalAmount > campaignValidation.goalAmount.max) {
    errors.goalAmount = `Cílová částka musí být v rozsahu ${campaignValidation.goalAmount.min.toLocaleString("cs-CZ")} až ${campaignValidation.goalAmount.max.toLocaleString("cs-CZ")} Kč.`;
  }

  if (!validCategories.has(payload.category)) {
    errors.category = "Vyberte platnou kategorii projektu.";
  }

  if (!payload.imageUrls?.length) {
    errors.imageUrls = "Nahrajte alespoň jeden obrázek projektu.";
  }

  const rewards = payload.rewards ?? [];
  const { reward: limits } = campaignValidation;
  if (rewards.length > limits.maxCount) {
    errors.rewards = `Můžete uložit maximálně ${limits.maxCount} odměn.`;
  } else {
    rewards.some((reward, index) => {
      const label = `Odměna #${index + 1}`;
      const title = reward.title.trim();
      const description = reward.description.trim();
      if (title.length < limits.titleMin || title.length > limits.titleMax) errors.rewards = `${label}: název musí mít ${limits.titleMin} až ${limits.titleMax} znaků.`;
      else if (description.length < limits.descriptionMin || description.length > limits.descriptionMax) errors.rewards = `${label}: popis musí mít ${limits.descriptionMin} až ${limits.descriptionMax} znaků.`;
      else if (!Number.isInteger(reward.amount) || reward.amount < limits.amountMin || reward.amount > limits.amountMax) errors.rewards = `${label}: částka musí být celé číslo od ${limits.amountMin} Kč.`;
      return Boolean(errors.rewards);
    });
  }

  return errors;
}
