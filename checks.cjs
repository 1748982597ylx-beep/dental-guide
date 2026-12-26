// Structural checks for site content and static dependencies. Run with node checks.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const qr = require('./vendor/qrcode.js');
const read = p => fs.readFileSync(p, 'utf8');
const {topics, comparisons, sources, icons} = vm.runInNewContext(
  read('vendor/icons.js') + '\n' + read('topics.js') + '\n;({topics,comparisons,sources,icons})'
);
const home = read('app.js').match(/const publicURL = '([^']+)'/)[1];
const art = new Set();
const checkRefs = refs => refs.forEach(k => assert.equal(new URL(sources[k][1]).protocol,'https:'));
for(const [,path] of read('index.html').matchAll(/(?:href|src)="(?!#)(.*?)"/g))assert(fs.existsSync(path),path);
for(const [id,t] of Object.entries(topics)) {
  assert.equal(t.steps.length,4);
  assert.equal(t.faq.length,4);
  assert.equal(t.labels.length,3);
  assert(t.group in comparisons);
  for (const key of ['fit','risk','care'])assert.equal(t[key].length,3);
  checkRefs(t.refs);
  for(const [label,x,y,u,v,explainer] of t.labels){
    assert(label && explainer && x>0 && x<100 && y>0 && y<100 && u>0 && u<560 && v>0 && v<380);
  }
  art.add(id);art.add(t.icon||id);
  for(const step of t.steps){assert.equal(step.filter(Boolean).length,5);art.add(step[0]);}
  for(const route of ['guide','compare','faq']){
    const code=qr(0,'M');code.addData(home+'#'+route+'/'+id);code.make();assert(code.getModuleCount()>20);
  }
}
for(const k of art){
  const data=fs.readFileSync('assets/'+k+'.webp');
  assert.equal(data.toString('ascii',8,12),'WEBP');
}
for(const c of Object.values(comparisons)){
  checkRefs(c.refs);
  for(const col of c.options){
    if(col[0])assert(col[0] in topics);
    assert.equal(col.length,c.rows.length+2);
  }
}
for(const [,k] of read('app.js').matchAll(/icon\('([A-Z]\w*)'/g))assert(k in icons,k);
new vm.Script(read('app.js'));
console.log(Object.keys(topics).length+' topics, '+art.size+' illustrations, '+Object.keys(comparisons).length+' comparisons, '+Object.keys(sources).length+' sources. Checks passed.');
