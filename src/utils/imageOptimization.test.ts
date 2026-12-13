import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  OPTIMIZED_IMAGE_MANIFEST,
  getOptimizedDefaultSizes,
  getOptimizedWebpSrcSet,
} from './imageOptimization';
import { OFFICIAL_ASSETS } from '../config/site';

test('every optimized WebP variant exists on disk and is smaller than its source PNG/JPG fallback', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const entries = Object.entries(OPTIMIZED_IMAGE_MANIFEST);
  assert.ok(entries.length >= 13, 'All official hero, mascot, screenshot, and blog images must be registered');

  for (const [originalSrc, config] of entries) {
    const origPath = path.join(publicDir, originalSrc.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(origPath), `Original fallback asset must exist: ${originalSrc}`);
    const origSize = fs.statSync(origPath).size;

    assert.ok(config.webpVariants.length >= 1, `At least one WebP variant required for ${originalSrc}`);
    for (const variant of config.webpVariants) {
      const variantPath = path.join(publicDir, variant.src.replace(/^\/+/, ''));
      assert.ok(fs.existsSync(variantPath), `WebP variant must exist: ${variant.src}`);
      const variantSize = fs.statSync(variantPath).size;
      assert.ok(
        variantSize < origSize,
        `WebP variant ${variant.src} (${variantSize}B) should be smaller than original ${originalSrc} (${origSize}B)`
      );
    }

    const srcSet = getOptimizedWebpSrcSet(originalSrc);
    assert.ok(srcSet && srcSet.includes('.webp'), `srcSet should return WebP URLs for ${originalSrc}`);
    assert.ok(getOptimizedDefaultSizes(originalSrc), `default sizes must be defined for ${originalSrc}`);
  }

  // Hero showcase and Mylo mascot must have multi-width responsive srcSets
  assert.ok(getOptimizedWebpSrcSet(OFFICIAL_ASSETS.heroShowcase.src)?.includes('480w'));
  assert.ok(getOptimizedWebpSrcSet(OFFICIAL_ASSETS.heroShowcase.src)?.includes('768w'));
  assert.ok(getOptimizedWebpSrcSet(OFFICIAL_ASSETS.heroShowcase.src)?.includes('1160w'));
  assert.ok(getOptimizedWebpSrcSet(OFFICIAL_ASSETS.myloMascot.src)?.includes('160w'));
});

test('index.html preloads hero WebP LCP asset, loads Google Fonts non-render-blockingly, and preserves single GTM-P4CD2KHR container', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  // Preserve GTM-P4CD2KHR + Consent Mode v2 untouched and prevent duplicate gtag/js
  const gtmMatches = html.match(/GTM-P4CD2KHR/g) || [];
  assert.ok(gtmMatches.length >= 2 && gtmMatches.length <= 3, 'GTM-P4CD2KHR must be preserved in head bootstrap and noscript');
  assert.ok(!html.includes('googletagmanager.com/gtag/js'), 'Must not reintroduce standalone gtag/js');
  assert.ok(html.includes("gtag('consent', 'default'"), 'Consent Mode v2 default must remain before GTM');

  // Performance hints
  assert.ok(html.includes('rel="preload"'), 'Must preload critical hero WebP / font stylesheet');
  assert.ok(html.includes('/assets/opt/hero-showcase-768.webp'), 'Hero WebP preload must be present');
  assert.ok(html.includes('fetchpriority="high"'), 'Hero WebP preload must carry fetchpriority=high');
  assert.ok(html.includes('media="print"'), 'Google Fonts stylesheet must load non-render-blockingly');
  assert.ok(html.includes('Bricolage+Grotesque') && html.includes('Plus+Jakarta+Sans'), 'Existing StudPal fonts must be preserved');
});

test('vercel.json configures immutable caching for hashed bundles/WebP assets and preserves SEO routes', () => {
  const vercelConfig = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
  ) as {
    headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
  };

  const assetsRule = vercelConfig.headers.find((rule) => rule.source === '/assets/(.*)');
  assert.ok(assetsRule, 'vercel.json must configure caching for /assets/(.*)');
  assert.ok(
    assetsRule.headers.some(
      (h) => h.key === 'Cache-Control' && h.value.includes('immutable') && h.value.includes('31536000')
    ),
    '/assets/(.*) must use 1-year immutable caching'
  );

  const rssRule = vercelConfig.headers.find((rule) => rule.source === '/rss.xml');
  assert.ok(rssRule, 'vercel.json must configure headers for /rss.xml');
  assert.ok(vercelConfig.headers.some((rule) => rule.source === '/sitemap.xml'));
  assert.ok(vercelConfig.headers.some((rule) => rule.source === '/robots.txt'));
});
