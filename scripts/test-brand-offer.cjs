const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const exists = name => fs.existsSync(path.join(root, name));

const home = read('index.html');
const enHome = read('en/index.html');
const theme = read('assets/v2/tema.css');
const generator = read('scripts/build-slide-pages.py');
const pages = read('slide-page.css');
const enHub = read('en/tale-of-two-businesses/index.html');
const publications = read('publicaciones/index.html');

assert.match(enHome, /Sound judgment can change/);
assert.ok(!home.includes('There are not two kinds of businesses.'), 'English conclusion must not contradict the main claim');
assert.match(enHub, /<h1>THERE ARE TWO KINDS OF BUSINESSES\.<\/h1>/);
assert.match(generator, /"hub_h1": "THERE ARE TWO KINDS OF BUSINESSES\./);
assert.match(theme, /font-family:'Barlow Condensed'/);
assert.match(theme, /Jost,system-ui,sans-serif/);
for (const html of [home,enHome]) assert(html.includes('href="/assets/v2/tema.css"'));
assert.match(pages, /font-family:'Barlow Condensed'/);
assert.match(pages, /font-family:'Space Mono'/);
for (const name of ['barlow-condensed-700.woff2', 'barlow-condensed-800.woff2', 'barlow-condensed-900.woff2', 'space-mono-400.woff2', 'space-mono-700.woff2']) {
  assert.ok(exists(`assets/fonts/${name}`), `missing ${name}`);
}
assert.match(publications, /font-family:'Lora'/);
assert.match(publications, /family=Space\+Mono/);

for (const [file,canonical,contact] of [
  ['revision-de-lanzamiento/index.html','https://launch-review.jfcarpio.com/es/','https://wa.me/593999905080'],
  ['en/launch-review/index.html','https://launch-review.jfcarpio.com/','https://wa.me/593999905080'],
]) {
  assert.ok(exists(file), `missing ${file}`);
  const html = read(file);
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `${file}: canonical`);
  assert.ok(html.includes(`href="${contact}`), `${file}: contact route`);
  assert.match(html, /<meta name="description"/);
  assert.match(html, /<meta property="og:image"/);
  assert.match(html, /<link rel="icon"/);
  assert.match(html, /<h1>/);
}
assert(home.includes('href="https://jfcarpio.com/revision-de-lanzamiento/"'));
assert(enHome.includes('href="https://jfcarpio.com/en/launch-review/"'));
assert.match(read('apps/index.html'), /href="\/revision-de-lanzamiento\/"/);
assert.match(read('en/apps/index.html'), /href="\/en\/launch-review\/"/);

const es = read('revision-de-lanzamiento/index.html');
const en = read('en/launch-review/index.html');
for (const item of ['404','Título y descripción para buscadores','Favicon','robots.txt','sitemap.xml','Open Graph','Texto alternativo','móvil','carga','error','Términos','Cookies','Analítica','contacto','WebP']) {
  assert.ok(es.toLowerCase().includes(item.toLowerCase()), `ES missing: ${item}`);
}
for (const item of ['404','title','description','favicon','robots.txt','sitemap.xml','Open Graph','alt text','mobile','loading','error','terms','cookies','analytics','contact','WebP']) {
  assert.ok(en.toLowerCase().includes(item.toLowerCase()), `EN missing: ${item}`);
}
// Brand typography regression: public product pages must preserve the exact casing.
// Strategy / private business principles are intentionally NOT stored in this repo.
const exactBrand = 'Made In Cuenca: intuitive business apps';
for (const file of ['index.html', 'en/index.html', 'apps/index.html', 'en/apps/index.html', 'buscaclientes/index.html']) {
  const html = read(file);
  for (const match of html.matchAll(/\bMade\s+in\s+Cuenca(?::\s*intuitive\s+business\s+apps)?/gi)) {
    assert.ok(match[0] === 'Made In Cuenca' || match[0] === exactBrand,
      file + ': brand has invalid capitalisation: ' + match[0]);
  }
}
for (const file of ['apps/index.html', 'en/apps/index.html']) {
  assert.ok(read(file).includes('Made In Cuenca'), file + ': canonical brand wording is missing');
}
console.log('Brand capitalisation: OK (Made In Cuenca)');
console.log('brand + launch offer: OK');
