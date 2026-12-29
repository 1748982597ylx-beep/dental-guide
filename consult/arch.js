'use strict';
// A lower arch shared by the removable, snap-retained and fixed options.
// The anchors, the embedded sockets and the teeth use one curved centreline.
function fullArchSite(K,S,world,fixture,metal,highlight){
  const {C,group,cos,sin,pi,tau,abs,min,max,sqrt,mix,clamp,ease,sgn,bell,scale,torus,rod,tube,curve,atan2}=K;
  const {patch,rings,crown}=posteriorForms(K,S),face=incisalForm(K);
  const {tissue,restoration,saddleResin,trabecular,cortical}=S;
  const jaw=group(world),core=group(world),moving=group(world),implants=group(world);
  const clip=group(implants),screws=group(implants),locks=group(moving),bar=group(moving);
  const arc=(a,r=0,y=0)=>[(22.6+r)*sin(a),y,(29+r)*cos(a)-8.2];
  const stations=[.124,.382,.647,.915,1.182,1.501,1.873];
  const cervical=[2.832,3.056,3.435,3.674,3.957,5.373,5.12];
  const crest=a=>.23+.41*abs(a)+.083*sin(a*8)+.103*cos(11*a);
  const gum=C(0xff9d93),deep=C(0xc13a55),edge=C(0xffaba1);
  const blush=C(0xf28c91),light=C(0xffac9f);
  const thickness=a=>5.23+1.627*ease(abs(a),.62,1.65);
  // Give the acrylic flange a fitted neck for each tooth, including the
  // embrasures. The underlying ridge remains smooth when the teeth lift away.
  function station(a){
    const u=abs(a);
    let i=0;
    while(i<6&&u>.5*(stations[i]+stations[i+1]))i++;
    const c=stations[i],s=u>c?(i===6?.207:(stations[i+1]-c)/2):(i===0?c:(c-stations[i-1])/2);
    const z=min(1,abs(u-c)/s);
    return [i,z,1-ease(u,1.897,2.055)];
  }
  function along(parent,material,n,m,limit,fn,wrap=1){
    const o=patch(parent,material,n,m,(u,t)=>fn(limit*(2*u-1),t));
    const uv=o.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,6.72*(i%(n+1))/n,wrap*Math.floor(i/(n+1))/m);
    return o;
  }
  const end=(a,limit,len)=>sqrt(max(.00003,1-clamp((abs(a)-limit+len)/len)**2));
  const ridgeLimit=2.20;
  function ridge(a,t,cut){
    const h=(cut?pi:tau)*t+pi/2;
    const w=sgn(cos(h),.71),b=sgn(sin(h),.72),r=end(a,ridgeLimit,.221);
    const width=thickness(a)+.17*cos(13*a)+.142*sin(5*a+.64);
    const rr=width*w*r*(1+.046*sin(6*h+14*a)+.019*cos(26*a))+.19*cos(17*a)*r;
    const y=-7.22+(7.22+crest(a)+.145*sin(a*18+h))*b*r+.17*abs(a)*(1-b)-.57*w*w;
    const c=deep.clone().lerp(gum,ease(y+.51*sin(12*a+2*h),-9.1,-1.13));
    c.lerp(edge,.67*bell(w/.48)*ease(b,0,.98)).multiplyScalar(.978+.035*sin(28*a+h)+.027*cos(8*h+9*a)-.07*bell((b-.41)/.17));
    return [...arc(a,rr,y),c];
  }
  along(jaw,tissue,258,92,ridgeLimit,(a,t)=>ridge(a,t,false),2);
  along(core,tissue,258,46,ridgeLimit,(a,t)=>ridge(a,t,true));
  // A buccal section exposes the support without raising the implants out
  // of their sockets. Bone texture follows the arch, including the two ends.
  const border=a=>crest(a)-1.68+.21*cos(17*a);
  const floor=a=>-14.19+.29*cos(6*a)+.19*abs(a);
  along(core,tissue,240,14,ridgeLimit,(a,t)=>{
    const r=end(a,ridgeLimit,.221),p=ridge(a,0,true);
    const y=mix(-7.22+(border(a)+7.22)*r,p[1],t);
    return [...arc(a,.19*cos(17*a)*r+.078*sin(pi*t),y),gum.clone().lerp(edge,t*.61)];
  });
  along(core,cortical,236,15,ridgeLimit,(a,t)=>{
    const r=end(a,ridgeLimit,.221);
    return arc(a,(.021+.19*cos(17*a))*r,-7.22+(mix(floor(a),border(a),t)+7.22)*r);
  });
  along(core,trabecular,260,40,2.159,(a,t)=>{
    const r=end(a,2.159,.228);
    const y=mix(floor(a)+.781+.081*cos(39*a),border(a)-.638+.097*sin(43*a),t);
    return arc(a,.192*cos(17*a)*r+.109+.016*cos(34*a+t*8),-7.22+(y+7.22)*r);
  });
  const contact=tube(jaw,highlight,Array.from({length:49},(_,i)=>{
    const a=(i-24)*.082;
    return arc(a,0,crest(a)+.17);
  }),.74,146);

  function saddle(fixed){
    const limit=fixed?2.066:2.151;
    return along(moving,saddleResin,286,72,limit,(a,t)=>{
      const [i,d,weight]=station(a);
      const h=t*tau,w=sgn(cos(h),.692),b=sgn(sin(h),.764),cap=end(a,limit,.187);
      const front=1-ease(abs(a),.68,1.34);
      const papilla=(1.23+.263*front)*ease(d,.25,1)*weight;
      const contour=.349*bell(d/.61)*weight;
      const width=thickness(a)-(fixed?.76:-.48);
      const neck=weight*bell((abs(w)-.641)/.156);
      const top=4.11+.54*abs(a)+papilla+.282*neck+.11*cos(11*a)-.525*ease(abs(a),1.91,2.11);
      const low=fixed?1.42+.42*abs(a):crest(a)-.37-1.67*w*w;
      const edge=fixed?.337:.59;
      const y=mix(.5*(top+low),mix(low,top,.5+.5*b),cap)-edge*w*w;
      const r=(width+contour+.069*cos(23*a))*w*cap+front*.268;
      const col=blush.clone().lerp(light,.28+.4*ease(b,-.46,.739)+.19*neck);
      col.multiplyScalar(.957+.041*cos(25*a+4*h)-.078*bell((b-.062)/.188)-.11*ease(b,.78,1)*bell(d/.76));
      return [...arc(a,r,y),col];
    },2);
  }
  const base=saddle(false),fixed=saddle(true);
  const row=group(moving,0,3.63,0);
  for(const side of [-1,1])for(const [i,angle] of stations.entries()){
    const a=side*angle,[x,,z]=arc(a,i<3?.18:0);
    const item=group(row,x,.505*angle+.069*cos(9*a),z);
    item.rotation.y=atan2(29*sin(a),22.6*cos(a))+.017*sin(11*a);
    item.rotation.z=.026*cos(4*a);
    item.rotation.x=-.055*cos(a);
    const w=cervical[i];
    if(i<3){
      const tooth=rings(item,restoration,72,54,(a,t)=>face(a,t,i,side),2);
      scale(tooth,w/4.37,[.916,.915,.96][i],[.896,.929,1.064][i]);
    }else{
      const spec={i:i<5?0:i===5?1:2,x:0,w,d:[4.126,4.32,5.142,5.018][i-3]};
      const g=crown(spec,item,'denture',92,65);
      scale(g,side,i===3?1.076:1,1);
      g.position.y=-.797;
    }
  }
  tube(bar,metal,Array.from({length:35},(_,i)=>arc((i-17)*.105,0,2.88)),1.132,90);
  for(const sign of [-1,1]){
    const [x,,z]=arc(sign*.647);
    fixture(clip,x,z,true).position.y=.397;
    torus(locks,metal,x,.363,z,2.13,.282);
    rod(locks,metal,x,.431,z,2.06,2.275,.68);
    for(const a of [.364,1.24]){
      const [x,,z]=arc(sign*a);
      fixture(screws,x,z);
      rod(bar,metal,x,2.12,z,2.494,2.143,1.791);
      torus(bar,metal,x,1.346,z,2.098,.117);
    }
  }
  scale(world,.62);
  return (o,p,lift,show)=>{
    const k=o.id,over=k===2,locked=k===3;
    contact.visible=k===1&&p>0&&!show;
    jaw.visible=!o.solo;core.visible=o.solo;
    moving.visible=show;moving.position.y=lift*16;
    base.visible=!locked;fixed.visible=locked;
    implants.visible=k>1&&p>0;implants.scale.y=p;
    clip.visible=over;screws.visible=locked;bar.visible=locked;locks.visible=over;
    const gap=arc(-.66,0,.41),other=arc(1.21,0,.7);
    const part=[-5.4,10+moving.position.y,22];
    const anchor=over?arc(.647,0,1.54):locked?arc(.364,0,4.12):other;
    return {gap,part,points:!p?[gap,other]:show?[part,lift>.2?anchor:arc(.64,3.4,locked?1.35:2.81)]:k===1?[gap,other]:[[-anchor[0],anchor[1],anchor[2]],anchor]};
  };
}
