const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
let failed = 0;
const ok = (cond, msg) => cond ? console.log('ok  ' + msg) : (console.error('FAIL ' + msg), failed++);
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

const index = read('index.html');
const build = read('scripts/build-slide-pages.py');
const buildOg = read('scripts/build-og.cjs');
const manifest = JSON.parse(read('og/manifest.json'));
// The current home is the static bilingual V2 (ES /, EN /en/).
// The original narrative remains independently protected on its dedicated routes.
const en = read('en/index.html');
const strip = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const headings = [
  [index, 'es', 'Un buen criterio puede cambiar el rumbo de tu negocio'],
  [en, 'en', 'Sound judgment can change the course of your business']
];
for (const [html, lang, title] of headings) {
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  ok(h1s.length === 1 && strip(h1s[0][1]) === title, lang + ': approved hero, without obsolete reel copy');
  const areas = [...html.matchAll(/<article\b[^>]*\bid="(p[1-4])"[^>]*>/g)].map(m => m[1]);
  ok(areas.join(',') === 'p1,p2,p3,p4', lang + ': all four practice areas in order');
  for (const id of ['inicio','areas','testimonios','preguntas','ideas','firma','oficina','videos']) {
    ok((html.match(new RegExp('\\bid="' + id + '"','g')) || []).length === 1, lang + ': section ' + id + ' unique');
  }
  for (const id of ['areas','preguntas','ideas','firma','oficina']) {
    ok(html.includes('href="#' + id + '"'), lang + ': reachable navigation ' + id);
  }
  const questions = html.match(/<section\b[^>]*\bid="preguntas"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
  ok((questions.match(/class="card c[1-4] qq\b/g) || []).length === 5, lang + ': five current questions');
  ok(!/class="(?:snow|sum)\b/.test(html), lang + ': retired cumulative reel UI must not return');
  ok(!html.includes('El segundo negocio, hasta aquí:') && !html.includes('Historia de dos negocios ·'), lang + ': retired labels absent from home');
  const proof = html.match(/<section id="testimonios"[\s\S]*?<\/section>/)?.[0] || '';
  ok(html.indexOf('id="areas"') < html.indexOf('id="testimonios"') && html.indexOf('id="testimonios"') < html.indexOf('id="preguntas"'), lang + ': evidence after service areas');
  const quotes = [...proof.matchAll(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/g)];
  const expected = ['Santiago Cárdenas','Fernando Hallo','Leonela Loor','Pablo Arosemena Marriott','Carlos Rodríguez','Juan Pablo Z.'];
  ok(quotes.length === expected.length && expected.every((name, i) => strip(quotes[i][1]).includes(name)), lang + ': six approved testimonials and order');
  ok(!!quotes[0] && /150\s/.test(quotes[0][1]) && quotes[0][1].includes(lang === 'es' ? 'Gerente Nacional de Marketing de Multicines' : 'National Marketing Manager at Multicines') && quotes[0][1].includes(lang === 'es' ? 'Fue una experiencia muy provechosa.' : 'It was a very worthwhile experience.'), lang + ': exact Multicines attribution');
  ok((proof.match(/<tr><th scope="row">/g) || []).length === 7 && proof.includes('scope="col"'), lang + ': accessible reputation table');
  ok(!/brebaje|marxist/i.test(proof), lang + ': excluded review absent');
  ok(!/consecuencias-(?:es|en)\.pdf/.test(html), lang + ': retired PDF not reintroduced');
}

ok(build.includes('("historia-de-dos-negocios", "Dos tipos de creadores")'), 'se conserva el slug ES y cambia sólo la etiqueta visible');
ok(build.includes('("en/tale-of-two-businesses", "There are two kinds of businesses")'), 'se conserva el slug EN y la etiqueta usa una frase completa');
ok(!build.includes('/consecuencias-{lang}.pdf'), 'el generador ya no enlaza el PDF retirado');
ok(!build.includes('# PDF de las 17 consecuencias'), 'el generador ya no recrea la fuente del PDF retirado');
ok(!buildOg.includes('consecuencias-'), 'build-og ya no regenera los PDFs retirados');

const generated = [
  'historia-de-dos-negocios/index.html',
  'historia-de-dos-negocios/dos-maneras-de-operar/index.html',
  'apps/index.html',
  'historia-de-dos-negocios/la-informacion-sola-no-basta/index.html',
  'articulos/index.html',
  'libro/index.html',
  'historia-de-dos-negocios/lo-que-pasa-afuera/index.html',
  'reportes/index.html',
  'trayectoria/index.html',
  'historia-de-dos-negocios/datos-no-es-ver/index.html',
  'visores/index.html',
  'tienda-gumroad/index.html',
  'la-escuela-del-dinero/index.html',
  'recursos-gratuitos/index.html',
  'clientes/index.html',
  'historia-de-dos-negocios/la-decision/index.html',
  'contacto/index.html',
  'en/tale-of-two-businesses/index.html',
  'en/tale-of-two-businesses/two-ways-to-operate/index.html',
  'en/apps/index.html',
  'en/tale-of-two-businesses/information-alone-is-not-enough/index.html',
  'en/articles/index.html',
  'en/book/index.html',
  'en/tale-of-two-businesses/what-happens-outside/index.html',
  'en/reports/index.html',
  'en/track-record/index.html',
  'en/tale-of-two-businesses/data-is-not-seeing/index.html',
  'en/business-viewers/index.html',
  'en/gumroad-store/index.html',
  'en/money-school/index.html',
  'en/free-resources/index.html',
  'en/clients/index.html',
  'en/tale-of-two-businesses/the-decision/index.html',
  'en/contact/index.html'
];

for (const p of generated) {
  const html = read(p);
  ok(!/class="snow\b/.test(html), p + ' no muestra bola de nieve');
  ok(!html.includes('Historia de dos negocios'), p + ' no muestra el nombre narrativo ES retirado');
  ok(!html.includes('A tale of two businesses'), p + ' no muestra el nombre narrativo EN retirado');
  ok(!/consecuencias-(?:es|en)\.pdf/.test(html), p + ' no enlaza el PDF retirado');
}
ok(read('historia-de-dos-negocios/index.html').includes('HAY DOS TIPOS DE CREADORES DE NEGOCIOS.'), 'hub ES refleja el nuevo eje');
ok(read('en/tale-of-two-businesses/index.html').includes('THERE ARE TWO KINDS OF BUSINESSES.'), 'hub EN refleja la frase completa');

const retiredOg = /og\/(?:historia|c1|c4|c5|c8|c9)-(?:es|en)\.png/;
ok(!manifest.some(x => retiredOg.test(x.file || '')), 'manifest no regenera tarjetas OG de la narrativa retirada');
for (const p of [
  'historia-de-dos-negocios/index.html',
  'historia-de-dos-negocios/dos-maneras-de-operar/index.html',
  'historia-de-dos-negocios/la-informacion-sola-no-basta/index.html',
  'historia-de-dos-negocios/lo-que-pasa-afuera/index.html',
  'historia-de-dos-negocios/datos-no-es-ver/index.html',
  'historia-de-dos-negocios/la-decision/index.html',
  'en/tale-of-two-businesses/index.html',
  'en/tale-of-two-businesses/two-ways-to-operate/index.html',
  'en/tale-of-two-businesses/information-alone-is-not-enough/index.html',
  'en/tale-of-two-businesses/what-happens-outside/index.html',
  'en/tale-of-two-businesses/data-is-not-seeing/index.html',
  'en/tale-of-two-businesses/the-decision/index.html'
]) ok(read(p).includes('https://jfcarpio.com/og-jfcarpio-v2.png'), p + ' usa OG estable y no la tarjeta narrativa vieja');

// The original stories remain available; their slugs need not be linked from
// the new home, which deliberately has a different navigation model.
for (const route of ['historia-de-dos-negocios','en/tale-of-two-businesses','publicaciones','en/publications']) {
  ok(fs.existsSync(path.join(ROOT, route, 'index.html')), 'preserved route: ' + route);
}
for (const [html, lang, links] of [
  [index,'es',['/friendly123/','/talleres/','/reportes/','/articulos/','/libro/','/test-de-crecimiento/']],
  [en,'en',['/friendly123/','https://workshops.jfcarpio.com/','/en/reports/','/en/articles/','/en/book/','/test-de-crecimiento/']]
]) {
  for (const href of links) ok(html.includes(href), lang + ': current destination ' + href);
}

if (failed) {
  console.error('\nRESUMEN: ' + failed + ' FALLAS');
  process.exit(1);
}
console.log('\nRESUMEN: TODO OK');
