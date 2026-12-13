import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {
  buildCanonicalUrl,
  generateRobotsTxt,
  getGscVerificationMetaToken,
  getProductionBaseUrl,
  getRobotsMetaContent,
  resolveAbsoluteAssetUrl,
  resolveSiteConfig,
} from './src/config/seo';
import {BRAND_IDENTITY, OFFICIAL_ASSETS, PAGE_SEO_REGISTRY} from './src/config/site';
import {generateRssFeedXml, generateSitemapXml} from './src/utils/blogFeeds';
import {POST as handleContactPost} from './api/contact';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const resolvedSeoConfig = resolveSiteConfig(env);

  let resolvedOutDir = path.resolve(__dirname, 'dist');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'studpal-local-api-dev-middleware',
        configureServer(server): void {
          server.middlewares.use('/api/contact', async (req, res, next) => {
            if (req.url && req.url !== '/' && !req.url.startsWith('/?')) {
              next();
              return;
            }
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({error: 'Method not allowed'}));
              return;
            }
            try {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
                chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
              }
              const bodyBuffer = Buffer.concat(chunks);
              const headers = new Headers();
              for (const [key, value] of Object.entries(req.headers)) {
                if (typeof value === 'string') {
                  headers.set(key, value);
                } else if (Array.isArray(value)) {
                  headers.set(key, value.join(', '));
                }
              }
              const webRequest = new Request('http://localhost:3000/api/contact', {
                method: 'POST',
                headers,
                body: bodyBuffer,
              });
              const webResponse = await handleContactPost(webRequest);
              res.statusCode = webResponse.status;
              webResponse.headers.forEach((value, key) => {
                res.setHeader(key, value);
              });
              res.end(await webResponse.text());
            } catch (err) {
              console.error('[vite-dev] /api/contact error:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({error: 'Internal server error'}));
            }
          });
        },
      },
      {
        name: 'studpal-seo-and-gsc-readiness',
        configResolved(config): void {
          resolvedOutDir = path.resolve(config.root, config.build.outDir);
        },
        transformIndexHtml(html: string): string {
          const robotsContent = getRobotsMetaContent(true, resolvedSeoConfig);
          const productionBaseUrl = getProductionBaseUrl(resolvedSeoConfig);
          const canonicalHomeUrl = productionBaseUrl
            ? buildCanonicalUrl('/', productionBaseUrl)
            : null;
          const ogImageUrl = productionBaseUrl
            ? resolveAbsoluteAssetUrl(OFFICIAL_ASSETS.heroShowcase.src, productionBaseUrl)
            : null;
          const mascotLogoUrl = productionBaseUrl
            ? resolveAbsoluteAssetUrl(OFFICIAL_ASSETS.myloMascot.src, productionBaseUrl)
            : null;
          const gscMetaToken = getGscVerificationMetaToken(resolvedSeoConfig);

          const headTags: string[] = [
            `<meta name="robots" content="${escapeHtmlAttr(robotsContent)}" />`,
          ];

          if (gscMetaToken) {
            headTags.push(
              `<meta name="google-site-verification" content="${escapeHtmlAttr(gscMetaToken)}" />`
            );
          }

          if (canonicalHomeUrl) {
            headTags.push(
              `<link rel="canonical" href="${escapeHtmlAttr(canonicalHomeUrl)}" />`,
              `<meta property="og:url" content="${escapeHtmlAttr(canonicalHomeUrl)}" />`
            );
          }

          if (ogImageUrl) {
            headTags.push(
              `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
              `<meta property="og:image:alt" content="${escapeHtmlAttr(OFFICIAL_ASSETS.heroShowcase.alt)}" />`,
              `<meta property="og:image:width" content="${OFFICIAL_ASSETS.heroShowcase.width}" />`,
              `<meta property="og:image:height" content="${OFFICIAL_ASSETS.heroShowcase.height}" />`,
              `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
              `<meta name="twitter:image:alt" content="${escapeHtmlAttr(OFFICIAL_ASSETS.heroShowcase.alt)}" />`
            );
          }

          const organizationNode: Record<string, unknown> = {
            '@type': 'Organization',
            ...(canonicalHomeUrl
              ? {
                  '@id': `${canonicalHomeUrl}#organization`,
                  url: canonicalHomeUrl,
                }
              : {}),
            name: BRAND_IDENTITY.name,
            ...(mascotLogoUrl
              ? {
                  logo: {
                    '@type': 'ImageObject',
                    url: mascotLogoUrl,
                    width: OFFICIAL_ASSETS.myloMascot.width,
                    height: OFFICIAL_ASSETS.myloMascot.height,
                  },
                }
              : {}),
            description: BRAND_IDENTITY.tagline,
          };

          const initialJsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
              organizationNode,
              {
                '@type': 'WebSite',
                ...(canonicalHomeUrl
                  ? {
                      '@id': `${canonicalHomeUrl}#website`,
                      url: canonicalHomeUrl,
                      publisher: {'@id': `${canonicalHomeUrl}#organization`},
                    }
                  : {}),
                name: BRAND_IDENTITY.name,
                inLanguage: 'en',
                description: PAGE_SEO_REGISTRY.home.metaDescription,
              },
              {
                '@type': 'SoftwareApplication',
                name: BRAND_IDENTITY.name,
                applicationCategory: 'EducationalApplication',
                operatingSystem: 'Android, iOS',
                ...(canonicalHomeUrl
                  ? {
                      url: canonicalHomeUrl,
                      publisher: {'@id': `${canonicalHomeUrl}#organization`},
                    }
                  : {}),
                description: PAGE_SEO_REGISTRY.home.metaDescription,
                offers: {
                  '@type': 'Offer',
                  name: 'StudPal Free',
                  price: '0',
                  priceCurrency: 'USD',
                },
              },
            ],
          };

          headTags.push(
            `<script id="studpal-initial-jsonld" type="application/ld+json">${JSON.stringify(initialJsonLd)}</script>`
          );

          return html.replace('<!-- STUDPAL_DYNAMIC_SEO_HEAD -->', headTags.join('\n    '));
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          if (!fs.existsSync(resolvedOutDir)) {
            return;
          }
          fs.writeFileSync(
            path.join(resolvedOutDir, 'robots.txt'),
            generateRobotsTxt(resolvedSeoConfig),
            'utf8'
          );
          fs.writeFileSync(
            path.join(resolvedOutDir, 'sitemap.xml'),
            generateSitemapXml(resolvedSeoConfig),
            'utf8'
          );
          fs.writeFileSync(
            path.join(resolvedOutDir, 'rss.xml'),
            generateRssFeedXml(resolvedSeoConfig),
            'utf8'
          );
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string): string | undefined {
            if (id.includes('node_modules')) {
              if (
                id.includes('/react/') ||
                id.includes('/react-dom/') ||
                id.includes('/scheduler/')
              ) {
                return 'vendor-react';
              }
              if (id.includes('/react-router')) {
                return 'vendor-router';
              }
              if (id.includes('/lucide-react/')) {
                return 'vendor-icons';
              }
              if (id.includes('/@firebase/auth/') || id.includes('/firebase/auth/')) {
                return 'vendor-firebase-auth';
              }
              if (id.includes('/@firebase/storage/') || id.includes('/firebase/storage/')) {
                return 'vendor-firebase-storage';
              }
              if (
                id.includes('/@firebase/firestore/') ||
                id.includes('/firebase/firestore/') ||
                id.includes('/@firebase/webchannel-wrapper/')
              ) {
                return 'vendor-firebase-firestore';
              }
            }
            if (
              id.includes('/src/config/blogPublishedBatch') ||
              id.includes('/src/config/blogRoadmap') ||
              id.includes('/src/config/blogArticleBuilder') ||
              id.includes('/src/config/blogData')
            ) {
              return 'blog-editorial-data';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
