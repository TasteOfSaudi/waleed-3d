// GitHub Pages is static: give every region route a real index.html so deep links return HTTP 200,
// and keep 404.html as the app shell for any other path.
import fs from 'node:fs';
import path from 'node:path';

const shell = fs.readFileSync('dist/index.html', 'utf8');
const src = fs.readFileSync('src/data/regions.ts', 'utf8');
const ids = [...src.matchAll(/^\s{4}id: '([a-z]+)',$/gm)].map((m) => m[1]);
if (ids.length !== 13) throw new Error(`expected 13 regions, found ${ids.length}`);
for (const id of ids) {
  const dir = path.join('dist', 'region', id);
  fs.mkdirSync(dir, { recursive: true });
  // per-route canonical and og:url so each region page points at its own address
  const page = shell.replace(/(rel="canonical" href="|property="og:url" content=")([^"]+)"/g, (_, attr, url) => `${attr}${url}region/${id}/"`);
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}
fs.writeFileSync('dist/404.html', shell);
fs.writeFileSync('dist/.nojekyll', '');
console.log(`SPA routes written for ${ids.length} regions`);
