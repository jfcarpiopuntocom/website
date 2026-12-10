'use strict';
// Deterministic behavior test for the current shared constellation lifecycle.
// No GPU dependency; this does not certify shader compilation or Safari GPU behavior.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
(async () => {
  const source = read('assets/v2/constellation-lifecycle.js');
  const {constellationLifecycle} = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const handlers = new Map(), documentHandlers = new Map(), queue = new Map();
  let id = 0, draws = 0, shown = true, warnings = 0, throwFrame = false;
  const canvas = {classList:{add:k=>{assert.equal(k,'on');shown=true},remove:k=>{assert.equal(k,'on');shown=false}},addEventListener:(k,f)=>handlers.set(k,f)};
  const doc = {hidden:false,addEventListener:(k,f)=>documentHandlers.set(k,f)};
  const fx = constellationLifecycle({canvas,document:doc,render:()=>{if(throwFrame)throw Error('GPU error');draws++},raf:fn=>{queue.set(++id,fn);return id},cancel:key=>queue.delete(key),warn:()=>warnings++});
  function tick(){const callbacks=[...queue.values()];queue.clear();callbacks.forEach(f=>f());}
  assert.equal(fx.status,'idle');assert.equal(queue.size,0);
  fx.setVisible(true);fx.setVisible(true);assert.equal(queue.size,1);
  tick();assert.equal(draws,1);assert.equal(queue.size,1);
  fx.setVisible(false);assert.equal(queue.size,0);tick();assert.equal(draws,1);
  fx.setVisible(true);doc.hidden=true;documentHandlers.get('visibilitychange')();assert.equal(queue.size,0);
  doc.hidden=false;documentHandlers.get('visibilitychange')();assert.equal(queue.size,1);
  for(let i=0;i<3;i++){
    let prevented=false;
    handlers.get('webglcontextlost')({preventDefault(){prevented=true}});
    assert(prevented);assert(!shown);assert.equal(queue.size,0);
    assert.equal(fx.status,i===2?'disabled':'lost');
    handlers.get('webglcontextrestored')();assert.equal(fx.status,i===2?'disabled':'running');
    assert.equal(queue.size,i===2?0:1);assert.equal(shown,i!==2);
  }
  const failureCanvas={classList:{add(){},remove(){shown=false}},addEventListener(){}};
  const failure=constellationLifecycle({canvas:failureCanvas,document:doc,render:()=>{throwFrame=true;throw Error('render failure')},raf:fn=>{queue.set(++id,fn);return id},cancel:key=>queue.delete(key),warn:()=>warnings++});
  failure.setVisible(true);tick();assert(throwFrame);assert.equal(warnings,1);assert.equal(queue.size,0);assert.equal(failure.status,'disabled');
  for(const file of ['index.html','en/index.html']){
    const h=read(file);
    assert(h.includes('from "/assets/v2/constellation-lifecycle.js"'),file+': current engine must use tested lifecycle');
    assert(h.includes("matchMedia('(prefers-reduced-motion:reduce)').matches") && h.includes('if (cv && !reducido)'),file+': reduced motion opt-out');
    assert(h.includes('lifecycle.setVisible(e.isIntersecting)'),file+': no offscreen draw');
    assert(h.includes("catch (e) { cv.remove();"),file+': initialization failure must fall back');
    assert(!h.includes('requestAnimationFrame(loop)'),file+': no independent duplicate animation loop');
    assert(h.includes('.red:before{') && h.includes('.red canvas{') && h.includes('opacity:0'),file+': CSS fallback remains');
  }
  console.log('PASS deterministic constellation lifecycle: single loop, offscreen/hidden stop, three losses, recovery, render failure, reduced motion and CSS fallback integration');
})().catch(e=>{console.error(e);process.exitCode=1});
