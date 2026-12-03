'use strict';
/* Every local link and asset on every page, and every offline-cached file, must exist in the repository.
   Protects against 404s on GitHub Pages (for example a stylesheet or script that was never committed). */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const pages = fs.readdirSync('.').filter(f => f.endsWith('.html'));
const missing = [];
let checked = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|data:|javascript:|\/\/|#)/.test(target)) continue;
    const file = target.split(/[?#]/)[0];
    if (!file) continue;
    checked++;
    if (!fs.existsSync(path.normalize(file))) missing.push(page + ' -> ' + target);
  }
}
const sw = fs.readFileSync('sw.js', 'utf8');
const cacheList = sw.match(/APP_FILES=\[([^\]]*)\]/);
assert(cacheList, 'sw.js must declare APP_FILES');
for (const m of cacheList[1].matchAll(/'([^']+)'/g)) {
  const file = m[1];
  if (file === './') continue;
  checked++;
  if (!fs.existsSync(path.normalize(file))) missing.push('sw.js cache -> ' + file);
}
assert.deepEqual(missing, [], 'Missing local files:\n  ' + missing.join('\n  '));
console.log('PASS: ' + checked + ' local links, assets and cached files exist across ' + pages.length + ' pages.');
