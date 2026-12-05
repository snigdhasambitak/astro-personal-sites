import type { APIRoute } from 'astro';
import { initials } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1b4f72"/><text x="32" y="42" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="600" fill="#ffffff">${initials}</text></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
