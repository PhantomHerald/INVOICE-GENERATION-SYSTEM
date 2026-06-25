'use client';

import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Camera } from 'lucide-react';
import {
  ALLOWED_ACCOUNT_IMAGE_EXT,
  ACCOUNT_IMAGE_ACCEPT,
  MAX_ACCOUNT_IMAGE_BYTES,
  type AccountImageKind,
} from '@/lib/account/imageUploadConstants';
import { avatarColorForSeed } from '@/lib/account/avatarFallback';
import { uploadAccountImage } from '@/lib/account/accountService';
import { useAccount } from './AccountContext';

type Props = {
  kind: AccountImageKind;
  imageUrl: string | null;
  initials: string;
  colorSeed: string;
  onUploaded: (url: string) => void | Promise<void>;
  disabled?: boolean;
};

function isAllowedImage(file: File) {
  if (file.size <= 0 || file.size > MAX_ACCOUNT_IMAGE_BYTES) return false;
  const extMatch = file.name.match(/(\.[a-zA-Z0-9]{1,8})$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';
  return ALLOWED_ACCOUNT_IMAGE_EXT.has(ext);
}

export default function AccountAvatarUpload({
  kind,
  imageUrl,
  initials,
  colorSeed,
  onUploaded,
  disabled = false,
}: Props) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const { showToast } = useAccount();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const displayUrl = previewUrl || imageUrl;
  const isLogo = kind === 'logo';
  const isBusy = disabled || uploading;
  const fallbackColor = avatarColorForSeed(colorSeed);
  const displayInitials = initials.slice(0, 2).toUpperCase();

  const openPicker = () => {
    if (isBusy) return;
    fileRef.current?.click();
  };

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!isAllowedImage(file)) {
      showToast('Use a PNG, JPG, WEBP, or GIF image up to 5 MB', 'error');
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);

    try {
      const { url } = await uploadAccountImage(file, kind);
      await onUploaded(url);
      showToast(isLogo ? 'Business logo updated' : 'Profile photo updated');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not upload image', 'error');
    } finally {
      URL.revokeObjectURL(localPreview);
      setPreviewUrl(null);
      setUploading(false);
    }
  };

  return (
    <div className={`account-avatar-upload${isLogo ? ' account-avatar-upload--logo' : ''}`}>
      <button
        type="button"
        className="account-avatar-upload__ring"
        onClick={openPicker}
        disabled={isBusy}
        aria-label={isLogo ? 'Upload business logo' : 'Upload profile photo'}
      >
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="account-avatar-upload__image" src={displayUrl} alt="" />
        ) : (
          <span
            className="account-avatar-upload__fallback"
            style={{ backgroundColor: fallbackColor }}
          >
            {displayInitials}
          </span>
        )}
        <span className="account-avatar-upload__camera" aria-hidden>
          <Camera size={15} strokeWidth={1.75} />
        </span>
        {uploading ? (
          <span className="account-avatar-upload__loading" aria-hidden>
            <span className="account-avatar-upload__spinner" />
          </span>
        ) : null}
      </button>
      <input
        ref={fileRef}
        id={inputId}
        type="file"
        accept={ACCOUNT_IMAGE_ACCEPT}
        className="account-avatar-upload__input"
        onChange={onFileChange}
        tabIndex={-1}
        aria-hidden
      />
    </div>
  );
}
