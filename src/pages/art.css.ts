import type { APIRoute } from 'astro';
import { artCss } from '../lib/art';

/** Prerendered at build time to dist/art.css. */
export const GET: APIRoute = () => new Response(artCss(), { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
