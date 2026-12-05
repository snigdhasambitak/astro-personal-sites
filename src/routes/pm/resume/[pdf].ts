import { existsSync, readFileSync } from 'node:fs';
import type { APIRoute } from 'astro';
import { site, siteDir } from '../../../lib/site';

const pdfName = `${site.name.replaceAll(' ', '_')}_Resume.pdf`;

export function getStaticPaths() {
  return existsSync(`${siteDir}/${pdfName}`) ? [{ params: { pdf: pdfName } }] : [];
}

export const GET: APIRoute = () =>
  new Response(readFileSync(`${siteDir}/${pdfName}`), { headers: { 'Content-Type': 'application/pdf' } });
