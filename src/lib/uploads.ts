import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { put } from '@vercel/blob';

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

export function getUploadsDir(): string {
  const dir = resolve(process.env.UPLOADS_DIR || './data/uploads');
  mkdirSync(dir, { recursive: true });
  return dir;
}

function detectImageType(buf: Uint8Array): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export async function saveValidatedImageUpload(file: File): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (file.size === 0) return { ok: false, error: 'File gambar kosong.' };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: 'Ukuran gambar maksimal 3 MB.' };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(bytes);
  if (!detected) {
    return { ok: false, error: 'Format harus JPG, PNG, atau WebP asli (SVG/HTML ditolak demi keamanan).' };
  }

  const filename = `${randomUUID()}.${detected.ext}`;

  // Use Vercel Blob when configured (static token, or OIDC via request header/env/file)
  const hasBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
  const hasBlobOidc = Boolean(
    process.env.BLOB_STORE_ID?.trim() &&
      (process.env.VERCEL === '1' ||
        process.env.VERCEL_OIDC_TOKEN?.trim() ||
        process.env.VERCEL_OIDC_TOKEN_FILE?.trim()),
  );
  if (hasBlobToken || hasBlobOidc) {
    try {
      const blob = await put(`uploads/${filename}`, Buffer.from(bytes), {
        access: 'public',
        contentType: detected.mime,
        addRandomSuffix: false,
      });
      return { ok: true, url: blob.url };
    } catch (err) {
      console.error('[uploads] Vercel Blob upload failed:', err instanceof Error ? err.message : err);
      return { ok: false, error: 'Gagal upload gambar ke Vercel Blob. Silakan coba lagi atau cek log server.' };
    }
  }

  // Fail closed on Vercel if Blob store is missing (never lose uploads to ephemeral /tmp)
  if (process.env.VERCEL === '1') {
    return { ok: false, error: 'Upload gambar belum dikonfigurasi: sambungkan Vercel Blob di Storage.' };
  }

  // Local development disk fallback
  const fullPath = join(getUploadsDir(), filename);
  writeFileSync(fullPath, bytes);
  return { ok: true, url: `/uploads/${filename}` };
}

export function readUploadedImage(rawName: string): { bytes: Buffer; mime: string } | null {
  const safeName = basename(rawName);
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(safeName)) return null;
  const fullPath = join(getUploadsDir(), safeName);
  if (!existsSync(fullPath)) return null;
  const bytes = readFileSync(fullPath);
  const ext = safeName.split('.').pop()?.toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  return { bytes, mime };
}
