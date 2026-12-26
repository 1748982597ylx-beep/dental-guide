'use strict';
(()=>{
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)];
const glyphs={
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',compare:'M12 3v18M9 6H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h5M15 6h5a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-5',
 top:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 tooth:'M12 4C2 -1 2 9 5 14C8 24 9 24 11 16C11 14 13 14 13 16C15 24 16 24 19 14C22 9 22 -1 12 4ZM9 7Q12 9 15 7',
 home:'M4 8V4h4m8 0h4v4m0 8v4h-4M8 20H4v-4M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',undo:'M9 4 3 10l6 6M3 10h12q6 0 6 5t-6 5h-2',
 color:'M12 2C9 7 4 11 4 15a8 7 0 0 0 16 0C20 11 15 7 12 2ZM8 15q0 3 3 3',
 down:'m6 9 6 6 6-6',plus:'M4 12h16M12 4v16',less:'M4 12h16',
 move:'M4 9C-3 17 16 20 21 14q3-3-2-6M17 13l4 1 1 4M12 4a4 5 0 1 1-1 0Z',
 info:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 12v5M12 7v.8',
 go:'M5 19 19 5M6 5h13v13',close:'m5 5 14 14M5 19 19 5'
};
all('[data-svg]').forEach(el=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[el.dataset.svg]+'"/></svg>');
const choices=[
 {title:'这颗后牙，',focus:'怎么补？',main:'这颗牙中间缺了一块。周围的牙还够不够结实，会影响怎么修。',
  answers:['缺口周围的牙如果还够结实，可以考虑直接补。如果咬东西时受力的地方已经变薄，就要看是否需要把它盖住。',
  '要先看损坏到哪里。只补缺口和用牙冠包住整颗牙，修整的范围不同。磨掉的牙不能再长回来。',
  '直接补牙通常一次能完成。定做嵌体或牙冠一般要先记录牙齿的形状，等做好再试戴。具体次数要看治疗安排。',
  '先告诉医生有没有自发疼痛、冷热不适或咬东西疼。还要检查有没有裂纹，牙神经和牙根的情况也会影响方案。']},
 {key:'filling',name:'直接补牙',tag:'在嘴里填补',brief:'在缺口里填入材料',title:'直接补牙，',focus:'怎么补？',main:'把材料直接填进缺口，在嘴里塑出咬东西的形状。蓝绿色标出了补的地方。',
  answers:['把缺口清理好，再把补牙材料一点点填进去。直接在嘴里做出咬东西的形状。','清除坏掉的部分，按需要修整边缘。这个例子里，四周和牙尖都保留了。','如果只需要直接补牙，通常一次能补好。如果还需要处理牙神经，次数可能增加。','要看缺口周围的牙壁是否结实。旁边的牙尖如果已经很薄，只填缺口可能不够。']},
 {key:'inlay',name:'嵌体',tag:'定做一块嵌入',brief:'嵌在两边牙尖之间',title:'嵌体，',focus:'怎么放进去？',main:'像拼图一样，先在嘴外做好一块，再粘进缺口。两边咬东西的凸起保留下来。',
  answers:['先记下缺口的形状，在嘴外定做一块嵌体，再放回缺口里试一试。边缘贴合、咬着合适后再粘好。','除了清理坏掉的部分，还要把缺口修整到嵌体能放进去。图里两边的牙尖都留着。','一般分两次。第一次清理、取形，等嵌体做好后再试戴和粘好。具体要看制作方式。','如果咬东西时受力的牙尖已经薄了，要再评估能不能只做嵌体。粘好后也要认真清洁交界处。']},
 {key:'onlay',name:'高嵌体',tag:'盖住薄弱牙尖',brief:'多盖住一侧牙尖',title:'高嵌体，',focus:'多盖住哪里？',main:'咬东西的凸起叫牙尖。这个例子里，除了补缺口，还要把靠外侧的薄弱牙尖盖住。',
  answers:['定做的这一块既补进缺口，也盖住一侧牙尖。另一侧仍然是自己的牙。','除了清理缺口，还要把需要覆盖的牙尖磨低一些，给材料留位置。图里没有把四周都磨一圈。','一般分两次。先修整并记下外形，等高嵌体做好再试戴、粘好，检查咬起来是否合适。','要看剩下的牙壁能否支撑，有没有裂纹，以及平时咬东西哪里受力。不是所有牙都适合只盖一部分。']},
 {key:'crown',name:'全瓷冠',tag:'包住上面和四周',brief:'包住上面和四周',title:'全瓷冠，',focus:'怎么戴上去？',main:'牙冠会把牙齿上面和四周包住。下面仍然是自己留下的牙。',
  answers:['必要时先补好缺损，再给牙冠留出位置。全瓷冠像一顶小帽子，套在保留下来的牙上。','上面和四周都要磨去一部分，通常比局部修复范围大。磨去的牙不能再长回来，具体要看牙齿和材料。','通常先修整、取形，等牙冠做好后再试戴、固定。制作期间可能需要临时牙冠。是否还要复诊要看牙齿情况。','如果缺损较大或多处薄弱，可以和医生讨论是否需要整体保护。还要检查牙根、牙神经和咬合，权衡磨牙和敏感的风险。']}
];
const combinations={
 12:'两种都可以补缺口。直接补牙在嘴里填好，嵌体先在嘴外做好，再粘进去。',
 13:'直接补牙填在缺口里。这个高嵌体还盖住一侧牙尖，关键要看这部分牙够不够结实。',
 14:'直接补牙主要修补缺口。全瓷冠还要修整上面和四周。需要保护多大范围，要看还剩多少结实的牙。',
 23:'嵌体放在牙尖之间。高嵌体还会盖住需要保护的牙尖。我们要看咬东西时受力的地方是否已经变薄。',
 24:'嵌体保留两侧牙尖。全瓷冠包住上面和四周，通常要磨去更多牙体。能否做局部修复要看牙壁是否结实。',
 34:'高嵌体只盖住需要保护的部分。全瓷冠连四周也包住，通常要多磨一些。关键是还有哪些牙壁能保留。'
};
const ctrl=$('workspace'),views=[$('mainView'),$('otherView')],pens=all('.ink');
const stops=[0,31,63,100],keys=['原来的牙','修整后','修补过程','修好后'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),prefers=matchMedia('(prefers-reduced-motion: reduce)');
const byIndex=n=>String(n).padStart(5,'0');
const src=n=>window.chairViews?.[n]||'views/'+byIndex(n)+'.webp';
const fallbackCache=new Map();
let model,staticView=false,pair=false,id=0,ids=[3,4],q=0,value=0,natural=false,solo=false;
let pose={yaw:-.122,pitch:.855,zoom:1},marking=false,strokes=[],drag=null,frame=0,anim=0,anchors=[],held=false;
let lastFrame='',pinned=false;
function pressed(el,yes){el.setAttribute('aria-pressed',String(yes))}
const text=(el,t)=>{if(el.textContent!==t)el.textContent=t};
const name=(id,t)=>text($(id).querySelector('span'),t);
const current=()=>pair?ids[0]:id;
const category=()=>value<16?0:value<43?1:value<91?2:3;
const chosen=()=>!!(pair||id);
const treatment=()=>choices[current()];
const stageButtons=all('[data-level]');
stageButtons.forEach(b=>{
 b.style.left=b.dataset.level+'%';
 b.onclick=()=>{
   const pos=+b.dataset.level;
   if(!pair&&id&&q<=1){q=pos===31?1:0;story()}
   move(pos)
 };
});
const planButtons=choices.slice(1).map((item,n)=>{
 const i=n+1,btn=document.createElement('button');
 btn.innerHTML=`<img src="${src(100+i)}" alt=""><span><b>${item.name}</b><small>${item.tag}</small></span>`;
 btn.setAttribute('aria-label',item.name);btn.onclick=()=>choose(i);$('plans').append(btn);
 for(const select of [$('left'),$('right')])select.add(new Option(item.name,String(i)));
 return btn;
});
const queries=['能直接补吗？','要磨多少？','来几次？','要注意什么？'].map((t,i)=>{
 const btn=document.createElement('button');btn.textContent=t;
 btn.onclick=()=>{q=i;story();if(id&&i<2)move(i?31:63)};
 $('questions').append(btn);return btn;
});
function story(){
 const c=choices[id];
 $('heading').querySelector('h1').innerHTML=c.title+'<em>'+c.focus+'</em>';
 text($('intro'),c.main);
 text(queries[0],id?'怎么做？':'能直接补吗？');
 queries.forEach((b,i)=>pressed(b,i===q));
 text($('answer'),c.answers[q]);
}
function updateUi(){
 ctrl.classList.toggle('double',pair);ctrl.classList.toggle('chosen',chosen());
 $('single').hidden=pair;$('second').hidden=$('both').hidden=$('first').querySelector('.selectrow').hidden=!pair;
 $('scrubber').hidden=$('colour').hidden=!chosen();
 $('pair').setAttribute('aria-pressed',String(pair));name('pair',pair?'看单个方案':'并排比较');
 planButtons.forEach((b,i)=>pressed(b,i+1===id));
 if(pair){
  $('left').value=ids[0];$('right').value=ids[1];
  text($('leftNote'),choices[ids[0]].brief);text($('rightNote'),choices[ids[1]].brief);
  text($('takeaway'),combinations[[...ids].sort().join('')]);
 }else story();
 text(stageButtons[2],pair?'看修复':id===1?'填入材料':id===4?'试戴牙冠':id===3?'盖住牙尖':'放入嵌体');
 if(staticView)text(stageButtons[2],'修复中');
 viewControls();sync();schedule();
}
function viewControls(){
 ctrl.classList.toggle('drawing',marking);
 $('pose').hidden=marking||staticView;$('still').hidden=!staticView||marking;
 $('edit').hidden=!marking;$('undo').disabled=$('clean').disabled=!strokes.length;
 pressed($('pen'),marking);name('pen',marking?'完成':'圈画');
 $('colour').hidden=marking||!chosen();
 document.querySelector('.zooms').hidden=staticView||marking;
 pressed($('one'),solo);name('one',solo?'看邻牙':'看牙根');
 const fromTop=pose.pitch>1.2;
 pressed($('top'),fromTop);name('top',fromTop?'从侧看':'从上看');
 $('up').disabled=pose.zoom>=1.73;$('less').disabled=pose.zoom<=.8;
}
function sync(){
 const bucket=category(),shade=natural&&value>=99.5;
 const key=[pair,id,ids,bucket,shade,marking,staticView,value>33,value>96].join('/');
 $('level').value=Math.round(value);
 $('level').setAttribute('aria-valuetext',keys[bucket]);
 $('trackfill').style.setProperty('--p',value+'%');
 if(lastFrame===key)return;
 lastFrame=key;
 stageButtons.forEach((b,i)=>pressed(b,i===bucket));
 pressed($('colour'),shade);name('colour',shade?'看范围':'看牙色');
 $('key').hidden=marking||shade||!chosen()||value<=33;
 let hint='拖动牙齿转一转，点缺口可放大';
 if(chosen()){
   if(bucket===0)hint='这是修复前的样子';
   else if(bucket===1)hint='看看牙齿哪些地方保留了下来';
   else if(shade)hint='牙色仅作示意，点“看范围”可区分材料';
   else if(pair)hint='拖动一边，两边一起转';
   else if(id===1)hint=bucket===3?'拖回滑杆，看原来的缺口':'向右拖滑杆，把缺口补好';
   else hint=bucket===3?'点修补处，看看里面':'点修复体或把它向下拖';
 }
 if(staticView)hint=chosen()?'点下方文字切换画面':'选择方案查看不同修复范围';
 if(marking)hint='在图上圈出想讨论的地方';
 text($('hint'),hint);
 for(let j=0;j<(pair?2:1);j++){
  const x=pair?ids[j]:id;
  views[j].setAttribute('aria-label',(x?choices[x].name+'，'+keys[bucket]:'中间后牙有缺损')+(staticView?'示意图':'。用方向键或拖动旋转模型。'));
 }
}
function paintBackup(canvas,i){
 const n=value<16?0:i*10+(value<45?1:value<88?2:natural?4:3);
 if(!fallbackCache.has(n)){
   const im=new Image();im.onload=schedule;im.src=src(n);fallbackCache.set(n,im);
 }
 const im=fallbackCache.get(n);
 if(!im.naturalWidth)return;
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const s=Math.min(w/im.width,h/im.height);
 c.fillStyle='#e3f0f2';c.fillRect(0,0,w,h);
 c.drawImage(im,(w-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s);
}
function useFallback(){
 if(staticView)return;
 staticView=true;solo=false;held=false;marking=false;
 $('top').disabled=$('one').disabled=true;
 $('level').step=1;
 updateUi();
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function render(){
 frame=0;
 for(let i=0;i<(pair?2:1);i++){
   const el=views[i],r=el.getBoundingClientRect(),p=pair?ids[i]:id;
   if(!r.width||!r.height)continue;
   const s=Math.min(2,Math.max(1.3,devicePixelRatio||1),1360/r.width);
   const w=Math.round(r.width*s),h=Math.round(r.height*s);
   if(w!==el.width||h!==el.height){el.width=pens[i].width=w;el.height=pens[i].height=h;redraw()}
   if(staticView){paintBackup(el,p);continue}
   try{
     anchors[i]=model.render(el.getContext('2d',{alpha:false}),w,h,{...pose,id:p,progress:value,naturalTone:natural,solo,equal:pair,held});
   } catch(e){console.warn('三维显示暂不可用',e);useFallback();return}
 }
 placePin();
}
function placePin(){
 const el=$('spot'),dot=document.querySelector('.pointer');
 const show=!pair&&!staticView&&!marking&&value<4&&!solo&&!pinned&&pose.zoom<=1.11&&pose.pitch>.48;
 el.hidden=dot.hidden=!show;
 if(!show||!anchors[0])return;
 const w=views[0].clientWidth,h=views[0].clientHeight,[u,v]=anchors[0].defect;
 const x=w*u,y=h*v;
 const tx=Math.min(w-el.offsetWidth-10,x+Math.max(43,.18*w)),ty=Math.max(el.offsetHeight/2+11,y-h*.218);
 el.style.left=tx+'px';el.style.top=ty+'px';
 dot.style.left=x+'px';dot.style.top=y+'px';
 dot.style.setProperty('--angle',Math.atan2(ty-y,tx-x)+'rad');
 dot.style.setProperty('--length',Math.hypot(tx-x,ty-y)+3+'px');
}
function stop(){cancelAnimationFrame(anim);anim=0}
function wipe(){
 strokes=[];marking=false;drag=null;redraw();viewControls();
}
function redact(){if(strokes.length||marking)wipe()}
function resetInteraction(){stop();redact();pinned=false;held=false;natural=false}
function move(to,colour=false,from=value,release=false){
 resetInteraction();natural=colour;
 const diff=to-from,ms=release?365:Math.min(740,180+7*Math.abs(diff));
 function set(t){value=clamp(t,0,100);sync();schedule()}
 if((!diff&&!release)||prefers.matches||staticView){set(to);return}
 let start;
 function advance(ts){
   start??=ts;const a=clamp((ts-start)/ms,0,1);
   const blend=a*a*(3-2*a);
   if(release)held=1-blend;
   set(from+diff*blend);
   anim=a<1?requestAnimationFrame(advance):0;
 }
 anim=requestAnimationFrame(advance);
}
function initialPose(){
 pose={yaw:-.122,pitch:.855,zoom:1};pinned=false;
}
function align(){
 const r=$('workspace').getBoundingClientRect();
 if(r.top < -4)$('workspace').scrollIntoView({block:'start',behavior:'instant'});
}
function choose(n){
 const same=id===n&&!pair;
 const comparePrep=!same&&id&&q===1;
 const retainAnswer=!same&&id&&q>1;
 resetInteraction();id=n;pair=false;q=comparePrep?1:retainAnswer?q:0;
 if(pose.zoom>1.04||pose.pitch>1.235||pose.pitch<.39)initialPose();
 value=same?value:0;
 updateUi();move(comparePrep?31:63);align();
}
function changePair(side,num){
 resetInteraction();
 if(ids[1-side]===num)ids[1-side]=ids[side];
 ids[side]=num;
 updateUi()
}
$('pair').onclick=()=>{
 resetInteraction();
 if(!pair){
   if(id)ids=[id,ids.includes(id)?ids.find(x=>x!==id):id===4?3:4];
   if(ids[0]===ids[1])ids[1]=ids[0]===4?3:4;
   const prepFocus=id&&(q===1||value===31);
   pair=true;value=prepFocus?31:100;initialPose();solo=false;
 }else{id=ids[0];pair=false;q=value===31?1:0}
 updateUi();align()
};
$('left').onchange=e=>changePair(0,+e.target.value);
$('right').onchange=e=>changePair(1,+e.target.value);
$('reset').onclick=()=>{
 resetInteraction();wipe();id=0;q=0;value=0;pair=false;ids=[3,4];solo=false;initialPose();updateUi();
 window.scrollTo({top:0,behavior:'instant'})
};
$('colour').onclick=()=>move(100,!natural);
$('level').onpointerdown=()=>{stop();redact();held=false};
$('level').oninput=e=>{
 resetInteraction();value=+e.target.value;
 sync();schedule()
};
$('level').onchange=()=>{
 if(!pair&&id&&q<2){q=category()===1?1:0;story()}
 if(staticView)move(stops[category()]);
};
function adjust(changes){
 if(staticView)return;
 redact();pinned=true;
 Object.assign(pose,changes);
 pose.zoom=clamp(pose.zoom,.8,1.73);
 pose.pitch=clamp(pose.pitch,.16,1.5);
 pose.yaw=solo?pose.yaw:clamp(pose.yaw,-.93,.93);
 viewControls();sync();schedule()
}
$('home').onclick=()=>{redact();initialPose();viewControls();sync();schedule()};
$('up').onclick=()=>adjust({zoom:pose.zoom+.19});
$('less').onclick=()=>adjust({zoom:pose.zoom-.19});
$('top').onclick=()=>adjust({yaw:0,pitch:pose.pitch>1.2?.414:1.404,zoom:1});
$('spot').onclick=()=>adjust({yaw:-.04,pitch:1.32,zoom:1.3});
$('one').onclick=()=>{solo=!solo;adjust({yaw:.09,pitch:solo?.42:.855,zoom:1})};
$('refs').onclick=()=>$('help').showModal();
$('close').onclick=()=>$('help').close();
$('help').addEventListener('click',e=>{
 if(e.target!==$('help'))return;
 const r=$('help').getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)$('help').close();
});
function redraw(){
 for(const canvas of pens)canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
 for(const path of strokes){
   const cv=pens[path.i],c=cv.getContext('2d'),w=cv.width,h=cv.height;
   c.lineCap='round';c.lineJoin='round';c.beginPath();
   path.points.forEach(([x,y],k)=>k?c.lineTo(x*w,y*h):c.moveTo(x*w,y*h));
   if(path.points.length===1)c.lineTo(path.points[0][0]*w+.5,path.points[0][1]*h+.5);
   const s=w/(cv.clientWidth||w);
   c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=s*7;c.stroke();
   c.strokeStyle='#de4439';c.lineWidth=s*4;c.stroke();
 }
}
$('pen').onclick=()=>{stop();drag=null;marking=!marking;viewControls();sync();placePin()};
$('undo').onclick=()=>{strokes.pop();redraw();viewControls()};
$('clean').onclick=()=>{strokes=[];redraw();viewControls()};
function pointer(e,el){
 const r=el.getBoundingClientRect();
 return [(e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height]
}
function near(p,pt,threshold){
 return pt&&Math.hypot((p[0]-pt[0])*1.2,p[1]-pt[1])<threshold;
}
views.forEach((el,i)=>{
 el.addEventListener('keydown',e=>{
   if(!['ArrowDown','ArrowLeft','ArrowUp','ArrowRight','+','-','Home','Enter'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='Home')$('home').click();
   else if(e.key==='Enter'){
     if(chosen())move(value>=94?63:100);
     else if(!staticView)$('spot').click()
   }else if(e.key==='+'||e.key==='-')adjust({zoom:pose.zoom+(e.key==='+'?.16:-.16)});
   else adjust({yaw:pose.yaw+(e.key==='ArrowLeft'?-.17:e.key==='ArrowRight'?.17:0),pitch:pose.pitch+(e.key==='ArrowUp'?.142:e.key==='ArrowDown'?-.142:0)})
 });
 el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||drag||(staticView&&!marking))return;
   if(!marking&&strokes.length)wipe();
   stop();
   const p=pointer(e,el),option=pair?ids[i]:id;
   drag={i,start:p,pose:{...pose},level:value,kind:'pose',option,moved:false,ptr:e.pointerId};
   if(marking){
     drag.kind='ink';strokes.push({i,points:[p]});redraw();viewControls();
   }else{
     const a=anchors[i];
     if(a&&option&&value>42&&near(p,a.materialPoint,option===4?.235:.176))drag.kind='piece';
     else if(a&&value<4&&near(p,a.defect,.18))drag.kind='spot';
   }
   el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
   if(!drag||drag.ptr!==e.pointerId||drag.i!==i)return;
   const p=pointer(e,el),dx=p[0]-drag.start[0],dy=p[1]-drag.start[1];
   if(drag.kind==='ink'){
     strokes.at(-1)?.points.push(p);redraw();return
   }
   if(!drag.moved){
     if(Math.hypot(dx*el.clientWidth,dy*el.clientHeight)<5)return;
     drag.moved=true;redact();pinned=true;
     if(drag.kind==='piece'&&Math.abs(dx)>Math.abs(dy))drag.kind='pose';
   }
   if(drag.kind==='piece'){
     const resin=drag.option===1;
     held=drag.level<87&&!resin;
     natural=false;
     value=clamp(drag.level+dy*(resin?145:134),resin?35:60,100);
     sync();schedule()
   }else adjust({yaw:drag.pose.yaw+dx*2.73,pitch:drag.pose.pitch+dy*1.55})
 };
 function finish(e,cancel){
   if(!drag||drag.ptr!==e.pointerId)return;
   const last=drag;drag=null;
   if(last.kind==='ink')return;
   const release=held;
   if(held){held=false;schedule()}
   if(cancel)return;
   if(last.kind==='piece'){
     if(last.moved)move(value>81?100:63,false,value,release);
     else move(value>94?63:100)
   }else if(!last.moved&&last.kind==='spot'){
     if(pose.zoom>1.2)$('home').click();else $('spot').click()
   }
 }
 el.onpointerup=e=>finish(e,false);
 el.onpointercancel=el.onlostpointercapture=e=>finish(e,true)
});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('help').open){
   if(marking||strokes.length){wipe();sync();placePin()}
   else if(pair)$('pair').click()
 }
});
window.addEventListener('dental-context-lost',useFallback);
try{model=consultationModel(THREE)}catch(e){console.warn('载入备用视图',e);useFallback()}
if('ResizeObserver' in window){
 const observer=new ResizeObserver(()=>{sync();schedule()});
 views.forEach(v=>observer.observe(v.parentElement));
}else window.addEventListener('resize',()=>{sync();schedule()});
const preset=choices.findIndex(c=>c.key&&c.key===location.hash.slice(1));
if(preset>0){id=preset;value=63}
updateUi();
})();
