import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

export function getUploadsDir(): string {
  const dir = resolve(process.env.UPLOADS_DIR || './data/uploads');
  mkdirSync(dir, { recursive: true });
  return dir;
}

function detectImageType(buf: Uint8Array): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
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
  // WebP: RIFF....WEBP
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
