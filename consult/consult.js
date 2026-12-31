'use strict';
(()=>{
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)];
const glyphs={
 moon:'M20.5 14.3A8.96 8.96 0 0 1 9.8 3.4a9.06 9.06 0 1 0 10.7 10.9Z',
 sun:'M16.8 12a4.8 4.8 0 1 1-9.6 0 4.8 4.8 0 0 1 9.6 0ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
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
Object.assign(glyphs,{
 notes:'M8 5H5a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V7a2 2 0 0 0-2-2h-3M8 3h8v4H8ZM8 12h8M8 16h5',
 expand:'M8 3H3v5M16 3h5v5M3 16v5h5m8 0h5v-5',collapse:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',check:'m4 12 5 5 11-11',
 talk:'M4 3h16q2 0 2 2v11q0 2-2 2H9l-6 4v-4q-1 0-1-2V5q0-2 2-2ZM7 9h10M7 13h7',
 hold:'M3 6h5m8 0h5M3 18h5m8 0h5M3 6v12M21 6v12M12 3v18M6 12h2m8 0h2',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 care:'M12 21Q-1 12 3 6q4-5 9 0 5-5 9 0 4 6-9 15ZM3 12h5l2-3 3 6 2-3h5',
 guard:'M12 2q5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3ZM12 8v4m0 4v.1',
});
const svg=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[key]+'"/></svg>';
all('[data-svg]').forEach(el=>el.innerHTML=svg(el.dataset.svg));
const text=(el,t)=>{if(el.textContent!==t)el.textContent=t};
const name=(id,t)=>text($(id).querySelector('span'),t);
const pressed=(el,yes)=>el.setAttribute('aria-pressed',String(!!yes));
const posteriorChoices=[
 {name:'这颗后牙',answers:[
   '先看坏到哪里，再看哪些牙尖需要保护。只补缺口和把四周包起来，需要修整的范围不同。图里不能量出您要磨多少。',
   '如果您现在会自己痛、碰冷热痛，或一咬就痛，请先告诉我。我们会检查牙神经和周围的牙，再讨论怎么让您舒服些。',
   '单纯直接补牙通常一次。定做嵌体或牙冠常分两次，有些可以当天做完。如果还要先治疗牙神经，安排会不同。',
   '如果周围的牙已经很薄，只填缺口可能挡不住它裂开。盖住的范围大，往往又要多磨一些。我们要先看哪些地方确实需要保护。']},
 {key:'filling',name:'直接补牙',tag:'缺口里填树脂',brief:'直接填在缺口里',action:'填入树脂',
  steps:[
    ['能不能|直接补？','先看缺口两旁的牙尖。如果它们还结实，缺损也适合直接修补，就可以讨论用树脂把这里补起来。'],
    ['补牙要|磨哪里？','您看金黄色的地方，我们会清理坏掉的部分，按需要修整边缘。这个例子里，周围的牙尖都留下了。'],
    ['材料是|怎么填的？','蓝绿色是树脂。我们在嘴里把它一点点填进缺口，做出咬东西时需要的起伏，再用光照让它变硬。'],
    ['咬起来|会硌吗？','补完会请您试着咬一咬，看看哪儿先碰到，再调整、磨光。图里只有中间是补的，外圈还是自己的牙。']],
  answers:['主要清理坏掉的部分，必要时修整边缘。这颗示例牙两侧的牙尖都保留了。清理后如果发现牙壁很薄，还要再商量。','需要时可以先做局部麻醉。中途不舒服，可以举手让我停一下。补后偶尔会怕冷，如果一直痛或咬着痛，请联系医生复查。','只需要直接补牙时，通常一次可以完成，从清理、填补到试咬都在这次做。缺损深、还要处理牙神经时，可能要多来。','这个例子只补中间。旁边的牙尖要是已经很薄，咬东西时仍可能裂开。补的材料也可能磨损或脱落，需要复查。'],
  point:'填补缺口，牙尖仍露在外面',question:'缺口旁边的牙尖，能不能继续承受咬东西的力量？',
  guide:'请看蓝绿色这块，树脂直接填在这里。两边咬东西的牙尖还是原来的。'},
 {key:'inlay',name:'嵌体',tag:'定做一块嵌入',brief:'嵌在牙尖之间',action:'放入嵌体',
  steps:[
    ['嵌体和补牙|有何不同？','两种方法都能补中间的缺口。树脂可以直接填进去，嵌体要先照着缺口的形状，在嘴外做好一块。'],
    ['为什么还要|修缺口？','我们把坏掉的部分清理好，再把缺口的边缘修顺，让定做的这一块能放进去。您看，两边的牙尖还在。'],
    ['这一块|怎么装进去？','先记录牙齿的形状，再定做蓝绿色这块嵌体。像拼图一样放进去，试好边缘和高低，再把它粘牢。'],
    ['哪些还是|自己的牙？','蓝绿色这块填在缺口里，没有盖住两侧的牙尖。您看，两边凸起的部分仍是自己的牙。']],
  answers:['清理后，还要给定做的嵌体留出放进去的空间。这个例子保留两旁的牙尖，不需要把四周都磨一圈。','修整前可以做局部麻醉，不舒服时请告诉我。粘好后有时会暂时怕冷。如果敏感一直不缓解或咬着痛，请回来检查。','常分两次。先修整、记录外形，等待期间用临时材料保护。再来试戴、粘好、检查咬合。有些制作方式可当天完成。','嵌体没有包住两边的牙尖，太薄的牙尖仍可能裂。嵌体也可能松脱或损坏，交界处需要仔细清洁。'],
  point:'保留两侧牙尖，缺口里粘入定做的一块',question:'缺口外面的牙尖还结实吗？要不要把其中一部分也盖住？',
  guide:'看这块定做的小拼图，它嵌在里面。咬东西时，两旁的牙尖还是自己的。'},
 {key:'onlay',name:'高嵌体',tag:'多盖住牙尖',brief:'还盖住一侧牙尖',action:'盖住牙尖',
  steps:[
    ['为什么要|多盖一点？','您看缺口旁边凸起来的牙尖。假如这一侧已经变薄，光补中间，它咬东西时仍可能裂开。'],
    ['需要把整颗牙|磨小吗？','您看靠近我们的这一侧，牙尖磨低了一些，给材料留出位置。另一侧结实的牙尖仍然保留。'],
    ['高嵌体|多盖了哪里？','这块高嵌体一部分嵌进中间的缺口，另一部分伸到外面，盖住这一侧的牙尖。试合适后再粘好。'],
    ['另一侧的牙尖|还在吗？','蓝绿色这块补了缺口，也盖住了一侧牙尖。另一侧浅色的部分还是自己的牙。实际要盖几个牙尖，要看检查结果。']],
  answers:['除了清理缺口，还要把准备盖住的牙尖磨低，给材料留位置。图里保留了另一侧牙尖和大部分外壁。','修整时可以用局部麻醉。试戴时需要配合试咬，如果感觉哪里先碰到，请告诉我。粘好后若持续疼痛，请回来复查。','通常先修整、记录外形，临时保护这颗牙。第二次试戴、粘好并检查咬合。具体次数也取决于制作方式。','只盖一部分，得先确认剩下的牙壁够结实。高嵌体可能松脱或崩裂，没盖住的牙也要定期检查。'],
  point:'补中间，也保护需要覆盖的牙尖',question:'如果只盖住这一侧，剩下的牙壁还能不能承受咬合？',
  guide:'您看这块材料多伸出来一截，正好盖住这侧的牙尖。另一边仍然是自己的牙。'},
 {key:'crown',name:'全瓷冠',tag:'包住上面和四周',brief:'包住上面和四周',action:'试戴牙冠',
  steps:[
    ['什么时候会|考虑牙冠？','如果缺损大、好几处牙壁都薄了，只补中间可能保护不够。这时我们可以讨论把露在外面的牙整体包住。'],
    ['要把整颗牙|磨掉吗？','牙根还在。需要时先把缺损补起来，再把上面和四周磨小一些，给牙冠留位置。磨去的牙体不能再长回来。'],
    ['牙冠是|怎么戴的？','您看，蓝绿色的是定做的全瓷冠，下面是修整后留下的部分。把牙冠套上去，试好边缘和咬合，再固定。'],
    ['里面还是|自己的牙吗？','牙冠包住了上面和四周。里面有保留下的牙体，也可能有填补材料，下面仍是自己的牙根。点「看牙根」可以看全貌。']],
  answers:['要给牙冠留厚度，上面和四周都要修整，范围通常比局部修复大。磨掉的牙体不会再长回来，实际磨多少取决于牙齿和材料。','按需要做局部麻醉，中途不舒服可以示意暂停。修整后可能敏感。做冠不一定要处理牙神经，要看检查结果和后续反应。','通常分两次。先修整、记录外形，戴临时牙冠保护。再来试颜色、边缘和咬合，合适后固定。有些牙冠可当天完成。','牙冠需要磨去部分牙体。牙神经可能受刺激，个别情况还需根管治疗。瓷也可能崩裂，牙冠边缘需要认真清洁、定期复查。'],
  point:'保留牙根和部分牙体，外面套上牙冠',question:'哪些牙壁已经薄了？局部覆盖能不能保护这些地方？',
  guide:'您看，牙冠像一顶帽子。它套住上面和四周，下面的牙根还留着。'}
];
const posteriorBase=['只补缺口|就够了吗？','您看，中间棕色的地方是缺口。两旁凸起来的地方叫牙尖，咬东西时会受力。能不能直接补，要看它们还结不结实。'];
const posteriorOpening=[
 ['缺口有多深，|怎么看？','棕色标出这个例子里缺了一块的地方。只看表面，没法知道里面坏了多深。我们还要检查周围的牙壁和牙神经。'],
 ['牙尖为什么|重要？','咬东西时，牙尖要承受压力。如果缺口旁的牙尖已经很薄，就算把洞填满，这一侧仍可能裂。我们可以看看怎样把它盖住。']
];
const posteriorQuestions=[
 ['要磨多少？','tooth','要磨掉|多少牙？'],
 ['会不会疼？','care','治疗时|会疼吗？'],
 ['要来几次？','time','要来|几次？'],
 ['有什么风险？','guard','需要注意|什么风险？']
];
const posteriorCompareData={
 12:['两种都填在中间。这颗牙直接补时主要清理缺口，做嵌体还要把缺口修整得能放进定做的那一块。','树脂直接在嘴里填，嵌体在嘴外做好再粘进去。两种都没有盖住牙尖。','都保留了两侧的牙尖。如果牙尖已经很薄，这两种办法都可能保护不够。'],
 13:['直接补主要清理缺口。做这个高嵌体时，还把靠近我们的牙尖磨低了一些，给材料留位置。','看蓝绿色的边缘。树脂填在缺口里，这个高嵌体还盖住了一侧牙尖。','关键是缺口旁的牙尖还能不能受力。如果已经很薄，只补中间可能还会裂。'],
 14:['直接补主要修整缺口，牙冠需要把上面和四周都磨小一些。两种方法在图里都保留了牙根。','直接补填在中间，全瓷冠包到四周。能不能少磨一些，要看还剩多少结实的牙壁。','只补缺口可能无法保护薄弱的牙壁。全瓷冠覆盖范围大，代价是要磨去更多牙体。'],
 23:['嵌体只需修整缺口。高嵌体还要把需要保护的牙尖磨低一些，让材料有地方放。','看靠近我们的牙尖。嵌体留在牙尖之间，高嵌体多伸出一部分，盖住这侧的牙尖。','如果牙尖已经变薄，只做嵌体可能保护不够。是否要多盖一部分，要看咬合和牙尖的情况。'],
 24:['做嵌体时，两侧牙尖都保留。做全瓷冠时，上面和四周都要修整，通常要磨掉更多牙体。','嵌体粘在缺口里，全瓷冠套在外面。要不要包住四周，要看还剩多少结实的牙壁。','嵌体不覆盖薄弱牙尖。全瓷冠保护的范围更大，也要磨掉更多牙体。磨去的部分不能再长回来。'],
 34:['这个高嵌体只把一侧牙尖磨低，另一侧还在。全瓷冠连四周也要修整，通常要多磨一些。','高嵌体盖住一侧牙尖，全瓷冠包到四周。关键是没盖住的那些牙壁，能不能继续受力。','高嵌体需要剩下的牙壁能支撑。全瓷冠包得更广，也要磨掉更多牙体。两种修复都可能松脱或崩裂。']
};
const path=(location.hash.slice(1)||document.body.dataset.start||'tooth').split('/');
const family=Object.keys(consultCases).find(k=>k===path[0]||consultCases[k].plans.some(p=>p.key===path[0]))||'tooth';
const detail=consultCases[family],gap=family==='gap',front=family==='front';
const choices=detail?.choices||posteriorChoices,base=detail?.base||posteriorBase;
const questions=detail?.questions||posteriorQuestions,opening=detail?.opening||posteriorOpening;
const compareData=detail?.comparisons||posteriorCompareData;
const ctrl=$('workspace'),views=[$('mainView'),$('otherView'),$('thirdView')],pens=all('.ink');
const stops=[0,31,63,100],keys=detail?.keys||['原来的牙','修整后','修补过程','修好后'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),prefers=matchMedia('(prefers-reduced-motion: reduce)');
const byIndex=n=>String(n).padStart(5,'0');
const src=n=>detail?(n>=100?window.cardsByCase:window.framesByCase)?.[family]?.[n]:window.chairViews?.[n]||'views/'+byIndex(n)+'.webp?v=15';
const fallbackCache=new Map();
// The appearance is local to this teaching screen. No patient data is stored.
const appearance=$('appearance');
function setAppearance(dark){
 const label=dark?'切换浅色外观':'切换深色外观';
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.querySelector('meta[name="theme-color"]').content=dark?'#101013':'#ffffff';
 appearance.querySelector('i').innerHTML=svg(dark?'sun':'moon');
 appearance.setAttribute('aria-label',label);appearance.title=label;
}
setAppearance(document.documentElement.dataset.theme==='dark');
appearance.onclick=()=>{
 const dark=document.documentElement.dataset.theme!=='dark';
 setAppearance(dark);
 try{localStorage.setItem('chishuo.consult.theme',dark?'dark':'light')}catch{}
};
const defaultIds=()=>detail?[1,2]:[3,4];
let model,staticView=false,pair=false,triple=false,id=0,ids=defaultIds(),q=-1,value=0,natural=false,solo=false;
let pose,marking=false,strokes=[],drag=null,frame=0,anim=0,anchors=[],held=false;
let lastFrame='',pinned=false,closeup=-1,peeking=false,cameraFrame=0,goal=null,returnTo=null;
const current=()=>pair?ids[0]:id;
const category=()=>value<16?0:value<43?1:value<91?2:3;
const chosen=()=>!!(pair||id);
const stageButtons=all('[data-level]');
const pins=[$('spot'),$('cusp')],markers=document.querySelector('.markers'),leaders=all('.leaders g');
const isResin=i=>i===1&&(!detail||front);
const planes=()=>triple?3:pair?2:1;
const beforeText=detail&&!front?'按住看缺牙':'按住看原牙';
const activePlans=()=>pair?ids:[id];
const compareKey=()=>[...ids].sort().join('');
const summaries=()=>compareData[compareKey()];
const defaultPose=()=>detail?{...startViews[family]}:{yaw:-.122,pitch:.855,zoom:1};
const compareLink=document.querySelector('.toSite');
document.body.dataset.case=family;
document.title=(detail?.name||'后牙缺损')+' · 修复方案互动演示 · 齿说';
all('#cases a').forEach(a=>{
 if(a.hash==='#'+family)a.setAttribute('aria-current','page');
});
window.addEventListener('hashchange',()=>location.reload());
if(detail){
 const help=$('help'),content=all('#help p');
 text(content[0],detail.info);
 text(content[1],'蓝绿色标出新加的材料，金色提示修整处、接触处或连接件。分开画面只解释结构，固定的修复体请勿自行拆卸。图中简化了检查、临时保护、愈合和调整等过程，不能测量尺寸、数量或预测效果。');
 text(content[2],'拖动可旋转，点标注可看细节。用滑杆前后对照，圈画会在改变视角或步骤时清除。重新开始会回到本组起点。演示不记录患者资料。');
 all('#help a').forEach(a=>a.remove());
 for(const [label,url] of detail.references){
   const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noreferrer';a.textContent=label;help.append(a);
 }
 text(document.querySelector('footer span'),detail.footer);
 name('before',beforeText);$('before').title=beforeText+'，松开恢复';
 if(compareLink)compareLink.href='../index.html#compare/'+detail.site;
 $('plans').classList.toggle('three-plans',choices.length===4);
 $('plans').setAttribute('aria-label','选择修复方案');
 stageButtons.forEach((b,i)=>text(b,keys[i]));
}
// Keep credit available offline, without sending any patient information.
if(document.body.dataset.start)document.querySelector('.compactScan')?.remove();
const scanNote=document.createElement('section');
scanNote.className='scanNote';
const sourceText={
 gap:'取自 20 号上颌后牙。为便于观察，牙尖朝上摆放，模拟移去中间的牙。',
 tooth:'取自 20 号上颌后牙。缺损和修整范围是模拟的。',
 front:'取自 44 号上前牙。原来牙齿的切缘和牙龈起伏保留下来，缺角是模拟的。',
 arch:'取自 19 号下颌牙弓。将完整牙冠左右配对排列。无牙牙床、底托和连接位置是模拟的。'
};
scanNote.innerHTML='<h3>模型来自哪里？</h3><p>'+sourceText[family]+
 ' 扫描记录的是表面形状。模型经过裁切、拟合和补形，颜色、反光、修复体和内部结构为示意。</p>'+
 '<p>口扫改编自 Mohammad, Lari（标注者） · <a href="https://zenodo.org/records/18488594" target="_blank" rel="noreferrer">ProsthoObjects3D</a> · © 2026 The Authors · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></p>';
$('help').querySelector('h3').before(scanNote);
function route(){
 const segments=triple?'gap/all':pair?family+'/'+ids.map(i=>choices[i].key).join('/'):id?choices[id].key:family;
 const url='#'+segments;
 if(location.hash!==url&&!(url==='#tooth'&&!location.hash)){
   try{history.replaceState(null,'',url)}catch{}
 }
}
const planButtons=choices.slice(1).map((item,n)=>{
 const i=n+1,btn=document.createElement('button');
 btn.innerHTML='<img src="'+src(100+i)+'" alt=""><span><b>'+item.name+'</b><small>'+item.tag+'</small></span><i class="check" data-svg="check">'+svg('check')+'</i>';
 btn.setAttribute('aria-label',item.name);btn.onclick=()=>choose(i);$('plans').append(btn);
 for(const select of [$('left'),$('right')])select.add(new Option(item.name,String(i)));
 return btn;
});
const queries=questions.map(([title,icon],i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<i data-svg="'+icon+'">'+svg(icon)+'</i>'+title;
 btn.onclick=()=>ask(q===i?-1:i);
 $('questions').append(btn);return btn;
});
stageButtons.forEach(b=>{
 b.style.left=b.dataset.level+'%';
 b.onclick=()=>stage(+b.dataset.level);
});
function caseStory(c,s){
 const compare=pair?summaries():null;
 if(pair){
   const list=ids.map(i=>choices[i]);
   const highlights=front?'看蓝绿色标出的位置。正面看起来相似，覆盖到背面的范围可能不同。':'戴好后外观可能很像。点「看范围」，再对照支撑位置和日常清洁。';
   const answer=q<0?'':triple?detail.tripleAnswers[q]:q===0?compare[0]:list.map(a=>a.name+'，'+a.answers[q]).join(' ');
   const intro=(triple?'三个画面都是':'两边展示的是')+detail.target+'。'+(front?'先看这颗牙的缺角。':'向右拖动滑杆，看看新牙靠什么支撑。');
   const content=[intro,compare[0],compare[1],natural?highlights:compare[2]];
   text($('diffTitle'),q>=0?questions[q][0]:detail.compareTitles[s]);
   text($('takeaway'),q>=0?answer:content[s]);
   name('bothNext',s===1?'比较戴好后':detail.compareAction);
   if(front&&s===1)name('bothNext','比较修好后');
   return;
 }
 const focused=closeup>=0,edit=q>=0||focused;
 let [title,desc]=q>=0?[questions[q][2],c.answers[q]]:focused?opening[closeup]:id?c.steps[s]:base;
 if(natural&&s===3&&q<0){
   title='换成牙色，|外形怎样？';
   desc='这里的牙色只帮助您看整体外形。'+(front?'比色时要和旁边的真牙一起看。':'外观看着相近，支撑和清洁的方法可能不同。')+'点「看范围」可以再看哪些部分是新加的。';
 }
 text($('topic'),q>=0?(id?c.name+' · ':'')+'您关心的问题':focused?'看局部':id?c.name+' · '+keys[s]:detail.topic);
 $('return').hidden=!edit;
 const [first,last]=title.split('|');
 if($('title').textContent!==first+last)$('title').innerHTML=first+'<em>'+last+'</em>';
 text($('intro'),desc);
 $('prev').hidden=(!id||!s)&&!edit;
 const action=id?[front?'看看要修整哪里':'看看靠什么支撑','下一步 · '+c.action,front?'看修好后的样子':'看戴好后的样子','和另一种方案比较'][s]:detail.cta;
 name('next',q>=0?'回到刚才的讲解':action);
 text($('picker').querySelector('h2'),id?'换一种方案看看':'试一试不同方案');
 text($('picker').querySelector('.sub span'),detail.target);
 $('quickThree').hidden=!gap||!id;
 $('picker').querySelector('.sub span').hidden=gap&&!!id;
}
function story(){
 const c=choices[id],s=goal===null?category():stops.indexOf(goal);
 queries.forEach((b,i)=>pressed(b,i===q));
 if(detail)return caseStory(c,s);
 if(pair){
   const data=compareData[[...ids].sort().join('')];
   const visits=ids.includes(1)?'直接补牙通常一次能完成。另一种要定做，常分两次，有些可以当天完成。另外的治疗会影响次数。':'两种都需要定做。一般先修整、记录外形并临时保护，再试戴、粘好。有些制作方式可以当天完成。';
   const prep=s===1;
   const topics=['修整范围','舒适度','就诊安排','需要权衡'];
   const answers=[data[0],choices[0].answers[1]+' 修复时会按需要做局部麻醉。',visits,data[2]];
   text($('diffTitle'),q>=0?topics[q]:['同一个缺口','保留了哪里？','怎么放进去？','区别在哪里？'][s]);
   const difference=s===2&&ids.includes(1)?'蓝绿色的树脂在缺口里逐步填好。另一种在嘴外定做，试合适后再粘到牙上。':data[1];
   const after=natural?'换成牙色，外形可能看起来很像。点「看范围」对照补了哪里，再点「修整后」看两种做法能留下哪些自己的牙。':data[1];
   text($('takeaway'),q>=0?answers[q]:s===0?'两边是同一颗牙。先看缺口，再看两旁凸起来、咬东西时受力的牙尖。':prep?data[0]:s===2?difference:after);
   name('bothNext',prep?'比较修好后':'比较修整范围');return;
 }
 const focus=closeup>=0,shade=natural&&s===3;
 const local=closeup===2?['旁边的牙|也要磨吗？','这个例子是给中间一颗牙做全瓷冠。您看两边的牙，保持着原来的形状。点「看牙根」还可以看看中间这颗牙保留了什么。']:opening[closeup];
 let [title,desc]=q>=0?[questions[q][2],c.answers[q]]:focus?local:id?c.steps[s]:base;
 if(shade&&q<0){
   title='修好后|看起来怎样？';
   desc='这里把材料换成接近牙齿的颜色，方便您看外形。点「看范围」可以再看哪些是补的。实际颜色和形状要单独确认。';
 }else if((staticView||solo)&&id===4&&s===3&&q<0){
   desc='牙冠包住了上面和四周。里面有保留下的牙体，也可能有填补材料，下面仍是自己的牙根。';
 }
 const edit=q>=0||focus;
 const topic=q>=0?(id?c.name+' · 您关心的问题':'您关心的问题'):focus?'看局部':!id?'先看这颗牙':c.name+'  ·  '+['看缺口','看修整','看修补','看结果'][s];
 text($('topic'),topic);$('return').hidden=!edit;
 const [a,b]=title.split('|');const heading=$('title');
 if(heading.textContent!==a+b)heading.innerHTML=a+'<em>'+b+'</em>';
 text($('intro'),desc);
 $('prev').hidden=(!id||!s)&&!edit;
 const action=id?['看哪些地方要修整','看'+(id===1?'树脂怎么填':id===4?'牙冠怎么戴':id===3?'怎么盖住牙尖':'嵌体怎么放'),'看修好后的样子','和另一种方案比较'][s]:
   closeup===1?'对比直接补牙和高嵌体':'看看牙尖为什么重要';
 name('next',q>=0?'回到刚才的讲解':action);
 text($('picker').querySelector('h2'),id?'换一种方案看看':'在这颗牙上试一试');
 text($('picker').querySelector('.sub span'),id?'同一颗示例牙':'点选修复方式');
}
function updateUi(){
 route();
 ctrl.classList.toggle('triple',triple);$('third').hidden=!triple;
 const subject={gap:'同一处缺牙',arch:'同一副牙床',front:'同一颗前牙',tooth:'同一颗后牙'}[family];
 if(pair)$('compareHeading').innerHTML=subject+'，<em>'+(triple?'三种方案':'两种方案')+'。</em>';
 $('both').setAttribute('aria-label',triple?'同一处缺牙的三种方案':'比较两种方案');
 $('triple').hidden=!gap||!pair;
 name('triple',triple?'两两比较':'三种同看');
 for(const side of ['left','right']){
   const select=$(side),btn=$(side+'Single');
   select.parentElement.hidden=triple;btn.hidden=!triple;
 }
 ctrl.classList.toggle('double',pair);ctrl.classList.toggle('chosen',chosen());
 $('single').hidden=pair;$('second').hidden=$('both').hidden=$('first').querySelector('.selectrow').hidden=!pair;
 $('scrubber').hidden=!chosen();pressed($('pair'),pair);name('pair',pair?'看单个方案':'并排比较');
 planButtons.forEach((b,i)=>pressed(b,i+1===id));
 if(pair){
   $('left').value=ids[0];$('right').value=ids[1];
   text($('leftNote'),choices[ids[0]].brief);text($('rightNote'),choices[ids[1]].brief);
 }
 text(stageButtons[2],pair?keys[2]:id?choices[id].action:keys[2]);
 lastFrame='';viewControls();sync();schedule();
}
function viewControls(){
 ctrl.classList.toggle('still',staticView);
 ctrl.classList.toggle('internal',solo&&!front);
 ctrl.classList.toggle('drawing',marking);ctrl.classList.toggle('marked',!!strokes.length);
 $('pose').hidden=marking||staticView;$('still').hidden=!staticView||marking;
 $('edit').hidden=!marking;$('undo').disabled=$('clean').disabled=!strokes.length;
 pressed($('pen'),marking);name('pen',marking?'完成':'圈画');
 $('colour').hidden=$('before').hidden=marking||!chosen();
 $('overview').hidden=marking||staticView||pair||closeup<0;
 document.querySelector('.zooms').hidden=staticView||marking;
 const showBack=gap&&!activePlans().includes(1);
 const reverse=Math.cos(pose.yaw)<0;
 pressed($('one'),showBack?reverse:solo);name('one',showBack?(reverse?'看正面':'看背面'):detail?(front?(solo?'看正面':'看背面'):solo?'看牙龈':'看内部'):solo?'看邻牙':'看牙根');
 const fromTop=Math.abs(pose.pitch)>1.2;
 pressed($('top'),fromTop);name('top',fromTop?'从侧看':front?'看切端':'从上看');
 $('up').disabled=pose.zoom>=1.73;$('less').disabled=pose.zoom<=.8;
}
function sync(){
 if(q<0)returnTo=null;
 const bucket=category(),shade=natural&&value>=99.5;
 const key=[pair,triple,id,ids,bucket,shade,marking,staticView,value>33,value>96,q,closeup,goal,natural,pinned,solo,peeking,!!strokes.length].join('/');
 $('level').value=Math.round(value);
 $('level').setAttribute('aria-valuetext',keys[bucket]);
 const track=$('trackfill').style;
 track.setProperty('--p',value+'%');
 track.setProperty('--dot1',value>31?'#007aff':'var(--track)');
 track.setProperty('--dot2',value>63?'#007aff':'var(--track)');
 if(lastFrame===key)return;
 $('stepCount').hidden=!id||pair||q>=0||closeup>=0;
 text($('stepCount'),String((goal===null?bucket:stops.indexOf(goal))+1).padStart(2,'0')+' / 04');
 lastFrame=key;
 stageButtons.forEach((b,i)=>pressed(b,i===bucket));
 pressed($('colour'),shade);name('colour',shade?'看范围':'看牙色');
 $('before').disabled=(goal??value)<1&&!peeking;
 let hint=closeup===1?'看看圈出的牙尖':closeup===0?'看看缺口的边缘':pinned?'拖动旋转，点复位回到正面':'拖动旋转，点标注看细节';
 if(chosen()){
   if(bucket===0)hint='棕色是原来的缺口';
   else if(bucket===1)hint='金黄色是修整过的地方';
   else if(shade)hint='牙色仅作示意';
   else if(bucket===3||pair)hint='蓝绿色是补上的部分';
   else if(id===1)hint='向右拖动滑杆，填入树脂';
   else hint='向下拖动蓝绿色的部分';
 }
 if(staticView)hint=chosen()?(bucket>=2&&!shade?'蓝绿色是补上的部分':'点下方步骤切换画面'):'点选方案，查看修补范围';
 if(detail){
   hint=staticView?'点下方步骤切换画面':pair?'拖动一侧，同步旋转':closeup>=0?'点返回全景继续讲解':pinned?'拖动旋转，点复位回到正面':'拖动旋转，点标注看细节';
   if(!chosen()&&staticView)hint='点选方案，查看分步示意';
   if(chosen()&&!pair&&!staticView){
     if(bucket===1)hint=gap?['',solo?'剖面示意 · 看中间的人工牙根':'点看内部，查看人工牙根','金色是修整后的真牙','金色提示卡环接触处','金色提示翼板粘接处'][id]:
       front?(id===1?'金色标出缺角边缘':'金色提示修整范围'):id===1?'金色标出底托接触处':'种植体数量仅作示意';
     if(bucket===2)hint=isResin(id)?'拖动滑杆，补上缺角':'点蓝绿色部分，查看戴好后';
     if(bucket===3)hint=shade?'牙色仅作示意':'蓝绿色是新加的部分';
   }
   if(pair&&triple&&!staticView)hint='同步旋转 · 点名称看单个方案';
   if(pair&&shade)hint='牙色仅作示意';
 }
 if(marking||strokes.length)hint=marking?'在图上圈出想讨论的地方':'点圈画可继续标记';
 text($('hint'),hint);
 $('syncHint').hidden=staticView&&!gap;
 $('syncHint').querySelector('i').hidden=staticView;
 if(pair)text($('syncCopy'),shade?'牙色仅作示意':staticView?'点下方步骤切换画面':triple?'同步旋转 · 点名称单独看':'拖动任一模型，同步旋转');
 $('gesture').querySelector('i').hidden=chosen()||marking||staticView;
 for(let j=0;j<planes();j++){
   const x=pair?ids[j]:id;
   views[j].setAttribute('aria-label',(x?choices[x].name+'，'+keys[peeking?0:bucket]:detail?.start||'中间后牙有缺损')+(staticView?'示意图':'。用方向键或拖动旋转模型。'));
 }
 story();
}
function paintBackup(canvas,i){
 const n=peeking||!category()?0:i*10+(category()===1?1:category()===2?2:natural?4:3);
 if(!src(n))return;
 if(!fallbackCache.has(n)){
   const im=new Image();im.onload=schedule;im.src=src(n);fallbackCache.set(n,im);
 }
 const im=fallbackCache.get(n);
 if(!im.naturalWidth)return;
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const s=Math.min(w/im.width,h/im.height);
 c.clearRect(0,0,w,h);
 const pad=(h-im.height*s)/2;
 c.drawImage(im,(w-im.width*s)/2,pad,im.width*s,im.height*s);
 if(pad>1&&(front||!detail)){
   // On a narrow phone each fallback can be shorter than its viewport.
   // Feather the gingiva at the image edge as well as the canvas edge.
   const cut=front?pad:h-pad;
   const fade=c.createLinearGradient(0,cut,0,cut+(front?1:-1)*im.height*s*.114);
   fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
   c.save();c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,w,h);c.restore();
 }
}
function useFallback(){
 if(staticView)return;
 if(detail&&!window.framesByCase){
   const script=document.createElement('script');
   script.src='frames.js?v=15';script.onload=schedule;
   script.onerror=()=>text($('still'),'图片加载失败，请刷新');document.head.append(script);
 }
 staticView=true;solo=false;held=false;marking=false;closeup=-1;
 $('top').disabled=$('one').disabled=true;
 if(goal!==null)value=goal;
 stop();updateUi();
}
// Spend the extra pixels on the still frame that the patient studies.
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function render(){
 frame=0;
 const moving=!staticView&&(anim||cameraFrame||drag?.moved||$('level').matches(':active'));
 for(let i=0;i<planes();i++){
   const el=views[i],r=el.getBoundingClientRect(),p=pair?ids[i]:id;
   if(!r.width||!r.height)continue;
   const s=moving?Math.min(1.25,820/r.width):
     !staticView?Math.min(2.6,Math.max(2,devicePixelRatio||1),1440/r.width):
     Math.min(2,Math.max(1.35,devicePixelRatio||1),1550/r.width);
   const w=Math.round(r.width*s),h=Math.round(r.height*s);
   if(w!==el.width||h!==el.height){el.width=pens[i].width=w;el.height=pens[i].height=h;redraw()}
   if(staticView){paintBackup(el,p);continue}
   try{
     const ctx=el.getContext('2d');
     ctx.clearRect(0,0,w,h);
     anchors[i]=model.render(ctx,w,h,{...pose,id:p,progress:peeking?0:value,framingProgress:value,naturalTone:natural,solo,equal:pair,compareFacing:front&&ids.includes(2),compareCrown:front&&ids.includes(3),held});
   }catch(e){console.warn('三维显示暂不可用',e);useFallback();return}
 }
 placePin();
}
function placePin(){
 const s=category(),a=anchors[0],w=views[0].clientWidth,h=views[0].clientHeight;
 const show=!pair&&!staticView&&!marking&&!strokes.length&&(!solo||gap)&&(!pinned||closeup>=0)&&a&&w>0&&!natural&&
   (value<1||Math.abs(value-31)<1||Math.abs(value-63)<1||value>99);
 markers.hidden=!show;
 if(!show)return;
 const labels=gap&&id===1&&!solo&&s?[s===1?'连接件':'牙冠','邻牙保留']:
    detail?(s===0?detail.firstPins:choices[id].pins[s-1]):s===0?['牙齿缺口','受力的牙尖']:
   s===1?(id===4?['修整后的牙体','邻牙未修整']:['修整的地方','保留的牙尖']):
   s===2&&id!==1?[choices[id].name,id===4?'下方的牙体':'原来的牙']:[id===1?'填入的树脂':choices[id].name,id===4?'旁边的牙':'自己的牙'];
 const points=detail?a.points:s===0?[a.defect,a.nearCusp]:s===1?[id===3?a.cover:a.prep,id===4?a.neighbour:a.cusp]:
    [a.materialPoint,s===2&&id!==1?a.zone:id===4?a.neighbour:a.cusp];
 const small=w<480,margin=small?10:Math.max(18,w*.057);
 pins.forEach((pin,i)=>{
    const g=leaders[i],pt=points[i];
    const visible=pt&&pt[0]>.02&&pt[0]<.98&&pt[1]>.02&&pt[1]<.96&&(closeup<0||Math.min(closeup,1)===i);
    pin.hidden=!visible||closeup>=0;g.style.display=visible?'':'none';
    if(!visible)return;
    name(pin.id,labels[i]);
    pin.setAttribute('aria-label',s?'图中'+labels[i]:labels[i]);
    const tone=i?'#0879ef':s<2?'#f3861c':'#048381';
    pin.style.setProperty('--tag',tone);g.style.color=tone;
    const x=pt[0]*w,y=pt[1]*h,bw=pin.offsetWidth,bh=pin.offsetHeight;
    const high=s===2&&!isResin(id);
    const right=front&&points[0][0]>points[1][0]?!i:i;
    const left=right?w-bw-margin:margin;
    const top=detail?(i&&high?h*.59:h*(i?.109:.065)):high?(i?h*.54:h*.13):(i?h*.118:h*.073);
    pin.style.left=left+'px';pin.style.top=top+'px';
    const tx=left+(right?6:bw-6),ty=top+bh*.5;
    const dx=tx+(x-tx)*.33;
    const d=closeup>=0?'':'M'+tx+' '+ty+' H'+dx+' L'+x+' '+y;
    g.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
    g.querySelector('.ring').setAttribute('r',closeup>=0?Math.max(17,h*.074):small?9.5:12);
    g.querySelector('.dot').style.display=closeup>=0?'none':'';
    g.querySelectorAll('circle').forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',y)});
 });
}
function stop(){
 cancelAnimationFrame(anim);anim=0;goal=null;
 cancelAnimationFrame(cameraFrame);cameraFrame=0;
}
function wipe(){
 strokes=[];marking=false;drag=null;redraw();viewControls();
}
function redact(){if(strokes.length||marking)wipe()}
function resetInteraction(){
 stop();redact();peek(false);held=false;natural=false;
 if(closeup>=0)initialPose();
}
function move(to,colour=false,from=value,release=false){
 resetInteraction();natural=colour;
 const diff=to-from,ms=release?365:Math.min(1050,230+10*Math.abs(diff));
 function set(t){value=clamp(t,0,100);sync();schedule()}
 if((!diff&&!release)||prefers.matches||staticView){set(to);return}
 let start;
 goal=stops.includes(to)?to:null;
 sync();schedule();
 function advance(ts){
   start??=ts;const a=clamp((ts-start)/ms,0,1);
   const blend=a*a*(3-2*a);
   if(release)held=1-blend;
   if(a===1)goal=null;
   set(from+diff*blend);
   anim=a<1?requestAnimationFrame(advance):0;
 }
 anim=requestAnimationFrame(advance);
}
function initialPose(){
 pose=defaultPose();pinned=false;closeup=-1;
}
function align(){
 const viewer=ctrl.querySelector('.viewer');
 if(viewer.getBoundingClientRect().top<-6)viewer.scrollIntoView({block:'start',behavior:'instant'});
}
function stage(level){
 q=-1;
 if(gap&&natural&&level<100&&!staticView){initialPose();solo=!activePlans().includes(4);if(!solo)pose.yaw=Math.PI-.19}
 if(closeup>=0||(!detail&&!solo&&(pose.zoom>1.1||pose.pitch>1.19||pose.pitch<.48)))initialPose();
 viewControls();move(level);
}
function choose(n){
 const first=!id,priorStep=goal??stops[category()];
 const target=q===0||first?31:detail?priorStep:priorStep||31;
 const shade=natural&&target===100;
 resetInteraction();id=n;pair=false;
 if(first)returnTo=null;
 if(first||(!detail&&(pose.zoom>1.1||(!solo&&(pose.pitch>1.18||pose.pitch<.51))))){initialPose();solo=false}
 if(gap&&!pinned){solo=n!==4&&!staticView&&!shade;pose.yaw=n===4?Math.PI-.19:startViews.gap.yaw}
 if(!first)value=target;
 updateUi();move(target,shade);align();
}
// When a demonstration is interrupted, keep the requested stop. Free
// slider positions have no goal and must remain exactly where they were.
function finishStage(){
 if(goal!==null){value=goal;held=false;schedule()}
 stop();
}
function settle(){
 finishStage();
 const shade=natural;
 resetInteraction();natural=shade;
}
function changePair(side,num){
 settle();
 if(ids[1-side]===num)ids[1-side]=ids[side];
 ids[side]=num;
 if(gap&&!pinned)pose.yaw=ids.includes(4)?Math.PI-.19:startViews.gap.yaw;
 updateUi();
}
function togglePair(){
 if(pair){openOne(ids[0]);return}
 const prepFocus=q===0||current()&&category()===1;
 const showCusp=!id&&closeup===1;
 settle();q=-1;
 if(detail){
   if(id)ids=[id,ids.find(i=>i!==id)||1];
   value=id?value:63;
 }else{
   if(showCusp)ids=[1,3];
   else if(id)ids=[id,ids.includes(id)?ids.find(x=>x!==id):[0,2,3,4,3][id]];
   value=prepFocus?31:100;natural=false;
 }
 pair=true;initialPose();solo=gap&&!staticView&&!natural;
 if(gap&&ids.includes(4))pose.yaw=Math.PI-.19;
 updateUi();align();
}
function openOne(n){
 settle();q=-1;id=n;triple=false;pair=false;ids=[n,ids.find(i=>i!==n)||1];
 if(gap&&!pinned){pose.yaw=n===4?Math.PI-.19:startViews.gap.yaw;solo=n!==4&&!staticView&&!natural}
 updateUi();align();
}
function showThree(){
 settle();q=-1;
 if(!pair&&!id){initialPose();value=63;solo=!staticView}
 if(!triple&&(pair?ids.includes(4):id===4)){initialPose();solo=!staticView&&!natural}
 triple=!triple;pair=true;ids=triple?[1,2,3]:[1,2];
 updateUi();align();
}
$('triple').onclick=$('quickThree').onclick=showThree;
$('openPartial').onclick=()=>openOne(3);
for(const [i,side] of ['left','right'].entries()){
 const btn=document.createElement('button');btn.id=side+'Single';btn.hidden=true;
 text(btn,choices[i+1].name);btn.onclick=()=>openOne(i+1);
 $(side).closest('label').before(btn);
}
function ask(index){
 if(index===q)return;
 if(index===0&&chosen()&&!returnTo)returnTo={to:goal??value,colour:natural,pose:{...pose},solo,pinned};
 q=index;
 if(index<0&&returnTo){
   const target=returnTo;returnTo=null;
   pose=target.pose;solo=target.solo;pinned=target.pinned;
   move(target.to,target.colour);
 }else if(index>=0){
   if(closeup>=0)initialPose();
   if(chosen()&&index===0){initialPose();solo=gap&&!staticView;
     if(gap&&activePlans().includes(4))pose.yaw=Math.PI-.19;
     move(31)}
 }
 viewControls();sync();schedule();align();
}
function reset(){
 resetInteraction();wipe();id=0;q=-1;value=0;pair=false;triple=false;ids=defaultIds();solo=false;initialPose();updateUi();

 window.scrollTo({top:0,behavior:'instant'});
}
$('reset').onclick=reset;
$('pair').onclick=togglePair;
$('left').onchange=e=>changePair(0,+e.target.value);
$('right').onchange=e=>changePair(1,+e.target.value);
$('bothNext').onclick=()=>{stage(category()===1?100:31);align()};
$('return').onclick=()=>{if(closeup>=0)home();else ask(-1)};
$('prev').onclick=()=>{
 if(q>=0||closeup>=0)$('return').click();
 else if(id){const s=goal===null?category():stops.indexOf(goal);stage(stops[Math.max(0,s-1)]);align()}
};
$('next').onclick=()=>{
 const s=goal===null?category():stops.indexOf(goal);
 if(q>=0)ask(-1);
 else if(!id&&detail){if(gap)showThree();else togglePair()}
 else if(!id&&closeup!==1)focusPoint(1);
 else if(!id||s===3)togglePair();
 else stage(stops[s+1]);
 align();
};
$('colour').onclick=()=>{
 q=-1;
 if(gap&&!staticView){
   solo=natural&&!activePlans().includes(4);
   initialPose();if(solo===false&&natural)pose.yaw=Math.PI-.19;
 }else if(detail&&solo){solo=false;initialPose()}
 move(100,!natural);viewControls()
};
$('level').onpointerdown=()=>{stop();redact();held=false};
$('level').oninput=e=>{
 resetInteraction();q=-1;value=+e.target.value;viewControls();sync();schedule()
};
$('level').onchange=()=>{if(staticView)move(stops[category()])};
$('level').onpointerup=$('level').onpointercancel=schedule;
function peek(yes){
 if(peeking===yes)return;
 if(yes){
   if(!chosen()||(goal??value)<1||marking||drag)return;
   finishStage();
 }
 peeking=yes;
 ctrl.classList.toggle('peek',yes);$('notice').hidden=!yes;pressed($('before'),yes);
 name('before',yes?'松开返回':beforeText);
 sync();schedule();
}
const holdButton=$('before');
holdButton.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 e.preventDefault();holdButton.setPointerCapture(e.pointerId);peek(true)
};
holdButton.onpointerup=holdButton.onpointercancel=holdButton.onlostpointercapture=()=>peek(false);
holdButton.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();peek(true)}};
holdButton.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();peek(false)}};
holdButton.onblur=window.onblur=()=>peek(false);
holdButton.oncontextmenu=e=>e.preventDefault();
function adjust(changes){
 if(staticView)return;
 cancelAnimationFrame(cameraFrame);cameraFrame=0;redact();pinned=true;closeup=-1;
 Object.assign(pose,changes);
 pose.zoom=clamp(pose.zoom,.8,1.73);
 pose.pitch=clamp(pose.pitch,front?-1.5:detail?.04:.16,1.5);
 pose.yaw=solo||detail?pose.yaw:clamp(pose.yaw,-.93,.93);
 viewControls();sync();schedule()
}
function focusPoint(n){
 if(detail&&category()!==0){
   if(category()>1&&n===0){stage(value>=94?63:100);return}
   if(category()===1){ask(0);return}
   if(gap&&id===4)adjust({yaw:Math.PI-.16,zoom:1.15});
   else if(gap&&id===1&&!solo)$('one').click();
   else ask(3);
   return;
 }
 if(staticView||category()!==0){
   if(!category()){closeup=n;q=-1;sync();schedule()}
   else if(!staticView){
      // A separate view of the material lets the clinician lift and seat it.
      if(n===0&&category()>1&&id!==1)stage(value>=94?63:100);
      else if(n===1&&id===4&&category()===2)$('one').click();
      else if(n===1&&id===4){q=-1;closeup=2;pinned=true;viewControls();sync();schedule()}
      else adjust({zoom:1.19,pitch:category()===2?.86:1.02,yaw:n?.32:-.26});
   }
   return;
 }
 stop();redact();value=0;q=-1;closeup=n;pinned=true;solo=false;
 const start={...pose},target=detail?{...defaultPose(),zoom:n?1.17:1.31,yaw:n?.24:-.18}:n?{yaw:.25,pitch:1.14,zoom:1.31}:{yaw:-.05,pitch:1.39,zoom:1.36};
 let t0;
 function advance(now){
   t0??=now;const step=prefers.matches?1:clamp((now-t0)/460,0,1);
   for(const k in target)pose[k]=start[k]+(target[k]-start[k])*step*step*(3-2*step);
   viewControls();sync();schedule();
   cameraFrame=step<1?requestAnimationFrame(advance):0;
 }
 advance(performance.now());align();
}
pins.forEach((p,i)=>p.onclick=()=>focusPoint(i));
function home(){
 cancelAnimationFrame(cameraFrame);cameraFrame=0;redact();initialPose();solo=false;
 viewControls();sync();schedule()
}
$('overview').onclick=$('home').onclick=home;
$('up').onclick=()=>adjust({zoom:pose.zoom+.19});
$('less').onclick=()=>adjust({zoom:pose.zoom-.19});
$('top').onclick=()=>{closeup=-1;adjust({yaw:0,pitch:front?(pose.pitch<-1.2?.06:-1.397):pose.pitch>1.2?.414:1.404,zoom:1})};
$('one').onclick=()=>{
 closeup=-1;
 if(gap&&!activePlans().includes(1)){
   solo=false;adjust({...defaultPose(),yaw:Math.cos(pose.yaw)<0?startViews.gap.yaw:Math.PI-.16});
   return;
 }
 solo=!solo;
 if(detail){
   const view=defaultPose();
   if(front&&solo)view.yaw=Math.PI-.16;
   if(gap&&activePlans().includes(4)&&!solo)view.yaw=Math.PI-.16;
   if(family==='arch'&&solo)view.pitch=.26;
   adjust(view);
 }else adjust({yaw:.09,pitch:solo?.42:.855,zoom:1})
};
const full=$('fullscreen');
if(document.fullscreenEnabled||document.webkitFullscreenEnabled){
 full.hidden=false;
 const active=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const screenChanged=()=>{
   const label=active()?'退出全屏':'全屏演示';full.title=label;full.setAttribute('aria-label',label);
   full.querySelector('i').innerHTML=svg(active()?'collapse':'expand');schedule();
 };
 for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,screenChanged);
 full.onclick=async()=>{
   const root=document.documentElement;
   try{
     if(active())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
     else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
   }catch{full.hidden=true}
 };
}
function notes(){
 const c=choices[current()],dialog=$('notes');
 const set=(a,b)=>{resetInteraction();solo=false;initialPose();pair=true;ids=[a,b];value=100;q=-1;updateUi();align()};
 let lines=[
  ['先指缺口','您看这里，牙齿缺了一块。您现在最不舒服的是咬东西，还是碰到冷热？',()=>{reset();focusPoint(0)}],
  ['再指牙尖','这边凸起的地方叫牙尖。要是它已经很薄，只把中间填上，咬东西时它还可能裂。',()=>{reset();focusPoint(1)}],
  ['对照两种做法','咱们把同一颗牙放在两边看。一边只填缺口，另一边还把牙尖盖住。您看出多盖了哪里吗？',()=>set(1,3)]
 ];
 let repeat='我想确认自己有没有讲清楚。您能指给我看，哪一块是缺口，哪一块是我们担心会裂的地方吗？';
 if(chosen()&&!detail){
   const pairLabel=pair?ids.map(i=>choices[i].name).join('和'):c.name;
   const diff=pair?compareData[[...ids].sort().join('')]:null;
   lines=[
    ['先看原来的牙','您先看缺口旁边的牙尖。'+(pair?'两边是同一颗示例牙，咱们先看哪些地方需要保护。':c.question),()=>stage(0)],
    ['对照修整范围',pair?diff[0]:c.answers[0],()=>stage(31)],
    ['看补上的部分',pair?diff[1]:c.guide,()=>stage(pair||current()===1?100:63)],
    ['一起确认外形','把蓝绿色换成牙色，再看一次。外形看起来可能很像，底下保留的牙和修补的范围可以不同。',()=>{q=-1;move(100,true)}]
   ];
   repeat='想确认我有没有讲清楚。您能在图上指一下，'+(pair?pairLabel+'主要差在哪儿？':pairLabel+'补了哪儿，哪里还是自己的牙？')+'还有哪一点想再看一遍？';
 }
 if(detail){
   const diff=pair?summaries():null;
   const chooseExample=()=>{reset();if(gap)showThree();else togglePair()};
   const sceneAction=(level,natural=false)=>{
     q=-1;initialPose();solo=gap&&!staticView&&!natural;
     if(gap&&activePlans().includes(4)&&!natural)pose.yaw=Math.PI-.19;
     move(level,natural);viewControls();
   };
   lines=chosen()?[
    [keys[0],pair?detail.base[1]:c.steps[0][1],()=>sceneAction(0)],
    [keys[1],pair?diff[0]:c.steps[1][1],()=>sceneAction(31)],
    [keys[2],pair?diff[1]:c.steps[2][1],()=>sceneAction(63)],
    [keys[3],pair?diff[2]:c.steps[3][1],()=>sceneAction(100)],
    ['换成牙色','咱们再看一眼外形。看起来可能差不多，您希望再对照哪一个地方？',()=>sceneAction(100,true)]
   ]:[
    ['先看'+detail.firstPins[0],detail.opening[0][1],()=>{reset();focusPoint(0)}],
    ['再看'+detail.firstPins[1],detail.opening[1][1],()=>{reset();focusPoint(1)}],
    [detail.cta,detail.comparisons[gap?'123':'12'][0],chooseExample]
   ];
   repeat='我想确认一下自己有没有讲清楚。'+(pair||!id?detail.recap:'您能指一指'+c.name+'补了哪里、回去以后怎么清洁吗？');
 }
 text($('notes-context'),(pair?ids.map(i=>choices[i].name).join('、'):id?c.name:'初诊')+' · 点击一段，演示对应画面');
 text($('repeat'),repeat);$('prompts').replaceChildren();
 lines.forEach(([title,line,run],i)=>{
   const b=document.createElement('button');
   b.innerHTML='<span class="number">'+(i+1)+'</span><span><b>'+title+'</b>'+line+'</span><i>'+svg('arrow')+'</i>';
   b.onclick=()=>{dialog.close();run();align()};
   $('prompts').append(b);
 });
 dialog.showModal();
}
$('guide').onclick=notes;
$('refs').onclick=()=>$('help').showModal();
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)d.close();
 });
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
$('pen').onclick=()=>{finishStage();drag=null;marking=!marking;viewControls();sync();placePin()};
$('undo').onclick=()=>{strokes.pop();redraw();viewControls();sync()};
$('clean').onclick=()=>{strokes=[];redraw();viewControls();sync()};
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
     else if(!staticView)focusPoint(0)
   }else if(e.key==='+'||e.key==='-')adjust({zoom:pose.zoom+(e.key==='+'?.16:-.16)});
   else adjust({yaw:pose.yaw+(e.key==='ArrowLeft'?-.17:e.key==='ArrowRight'?.17:0),pitch:pose.pitch+(e.key==='ArrowUp'?.142:e.key==='ArrowDown'?-.142:0)})
 });
 el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||drag||peeking||(staticView&&!marking))return;
   if(!marking&&strokes.length)wipe();
   finishStage();sync();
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
     const resin=isResin(drag.option);
     held=drag.level<87&&!resin;
     natural=false;q=-1;
     value=clamp(drag.level+dy*(front&&drag.option===3?-134:resin?145:134),resin?35:60,100);
     sync();schedule()
   }else adjust({yaw:drag.pose.yaw+dx*2.73,pitch:drag.pose.pitch+dy*1.55})
 };
 function finish(e,cancel){
   if(!drag||drag.ptr!==e.pointerId)return;
   const last=drag;drag=null;
   if(last.kind==='ink')return;
   if(last.moved)schedule();
   const release=held;
   if(held){held=false;schedule()}
   if(cancel)return;
   if(last.kind==='piece'){
     if(last.moved)move(value>81?100:63,false,value,release);
     else move(value>94?63:100)
   }else if(!last.moved&&last.kind==='spot'){
     if(pose.zoom>1.2)home();else if(!pair)focusPoint(0);else adjust({zoom:1.26,pitch:1.23})
   }
 }
 el.onpointerup=e=>finish(e,false);
 el.onpointercancel=el.onlostpointercapture=e=>finish(e,true)
});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
   if(marking||strokes.length){wipe();sync();placePin()}
   else if(q>=0)ask(-1);else if(closeup>=0)home();else if(pair)togglePair()
 }
});
initialPose();
window.addEventListener('dental-context-lost',useFallback);
try{model=detail?restorationModel(THREE,family):consultationModel(THREE)}catch(e){console.warn('载入备用视图',e);useFallback()}
if('ResizeObserver' in window){
 const observer=new ResizeObserver(()=>{sync();schedule()});
 views.forEach(v=>observer.observe(v.parentElement));
}else window.addEventListener('resize',()=>{sync();schedule()});
const index=key=>choices.findIndex(c=>c.key===key&&key);
const preset=index(path[0]);
if(preset>0){id=preset;value=63}
if(path[0]==='compare'){pair=true;value=100}
if(gap&&path[1]==='all'){pair=triple=true;ids=[1,2,3];value=63}
else if(path.length===3){
 const [a,b]=path.slice(1).map(index);
 if(a>0&&b>0&&a!==b){ids=[a,b];pair=true;value=detail?63:100}
}
if(gap&&chosen()){
 solo=!staticView&&(pair||id!==4);
 if(activePlans().includes(4))pose.yaw=Math.PI-.19;
}
updateUi();
})();
