'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const main = $('#main'), library = $('#library'), modal = $('#modal');
const publicURL = 'https://1748982597ylx-beep.github.io/dental-guide/';
const topicIds = Object.keys(topics);
const panels = {steps: ['Route','治疗流程'], fit:['UsersRound','适用情况'], risk:['ShieldCheck','风险与注意'], care:['HeartPulse','日常护理']};
const routes = {guide:['BookOpen','修复讲解'],compare:['ArrowLeftRight','方案对比'],faq:['MessageCircleQuestionMark','常见问题']};
const has = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
let page, id, tab, topic, flow, group, slide, expanded, searchTerm = '', drawing = null;
const icon = (key, cls='') => '<svg class="icon '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
const image = (key,alt='',className='') => '<img class="'+className+'" src="assets/'+key+'.webp" alt="'+alt+'" draggable="false">';
const btn = (act,title,symbol,cls='',extra='') => '<button type="button" class="square '+cls+'" data-act="'+act+'" aria-label="'+title+'" title="'+title+'" '+extra+'>'+icon(symbol)+'</button>';
const closeBtn=()=>btn('close','关闭','X','close-btn');
const number = n => String(n).padStart(2,'0');
const pathFor = (view, key, section) => '#'+view+'/'+key+(section&&section!=='steps'?'/'+section:'');
const urlFor = () => publicURL + pathFor(page,page==='guide'?flow.key:id, page==='guide'?tab:null);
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

