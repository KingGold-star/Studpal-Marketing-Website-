/**
 * Central SEO, Domain, Indexing Safety, and Google Search Console Configuration
 *
 * IMPORTANT PROJECT STATUS:
 * StudPal has NOT purchased its production domain yet.
 * Keep `productionDomain` and `productionBaseUrl` as `null` (and `domainStatus: 'not_purchased'`)
 * until the official domain is purchased and configured.
 *
 * HOW TO ACTIVATE PRODUCTION DOMAIN & GOOGLE SEARCH CONSOLE LATER:
 * Option A (Recommended — Environment Variables in Vercel / Hosting Provider):
 *   VITE_PRODUCTION_DOMAIN=yourdomain.com
 *   VITE_PRODUCTION_BASE_URL=https://yourdomain.com
 *   VITE_SITE_ENV=production
 *   VITE_ENABLE_INDEXING=true
 *   VITE_GSC_VERIFICATION_METHOD=dns_txt        # or html_meta / html_file
 *   VITE_GSC_VERIFICATION_TOKEN=                # only set for html_meta; leave empty for DNS TXT
 *
 * Option B (Single-File Config Edit):
 *   Update `DEFAULT_SITE_CONFIG` below after purchasing the domain, then run:
 *   `npx tsx scripts/generate-feeds.ts` and rebuild (`npm run build`).
 */

export type DomainStatus = 'not_purchased' | 'configured';
export type SiteEnvironment = 'development' | 'staging' | 'preview' | 'production';
export type GscVerificationStatus = 'not_configured' | 'prepared' | 'verified';
export type GscVerificationMethod = 'dns_txt' | 'html_meta' | 'html_file' | null;

export interface SearchConsoleConfig {
  verificationStatus: GscVerificationStatus;
  verificationMethod: GscVerificationMethod;
  verificationToken: string | null;
}

export interface SiteDomainConfig {
  brandName: string;
  productionDomain: string | null;
  productionBaseUrl: string | null;
  domainStatus: DomainStatus;
  environment: SiteEnvironment;
  indexingEnabled: boolean;
  searchConsole: SearchConsoleConfig;
}

export type EnvRecord = Record<string, string | boolean | undefined>;

/**
 * Default pre-domain configuration.
 * Never hardcode an unpurchased, placeholder, or preview domain here.
 */
export const DEFAULT_SITE_CONFIG: SiteDomainConfig = {
  brandName: 'StudPal',
  productionDomain: null,
  productionBaseUrl: null,
  domainStatus: 'not_purchased',
  environment: 'staging',
  indexingEnabled: false,
  searchConsole: {
    verificationStatus: 'not_configured',
    verificationMethod: null,
    verificationToken: null,
  },
};

export const SEO_ROBOTS_DIRECTIVES = {
  indexableProduction:
    'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  noindexStagingOrPreview: 'noindex, nofollow',
  noindexErrorPage: 'noindex, nofollow',
} as const;

const DISALLOWED_PRODUCTION_HOST_PATTERNS: readonly RegExp[] = [
  /^localhost$/i,
  /^127(?:\.\d{1,3}){3}$/,
  /^0\.0\.0\.0$/,
  /\.local$/i,
  /\.localhost$/i,
  /\.internal$/i,
  /\.run\.app$/i,
  /^ais-(?:dev|pre)-/i,
];

const PLACEHOLDER_TOKEN_PATTERNS: readonly RegExp[] = [
  /^your[_-]?/i,
  /^replace[_-]?/i,
  /^example/i,
  /^placeholder/i,
  /^todo/i,
  /^xxx+$/i,
  /^test[_-]?token$/i,
];

function readRuntimeEnv(): EnvRecord {
  const env: EnvRecord = {};

  if (typeof process !== 'undefined' && process.env) {
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined) {
        env[key] = value;
      }
    }
  }

  try {
    const viteEnv = (import.meta as ImportMeta & { env?: EnvRecord }).env;
    if (viteEnv && typeof viteEnv === 'object') {
      for (const [key, value] of Object.entries(viteEnv)) {
        if (value !== undefined) {
          env[key] = value;
        }
      }
    }
  } catch {
    // Ignore when executed in pure Node environments without import.meta.env
  }

  return env;
}

function getEnvString(env: EnvRecord, key: string): string | null {
  const raw = env[key];
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function isDisallowedProductionHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (!normalized || !normalized.includes('.')) {
    return true;
  }
  return DISALLOWED_PRODUCTION_HOST_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function normalizeProductionDomain(rawDomain: string | null | undefined): string | null {
  if (!rawDomain) return null;
  const trimmed = rawDomain.trim();
  if (!trimmed) return null;

  try {
    const candidateUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidateUrl);
    const hostname = parsed.hostname.toLowerCase();
    if (isDisallowedProductionHost(hostname)) {
      return null;
    }
    return hostname;
  } catch {
    return null;
  }
}

