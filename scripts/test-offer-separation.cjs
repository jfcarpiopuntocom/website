const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
for(const name of ['index.html','en/index.html']){
 const source=read(name),areas=[...source.matchAll(/<article\b[^>]*id="(p[1-4])"[^>]*>/g)].map(m=>m[1]);
 assert.deepEqual(areas,['p1','p2','p3','p4'],name+': four separate service areas');
 const advisory=source.match(/<article\b[^>]*id="p2"[^>]*>[\s\S]*?<\/article>/)[0];
 const research=source.match(/<article\b[^>]*id="p3"[^>]*>[\s\S]*?<\/article>/)[0];
 assert(!/Critical Minerals|Minerales Críticos|Macroeconomic research|research-feedback|macroec[oó]n[oó]mic|brilla-group\.com|Pacific Basin/i.test(advisory));
 assert(advisory.includes('USD 100'));assert(/5 asesorías express|5 Express Advisory sessions/.test(advisory));
 assert(research.includes('href="/pacific-basin/"') && !research.includes('USD 100'));
}
for(const name of ['reportes/index.html','en/reports/index.html']){
 const h=read(name);
 assert(!/research-feedback|Diego Peñaherrera|Critical Minerals|Minerales Críticos/.test(h));
 assert(h.indexOf('<section id="asesorias"')<h.indexOf('<section id="microreporte"'));
 assert(h.includes('2–3')&&h.includes('USD 100'));
 assert(h.includes('data-n="72"')&&h.includes('data-n="10"'));
}
for(const [file,links] of [
 ['pacific-basin/index.html',['teaser-macro.html','teaser-minerales.html','teaser-matrix.html','analysis.html']],
 ['pacific-basin/es/index.html',['teaser-macro-es.html','teaser-minerales-es.html','teaser-matrix-es.html','es/analisis.html']]
]){
 const page=read(file);
 assert.equal((page.match(/<h1(?:\s|>)/g)||[]).length,1);
 assert(!page.includes(String.fromCharCode(1)));
 assert(/14,500|14\.500/.test(page));assert(/3,800|3\.800/.test(page));
 // The former 15-document reel is no longer the public offer. Protect the
 // actual three named report teasers and the separate analysis archive.
 for(const link of links){
  assert(page.includes('href="/pacific-basin/'+link+'"'),file+': missing '+link);
  assert(fs.existsSync(path.join(root,'pacific-basin',link)),file+': missing linked file '+link);
 }
 const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'duplicate IDs: '+file);
 for(const m of page.matchAll(/href="#([^"]+)"/g))assert(ids.includes(m[1]),'Missing internal destination '+m[1]);
 for(const m of page.matchAll(/(?:src|href)="(\/(?:assets|pacific-basin)\/[^"?#]+\.(?:css|js|png|webp|jpg|svg))"/g))assert(fs.existsSync(path.join(root,m[1])),'Missing asset '+m[1]);
}
assert(read('worker.js').includes('"/api/pbiu/fx"'));assert(!read('wrangler.toml').includes('friendly123.com'));

// Proof-first microconsulting landing: real clickable access to the existing,
// clearly disclosed illustrative example, with NO fabricated client claims.
for(const [file,cta,notice] of [
 ['reportes/index.html','Lee una muestra','Ejemplo ilustrativo, no es un caso de cliente.'],
 ['en/reports/index.html','Read a worked example','For illustration only; not a client case study.']
]){
 const html=read(file);
 assert(html.includes('href="#report-example">'+cta+'</a>'),file+': example hero CTA missing');
 assert(html.includes('<details class="ejemplo rv" id="report-example" data-report-example open>'),file+': example should be expanded and directly linked');
 assert(html.includes(notice),file+': illustrative disclosure must remain visible');
}
// Site-level brand must NEVER be priced as a single USD 100 offer.
for(const file of ['index.html','en/index.html']){
 const head=read(file).split('</head>')[0];
 const title=head.match(/<title>([^<]+)<\/title>/)?.[1]||'';
 const descriptions=[...head.matchAll(/<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content="([^"]+)"/g)].map(m=>m[1]);
 assert(descriptions.length===3,file+': missing brand description metadata');
 assert(!/(?:USD\s*100|\$\s*100)/i.test([title,...descriptions].join(' | ')),file+': offer pricing leaked into brand metadata');
 assert(file==='index.html'?title.includes('Asesoría y capacitación'):title.includes('Business advisory and training'),file+': approved home positioning missing');
}

console.log('Offer separation: four service areas, primary Express Advisories, secondary microreports, separate PBIU teasers, prices, anchors, assets and domain boundary OK');