const stepPath = (key,n) => '#guide/'+key+'/steps'+(n?'/'+n:'');
const range = part => '第 '+number(part.start+1)+' – '+number(part.end)+' 步';
const flowSets = {gap:['implant','bridge','adhesive','partial'],tooth:['filling','inlay','crown'],front:['composite','veneer','crown'],arch:['full','overdenture','archFixed']};
function flowLinks(key){
  return `<div class="flow-links"><strong>查看详细步骤</strong>${flowSets[key].map(k=>`<a href="${stepPath(k)}">${flows[k].name}<small>${flows[k].steps.length} 步</small>${icon('ChevronRight')}</a>`).join('')}</div>`;
}
function catalog(){
  showModal('catalog-dialog',`<div class="dialog-head"><h2 id="modal-title">全部治疗流程</h2>${closeBtn()}</div>
    <section>${Object.keys(flowSets).map(k=>`<h3>${comparisons[k].name}</h3>${flowLinks(k)}`).join('')}</section>`);
}
function stepDetail(step,slideView=false){
  return `<div class="step-detail">
    <p><strong>这一步做什么</strong>${step.action}</p>
    <p><strong>为什么要做</strong>${step.why}</p>
    <p><strong>你需要留意</strong>${step.tip}</p>
    <div class="ask">${icon('MessageCircleMore')}<div><strong>可以问医生</strong>${step.ask}</div></div>
    ${slideView?'':`<div class="citations"><span>本环节参考</span>${step.refs.map(k=>`<a target="_blank" rel="noopener noreferrer" href="${sources[k][1]}" title="${sources[k][0]}" aria-label="${sources[k][0]}">[${flow.refs.indexOf(k)+1}]</a>`).join('')}</div>`}
  </div>`;
}
// Keep each SVG self-contained, including its gradients. A shared clinical
// action can be illustrated with different anatomy in different flows.
const illustrated = new WeakMap();
const vectorURL = svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
function stepArt(step){
  if(!illustrated.has(step)){
    const art=procedureArt(flow.key,step);
    const photo=art.photo && (typeof staticImages==='undefined'?art.photo:staticImages[art.photo]);
    illustrated.set(step,{
      alt:art.alt,caption:art.caption,full:photo||vectorURL(art.svg),
      thumb:photo||vectorURL(art.thumb),portrait:art.portrait
    });
  }
  return illustrated.get(step);
}
function stepFigure(step,i,mode='normal'){
  const art=stepArt(step);
  const img=`<img src="${art.full}" alt="${art.alt}" draggable="false">`;
  const portrait=mode==='zoom'&&art.portrait?`<source media="(max-width:580px) and (orientation:portrait)" srcset="${vectorURL(art.portrait())}">`:'';
  const picture=`<picture>${portrait}${img}</picture>`;
  return `<figure class="procedure-figure">
    ${mode==='normal'?`<button data-act="illustrate" data-index="${i}" aria-label="放大第 ${i+1} 步图解">
      ${picture}<span>${icon('ZoomIn')}放大图解</span>
    </button>`:picture}
    <figcaption>${art.caption}</figcaption>
  </figure>`;
}
function stepRow(step,index){
  return `<details class="step-row" id="step-${index+1}" ${index===0?'open':''}>
    <summary><b>${number(index+1)}</b><img class="step-mini" src="${stepArt(step).thumb}" alt=""><span>${step.title}</span>${step.tag?`<small class="${step.tag==='按需'?'condition':''}">${step.tag}</small>`:''}${icon('Plus','open-icon')}${icon('Minus','close-icon')}</summary>
    <div class="row-body">
      <div class="illustrated-step">${stepFigure(step,index)}${stepDetail(step)}</div>
      <div class="row-actions"><button data-act="step" data-index="${index}">${icon('Play')}从这步讲解</button>
        <button data-act="share-step" data-index="${index}">${icon('QrCode')}分享这一步</button>
      </div>
    </div></details>`;
}
function stepList(){
  return `<div class="step-guide">
    <div class="flow-head"><h2>${flow.name} <span>共 ${flow.steps.length} 步</span></h2>
      <button class="catalog-link" data-act="catalog">${icon('LayoutGrid')}全部流程</button></div>
    <p class="flow-note">${flow.note} <span>多步可在同一次就诊完成，标有「按需」的环节视情况安排。</span></p>
    <ol class="stages ${flow.phases.length===5?'long':''}">${flow.phases.map((p,i)=>`
      <li><button data-act="phase" data-index="${p.start}" aria-label="跳到${p.title}，${range(p)}">
        <span class="stage-art"><img alt="" src="${stepArt(flow.steps[p.cover]).thumb}"></span>
        <span class="stage-heading"><b>${number(i+1)}</b>${p.title}</span>
        <span class="stage-desc">${range(p)} ${icon('ChevronRight')}</span>
      </button>${i+1<flow.phases.length?`<span class="connector" aria-hidden="true">${icon('ChevronRight')}</span>`:''}</li>`).join('')}</ol>
    <div class="list-tools">
      <label class="jump">${icon('Route')}<select id="step-picker" aria-label="跳到指定步骤"><option value="">跳到指定步骤</option>${stepOptions()}</select></label>
      <button data-act="illustrate" data-index="0">${icon('Layers3')}逐步看图</button>
      <button data-act="toggle-steps">${icon('Plus')}展开全部</button>
    </div>
    ${flow.phases.map(part=>`<section class="phase">
      <h3>${part.title}<small>${range(part)}</small></h3>
      ${flow.steps.slice(part.start,part.end).map((s,i)=>stepRow(s,part.start+i)).join('')}
    </section>`).join('')}
    <div class="list-tools end-tools"><button data-act="refs">${icon('BookOpen')}本流程参考资料</button>
      <button data-act="to-index">回到目录 ${icon('ChevronRight')}</button></div>
  </div>`;
}
function stepOptions(selected){
  return flow.phases.map(p=>`<optgroup label="${p.title}">${flow.steps.slice(p.start,p.end).map((step,i)=>{
    const n=p.start+i+1;
    return `<option value="${n}" ${selected===n?'selected':''}>${number(n)}　${step.title}${step.tag?' · '+step.tag:''}</option>`;
  }).join('')}</optgroup>`).join('');
}
function updateToggle(){
  const toggle=$('[data-act="toggle-steps"]',main);
  if(!toggle)return;
  const all=!$('.step-row:not([open])',main);
  toggle.innerHTML=all?icon('Minus')+'收起全部':icon('Plus')+'展开全部';
}
function jumpTo(n){
  const row=$('#step-'+n,main);
  if(!row)return;
  row.open=true;
  $('summary',row).focus({preventScroll:true});
  row.scrollIntoView({block:'start'});
}
function tabBody(){
  if(tab==='steps')return stepList();
  return `<div class="points ${tab}">${topic[tab].map(([title,body],i)=>`
    <section><h3>${icon(tab==='risk'?'Info':'CircleCheck')}${title}</h3><p>${body}</p></section>
  `).join('')}</div>`;
}

