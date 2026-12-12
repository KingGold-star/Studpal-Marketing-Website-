import fs from 'node:fs';
import path from 'node:path';
import {
  generateRobotsTxt,
  hasConfiguredProductionDomain,
  resolveSiteConfig,
} from '../src/config/seo';
import {
  generateRssFeedXml,
  generateSitemapXml,
  getIndexableSitemapRoutes,
} from '../src/utils/blogFeeds';

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });

const config = resolveSiteConfig();

fs.writeFileSync(path.join(publicDir, 'robots.txt'), generateRobotsTxt(config), 'utf8');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), generateSitemapXml(config), 'utf8');
fs.writeFileSync(path.join(publicDir, 'rss.xml'), generateRssFeedXml(config), 'utf8');

const routeCount = getIndexableSitemapRoutes().length;
if (hasConfiguredProductionDomain(config)) {
  console.log(
    `Generated public/robots.txt, public/sitemap.xml (${routeCount} URLs), and public/rss.xml for ${config.productionBaseUrl}`
  );
} else {
  console.log(
    `Generated pre-domain public/robots.txt, public/sitemap.xml (0 published URLs; ${routeCount} routes prepared), and public/rss.xml — production domain not yet configured.`
  );
}
