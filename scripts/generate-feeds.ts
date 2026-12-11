import fs from 'node:fs';
import path from 'node:path';
import { generateRssFeedXml, generateSitemapXml } from '../src/utils/blogFeeds';

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });

const baseUrl = process.env.SITE_URL || 'https://studpal.app';

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), generateSitemapXml(baseUrl), 'utf8');
fs.writeFileSync(path.join(publicDir, 'rss.xml'), generateRssFeedXml(baseUrl), 'utf8');

console.log('Generated public/sitemap.xml and public/rss.xml');