export function normalizeProductionBaseUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed || !/^https:\/\//i.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (isDisallowedProductionHost(hostname)) {
      return null;
    }
    return `https://${parsed.host}`;
  } catch {
    return null;
  }
}

function normalizeSiteEnvironment(rawEnv: string | null | undefined): SiteEnvironment | null {
  if (!rawEnv) return null;
  const normalized = rawEnv.trim().toLowerCase();
  if (
    normalized === 'development' ||
    normalized === 'staging' ||
    normalized === 'preview' ||
    normalized === 'production'
  ) {
    return normalized;
  }
  return null;
}

function normalizeGscMethod(rawMethod: string | null | undefined): GscVerificationMethod {
  if (!rawMethod) return null;
  const normalized = rawMethod.trim().toLowerCase();
  if (normalized === 'dns_txt' || normalized === 'html_meta' || normalized === 'html_file') {
    return normalized;
  }
  return null;
}

export function sanitizeGscVerificationToken(rawToken: string | null | undefined): string | null {
  if (!rawToken) return null;
  const trimmed = rawToken.trim();
  if (trimmed.length < 16 || /\s/.test(trimmed)) {
    return null;
  }
  if (PLACEHOLDER_TOKEN_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return null;
  }
  return trimmed;
}

/**
 * Resolves central site domain, indexing, and Search Console configuration.
 * Never guesses a domain, never defaults to an unpurchased domain, and never
 * treats staging/preview environments as indexable.
 */
export function resolveSiteConfig(envOverrides?: EnvRecord): SiteDomainConfig {
  const env = envOverrides ?? readRuntimeEnv();

  const rawBaseUrl = getEnvString(env, 'VITE_PRODUCTION_BASE_URL');
  const rawDomain = getEnvString(env, 'VITE_PRODUCTION_DOMAIN');

  let productionBaseUrl = normalizeProductionBaseUrl(rawBaseUrl);
  let productionDomain = normalizeProductionDomain(rawDomain);

  if (!productionBaseUrl && productionDomain) {
    productionBaseUrl = `https://${productionDomain}`;
  }

  if (productionBaseUrl && !productionDomain) {
    productionDomain = normalizeProductionDomain(productionBaseUrl);
  }

  // Fallback to explicit single-file config if populated manually
  if (!productionBaseUrl && DEFAULT_SITE_CONFIG.productionBaseUrl) {
    productionBaseUrl = normalizeProductionBaseUrl(DEFAULT_SITE_CONFIG.productionBaseUrl);
  }
  if (!productionDomain && DEFAULT_SITE_CONFIG.productionDomain) {
    productionDomain = normalizeProductionDomain(DEFAULT_SITE_CONFIG.productionDomain);
  }
  if (!productionBaseUrl && productionDomain) {
    productionBaseUrl = `https://${productionDomain}`;
  }

  const domainStatus: DomainStatus =
    productionDomain && productionBaseUrl ? 'configured' : 'not_purchased';

  const envEnvironment = normalizeSiteEnvironment(getEnvString(env, 'VITE_SITE_ENV'));
  const environment: SiteEnvironment = envEnvironment ?? DEFAULT_SITE_CONFIG.environment;

  const enableIndexingFlag =
    (getEnvString(env, 'VITE_ENABLE_INDEXING') || '').toLowerCase() === 'true';

  const indexingEnabled =
    domainStatus === 'configured' &&
    environment === 'production' &&
    (enableIndexingFlag || DEFAULT_SITE_CONFIG.indexingEnabled);

  const envGscMethod = normalizeGscMethod(getEnvString(env, 'VITE_GSC_VERIFICATION_METHOD'));
  const envGscToken = sanitizeGscVerificationToken(
    getEnvString(env, 'VITE_GSC_VERIFICATION_TOKEN')
  );

  const verificationMethod = envGscMethod ?? DEFAULT_SITE_CONFIG.searchConsole.verificationMethod;
  const verificationToken =
    envGscToken ?? sanitizeGscVerificationToken(DEFAULT_SITE_CONFIG.searchConsole.verificationToken);

  let verificationStatus: GscVerificationStatus = DEFAULT_SITE_CONFIG.searchConsole.verificationStatus;
  if (
    domainStatus === 'configured' &&
    ((verificationMethod === 'html_meta' && Boolean(verificationToken)) ||
      verificationMethod === 'dns_txt' ||
      verificationMethod === 'html_file')
  ) {
    verificationStatus = 'prepared';
  }

  return {
    brandName: DEFAULT_SITE_CONFIG.brandName,
    productionDomain,
    productionBaseUrl,
    domainStatus,
    environment,
    indexingEnabled,
    searchConsole: {
      verificationStatus,
      verificationMethod,
      verificationToken: verificationMethod === 'html_meta' ? verificationToken : null,
    },
  };
}

