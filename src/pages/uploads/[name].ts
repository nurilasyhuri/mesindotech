import type { APIRoute } from 'astro';
import { readUploadedImage } from '../../lib/uploads';

export const GET: APIRoute = ({ params }) => {
  const name = params.name || '';
  const result = readUploadedImage(name);
  if (!result) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(new Uint8Array(result.bytes), {
    headers: {
      'Content-Type': result.mime,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