function renderGuide(){
  if(!flow.primary){
    main.innerHTML=`<section class="extra-hero">
      <a href="#guide/${id}">${icon('ChevronLeft')}返回${topic.name}图解</a>
      <h1>${flow.name}</h1>
      <div class="hero-cta">
        <button class="btn primary" data-act="step" data-index="0">${icon('Play','play')}分步讲解</button>
        <a class="btn translucent" href="${pathFor('compare',id)}">${icon('ArrowLeftRight')}对比方案</a>
      </div></section>
      <section class="surface treatment" aria-label="治疗说明"><div class="tab-body">${stepList()}</div></section>`;
    return;
  }
  main.innerHTML=`
    <article class="hero" aria-label="${topic.name}图解">
      <div class="hero-copy">
        <span class="eyebrow"><i></i>${topic.category}</span>
        <h1>${topic.name}</h1>
        <p>${topic.intro}</p>
        <div class="hero-cta">
          <button class="btn primary" data-act="step" data-index="0">${icon('Play','play')}分步讲解<small aria-hidden="true">${flow.steps.length}</small></button>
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
      ${data.options.map(([k,title],i)=>`<th scope="col"><a href="${stepPath(k)}">
        ${flows[k].primary?`<span class="table-art">${topicIcon(k)}</span>`:`<span class="table-art symbol">${icon(['ClipboardCheck','Layers3','Smile'][i])}</span>`}
        ${title}${icon('ChevronRight')}</a></th>`).join('')}
    </tr></thead><tbody>${data.rows.map((r,i)=>`
      <tr><th scope="row">${r}</th>${data.options.map(opt=>`<td data-plan="${opt[1]}">${opt[i+2]}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </div>`;
}

function renderCompare(){
  const data=comparisons[group];
  main.innerHTML=`<section class="surface dedicated">
    <div class="section-line"><h1>方案对比</h1><a href="#guide/${id}">返回${topic.name}图解${icon('ChevronRight')}</a></div>
    <div class="filters">${Object.entries(comparisons).map(([k,v])=>`<a href="#compare/${k===group?id:v.options.find(o=>has(topics,o[0]))[0]}" ${k===group?'aria-current="true"':''}>${v.name}</a>`).join('')}</div>
    <div class="compare-intro"><h2>${data.title}</h2><p>${data.intro}</p></div>
    ${flowLinks(group)}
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
  const old=page, oldFlow=flow, wasTab=!!$('.subnav a:focus');
  page=has(routes,parts[0])?parts[0]:'guide';
  flow=flows[has(flows,parts[1])?parts[1]:'implant'];
  id=flow.base;
  if(page!=='guide')flow=flows[id];
  tab=flow.primary&&has(panels,parts[2])?parts[2]:'steps';
  topic=topics[id]; group=topic.group;
  document.title=(page==='compare'?comparisons[group].name:page==='guide'?flow.name:topic.name)+' · '+routes[page][1]+' | 齿说';
  const onlyTab=old==='guide'&&page===old&&flow===oldFlow&&flow.primary;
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
  if(page==='guide'&&parts[2]==='steps'){
    const n=Number(parts[3]);
    requestAnimationFrame(()=>{
      const row=Number.isInteger(n)&&$('#step-'+n,main);
      if(row){
        const label=document.createElement('div');
        label.className='shared-context';
        label.textContent=flow.name+' · '+flow.steps[n-1].phase+'　'+n+' / '+flow.steps.length;
        $('.row-body',row).prepend(label);
        jumpTo(n);
      }else $('.treatment')?.scrollIntoView({block:'start'});
    });
  }else if(!old&&page==='guide'&&tab!=='steps')requestAnimationFrame(()=>$('.treatment')?.scrollIntoView({block:'nearest'}));
  $('#live').textContent=(page==='guide'?flow.name+panels[tab][1]:document.title);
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

function showSlide(n, large=expanded, pictures=modal.open&&modal.classList.contains('pictures')){
  expanded=large;
  const overview=large&&page!=='guide';
  const withGuide=large&&flow.primary&&!pictures;
  const start=overview||withGuide?0:1, count=flow.steps.length, end=overview?0:count+(withGuide?3:0);
  slide=Math.min(Math.max(n,start),end);
  const heading=overview?routes[page][1]:flow.name+(pictures?'<span> · 逐步看图</span>':large?'<span> · 演示模式</span>':'<span> · 治疗流程</span>');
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
  }else if(slide<=count){
    const step=flow.steps[slide-1];
    const label=`第 ${number(slide)} / ${count} 步 · ${step.phase}${step.tag?' · '+step.tag:''}`;
    content=pictures?`<div class="art-focus">
        <h3>${step.title}${step.tag&&!step.title.includes(step.tag)?`<small>${step.tag}</small>`:''}</h3>
        ${stepFigure(step,slide-1,'zoom')}
        <button class="btn secondary compact" data-act="show-copy">${icon('BookOpenText')}看这步讲解</button>
      </div>`:`<div class="slide teaching">
      <div class="slide-art">${stepFigure(step,slide-1)}</div>
      <section><span class="eyebrow">${label}</span>
        <h3>${step.title}</h3>${stepDetail(step,true)}
      </section></div>`;
  }else{
    const key=['fit','risk','care'][slide-count-1];
    content=`<div class="slide guidance"><div class="slide-art">${image(id,topic.alt,'slide-image')}</div><section>
      <h3>${panels[key][1]}</h3>${topic[key].map(([title,text])=>`<div class="advice"><h4>${icon('CircleCheck')}${title}</h4><p>${text}</p></div>`).join('')}
    </section></div>`;
  }
  const savedFocus=modal.open&&document.activeElement?.dataset.act;
  showModal('slides'+(large?' presenting':'')+(pictures?' pictures':''),`
    <div class="dialog-head">
      <h2 id="modal-title">${heading}</h2>
      <div class="tools">${large?'<button data-act="close" class="btn secondary compact">'+icon('Minimize')+'退出演示</button>':btn('expand','进入演示模式','Maximize')+closeBtn()}</div>
    </div>
    <div class="slide-main" aria-live="polite">${content}</div>
    ${!overview?`<div class="slide-footer">
      <button class="btn secondary compact" data-act="prev" ${slide===start?'disabled':''}>${icon('ChevronLeft')}上一步</button>
      <label class="slide-jump">
        <span>${slide===0?'图解':slide>count?panels[['fit','risk','care'][slide-count-1]][1]:number(slide)+' / '+count} ${icon('ChevronRight')}</span>
        <select aria-label="跳转讲解内容" data-act="jump-slide">
          ${withGuide?`<option value="0" ${slide===0?'selected':''}>结构图解</option>`:''}
          ${stepOptions(slide)}
          ${withGuide?['fit','risk','care'].map((key,i)=>`<option value="${count+i+1}" ${slide===count+i+1?'selected':''}>${panels[key][1]}</option>`).join(''):''}
        </select>
      </label>
      <button class="btn primary compact" data-act="next" data-end="${end}">${slide===end?'完成':'下一步'}${icon(slide===end?'Check':'ChevronRight')}</button>
    </div>`:''}`);
  if(savedFocus){
    const focusTarget=$('[data-act="'+savedFocus+'"]:not(:disabled)',modal)||$('[data-act="next"]',modal);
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
  if(page==='guide'&&tab==='steps')return flow.name+' · 治疗流程';
  return topic.name+' · '+(page==='faq'?'常见问题':tab==='steps'?'修复讲解':panels[tab][1]);
}
function share(n){
  const link=n?publicURL+stepPath(flow.key,n):urlFor();
  showModal('share-dialog',`
    <div class="dialog-head"><h2 id="modal-title">分享给患者</h2>${closeBtn()}</div>
    <section class="share-body">
      <h3>${n?flow.name+' · 第 '+n+' 步<br>'+flow.steps[n-1].title:shareTitle()}</h3><p>用手机扫码，带走这份讲解</p>
      <canvas aria-label="当前主题二维码"></canvas>
      <input readonly value="${link}" aria-label="分享链接">
      <div class="share-buttons">
        <button class="btn secondary" data-act="print" data-index="${n||0}">${icon('Printer')}${n?'打印这一步':'打印讲解单'}</button>
        <button class="btn primary" data-act="copy">${icon('Link2')}复制链接</button>
      </div>
      ${!n&&page==='guide'?`<button class="print-link" data-act="print-full">${icon('Printer')}打印全部步骤（${flow.steps.length} 步）</button>`:''}
      <span class="hint" role="status">仅分享公开内容，不含圈画或搜索词</span>
    </section>`);
  drawQR($('canvas',modal),link,9);
}
async function copyURL(b){
  let ok=false;
  try{await navigator.clipboard.writeText($('input',modal).value);ok=true}catch{
    const input=$('input',modal);input?.select();
    try{ok=document.execCommand('copy')}catch{}
  }
  if(!modal.open||!$('.hint',modal))return;
  if(ok){b.innerHTML=icon('Check')+'已复制';$('.hint',modal).textContent='链接已复制，可以粘贴分享。'}
  else $('.hint',modal).textContent='已选中链接，请手动复制。';
}
function printGuide(n=0,full=false){
  const part=$('#print');
  const link=n||full?publicURL+stepPath(flow.key,n):urlFor();
  const outline=flow.phases.map(p=>`<p><b>${p.title}</b>　${range(p)}　${flow.steps[p.start].title} → ${flow.steps[p.end-1].title}</p>`).join('');
  const highlights=flow.primary?['fit','risk','care'].map(key=>`<h2>${panels[key][1]}</h2>${topic[key].map(([t,d])=>`<p><b>${t}</b>　${d}</p>`).join('')}`).join(''):'';
  const detail=(step,i)=>`<section class="paper-step">
    <h3>${number(i+1)}　${step.title} ${step.tag?'〔'+step.tag+'〕':''}</h3>
    ${stepFigure(step,i,'print')}
    <p>${step.action}</p><p><b>目的　</b>${step.why}</p><p><b>请留意　</b>${step.tip}</p>
    <p><b>可以问医生　</b>${step.ask}</p></section>`;
  const blocks=page==='compare'? `<h2>${comparisons[group].title}</h2>${compareTable()}<p>${comparisons[group].note}</p>`
    :page==='faq'?topic.faq.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')
    :`<p>${flow.note} 步骤数不代表就诊次数，标有「按需」的环节视情况安排。</p>`+
      (n?`<h2>${flow.steps[n-1].phase}</h2>`+detail(flow.steps[n-1],n-1)
        :full?flow.phases.map(p=>`<h2>${p.title}　${range(p)}</h2>`+flow.steps.slice(p.start,p.end).map((s,i)=>detail(s,p.start+i)).join('')).join('')
        :`<div class="paper-topic">${flow.primary?image(id,topic.alt):''}<div><h2>流程概览</h2>${outline}</div></div>`+highlights);
  part.innerHTML=`<header><canvas></canvas>齿说　|　口腔修复科<h1>${n||full?flow.name+' · '+(n?'第 '+n+' 步':'详细步骤'):shareTitle()}</h1></header>${blocks}
    <p class="notice">扫码可查看讲解和参考资料。本页用于医患沟通，实际治疗和护理安排以医生面诊意见为准。</p>`;
  drawQR($('canvas',part),link);
  Promise.all($$('img',part).map(im=>im.decode().catch(()=>{}))).then(()=>window.print());
}
function references(){
  const keys=page==='compare'?comparisons[group].refs:page==='faq'&&searchTerm?Object.keys(sources):flow.refs;
  const pages={implant:'34–40',bridge:'27–30',adhesive:'30–33',partial:'23–27',full:'54–62',overdenture:'37–38、54–62',archFixed:'37–38、54–62',crown:'9–10、13–17',inlay:'9、11–12、15–17',veneer:'9–11、15–17',filling:'7–8、15–17',composite:'7–10、15–17'};
  showModal('ref-dialog',`
    <div class="dialog-head"><h2 id="modal-title">资料来源</h2>${closeBtn()}</div>
    <section><p>本页参考公开诊疗指南、专业规范和患者教育资料整理。流程中的问题和提示为便于沟通而编写。操作图为分步绘制的矢量示意，结构概览和问诊场景使用人工智能生成的插图。结构、比例、颜色及牙齿或种植体数量仅供示意。</p>
    ${keys.map((k,i)=>`<a href="${sources[k][1]}" target="_blank" rel="noopener noreferrer"><span>[${i+1}]　${sources[k][0]}${k==='national'&&page==='guide'?' · 可参阅第 '+pages[flow.key]+' 页':''}</span>${icon('ArrowUpRight')}</a>`).join('')}
    <p>图文未经独立临床审校，不能替代面诊、知情同意或医嘱。治疗流程是常见示例，步骤数不代表就诊次数。</p></section>`);
}

main.addEventListener('toggle',e=>{
  if(e.target.classList.contains('step-row'))updateToggle();
},true);
document.addEventListener('change',e=>{
  if(e.target.id==='step-picker'&&e.target.value){
    jumpTo(+e.target.value);
    e.target.value='';
  }
  if(e.target.dataset.act==='jump-slide')showSlide(+e.target.value);
});
document.addEventListener('click', e=>{
  const catalogLink=e.target.closest('.catalog-dialog a');
  if(catalogLink){
    hideModal();
    if(catalogLink.hash===location.hash)$('.treatment')?.scrollIntoView();
    return;
  }
  const b=e.target.closest('[data-act]');
  if(!b) return;
  const i=Number(b.dataset.index);
  switch(b.dataset.act){
    case 'back-to-show':drawing=null;showSlide(0,true);break;
    case 'share':share();break;
    case 'copy':copyURL(b);break;
    case 'print':printGuide(i||0);break;
    case 'print-full':printGuide(0,true);break;
    case 'share-step':share(i+1);break;
    case 'catalog':catalog();break;
    case 'phase':jumpTo(i+1);break;
    case 'to-index':$('.step-guide').scrollIntoView();$('.catalog-link').focus({preventScroll:true});break;
    case 'toggle-steps':{
      const open=!!$('.step-row:not([open])',main);
      $$('.step-row',main).forEach(row=>row.open=open);
      updateToggle(); break;
    }
    case 'present':present();break;
    case 'expand':present(slide);break;
    case 'illustrate':showSlide(i+1,modal.open&&expanded,true);break;
    case 'show-copy':showSlide(slide,expanded,false);break;
    case 'step':showSlide(i+1,false);break;
    case 'prev':showSlide(slide-1);break;
    case 'next':slide===Number(b.dataset.end)?hideModal():showSlide(slide+1);break;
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
  if(e.target.tagName==='SELECT'||!modal.open||!modal.classList.contains('slides')||page!=='guide'||e.metaKey||e.altKey||e.ctrlKey)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();showSlide(slide+(e.key==='ArrowRight'?1:-1));
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('afterprint',()=>$('#print').replaceChildren());
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
render();
