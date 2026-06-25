export const ALLOWED_ACCOUNT_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
export const MAX_ACCOUNT_IMAGE_BYTES = 5 * 1024 * 1024;

export type AccountImageKind = 'profile' | 'logo';

export const ACCOUNT_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
