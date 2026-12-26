'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const main = $('#main'), library = $('#library'), modal = $('#modal');
const publicURL = 'https://1748982597ylx-beep.github.io/dental-guide/';
const topicIds = Object.keys(topics);
const panels = {steps: ['Route','治疗流程'], fit:['UsersRound','适用情况'], risk:['ShieldCheck','风险与注意'], care:['HeartPulse','日常护理']};
const routes = {guide:['BookOpen','修复讲解'],compare:['ArrowLeftRight','方案对比'],faq:['MessageCircleQuestionMark','常见问题']};
const has = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
let page, id, tab, topic, group, slide, expanded, searchTerm = '', drawing = null;
const icon = (key, cls='') => '<svg class="icon '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
const image = (key,alt='',className='') => '<img class="'+className+'" src="assets/'+key+'.webp" alt="'+alt+'" draggable="false">';
const btn = (act,title,symbol,cls='',extra='') => '<button type="button" class="square '+cls+'" data-act="'+act+'" aria-label="'+title+'" title="'+title+'" '+extra+'>'+icon(symbol)+'</button>';
const closeBtn=()=>btn('close','关闭','X','close-btn');
const number = n => String(n).padStart(2,'0');
const pathFor = (view, key, section) => '#'+view+'/'+key+(section&&section!=='steps'?'/'+section:'');
const urlFor = () => publicURL + pathFor(page,id, page==='guide'?tab:null);
const questionRows = (items, open=false) => items.map(([q,a],i)=>`
  <details ${open&&i===0?'open':''}>
    <summary><span>${q}</span>${icon('Plus','open-icon')}${icon('Minus','close-icon')}</summary>
    <p>${a}</p>
  </details>`).join('');
const topicIcon = k => image(topics[k].icon||k);
function renderNav(){
  $('#nav').innerHTML=Object.entries(routes).map(([key,[symbol,name]])=>`
    <a href="${pathFor(key,id)}" ${key===page?'aria-current="page"':''}>${icon(symbol)}${name}</a>`).join('');
  let lastCat='';
  library.innerHTML='<h2>'+icon('LayoutGrid')+'修复项目</h2><div class="topic-items">'+topicIds.map(k=>{
    const t=topics[k], newGroup=lastCat!==t.category;
    lastCat=t.category;
    return (newGroup?'<h3>'+lastCat+'</h3>':'')+`
      <a class="topic-link ${k}" href="${pathFor(page,k)}" ${k===id?'aria-current="true"':''}>
        <span class="thumb">${topicIcon(k)}</span><span>${t.name}</span>${icon('ChevronRight')}
      </a>`;
  }).join('')+'</div>';
  const current=$('.topic-link[aria-current]',library);
  if(current && matchMedia('(max-width: 960px)').matches){
    const track=$('.topic-items',library);
    track.scrollLeft=current.offsetLeft-track.offsetLeft-(track.clientWidth-current.clientWidth)/2;
  }
}

// Keep annotation endpoints on the same pixels at any zoom level or aspect ratio.
function diagram(active=-1,canvas=false) {
  const [width,height]=topic.size, left=(560-width)/2, top=(380-height)/2;
  const lines=[], labels=[];
  topic.labels.forEach(([title,px,py,x,y],i)=>{
    const ax=left+width*px/100, ay=top+height*py/100;
    const dir=x<ax?-1:1, bend=ax+dir*Math.min(Math.abs(ay-y)+15, Math.abs(x-ax)*0.46);
    lines.push(`<g class="pointer ${i===active?'on':''}" data-pointer="${i}">
      <path d="M${ax} ${ay} L${bend} ${y} H${x}"/>
      <circle cx="${ax}" cy="${ay}" r="6.5"/><circle cx="${ax}" cy="${ay}" r="3.5"/></g>`);
    labels.push(`<button type="button" class="pin" data-act="part" data-index="${i}" aria-label="了解${title}" aria-pressed="${active===i}" style="left:${x/5.6}%;top:${y/3.8}%">${title}</button>`);
  });
  return `<div class="diagram">
    <div class="model" style="width:${width/5.6}%;height:${height/3.8}%">
      ${canvas?image(id,topic.alt):`<button data-act="zoom" aria-label="放大${topic.name}结构图">${image(id,topic.alt)}</button>`}
    </div>
    <div class="annotations">
      <svg class="leaders" viewBox="0 0 560 380" aria-hidden="true">${lines.join('')}</svg>${labels.join('')}
    </div>
    ${canvas?'<canvas width="1680" height="1140" aria-label="临时圈画区"></canvas>':''}
  </div>`;
}

