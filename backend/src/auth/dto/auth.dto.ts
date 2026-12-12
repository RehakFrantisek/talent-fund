import { UserRole } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Shared limits for user input. Keep in sync with
 * frontend/talent-web-app/src/lib/authValidation.ts.
 */
export const authValidation = {
  name: { max: 80 },
  username: { min: 3, max: 32, pattern: /^[A-Za-z0-9._-]+$/ },
  // bcrypt only uses the first 72 bytes of a password, so longer values are rejected.
  password: { min: 8, maxBytes: 72 },
  bio: { max: 2000 },
  category: { max: 80 },
  achievements: { max: 2000 },
  minBirthYear: 1900,
} as const;

// The DTOs below only guarantee the *types* of the incoming fields (via the global
// ValidationPipe). Business rules and the Czech error messages live in AuthService.

export class RegisterDto {
  @IsString() @MaxLength(200) firstName!: string;
  @IsString() @MaxLength(200) lastName!: string;
  @IsString() @MaxLength(20) birthDate!: string;
  @IsString() @MaxLength(200) username!: string;
  @IsString() @MaxLength(500) password!: string;
}

export class LoginDto {
  @IsString() @MaxLength(200) username!: string;
  @IsString() @MaxLength(500) password!: string;
}

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  category: string | null;
  bio: string | null;
  achievements: string | null;
}

export class UpdateProfileDto {
  @IsOptional() @IsString() @MaxLength(200) firstName?: string;
  @IsOptional() @IsString() @MaxLength(200) lastName?: string;
  @IsOptional() @IsString() @MaxLength(20) birthDate?: string;
  @IsOptional() @IsString() @MaxLength(200) username?: string;
  @IsOptional() @IsString() @MaxLength(500) password?: string;
  @IsOptional() @IsEnum(UserRole) role?: UserRole;
  // Legacy avatars may be (large) data URLs; an unchanged value is accepted as-is.
  @IsOptional() @IsString() profileImageUrl?: string | null;
  @IsOptional() @IsString() @MaxLength(4000) category?: string | null;
  @IsOptional() @IsString() @MaxLength(10000) bio?: string | null;
  @IsOptional() @IsString() @MaxLength(10000) achievements?: string | null;
}
