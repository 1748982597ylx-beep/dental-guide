'use strict';
(() => {
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const D=window.Tooth3D, notes=window.atlasNotes;
const modes={outer:'牙体外形',glass:'髓腔透视',pulp:'单看髓腔',cut:'剖切'};
const faces=['free','front','back','near','far','top'];
const extra={
  share:'<path d="M12 15V2.5m-4 4 4-4 4 4M7.5 9H6a2.5 2.5 0 0 0-2.5 2.5V19A2.5 2.5 0 0 0 6 21.5h12a2.5 2.5 0 0 0 2.5-2.5v-7.5A2.5 2.5 0 0 0 18 9h-1.5"/>',
  moon:'<path d="M20.9 13.1A9 9 0 1 1 10.9 3a7.7 7.7 0 0 0 10 10.1Z"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m7.07.93-1.42 1.42M22 12h-2m-.93 7.07-1.42-1.42M12 22v-2m-7.07-.93 1.42-1.42M2 12h2m.93-7.07 1.42 1.42"/>',
  reset:'<path d="M3.5 5v5h5M4 10a8.4 8.4 0 1 1 .2 5.5"/>',
  spinStop:'<path d="M8 6v12M16 6v12" stroke-width="3.5"/>',
  solid:'<path d="M12 4C7 1 2 3 3 9c.8 4 2 4 3 10 .8 4 3 4 3.6-.5.8-6 4-6 4.8 0C15 23 17 23 18 19c1-6 2.2-6 3-10 1-6-4-8-9-5Z"/>',
  pulp:'<path d="m7 21 2.1-9L7 4l5 3 5-3-2.1 8 2.1 9-5-8Z" fill="currentColor" fill-opacity=".18"/>',
  slice:'<path d="m4 17 6-12 10 4-6 12Z M3 11h18" /><path d="M6 7 3 11l3 4m12-8 3 4-3 4"/>',
  label:'<circle cx="5" cy="17" r="2.7"/><path d="m7 15 5-7h9m-6 4h6"/>',
  orbit:'<path d="M7 6C4 7 2 9 2 12s4 6 10 6c5 0 10-2.5 10-6 0-2-2-4-5-5M8 3 8 7 4 8"/><path d="M12 2v4m0 4v4m0 4v4"/>'
};
const icon=s=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(extra[s]||icons[s]||'')+'</svg>';
$$('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
const chart=[17,16,15,14,13,12,11,21,22,23,24,25,26,27,47,46,45,44,43,42,41,31,32,33,34,35,36,37];
const keyOf=id=>id%10+(id<30?10:40);
const mirror=id=>id>=21&&id<=37;
const nameOf=id=>(mirror(id)?'左':'右')+(id<30?'上颌':'下颌')+notes[keyOf(id)].name;
const bounded=(x,a,b)=>Math.max(a,Math.min(b,x));
const press=(el,val)=>el.setAttribute('aria-pressed',String(val));
const mobile=()=>matchMedia('(max-width:960px)').matches;
const supported=n=>Number.isFinite(n);
const watermark='呼伦贝尔新羊羊';
const systemDark=matchMedia('(prefers-color-scheme: dark)');
let dark=false;
function appearance(){
  const theme=document.documentElement.dataset.theme;
  dark=theme?theme==='dark':systemDark.matches;
  document.documentElement.dataset.palette=dark?'dark':'light';
  document.querySelector('meta[name="theme-color"]').content=dark?'#101113':'#f5f5f7';
  const toggle=$('appearance');
  toggle.title=dark?'切换到浅色外观':'切换到深色外观';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.innerHTML=icon(dark?'sun':'moon');
}
appearance();
systemDark.addEventListener('change',()=>{appearance();paint();});
function changeAppearance(){
  const theme=dark?'light':'dark';
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem('atlas.appearance',theme);}catch{}
  appearance();paint();
}
const defaults=()=>({id:16,alt:0,mode:'glass',tab:'notes',face:'free',rot:null,zoom:1,pan:[0,0],alpha:49,labels:true,group:0,axis:2,depth:50});
let S=defaults(), model=null, loadId=0, drag=false, spinning=false, raf=0, finish=0, thumbKey='', currentLink='';
const base=()=>keyOf(S.id), key=()=>base()+100*S.alt;
const info=()=>S.alt?{...notes[base()],...notes[base()].alt}:notes[base()];
const front=()=>S.id%10<=3;
const faceNames=()=>['立体',front()?'唇面':'颊面','舌面','近中面','远中面',front()?'切端':'咬合面'];
const modesEl=$$('[data-mode]'),axesEl=$$('[data-axis]');
const link=(url,title)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+icon('ArrowUpRight')+'</a>';
const guideLinks=()=>'<div class="jump">'+dundee[base()].map((path,i)=>link('https://sketchfab.com/3d-models/'+path,i?'髓腔模型':'外形模型')).join('')+'</div>';
const nameText=()=>S.id+' '+nameOf(S.id);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function setPressed(els,field,val){
  const prev=els.find(el=>el.getAttribute('aria-pressed')==='true');
  const next=els.find(el=>el.dataset[field]===String(val));
  els.forEach(el=>press(el,el===next));
  // Only move the selection background. The labels and hit targets stay still.
  if(!prev||!next||prev===next||reducedMotion.matches||
     !['mode','face','axis','group'].includes(field)||!window.KeyframeEffect||
     !('pseudoElement' in KeyframeEffect.prototype)||!next.offsetWidth)return;
  const dx=prev.offsetLeft-next.offsetLeft+(prev.offsetWidth-next.offsetWidth)/2;
  next.animate([
    {transform:'translateX('+dx+'px) scaleX('+(prev.offsetWidth/next.offsetWidth)+')'},
    {transform:'none'}
  ],{pseudoElement:'::before',duration:245,easing:'cubic-bezier(.2,.76,.26,1)'});
}
$('teeth').innerHTML=['右上','左上','右下','左下'].map((part,q)=>{
  const cells=chart.slice(q*7,q*7+7).map(id=>'<button data-tooth="'+id+'" aria-label="'+id+' '+nameOf(id)+'" title="'+nameOf(id)+'">'+id+'</button>');
  return '<div class="quadrant" role="group" aria-label="'+part+'颌"><span aria-hidden="true"><b>'+part+'</b><small>'+part[1]+'颌</small></span>'+cells.join('')+'</div>';
}).join('');
$('views').innerHTML=faces.map(face=>'<button data-face="'+face+'"><canvas aria-hidden="true"></canvas><span></span></button>').join('');
const faceBtns=$$('[data-face]');
function picker(open){
  $('picker').classList.toggle('open',open);
  $('fdi').setAttribute('aria-expanded',open||!mobile());
  $('fdi').title=mobile()?'选择牙位':'当前 FDI 牙位';
}
function showInfo(){
  const d=info();
  $('toothName').textContent=nameOf(S.id);
  $('english').textContent=(S.id<30?'Maxillary ':'Mandibular ')+d.en.toLowerCase()+(mirror(S.id)?' · 镜像':'');
  $('fdi').textContent=S.id;
  $('fdi').setAttribute('aria-label',S.id+' 选择牙位');
  document.title=nameText()+' · 牙体解剖图谱';
  $('facts').innerHTML=d.facts.map(s=>'<span>'+s+'</span>').join('');
  $('variants').hidden=!d.variants;
  $('variants').innerHTML=(d.variants||[]).map((s,i)=>'<button data-variant="'+i+'" aria-pressed="'+(S.alt===i)+'">'+s+'</button>').join('');
  setPressed($$('[data-tooth]'),'tooth',S.id);
  detail();
}
function dims(){
  if(!model)return '';
  return '<table><thead><tr><th>项目</th><th>换算原大 / mm</th><th>二倍框架 / mm</th></tr></thead><tbody>'+
   [1,3,0,4,2,5].map(i=>'<tr><td>'+['冠宽','冠长','颈宽','根长','冠厚','颈厚'][i]+'</td><td>'+model.size[i]+'</td><td>'+model.size[i]*2+'</td></tr>').join('')+'</tbody></table>';
}
function ctReference(){
  const [fdi,desc,paper]=window.ctGuide[base()]||[0,'按图册和教材拟合牙体与髓腔。本牙型没有使用同名牙的显微 CT 标本。'];
  const url=paper?.startsWith('PMC')?'https://pmc.ncbi.nlm.nih.gov/articles/'+paper+'/':'https://pubmed.ncbi.nlm.nih.gov/'+paper+'/';
  const lines=[];
  if(fdi)lines.push(link('https://a-kato.agu.ac.jp/English/bottom.html','爱知学院大学 · '+fdi+' 牙'));
  if(paper)lines.push(link(url,'显微 CT 研究'));
  return '<h3>本牙的建模依据</h3><p>'+desc+'</p>'+(lines.length?'<div class="jump">'+lines.join('')+'</div>':'')+
    '<p class="small">'+(fdi?'同名牙标本仅供形态参考。':'未用同牙型的扫描网格。')+'当前为拟合教学模型。</p>';
}
function detail(){
  const d=info(),[box,draw,out,inside]=d.pages;
  setPressed($$('[data-tab]'),'tab',S.tab);
  let html='';
  if(S.tab==='notes'){
    html='<h3>牙体外形<button data-go="'+d.focus[0]+'">'+d.focus[1]+icon('ArrowUpRight')+'</button></h3><p>'+d.surface+'</p>'+
      '<h3 class="pulp-title">髓腔形态<button data-go="cross">看横剖'+icon('ArrowUpRight')+'</button></h3><p>'+d.pulp+'</p>'+
      '<div class="prompt"><strong>'+icon('PencilLine')+'画牙提示</strong>'+d.cue+'</div>';
  }else if(S.tab==='dims'){
    html=dims()+'<p class="small">按《画牙图册 2028》第 '+box+' 页二倍框架换算。数值用于绘图，不能作为个体测量值。</p><div class="jump"><button data-action="practice">'+icon('PencilLine')+'打开五面练习页</button></div>';
  }else{
    html='<h3>《画牙图册 2028》</h3><p>二倍框架第 '+box+' 页，描绘与髓腔第 '+draw+' 页。'+(mirror(S.id)?'左侧模型按图册右侧牙镜像。':'')+'</p>'+
      '<h3>《口腔解剖生理学》第 8 版</h3><p>第二章 · 外形第 '+out+' 页，髓腔第 '+inside+' 页。按教材印刷页码查阅。</p>'+
      ctReference()+'<h3>邓迪大学牙科学院</h3><p>打开同牙型的三维教学模型，比较牙冠轮廓和髓腔走向。</p>'+guideLinks()+'<p class="small">外部模型的侧别、牙根及根管形态可能不同。</p>';
  }
  $('detail').innerHTML=html;
}
function range(el,v){
  el.value=v;
  el.style.setProperty('--p',(100*(v-el.min)/(el.max-el.min))+'%');
}
function cutSpec(){
  if(!model||S.mode!=='cut')return null;
  const [a,c,,r,b]=model.size;
  let p=S.depth/100;
  const d=S.axis===1?c*.87-p*(c*.87+r*.942):(S.axis===0?a:b)*(.5-p)*.924;
  return {axis:S.axis,sign:1,d};
}
function cutCaption(){
  if(!model||S.mode!=='cut')return '';
  const [,c,,r]=model.size;
  const {axis,d}=cutSpec();
  if(axis===1){
    return d>c*.56?'牙冠 · 近'+(front()?'切端':'咬合面'):d>c*.25?'牙冠中段':d>.6?'牙冠颈段':d>-.64?'牙颈部':d>-r/3?'根颈段':d>-r*.667?'根中段':'根尖段';
  }
  const f=front()?'唇':'颊';
  return Math.abs(d)<.30?'中央纵剖':axis===0?(d>0?'偏近中':'偏远中'):(d>0?'偏'+f+'侧':'偏舌侧');
}
function controls(){
  const cut=S.mode==='cut';
  $('viewer').dataset.layer=S.mode;
  $('model').setAttribute('aria-label',nameText()+'，'+modes[S.mode]+'。可拖动旋转、滚轮缩放，用方向键旋转，0 键复位。');
  $('labels').disabled=cut;press($('labels'),S.labels&&!cut);
  $('labels').title=cut?'剖切时隐藏标注':'切换结构标注';
  $('density').hidden=S.mode!=='glass';
  $('slice').hidden=!cut;
  $('legend').hidden=cut||S.mode==='glass';
  $('legend').innerHTML=S.mode==='pulp'?'<span style="--chip:#ff8276">髓腔空间</span>':'<span style="--chip:#fffaf1">牙冠</span><span style="--chip:#d1b894">牙根</span>';
  const menu=$('structures');
  const choices=S.mode==='outer'&&model?.land?.length?(front()?['唇面','舌面细节']:['牙尖','嵴与窝沟']):
    S.mode==='pulp'&&model?.horns?.length?['根管','髓角']:[];
  menu.hidden=!choices.length;
  if(menu.dataset.names!==choices.join()) {
    menu.dataset.names=choices.join();
    menu.innerHTML=choices.map((label,i)=>'<button data-group="'+i+'">'+label+'</button>').join('');
  }
  const active=S.group||(S.mode==='pulp'&&!front()&&S.rot[7]>.77)?1:((S.mode==='pulp'||S.face===(front()?'front':'top'))?0:-1);
  setPressed(Array.from(menu.children),'group',S.labels?active:-1);
  setPressed(modesEl,'mode',S.mode);
  setPressed(axesEl,'axis',S.axis);
  setPressed(faceBtns,'face',S.face);
  const f=front()?'唇':'颊';
  $('start').textContent=['近中','冠方',f+'侧'][S.axis];
  $('end').textContent=['远中','根方','舌侧'][S.axis];
  axesEl[1].textContent=f+'舌剖';
  $('axial').hidden=!cut&&S.face!=='top';
  $('axial').textContent=cut?cutCaption()+'  ·  红色为髓腔断面':('上方为'+f+'侧 · '+(S.rot[0]>0?'右':'左')+'侧为近中');
  range($('alpha'),S.alpha);range($('depth'),S.depth);
  $('percent').textContent=S.alpha+'%';
  faceBtns.forEach((btn,i)=>btn.querySelector('span').textContent=faceNames()[i]);
}
function view(face){
  S.face=face;S.rot=D.preset(S.id,face);S.zoom=1;S.pan=[0,0];S.group=0;
}
function groupView(i){
  stopSpin();
  if(S.mode==='outer')view(front()?(i?'back':'front'):'top');
  else view(i?(front()?'front':'top'):'free');
  S.group=i;S.labels=true;update();
}
function section(axis,mid=false){
  S.mode='cut';S.axis=axis;
  const [a,c,,r,b]=model.size;
  const k=base();
  const z0=({11:.55,12:.45,14:1.83,15:1.49,16:1.97,17:1.84,46:1.37,47:1.27})[k]||0;
  const x0=({13:.18,16:1.83,17:1.57,43:.17,44:.218,45:.04,46:1.98,47:1.67})[k]||0;
  S.depth=(axis===1?100*(c*.87+r*(mid?.47:.027))/(c*.87+r*.942):50-100*(axis===0?x0/a:z0/b)/.924);
  view(['near','top','front'][axis]);
}
function changeMode(mode){
  if(!model)return;
  stopSpin();
  if(mode==='cut'){
    const k=base();
    section((k===47||k===17||k===44)&&S.alt?1:(k%10<6&&k%10>2)||((k===41||k===42)&&S.alt)?0:2,S.alt===1);
  }else{
    if(S.mode==='cut')view('free');
    if(S.mode!==mode)S.group=0;
    S.mode=mode;
  }
  update();
}
function path(){
  let hash='#'+S.id+'/'+S.mode+'/'+(S.face||'free');
  const params=new URLSearchParams();
  if(S.alt)params.set('v','1');
  if(S.group)params.set('detail','1');
  if(S.mode==='cut'){params.set('axis',S.axis);params.set('at',+S.depth.toFixed(2));}
  if(S.mode==='glass'&&S.alpha!==49)params.set('a',S.alpha);
  if(!S.labels)params.set('labels','0');
  if(!S.face&&S.rot)params.set('r',S.rot.slice(0,6).map(n=>Math.round(n*10000)).join('.'));
  if(S.zoom!==1)params.set('z',S.zoom.toFixed(3));
  if(S.pan.some(x=>x!==0))params.set('p',S.pan.map(n=>Math.round(n*1000)).join('.'));
  return hash+(params.size?'?'+params.toString():'');
}
function save(){
  if(!model)return;
  const hash=path();
  if(location.hash!==hash)try{history.replaceState(null,'',hash);}catch{}
}
function restore(){
  const [head,query]=location.hash.slice(1).split('?'),[id,mode,face]=head.split('/');
  S=defaults();if(chart.includes(+id)) S.id=+id;
  const params=new URLSearchParams(query);
  S.alt=+(params.get('v')==='1'&&!!notes[base()].variants);
  if(Object.hasOwn(modes,mode))S.mode=mode;
  view(faces.includes(face)?face:'free');
  S.group=+(params.get('detail')==='1'&&(S.mode==='outer'||S.mode==='pulp'));
  const number=(name,dflt,min,max)=>params.has(name)&&supported(+params.get(name))?bounded(+params.get(name),min,max):dflt;
  S.labels=params.get('labels')!=='0';
  S.alpha=Math.round(number('a',49,4,96));
  S.axis=Math.round(number('axis',2,0,2));S.depth=number('at',50,0,100);
  S.zoom=number('z',1,.55,3.4);
  const pan=(params.get('p')||'').split('.').map(n=>+n/1000);
  if(pan.length===2&&pan.every(supported))S.pan=pan.map(v=>bounded(v,-.41,.41));
  const rr=(params.get('r')||'').split('.').map(n=>+n/10000);
  if(rr.length===6&&rr.every(supported)){
    const [a,b,c,d,e,f]=rr,sgn=(mirror(S.id)?-1:1)*(S.id<30?-1:1);
    if(Math.abs(Math.hypot(a,b,c)-1)<.001&&Math.abs(Math.hypot(d,e,f)-1)<.001&&Math.abs(a*d+b*e+c*f)<.001){
      S.rot=[...rr,(b*f-c*e)*sgn,(c*d-a*f)*sgn,(a*e-b*d)*sgn];S.face='';
    }
  }
  load('link');
}
// Draw in viewport coordinates so the signature stays fixed during rotation and zoom.
function signModel(canvas,width,height){
  const ctx=canvas.getContext('2d');
  const size=bounded(Math.round(width/56),12,17);
  const x=width<560?13:width<810?17:22;
  const y=height-size-5;
  ctx.save();
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  ctx.font='500 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.letterSpacing='.1em';
  ctx.textBaseline='middle';
  ctx.lineJoin='round';
  ctx.lineWidth=2;
  ctx.strokeStyle=dark?'rgba(10,14,25,.36)':'rgba(255,255,255,.38)';
  ctx.fillStyle=dark?'rgba(224,233,249,.62)':'rgba(35,53,78,.59)';
  ctx.strokeText(watermark,x,y);
  ctx.fillText(watermark,x,y);
  ctx.restore();
  return y-size/2-15;
}
function annotations(cam,width,height,leftLimit){
  const svg=$('leaders');
  if(!S.labels||S.mode==='cut'||drag||spinning){svg.replaceChildren();return;}
  const scale=width/cam.w, narrow=matchMedia('(max-width:680px)').matches;
  const sideRail=!narrow||($('viewer').classList.contains('full')&&matchMedia('(max-height:490px) and (orientation:landscape)').matches);
  const occl=cam.rot[7]>.77;
  const shell=S.mode==='outer';
  const special=shell?model.land:model.horns;
  const focused=special?.length&&(S.group||(!shell&&occl&&!front()));
  const tags=focused?special:shell?((occl||(front()&&cam.rot[8]<-.45))?model.top:model.labs):model.inside;
  const points=tags.map(([name,pt])=>{
    const [x,y,z]=D.project(pt,cam);
    const check=focused||(shell?name.endsWith('根')||occl||name==='唇面':name.endsWith('管')||name.endsWith('髓角'));
    const blocked=check&&D.occluded(cam,x,y,z,shell,focused?.76:shell?(occl?1.1:3.88):1.08);
    return {name,x:x*scale,y:y*scale,blocked};
  }).filter(p=>!p.blocked&&p.y>=9&&p.y<=height-9&&p.x>=18&&p.x<=width-18);
  const mid=width/2;
  points.sort((a,b)=>a.x-b.x);
  let svgText='';
  const split=bounded(points.filter(p=>p.x<mid).length,Math.floor(points.length/2),Math.ceil(points.length/2));
  for(let side=0;side<2;side++){
    const items=(side?points.slice(split):points.slice(0,split)).sort((a,b)=>a.y-b.y);
    const limit=narrow?27:39;
    let last=6-limit;
    const seed=narrow?29:48;
    for(let i=0;i<items.length;i++){
      const p=items[i];
      const first=!side&&!$('axial').hidden?44:narrow?18:26;
      const bottom=side?height-(sideRail?19:161):leftLimit;
      const yy=bounded(p.y+(i-(items.length-1)/2)*seed,Math.max(last+limit,first),bottom-(items.length-1-i)*limit);
      last=yy;
      const pad=narrow?(side&&sideRail?62:13):Math.max(side?79:26,Math.min(146,width*(width<810?.096:.125)));
      const xt=side?width-pad:pad;
      const w=Math.min(p.name.length*(narrow?11:width>1110?15:14),90)+8;
      const target=xt+(side?-w:w);
      if(side?p.x>target-6:p.x<target+6)continue;
      const elbow=target+(p.x-target)*.46;
      svgText+='<path d="M'+p.x.toFixed(2)+' '+p.y.toFixed(2)+' L'+elbow.toFixed(2)+' '+yy.toFixed(2)+' H'+target+'"/>'+
        '<circle cx="'+p.x+'" cy="'+p.y+'" r="4.2" class="'+(shell?'landmark':'canal')+'"/>'+
        '<text x="'+xt+'" y="'+(yy+4)+'" text-anchor="'+(side?'end':'start')+'">'+p.name+'</text>';
    }
  }
  svg.innerHTML=svgText;
}
function draw(moving=false){
  if(!model)return;
  const rect=$('viewport').getBoundingClientRect(), width=Math.round(rect.width), height=Math.round(rect.height);
  if(!width||!height)return;
  const ratio=moving?Math.min(1,680/height):Math.min(2.25,Math.max(1.7,devicePixelRatio),Math.sqrt(2500000/(width*height)));
  const w=Math.round(width*ratio), h=Math.round(height*ratio);
  const small=width<560;
  const basic=(S.mode==='pulp'?.84:.89);
  const labelFit=!S.labels?basic:small?.578:width<810?.725:basic;
  const autoFit=basic-(basic-labelFit)*bounded((S.rot[7]-.65)/.35,0,1);
  const cam=D.camera(model,S.rot,w,h,S.mode,autoFit*S.zoom,cutSpec(),S.alpha/100,S.pan);
  if(S.mode==='pulp'&&S.rot[7]>.89&&!front()){
    const v=model.pulp.verts;
    let spanX=0,spanY=0;
    for(let i=0;i<v.length;i+=3){
      spanX=Math.max(spanX,Math.abs(v[i]));
      spanY=Math.max(spanY,Math.abs(v[i+2]));
    }
    const k=Math.min(w*(small?.473:width<810?.584:.677)/(2*spanX),h*.705/(2*spanY))*S.zoom;
    cam.k+=(k-cam.k)*bounded((S.rot[7]-.89)/.11,0,1);
  }
  D.render($('model'),model,cam);
  const leftLimit=signModel($('model'),width,height);
  annotations(cam,width,height,leftLimit);
}
function paint(fast=false){
  if(raf)cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{raf=0;draw(fast);});
  clearTimeout(finish);
  if(fast&&!spinning)finish=setTimeout(()=>{if(!drag&&!spinning){paint();save();}},130);
}
function thumbs(){
  const loaded=S.id+'-'+key();
  if(!model||thumbKey===loaded)return;
  thumbKey=loaded;
  faceBtns.forEach((btn,i)=>{
    const cvs=btn.querySelector('canvas'), rot=D.preset(S.id,faces[i]);
    D.render(cvs,model,D.camera(model,rot,120,174,'outer',i===5?.53:.88));
  });
}
function update(){controls();paint();save();}
const pending={};
function request(k){
  if(window.teeth[k])return Promise.resolve();
  if(!pending[k])pending[k]=new Promise((resolve,reject)=>{
    const el=document.createElement('script');
    el.src='models/'+k+'.js?rev=3';el.async=true;
    el.onload=()=>window.teeth[k]?resolve():reject(Error('模型不完整'));
    el.onerror=()=>reject(Error('模型加载失败'));
    document.head.append(el);
  }).finally(()=>delete pending[k]);
  return pending[k];
}
async function load(reason='tooth'){
  const version=++loadId;
  stopSpin();model=null;
  $('model').style.visibility='hidden';$('leaders').replaceChildren();
  $('loading').hidden=false;$('loading').textContent='正在载入三维模型…';
  showInfo();controls();
  try{
    await Promise.all([request(base()),request(key())]);
    if(version!==loadId)return;
    model=D.get(key());
    if(!model)throw Error('模型加载失败');
    if(reason==='variant'){
      if(base()===47)section(1,true);
      else if(base()===45){S.mode='outer';view('top');}
      else if(base()===41||base()===42||base()===44){S.mode='glass';view('near');}
      else if(S.mode==='cut')section(1,true);
      else{if(S.mode==='outer')S.mode='glass';view('free');}
    }else if(reason==='tooth'&&S.mode==='cut')section(S.axis);
    else if(reason==='link'&&S.mode==='cut'&&!location.hash.includes('axis='))section(2);
    $('loading').hidden=true;
    $('model').style.visibility='visible';
    if(S.tab==='dims')detail();
    update();thumbs();
  }catch(e){
    if(version!==loadId)return;
    $('loading').hidden=false;
    $('loading').innerHTML='模型加载失败 <button data-action="retry">重试</button>';
    console.error(e);
  }
}
function select(id){
  if(!chart.includes(id))return;
  const fromPicker=mobile()&&$('picker').contains(document.activeElement);
  picker(false);
  if(fromPicker)$('fdi').focus({preventScroll:true});
  if(id===S.id&&model)return;
  S.id=id;S.alt=0;view(S.face||'free');load();
}
function zoom(by){
  S.zoom=bounded(S.zoom*by,.55,3.4);paint(true);
}
function stopSpin(){
  if(!spinning)return;
  spinning=false;press($('spin'),false);
  $('spin').title='自动旋转';
  $('spin').innerHTML=icon('orbit');
}
function spin(){
  if(spinning){stopSpin();paint();save();return;}
  if(!model)return;
  spinning=true;press($('spin'),true);$('spin').title='停止旋转';
  $('spin').innerHTML=icon('spinStop');
  let last=performance.now();S.face='';
  controls();
  function loop(time){
    if(!spinning)return;
    const dt=Math.min(100,time-last);
    if(dt>=30){last=time;S.rot=D.mul(D.turn(-dt*.023),S.rot);draw(true);}
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
const pointers=new Map();
const canvas=$('model');
function pinch(){
  const [a,b]=[...pointers.values()];
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
}
function pan(x,y){
  S.pan=[bounded(S.pan[0]+x/canvas.clientWidth,-.41,.41),bounded(S.pan[1]+y/canvas.clientHeight,-.41,.41)];
}
function rotate(dx,dy){
  S.rot=D.mul(D.turn(-dx*.39,dy*.39),S.rot);
  if(S.face){S.face='';setPressed(faceBtns,'face','');if(S.mode!=='cut')$('axial').hidden=true;}
}
canvas.addEventListener('pointerdown',e=>{
  if(!model)return;
  stopSpin();canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  drag=true;
});
canvas.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p||!model)return;
  const before=pointers.size>1?pinch():null;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  if(before){const after=pinch();pan(after.x-before.x,after.y-before.y);zoom(after.d/before.d);}
  else if(e.shiftKey||e.buttons===2)pan(dx,dy);
  else rotate(dx,dy);
  paint(true);
});
function endPointer(e){
  pointers.delete(e.pointerId);
  if(!pointers.size){drag=false;paint();save();}
}
['pointerup','lostpointercapture','pointercancel'].forEach(ev=>canvas.addEventListener(ev,endPointer));
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-bounded(e.deltaY,-100,100)*.002));},{passive:false});
canvas.addEventListener('dblclick',()=>reset());
canvas.addEventListener('keydown',e=>{
  const moves={ArrowLeft:[-22,0],ArrowRight:[22,0],ArrowUp:[0,-22],ArrowDown:[0,22]};
  if(moves[e.key]){stopSpin();rotate(...moves[e.key]);paint();save();}
  else if(e.key==='+'||e.key==='=')zoom(1.15);
  else if(e.key==='-')zoom(1/1.15);
  else if(e.key==='0')reset();else return;
  e.preventDefault();
});
$('alpha').oninput=e=>{S.alpha=+e.target.value;range(e.target,S.alpha);$('percent').textContent=S.alpha+'%';paint(true);};
$('depth').oninput=e=>{S.depth=+e.target.value;range(e.target,S.depth);$('axial').textContent=cutCaption()+'  ·  红色为髓腔断面';paint(true);};
function reset(){
  stopSpin();if(S.mode==='cut'&&model)section(S.axis);else view('free');
  update();
}
function expand(){
  const full=$('viewer').classList.toggle('full');
  for(const el of $$('header,aside,footer'))el.inert=full;
  document.body.classList.toggle('expanded',full);press($('expand'),full);
  $('expand').title=full?'退出大图':'展开视窗';
  $('expand').setAttribute('aria-label',$('expand').title);
  $('expand').innerHTML=icon(full?'Minimize':'Maximize');
  paint();
}
function modal(title,html,cls=''){
  stopSpin();paint();save();
  $('dialogTitle').textContent=title;$('dialog').className=cls;
  $('dialogBody').innerHTML=html;$('dialog').showModal();$('dialog').scrollTop=0;
}
function references(){
  const [box,draw,s,p]=info().pages;
  modal('资料来源与使用范围',
    '<h3>图册与教材</h3><p>以新羊羊《画牙图册 2028》的五面观和二倍框架为依据，结合《口腔解剖生理学》第 8 版第二章第六节、第九节，独立构建牙体与髓腔网格。</p>'+
    '<p class="small">'+nameText()+' · 图册第 '+box+'、'+draw+' 页。教材印刷页第 '+s+'、'+p+' 页。</p>'+
    ctReference()+
    '<h3>离体牙显微 CT</h3><p>'+link('https://a-kato.agu.ac.jp/English/bottom.html','爱知学院大学 · 口腔解剖学讲座')+' 公开了 16、46、44、35、21、22 牙的分层数据。本站参考六颗标本的局部测量值，按教材重建典型形态。单颗牙的形态不能代表人群平均值。</p><p class="small">'+link('https://pubmed.ncbi.nlm.nih.gov/18386082/','Kato 与 Ohno · 显微 CT 建模方法')+'。本网站未转载原始扫描网格或教材原图。</p>'+
    '<h3>三维模型怎样读</h3><p>以图册 14 种右侧恒牙为原型，左侧为镜像，未收录第三磨牙和乳牙。珊瑚红表示髓腔的空间轮廓。透视会叠加不同深度的结构，剖切只显示当前切面实际经过的髓腔。切换观察面可检查重叠的根管。</p>'+
    '<p style="margin-top:8px">牙冠、牙颈和牙根按图册六项框架尺寸校准。各牙位的切缘、牙尖、嵴和窝沟参照五面图塑形，髓腔结合纵剖及横剖图拟合。二维图中未给出的深度、曲率和根管路径为教学推定。根尖封闭，未重建细小分支、根尖孔及独立的釉质层。模型未经独立专业审校，不能用于个体测量、诊断或治疗规划。</p>'+
    '<h3>同牙型的外部模型</h3><p>'+link('https://sketchfab.com/DundeeDental/collections/dundee-tooth-morphology-574c456663334fe89c78503a975dc946','邓迪大学牙科学院 · Dundee Tooth Morphology')+'</p><p class="small">当前牙型的公开原作可在 Sketchfab 打开，侧别与根管类型可能不同。本站没有转载其模型文件。</p>'+guideLinks()+
    '<h3>根管形态变异</h3><ul><li>'+link('https://pubmed.ncbi.nlm.nih.gov/30833097/','不同牙位的根管解剖研究综述')+'</li><li>'+link('https://pubmed.ncbi.nlm.nih.gov/24255962/','Liu 等 · 下颌切牙的根管形态')+'</li><li>'+link('https://pubmed.ncbi.nlm.nih.gov/15564874/','Fan 等 · 下颌第二磨牙 C 形根管的横断面变化')+'</li></ul>'+
    '<h3>操作</h3><p>选择“牙体外形”，用下方按钮在“牙尖”和“嵴与窝沟”之间切换。前牙可看“舌面细节”。选择“单看髓腔”，有多个髓角的模型可以单独标出髓角。拖动旋转，滚轮或双指缩放。按住 Shift 拖动或双指同向滑动可平移，双击复位。键盘可用方向键、加减键与数字 0。右上角的“标注”控制引线显示。</p>');
}
function share(){
  currentLink='https://1748982597ylx-beep.github.io/dental-guide/atlas/'+path();
  modal('分享当前视图','<p class="center">'+nameText()+' · '+modes[S.mode]+(info().variants?' · '+info().variants[S.alt]:'')+'</p><canvas class="qrcode" id="code" aria-label="分享二维码"></canvas><p class="center small">扫码或复制链接，打开相同牙位、角度和显示方式。</p><div class="copy"><input id="shareURL" readonly aria-label="视图链接"><button class="primary" data-action="copy">'+icon('Copy')+'复制链接</button></div><div class="small" id="copied" role="status"></div>');
  $('shareURL').value=currentLink;
  const qr=qrcode(0,'M');qr.addData(currentLink);qr.make();
  const n=qr.getModuleCount(),u=7,canvas=$('code'),ctx=canvas.getContext('2d');
  canvas.width=canvas.height=(n+8)*u;ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#102b36';
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(qr.isDark(j,i))ctx.fillRect((i+4)*u,(j+4)*u,u,u);
}
async function copyLink(){
  let ok=false;
  try{await navigator.clipboard.writeText(currentLink);ok=true;}catch{
    if($('shareURL')){$('shareURL').select();ok=document.execCommand('copy');}
  }
  if($('copied'))$('copied').textContent=ok?'已复制当前视图链接。':'链接已选中，请复制。';
}
let sheetMode='glass';
function practice(){
  if(!model)return;
  sheetMode='glass';
  modal('五面画牙练习','<div class="dialog-tools"><button data-paper="outer">看外形</button><button data-paper="glass">叠加髓腔</button><button data-paper="blank">空白框架</button><button class="primary" data-action="print">'+icon('Printer')+'打印</button></div>'+
    '<div class="sheetscroll"><div class="paper" id="paper"></div></div>'+
    '<p class="small print-tip">打印时选择 A4 纵向、实际大小或 100% 缩放，关闭页眉页脚。用页面的 20 mm 标尺核对纸上比例。手机上可左右滑动查看五面图。</p>','sheet');
  makeSheet();
}
function makeSheet(){
  setPressed($$('[data-paper]'),'paper',sheetMode);
  const [a,c,n,r,b,d]=model.size;
  const upper=S.id<30;
  const labels=faceNames();
  const panels=faces.slice(1);
  const w=174,h=66;
  function diagram(withModel){
    let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="五面观二倍框架">';
    function line(x,y,u,v,solid=false){
      out+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+(solid?'#46616c':'#647f8a')+'" stroke-width="'+(solid?.19:.145)+'" '+(solid?'':'stroke-dasharray="1 .78"')+'/>';
    }
    for(let j=0;j<5;j++){
      const top=j===4, prox=j===2||j===3;
      const center=17.4+j*34.8;
      const wide=prox?b:a,narrow=prox?d:n;
      const maxY=top?b:c+r;
      const y0=31-maxY,baseY=upper?y0+2*r:y0+2*c,off=upper?1:-1;
      const bound=baseY+off*c*2;
      if(withModel&&sheetMode!=='blank'){
        const canvas=document.createElement('canvas');
        const rot=D.preset(S.id,panels[j]);
        const cam=D.camera(model,rot,640,1160,sheetMode,1,null,.64);
        cam.cx=320;cam.cy=580+rot[4]*(c-r)*20;cam.k=40;
        D.render(canvas,model,cam);
        out+='<image x="'+(center-16)+'" y="2" width="32" height="58" href="'+canvas.toDataURL()+'" />';
      }
      if(top){
        line(center-a,y0,center+a,y0,true);line(center-a,y0+2*b,center+a,y0+2*b,true);
        for(const sign of [-1,1])line(center+a*sign,y0,center+a*sign,y0+2*b,true);
        line(center-a,31,center+a,31);
      }else{
        for(const sgn of [-1,1]){
          const x=center+sgn*wide,u=center+sgn*narrow;
          line(x,baseY,x,bound,true);line(x,baseY,u,baseY,true);
          line(u,baseY,u,baseY-off*r*2,true);
        }
        line(center-narrow,baseY-off*r*2,center+narrow,baseY-off*r*2,true);
        line(center-wide,bound,center+wide,bound,true);
        for(let t=0;t<3;t++)line(center-wide,baseY+off*c*2*t/3,center+wide,baseY+off*c*2*t/3);
      }
      line(center,y0-1.5,center,y0+2*maxY+1.5);
      out+='<text x="'+center+'" y="64" font-size="3.2" fill="#38545f" text-anchor="middle">'+labels[j+1]+'</text>';
    }
    return out+'</svg>';
  }
  const dsc=info();
  $('paper').innerHTML='<div class="headnote"><h2>'+nameText()+' · 二倍框架</h2><span>'+watermark+' · 画牙图册 2028</span></div><p>冠宽 '+a*2+'　冠长 '+c*2+'　颈宽 '+n*2+'　根长 '+r*2+'　冠厚 '+b*2+'　颈厚 '+d*2+'　（单位 mm）</p>'+
    '<section>'+diagram(true)+'</section><section>'+diagram(false)+'</section>'+
    '<p><strong>观察提示　</strong>'+dsc.cue+'</p><p>'+dsc.pulp+'</p>'+
    '<p class="small">图册第 '+dsc.pages[0]+'、'+dsc.pages[1]+' 页 · 教材第 '+dsc.pages[2]+'、'+dsc.pages[3]+' 页。'+(mirror(S.id)?'左侧按右侧镜像。':'')+'框架用于画牙练习，牙体与髓腔为示意。</p>'+
    '<svg viewBox="0 0 174 11"><path d="M0.1 4v4m0-2h20m0-2v4" stroke="#244450" stroke-width=".25"/><text x="22" y="7" font-size="3.3">20 mm</text><text x="113" y="7" font-size="3.3">姓名 ___________　日期 ___________</text></svg>';
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn||btn.disabled)return;
  const d=btn.dataset;
  if(d.tooth){select(+d.tooth);return;}
  if(d.tab){S.tab=d.tab;detail();return;}
  if(d.variant!=null&&S.alt!==+d.variant){S.alt=+d.variant;load('variant');return;}
  if(d.mode){changeMode(d.mode);return;}
  if(d.group!=null&&model){groupView(+d.group);return;}
  if(d.face&&model){
    stopSpin();
    if(S.mode==='cut')S.mode='outer';
    view(d.face);update();return;
  }
  if(d.axis!=null&&model){stopSpin();section(+d.axis,+d.axis===1);update();return;}
  if(d.go&&model){
    stopSpin();
    if(d.go==='cross')section(1,true);
    else{S.mode='outer';view(d.go);S.labels=true;S.group=+(d.go==='back'||(d.go==='top'&&![46].includes(base())));}
    update();if(mobile())$('viewer').scrollIntoView({block:'nearest'});return;
  }
  if(d.paper){sheetMode=d.paper;makeSheet();return;}
  switch(d.action){
    case 'appearance':changeAppearance();break;
    case 'prev':case 'next':select(chart[(chart.indexOf(S.id)+(d.action==='prev'?27:1))%chart.length]);break;
    case 'togglePicker':if(mobile())picker(!$('picker').classList.contains('open'));else $('teeth').querySelector('[aria-pressed=true]').focus();break;
    case 'plus':zoom(1.2);break;
    case 'minus':zoom(1/1.2);break;
    case 'reset':reset();break;
    case 'spin':spin();break;
    case 'expand':expand();break;
    case 'labels':S.labels=!S.labels;update();break;
    case 'refs':references();break;
    case 'practice':practice();break;
    case 'print':window.print();break;
    case 'share':share();break;
    case 'copy':copyLink();break;
    case 'retry':load('link');break;
    case 'close':$('dialog').close();break;
  }
});
$('dialog').addEventListener('click',e=>{
  if(e.target!==$('dialog'))return;
  const r=$('dialog').getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('dialog').close();
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').open&&$('viewer').classList.contains('full'))expand();});
window.addEventListener('hashchange',restore);
window.addEventListener('resize',()=>{picker($('picker').classList.contains('open'));paint();});
new ResizeObserver(()=>paint()).observe($('viewport'));
picker(false);restore();
})();