function tabBody(){
  if(tab==='steps'){
    return `<ol class="stages">${topic.steps.map(([img,title,desc],i)=>`
      <li><button data-act="step" data-index="${i}" aria-label="第${i+1}步，${title}，查看讲解">
        <span class="stage-art">${image(img)}</span>
        <span class="stage-heading"><b>${number(i+1)}</b>${title}</span>
        <span class="stage-desc">${desc}</span>
      </button>${i<3?`<span class="connector" aria-hidden="true">${icon('ChevronRight')}</span>`:''}</li>
    `).join('')}</ol>`;
  }
  return `<div class="points ${tab}">${topic[tab].map(([title,body],i)=>`
    <section><h3>${icon(tab==='risk'?'Info':'CircleCheck')}${title}</h3><p>${body}</p></section>
  `).join('')}</div>`;
}

function renderGuide(){
  main.innerHTML=`
    <article class="hero" aria-label="${topic.name}图解">
      <div class="hero-copy">
        <span class="eyebrow"><i></i>${topic.category}</span>
        <h1>${topic.name}</h1>
        <p>${topic.intro}</p>
        <div class="hero-cta">
          <button class="btn primary" data-act="step" data-index="0">${icon('Play','play')}分步讲解</button>
          <a class="btn translucent" href="${pathFor('compare',id)}">${icon('ArrowLeftRight')}对比方案</a>
        </div>
      </div>
      <div class="art">
        <div class="orbit"></div>${diagram()}
      </div>
      <div class="model-tools">
        ${btn('labels','隐藏标注','Eye','glass','aria-pressed="true"')}
        ${btn('zoom','放大并圈画','Maximize2','glass')}
      </div>
    </article>
    <section class="surface treatment" aria-label="治疗说明">
      <nav class="subnav" aria-label="讲解内容">${Object.entries(panels).map(([key,[sym,name]])=>`
        <a href="${pathFor('guide',id,key)}" ${key===tab?'aria-current="true"':''}>${icon(sym)}${name}</a>
      `).join('')}</nav>
      <div class="tab-body">${tabBody()}</div>
    </section>
    <section class="surface quick-faq">
      <div class="section-line"><h2>${icon('MessagesSquare')}常见问题</h2>
      <a href="${pathFor('faq',id)}">查看全部${icon('ChevronRight')}</a></div>
      ${questionRows(topic.faq.slice(0,3))}
    </section>`;
}

