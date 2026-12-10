'use strict';
// Focused contract for the JFC commercial pivot (2026-10-25).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const data = JSON.parse(read('scripts/asesorias-express-content.json'));
const categoriesEs = [
  'Experiencia del Cliente (CX)', 'Estrategia Comercial',
  'Transformación Digital', 'Finanzas para Negocios',
  'Embudos de Valor para Atracción Orgánica de Clientes'
];
const categoriesEn = [
  'Customer Experience', 'Commercial Strategy', 'Digital Transformation',
  'Business Finance', 'Value Funnels'
];
assert(read('scripts/asesorias-express-gamma-source.md').includes('5 Asesorías Express para Evitar la Quiebra Temprana'));
for (const c of categoriesEs) assert(data.es.includes(c), 'Spanish Gamma offer category: ' + c);
for (const c of categoriesEn) assert(data.en.includes(c), 'Translated category: ' + c);
for (const [file, lang, title] of [
  ['reportes/index.html', 'es', 'Asesorías Express'],
  ['en/reports/index.html', 'en', 'Express Business Advisories']
]) {
  const h = read(file);
  assert.equal((h.match(/<!DOCTYPE html>/g) || []).length, 1, file + ': valid doctype');
  assert.equal((h.match(/<h1(?:\s|>)/g) || []).length, 1, file + ': one h1');
  assert(h.includes('<title>') && h.includes(lang==='es'?'Asesorías Express':'Express Advisory'), file + ': advisory title');
  assert(h.includes('href="/assets/v2/tema.css"'), file + ': current scoped theme');
  const first = h.indexOf('id="asesorias"'), secondary = h.indexOf('<section id="microreporte"');
  assert(first > 0 && secondary > first, file + ': advisory must lead; microreport secondary');
  const offers = h.slice(h.indexOf('<section id="asesorias"'),secondary);
  const expected = lang === 'es' ? ['Experiencia del cliente','Estrategia comercial','Transformación digital','Finanzas del negocio','Embudo de ventas'] : ['Customer experience','Sales strategy','Digital transformation','Business finances','Sales funnel'];
  for (const name of expected) assert(offers.includes('<h3>'+name+'</h3>'),file+': '+name);
  assert.equal((offers.match(/<p class="pr">USD 100/g)||[]).length,5,file+': exact price for five sessions');
  assert(h.includes('id="microreportes"') && h.includes('id="report-example"') && h.includes('href="#report-example"'), file + ': old microreport and sample routes preserved');
  assert(h.includes('USD 100') && h.includes('2–3') && h.includes('data-n="72"') && h.includes('data-n="10"'), file + ': faithful session price, duration and separate microreport');
  const script = (h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1];
  assert(script, file + ': valid structured data must exist');
  const ld = JSON.parse(script);
  const service = ld['@graph'].find(n => n['@type'] === 'Service');
  assert(service && service.name.toLowerCase().includes(lang === 'es' ? 'asesorías' : 'advisories'), file + ': advisory schema primary');
  assert.equal(service.offers.price, '100');
  assert(!h.includes('chrome-extension://') && !h.includes('Juan%20Fernando'), file + ': no browser-save');
}
const routes = JSON.parse(read('scripts/landing-routes.json'));
const offer = routes.find(x => x.host === 'consultor.jfcarpio.com');
assert.equal(offer.en, '/en/reports/');
assert.equal(offer.es, '/reportes/');
const generator = read('scripts/report_offer.py');
assert(generator.includes('def report_body(lang, old_body):') && generator.includes('*express_body(lang)'), 'generator prioritizes advisory');
assert(generator.includes('id="microreportes"') && generator.includes('_legacy_report_body'), 'generator preserves reports');
const home = read('index.html');
for (const [file,route] of [['index.html','/reportes/'],['en/index.html','/en/reports/']]) assert(read(file).includes('href="https://jfcarpio.com'+route+'"'),file+': advisory reachable from current home');
console.log('Asesorías Express: five offerings, source, EN/ES, schema, legacy report and routes verified.');
