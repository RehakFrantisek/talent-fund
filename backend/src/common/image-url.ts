/**
 * Image URLs stored in the DB must point either to a file uploaded through
 * POST /campaigns/upload-image (served by this API under /uploads) or to one of
 * the static placeholders bundled with the frontend. Anything else (external
 * hosts, javascript:, data:, path traversal …) is rejected.
 */
const uploadedImagePattern = /^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*\.(png|jpe?g|webp|gif)$/i;
const placeholderImagePattern = /^\/placeholders\/[A-Za-z0-9][A-Za-z0-9._-]*\.(svg|png|jpe?g|webp)$/i;

export function isAllowedImageUrl(value: string): boolean {
  if (value.includes('..')) return false;
  return uploadedImagePattern.test(value) || placeholderImagePattern.test(value);
}
