'use strict';
// A single illustrative mandibular posterior site.  +X is distal, +Y is up,
// +Z is buccal. The cutaway and the external view use the same surface and
// cervical landmarks. All detail is generated once in object space.
function singleToothSite(K,world,fixture,S){
  const {T,rand,C,cos,sin,pi,tau,abs,max,min,pow,sqrt,mix,clamp,ease,sgn,bell,
    group,scale,mat,ball,rod,tube,grid,curve,sweep,v}=K;
  const cut=group(world),outside=group(world);
  const {restoration,prepared,tissue,trabecular,cortical,saddleResin}=S;
  const {premolar,first,second,adjacent,patch,rings,planar,crown,polar,tableHeight,roots,
    softTissue,atX,shapeAt,gumColour,end,baseShade,prepShade,inner}=posteriorForms(K,S);
  const metal=mat(0xd4deec,.188,.83,{envMapIntensity:1.1});
  const indicator=mat(0xffc051,.405,0,{transparent:true,opacity:.86,depthWrite:false,emissive:0x492500});
  const parts=group(world),works=[null,...Array.from({length:4},()=>group(parts))];
  const [,implant,bridge,partial,adhesive]=works;

  // Matched reduced teeth and roots. The tooth neck is preserved while
  // switching plans. The thin darker edge separates a root from bone.
  function baseTooth(spec){
    const {x,w,d,i}=spec;
    const natural=crown(spec,world);
    const reduced=rings(world,prepared,104,66,(a,t)=>{
      const [X,Z]=polar(spec,a);
      const r=curve([.70,.774,.805,.816,.793,.707,.69,.67,.647,.623,.60,.532,.431,.331,.218,.113,0],t);
      const h=curve([-.83,-.25,.36,.64,.845,.958,1.27,2.31,3.47,4.51,4.83,4.97,5.04,5.02,5.01,5,5],t);
      const y=h+.49*X*X*(1-t)+.372*(tableHeight(i,X*r,Z*r,0)-6.02)*ease(t,.45,.69);
      const col=baseShade.clone().lerp(prepShade,ease(y,-.17,3.03));
      col.multiplyScalar(.93+.031*sin(a*4)+.016*cos(y*11)-.072*bell((h-.97)/.142));
      return [X*r*w,y,Z*r*d,col];
    });
    reduced.position.x=x;
    roots(spec,cut);
    return {natural,reduced};
  }
  const abutments=adjacent.map(baseTooth);

  const labial=softTissue(outside,false);softTissue(cut,true);
  const border=x=>-1.84+.55*atX(x)-.161*cos(x*.667)+.076*sin(x*2.09);
  const floor=x=>-14.61+.326*cos(x*.198)+.91*pow(x/end,12);
  const face=(x,t)=>.106+.069*sin(x*.28)+.039*cos(t*pi);
  planar(patch(cut,tissue,214,10,(u,t)=>{
    const x=(2*u-1)*end,y=mix(border(x)-.108,shapeAt(x,0)[0],t);
    return [x,y,.205*sin(pi*t),gumColour(x,y,0,0).multiplyScalar(.957+.091*t)];
  }),(x,y)=>[x/15.7,y/15.7]);
  planar(patch(cut,cortical,199,36,(u,t)=>{
    const x=(2*u-1)*end;
    return [x,mix(floor(x),border(x),t),face(x,t)];
  }),(x,y)=>[x/18,y/16]);
  planar(patch(cut,trabecular,195,52,(u,t)=>{
    const x=(2*u-1)*(end-.87+.086*sin(21*t)+.061*cos(14*t));
    const lower=floor(x)+.78+.113*cos(1.86*x),upper=border(x)-.594+.11*sin(2.09*x);
    return [x,mix(lower,upper,t),face(x,t)+.053+.012*cos(x*3)*sin(t*24)];
  }),(x,y)=>[(x+.053*y)/13.81,y/12.38]);
  // The implant uses the same world origin as all the replacement crowns.
  const post=fixture(world,0,0);
  const contact=group(world),bond=group(world);
  ball(bond,indicator,-9.08,3.63,-4.04,2.91,2.18,.51);
  crown(first,implant,'implant');
  crown(first,bridge,'pontic');
  crown(first,adhesive,'pontic');
  for(const spec of adjacent){
    crown(spec,bridge,'cover');
    const connector=ball(bridge,restoration,Math.sign(spec.x)*5.21,4.11,-.074,1.68,1.793,2.327);
    // The coated crowns use a vertex colour, including over the connectors.
    const shape=connector.geometry.clone();
    const colours=new Float32Array(shape.attributes.position.count*3).fill(.89);
    shape.setAttribute('color',new T.BufferAttribute(colours,3));connector.geometry=shape;
  }
  const denture=crown(first,partial,'denture');scale(denture,.968,.98,.954);
  rings(partial,saddleResin,108,34,(a,t)=>{
    const lat=(t-.5)*pi,p=sgn(cos(lat),.73),b=sgn(sin(lat),.74);
    const x=5.23*p*sgn(cos(a),.825),z=5.735*p*sgn(sin(a),.762);
    const y=.522+1.075*b+.873*(x/5.23)**2-.913*(z/5.735)**4;
    return [x,y,z,C(0xf29497).lerp(C(0xffb4a3),.51+.332*b+.13*sin(4*a))];
  },2);
  // The segment of the lingual connector in this view is curved to follow
  // the ridge. The clasp arms taper to polished, rounded terminal tips.
  sweep(partial,metal,[[-16.35,-2.35,-6.44],[-10,-2.62,-6.53],[-5.11,-2.36,-6.08],
    [0,-2.11,-5.76],[6.74,-2.33,-6.44],[12.49,-2.51,-6.81],[16.21,-2.35,-6.63]],
    [.663,.734,.69,.721,.648],.627,null,24,82);
  for(const [i,{x,w,d}] of adjacent.entries()){
    const side=Math.sign(x),loc=(a,h,b)=>[x+side*w*a,h,d*b];
    const tooth=abutments[i].natural;
    tooth.updateWorldMatrix(true,false);
    // Fit the curve to each tooth's actual contour at construction time.
    // The highlights in the previous step follow these same contact points.
    const radial=(theta,h,offset)=>{
      const n=v(side*cos(theta),0,sin(theta)),origin=v(x,h,0).addScaledVector(n,10);
      const ray=new T.Raycaster(origin,n.clone().negate());
      const hit=ray.intersectObject(tooth,false)[0];
      return (hit?hit.point.addScaledVector(n,offset):v(x,h,0).addScaledVector(n,d)).toArray();
    };
    const contour=[];
    for(let i=0;i<=16;i++){
      const t=i/16;
      contour.push(radial(3.09-2.31*t,5.189-2.68*ease(t,0,1.18),.246-.113*t));
    }
    tube(contact,indicator,contour.slice(2),.397);
    const path=[[side*1.98,-2.2,-5.68],[side*3.75,.661,-4.47],[side*4.95,3.34,-2.88],...contour];
    sweep(partial,metal,path,[.52,.493,.442,.415,.383,.334,.284,.229],.835,null,24,86,v(0,1,.12));
    ball(partial,metal,...path.at(-1),.226);
    const rest=[path[3],loc(-.850,6.09,.06),loc(-.724,6.769,.054),loc(-.566,6.621,.044)];
    sweep(partial,metal,rest,[.365,.415,.558,.405],.77,null,22,22);
    ball(partial,metal,...rest.at(-1),.581,.391,.69);
  }
  grid(adhesive,metal,62,27,(a,t)=>{
    const x=3.01*cos(a)*sin(pi*t),y=2.14*sin(a)*sin(pi*t);
    return [-9.1+x,3.71+y,-4.325+.068*x*x+.048*y*y+.29*cos(pi*t)];
  });
  tube(adhesive,metal,[[-7.86,3.84,-3.8],[-5.16,4.26,-3.09],[-3.1,4.25,-2.04]],.72);

  return (o,p,lift,show)=>{
    const k=o.id,prep=k===2?p:0;
    contact.visible=k===3&&p>0&&!show;bond.visible=k===4&&p>0&&!show;
    outside.visible=!o.solo;cut.visible=o.solo;
    for(const {natural,reduced} of abutments){
      natural.visible=prep<.995;reduced.visible=prep>.005;
      scale(natural,1-.305*prep,1-.315*prep,1-.301*prep);
    }
    labial.morphTargetInfluences[0]=k===1?p:0;
    post.visible=k===1&&p>0;post.scale.y=p;
    parts.position.y=lift*10.38;
    for(let i=1;i<works.length;i++)works[i].visible=show&&i===k;
    restoration.color.set(o.naturalTone&&o.progress>99?0xffffff:0x38d6d7);
    const gap=[0,.08,0],adj=[10.21,5.31,4.53],part=[-1.54,5.44+parts.position.y,4.57];
    const second=[null,o.solo?[0,-4.9,1.92]:adj,[10,4.41,3.7],[10.03,3.25+parts.position.y,5.21],[-8.73,3.73+parts.position.y,-4.27]];
    const points=!p?[gap,adj]:!show?
      [null,[o.solo?[0,-5.55,1.81]:[0,3.62,1.64],adj],[[-9.1,4.63,2.64],[10.45,4.55,3.52]],
        [gap,adj],[gap,[-8.83,3.62,-4.08]]][k]:[part,second[k]];
    return {gap,points,part};
  };
}
