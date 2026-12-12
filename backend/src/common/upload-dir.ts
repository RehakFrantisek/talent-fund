import { join, resolve } from 'path';

/** Directory for uploaded images (UPLOAD_DIR env, default ./uploads relative to the working directory). */
export function uploadDir() {
  return process.env.UPLOAD_DIR ? resolve(process.env.UPLOAD_DIR) : join(process.cwd(), 'uploads');
}
