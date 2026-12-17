// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Public address until a custom domain (loicnaoussi.dev) is bought. Canonical and hreflang URLs use it.
  site: 'https://loicode.netlify.app',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr'],
    routing: { prefixDefaultLocale: false },
  },
  security: {
    // Hash-based CSP: every script and stylesheet Astro emits is hashed into a <meta> policy.
    // Pages must therefore carry no inline style="" attributes (checked by tests/site.test.mjs).
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
        'upgrade-insecure-requests',
      ],
      // Same-origin stylesheet (/art.css) and bundled module scripts.
      styleDirective: { resources: ["'self'"] },
      scriptDirective: { resources: ["'self'"] },
    },
  },
  // No Markdown code blocks on this site: Shiki would need inline styles (blocked by the CSP).
  markdown: { syntaxHighlight: false },
  vite: {
    plugins: [tailwindcss()],
    // Never inline assets as data: URIs (fonts would be blocked by font-src 'self').
    build: { assetsInlineLimit: 0 },
  },
});
