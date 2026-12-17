// Checks on the built site (run `npm run build` first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFileSync(new URL(path, dist), 'utf8');
const pages = { en: read('index.html'), fr: read('fr/index.html') };

for (const [locale, html] of Object.entries(pages)) {
  test(`${locale}: html lang and both hreflang alternates`, () => {
    assert.match(html, new RegExp(`<html[^>]*lang="${locale}"`));
    assert.match(html, /hreflang="en"/);
    assert.match(html, /hreflang="fr"/);
  });

  test(`${locale}: strict CSP meta, no unsafe-inline or unsafe-eval`, () => {
    const csp = html.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/i);
    assert.ok(csp, 'CSP meta tag missing');
    assert.doesNotMatch(csp[1], /unsafe-inline|unsafe-eval/);
    assert.match(csp[1], /default-src 'self'/);
    assert.match(csp[1], /object-src 'none'/);
  });

  test(`${locale}: no inline style attributes (the CSP would block them)`, () => {
    assert.doesNotMatch(html, /\sstyle="/);
  });

  test(`${locale}: no data: URIs (fonts and images must be files)`, () => {
    assert.doesNotMatch(html, /(?:src|href)="data:/);
  });

  test(`${locale}: every image has alt text`, () => {
    for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
      assert.match(img, /\salt="[^"]+"/, img);
    }
  });

  test(`${locale}: external links in a new tab use noopener`, () => {
    for (const a of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? []) {
      assert.match(a, /rel="[^"]*noopener[^"]*"/, a);
    }
  });

  test(`${locale}: every in-page anchor points to an existing id`, () => {
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, id] of html.matchAll(/href="(?:\/fr\/?)?#([^"]+)"/g)) {
      assert.ok(ids.has(id), `missing #${id}`);
    }
  });

  test(`${locale}: exactly one h1, the headline`, () => {
    const h1 = html.match(/<h1\b[^>]*>/g) ?? [];
    assert.equal(h1.length, 1);
  });

  test(`${locale}: the loicode logo and the name are on the page`, () => {
    assert.match(html, /loi<b>code<\/b>/);
    assert.match(html, /Loïc Joel Naoussi/);
  });

  test(`${locale}: the sequence has a still image fallback and five steps`, () => {
    assert.match(html, /class="seq-still"[^>]*src="\/sequence\/frame_120\.webp"|src="\/sequence\/frame_120\.webp"[^>]*class="seq-still"/);
    assert.equal((html.match(/data-step="/g) ?? []).length, 5);
  });

  test(`${locale}: canonical URL is on loicode.netlify.app`, () => {
    assert.match(html, /<link rel="canonical" href="https:\/\/loicode\.netlify\.app\//);
  });

  test(`${locale}: no phone number is published`, () => {
    assert.doesNotMatch(html, /\+237|tel:/);
  });
}

test('the two languages differ (French is really translated)', () => {
  assert.notEqual(pages.en, pages.fr);
  assert.match(pages.fr, /Parcours/);
});

test('security headers file is published', () => {
  const headers = read('_headers');
  for (const h of [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy',
  ]) {
    assert.match(headers, new RegExp(h));
  }
  assert.match(headers, /frame-ancestors 'none'/);
});

test('static assets referenced by the page exist', () => {
  assert.ok(existsSync(new URL('loicode.svg', dist)));
  assert.ok(existsSync(new URL('images/loic.webp', dist)));
  for (let i = 0; i < 160; i++) {
    assert.ok(existsSync(new URL(`sequence/frame_${String(i).padStart(3, '0')}.webp`, dist)), `frame ${i}`);
  }
});
