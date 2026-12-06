/*
 * Astro-Integration: schreibt nach dem Build sitemap.xml, robots.txt und .htaccess nach dist/.
 */
import { writeFile } from 'node:fs/promises';
import { getCatalog } from '../../src/scripts/catalog/load.js';
import { getGiftRules } from '../../src/scripts/checkout/gift-build.js';
import { htaccess } from './htaccess.js';
import { loadLegacyProductPaths } from './legacy-urls.js';
import { robotsTxt } from './robots.js';
import { sitemapXml } from './sitemap.js';

/** Ohne Gift Cards ist /gift-card/ nur eine Weiterleitung: nicht in die Sitemap. */
async function listedPaths(pages) {
  const gift = await getGiftRules();
  return pages.map((page) => page.pathname).filter((path) => gift.activas || path !== 'gift-card/');
}

async function writeFiles(dir, site, pages) {
  const [products, legacyPaths, pathnames] = await Promise.all([
    getCatalog(),
    loadLegacyProductPaths(),
    listedPaths(pages),
  ]);
  await Promise.all([
    writeFile(new URL('sitemap.xml', dir), sitemapXml(site, pathnames)),
    writeFile(new URL('robots.txt', dir), robotsTxt(site)),
    writeFile(new URL('.htaccess', dir), htaccess(products, legacyPaths)),
  ]);
}

export function seoFiles() {
  let site;
  return {
    name: 'scentscape-seo-files',
    hooks: {
      'astro:config:done': ({ config }) => (site = config.site),
      'astro:build:done': ({ dir, pages }) => writeFiles(dir, site, pages),
    },
  };
}