export const siteConfig: SiteDomainConfig = resolveSiteConfig();

export function hasConfiguredProductionDomain(config: SiteDomainConfig = siteConfig): boolean {
  return (
    config.domainStatus === 'configured' &&
    Boolean(config.productionDomain) &&
    Boolean(config.productionBaseUrl)
  );
}

export function getProductionBaseUrl(config: SiteDomainConfig = siteConfig): string | null {
  return hasConfiguredProductionDomain(config) ? config.productionBaseUrl : null;
}

export function isProductionIndexingEnabled(config: SiteDomainConfig = siteConfig): boolean {
  return (
    hasConfiguredProductionDomain(config) &&
    config.environment === 'production' &&
    config.indexingEnabled === true
  );
}

export function normalizeCanonicalPath(pathname: string): string {
  const cleanPath = (pathname || '/').split('?')[0]?.split('#')[0] || '/';
  if (cleanPath === '' || cleanPath === '/') {
    return '/';
  }
  const prefixed = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return prefixed.replace(/\/+$/, '') || '/';
}

/**
 * Builds a clean, self-referencing canonical URL ONLY when a verified production base URL
 * is available. Returns `null` when the domain has not been purchased/configured.
 */
export function buildCanonicalUrl(
  pathname: string,
  originOrConfig: string | SiteDomainConfig | null = siteConfig
): string | null {
  const resolvedBase =
    typeof originOrConfig === 'string'
      ? normalizeProductionBaseUrl(originOrConfig)
      : originOrConfig === null
        ? null
        : getProductionBaseUrl(originOrConfig);

  if (!resolvedBase) {
    return null;
  }

  const normalizedPath = normalizeCanonicalPath(pathname);
  return `${resolvedBase}${normalizedPath}`;
}

export function resolveAbsoluteAssetUrl(
  assetPath: string,
  originOrConfig: string | SiteDomainConfig | null = siteConfig
): string | null {
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }

  const resolvedBase =
    typeof originOrConfig === 'string'
      ? normalizeProductionBaseUrl(originOrConfig)
      : originOrConfig === null
        ? null
        : getProductionBaseUrl(originOrConfig);

  if (!resolvedBase) {
    return null;
  }

  const normalizedAsset = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${resolvedBase}${normalizedAsset}`;
}

/**
 * Resolves the `<meta name="robots">` content value.
 * - Staging, preview, development, or unconfigured-domain deployments ALWAYS receive `noindex, nofollow`.
 * - Non-indexable routes (404, missing article/category) ALWAYS receive `noindex, nofollow`.
 * - Only real production deployments with indexing explicitly enabled emit `index, follow`.
 */
export function getRobotsMetaContent(
  pageIsIndexable: boolean,
  config: SiteDomainConfig = siteConfig
): string {
  if (!pageIsIndexable) {
    return SEO_ROBOTS_DIRECTIVES.noindexErrorPage;
  }
  if (!isProductionIndexingEnabled(config)) {
    return SEO_ROBOTS_DIRECTIVES.noindexStagingOrPreview;
  }
  return SEO_ROBOTS_DIRECTIVES.indexableProduction;
}

/**
 * Returns the Google Search Console HTML meta verification token ONLY when
 * `verificationMethod === 'html_meta'` and a non-empty, non-placeholder token is set.
 */
export function getGscVerificationMetaToken(config: SiteDomainConfig = siteConfig): string | null {
  if (config.searchConsole.verificationMethod !== 'html_meta') {
    return null;
  }
  return sanitizeGscVerificationToken(config.searchConsole.verificationToken);
}

/**
 * Generates `/robots.txt` dynamically from central site configuration.
 *
 * Notice on staging/preview safety:
 * We allow crawling in `robots.txt` so search engines can fetch pages and obey
 * the `<meta name="robots" content="noindex, nofollow">` directive cleanly
 * (blocking via `Disallow: /` prevents crawlers from seeing `noindex`).
 *
 * The `Sitemap:` directive is ONLY emitted once a real production domain is configured.
 */
export function generateRobotsTxt(config: SiteDomainConfig = siteConfig): string {
  const productionBaseUrl = getProductionBaseUrl(config);
  const lines: string[] = [
    '# StudPal robots.txt',
    '# Public pages and static assets are crawlable.',
    'User-agent: *',
    'Allow: /',
  ];

  if (productionBaseUrl) {
    lines.push('', `Sitemap: ${productionBaseUrl}/sitemap.xml`);
  } else {
    lines.push(
      '',
      '# Sitemap directive is intentionally omitted until StudPal configures its purchased production domain.',
      '# Staging/preview deployments enforce <meta name="robots" content="noindex, nofollow"> in document HTML.'
    );
  }

  return `${lines.join('\n')}\n`;
}
