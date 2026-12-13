import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relativePath), 'utf8');
}

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

test('src/index.css defines global motion tokens, touch/hover separation, reduced-motion overrides, and zero infinite animation loops', () => {
  const css = readProjectFile('src/index.css');

  const requiredTokens = [
    '--motion-micro:',
    '--motion-button:',
    '--motion-card:',
    '--motion-panel:',
    '--motion-page:',
    '--motion-reveal:',
    '--motion-ease:',
  ];
  for (const token of requiredTokens) {
    assert.ok(css.includes(token), `Missing global motion token: ${token}`);
  }

  const requiredPrimitives = [
    '.studpal-btn-interactive',
    '.studpal-card-interactive',
    '.studpal-link-underline',
    '.studpal-input-interactive',
    '.studpal-reveal',
    '.studpal-panel-enter',
    '.studpal-page-enter',
    '.studpal-hero-settle',
    '.studpal-mylo-hover',
  ];
  for (const selector of requiredPrimitives) {
    assert.ok(css.includes(selector), `Missing motion primitive: ${selector}`);
  }

  // Hover elevation gated to fine pointer devices, tap feedback provided for touch devices
  assert.ok(
    css.includes('@media (hover: hover) and (pointer: fine)'),
    'Hover elevation must be gated to fine-pointer hover-capable devices'
  );
  assert.ok(
    css.includes('@media (hover: none)'),
    'Touch devices must have dedicated :active feedback without sticky hover'
  );
  assert.ok(
    css.includes('@media (prefers-reduced-motion: reduce)'),
    'Global reduced-motion media query must be defined'
  );

  // LCP safety: hero settle must not hide hero content at opacity 0
  const heroSettleMatch = css.match(/@keyframes studpalHeroSettle\s*\{[\s\S]*?\n\}/);
  assert.ok(heroSettleMatch, 'studpalHeroSettle keyframe must exist');
  assert.ok(
    !heroSettleMatch[0].includes('opacity: 0'),
    'Hero settle animation must stay at opacity 1 from frame 0 to protect LCP'
  );

  // Zero continuous infinite GPU animation loops
  assert.ok(
    !/animation[^;]*\binfinite\b/i.test(css),
    'CSS must not contain continuous infinite decorative animation loops'
  );
});

test('source tree does not import heavy external animation libraries', () => {
  const srcFiles = collectSourceFiles(path.resolve(process.cwd(), 'src'));
  assert.ok(srcFiles.length > 20, 'Expected full src file list');

  const forbiddenImportPattern =
    /from\s+['"](?:framer-motion|gsap|motion|motion\/react|@react-spring\/web|animejs)['"]/;

  for (const filePath of srcFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.ok(
      !forbiddenImportPattern.test(content),
      `Unexpected external animation library import in ${path.relative(process.cwd(), filePath)}`
    );
  }
});

test('Reveal, ReadingProgressBar, and ScrollToTopButton follow progressive-enhancement and performance rules', () => {
  const reveal = readProjectFile('src/components/ui/Reveal.tsx');
  assert.ok(reveal.includes('prefers-reduced-motion: reduce'), 'Reveal must respect prefers-reduced-motion');
  assert.ok(reveal.includes('IntersectionObserver'), 'Reveal must use native IntersectionObserver');
  assert.ok(reveal.includes('observer.disconnect()'), 'Reveal must disconnect observer once visible');
  assert.ok(reveal.includes('window.innerHeight * 0.96'), 'Reveal must never hide above-the-fold content');

  const progress = readProjectFile('src/components/ui/ReadingProgressBar.tsx');
  assert.ok(progress.includes('scaleX('), 'ReadingProgressBar must animate GPU transform scaleX');
  assert.ok(progress.includes('passive: true'), 'ReadingProgressBar must use passive scroll listeners');
  assert.ok(progress.includes('requestAnimationFrame'), 'ReadingProgressBar must throttle updates via rAF');

  const backToTop = readProjectFile('src/components/ui/ScrollToTopButton.tsx');
  assert.ok(backToTop.includes('prefers-reduced-motion: reduce'), 'ScrollToTopButton must respect reduced motion');
  assert.ok(backToTop.includes('passive: true'), 'ScrollToTopButton must use passive scroll listener');
  assert.ok(backToTop.includes('aria-label="Back to top"'), 'ScrollToTopButton must have accessible label');
});

test('download buttons differentiate live interactive links from restrained not_ready states', () => {
  const androidBtn = readProjectFile('src/components/ui/AndroidDownloadButton.tsx');
  const iosBtn = readProjectFile('src/components/ui/AppStoreButton.tsx');

  for (const [label, source] of [
    ['AndroidDownloadButton', androidBtn],
    ['AppStoreButton', iosBtn],
  ]) {
    assert.ok(source.includes('const isLiveDownload ='), `${label} must compute isLiveDownload`);
    assert.ok(
      source.includes("? 'shadow-sm studpal-btn-interactive cursor-pointer'"),
      `${label} must apply studpal-btn-interactive only when live`
    );
    assert.ok(
      source.includes(": 'transition-colors duration-150 cursor-pointer opacity-90'"),
      `${label} must keep not_ready state visually restrained without hover lift`
    );
    assert.ok(
      source.includes('studpal-panel-enter'),
      `${label} disclosure notice must use studpal-panel-enter`
    );
  }

  assert.ok(androidBtn.includes('data-android-status="not_ready"'));
  assert.ok(iosBtn.includes('data-ios-status="not_ready"'));
});

test('shared navigation, route transitions, blog reading bar, and legal TOC scroll-spy are wired cleanly', () => {
  const routes = readProjectFile('src/routes/AppRoutes.tsx');
  assert.ok(routes.includes('studpal-page-enter'), 'AppRoutes must apply non-blocking route transition');

  const app = readProjectFile('src/App.tsx');
  assert.ok(app.includes('<ScrollToTopButton />'), 'App must mount global ScrollToTopButton');

  const blogPost = readProjectFile('src/pages/BlogPost.tsx');
  assert.ok(blogPost.includes('<ReadingProgressBar />'), 'BlogPost must mount ReadingProgressBar');

  const legalLayout = readProjectFile('src/components/legal/LegalDocumentLayout.tsx');
  assert.ok(legalLayout.includes('IntersectionObserver'), 'LegalDocumentLayout must provide TOC scroll-spy');
  assert.ok(
    legalLayout.includes('prefers-reduced-motion: reduce'),
    'LegalDocumentLayout smooth jump must respect reduced motion'
  );
});
