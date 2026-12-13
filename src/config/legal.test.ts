import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_SEO_REGISTRY, LEGAL_NAV_ITEMS } from './site';
import {
  COOKIE_POLICY_TOC,
  LEGAL_ENTITY_CONFIG,
  LEGAL_NAVIGATION_LINKS,
  PRIVACY_POLICY_TOC,
  TERMS_CONDITIONS_TOC,
  VERIFIED_COOKIE_INVENTORY,
  getUnresolvedLegalFields,
} from './legalData';
import { generateSitemapXml } from '../utils/blogFeeds';

test('legal pages have exact required SEO titles and descriptions', () => {
  assert.equal(
    PAGE_SEO_REGISTRY['privacy-policy'].documentTitle,
    'StudPal Privacy Policy | How We Handle Your Data'
  );
  assert.equal(
    PAGE_SEO_REGISTRY['privacy-policy'].metaDescription,
    'Learn how StudPal collects, uses, stores and protects personal information when you use our AI-powered study companion and learning platform.'
  );

  assert.equal(
    PAGE_SEO_REGISTRY.terms.documentTitle,
    'StudPal Terms & Conditions | Terms of Service'
  );
  assert.equal(
    PAGE_SEO_REGISTRY.terms.metaDescription,
    'Read the StudPal terms and conditions covering accounts, AI study assistance, subscriptions, acceptable use and use of our educational platform.'
  );

  assert.equal(
    PAGE_SEO_REGISTRY['cookie-policy'].documentTitle,
    'StudPal Cookie Policy | Cookies and Tracking Preferences'
  );
  assert.equal(
    PAGE_SEO_REGISTRY['cookie-policy'].metaDescription,
    'Learn how StudPal uses cookies and similar technologies, how they work and how you can manage your privacy preferences.'
  );
});

test('central legal config avoids inventing unverified corporate, age, retention, or billing claims', () => {
  assert.equal(LEGAL_ENTITY_CONFIG.legalEntityName, null);
  assert.equal(LEGAL_ENTITY_CONFIG.registeredAddress, null);
  assert.equal(LEGAL_ENTITY_CONFIG.governingLaw, null);
  assert.equal(LEGAL_ENTITY_CONFIG.minimumUserAge, null);
  assert.equal(LEGAL_ENTITY_CONFIG.retentionPeriods.accountInformation, null);
  assert.equal(LEGAL_ENTITY_CONFIG.mobilePaymentBillingTerms.refundPolicy, null);

  const unresolved = getUnresolvedLegalFields();
  assert.ok(unresolved.length >= 10, 'Unresolved legal fields must be explicitly tracked for review');
});

test('legal navigation, TOCs, verified cookie inventory, and sitemap include all three legal routes', () => {
  assert.deepEqual(
    LEGAL_NAV_ITEMS.map((i) => i.path),
    ['/privacy-policy', '/terms', '/cookie-policy']
  );
  assert.deepEqual(
    LEGAL_NAVIGATION_LINKS.map((i) => i.path),
    ['/privacy-policy', '/terms', '/cookie-policy', '/contact']
  );

  assert.equal(PRIVACY_POLICY_TOC.length, 15);
  assert.equal(TERMS_CONDITIONS_TOC.length, 17);
  assert.equal(COOKIE_POLICY_TOC.length, 10);

  assert.ok(VERIFIED_COOKIE_INVENTORY.some((c) => c.id === 'consent-storage'));

  const sitemap = generateSitemapXml('https://example.org');
  assert.ok(sitemap.includes('https://example.org/privacy-policy'));
  assert.ok(sitemap.includes('https://example.org/terms'));
  assert.ok(sitemap.includes('https://example.org/cookie-policy'));
  assert.ok(sitemap.includes('https://example.org/contact'));
});

test('public legal pages and cookie settings do not expose backend IDs, routes, or env var names', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const root = process.cwd();
  const files = [
    'src/pages/CookiePolicy.tsx',
    'src/pages/PrivacyPolicy.tsx',
    'src/components/modals/CookieConsentManager.tsx',
    'src/config/legalData.ts',
    'src/pages/FAQ.tsx',
    'src/pages/Contact.tsx',
  ];
  const forbiddenPatterns = [
    /GTM-[A-Z0-9]+/,
    /G-DNBGFP9EP6/,
    /xyejebza/,
    /Measurement ID/,
    /\/api\/contact/,
    /VITE_GA_MEASUREMENT_ID/,
    /VITE_CONTACT_ENDPOINT_URL/,
    /LEGAL_ENTITY_CONFIG\./,
  ];

  for (const rel of files) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    // For legalData.ts, allow readEnv('VITE_*') calls but forbid leaking IDs/endpoints/VITE labels
    for (const pattern of forbiddenPatterns) {
      if (rel === 'src/pages/PrivacyPolicy.tsx' && pattern.source === 'LEGAL_ENTITY_CONFIG\\.') {
        assert.equal(
          content.includes('LEGAL_ENTITY_CONFIG.mobileAppAiProviderDetails\''),
          false,
          `${rel} must not display internal config symbol text`
        );
        continue;
      }
      if (rel === 'src/pages/CookiePolicy.tsx' && pattern.source === 'LEGAL_ENTITY_CONFIG\\.') {
        continue;
      }
      if (rel === 'src/config/legalData.ts' && pattern.source === 'LEGAL_ENTITY_CONFIG\\.') {
        continue;
      }
      if (rel === 'src/pages/Contact.tsx' && pattern.source === '\\/api\\/contact') {
        assert.equal(
          content.includes('>/api/contact<'),
          false,
          `${rel} must not render /api/contact in visible UI copy`
        );
        continue;
      }
      assert.equal(
        pattern.test(content),
        false,
        `${rel} must not expose ${pattern}`
      );
    }
  }
});

