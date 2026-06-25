import { NextResponse } from 'next/server';
import { saveAccountImageFile } from '@/lib/account/saveAccountImage';
import type { AccountImageKind } from '@/lib/account/imageUploadConstants';
import { requireAccountBundle } from '@/lib/account/server/requireAccount';

function parseKind(raw: FormDataEntryValue | null): AccountImageKind | null {
  if (raw === 'profile' || raw === 'logo') return raw;
  return null;
}

export async function POST(request: Request) {
  const result = await requireAccountBundle();
  if (!result) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ message: 'Invalid form data' }, { status: 400 });
  }

  const kind = parseKind(form.get('kind'));
  const file = form.get('file');

  if (!kind) {
    return NextResponse.json({ message: 'Invalid upload type' }, { status: 400 });
  }

  if (!file || typeof file !== 'object' || !('arrayBuffer' in file)) {
    return NextResponse.json({ message: 'No image file provided' }, { status: 400 });
  }

  const imageFile = file as File;
  const url = await saveAccountImageFile(imageFile, kind);

  if (!url) {
    return NextResponse.json(
      { message: 'Use a PNG, JPG, WEBP, or GIF image up to 5 MB' },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true, url });
}
