// GitHub Pages is static: give every region route a real index.html so deep links return HTTP 200,
// and keep 404.html as the app shell for any other path under the project site (/waleed-3d/...).
import fs from 'node:fs';
import path from 'node:path';

const shell = fs.readFileSync('dist/index.html', 'utf8');
const src = fs.readFileSync('src/data/regions.ts', 'utf8');
const ids = [...src.matchAll(/^\s{4}id: '([a-z]+)',\r?$/gm)].map((m) => m[1]);
if (ids.length !== 13) throw new Error(`expected 13 regions, found ${ids.length}`);
// region names, same order as ids, for per-page titles
const names = [...src.matchAll(/^\s{4}name: '([^']+)',\r?$/gm)].map((m) => m[1]);
if (names.length !== 13) throw new Error(`expected 13 region names, found ${names.length}`);

for (const [i, id] of ids.entries()) {
  const dir = path.join('dist', 'region', id);
  fs.mkdirSync(dir, { recursive: true });
  // per-route canonical, og:url and titles so each region page describes its own address
  const title = `${names[i]} — مذاق المملكة — التجربة ثلاثية الأبعاد`;
  const page = shell
    .replace(/(rel="canonical" href="|property="og:url" content=")([^"]+)"/g, (_, attr, url) => `${attr}${url}region/${id}/"`)
    .replace(/<title>[^<]+<\/title>/, `<title>${title}</title>`)
    .replace(/(property="og:title" content="|name="twitter:title" content=")[^"]+"/g, (_, attr) => `${attr}${title}"`);
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}
fs.writeFileSync('dist/404.html', shell);
fs.writeFileSync('dist/.nojekyll', '');
console.log(`SPA routes written for ${ids.length} regions`);
