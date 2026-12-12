/** Keep in sync with backend/src/auth/dto/auth.dto.ts (authValidation). */
export const authValidation = {
  username: { min: 3, max: 32, pattern: /^[A-Za-z0-9._-]+$/ },
  password: { min: 8, maxBytes: 72 },
} as const;

export function validateNewPassword(password: string): string | null {
  if (password.length < authValidation.password.min) return `Heslo musí mít alespoň ${authValidation.password.min} znaků.`;
  if (new TextEncoder().encode(password).length > authValidation.password.maxBytes) return `Heslo je příliš dlouhé (max ${authValidation.password.maxBytes} bajtů).`;
  return null;
}

export function validateUsername(username: string): string | null {
  const value = username.trim();
  const { min, max, pattern } = authValidation.username;
  if (value.length < min || value.length > max || !pattern.test(value)) {
    return `Login musí mít ${min} až ${max} znaků a obsahovat jen písmena bez diakritiky, číslice, tečku, pomlčku nebo podtržítko.`;
  }
  return null;
}
