// Check site content, dependencies, models and timelines. Run with node checks.cjs.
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
// Construct every animation without a browser. Ignore titles, narration and
// random object IDs. Compare visible geometry and poses, including a seek back.
const T = require('./three.min.js');
const {studio,make} = vm.runInThisContext(
  read('consult/surfaces.js')+'\n'+read('consult/measurements.js')+'\n'+read('consult/profiles.js')+'\n'+read('anatomy.js')+'\n'+read('motion.js')+'\n;({studio:dentalStudio,make:procedureMotion})'
);
const {createHash}=require('node:crypto');
const hash=data=>createHash('sha256').update(data).digest('hex');
const kit=studio(T), root=new T.Group(), clips=new Map(), geometryCache=new WeakMap();
function pose(scene,t,label){
  const view=scene.at(t);
  assert(Object.values(view).every(Number.isFinite)&&view.width>0&&view.height>0,label);
  root.updateMatrixWorld(true);
  const parts=[JSON.stringify(view)];
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const {position:pos,uv,color}=o.geometry.attributes;
    if(o.material.map||o.material.bumpMap)assert(uv&&uv.count===pos.count,label+' texture coordinates');
    if(o.material.vertexColors)assert(color&&color.count===pos.count,label+' vertex colours');
    let saved=geometryCache.get(pos);
    if(saved?.version!==pos.version){
      assert(pos.count>0&&pos.array.every(Number.isFinite),label+' geometry');
      saved={version:pos.version,shape:hash(pos.array)};
      geometryCache.set(pos,saved);
    }
    const transform=o.matrixWorld.elements;
    assert(transform.every(Number.isFinite),label+' transform');
    parts.push(saved.shape,o.material.color.getHexString(),o.material.opacity,
      transform.map(n=>Math.round(n*1000)).join(','));
  });
  assert(parts.length>1,label+' empty scene');
  return hash(parts.join('/'));
}
for(const [key,f] of Object.entries(flows)){
  for(const [i,step] of f.steps.entries()){
    const label=key+'/'+(i+1)+' '+step.title,scene=make(kit,root,key,step);
    assert(scene.cues.length===3&&scene.cues.every(c=>c.trim())&&scene.seconds>0,label);
    const frames=[0,.15,.345,.52,.72,.91,1].map(t=>pose(scene,t,label));
    assert(new Set(frames).size>=3,label+' static');
    assert.equal(pose(scene,.345,label),frames[2],label+' seek');
    const signature=hash(frames.join('/'));
    assert(!clips.has(signature),label+' repeats '+clips.get(signature));
    clips.set(signature,label);
    const code=qr(0,'M');code.addData(home+'#guide/'+key+'/motion/'+(i+1));code.make();
    kit.release(root);
    assert.equal(root.children.length,0);
  }
}
assert.equal(clips.size,total);
console.log(clips.size+' distinct 3D timelines with replay and share links.');
console.log(Object.keys(topics).length+' topics, '+art.size+' topic images, '+Object.keys(comparisons).length+' comparisons, '+Object.keys(sources).length+' sources. Checks passed.');

// Exercise the comparison models in the order in which their scripts load.
// Capture the scene before post-processing, without requiring a GPU in CI.
{
  const html=read('consult/index.html'),sources=[];
  for(const [,file] of html.matchAll(/<script src="([^."]+\.js)(?:\?[^"]*)?"/g)){
    if(!['consult.js','cards.js','cases.js'].includes(file))sources.push(read('consult/'+file));
  }
  let scene;
  class InspectRenderer {
    constructor(){
      this.shadowMap={};this.extensions={has:()=>false};this.capabilities={isWebGL2:false};
    }
    setSize(){}
    setRenderTarget(t){this.capture=!!t}
    render(s){if(this.capture){scene=s;scene.updateMatrixWorld(true)}}
  }
  const THREE={...T,WebGLRenderer:InspectRenderer};
  const {consultationModel,restorationModel,startViews}=vm.runInNewContext(
    sources.join('\n')+'\n;({consultationModel,restorationModel,startViews})',
    {atob,document:{createElement:()=>({addEventListener(){}})}}
  );
  const seen=new WeakMap();
  let count=0;
  for(const family of ['tooth','gap','front','arch']){
    const model=family==='tooth'?consultationModel(THREE):restorationModel(THREE,family);
    const last=['tooth','gap'].includes(family)?4:3;
    for(const solo of [false,true])for(const stop of [0,13,31,49,63,88,100,101]){
      const progress=Math.min(stop,100);
      for(let id=1;id<=last;id++){
        const label=[family,id,solo,progress].join('/');
        const view=model.render({drawImage(){}},842,646,{...startViews[family],
          solo,id,progress,naturalTone:stop===101,equal:true});
        for(const point of view.points??[view.defect,view.prep])assert(point.every(Number.isFinite),label);
        scene.traverseVisible(o=>{
          if(!o.isMesh)return;
          assert(o.matrixWorld.elements.every(Number.isFinite),label);
          const g=o.geometry,{position,normal,color,uv}=g.attributes;
          assert(normal&&position,label);
          if(o.material.vertexColors)assert(color,label+' colours');
          if(o.material.map||o.material.bumpMap)assert(uv,label+' texture coordinates');
          if(o.morphTargetInfluences)assert(o.morphTargetInfluences.every(Number.isFinite),label);
          for(const attr of [...Object.values(g.attributes),...Object.values(g.morphAttributes).flat()]){
            if(seen.get(attr)===attr.version)continue;
            assert.equal(attr.count,position.count,label);
            assert(attr.array.every(Number.isFinite),label);
            seen.set(attr,attr.version);
          }
        });
        count++;
      }
    }
  }
  console.log(count+' chairside model states checked.');
}

// Check every chairside fallback and the additional compact comparison.
{
  const {cardsByCase,framesByCase}=vm.runInNewContext(
    read('consult/cards.js')+'\n'+read('consult/frames.js')+'\nwindow',{window:{}});
  let count=0;
  for(const [family,n] of Object.entries({tooth:4,gap:4,front:3,arch:3})){
    const check=key=>{
      let bytes;
      if(family==='tooth'){
        bytes=fs.readFileSync('consult/views/'+String(key).padStart(5,'0')+'.webp');
      }else{
        const url=(key>100?cardsByCase:framesByCase)[family][key];
        assert(url.startsWith('data:image/webp;base64,'));
        bytes=Buffer.from(url.split(',')[1],'base64');
      }
      assert.equal(bytes.toString('ascii',8,12),'WEBP');
      assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
      count++;
    };
    check(0);
    for(let i=1;i<=n;i++){
      check(100+i);
      for(let j=1;j<=4;j++)check(i*10+j);
    }
  }
  assert.equal(count,74);
  const src=read('consult/scan.html');
  for(const [,file] of src.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)){
    new vm.Script(read('consult/'+file),{filename:file});
  }
  const mesh=vm.runInNewContext(read('consult/scan-posterior.js')+'\n'+read('consult/scan-source.js')+'\nSCAN_MESH');
  assert.equal(Buffer.from(mesh.original.p,'base64').length,51529*6);
  assert.equal(Buffer.from(mesh.original.f,'base64').length,102077*6);
  console.log('74 chairside images and original scan crop checked.');
}