function compareTable(){
  const data=comparisons[group];
  return `<div class="compare-scroll" tabindex="0" role="region" aria-label="方案对照表">
    <table><thead><tr><th scope="col">对比项目</th>
      ${data.options.map(([k,title],i)=>`<th scope="col">${k?`<a href="#guide/${k}"><span class="table-art">${topicIcon(k)}</span>${title}${icon('ChevronRight')}</a>`:`<span class="table-art symbol">${icon(['ClipboardCheck','Layers3','Smile'][i])}</span>${title}`}</th>`).join('')}
    </tr></thead><tbody>${data.rows.map((r,i)=>`
      <tr><th scope="row">${r}</th>${data.options.map(opt=>`<td data-plan="${opt[1]}">${opt[i+2]}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </div>`;
}

function renderCompare(){
  const data=comparisons[group];
  main.innerHTML=`<section class="surface dedicated">
    <div class="section-line"><h1>方案对比</h1><a href="#guide/${id}">返回${topic.name}图解${icon('ChevronRight')}</a></div>
    <div class="filters">${Object.entries(comparisons).map(([k,v])=>`<a href="#compare/${k===group?id:v.options.find(o=>o[0])[0]}" ${k===group?'aria-current="true"':''}>${v.name}</a>`).join('')}</div>
    <div class="compare-intro"><h2>${data.title}</h2><p>${data.intro}</p></div>
    <div class="swipe-tip">${icon('ArrowLeftRight')}左右滑动查看所有方案</div>
    ${compareTable()}
    <div class="callout">${icon('Lightbulb')}<span>${data.note}</span></div>
  </section>`;
}

function findQuestions(query){
  const words=query.toLowerCase().trim().split(/\s+/);
  return [id,...topicIds.filter(k=>k!==id)].map(k=>{
    const t=topics[k];
    const found=t.faq.filter(pair=>words.every(w=>(t.name+pair.join('')).toLowerCase().includes(w)));
    return found.length?`<div class="matches"><a href="#guide/${k}">${t.name}${icon('ChevronRight')}</a>${questionRows(found)}</div>`:'';
  }).join('')||'<p class="empty">没有找到相关问题。可以试试“磨牙”“清洁”或“松动”。</p>';
}

function renderFAQ(){
  searchTerm='';
  main.innerHTML=`<section class="surface dedicated">
    <div class="section-line"><h1>常见问题</h1><a href="#guide/${id}">返回${topic.name}图解${icon('ChevronRight')}</a></div>
    <label class="search-box">${icon('Search')}<input id="search" type="search" placeholder="搜索全部项目，例如「磨牙」「清洁」" aria-label="搜索所有常见问题" maxlength="50" autocomplete="off"></label>
    <div class="results"></div>
  </section>`;
  const out=$('.results');
  const update=()=>{
    out.innerHTML=searchTerm?findQuestions(searchTerm):`
      <h2 class="topic-heading">${topicIcon(id)}${topic.name}</h2>${questionRows(topic.faq,true)}
      <div class="callout">${icon('MessageCircleMore')}<span>还可以问医生，结合我现在的检查结果，有哪些选择？如果先观察，需要留意什么变化？</span></div>`;
  };
  update();
  $('#search').addEventListener('input',e=>{ searchTerm=e.target.value.trim(); update(); });
}

function render(){
  if(location.hash==='#main'&&page)return;
  if(modal.open) hideModal();
  const parts=location.hash.slice(1).split('/');
  const old=page, oldId=id, wasTab=!!$('.subnav a:focus');
  page=has(routes,parts[0])?parts[0]:'guide';
  id=has(topics,parts[1])?parts[1]:'implant';
  tab=has(panels,parts[2])?parts[2]:'steps';
  topic=topics[id]; group=topic.group;
  document.title=(page==='compare'?comparisons[group].name:topic.name)+' · '+routes[page][1]+' | 齿说';
  const onlyTab=old==='guide'&&page===old&&id===oldId;
  if(onlyTab){
    $$('.subnav a').forEach(a=>a.hash===pathFor('guide',id,tab)?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    $('.tab-body').innerHTML=tabBody();
    if(wasTab) $('.subnav a[aria-current]').focus({preventScroll:true});
  }else{
    renderNav();
    if(page==='guide')renderGuide();
    if(page==='compare')renderCompare();
    if(page==='faq')renderFAQ();
    window.scrollTo(0,0);
  }
  if(!old&&page==='guide'&&tab!=='steps')requestAnimationFrame(()=>$('.treatment')?.scrollIntoView({block:'nearest'}));
  $('#live').textContent=(page==='guide'?topic.name+panels[tab][1]:document.title);
}

function showModal(kind,body){
  modal.className=kind;
  modal.innerHTML=body;
  if(!modal.open){
    modal.showModal();
    document.body.classList.add('has-dialog');
  }
  modal.scrollTop=0;
}
function hideModal(){
  modal.close();
  modal.innerHTML='';
  drawing=null;
  document.body.classList.remove('has-dialog');
}
function toggledLabels(button){
  const scope=button.closest('.hero,dialog');
  const hidden=$('.annotations',scope).toggleAttribute('hidden');
  button.innerHTML=icon(hidden?'EyeOff':'Eye');
  button.setAttribute('aria-pressed',String(!hidden));
  button.title=hidden?'显示标注':'隐藏标注';
  button.setAttribute('aria-label',button.title);
}
function selectPart(i){
  const [name,,,,,desc]=topic.labels[i];
  $$('.pointer',modal).forEach((g,n)=>g.classList.toggle('on',n===i));
  $$('.pin',modal).forEach((p,n)=>p.setAttribute('aria-pressed',n===i));
  $('.part-explainer',modal).innerHTML=`<strong>${name}</strong><span>${desc}</span>`;
}
function zoomView(i){
  const inShow=modal.classList.contains('presenting')&&modal.open;
  showModal('diagram-dialog',`
    <div class="dialog-head">
      <h2 id="modal-title">${topic.name}结构图</h2>
      <div class="tools">
        ${btn('labels','隐藏标注','Eye','','aria-pressed="true"')}
        <button class="btn secondary compact" data-act="pen" aria-pressed="false">${icon('Pencil')}圈画</button>
        ${btn('undo','撤销上一次圈画','Undo2','','disabled')}
        ${btn('clear','清除所有圈画','Trash2','','disabled')}
        ${inShow?btn('back-to-show','返回演示','MoveLeft'):closeBtn()}
      </div>
    </div>
    <div class="zoom-area">${diagram(i,true)}</div>
    <div class="part-explainer" aria-live="polite">${icon('MousePointerClick')}<span>点选图中标注查看说明，打开「圈画」可在图上做临时标记。</span></div>`);
  if(i>=0) selectPart(i);
  const canvas=$('canvas',modal), ctx=canvas.getContext('2d');
  const strokes=[];
  let stroke=null, pointer=null;
  function point(e){
    const box=canvas.getBoundingClientRect();
    return [(e.clientX-box.left)*canvas.width/box.width,(e.clientY-box.top)*canvas.height/box.height];
  }
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.lineJoin=ctx.lineCap='round';
    ctx.strokeStyle='#e84036'; ctx.lineWidth=7;
    for(const line of strokes){
      ctx.beginPath();ctx.moveTo(...line[0]);
      for(const p of line)ctx.lineTo(...p);
      ctx.stroke();
    }
    $$('[data-act="undo"],[data-act="clear"]',modal).forEach(b=>b.disabled=!strokes.length);
  }
  canvas.onpointerdown=e=>{
    if(pointer!==null||e.button!==0)return;
    e.preventDefault();
    pointer=e.pointerId;canvas.setPointerCapture(pointer);
    stroke=[point(e)];strokes.push(stroke);draw();
  };
  canvas.onpointermove=e=>{if(stroke&&e.pointerId===pointer){stroke.push(point(e));draw()}};
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
    if(e.pointerId===pointer){stroke=null;pointer=null}
  };
  drawing={
    toggle(button){
      const on=canvas.classList.toggle('ink');
      button.setAttribute('aria-pressed',on);
      button.innerHTML=icon(on?'Check':'Pencil')+(on?'完成':'圈画');
      $('.annotations',modal).inert=on;
      if(on) $('.part-explainer',modal).innerHTML=icon('Pencil')+'<span>在图上拖动即可圈画。点「完成」可继续查看标注，关闭本窗口将清除所有笔迹。</span>';
      else {
        const selected=$('.pin[aria-pressed="true"]',modal);
        if(selected) selectPart(+selected.dataset.index);
        else $('.part-explainer',modal).innerHTML=icon('MousePointerClick')+'<span>点选标注查看说明。关闭窗口会清除圈画。</span>';
      }
    },
    undo(){strokes.pop();draw()},
    clear(){strokes.length=0;draw()}
  };
}

function showSlide(n, large=expanded){
  expanded=large;
  const overview=large&&page!=='guide';
  const start=large?0:1, end=overview?0:large?7:4;
  slide=Math.min(Math.max(n,start),end);
  const heading=overview?routes[page][1]:topic.name+(large?' · 演示模式':' · 治疗流程');
  let content;
  if(overview){
    content=page==='compare'?`<div class="presentation-overview"><h3>${comparisons[group].title}</h3>${compareTable()}<p>${comparisons[group].note}</p></div>`
      :`<div class="presentation-overview"><h3>${searchTerm?'搜索结果':topic.name}</h3>${searchTerm?findQuestions(searchTerm):questionRows(topic.faq,true)}</div>`;
  }else if(!slide){
    content=`<div class="slide overview">
      <div class="slide-art">${diagram()}</div>
      <section><span class="eyebrow"><i></i>${topic.category}</span><h3>${topic.name}</h3>
        <p>${topic.intro}</p><div class="part-explainer" aria-live="polite">${icon('MousePointerClick')}<span>点选图上的标注，一起了解每个部分。</span></div>
      </section></div>`;
  }else if(slide<=4){
    const [img,title,,detail,question]=topic.steps[slide-1];
    content=`<div class="slide">
      <div class="slide-art">${image(img,title+'示意','slide-image')}</div>
      <section><span class="eyebrow">第 ${number(slide)} 步</span><h3>${title}</h3>
        <p>${detail}</p><div class="ask">${icon('MessageCircleMore')}<div><strong>可以问医生</strong>${question}</div></div>
      </section></div>`;
  }else{
    const key=['fit','risk','care'][slide-5];
    content=`<div class="slide guidance"><div class="slide-art">${image(id,topic.alt,'slide-image')}</div><section>
      <h3>${panels[key][1]}</h3>${topic[key].map(([title,text])=>`<div class="advice"><h4>${icon('CircleCheck')}${title}</h4><p>${text}</p></div>`).join('')}
    </section></div>`;
  }
  const savedFocus=modal.open&&document.activeElement?.dataset.act;
  showModal('slides'+(large?' presenting':''),`
    <div class="dialog-head">
      <h2 id="modal-title">${heading}</h2>
      <div class="tools">${large?'<button data-act="close" class="btn secondary compact">'+icon('Minimize')+'退出演示</button>':btn('expand','进入演示模式','Maximize')+closeBtn()}</div>
    </div>
    <div class="slide-main" aria-live="polite">${content}</div>
    ${!overview?`<div class="slide-footer">
      <button class="btn secondary compact" data-act="prev" ${slide===start?'disabled':''}>${icon('ChevronLeft')}上一步</button>
      <div class="dots">${Array.from({length:end-start+1},(_,i)=>`<button data-act="goto" data-index="${i+start}" aria-label="第 ${i+1} 页" ${i+start===slide?'aria-current="step"':''}></button>`).join('')}<span>${slide-start+1} / ${end-start+1}</span></div>
      <button class="btn primary compact" data-act="next">${slide===end?'完成':'下一步'}${icon(slide===end?'Check':'ChevronRight')}</button>
    </div>`:''}`);
  if(savedFocus){
    const focusTarget=$('[data-act="'+savedFocus+'"]:not(:disabled)[aria-current]',modal)||$('[data-act="'+savedFocus+'"]:not(:disabled)',modal)||$('[data-act="next"]',modal);
    focusTarget?.focus({preventScroll:true});
  }
}
function present(n=0){
  showSlide(n,true);
  // Browsers that cannot fullscreen a dialog still get the full-viewport layout.
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen){
    document.documentElement.requestFullscreen().then(()=>{if(modal.open&&modal.classList.contains('presenting'))modal.dataset.fullscreen='yes';else document.exitFullscreen()}).catch(()=>{});
  }
}
function drawQR(canvas,url,unit=7){
  const q=qrcode(0,'M');q.addData(url);q.make();
  const count=q.getModuleCount();
  canvas.width=canvas.height=(count+8)*unit;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#122e3c';
  for(let y=0;y<count;y++)for(let x=0;x<count;x++)if(q.isDark(y,x))ctx.fillRect((x+4)*unit,(y+4)*unit,unit,unit);
}
function shareTitle(){
  if(page==='compare')return comparisons[group].name+' · 方案对比';
  return topic.name+' · '+(page==='faq'?'常见问题':tab==='steps'?'修复讲解':panels[tab][1]);
}
function share(){
  const link=urlFor();
  showModal('share-dialog',`
    <div class="dialog-head"><h2 id="modal-title">分享给患者</h2>${closeBtn()}</div>
    <section class="share-body">
      <h3>${shareTitle()}</h3><p>用手机扫码，带走这份讲解</p>
      <canvas aria-label="当前主题二维码"></canvas>
      <input readonly value="${link}" aria-label="分享链接">
      <div class="share-buttons">
        <button class="btn secondary" data-act="print">${icon('Printer')}打印讲解单</button>
        <button class="btn primary" data-act="copy">${icon('Link2')}复制链接</button>
      </div>
      <span class="hint" role="status">仅分享公开内容，不含圈画或搜索词</span>
    </section>`);
  drawQR($('canvas',modal),link,9);
}
async function copyURL(b){
  let ok=false;
  try{await navigator.clipboard.writeText(urlFor());ok=true}catch{
    const input=$('input',modal);input?.select();
    try{ok=document.execCommand('copy')}catch{}
  }
  if(!modal.open||!$('.hint',modal))return;
  if(ok){b.innerHTML=icon('Check')+'已复制';$('.hint',modal).textContent='链接已复制，可以粘贴分享。'}
  else $('.hint',modal).textContent='已选中链接，请手动复制。';
}
function printGuide(){
  const part=$('#print');
  const blocks=page==='compare'? `<h2>${comparisons[group].title}</h2>${compareTable()}<p>${comparisons[group].note}</p>`
  :page==='faq'?topic.faq.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')
  :`<div class="paper-topic">${image(id,topic.alt)}<div><p>${topic.intro}</p><h2>治疗流程</h2>${topic.steps.map(([,t,d],i)=>`<p><b>${i+1}. ${t}</b>　${d}</p>`).join('')}</div></div>
   ${['fit','risk','care'].map(key=>`<h2>${panels[key][1]}</h2>${topic[key].map(([t,d])=>`<p><b>${t}</b>　${d}</p>`).join('')}`).join('')}`;
  part.innerHTML=`<header><canvas></canvas>齿说　|　口腔修复科<h1>${shareTitle()}</h1></header>${blocks}
    <p class="notice">扫码查看图解。以上为通用沟通资料，实际治疗和护理安排以医生面诊意见为准。</p>`;
  drawQR($('canvas',part),urlFor());
  Promise.all($$('img',part).map(im=>im.decode().catch(()=>{}))).then(()=>window.print());
}
function references(){
  const keys=page==='compare'?comparisons[group].refs:page==='faq'&&searchTerm?Object.keys(sources):topic.refs;
  showModal('ref-dialog',`
    <div class="dialog-head"><h2 id="modal-title">资料来源</h2>${closeBtn()}</div>
    <section><p>本页根据下列公开患者教育资料整理。图像为人工智能生成的教学示意，省略了部分结构，比例与实际情况可能不同。</p>
    ${keys.map(k=>`<a href="${sources[k][1]}" target="_blank" rel="noopener noreferrer">${sources[k][0]}${icon('ArrowUpRight')}</a>`).join('')}
    <p>本工具不提供个体诊断，不替代面诊、知情同意或医嘱。治疗流程是常见示例，步骤数不代表就诊次数。</p></section>`);
}

