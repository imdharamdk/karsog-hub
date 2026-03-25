'use client';

import { useRef, useState } from 'react';

type ImageUploaderProps = {
  label?: string;
  disabled?: boolean;
  folder?: string;
  onUploaded: (url: string) => void;
};

export default function ImageUploader({ label = 'Upload image', disabled, folder, onUploaded }: ImageUploaderProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  const canUpload = !!cloudName && !!uploadPreset;

  const handlePick = () => {
    if (disabled || uploading || !canUpload) return;
    fileRef.current?.click();
  };

  const handleFile = async (file: File) => {
    setError('');
    setUploading(true);

    try {
      const form = new FormData();
      form.append('file', file);
      form.append('upload_preset', String(uploadPreset));
      if (folder) form.append('folder', folder);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
        method: 'POST',
        body: form
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const message = (data && (data.error?.message || data.message)) || `Upload failed (${res.status})`;
        throw new Error(message);
      }

      const url = data?.secure_url || data?.url;
      if (!url) throw new Error('Upload succeeded but no URL was returned');

      onUploaded(String(url));
    } catch (e: any) {
      setError(e?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn-outline text-xs"
          onClick={handlePick}
          disabled={disabled || uploading || !canUpload}
          title={!canUpload ? 'Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local' : undefined}
        >
          {uploading ? 'Uploading...' : label}
        </button>
        {!canUpload ? (
          <span className="text-xs text-slate-500">
            Cloudinary env missing (set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` + `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`).
          </span>
        ) : null}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
