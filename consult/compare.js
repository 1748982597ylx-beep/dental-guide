function buildViewer(T){
  const canvas=document.createElement('canvas');
  const scene=scanGapRenderer(theatre(T,canvas),dentalSurfaces(T,true),canvas);
  return {draw(dst,w,h,state,id){
    if(dst.width!==w||dst.height!==h){dst.width=w;dst.height=h}
    const ctx=dst.getContext('2d');ctx.clearRect(0,0,w,h);
    scene.draw(ctx,w,h,state,id);
  }};
}
'use strict';
(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const cards=$('#cards'),dlg=$('#details'),loading=$('#loading');
const plans=[
 ['种植牙','人工牙根支撑',
  '中间缺了一颗牙，两边的牙保留原样。',
  '剖面里带螺纹的是种植体，放在牙槽骨里。上方的连接件用来接牙冠。',
  '牙冠接在种植体上，不用给两侧邻牙套冠。',
  '上面是牙冠，下面的种植体负责支撑。'],
 ['固定桥','两侧邻牙支撑',
  '同一处缺牙。留意缺口两侧牙齿原来的大小。',
  '这种传统固定桥需要把两侧邻牙磨小，给两端的牙冠留出空间。',
  '两端套住磨小的邻牙，中间连着新牙。',
  '中间的新牙靠两侧邻牙固定，自己不能摘下。'],
 ['活动义齿','卡环帮助固定',
  '同一处缺牙。留意两边能挂住卡环的位置。',
  '金线标出卡环环抱邻牙的位置，粉色底托会贴在缺牙区的牙龈上。',
  '卡环抱住邻牙，假牙和粉色底托能一起取下。',
  '底托贴合牙龈，清洁时可以连同卡环一起取下。']
];
const guides=['先看中间的缺口和两边原来的牙。','同一个缺口，分别靠什么固定？','看看新牙怎么戴上去，哪些部件连在一起。','戴好以后，看看外观和两侧邻牙有什么不同。'];
const stages=[0,.32,.555,1],views=[[.124,.557],[0,.068],[0,1.426],[3.16,.49]];
const state={p:stages[2],pitch:views[0][1],yaw:views[0][0],zoom:1,cut:true,tint:false};
const source={...state,pitch:.61,yaw:.08};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';
const expand=svg('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
const collapse=svg('M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5');
let viewer,solo=0,stage=2,selectedView=0,frame=0,defer=0,anim=0,playing=false,timer=0,paused=false;
const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const buttons=all('[data-step]'),viewsBtns=all('[data-view]');
const set=(obj,on)=>obj.setAttribute('aria-pressed',String(!!on));
const elements=plans.map(([name,badge],idx)=>{
  const item=document.createElement('figure');
  item.innerHTML='<div class="studio"><canvas tabindex="0" aria-label="'+name+'三维模型，方向键旋转"></canvas><button></button></div><figcaption><div class="caption"><h2>'+name+'</h2><span>'+badge+'</span></div><p></p></figcaption>';
  cards.appendChild(item);
  item.querySelector('button').onclick=()=>{solo=solo===idx+1?0:idx+1;labels();paint()};
  return item;
});
function copy(i){
  if(i===0&&stage===1&&!state.cut)return '牙龈上方露出连接件。点“种植牙剖面”可以看到骨内的种植体。';
  return plans[i][stage+2];
}
function labels(){
  cards.classList.toggle('isolated',!!solo);
  elements.forEach((el,i)=>{
    el.hidden=!!solo&&solo!==i+1;
    const btn=el.querySelector('button');
    btn.innerHTML=solo?collapse:expand;
    btn.title=solo?'返回三栏对比':'单独查看'+plans[i][0];
    btn.setAttribute('aria-label',btn.title);
    el.querySelector('p').textContent=copy(i);
  });
  buttons.forEach((btn,i)=>set(btn,i===stage));
  viewsBtns.forEach((btn,i)=>set(btn,i===selectedView));
  $('#guide').textContent=guides[stage];
  set($('#cut'),state.cut);set($('#color'),state.tint);
  $('#color span').textContent=state.tint?'恢复牙色':'标出新牙';
  $('#cut').hidden=solo>1||!stage;
  $('#color').hidden=stage<2;
  const btn=$('#play');btn.innerHTML=svg(playing?'M6 4h4v16H6zm8 0h4v16h-4z':'M7 3.5v17L21 12Z');
  btn.title=playing?'暂停播放':paused?'继续播放':'连续播放';btn.setAttribute('aria-label',btn.title);
}
function draw(fast=false){
  if(!viewer)return;
  function single(c,s,id){
    const w=c.clientWidth,h=c.clientHeight;
    if(!w||!h)return;
    const factor=fast?Math.min(1,425/w):Math.min(2.7,Math.max(1.65,devicePixelRatio*1.24),1250/w);
    viewer.draw(c,Math.max(1,Math.round(w*factor)),Math.max(1,Math.round(h*factor)),s,id);
  }
  if(dlg.open){single($('#original'),source,0);return}
  elements.forEach((el,i)=>{if(!el.hidden)single(el.querySelector('canvas'),state,i+1)});
}
function paint(fast=false){
  cancelAnimationFrame(frame);clearTimeout(defer);
  frame=requestAnimationFrame(()=>draw(fast));
  if(fast)defer=setTimeout(()=>paint(false),145);
}
function halt(){
  cancelAnimationFrame(anim);clearTimeout(timer);
  if(playing){playing=false;labels()}
}
function go(idx,run=false){
  const from=state.p,to=stages[idx],t0=performance.now();
  if(!run){paused=false;halt()}
  stage=idx;
  // Follow the cutaway while explaining support. Close it for the external result.
  if(idx===3)state.cut=false;
  if(idx===1||idx===2)state.cut=true;
  labels();
  const ms=smallMotion?0:Math.max(420,Math.abs(to-from)*(run?3050:1420));
  function tick(now){
    const t=ms?clamp((now-t0)/ms,0,1):1;
    state.p=from+(to-from)*t*t*(3-2*t);
    if(t<1){draw(true);anim=requestAnimationFrame(tick)}
    else{
      state.p=to;paint();
      if(run&&playing){
        if(idx===3){playing=false;labels()}
        else timer=setTimeout(()=>go(idx+1,true),idx===0?1100:2400);
      }
    }
  }
  anim=requestAnimationFrame(tick);
}
buttons.forEach((btn,i)=>btn.onclick=()=>go(i));
$('#play').onclick=()=>{
  if(playing){paused=true;halt();draw();return}
  if(paused){
    paused=false;playing=true;
    go(Math.abs(state.p-stages[stage])<.0001?Math.min(stage+1,3):stage,true);return;
  }
  halt();playing=true;state.p=0;go(0,true);
};
function view(i){
  selectedView=i;[state.yaw,state.pitch]=views[i];state.zoom=1;
  labels();paint();
}
viewsBtns.forEach((btn,i)=>btn.onclick=()=>view(i));
$('#reset').onclick=()=>view(0);
function zoom(st,ratio){st.zoom=clamp(st.zoom*ratio,.73,2.34);paint(true)}
$('#minus').onclick=()=>zoom(state,1/1.15);
$('#plus').onclick=()=>zoom(state,1.15);
for(const [el,key] of [['#color','tint'],['#cut','cut']]){
  $(el).onclick=()=>{state[key]=!state[key];labels();paint()};
}
function attach(canvas,st){
  let pointer=new Map();
  const distance=()=>{const [a,b]=[...pointer.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  function turn(dx,dy){
    st.yaw+=dx;st.pitch=clamp(st.pitch+dy,.025,1.545);
    if(st===state){selectedView=-1;viewsBtns.forEach(btn=>set(btn,false))}
    paint(true);
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.classList.add('drag');
  };
  canvas.onpointermove=e=>{
    const prev=pointer.get(e.pointerId);if(!prev)return;
    const old=pointer.size===2?distance():0;
    pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointer.size===1)turn((e.clientX-prev.x)*.0095,(e.clientY-prev.y)*.0074);
    if(old>4)zoom(st,distance()/old);
  };
  const end=e=>{pointer.delete(e.pointerId);if(!pointer.size){canvas.classList.remove('drag');paint()}};
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=end;
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(st,Math.exp(-.0018*e.deltaY))},{passive:false});
  canvas.ondblclick=()=>{if(st===source){Object.assign(source,{pitch:.61,yaw:.08,zoom:1});paint()}else view(0)};
  canvas.onkeydown=e=>{
    const delta={ArrowRight:[.14,0],ArrowLeft:[-.14,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
    if(delta){e.preventDefault();turn(...delta)}
    else if(['+','=','-'].includes(e.key))zoom(st,e.key==='-'?1/1.15:1.15);
  };
}
elements.forEach(el=>attach(el.querySelector('canvas'),state));attach($('#original'),source);
$('#origin').onclick=$('#info').onclick=()=>{halt();dlg.showModal();paint()};
$('#close').onclick=()=>dlg.close();dlg.addEventListener('close',()=>paint());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&solo){solo=0;labels();paint()}});
window.addEventListener('resize',()=>paint());
const resizer=new ResizeObserver(()=>paint());elements.forEach(el=>resizer.observe(el.querySelector('.studio')));
function toast(t){const el=$('#exported');el.textContent=t;el.hidden=false;setTimeout(()=>el.hidden=true,2200)}
function compose(){
  const c=document.createElement('canvas'),ctx=c.getContext('2d');
  c.width=2400;c.height=1340;ctx.scale(2,2);
  const font='-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
  function text(s,x,y,size,weight=460,color='#1d1d1f'){
    ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+font;ctx.fillText(s,x,y);
  }
  ctx.fillStyle='#f6f8fb';ctx.fillRect(0,0,1200,670);
  text('齿说   /   口腔修复',44,42,15,500,'#646d79');
  text('同一处缺牙，三种修复方式',42,92,36,650);
  ctx.textAlign='right';text(buttons[stage].textContent+(state.tint&&stage>1?'   ·   青色标出修复牙冠':''),1158,91,17,550,'#1767c8');ctx.textAlign='left';
  for(let i=0;i<3;i++){
    const x=38+i*380,y=125,w=364,h=327;
    const model=document.createElement('canvas');
    viewer.draw(model,w*3,h*3,state,i+1);
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,453,23);ctx.clip();
    ctx.fillStyle='white';ctx.fillRect(x,y,w,453);
    const wash=ctx.createLinearGradient(x,y,x+w,y+h);
    wash.addColorStop(0,'#f2f6fb');wash.addColorStop(.6,'#e3edf9');wash.addColorStop(1,'#dce4f5');
    ctx.fillStyle=wash;ctx.fillRect(x,y,w,h);
    ctx.save();ctx.translate(x+w/2,y+h*.922);ctx.scale(1,.082);
    const shadow=ctx.createRadialGradient(0,0,2,0,0,148);
    shadow.addColorStop(0,'#26375739');shadow.addColorStop(1,'#26375700');
    ctx.fillStyle=shadow;ctx.fillRect(-150,-150,300,300);ctx.restore();
    ctx.drawImage(model,x,y,w,h);
    text(plans[i][0],x+19,y+h+39,24,650);
    ctx.textAlign='right';text(plans[i][1],x+w-19,y+h+38,15,540,'#28629d');ctx.textAlign='left';
    let line='',lineY=y+h+71;
    const content=copy(i);
    ctx.font='450 15px '+font;
    const width=ctx.measureText(content).width;
    if(width>w-42 && width<2*(w-42)){
      const stops=[...content].map((ch,k)=>'，。'.includes(ch)?k+1:0)
        .filter(k=>k&&k<content.length&&ctx.measureText(content.slice(0,k)).width<w-35&&ctx.measureText(content.slice(k)).width<w-35);
      if(stops.length){
        const idx=stops.sort((a,b)=>Math.abs(a-content.length/2)-Math.abs(b-content.length/2))[0];
        text(content.slice(0,idx),x+20,lineY,15,450,'#48515d');
        text(content.slice(idx),x+20,lineY+22,15,450,'#48515d');ctx.restore();continue;
      }
    }
    for(const ch of content){
      if(ctx.measureText(line+ch).width>w-42&&!'。，、'.includes(ch)){
        text(line,x+20,lineY,15,450,'#48515d');line='';lineY+=22;
      }line+=ch;
    }
    text(line,x+20,lineY,15,450,'#48515d');ctx.restore();
  }
  text('同一段公开口扫的三种模拟方案。缺牙、色泽、剖面和修复体为示意，仅用于沟通。',43,614,15,460,'#4a5464');
  text('口扫改编自 Mohammad, Lari · ProsthoObjects3D · 20.stl · © 2026 The Authors · doi.org/10.5281/zenodo.18488594 · CC BY 4.0 · creativecommons.org/licenses/by/4.0/',43,643,12,430,'#637185');
  return c;
}
$('#download').onclick=()=>{
  paused=false;halt();state.p=stages[stage];labels();paint();toast('正在生成对比图…');
  setTimeout(()=>{const c=compose();
    c.toBlob(async blob=>{

      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.download='齿说－三种缺牙修复方式－'+buttons[stage].textContent+'.png';link.href=url;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),45000);toast('已生成对比图');
    },'image/png');
  },100);
};
labels();
requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{viewer=buildViewer(THREE);draw();loading.hidden=true}
  catch(err){console.error(err);loading.textContent='模型载入失败，请使用支持 WebGL 的新版浏览器打开。'+err.message}
}));
})();
