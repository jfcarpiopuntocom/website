'use strict';
// The retired 20-scene reel used a two-tone shader. The approved V2 instead
// uses a navy constellation with the shared light/dark theme and five nodes.
const fs=require('node:fs'),assert=require('node:assert/strict');
const css=fs.readFileSync('assets/v2/tema.css','utf8');
for(const [token,value] of [['coralbg','#E86040'],['blue','#255FB8'],['link','#7FB0FF'],['mint','#28ECAA'],['amber','#F2738F'],['bg','#060E1D']]){
  assert(css.includes('--'+token+':'+value),token+' approved current color');
}
for(const page of ['index.html','en/index.html']){
 const h=fs.readFileSync(page,'utf8');
 const canvases=[...h.matchAll(/<canvas\b[^>]*>/g)];
 assert.equal(canvases.length,1,page+': decoration must be isolated');
 assert(canvases[0][0].includes('id="red"')&&canvases[0][0].includes('aria-hidden="true"'));
 assert(h.includes('id="preguntas"><canvas id="red"'),page+': canvas belongs only to questions');
 assert(h.includes('new THREE.Color(0x060E1D)'));
 const palette=h.match(/const COL = \[([^\]]+)\]/)?.[1];
 assert(palette,page+': node palette missing');
 assert.deepEqual(palette.split(',').map(x=>x.trim()),['0xE86040','0x7FB0FF','0x28ECAA','0xF2738F','0xE86040']);
 assert(!h.includes('const SCN='),page+': obsolete per-slide shaders must not return');
 assert(h.includes('href="https://jfcarpio.com/friendly123/"'));
}
console.log('PASS current decorative palette and isolated canvas; no application status styling touched');