document.addEventListener('click', e=>{
  const b=e.target.closest('[data-act]');
  if(!b) return;
  const i=Number(b.dataset.index);
  switch(b.dataset.act){
    case 'back-to-show':drawing=null;showSlide(0,true);break;
    case 'share':share();break;
    case 'copy':copyURL(b);break;
    case 'print':printGuide();break;
    case 'present':present();break;
    case 'expand':present(slide);break;
    case 'step':showSlide(i+1,false);break;
    case 'goto':showSlide(i);break;
    case 'prev':showSlide(slide-1);break;
    case 'next':slide===(expanded?7:4)?hideModal():showSlide(slide+1);break;
    case 'part':modal.open?selectPart(i):zoomView(i);break;
    case 'labels':toggledLabels(b);break;
    case 'zoom':zoomView(-1);break;
    case 'pen':drawing.toggle(b);break;
    case 'undo':drawing.undo();break;
    case 'clear':drawing.clear();break;
    case 'refs':references();break;
    case 'close':hideModal();break;
  }
});
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideModal();
});
modal.addEventListener('cancel',e=>{e.preventDefault();hideModal()});
$('.skip').addEventListener('click',e=>{
  e.preventDefault(); main.focus();
});
modal.addEventListener('close',()=>{
  if(modal.dataset.fullscreen==='yes'){
    delete modal.dataset.fullscreen;
    if(document.fullscreenElement===document.documentElement) document.exitFullscreen().catch(()=>{});
  }
});
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement && modal.open && modal.dataset.fullscreen==='yes')hideModal();
});
document.addEventListener('keydown',e=>{
  if(!modal.open||!modal.classList.contains('slides')||page!=='guide'||e.metaKey||e.altKey||e.ctrlKey)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();showSlide(slide+(e.key==='ArrowRight'?1:-1));
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('afterprint',()=>$('#print').replaceChildren());
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
render();
