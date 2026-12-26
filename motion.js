'use strict';
// Every action has a reversible timeline. Seeking evaluates the same pose as
// normal playback, including milling, insertion, contact and removal.
function procedureMotion(k,root,key,step){
  const {T,pi,tau,sin,cos,abs,max,min,sqrt,exp,pow,v,sat,blend,ramp,gauss,hex,skin,light,porcelain,warm,gold,blue,mint,aqua,dark,silver,steel,red,mat,metal,satin,rubber,ceramic,ivory,resin,darkMetal,glass,node,group,mesh,rotate,size,ball,rod,box,round,ring,pipe,bar,surface,revolve,S,radial,top,molar,prepare,roots,incisor,veneer,jaw,instrument}=k;
  const {segment,filling,front,chip,bridge,wing,pontic,shadeTabs,bone,fixture,connector,implant,teeth,missing,archPoint,horseshoe,shoe,dentition,arch,denture,partial}=restorativeParts(k);
  const id=step.scene, one=key==='implant',fixed=key==='archFixed',over=key==='overdenture',multi=fixed||over,
    removable=key==='partial',full=key==='full',conventional=key==='bridge',adhesive=key==='adhesive',
    film=key==='veneer',comp=key==='composite',anterior=comp||film||adhesive,cap=key==='crown',inlay=key==='inlay';
  const tasks=[],run=f=>tasks.push(f);
  let cues,seconds=9;
  function beats(s,d=9){cues=s.split('|');seconds=d}
  const view={x:0,y:.81,z:0,yaw:.206,elev:.442,width:7.53,height:4.89};
  const frame=(width,height,y,elev=.45,yaw=.21,z=0,x=0)=>Object.assign(view,{width,height,y,elev,yaw,z,x});
  const archView=(e=.893,y=.263)=>frame(7.82,6.58,y,e,.25,.22);
  const smileView=()=>frame(7.48,4.63,1.201,-.113,-.173,.06);
  const implantView=(y=.028)=>frame(7.36,5.606,y,.206,.19);
  // Keyframes hold world-space contact points. A smooth ease stops each
  // instrument briefly at the site it is examining.
  function path(o,keys){
    run(t=>{
      let n=1;while(n<keys.length-1&&t>keys[n][0])n++;
      const a=keys[n-1],b=keys[n],r=ramp(t,a[0],b[0]);
      o.position.set(blend(a[1],b[1],r),blend(a[2],b[2],r),blend(a[3],b[3],r));
      if(a.length>4)o.rotation.set(...[4,5,6].map(i=>blend(a[i]||0,b[i]||0,r)));
    });return o;
  }
  const travel=(o,from,to,a=.14,b=.83)=>path(o,[[a,...from],[b,...to]]);
  const during=(o,a=0,b=1)=>{run(t=>o.visible=t>=a&&t<=b);return o};
  const grow=(o,a=.2,b=.7,axis='y',reverse=false)=>{
    const h=o.scale[axis];run(t=>o.scale[axis]=h*max(.0001,reverse?1-ramp(t,a,b):ramp(t,a,b)));return o;
  };
  const gaze=(y1,y2,e1,e2,yaw1=.18,yaw2=-.19)=>run(t=>{
    const r=ramp(t,.055,.949);view.y=blend(y1,y2,r);view.elev=blend(e1,e2,r);view.yaw=blend(yaw1,yaw2,r);
  });
  function pin(x,y,z,r=.232,a=0,b=1,flat=true,c=gold){
    const g=group(root,x,y,z);
    const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.86,side:T.DoubleSide,depthWrite:false});
    ring(g,m,0,0,0,r,max(.012,min(.034,r*.088)),flat);
    run(t=>{const u=(t-a)/(b-a);g.visible=u>=0&&u<=1;
      const pulse=sin(3*pi*u)**2;
      size(g,.96+.107*pulse);m.opacity=.8+.18*pulse});
    return g;
  }
  function axis(x,y,z,h,vertical=true){
    const g=group(root,x,y,z);
    for(let i=0;i<13;i++)rod(g,aqua,0,h*(i/13-.46),0,.019,.019,h/23,9);
    if(!vertical)g.rotation.z=-pi/2;return g;
  }
  function tool(type,points,a=.02,b=.98,angle=-.562,tilt=.146,scale=1,parent=root){
    const o=size(instrument(parent,type),scale);
    rotate(o,tilt,0,angle);
    const A=points[0],B=points[points.length-1],dt=(b-a)*.19;
    const approach=angle>0?-.81:.81;
    const p0=[A[0]+approach,A[1]+1.74,A[2]+.54],p1=[B[0]+approach,B[1]+1.83,B[2]+.677];
    const keys=points.map((pt,i)=>[a+dt+(b-a-2*dt)*(i/max(1,points.length-1)),...pt]);
    path(o,[[a,...p0],...keys,[b,...p1]]);
    run(t=>{
      const u=(t-a)/(b-a),vis=u>=0&&u<=1;
      o.visible=vis;
      const near=u>.154&&u<.84;
      const s=ramp(u,0,.12)*(1-ramp(u,.9,1));
      size(o,scale*max(.001,s));
      if(o.spin)o.spin(t,near&&type!=='polish');
      if(o.beam)o.beam.visible=near;
      if(o.bulb)o.bulb.intensity=near?1.76:0;
    });return o;
  }
  const pass=(type,A,B,...args)=>tool(type,[A,B],...args);
  function inspect(x=0,y=1.719,z=.12,a=.02,b=.84){
    return tool('mirror',[[x-.618,y+.074,z+.301],[x-.22,y+.116,z],[x+.55,y+.132,z-.1]],a,b,.558,-.176,.968);
  }
  const trace=(x=0,a=0,b=.954,h=.133)=>tool('probe',[[x-.721,h,.44],[x-.363,h,.713],[x+.32,h,.724],[x+.688,h+.056,.45]],a,b,-.639,.919);
  const brushTeeth=(x=0,a=.02,b=1,h=.27,z=1.003)=>{
    const o=instrument(root,'toothbrush');o.rotation.x=1.146;
    run(t=>{
      const u=(t-a)/(b-a);o.visible=u>=0&&u<=1;
      const w=ramp(u,0,.137)*(1-ramp(u,.91,1));
      o.position.set(x+.597*sin(u*tau*3.45),h+.16*(1+sin(u*tau*4.6)),z+.903*(1-w));
      size(o,max(.001,w*.91));
    });return o;
  };
  function interdental(x=.982,y=.314,z=.868,a=.02,b=.983){
    const o=size(instrument(root,'inter'),.886);
    rotate(o,0,-1.28,-.025);
    run(t=>{const u=(t-a)/(b-a);o.visible=u>=0&&u<=1;
      o.position.set(x+.029*sin(u*19),y,z+.87*(1-ramp(u,0,.29))-.339*sin(3*pi*u)**2);});
    return o;
  }
  function floss(x=1.04,a=.006,b=.992,frontTooth=false){
    const g=group(root);
    const sign=frontTooth?-1:1;
    pipe(g,light,[[.22,sign*.84,-1.48],[.057,sign*.187,-.7],[0,0,0],[.035,sign*.143,.866],[.265,sign*.758,1.643]],.029);
    path(g,[[a,x,frontTooth?-.3:2.229,0],[a+(b-a)*.44,x,frontTooth?.95:.43,0],[a+(b-a)*.61,x,frontTooth?1.099:.24,.086],[b,x,frontTooth?-.51:2.401,0]]);
    return during(g,a,b);
  }
  function shine(x,y,z,a,b,r=.45){
    const cone=ball(root,glass(0x5ce5dd,.46),x,y,z,r,.057,r);
    during(cone,a,b);
    run(t=>{cone.material.opacity=.22+.233*sin(t*19)**2});
    return cone;
  }
  function guideColor(a=.03,b=.982,forFront=anterior){
    const g=shadeTabs(root,true);
    const H=forFront?-.464:-.445;
    const z=forFront?1.028:1.341;
    path(g,[[a,-2.312,H-.814,z],[a+(b-a)*.25,-.916,H,z],[a+(b-a)*.51,.019,H,z],[a+(b-a)*.774,.881,H,z],[b,1.91,H-.83,z]]);
    return during(g,a,b);
  }
  function scanRow(height=1.79,from=-2.294,to=2.294,a=.012,b=.979){
    const o=tool('scan',[[from,height+.081,.029],[0,height+.134,.018],[to,height,.16]],a,b,-.074,.147);
    const strip=round(root,glass(0x25c8ca,.37),0,.91,0,.075,2.177,2.491,.02);
    run(t=>{strip.position.x=o.position.x;strip.visible=o.visible&&o.beam.visible});return o;
  }
  const toothBefore=()=>anterior?front(root,comp?'chip':adhesive?'gap':'dark',adhesive):
    conventional?segment(root,'gap'):removable?arch(root,'partial'):segment(root,'decay');
  function done(){
    if(anterior){
      const j=front(root,comp?'chip':adhesive?'gap':'prep',adhesive);
      if(film)veneer(j);
      if(comp)chip(root);
      if(adhesive){pontic(root);wing(root)}
      return j;
    }
    if(conventional){segment(root,'gap',{stumps:true});return bridge(root)}
    if(removable){arch(root,'partial');return partial(root,true)}
    if(one||multi){implantView();return implant(root,'final',key)}
    if(cap){segment(root,'prep');return molar(root,0,'cap')}
    segment(root,inlay?'onlay':'cavity');return filling(root,inlay);
  }
  function preparedRow(){
    if(film)return front(root,'prep');
    if(conventional)return segment(root,'gap',{stumps:true});
    return segment(root,cap?'prep':'onlay');
  }
  // Upper antagonists move as one arch. Marking paper moves independently.
  function bite(opts={}){
    const {a=0,b=1,paper=true,an=anterior,height=one||fixed?1.7:1.785}=opts;
    const upper=group(root),sheet=group(root);
    if(an){
      for(const x of [-1.86,0,1.86])size(incisor(upper,x),.912,.798,.866);
      frame(7.49,5.67,.993,.042,-.187);
    }else{
      for(const x of [-S,0,S]){
        const q=molar(upper,x,'tooth',null,false);size(q,.971,-.89,.914);
      }
      frame(7.73,5.72,1.334,.088,.178);
    }
    const level=an?-.082:height+.05;
    round(sheet,mat(paper?0x527ed0:0x69d8be),0,0,0,5.531,paper?.042:.126,1.572,.016);
    bar(sheet,satin,[2.601,.015,.235],[4,.383,.943],.06);
    bar(sheet,satin,[2.601,-.035,.235],[4,.272,.943],.046);
    const dots=group(root);
    for(const d of [-.594,.497,1.508])ball(dots,paper?blue:mint,d,level-.022,.524,.14,.048,.127);
    run(t=>{
      const u=(t-a)/(b-a);upper.visible=u>=0;sheet.visible=u>=0&&u<.897;
      const shift=ramp(u,.514,.69)-ramp(u,.69,.85);
      const open=1-ramp(u,.26,.449)+ramp(u,.706,.884);
      upper.position.set(.26*shift,an?-1.78-.72*open:level+1.61+.68*open,an?-.432+.24*shift:0);
      sheet.position.set(6*(1-ramp(u,0,.251)+ramp(u,.741,.911)),level,an?.08:.06);
      dots.visible=paper&&u>.779;
    });
  }
  function smallTray(a=.015,b=.97){
    const g=group(root);
    round(g,metal,0,.372,0,6.363,.397,2.582,.178);
    round(g,mint,0,-.084,0,6.291,.697,2.492,.211);
    round(g,metal,0,.386,1.762,.575,.133,1.83);
    for(let i=-5;i<=5;i++)ball(g,darkMetal,i*.507,.412,1.288,.063,.063,.01);
    path(g,[[a,0,3.342,0],[a+(b-a)*.391,0,1.415,0],[a+(b-a)*.65,0,1.415,0],[b,0,3.163,0]]);
    return during(g,a,b);
  }
  const seat=(o,y=1.796,a=.144,b=.752)=>travel(o,[0,y,0],[0,0,0],a,b);
  function mill(o,c=0xfff4de){
    frame(6.865,4.828,.907,.493,.443);
    round(root,satin,0,-.546,0,4.72,.34,2.711);
    round(root,metal,0,-.24,0,3.27,.394,2.316);
    for(const x of [-1.253,1.253])round(root,darkMetal,x,.108,0,.38,.461,1.692);
    const block=round(root,c,0,.916,0,2.146,1.865,2.009,.053);
    const bit=instrument(root,'cut');size(bit,1.32);
    run(t=>{
      const h=1-ramp(t,.138,.729);
      block.visible=h>.021;block.scale.set(h,1,1);block.position.x=1.074*(1-h);
      bit.position.set(-1.062+2.18*(1-h),1.87+.112*cos(t*35)+2*ramp(t,.728,.88),.811*sin(t*42));
      bit.spin(t,t<.8);bit.visible=t<.88;
      o.position.y=.04+.288*ramp(t,.81,.96);o.rotation.y=.402*ramp(t,.761,.989);
    });
  }
  function prepMotion(g,x=0,a=.012,b=.97){
    const sculpt=prepare(g);
    const burr=instrument(root,'cut');
    run(t=>{
      const u=sat((t-a)/(b-a)),p=sat((u-.1)/.773),az=2*pi*min(1,p/.56),[rx,rz]=radial(az);
      const j=ramp(p,.51,.636),along=sat((p-.57)/.33),exit=ramp(u,.881,.993);
      const initial=1-ramp(u,0,.099);
      const sx=blend(rx*.845,-.726+1.448*along,j),sz=blend(rz*.823,.451*sin(along*3*pi),j);
      burr.position.set(x+sx,.152+1.094*j+.133*sin(36*p)**2+1.947*(initial+exit),sz);
      burr.rotation.set(.374*rz*(1-j)+.123,0,-.301*rx*(1-j)-.165);
      burr.visible=u>.002&&u<.995;burr.spin(t,u>.092&&u<.91);sculpt(p);
    });
  }
  // Clinical judgment, tooth preparation and laboratory stages.
  if(anterior)smileView();
  switch(id){
    case 112:{
      beats('先找出变色或缺损处|口镜查看周围牙壁|探查边缘，结合症状判断');
      segment(root,'decay');frame(6.755,4.916,.721,.815);
      inspect(0,1.761,.076,.03,.532);pin(0,1.589,0,.518,.12,.581);
      pass('probe',[-.321,1.453,.206],[.34,1.476,.17],.48,.97,-.532,.261);
      if(cap)gaze(.76,.713,.516,.948);
      if(inlay)pin(-.521,1.819,.491,.213,.599,1);
      if(key==='filling')pin(.509,1.837,-.448,.231,.64,1);break;
    }
    case 113:{
      beats('小范围缺损可评估直接补|高嵌体覆盖薄弱的牙尖|全冠要给牙齿四周留空间');
      frame(7.68,5.624,1.08,.658);
      const a=during(group(root),0,.324),b=during(group(root),.324,.646),c=during(group(root),.646,1);
      segment(a,'cavity');seat(filling(a),1.019,.023,.283);
      segment(b,'onlay');seat(filling(b,true),1.043,.349,.593);
      segment(c,'prep');seat(molar(c,0,'cap'),1.445,.684,.963);break;
    }
    case 114:case 117:case 132:case 163:{
      const post=id===117,protect=id===132;
      beats(post?'已完成根管治疗的牙根|剩余牙体难以固定核心时才考虑桩|桩留在根管内，帮助固定上方核心':protect?'观察缺损底部|检查靠近牙髓的区域|需要时在局部加保护层':id===163?'清理后重新看缺损深度|红色区域示意内部牙髓|根据牙髓状况决定是否继续':'观察牙龈边缘|剖面显示牙根与牙髓|结合检查决定能否继续做冠');
      frame(6.63,5.06,-.162,.175,.102);
      const cut=segment(root,'cavity',{cut:true});bone(root,[],-2.595,3.18,true);
      const plane=new T.Plane(v(0,0,-1),.054);
      const exposed=group(root);roots(exposed);
      for(const o of [cut.tooth,exposed])o.traverse(e=>{if(e.isMesh){e.material=e.material.clone();e.material.clippingPlanes=[plane];e.material.clipShadows=true}});
      const hide=group(root);
      const c=post?0xd79665:0xcd484b;
      for(let sign of [-1,1]){
        bar(hide,ivory,[sign*.26,.11,-.111],[sign*.547,-2.055,-.111],.431,.195);
        bar(root,c,[sign*.204,.424,.168],[sign*.538,-2,.168],.106,.031);
      }
      round(hide,ivory,0,.438,.081,1.535,1.092,.044);
      ball(root,c,0,.42,.14,.389,.302,.038);
      hide.traverse(e=>{if(e.isMesh){e.material=e.material.clone();e.material.clippingPlanes=[new T.Plane(v(0,0,-1),.095)]}});
      pin(0,post?-.707:protect?.856:id===163?.53:.17,.255,.47,.063,.631,false);
      if(post){
        const peg=rotate(group(root),0,0,.126);
        rod(peg,metal,0,-.12,.171,.128,.067,2.008);
        travel(peg,[.123,2.531,.09],[.312,0,.09],.292,.847);
      }else if(protect){
        pass('pack',[-.249,1.014,.158],[.294,1.021,.158],.289,.894);
        grow(ball(root,mint,0,.993,.129,.353,.054,.324),.413,.731,'x');
      }else if(id===114)trace(0,.018,.513);
      else pass('probe',[.364,1.262,.078],[0,1.017,.04],.014,.563);
      gaze(-.041,-.15,.263,.076,-.176,.163);break;
    }
    case 115:{
      beats('观察原牙颜色|把不同瓷样放到牙齿旁比较|还要核对能留出的厚度');
      segment(root,'prep');guideColor(.05,.62);
      const g=group(root);
      for(const s of [-1,1])bar(g,metal,[s*.179,0,0],[s*.179,1.28,0],.039);
      round(g,satin,0,1.283,0,.541,.145,.139);
      travel(g,[1.42,1.153,1.226],[.782,.328,.381],.567,.831);
      during(g,.56,1);pin(.782,.371,.431,.268,.738,1,false);break;
    }
    case 116:{
      beats('棕色处示意龋坏或旧补料|逐步清除需去掉的部分|停下来检查剩余牙壁和深度');
      frame(7.2,4.784,.927,.826);
      segment(root,'cavity');
      const old=filling(root,false,mat(cap?0x846241:inlay?0x9b694a:0x743c24,.581));
      grow(old,.19,.76,'x',true);
      tool('cut',[[-.248,1.397,.092],[.149,1.21,.18],[.166,1.124,-.12],[0,.994,.075]],.004,.775,-.133,.095);
      pass('probe',[-.285,1.156,-.038],[.341,1.267,.013],.763,1);break;
    }
    case 118:{
      beats('先看需要重建的位置|分次补回缺损部分|修整出能支撑牙冠的核心');
      segment(root,'cavity');const fill=filling(root,false,resin);
      run(t=>{const u=ramp(t,.209,.696);fill.scale.y=max(.001,u);fill.position.y=.951*(1-u)});
      tool('pack',[[-.279,.988,.014],[.256,1.263,.015],[-.061,1.54,0]],.026,.757);
      pin(0,1.608,0,.465,.731,1);gaze(.74,.779,.633,1.035);break;
    }
    case 119:{
      beats('喷水降温，沿牙齿外周修整|继续修整四周，留出戴冠空间|调整咬合面，检查剩余支撑',11);
      const g=segment(root);prepMotion(g.tooth);
      frame(7.363,4.958,.804,.439);
      run(t=>{
        const overhead=ramp(t,.233,.419)-ramp(t,.691,.894);
        view.yaw=.136+.322*sin(6*t);
        view.elev=.35+.764*overhead;
        view.y=.685+.34*overhead;
        view.height=5.05-.265*overhead;
      });
      break;
    }
    case 120:case 35:{
      beats('先记录一侧牙体形态|口扫头依次经过修复区域|检查边缘是否记录完整');
      preparedRow();
      if(film){pass('scan',[-2,.22,1.149],[1.914,1.019,1.129],.031,.916,-.06,1.203,.863);pin(0,1.739,.919,.369,.79,1,false)}
      else{scanRow();trace(conventional?S:0,.752,1);gaze(.885,.714,.689,.394)}
      break;
    }
    case 121:case 123:case 124:case 126:{
      const temp=id===121||id===123;
      beats(id===121?'临时冠保护预备过的牙齿|沿戴入方向就位|再检查边缘和咬合':id===123?'先检查临时冠|医生取下临时冠|清洁基牙并查看有无变化':id===124?'正式牙冠先试戴|检查是否完全就位|再用牙线检查两侧松紧':'先处理牙冠内面|将牙冠翻正并对准|沿确认的方向压稳固定',10);
      frame(7.803,5.784,1.129,.39);
      segment(root,'prep');const shell=molar(root,0,'cap',temp?mat(0xf5d8ac,.414):null);
      if(id===123){
        travel(shell,[0,0,0],[0,2.011,0],.206,.54);during(shell,0,.61);
        pass('swab',[-.655,1.109,.24],[.456,1.177,.369],.54,1);
      }else if(id===126){
        path(shell,[[0,0,2.169,0,-1.693],[.293,0,2.169,0,-1.693],[.585,0,1.574,0,0],[.886,0,0,0,0]]);
        pass('brush',[-.382,2.076,-.184],[.29,2.023,-.226],0,.324,-.583,1.241);
        pin(0,.087,0,.841,.882,1);
      }else{
        seat(shell,1.657,.134,.535);trace(0,.526,id===124?.747:.98);
        if(id===124)floss(1.031,.735,1);
      }
      gaze(1.333,.662,.189,.408);break;
    }
    case 122:case 137:case 151:{
      beats(id===122?'加工前先核对瓷块|按设计逐步切削出冠形|检查咬合面和边缘':id===137?'按设计确定覆盖范围|从材料块切削出高嵌体|精修外形后再送回试戴':'按照确认的设计制作瓷片|逐步形成薄层外形|检查弧度、边缘和色泽');
      const item=id===122?molar(root,0,'cap'):id===137?filling(root,true):veneer(root);
      mill(item);break;
    }
    case 125:{
      beats('试戴后看整体颜色|结合邻牙复核外形|模拟合牙，反馈说话和咬合感受');
      done();guideColor(0,.559);bite({a:.591,paper:false});break;
    }
    case 127:case 141:{
      beats('查看修复体边缘|清除挤出的多余材料|再确认牙缝能清洁');
      done();const y=cap?.141:1.466,z=cap?.853:.459;
      const excess=ball(root,0xffc27d,.234,y,z,.29,.073,.095);
      grow(excess,.253,.594,'x',true);
      pass('scaler',[-.291,y+.048,z],[.555,y+.021,z],.007,.66,-.547,.829);
      floss(.999,.657,1);if(!cap)gaze(.82,.79,.87,.595);break;
    }
    case 128:case 25:case 169:{
      beats(id===128?'让牙线通过邻接处|贴着牙面清洁牙缝|刷毛斜向牙冠边缘':id===25?'沿种植牙的牙龈边缘刷净|换合适的牙缝刷|清洁牙冠两侧的间隙':'修补完成后抛光|检查表面是否光滑|练习清洁补过的牙面');
      done();
      if(id===25){brushTeeth(0,0,.52);interdental(1.026,.259,.718,.513,1)}
      else if(id===128){floss(-1.024,.016,.522);brushTeeth(.063,.501,1)}
      else{pass('polish',[-.365,1.649,.217],[.397,1.593,.237],.012,.612,-.22,.039);brushTeeth(.03,.615,1,1.493,.14).rotation.x=.146;gaze(.773,.93,.399,.94)}
      break;
    }
    case 129:case 160:case 44:case 53:{
      beats(id===53?'观察翼板边缘|检查是否有翘起或松动|有异常应联系医生复粘':id===44?'先检查两端基牙|查看桥底和牙龈|复核牙缝清洁情况':id===160?'复查修补区颜色|检查边缘和牙缝|说明有没有刮嘴或塞牙':'说清敏感或咀嚼不适的位置|检查修复体交界|复核咬合与清洁情况');
      done();
      if(anterior){pass('mirror',[-.77,.42,1.16],[.713,.682,1.097],0,.6,.487,.341);
        pin(adhesive?1.774:comp?.524:0,adhesive?.916:comp?.16:1.738,.937,.44,.26,.781,false);
        if(adhesive)pass('probe',[1.408,.326,.678],[2.119,1.256,.761],.541,.989);
        else floss(-.974,.603,1,true);
      }else{inspect(conventional?-S:0,1.77,0,.01,.504);trace(conventional?S:0,.417,.825);
        floss(inlay?-1.021:1.024,.746,1)}
      break;
    }


    // Implant treatment. All movement is shown in the same cutaway.
    case 1:case 2:case 3:case 4:case 5:case 6:case 7:case 8:case 9:case 10:
    case 11:case 12:case 13:case 14:case 15:case 16:case 17:case 18:case 19:
    case 20:case 21:case 22:case 23:case 24:case 26:case 95:{
      const state=id<11?'intact':id===11?'hole':id===12||id===15||id===19?'bare':
        id===13||id===14||id===17?'cover':id===22?'post':id===23||id===24||id===26?'final':'heal';
      const archScene=id===95;
      const g=implant(root,state,key),x=g.work;
      implantView();
      if(id<4)gaze(-.11,.081,.451,.293,-.31,.238);
      const stitches=(a,b)=>{
        const s=group(root,x);
        for(let q of [-.235,0,.235]){
          pipe(s,0x465582,[[q-.079,-.134,.118],[q,-.016,-.052],[q+.066,.047,-.265],[q-.05,.033,-.46]],.021);
          ball(s,dark,q,-.036,.017,.05);
          bar(s,dark,[q,-.014,0],[q-.114,.116,-.082],.012);
        }
        during(s,a,b);return s;
      };
      const targets=()=>g.xs.forEach((xx,i)=>pin(xx,.057,-.086,.339,.041+.108*i,.889,true,mint));
      switch(id){
        case 1:{
          beats('先指出缺牙的位置|看看缺口与两边真牙的关系|告诉医生吃饭、说话时的困扰');
          pin(0,.096,0,.656,.028,.783);
          const target=molar(root,0,'cap',glass(0x83dcdb,.49));seat(target,1.036,.377,.943);during(target,.364,1);break;
        }
        case 2:{
          beats('核对计划治疗的区域|告诉医生既往病史和过敏史|带上用药清单，不要自行停药');
          targets();
          const card=group(root);
          round(card,0xe9f4f6,0,0,0,2.069,2.454,.12,.054);
          round(card,satin,0,1.098,.153,.756,.255,.16);
          for(let i=0;i<3;i++){
            const y=.606-i*.56;
            round(card,0x7698a7,.231,y,.091,1.015,.064,.046,.02);
            const pass=pipe(card,aqua,[[-.805,y,.11],[-.695,y-.131,.11],[-.438,y+.172,.11]],.037);
            during(pass,.345+i*.213,1);
          }
          const pill=rotate(group(card,1.014,-.795,.349),0,0,-.521);
          for(let j of [-1,1]){rod(pill,j===1?red:light,0,j*.169,0,.188,.188,.338);ball(pill,j===1?red:light,0,j*.354,0,.188)}
          travel(card,[4.72,.39,1.3],[1.194,.492,1.3],.09,.416);break;
        }
        case 3:{
          beats('口镜观察缺口两侧|检查牙龈和邻牙|评估上方能留多少空间');
          inspect(-S,1.747,.178,.02,.419);
          trace(S,.373,.727);
          const upper=molar(root,0,'tooth',null,false);size(upper,.94,-.855,.931);
          travel(upper,[0,4.286,0],[0,3.174,0],.606,.91);
          during(axis(0,.937,.051,1.68),.63,1);view.y=.428;break;
        }
        case 4:{
          beats('剖面示意牙根和牙槽骨|沿计划位置查看可用骨量|辨认需避开的重要结构');
          const nerve=pipe(root,0xf3b94e,[[-2.871,-2.299,.277],[-.616,-2.203,.219],[1.519,-2.272,.239],[2.936,-2.351,.228]],.068);
          during(nerve,.218,1);
          grow(axis(x,-1.041,.217,1.822),.208,.553);
          const slice=round(root,glass(0x68ebf4,.369),0,-.849,.139,.073,3.4,1.767);
          travel(slice,[-3,-.753,.182],[3,-.753,.182],.034,.757);
          targets();pin(x,-2.224,.37,.289,.65,1,false);break;
        }
        case 5:{
          beats('先模拟牙冠的位置|从牙冠向下确定方向|评估人工牙根与邻牙的距离');
          const cap=molar(root,0,'cap',glass(0x68cad7,.71));seat(cap,1.11,.023,.346);
          grow(axis(0,-.039,.547,4.174),.256,.584);
          const draft=fixture(root);draft.traverse(o=>{if(o.isMesh)o.material=glass(0x81cbdd,.513)});
          grow(draft,.476,.846);pin(0,-1.255,.452,.56,.637,1,false);
          gaze(.177,.051,.431,.08,.441,-.296);break;
        }
        case 6:{
          beats('先检查牙龈和骨缺损|处理炎症后再做评估|骨量不足时才讨论是否增骨');
          const trouble=ball(root,red,x,-.048,.046,.479,.107,.213);
          pass('scaler',[x-.437,.062,.096],[x+.426,.038,.14],.097,.493);
          grow(trouble,.192,.483,'x',true);pin(x,-.207,.309,.533,.209,.812,false);
          const graft=group(root,x,-.482,.197);
          for(let i=0;i<31;i++)ball(graft,i%3?ivory:light,.52*sin(i*13.67),.344+.191*abs(cos(i*7)),.128*cos(i*2.759),.07+.026*sin(i));
          grow(graft,.579,.89);during(graft,.548,1);break;
        }
        case 7:case 8:{
          beats(id===7?'核对计划操作的部位|清洁消毒手术区域|划定操作区，保护周围组织':'确认需要麻醉的位置|在拟操作区域做局部麻醉|等待起效，医生再检查感觉');
          targets();view.elev=.582;
          if(id===7){
            tool('swab',[[x-.487,.064,0],[x+.467,.052,-.378],[x+.041,.017,.112]],.132,.813);
            const drape=group(root);
            for(const side of [-1,1])round(drape,mat(0x51a99f,.73),side*3.39,-.151,-.255,.605,.27,2.739);
            travel(drape,[0,2.733,0],[0,0,0],.588,.959);during(drape,.59,1);
          }else{
            pass('syringe',[x+.269,.174,.166],[x+.19,.008,-.024],.123,.644,-.293,.157);
            gaze(.074,.042,.41,.711,-.314,.064);
            shine(x,0,-.21,.364,.95,.528);pass('probe',[x-.12,.071,.012],[x+.21,.074,-.083],.704,.98);
          }
          break;
        }
        case 9:case 10:{
          const open=id===9;
          beats(open?'先确认拟植入位置|需要翻瓣时沿牙龈切开|轻轻分开软组织，显露骨面':'先沿计划方向定位|逐步预备，同时用水冲洗降温|检查预备好的种植窝',10);
          const site=group(root,x,-.17,.116);
          const depth=round(site,mat(0x92583e,.879),0,-.981,.014,.603,2.057,.047,.021);
          ball(site,0x92583e,0,-1.984,.015,.301,.114,.025);
          if(open){
            site.visible=false;
            pass('blade',[x-.626,.047,-.114],[x+.591,.039,-.105],.146,.602,-.245,.349);
            const cut=round(root,0x9b4155,x,.021,-.128,1.331,.029,.043);
            grow(cut,.211,.506,'x');
            const boneSurface=ball(root,0xffd49b,x,.027,-.17,.647,.083,.493);
            grow(boneSurface,.498,.83,'z');during(boneSurface,.421,1);
            pass('scaler',[x,.068,-.111],[x,.089,-.65],.498,.929);
            gaze(.08,-.17,.59,1.111);
          }else{
            const tool=instrument(root,'bone'),line=axis(x,-1.136,.243,2.158);
            frame(7.28,5.957,-.06,.183,-.163);
            run(t=>{
              const pilot=ramp(t,.118,.346),second=ramp(t,.498,.796),width=.363+.643*second;
              line.visible=t<.209;site.visible=t>.111;
              site.scale.set(width,max(.004,pilot*.824+.176*second),1);
              const u=pilot-ramp(t,.344,.477)+second-ramp(t,.793,.966);
              tool.position.set(x,.853-2.34*u-.731*ramp(t,.043,.111)+3.41*ramp(t,.852,.981),.211);
              tool.rotor.scale.x=tool.rotor.scale.z=.897+1.194*ramp(t,.404,.48);tool.rotation.y=.099;
              tool.visible=t<.946;tool.spin(t,t>.094&&t<.843);
            });
            pin(x,-1.21,.286,.341,.858,1,false);
          }
          break;
        }
        case 11:{
          beats('将种植体对准预备的位置|旋入牙槽骨内|医生确认初期稳定性',10);
          frame(7.48,7.97,1.033,.177,.219);
          const screw=fixture(root,x),driver=instrument(root,'motor');
          driver.spray.visible=false;
          const u=multi?g.xs.filter(i=>i!==x):[];for(const i of u)fixture(root,i);
          run(t=>{
            const r=ramp(t,.113,.774),y=2.387*(1-r);
            screw.position.y=y;screw.rotation.y=-tau*max(0,2.119-y)/.1461;
            driver.position.set(x,y-.225+2.898*ramp(t,.845,.994),0);
            driver.rotor.rotation.y=screw.rotation.y;driver.visible=t<.98;
            driver.rotation.y=-.259+.154*r;
            view.y=1.033-1.115*r;
            view.height=7.97-2.394*r;
          });
          pin(x,-.172,.472,.363,.759,1,false);break;
        }
        case 12:{
          beats('接口有不同保护方式|一种是愈合基台露在牙龈外|另一种是覆盖螺丝埋在牙龈下');
          for(const xx of g.xs){
            const h=connector(root,'heal',xx);
            travel(h,[xx,1.208,0],[xx,0,0],.121,.419);during(h,0,.608);
            const c=connector(root,'cover',xx);travel(c,[xx,.711,0],[xx,0,0],.637,.82);during(c,.608,1);
          }
          stitches(.839,1);pin(x,.126,.532,.342,.296,.6,false);
          break;
        }
        case 13:{
          beats('观察术区位置|按医嘱保护伤口，示例为轻咬纱布|饮食和清洁遵照医生交代');
          stitches(0,1);
          const pad=group(root);
          for(let j=0;j<5;j++)round(pad,0xf9f8ec,0,j*.048,0,1.564,.089,1.138,.036);
          path(pad,[[0,x,1.94,0],[.263,x,.15,0],[.691,x,.052,0],[1,x,1.542,0]]);
          pin(x,0,.424,.534,.791,1,false);break;
        }
        case 14:case 16:case 26:{
          beats(id===14?'复诊先看切口和缝线|需要拆线时由医生剪开|取出缝线，再检查伤口':id===16?'查看愈合后的牙龈|复核种植体的稳定性|确认能否进入下一步修复':'复诊检查种植体周围|查看连接部件和牙龈|再复核咬合与清洁');
          const topY=id===26?1.76:.342;
          inspect(x,topY,.115,.013,.428);
          if(id===14){
            const st=stitches(0,.927);
            const scissors=group(root);
            for(const sign of [-1,1]){
              const blade=group(scissors,0,.452);
              bar(blade,metal,[0,-.458,0],[0,.71,0],.023,.047);ring(blade,satin,0,.88,0,.17,.035,false);
              run(t=>blade.rotation.z=sign*(.361-.29*ramp(t,.441,.588)));
            }
            rotate(scissors,0,0,-.496);travel(scissors,[x+.591,1.724,.757],[x,.021,.087],.32,.507);during(scissors,.322,.657);
            travel(st,[x,0,0],[x+.362,1.473,.612],.61,.911);
          }else{
            pass('probe',[x-.506,.227,.367],[x+.316,.096,.411],.303,.731,-.62,.79);
            pin(x,-.29,.65,.468,.4,.849,false);pin(x,id===26?1.562:-1.216,.61,.524,.694,1,false,mint);
            gaze(0,.14,.281,.224,.263,-.288);
          }break;
        }
        case 15:{
          beats('时间压缩示意，种植体保持不动|骨组织在螺纹周围逐步愈合|需要复查确认骨结合情况',10);
          for(const xx of g.xs){
            const tissue=group(root,xx);
            for(let s of [-1,1])for(let i=0;i<13;i++){
              const blob=ball(tissue,i%2?0xffce9b:0xf2b978,s*(.372-i*.003),-.442-i*.127,.178,.114,.098,.089);
              run(t=>{const u=ramp(t,.118+i*.029,.45+i*.03);blob.scale.x=.009+.128*u;blob.position.x=s*(.501-.141*u-.004*i)});
            }
          }
          gaze(-.125,-.661,.191,.084,-.283,.179);
          run(t=>view.width=7.366-1.055*sin(pi*t));break;
        }
        case 17:{
          beats('仅埋入式愈合时需要再次显露|移去覆盖螺丝，露出接口|换上愈合基台引导牙龈成形');
          pass('blade',[x-.357,.054,-.041],[x+.342,.03,0],.003,.314);
          for(const obj of g.connections){
            const z=obj.position.x;
            travel(obj,[z,0,0],[z,1.351,0],.293,.53);during(obj,0,.547);
            const h=connector(root,'heal',z);travel(h,[z,1.143,0],[z,0,0],.563,.827);during(h,.557,1);
          }
          pin(x,.335,0,.508,.76,1);gaze(-.147,.202,.244,.771);break;
        }
        case 18:case 19:case 20:{
          if(id===18){
            beats('观察牙龈开口|需要时以临时冠引导轮廓|复查牙龈是否自然贴合');
            travel(g.connections[0],[0,0,0],[0,1.297,0],.099,.328);during(g.connections[0],0,.332);
            const temp=group(root);connector(temp,'post');molar(temp,0,'cap',ivory);
            seat(temp,1.327,.353,.7);during(temp,.344,1);pin(0,.079,0,.858,.692,1);
            gaze(.074,.519,.613,.261);
          }else if(id===19){
            beats('取下愈合部件，显露接口|把扫描杆接到种植体上|口扫记录位置与方向');
            const scan=connector(root,'scan');
            seat(scan,1.237,.141,.469);scanRow(1.682,-1.382,1.334,.493,.993);
            gaze(.132,.401,.246,.662);
          }else{
            beats('观察上下牙相对位置|记录自然合牙的位置|再与邻牙对照选色');
            bite({b:.674,paper:false});guideColor(.621,1);
          }break;
        }
        case 21:{
          beats('取下愈合部件，核对接口|示意基台怎样连接人工牙根|定制牙冠要能套合基台');
          during(g.connections[0],0,.247);travel(g.connections[0],[0,0,0],[0,1.218,0],.039,.242);
          const a=connector(root,'post');seat(a,1.141,.25,.546);during(a,.239,1);
          const c=molar(root,0,'cap');seat(c,1.879,.563,.95);during(c,.551,1);
          frame(7.43,6.222,.49,.271);break;
        }
        case 22:{
          beats('对准基台，试放正式牙冠|确认牙冠能完全就位|用牙线检查两侧接触');
          seat(molar(root,0,'cap'),1.369,.073,.469);pin(0,0,0,.829,.417,.706);floss(-1.03,.594,.988);
          frame(7.222,6.126,.346,.309);break;
        }
        case 23:{
          beats('先放入薄的咬合纸|轻轻合牙，再左右滑动|根据接触印记检查受力');bite();break;
        }
        case 24:case 95:{
          if(archScene){
            beats('先判断能否使用过渡牙|条件合适时示意临时牙就位|若稳定性不足，可能需要等待');
            const a=group(root);
            for(let i=-3;i<=3;i++)size(molar(a,i*.864,'cap',ivory,false),.433,.551,.51).position.y=.367;
            round(a,fixed?satin:skin,0,.414,0,5.904,.281,.984);
            seat(a,1.211,.171,.577);pin(x,.279,.749,.389,.592,1,false);break;
          }
          beats('以螺丝固定为例|医生通过牙冠上的通道紧固|封好通道，再复查咬合');
          rod(root,dark,0,1.493,0,.131,.119,.199);
          const driver=pass('driver',[0,1.537,0],[0,1.537,0],.011,.729,0,0);
          run(t=>driver.rotation.y=-2*tau*ramp(t,.188,.566));
          pass('pack',[0,1.722,0],[0,1.625,0],.67,.977,-.319);
          during(ball(root,light,0,1.588,0,.168,.048,.168),.788,1);
          gaze(.347,.711,.426,.951);break;
        }
      }break;
    }


    // Conventional bridges, adhesive retainers and shared chairside checks.
    case 27:case 28:case 29:case 45:case 46:{
      beats(id===27?'确定缺口区间|测量两侧的间距|检查牙床轮廓与清洁空间':
        id===28?'检查一侧支撑牙|再查看另一侧牙体和牙龈|两边都要评估能否承力':
        id===29?'先看两颗邻牙|示意牙桥计划覆盖的范围|桥体下方仍然要留出清洁空间':
        id===45?'从牙齿背面看缺口|检查旁边一颗牙的釉质|评估翼板能否粘牢':
        '先看邻牙背面|模拟薄翼板覆盖的范围|检查合牙时会不会相撞');
      toothBefore();
      if(id===27||id===45){
        const cal=group(root);
        bar(cal,metal,[-1.57,.395,0],[1.57,.395,0],.066);
        for(const s of [-1,1]){
          const claw=round(cal,satin,0,.123,0,.121,.776,.126);
          run(t=>claw.position.x=s*blend(.256,.984,ramp(t,.17,.528)));
        }
        cal.position.set(0,adhesive?.631:.91,adhesive?.686:.021);
        during(cal,.037,.635);
        if(adhesive){pass('mirror',[1.73,.31,.956],[2.21,.799,1.037],.395,.968);pin(1.927,.963,.865,.562,.65,1,false)}
        else pass('probe',[-.704,.044,.262],[.714,.039,.179],.551,.986);
      }else if(id===28){
        inspect(-S,1.752,0,.002,.478);inspect(S,1.724,0,.437,.881);
        pin(-S,.139,0,.867,.194,.963);pin(S,.149,0,.868,.57,1);
      }else if(id===29){
        const plan=bridge(root);plan.traverse(o=>{if(o.isMesh)o.material=glass(0x78d3dd,.456)});
        seat(plan,1.629,.168,.652);pin(0,.103,.751,.381,.659,1,false);
        frame(7.779,5.756,1.062,.357);gaze(1.16,.501,.536,.098);
      }else{
        const w=wing(root);
        travel(w,[0,.132,1.682],[0,0,0],.137,.615);
        pin(1.877,.972,.959,.614,.184,.639,false);
        const other=incisor(root,1.877);
        size(other,.934,.874,.826);travel(other,[1.87,-2.921,1.374],[1.87,-1.736,1.148],.638,.931);
        gaze(1.101,.59,-.112,.056,-.153,-.741);
      }break;
    }
    case 30:case 32:{
      const local=id===32;
      beats(local?'找到需要治疗的部位|按需要进行局部麻醉|等麻醉起效再确认感觉':'检查影响修复的炎症或龋坏|先完成相应处理|复评局部情况再进入修复');
      toothBefore();
      if(removable)archView();
      const x=anterior?(adhesive?1.835:.486):conventional?-1.639:removable?-2.224:inlay?.766:cap?-.516:.052;
      const y=anterior?2.061:removable?.18:.023,z=anterior?.981:removable?.721:1.038;
      const sore=ball(root,local?glass(0x29dfd2,.56):red,x,y,z,.338,.119,.124);
      if(!local){
        inspect(x,anterior?.313:removable?.75:1.777,z,.032,.417);
        pass('scaler',[x-.2,y+.127,z+.146],[x+.257,y+.011,z+.05],.331,.797,-.598,.613);
        grow(sore,.359,.829,'x',true);
      }else{
        pass('syringe',[x+.256,y+.091,z+.336],[x,y,z],.16,.667,-.784,anterior?1.855:.48);
        grow(sore,.372,.685,'x');
        pass('probe',[x-.153,y+.066,z+.095],[x+.118,y+.068,z+.057],.673,.963,-.491,.991);
      }
      pin(x,y,z+.193,.396,.034,.462,false);break;
    }
    case 31:case 135:{
      beats('对照邻牙选择明度|依次比较不同颜色的比色片|记录协调的色调，供制作时参考');
      if(inlay)segment(root,'onlay');else toothBefore();
      guideColor(.039,.966);
      pin(anterior?-1.811:-S,.97,1.199,.379,.117,.854,false);
      if(!anterior)gaze(.351,.824,.115,.211,-.359,.219);
      break;
    }
    case 33:{
      beats('先修整一侧支撑牙|再按同一方向修整另一侧|两端要能沿共同方向戴入',12);
      const g=segment(root,'gap',{detail:true});prepMotion(g.sides[0],-S,.027,.449);prepMotion(g.sides[1],S,.45,.879);
      for(const x of [-S,S])during(axis(x,1.446,0,2.31),.845,1);
      gaze(.814,.442,.716,.333);break;
    }
    case 34:{
      beats('找出被牙龈遮住的修复边缘|必要时轻轻排开龈缘|露出连续边界，便于记录');
      preparedRow();
      for(const x of conventional?[-S,S]:[0]){
        const pts=Array.from({length:32},(_,i)=>{
          const a=pi*(.026+.941*i/31);
          return film?[.839*cos(a),1.746+.194*sin(a),.439+.373*sin(a)]:[x+.797*cos(a),.086,.737*sin(a)];
        });
        const thread=pipe(root,0x16858e,pts,.036);
        run(t=>thread.geometry.setDrawRange(0,Math.floor(thread.geometry.index.count*ramp(t,.15,.82)/3)*3));
        if(x>=0){
          const instr=instrument(root,'pack');rotate(instr,film?.97:.66,0,-.334);
          run(t=>{const q=pts[Math.round(31*ramp(t,.15,.822))];instr.position.set(q[0],q[1]+.035,q[2]+.042);instr.visible=t>.076&&t<.839});
        }
      }
      if(!film)gaze(.64,.424,.477,.873);break;
    }
    case 36:{
      beats('记录预备过的一侧|核对另一排牙的形态|合牙记录上下牙的位置');
      preparedRow();bite({a:.217,paper:false,height:conventional?1.22:1.781});
      break;
    }
    case 37:case 38:case 39:case 42:{
      beats(id===37?'确认两端基牙的位置|对准后整体放入临时桥|临时保护，仍需检查边缘':
        id===38?'中间的假牙填补缺口|两端牙冠分别连接桥体|整体试放在基牙模型上':
        id===39?'取下过渡用的临时桥|对准两端，试戴正式桥|沿边缘检查是否完全就位':
        '先抛光接触区域|按共同方向将牙桥压稳|清除桥两端溢出的材料',11);
      frame(8.087,5.85,1.114,.331,.113);
      segment(root,'gap',{stumps:true});
      if(id===38){
        const whole=group(root);
        for(const x of [-S,S]){
          const side=molar(whole,x,'cap');
          travel(side,[x*1.5,0,0],[x,0,0],.119,.519);
          during(ball(whole,ceramic,x*.509,.928,0,.261,.327,.416),.488,1);
        }
        molar(whole,0,'cap');seat(whole,1.61,.544,.916);
      }else{
        const b=bridge(root,id===37);
        if(id===39){
          const temp=bridge(root,true);travel(temp,[0,0,0],[0,1.974,0],.049,.32);during(temp,0,.354);during(b,.372,1);
        }
        seat(b,1.673,id===37?.124:.383,.686);
        if(id===42){
          pass('polish',[-.409,3.407,.475],[.536,3.42,.599],.015,.357,-.22,.064);
          for(const x of [-S,S]){
            const s=ball(root,gold,x,.094,.83,.301,.061,.102);
            during(s,.677,.903);grow(s,.731,.934,'x',true);
            pass('scaler',[x-.331,.109,.884],[x+.31,.083,.852],.684,.985,-.227,.772);
          }
        }else trace(S,.691,.972);
      }break;
    }
    case 40:case 43:{
      beats(id===40?'查看假牙与牙龈接触处|检验桥下是否能通过清洁工具|一起确认外形和舒适度':
        '牙线从侧面进入桥底|贴着下方弧面轻轻移动|再清洁两边的连接处');
      done();
      if(id===43){
        const g=group(root);
        pipe(g,aqua,[[-.33,.872,-2.6],[-.246,.217,-1.18],[.036,.048,-.49],[.119,.065,.684],[.075,.339,1.486],[.476,.863,2.724]],.036);
        path(g,[[0,-.887,-.118,3.361],[.32,-.489,-.102,.296],[.661,.513,-.103,-.028],[.858,.814,.019,.23],[1,.83,.049,2.658]]);
        if(adhesive){g.scale.y=-1;run(()=>g.position.y+=1.86)}
      }
      interdental(.791,adhesive?1.811:.065,.395,id===43?.625:.116,.979);
      pin(0,adhesive?1.883:.05,1.034,.393,.083,.754,false);
      if(adhesive)gaze(1.31,1.653,-.03,-.48,.234,-.339);
      else gaze(.504,.12,.203,-.26,.507,-.336);break;
    }
    case 41:case 159:case 88:{
      beats(id===159?'核对上下前牙接触|模拟下颌前伸|检查滑动时有无干扰':
        id===88?'整副义齿就位后放入咬合纸|检查左右是否同时接触|根据印记调改不均匀处':
        '把咬合纸放到上下牙之间|合牙并轻轻滑动|张口后检查接触印记');
      if(id===88||fixed){
        const low=denture(root);if(fixed){shoe(root,satin,.094,.488,.141);for(const i of [2,5,9,12])size(fixture(root,teeth[i].x),.425).position.z=teeth[i].z}
        const up=denture(root);up.scale.y=-1;
        const paper=round(root,0x4f76ca,0,1.32,0,6.382,.039,5.72,.015);
        travel(paper,[7,1.308,0],[0,1.308,0],.015,.262);during(paper,.022,.79);
        run(t=>{up.position.y=3.414-.801*(ramp(t,.276,.48)-ramp(t,.713,.91));up.position.x=.226*sin(14*t)*ramp(t,.38,.59)});
        frame(7.962,5.471,1.45,.273,.339);for(const i of [4,12])pin(...archPoint(i,1.348),.226,.791,1);
      }else{done();bite()}
      break;
    }
    case 47:case 48:case 49:case 50:case 51:case 52:{
      beats(id===47?'先从背面看可利用的釉质|仅在空间不足时少量修整|尽量保留邻牙表面':
        id===48?'记录缺口和邻牙形态|扫描要覆盖邻牙背面|按需要安排临时过渡':
        id===49?'假牙补上缺失的牙|薄翼板在邻牙背面连接|检查两部分的连接关系':
        id===50?'把假牙和翼板一起试放|确认翼板是否贴紧|检查对面牙齿是否会碰到':
        id===51?'隔开唾液，保护粘接区域|处理邻牙背面|再处理翼板与牙接触的一面':
        '沿试戴方向压稳翼板|清理边缘多余粘接材料|确认牙线能通过');
      front(root,'gap',true);pin(1.963,.95,.865,.534,.012,.393,false);
      if(id===47){
        tool('cut',[[1.694,.582,.716],[1.659,1.37,.811],[2.144,1.363,.787]],.199,.864,-.582,1.317,.859);
        const line=pipe(root,0xf5d8a0,[[1.677,.54,.732],[1.687,1.357,.786],[2.166,1.361,.751]],.044);
        during(line,.623,1);
      }else if(id===48){
        pass('scan',[-1.668,.688,1.091],[2.223,.876,1.073],.04,.75,-.087,1.242);
        const q=pontic(root);travel(q,[0,-1.481,.78],[0,0,0],.688,.961);during(q,.689,1);
      }else if(id===51){
        round(root,aqua,0,.874,-.591,6.944,3.49,.08);
        pass('brush',[1.661,.52,.709],[2.308,1.325,.747],.111,.512,-.419,1.172);
        const plate=wing(root);plate.position.set(-2.051,-.29,1.158);
        during(plate,.501,1);
        pass('brush',[-.51,.355,1.703],[.21,.874,1.822],.51,.968,-.368,.932);
      }else{
        const g=group(root);pontic(g);const w=wing(g);
        if(id===49)travel(w,[1.116,-.49,1.414],[0,0,0],.121,.684);
        else travel(g,[0,-.317,1.902],[0,0,0],.052,.552);
        if(id===52){
          pass('scaler',[1.375,.897,.868],[2.384,1.053,.782],.478,.771,-.418,.894);floss(.987,.743,1,true);
        }else if(id===50){
          const opp=incisor(root,1.874);size(opp,.934,.808,.914);
          travel(opp,[1.859,-3.214,1.209],[1.859,-1.421,1.17],.563,.892);gaze(.953,.541,-.08,.013,.082,-.738);
        }else gaze(1.141,.925,-.214,.077,.127,-.608);
      }
      break;
    }


    // Partially and completely edentulous arches. Components in these scenes
    // share the same surveyed path and a common set of attachment positions.
    case 54:case 55:case 56:case 57:case 58:case 59:case 60:case 61:case 62:
    case 63:case 64:case 65:case 66:case 67:case 68:case 69:case 70:case 71:
    case 72:case 73:case 74:case 75:case 76:case 77:case 78:case 79:case 80:
    case 81:case 82:case 83:case 84:case 85:case 86:case 87:case 89:case 90:
    case 91:case 92:case 93:case 94:case 96:case 97:case 98:case 99:case 100:
    case 101:case 102:case 103:case 104:case 105:case 106:case 107:case 108:
    case 109:case 110:case 111:{
      archView(.867,.357);
      const sites=fixed?[1,4,8,11]:[2,9];
      const stageArch=(type=removable?'partial':'gum')=>arch(root,type);
      const atSite=(o,i,h=0,s=1)=>{o.position.set(...archPoint(i,h));return size(o,s)};
      const joint=(type='button',p=root)=>sites.map(i=>atSite(connector(p,type),i,.185,.627));
      const framework=(p=root,h=.513)=>{
        const g=group(p);
        pipe(g,metal,horseshoe(0,.982).slice(2,12),.136);
        for(let i of sites){const [x,y,z]=archPoint(i);
          rod(g,metal,x,.004,z,.206,.196,.236);rod(g,darkMetal,x,.132,z,.087,.091,.036)}
        g.position.y=h;return g;
      };
      const complete=(type='teeth',p=root)=>removable?partial(p,true):denture(p,type);
      const descend=(o,a=.14,b=.704,start=1.966,height=0)=>travel(o,[0,start,0],[0,height,0],a,b);
      const tabs=()=>{const tabs=guideColor(.276,.981);run(t=>{tabs.position.z+=1.427;tabs.position.y+=.207})};
      const high=(e=.424,y=.953)=>frame(7.998,6.109,y,e,.185,.209);
      const markArch=(i,a,b,c=gold,h=.283)=>pin(...archPoint(i,h),.431,a,b,true,c);
      const tryArch=(g,h=0)=>{path(g,[[.04,0,1.828,0],[.378,0,h,0],[.602,0,h,0],[.904,0,1.681,.172]]);return g};
      const transfer=(a=.1,b=.679)=>{
        const parts=joint('scan');parts.forEach((o,i)=>{
          const from=a+(b-a)*i/parts.length;
          run(t=>{o.visible=t>=from;o.position.y=.179+1.226*(1-ramp(t,from,from+.213))});
        });return parts;
      };
      const inspectArch=(a=0,b=.872,h=1.02)=>tool('mirror',[[-2.36,h,-.729],[-1.28,h,1.932],[1.56,h,1.647],[2.421,h,-.724]],a,b,-.37,-.152);
      const biteArch=(kind='rim',side=false)=>{
        const g=denture(root,kind),up=denture(root,kind);up.scale.y=-1;
        high(side?.28:.187,1.581);if(side)view.yaw=.774;
        if(multi)joint(fixed?'post':'button');
        return [g,up];
      };
      if(id===54||id===71||id===72||id===73||id===92){
        beats(id===54?'先数清保留的真牙|沿牙弓查看缺牙区域|检查可能承力的牙齿':
          id===71?'取下活动义齿|检查卡环旁的真牙|再检查牙床贴合处':
          id===72?'带上旧义齿作比较|移开旧义齿查看牙床|检查左右两侧的支撑条件':
          id===73?'检查发红或受压部位|让牙床先恢复稳定|复评后再决定取模时间':
          '先了解旧义齿的支撑|评估整排牙床和软组织|再讨论支撑区域与可用空间');
        stageArch();
        if([71,72,92].includes(id)){
          const old=complete();travel(old,[0,0,0],[0,2.78,-.55],.063,.386);during(old,0,.41);
        }
        if(id===73){
          const sore=ball(root,red,...archPoint(4,.154),.436,.119,.526);
          grow(sore,.214,.728,'z',true);
        }
        inspectArch(.236,.982,removable?1.109:.358);
        const pts=multi?sites:removable?[3,11,10]:[4,11];
        pts.forEach((i,j)=>markArch(i,.21+j*.115,.929,gold,removable&&i===10?1.063:.279));
        if(id===71||id===92)gaze(.681,.233,.539,1.062,.579,-.33);
        break;
      }
      if([55,59,62,74,75,76,77,97].includes(id)){
        beats(({55:'装有软材料的托盘就位|取出后得到余牙和牙床的形状|在模型上分析摘戴方向',
          59:'修整后再次记录形态|扫描余牙、支托和缺牙区|检查两侧是否都已记录',
          62:'末端缺牙时先放稳支架|在无牙支撑的末端加印模材料|同时记录黏膜受力时的形态',
          74:'试选能覆盖牙床的托盘|软印模材料贴合牙床|取出初印模，记录大致轮廓',
          75:'在初模型上标出边界|按牙床轮廓制作专用托盘|检查托盘覆盖范围与手柄',
          76:'个别托盘放到牙床上|沿边缘分段加入可塑材料|配合唇颊舌活动，确定边界',
          77:'将精细印模材料放入托盘|轻稳就位，记录活动边缘|取出终印模，查看细节',
          97:'连接定位部件|记录接口与牙床的位置关系|取出并检查位置是否完整'})[id]);
        const bed=stageArch();
        if(id===59){
          tool('scan',[[-2.474,1.266,-1.551],[-2.181,1.173,1.021],[.083,1.184,2.125],[2.161,1.033,1.139],[2.398,.542,-1.559]],.004,.99,-.051,.188,1.144);
          markArch(3,.295,.566);markArch(12,.762,.98);
        }else if(id===62){
          const g=partial(root);descend(g,.026,.344);
          const pad=ball(root,mint,2.488,.252,-.747,.631,.152,1.529);grow(pad,.347,.793,'z');markArch(13,.586,1);
          gaze(.437,.451,.626,1.124,.326,-.501);
        }else{
          if(id===97)transfer(.015,.313);
          const tray=group(root),material=id===77?0x65dac7:id===55?0xeabf86:0x7bcace;
          const layer=shoe(tray,material,.147,.693,.228);
          const holder=shoe(tray,[75,76,77].includes(id)?0x6eb3e0:satin,.462,.797,.148);
          const handle=round(tray,metal,0,.479,3.228,.523,.144,1.183);
          for(let j=0;j<14;j++)ball(tray,darkMetal,...archPoint(j,.602),.085,.013,.085);
          if(id===75){
            const edge=pipe(root,aqua,horseshoe(.101,1.144),.044);
            run(t=>edge.geometry.setDrawRange(0,3*Math.floor(edge.geometry.index.count*ramp(t,.031,.418)/3)));
            bed.traverse(o=>{if(o.isMesh)o.material=ivory});
            layer.visible=false;grow(tray,.371,.729,'x');travel(tray,[0,1.318,0],[0,.159,0],.728,.976);
          }else if(id===76){
            descend(tray,.014,.288);
            const border=pipe(tray,gold,horseshoe(.199,1.319),.106);
            run(t=>border.geometry.setDrawRange(0,3*Math.floor(border.geometry.index.count*ramp(t,.21,.859)/3)));
            const lip=pipe(root,skin,[[-1.974,.254,2.409],[0,.119,3.039],[1.939,.254,2.423]],.199);
            run(t=>{lip.visible=t>.449;lip.position.y=.16+.19*sin(22*t);lip.position.x=.133*sin(t*15)});
          }else{
            const level=removable?.493:id===97?.334:0;
            path(tray,[[id===97?.391:.018,0,2.04,0],[id===97?.565:.341,0,level,0],[.635,0,level,0],[.811,0,1.815,.266],[1,0,2.011,.498,-1.325,0,0]]);
            if(id===97)during(tray,.389,1);
            const record=shoe(tray,0x319e9e,-.064,.34,.057);during(record,.704,1);
            if(id===55){
              for(let i of [2,5,10])during(axis(...archPoint(i,.894),2.185),.781,1);
              for(let i of [0,1,2,5,6,7,8,9,10])during(ball(tray,0x996334,...archPoint(i,-.095),.316,.081,.34),.672,1);
            }
          }
          gaze(.819,.799,.477,id===76?1.087:.615,.275,-.238);
        }
        break;
      }
      if([56,57,58,60,61,63,64,65,66,67,68,69,70,87,89,90,91,100,101,102].includes(id)){
        beats(({56:'确定支托的位置|观察卡环怎样围住真牙|连接体把两侧连起来',
          57:'先评估拔牙后的缺口|模拟当天可用的过渡牙|愈合后需要重新检查贴合',
          58:'找到支托要放置的位置|按需要留出小凹槽|修整利于摘戴的引导面',
          60:'根据印模制作工作模型|在模型上制作连接支架|让支架对准各个支撑点',
          61:'单独拿出金属支架试戴|沿指定方向放入|逐处检查支托与卡环',
          63:'记录上下牙关系|与余牙比色|为缺失位置选配人工牙',
          64:'在支架上试排缺少的牙|试放后观察牙齿排列|说话、合牙时反馈感受',
          65:'核对蜡型和试排牙的位置|将确认的排列转到正式基托|修整并抛光基托边缘',
          66:'沿摘戴方向戴入成品|检查基托下有没有压痛|再检查咬合接触',
          67:'双侧对准，沿共同方向戴入|轻轻按稳，避免用牙强咬|双侧平稳取出',
          68:'先将活动义齿摘下|单独刷洗基托和卡环|再刷卡环旁边的真牙',
          69:'先从小块软食开始|缓慢咀嚼，避免单侧用力|配合短句练习说话',
          70:'告诉医生压痛的位置|示意咬合时一侧翘动|医生核查压点并调改',
          87:'先看义齿贴着牙床的内面|涂检查材料后再戴入|核对受压区域，必要时调整',
          89:'沿医生教的方向放入|让基托贴合牙床|松开边缘后平稳取下',
          90:'夜间按医嘱取下义齿|轻柔清洁牙床和舌面|假牙单独清洁、妥善存放',
          91:'检查基托与牙床的贴合|观察牙床变化留下的间隙|必要时在基托内面加衬',
          100:'假牙内侧与附件对准|在正确方向上按稳|检查松紧，练习取下',
          101:'先让两侧附件就位|看基托是否压迫牙床|再检查两边咬合',
          102:'对准接口，平稳取下|分开刷洗义齿内面|再清洁牙床上的附件'})[id]);
        const bed=stageArch();if(over)joint();
        if(id===58){
          const [x,y,z]=archPoint(5,.898);
          markArch(5,0,.986,gold,.948);
          tool('cut',[[x+.302,y,z+.294],[x+.201,y-.117,z+.316],[x+.379,y-.37,z+.231]],.111,.849,-.218,.195,.866);
          grow(ball(root,0xc79f6b,x+.233,y-.073,z+.315,.132,.063,.099),.328,.692,'x');
          gaze(.274,.494,.933,.64,-.15,-.775);break;
        }
        if(id===60)bed.traverse(o=>{if(o.isMesh)o.material=ivory});
        const g=[56,60,61].includes(id)?partial(root):complete(id===65?'wax':'teeth');
        if(id===56||id===60||id===61){
          descend(g,.029,id===61?.56:.442);
          markArch(5,.218,.713,gold,.964);markArch(2,.433,.893,mint,.766);
          if(id===61)pass('probe',[-1.598,.564,1.68],[-2.086,.441,1.62],.528,.986);
          gaze(.907,.323,.532,1.072,-.317,.439);
        }else if([67,89,100].includes(id)){
          tryArch(g);high(.47,1.096);
          const loc=over?sites:[2,10];for(const pt of loc)markArch(pt,.226,.639,mint,1.13);
        }else if(id===68||id===90||id===102){
          travel(g,[0,0,0],[.21,2.34,-.617],.008,.357);
          run(t=>g.rotation.x=-.817*ramp(t,.234,.481));
          const o=brushTeeth(0,.287,.659,1.985,.64);
          run(t=>{o.position.x+=removable?1.076:.343;o.position.z+=.244});
          const q=brushTeeth(0,.659,1,removable?.428:.126,removable?2.07:over?1.871:2.24);
          run(t=>{q.position.x+=removable?-1.709:over?1.705:0});
          high(.377,1.66);
        }else if(id===57){
          // A provisional acrylic saddle is planned before extraction.
          const existing=atSite(molar(root,0,'tooth',ivory,false),4,0,.417);
          markArch(4,.025,.347,gold,.93);during(existing,0,.352);
          g.traverse(o=>{if(o.isMesh&&o.material===metal)o.material=mat(0xf2ae9f,.393)});
          during(g,.361,1);descend(g,.38,.814,2.47);
          gaze(.696,.471,.986,.589,.763,-.458);
          markArch(4,.786,1,mint,1.076);
        }else if(id===65){
          bed.visible=false;
          during(g,0,.555);const result=complete();during(result,.555,1);
          if(removable)g.traverse(o=>{if(o.isMesh&&o.material===ceramic)o.material=ivory});
          pass('polish',[-1.379,.34,removable?1.711:2.554],[1.877,.382,removable?1.387:2.212],.541,.992,-.57,.87);
          gaze(.278,.336,1.075,.401,.819,-.61);
        }else if(id===69){
          high(.371,1.429);
          const opposite=denture(root);opposite.scale.y=-1;
          const food=group(root);
          for(const i of [4,11])ball(food,0xe8b35f,...archPoint(i,removable?1.112:1.358),.335,.217,.279);
          run(t=>{const u=sin(t*tau*2.349)**2;opposite.position.y=(removable?2.409:2.68)+u*.72;
            food.visible=t<.792;food.children.forEach(o=>o.scale.y=.029+.176*u);
            g.position.z=t>.802?.083*sin(38*t):0});
        }else if(id===70){
          markArch(removable?12:5,.125,1,red,.266);
          run(t=>g.rotation.z=.076*sin(t*23)*ramp(t,.24,.478)*(1-ramp(t,.681,.822)));
          travel(g,[0,0,0],[0,1.566,0],.671,.871);
          pass('probe',[2.112,.442,-.229],[2.549,.225,-.633],.746,1);
          high(.343,.85);
        }else if(id===87||id===91){
          const coat=shoe(g,id===87?0x79e1d0:0xfedaca,-.033,.499,.096);
          grow(coat,.191,.583,'x');
          path(g,[[.01,0,1.823,-.072,-1.276],[.476,0,1.66,0,-.44],[.727,0,.023,0,0],[.969,0,id===87?.672:0,0,0]]);
          if(id===87)markArch(4,.751,1,red,.331);
          high(.415,1.028);
        }else if(id===63){
          const index=shoe(root,mint,1.137,.476,.071);
          during(index,0,.39);travel(index,[0,1.776,0],[0,1.041,0],.033,.25);
          tabs();high(.45,.711);
        }else{
          descend(g,.021,.455);high(.523,.908);
          if(id===64){
            markArch(3,.181,.574,gold,1.203);markArch(12,.47,.895,mint,1.163);
            gaze(1.058,.81,.812,.295,-.646,.385);
          }else{
            markArch(5,.354,.708,red,.27);
            const paper=round(root,blue,0,1.34,0,5.84,.055,1.576);
            travel(paper,[6,1.27,0],[0,removable?1.038:1.34,0],.542,.814);
            const up=denture(root);up.scale.y=-1;travel(up,[0,4.468,0],[0,removable?2.365:2.69,0],.691,.942);during(up,.673,1);
          }
        }break;
      }


      if(id>=78&&id<=86){
        beats(({78:'根据终印模制作模型|在模型上放稳底板|加上蜡堤，供下一步记录',
          79:'蜡堤暂时代替缺失的牙|从侧面检查嘴唇支撑|标记中线，调整牙列平面',
          80:'上下蜡堤分别放稳|自然合嘴，观察下脸高度|反复调整蜡堤高度',
          81:'引导下颌到稳定位置|重复轻轻合拢|记录上下颌的相对位置',
          82:'固定已经记录的位置|把上下模型装到咬合架|在口外模拟张合',
          83:'先比较人工牙的颜色|结合牙床选择大小和形状|预览前牙的排列',
          84:'把人工牙放到蜡基托上|从前牙到两侧逐个定位|观察整排牙的弧度',
          85:'先试戴排在蜡上的人工牙|合牙观察露牙量|试着说话，反馈是否自然',
          86:'在两排试牙之间放咬合纸|轻轻合牙，检查两侧|根据印记调整试排位置'})[id]);
        if(id===78||id===83||id===84){
          const base=stageArch();if(over)joint();
          if(id===78){
            base.traverse(o=>{if(o.isMesh)o.material=ivory});
            descend(denture(root,'base'),.03,.49);
            descend(shoe(root,0xec7580,.734,.466,.425,.31),.447,.904);
            high(.53,.856);
          }else{
            denture(root,'base');
            const row=dentition(root);
            row.children.forEach((obj,i)=>{
              const start=(id===83?.527:.032)+(i%7)*(id===83?.036:.096);
              run(t=>{obj.visible=t>start;obj.position.y=.344+1.535*(1-ramp(t,start,start+.196))});
            });
            if(id===83){tabs();high(.472,.856)}
            else gaze(.868,.766,.487,.944);
          }
        }else{
          const isWax=id>=85;
          const [lo,up]=biteArch(isWax?'wax':'rim',id===79||id===81);
          const close=isWax?2.662:2.187;up.position.y=close+.74;
          run(t=>{
            const n=id===80||id===81||id===85?2:1;
            const u=.5-.5*cos(t*tau*n);
            up.position.y=close+(1-u)*(isWax?.67:.916);
            if(id===81)lo.position.z=.416*(1-ramp(t,.08,.77))*(1-u);
            if(id===85)lo.position.x=.084*sin(t*21);
          });
          if(id===79){
            const lip=pipe(root,mat(0xce6369,.38),[[-2.554,1.518,1.819],[-1.283,1.326,2.775],[0,1.5,2.849],[1.31,1.32,2.772],[2.512,1.569,1.892]],.131);
            during(lip,.12,.679);
            during(axis(0,1.29,2.768,2.982),.581,1);
            during(axis(0,1.101,2.785,5.642,false),.702,1);
            run(t=>view.yaw=blend(1.24,.086,ramp(t,.179,.876)));
          }
          if(id===82){
            const stand=group(root);
            for(const i of [-1,1]){rod(stand,metal,i*2.821,1.252,-2.341,.117,.117,4.641);
              ball(stand,satin,i*2.821,2.756,-2.34,.268)}
            round(stand,satin,0,-.283,0,6.997,.258,5.779);
            round(stand,metal,0,3.506,0,6.804,.156,5.613);
            travel(stand,[0,0,-6],[0,0,0],.121,.627);during(stand,.093,1);
            frame(9.626,6.87,1.466,.237,.571);
            run(t=>up.rotation.x=-.19*ramp(t,.666,.914));
          }
          if(id===81||id===86){
            const layer=shoe(root,id===81?mint:blue,close/2,.472,.027);
            during(layer,.149,.816);
            travel(layer,[0,.279,3.585],[0,0,0],.148,.367);
            if(id===86)for(const pt of [4,11])markArch(pt,.744,1,red,1.339);
          }
        }break;
      }
      // Full-arch planning, attachment selection and passive fit.
      beats(({93:'观察两个独立附件|也可用连接杆连接两处接口|比较摘戴和清洁所需的空间',
        94:'先模拟未来整排牙的位置|对照牙列标出支撑区域|下方点位仅为示例',
        96:'查看连接处的牙龈|试放连接件|复核露出的高度和可用空间',
        98:'对准两处接口试放连接杆|确认能够自然就位|检查下方的清洁空间',
        99:'先放好试过的连接杆|在其上方再次排牙|检查排列与咬合空间',
        103:'查看多个接口的位置|比较整排相连的设计|也可按条件分段制作',
        104:'分别接好定位杆|同时记录多个接口的关系|复核相对位置是否准确',
        105:'将底板稳定地连接在接口上|在底板上加蜡堤|用来记录上下颌关系',
        106:'逐个核对接口|试放整体支架|按设计也可试戴树脂样牙',
        107:'放入整排试用牙|观察微笑时的牙列|试试桥下能否通过清洁工具',
        108:'按确认的位置加工支架|完成整排牙和人工牙龈|再修整抛光',
        109:'先清洁每个连接处|将所有接口同时对准|整体试合，检查有无翘动',
        110:'以螺丝固定为例|医生依次紧固连接部位|封闭通道，复核咬合',
        111:'先找桥体下方的间隙|逐段清洁每处连接|最后检查最里面的盲区'})[id]);
      stageArch();
      const barOver=(h=.538)=>{
        const o=group(root,0,h);pipe(o,metal,[[-1.72,0,1.676],[-.793,0,2.116],[0,0,2.208],[.791,0,2.114],[1.722,0,1.676]],.123);
        for(let i of sites)rod(o,metal,teeth[i].x,-.059,teeth[i].z,.204,.175,.306);
        return o;
      };
      const fixedTeeth=()=>{
        const g=group(root);framework(g,.691);shoe(g,0xe48b8b,.835,.589,.206);
        dentition(g).position.y=.926;
        return g;
      };
      if(id===94){
        const row=dentition(root);row.position.y=.201;
        run(t=>row.position.y=.221+1.916*ramp(t,.297,.731));
        sites.forEach((j,i)=>{
          const [x,,z]=archPoint(j);markArch(j,.276+i*.093,.994,mint,.239);
          during(axis(x,1.348,z,2.175),.426+i*.057,1);
        });
        gaze(.501,1.052,.898,.442,.513,-.264);
      }else if(id===104){
        transfer(.026,.51);
        const brace=pipe(root,resin,sites.map(i=>archPoint(i,.698)).sort((a,b)=>a[0]-b[0]),.084);
        grow(brace,.592,.924,'x');during(brace,.571,1);
        sites.forEach((j,i)=>markArch(j,.654+i*.063,1,mint,1.028));
      }else if(over){
        const attaches=joint('button');
        if(id===96){
          attaches.forEach((o,i)=>travel(o,[o.position.x,1.574,o.position.z],o.position.toArray(),.174+i*.189,.504+i*.189));
          pass('probe',[1.529,.316,1.876],[1.819,.34,1.644],.662,.996);
          gaze(.863,.352,.83,.28,.313,-.333);
        }else{
          if(id===93)attaches.forEach(o=>during(o,0,.502));
          const rail=barOver();
          if(id===93){during(rail,.501,1);descend(rail,.506,.841,1.691,.538)}
          else if(id===98){descend(rail,.084,.538,1.832,.541);interdental(0,.321,2.313,.544,1)}
          else{const row=denture(root,'wax');descend(row,.194,.702,2.278,.42)}
          high(.428,.713);gaze(.748,.681,.684,.187,.37,-.251);
        }
      }else{
        joint('post');
        if(id===103||id===106){
          const bar=framework();descend(bar,.073,.539,1.753,.706);
          if(id===106){const sample=fixedTeeth();descend(sample,.629,.958,1.71,0);during(sample,.62,1);during(bar,0,.641)}
          else{
            const whole=fixedTeeth();during(whole,.203,1);
            const split=round(root,0xbcdbe0,0,1.328,2.168,.057,1.243,1.339);
            during(split,.678,1);
            const port=whole.children[2].children.slice(0,7);
            run(t=>port.forEach((q,i)=>q.position.x=teeth[i].x-.302*ramp(t,.673,.944)));
          }
          gaze(.821,.752,.943,.529);
        }else if(id===105){
          descend(shoe(root,satin,.708,.518,.15),.014,.435);
          const wax=shoe(root,0xf08d92,1.158,.466,.378,.345);during(wax,.408,1);descend(wax,.427,.864);
          high(.593,.944);
        }else{
          const archBridge=fixedTeeth();high(.34,1.255);
          if(id===108){
            during(archBridge.children[1],.233,1);during(archBridge.children[2],.411,1);
            pass('polish',[-1.967,1.593,1.779],[1.926,1.593,1.928],.454,.984,-.334,.886);
          }else if(id===109){
            tool('swab',sites.map(i=>archPoint(i,.856)),0,.521);
            during(archBridge,.517,1);descend(archBridge,.52,.868,1.966);
            for(const i of sites)markArch(i,.745,1,mint,.584);
          }else if(id===110){
            high(.888,1.084);seconds=12;
            for(const [j,i] of sites.entries()){
              const hole=archPoint(i,teeth[i].i>2?1.765:1.839),a=j*.213;
              const driver=pass('driver',hole,hole,a,a+.225,.004,.073,.851);
              run(t=>driver.rotation.y=-tau*ramp(t,a+.037,a+.175));
              during(ball(root,dark,...hole,.118,.061,.118),0,a+.194);
              during(ball(root,light,...hole,.143,.062,.143),a+.194,1);
            }
          }else{
            if(id===107){descend(archBridge,.022,.447);interdental(.128,.42,2.481,.492,1)}
            else{
              const cleaner=instrument(root,'inter');
              path(cleaner,[[0,-2.433,.403,.319,0,-2.941],[.327,-1.197,.397,2.154,0,-2.201],[.648,1.157,.409,2.132,0,-.796],[.97,2.448,.414,.129,0,-.095]]);
              run(t=>{view.yaw=blend(-.894,.997,ramp(t,.043,.949));view.elev=.121+.467*ramp(t,.754,1);cleaner.position.y+=.053*sin(44*t)});
              markArch(11,.744,1,gold,.472);
            }
          }
        }
      }
      break;
    }


    // Localized tooth repair. Compare the actual volumes occupied by a core,
    // a limited inlay, a cusp-covering onlay, a veneer and a composite edge.
    case 130:case 131:case 133:case 134:case 136:case 138:case 139:case 140:case 142:case 161:case 164:case 166:case 168:{
      beats(({130:'逐处观察缺损边缘|检查剩余牙尖厚度|特别留意薄弱或有裂纹处',
        131:'先看牙尖之间的缺损|嵌体修复牙尖之间的部分|高嵌体还会覆盖薄弱的牙尖',
        133:'沿缺损边界修整|调整内部形态和戴入方向|检查能否顺利放入修复体',
        134:'先辨认需要保护的牙尖|修整薄弱牙尖，留出厚度|让高嵌体覆盖修整后的区域',
        136:'加工期间按需要保护牙齿|用临时材料封住缺损|等正式嵌体完成后再取出',
        138:'先取出临时封闭材料|将定制的嵌体试放到位|检查边缘与邻接是否合适',
        139:'隔开唾液，保持清洁|按材料要求准备牙面|在口外处理嵌体的内面',
        140:'将嵌体按试戴方向放入|确认已经放到底并保持稳定|根据材料要求使粘接剂固化',
        142:'找出偏高的接触点|根据咬合适当调磨|用抛光器械恢复表面光滑度',
        161:'观察牙壁和缺损范围|看牙尖是否还足够坚固|条件合适才选择直接充填',
        164:'侧壁缺损时，先围上成形片|小楔子帮助贴紧牙龈一侧|预留牙线能够通过的接触形态',
        166:'将树脂分次放入缺损|补回缺失的侧壁|塑出咬合面的尖和沟',
        168:'取出成形片和小楔子|检查新修补的牙面轮廓|用牙线确认邻面接触'})[id]);
      const wide=[138,139,140,142].includes(id);
      const base=segment(root,wide?'onlay':'cavity');
      frame(6.613,4.714,.863,.852,.207);
      if([130,161].includes(id)){
        inspect(0,1.678,.083,.023,.491);
        for(const sign of [-1,1])pin(sign*.548,1.854,.417,.302,sign>0?.382:.131,.738);
        if(id===130){
          const line=pipe(root,0xba7956,[[-.718,1.774,.374],[-.537,1.806,.51],[-.635,1.692,.694],[-.536,1.461,.819]],.022);
          during(line,.519,1);pass('probe',[-.522,1.866,.48],[-.681,1.701,.698],.392,.894,-.234,.529);
        }else{const patch=filling(root);during(patch,.529,1);seat(patch,.889,.555,.941)}
        gaze(.822,.997,.482,1.102);break;
      }
      if([131,133,134].includes(id)){
        const upper=id!==133;
        if(id!==131){
          tool('cut',id===134?[[-.602,1.765,.672],[-.61,1.42,.205],[-.697,1.298,.483]]:
            [[-.31,1.201,.098],[-.124,1.048,.264],[.302,1.24,.185],[.269,1.336,-.207]],.069,.641,-.176,.1,.824);
          if(!upper)during(axis(0,2.017,0,1.546),.394,.799);
        }else{
          const inlay=filling(root);seat(inlay,.896,.162,.392);
          during(inlay,.158,.529);
        }
        if(upper){
          const replacement=molar(root,0,'onlay');
          const src=base.tooth.shell.geometry,attr=src.attributes.position,orig=attr.array.slice();
          const dest=replacement.shell.geometry.attributes.position.array;
          replacement.visible=false;
          run(t=>{const u=ramp(t,id===134?.256:.504,.652);
            for(let i=1;i<attr.array.length;i+=3)attr.array[i]=blend(orig[i],dest[i],u);
            attr.needsUpdate=true;src.computeVertexNormals()});
        }
        const piece=filling(root,upper);during(piece,.642,1);seat(piece,1.239,.656,.948);
        pin(upper?-.584:0,upper?1.833:1.667,upper?.391:.023,.368,.753,1);
        gaze(1.198,1.085,.529,.939);break;
      }
      if([136,138,139,140,142,166].includes(id)){
        const item=filling(root,wide,id===136?mat(0xf5c78c):resin);
        if(id===136||id===166){
          run(t=>{
            const u=.51*ramp(t,.158,.407)+.49*ramp(t,.44,.725);
            item.scale.y=max(.001,u);item.position.y=.964*(1-u);item.visible=t>.148;
          });
          tool('pack',[[.098,1.118,.04],[-.229,1.344,.158],[.164,1.611,.044]],.006,.803,-.271,.256);
          if(id===166)pass('probe',[-.294,1.703,.117],[.267,1.658,-.073],.714,.993);
        }else if(id===138){
          const temp=filling(root,true,ivory);
          travel(temp,[0,0,0],[0,1.432,0],.064,.354);during(temp,0,.363);
          during(item,.378,1);seat(item,1.219,.383,.679);
          pass('probe',[-.749,1.659,.325],[.369,1.653,.204],.644,.974);
        }else if(id===139){
          const dam=round(root,rubber,0,.437,0,6.49,.056,2.744);
          grow(dam,.008,.316,'x');
          pass('brush',[-.287,1.057,.078],[.274,1.21,.237],.159,.538,-.267);
          item.rotation.z=pi;item.position.set(1.732,3.515,1.037);
          during(item,.526,1);
          pass('brush',[1.634,2.466,1.114],[2.066,2.404,1.172],.551,.978,-.467);
          gaze(.968,1.466,.92,.423);
        }else if(id===140){
          seat(item,1.216,.068,.451);
          pass('pack',[-.027,1.528,.136],[.054,1.569,.121],.386,.633);
          pass('light',[-.412,1.836,.433],[.261,1.772,.18],.623,.988,-.187,.197);
        }else{
          const spot=ball(root,blue,-.548,1.83,.443,.14,.044,.127);
          grow(spot,.253,.551,'x',true);
          pass('cut',[-.465,1.787,.493],[-.654,1.801,.413],.112,.596,-.215);
          pass('polish',[-.552,1.785,.452],[.277,1.579,.174],.589,.997,-.148);
        }break;
      }
      if(id===168)filling(root);
      const band=pipe(root,metal,[[-.715,.21,-.846],[-1.003,.21,-.505],[-1.059,.21,.021],[-.982,.21,.684],[-.673,.21,.941]],.032);
      const sheet=surface(root,mat(silver,.329,.76),36,7,(u,y)=>{
        const a=2.113+u*2.126;
        return [1.052*cos(a),.134+y*1.759,.994*sin(a)];
      },false);
      const wedge=bar(root,gold,[-1.028,.16,-.21],[-1.038,.18,1.502],.047,.139);
      const insert=id===164;
      for(const o of [band,sheet])run(t=>{const u=insert?1-ramp(t,.027,.424):ramp(t,.15,.467);o.position.y=2.062*u;o.visible=u<.998});
      run(t=>{const u=insert?1-ramp(t,.413,.728):ramp(t,.021,.222);wedge.position.z=1.946*u;wedge.visible=u<.999});
      if(!insert)floss(-1.032,.612,1);
      pin(-1.043,.307,.838,.246,.421,.809,false);
      gaze(.892,.686,.556,.729,-.158,-.674);break;
    }
    case 143:case 144:case 145:case 146:case 147:case 148:case 149:case 150:case 152:
    case 153:case 154:case 155:case 156:case 157:case 158:case 162:case 165:case 167:
    case 170:case 171:case 172:case 173:case 174:case 175:{
      beats(({143:'先指出自己在意的地方|观察牙齿形态、比例与颜色|拍照留下原始记录',
        144:'检查牙釉质与牙龈|模拟上下前牙闭合|确认修补区域会不会受力过大',
        145:'牙色改变先找原因|小缺角可评估树脂修复|较大范围改变才讨论贴面',
        146:'先确定面部中线|比较前牙宽度|沿微笑曲线确认切端长度',
        147:'把设计转成临时模拟外形|放回牙面直观看长度和弧度|再根据反馈修改设计',
        148:'先观察自己的牙齿底色|试着覆盖较透的瓷片|比较遮色效果，再商定材料',
        149:'按设计确定需要修整的范围|沿唇侧表面少量修整|留出薄瓷片的位置，尽量保留釉质',
        150:'需要时用临时片保护牙面|对准牙面放上临时片|试用长度和形态',
        152:'清洁准备好的牙面|对准边缘逐片试放|检查贴合与排列',
        153:'在瓷片内侧放试色糊剂|翻回正确方向贴到牙面|与邻牙对比，确认预期颜色',
        154:'取下试戴的瓷片|清洁内面，去掉试色材料|按瓷材料要求处理粘接面',
        155:'隔开唾液和邻牙|清洁准备粘接的牙面|按要求处理牙面，避免污染',
        156:'先辨认每片的方向|按试戴时确认的顺序靠近|稳稳贴合，核对边缘',
        157:'保持贴面在正确位置|先做初步固定|清掉边缘挤出的树脂',
        158:'从不同方向充分照光|检查交界有无多余材料|抛光边缘，恢复光滑过渡',
        162:'找准待修补的牙|放置隔湿材料|让唾液离开修补区域',
        165:'先清洁待修补的表面|按需要处理粘接区域|薄薄涂布粘接材料',
        167:'放好并塑形这一层树脂|蓝光照向树脂，使它变硬|分层重复，再检查外形',
        170:'先看缺角的大小|模拟能用树脂补回的部分|比较与旁边牙的长度',
        171:'清洁缺角周围|必要时修顺缺损边缘|尽可能保留自己的牙釉质',
        172:'用透明成形片隔开邻牙|先恢复牙齿背面|建立邻面轮廓，再取走薄片',
        173:'从已恢复的背面向外添加|分层塑造前牙正面|把切端长度和弧度补回来',
        174:'修顺树脂边缘|对照邻牙看切端长度|再试着微笑和发音',
        175:'仔细抛光修补区|检查表面和交界|日常避免用前牙咬冰块等硬物'})[id]);
      const base=anterior?front(root,comp?'chip':id<=149?'dark':'prep'):segment(root,'cavity');
      const put=(p,c=ceramic)=>{
        const g=group(p,0,1.96);g.scale.y=-1;veneer(g,c);return g;
      };
      const fit=(g,a=.147,b=.679,d=1.772)=>travel(g,[0,1.827,d,.14,.199,-.04],[0,1.96,0,0,0,0],a,b);
      const dam=()=>{
        const sheet=group(root);
        if(anterior){
          for(const s of [-1,1])round(sheet,rubber,s*2.264,1.031,1.194,2.57,3.017,.076);
          for(const y of [-.554,2.524])round(sheet,rubber,0,y,1.194,6.972,.873,.076);
        }else{
          for(const s of [-1,1])round(sheet,rubber,s*2.232,1.859,0,2.523,.056,3.633);
          for(const s of [-1,1])round(sheet,rubber,0,1.859,s*1.391,6.976,.056,.938);
          const clamp=ring(sheet,metal,0,1.892,0,1.027,.042);
          clamp.scale.z=.946;
        }
        grow(sheet,.134,.499,anterior?'y':'x');
        return sheet;
      };
      const faceAction=(type,a,b)=>tool(type,[[-.517,.376,.671],[.047,1.48,.883],[.516,.793,.728]],a,b,-.563,1.169);
      const edgeAction=(type,a,b)=>pass(type,[.328,.061,.433],[.807,.181,.414],a,b,-.747,1.053);
      if(id===143){
        pin(comp?.554:0,comp?.108:.871,.923,comp?.335:.655,.024,.738,false);
        const lens=group(root);
        round(lens,dark,0,0,0,2.793,1.523,.418,.172);
        for(let i=0;i<5;i++)rotate(rod(lens,i%2?satin:darkMetal,0,0,-.114-.122*i,.631,.622,.12),pi/2);
        round(lens,steel,-.22,0,.218,1.514,.996,.056);
        round(lens,0xdaf6f5,-.22,0,.254,1.41,.896,.038);
        for(let i of [-1,0,1]){const tooth=incisor(lens,i*.391-.226);size(tooth,.174,-.202,.067);tooth.position.set(i*.394-.219,.227,.301)}
        ball(lens,silver,1.006,.228,.229,.124);
        travel(lens,[-4.771,-.193,2.068],[-1.343,.628,2.046],.388,.761);
        const flash=node(root,new T.PointLight(0xfaffff,0,5),-.251,1.842,1.384);
        run(t=>flash.intensity=21*gauss((t-.802)/.017));break;
      }
      if(id===144){
        pass('mirror',[-.546,.018,.961],[.615,1.211,1.127],.019,.483,.542,.31);
        const lower=group(root);
        for(let i of [-1.893,0,1.893])size(incisor(lower,i),.936,.859,.865);
        travel(lower,[0,-3.418,-.649],[0,-1.659,-.511],.372,.809);
        gaze(.881,.469,.184,-.063,-.38,.576);
        pin(comp?.575:0,.063,.631,.28,.506,1,false);break;
      }
      if(id===145){
        const chipped=front(root,'chip');
        during(base,0,.336);during(chipped,.337,1);
        const fill=chip(root);during(fill,.366,.693);grow(fill,.366,.536,'x');
        const sample=put(root);during(sample,.698,1);fit(sample,.704,.974);
        break;
      }
      if(id===146||id===147||id===148||id===150||id===152||id===156){
        if(id===146){
          grow(axis(-.956,.914,1.036,3.216),.012,.273);
          grow(axis(0,1.044,.967,1.849,false),.273,.536,'y');
          const line=pipe(root,aqua,[[-3,.114,.588],[-1.419,-.094,.811],[0,-.155,.861],[1.499,-.049,.738],[3,.182,.618]],.034);
          grow(line,.529,.919,'x');
        }else{
          const m=id===148?glass(0xfffaf1,.399):id===150?ivory:id===147?mat(0xfff0d3):ceramic;
          const q=put(root,m);
          if(id===152)faceAction('swab',0,.321);
          fit(q,id===152?.35:.138,id===148?.439:.677);
          if(id===152)during(q,.335,1);
          if(id===148){run(t=>m.opacity=.321+.626*ramp(t,.482,.839));guideColor(.615,.985,true)}
          if(id===156)faceAction('pack',.646,.991);
          if(id===147||id===150||id===152)pin(.262,.024,.591,.267,.688,.985,false);
          gaze(1.166,.862,-.06,.118,id===150?.989:1.16,-.102);
        }break;
      }
      if(id===149){
        const src=base.tooth.shell.geometry,xyz=src.attributes.position,orig=xyz.array.slice(),tint=src.attributes.color, originalColor=tint.array.slice();
        const probe=faceAction('cut',.063,.789);
        run(t=>{
          const r=ramp(t,.147,.711);
          for(let i=0;i<xyz.count;i++){
            const u=ramp(r,.215*(orig[i*3]+1),.215*(orig[i*3]+1)+.528)*ramp(orig[i*3+2],.051,.465);
            xyz.setZ(i,orig[i*3+2]-.116*u);
            tint.setXYZ(i,blend(originalColor[3*i],.783,u),blend(originalColor[3*i+1],.542,u),blend(originalColor[3*i+2],.321,u));
          }
          xyz.needsUpdate=tint.needsUpdate=true;src.computeVertexNormals();
          probe.position.x=blend(-.746,.732,r);
        });
        const sheet=put(root,glass(0xc2f5f3,.584));during(sheet,.711,1);fit(sheet,.711,.977,1.12);
        gaze(1.21,1.151,-.051,.121,.283,1.178);break;
      }
      if(id===153||id===154){
        const plate=put(root);plate.rotation.order='YXZ';
        const drop=ball(plate,0xffdb99,0,.926,.491,.604,.739,.117);
        const a=[0,1.96,0,0,0,0],b=[-.16,1.965,2.126,0,-pi,0];
        if(id===153){
          path(plate,[[0,...b],[.348,...b],[.651,0,1.971,1.166,0,0,0],[.78,...a]]);
          grow(drop,.054,.274,'x');during(drop,0,.764);
          pass('brush',[-.334,.587,1.695],[.13,1.253,1.71],.023,.351,-.447,.923);
          guideColor(.758,1,true);
        }else{
          path(plate,[[0,...a],[.233,0,1.971,1.311,0,0,0],[.441,...b]]);
          grow(drop,.419,.688,'x',true);during(drop,.308,.711);
          pass('swab',[-.523,.569,1.671],[.228,1.287,1.704],.357,.638,-.415,.929);
          pass('brush',[.336,.671,1.691],[-.359,1.287,1.659],.646,.979,-.465,.957);
        }
        gaze(1.126,1.037,.071,-.126,.291,-.254);break;
      }
      if(id===155||id===162){
        dam();if(id===155)faceAction('brush',.391,.981);
        if(anterior)pin(comp?.53:0,comp?.169:1.07,.937,.388,.389,.963,false);
        else{pin(0,1.894,0,.581,.388,.952);gaze(.769,.986,.567,1.227)}
        break;
      }
      if(id===157||id===158){
        put(root);const excess=pipe(root,0xffbe82,[[-.782,1.709,.633],[-.162,1.932,.839],[.627,1.829,.69],[.889,1.224,.55]],.042);
        during(excess,0,id===157?.798:.086);
        faceAction('light',.066,id===157?.487:.581);
        if(id===157)pass('scaler',[-.648,1.818,.658],[.816,1.472,.587],.424,.968,-.446,1.041);
        else pass('polish',[.624,1.652,.806],[.777,.083,.399],.594,.994,-.33,1.073);
        gaze(.898,1.114,.037,-.068,-.148,.733);break;
      }
      if(id===165||id===167){
        if(id===165){
          if(comp){edgeAction('swab',.046,.412);edgeAction('brush',.423,.97)}
          else{pass('swab',[-.298,1.172,.021],[.284,1.116,0],.028,.406);pass('brush',[.222,1.169,.172],[-.233,1.084,.047],.433,.981);gaze(.717,.877,.573,1.059)}
        }else{
          const item=comp?chip(root):filling(root);
          run(t=>{
            const r=.532+.468*ramp(t,.46,.633);
            if(comp)item.scale.z=r;
            else{item.scale.y=r;item.position.y=.961*(1-r)}
          });
          if(comp){edgeAction('light',.014,.439);edgeAction('light',.499,.91)}
          else{
            pass('light',[.111,1.646,.068],[-.151,1.62,.143],.034,.433,-.231);
            pass('light',[-.148,1.859,.176],[.179,1.847,-.014],.509,.972,-.267);gaze(.713,.936,.618,.952);
          }
        }
        break;
      }
      const patch=chip(root,id===170?glass(mint,.714):resin);
      if(id===170){
        pin(.545,.048,.473,.427,0,.719,false);
        travel(patch,[0,-1.277,.632],[0,0,0],.234,.696);
        during(axis(0,-.103,.735,3.785,false),.667,1);
      }else if(id===171){
        patch.visible=false;edgeAction('swab',.026,.493);edgeAction('polish',.481,.94);
        pin(.528,.099,.483,.339,.644,1,false);
      }else if(id===172||id===173){
        if(id===172){
          const film=round(root,glass(0x75cef8,.54),.991,.696,.029,.065,1.898,1.665);
          path(film,[[0,1.401,.693,2.156],[.282,.989,.729,.079],[.769,.989,.729,.079],[.949,1.431,.692,2.086]]);
          during(film,0,.95);
          grow(patch,.248,.636,'z');run(t=>patch.scale.z*=.525);
        }else{
          run(t=>{patch.scale.z=.491+.509*ramp(t,.213,.736)});
          tool('pack',[[.556,.171,.132],[.31,.11,.288],[.698,.066,.458]],.048,.925,-.556,1.218);
        }
      }else{
        edgeAction('polish',.046,.708);
        if(id===174){
          during(axis(.471,-.133,.643,3.971,false),.328,.886);
          const lo=group(root);for(let x of [-1.806,0,1.806])size(incisor(lo,x),.891,.856,.753);
          run(t=>lo.position.set(.064*sin(t*20),-2.421-.246*sin(t*27),-.178));during(lo,.651,1);
        }else{
          const ice=rotate(round(root,glass(0x67c5f5,.812),.516,-.699,.664,.844,.931,.834,.127),.114,.35,.214);
          during(ice,.562,1);
          during(ring(root,red,.529,-.625,1.284,.733,.059,false),.691,1);
          during(bar(root,red,[.019,-.082,1.319],[1.072,-1.137,1.319],.057),.691,1);
        }
      }
      gaze(.808,.581,.104,-.157,-.418,.322);
      run(t=>{
        const focus=ramp(t,.018,.294)-ramp(t,.666,.942);
        view.width=7.48-2.584*focus;view.height=4.63-1.584*focus;
        view.x=.524*focus;view.z=.362*focus;view.y-=.369*focus;
      });break;
    }

    default:throw Error("No animation for "+key+" "+id);
  }
  if(!cues||cues.length!==3)throw Error("Missing narration for "+key+" "+id);
  const start={...view};
  return {cues,seconds,view,at(t){
    Object.assign(view,start);for(const f of tasks)f(sat(t));return view;
  }};
}
