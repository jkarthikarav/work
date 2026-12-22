// Run from the repository root with Node.js. No browser or dependencies needed.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const base = new URL('https://jkarthikarav.github.io/work/');
const stamp = '.github/sitemap-check.txt';
const today = new Date().toISOString().slice(0, 10);
const previous = readFileSync(stamp, 'utf8').trim();
const days = (Date.parse(today) - Date.parse(previous)) / 86400000;
if (process.argv.includes('--scheduled') && days < 15) {
  console.log('Next sitemap check in ' + (15 - days) + ' days.');
  process.exit(0);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const pages = git('ls-files', '-z', '--', '*.html', '*.htm').split('\0');
const urls = [];
for (const file of pages) {
  if (!file || /(^|\/)([._]|404\.html?$|node_modules\/|vendor\/)/i.test(file)) continue;
  const head = readFileSync(file, 'utf8').split(/<\/head\s*>/i)[0];
  const meta = head.match(/<meta\b[^>]*>/gi) || [];
  if (meta.some(tag => /\bname\s*=\s*["']?(robots|googlebot)\b/i.test(tag)
    && /\bcontent\s*=\s*["'][^"']*\b(noindex|none)\b/i.test(tag))) continue;
  const path = file.replace(/(^|\/)index\.html?$/, '$1').split('/').map(encodeURIComponent).join('/');
  const loc = new URL(path, base).href.replaceAll('&', '&amp;').replaceAll("'", '&apos;');
  const date = git('log', '-1', '--format=%cI', '--', file).trim();
  const lastmod = new Date(date).toISOString().slice(0, 10);
  urls.push('  <url>\n    <loc>' + loc + '</loc>\n    <lastmod>' + lastmod + '</lastmod>\n  </url>');
}
if (!urls.length) throw new Error('No pages found. Keeping the existing sitemap.');
const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.sort(), '</urlset>', ''].join('\n');
writeFileSync('sitemap.xml', xml);
writeFileSync(stamp, today + '\n');
console.log('Checked ' + urls.length + ' pages.');
