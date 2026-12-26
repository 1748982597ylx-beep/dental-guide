// Structural checks for site content and static dependencies. Run with node checks.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const qr = require('./vendor/qrcode.js');
const read = p => fs.readFileSync(p, 'utf8');
const {topics, comparisons, sources, flows, icons, procedureArt} = vm.runInNewContext(
  ['vendor/icons.js','topics.js','steps.js','procedure-art.js'].map(read).join('\n')+
  '\n;({topics,comparisons,sources,flows,icons,procedureArt})'
);
const home = read('app.js').match(/const publicURL = '([^']+)'/)[1];
const art = new Set();
const checkRefs = refs => refs.forEach(k => assert.equal(new URL(sources[k][1]).protocol,'https:'));
for(const [,path] of read('index.html').matchAll(/(?:href|src)="(?!#)(.*?)"/g))assert(fs.existsSync(path.split("?")[0]),path);
for(const [id,t] of Object.entries(topics)) {
  assert(flows[id].primary);
  assert.equal(t.faq.length,4);
  assert.equal(t.labels.length,3);
  assert(t.group in comparisons);
  for (const key of ['fit','risk','care'])assert.equal(t[key].length,3);
  checkRefs(t.refs);
  for(const [label,x,y,u,v,explainer] of t.labels){
    assert(label && explainer && x>0 && x<100 && y>0 && y<100 && u>0 && u<560 && v>0 && v<380);
  }
  art.add(id);art.add(t.icon||id);
  for(const route of ['guide','compare','faq']){
    const code=qr(0,'M');code.addData(home+'#'+route+'/'+id);code.make();assert(code.getModuleCount()>20);
  }
}
const unique = new Set();
const views={full:new Set(),preview:new Set(),portrait:new Set()};
function checkArt(key,step){
  assert(Number.isInteger(step.scene));
  const {photo,svg,thumb,portrait,caption,alt}=procedureArt(key,step);
  const context=key+' '+step.title;
  assert(caption && alt,context);
  if(photo)assert.equal(fs.readFileSync(photo).toString('ascii',8,12),'WEBP');
  for(const [name,source,frame] of [['full',svg,'640 326'],['preview',thumb,'300 260'],['portrait',portrait?.(),'336 662']]){
    if(!photo){
      assert(source.includes('viewBox="0 0 '+frame+'"')&&source.endsWith('</svg>'),context);
      assert(!/NaN|undefined|Infinity|<script|href=/.test(source),context);
      if(name!=='preview')assert((source.match(/<text /g)||[]).length>=2,context);
    }
    // Text changes alone must never count as distinct illustrations.
    const drawing=photo||source.replace(/<text[^>]*>[^<]*<\/text>/g,'');
    assert(!views[name].has(drawing),context+' duplicate '+name);
    views[name].add(drawing);
  }
}
let total=0;
for(const [key,f] of Object.entries(flows)){
  assert(f.base in topics && f.name && f.note && f.phases.length>=4);
  assert.equal(f.primary,f.base===key);
  const titles=new Set();
  let cursor=0;
  for(const phase of f.phases){
    assert.equal(phase.start,cursor);
    assert(phase.end>phase.start);
    assert(phase.cover>=phase.start&&phase.cover<phase.end,phase.title);
    for(const s of f.steps.slice(phase.start,phase.end)){
      assert.equal(s.phase,phase.title);
      checkArt(key,s);
      assert(s.title && !titles.has(s.title),s.title);
      titles.add(s.title);
      for(const field of ['action','why','tip','ask']) assert(s[field]?.length>5,key+' '+s.title+' '+field);
      assert(s.ask.endsWith('？'));
      assert(['','按需','在家','复诊','制作'].includes(s.tag));
      assert(s.refs.length && s.refs.every(r=>f.refs.includes(r)));
      unique.add(s.action);
      cursor++;
      const code=qr(0,'M');code.addData(home+'#guide/'+key+'/steps/'+cursor);code.make();assert(code.getModuleCount()>20);
    }
    assert.equal(cursor,phase.end);
  }
  assert.equal(cursor,f.steps.length);
  total+=cursor;
  checkRefs(f.refs);
  console.log(f.name+' '+cursor+' 步');
}
console.log(Object.keys(flows).length+' flows, '+total+' step entries, '+unique.size+' unique step descriptions.');
for(const [name,set] of Object.entries(views)){
  assert.equal(set.size,total);
  console.log(name+' diagrams: '+set.size);
}
for(const k of art){
  const data=fs.readFileSync('assets/'+k+'.webp');
  assert.equal(data.toString('ascii',8,12),'WEBP');
}
for(const c of Object.values(comparisons)){
  checkRefs(c.refs);
  for(const col of c.options){
    assert(col[0] in flows);
    assert.equal(col.length,c.rows.length+2);
  }
}
for(const [,k] of read('app.js').matchAll(/icon\('([A-Z]\w*)'/g))assert(k in icons,k);
new vm.Script(read('app.js'));
console.log(Object.keys(topics).length+' topics, '+art.size+' topic images, '+Object.keys(comparisons).length+' comparisons, '+Object.keys(sources).length+' sources. Checks passed.');
