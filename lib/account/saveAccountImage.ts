import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import {
  ALLOWED_ACCOUNT_IMAGE_EXT,
  MAX_ACCOUNT_IMAGE_BYTES,
  type AccountImageKind,
} from '@/lib/account/imageUploadConstants';

const SUBDIR: Record<AccountImageKind, string> = {
  profile: 'profiles',
  logo: 'logos',
};

export async function saveAccountImageFile(
  file: File,
  kind: AccountImageKind,
): Promise<string | null> {
  if (file.size <= 0 || file.size > MAX_ACCOUNT_IMAGE_BYTES) return null;

  const origName = typeof file.name === 'string' ? file.name : 'image';
  const extMatch = origName.match(/(\.[a-zA-Z0-9]{1,8})$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';
  if (!ALLOWED_ACCOUNT_IMAGE_EXT.has(ext)) return null;

  const fileName = `${randomUUID()}${ext}`;
  const subdir = SUBDIR[kind];
  const dir = path.join(process.cwd(), 'public', 'uploads', subdir);
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, fileName), buffer);
  return `/uploads/${subdir}/${fileName}`;
}
