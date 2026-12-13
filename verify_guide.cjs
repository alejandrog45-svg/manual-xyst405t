const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const folder = fs.existsSync('docs/index.html') ? 'docs/' : 'dist/';
const html = fs.readFileSync(folder+'index.html','utf8');
const old = html.match(/const STEPS=(.*?);\n/);
assert.equal(JSON.parse(old[1]).length,11);
for(const asset of JSON.parse(old[1]).map(s=>s.src)) assert.ok(fs.existsSync(folder+asset));
const elements = new Map();
let saved;
function open() {
  elements.clear();
  const get = id => {
    assert.ok(html.includes('id="'+id+'"'));
    if (!elements.has(id)) elements.set(id,{addEventListener(_,fn){this.click=fn},focus(){}});
    return elements.get(id);
  };
  vm.runInNewContext(fs.readFileSync(folder+'retomar.js','utf8'), {
    document:{getElementById:get},localStorage:{getItem:()=>saved,setItem:(_,v)=>{saved=v}}
  });
  return get;
}
let e=open();
assert.match(e('resume-check-title').textContent,/cada perno/);
e('resume-no').click();
assert.match(e('resume-feedback').textContent,/Quédate en este paso/);
assert.equal(saved,'0');
e('resume-yes').click();
e=open();
assert.match(e('resume-check-title').textContent,/secuencia/);
e('resume-yes').click();
assert.match(e('resume-check-title').textContent,/cadena/);
e('resume-back').click();
assert.equal(saved,'1');
e('resume-yes').click();
e('resume-yes').click();
assert.match(e('resume-stop').textContent,/No arranques/);
assert.equal(e('resume-yes').hidden,true);
console.log('PASS: la pausa no adelanta, avanzar guarda en el teléfono y el cierre no autoriza arrancar.');
