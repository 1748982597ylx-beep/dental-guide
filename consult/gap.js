'use strict';
// The consultation and compact comparison use the same measured posterior segment.
// See SCANS.md for the source region, interpolated surfaces and licence.
function scanGapRenderer(K,S,canvas) {
  const T=K.T;
  scanLighting(K,S);
  const {scene,key,lamp,chair,v,C,cos,sin,abs,min,max,pi,tau,mix,ease,clamp,sgn,bell,curve,
    group,scale,mat,mesh,rod,torus,ball,grid,sweep,lathe}=K;
  const metal=mat(0xd6e0ec,.182,.82,{envMapIntensity:1.16}),dark=mat(0x465365,.3,.67),gold=metal;
  const world=group(scene),base=group(world),moving=group(world);
  const crown=group(moving),bridge=group(moving),partial=group(moving);
  const {locations,makeTooth,gingivalLayer,decode}=posteriorScan(K,S,base);
  const original=group(world);
  function sourceModel(){
    if(original.children.length)return;
    const d=decode('original'),g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(d.v,3));g.setIndex(new T.BufferAttribute(d.f,1));
    g.computeVertexNormals();
    mesh(original,g,mat(0xcdd4dd,.62,.0,{envMapIntensity:.48}));
  }
  const normalGum=gingivalLayer(false),openGum=gingivalLayer(true);
  const inset=group(base);
  // The area below the visible scan margin is a schematic cutaway, not CT.
  function planar(part,ux=12,uy=12){
    const geo=part.geometry,a=geo.attributes.position,uv=new Float32Array(a.count*2);
    for(let i=0;i<a.count;i++){
      uv[2*i]=(a.getX(i)+a.getZ(i)*.38)/ux;
      uv[2*i+1]=(a.getY(i)-a.getZ(i)*.61)/uy;
    }
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));return part;
  }
  for(const inside of [false,true]){
    planar(grid(inset,inside?S.trabecular:S.cortical,68,48,(u,t)=>{
      const x=(u-.5)*(inside?6.66:7.42)-.25;
      const edge=abs(2*u-1)**8;
      const bottom=-9.16+.42*edge+(inside?.51:0)+.06*sin(2*x);
      const top=-.97+.23*(x/3.5)**2-.1*cos(x*1.141)-(inside?.45+.11*sin(2.19*x):0);
      return [x,mix(bottom,top,t),-1.154+.015*sin(4*x)+.041*Number(inside)];
    },false),11.6,11);
  }
  // Shared helical implant shape from the existing demonstration.
  const fixture=implantFixture(K,metal,dark,gold);
  const post=fixture(base,-.25,-.9);
  post.traverse(o=>{
    if(!o.isMesh)return;
    const geo=o.geometry=o.geometry.clone(),attr=geo.attributes.position;
    for(let i=0;i<attr.count;i++)attr.setY(i,attr.getY(i)<0?attr.getY(i)*.695:attr.getY(i));
    if(o.position.y<0)o.position.y*=.695;
    attr.needsUpdate=true;geo.computeVertexNormals();
  });
  post.scale.set(.86,1,.86);
  const natural=[],reduced=[];
  for(const k of [0,2]){
    const [cx,cz]=locations[k],w=k===0?3.33:4.82,d=k===0?3.96:5.03;
    natural.push(makeTooth(base,k));
    makeTooth(bridge,k,'cover');
    const prep=grid(base,S.prepared,92,49,(a,t)=>{
      const r=curve([.73,.793,.82,.812,.763,.711,.695,.669,.629,.589,.545,.514,.476,.27,0],t);
      const X=w*sgn(cos(a),.868)*r,Z=d*sgn(sin(a),.847)*r;
      const rim=(k===0?.94:.58)-(k===0?.73:.94)*sin(a)
        +.51*cos(a)*cos(a)+.076*sin(4*a);
      const h=curve([-1.88,-.7,.11,.43,.59,.73,1.53,2.85,3.91,4.58,4.79,4.93,5.01,4.92,4.85],t);
      const y=h+rim*(1-ease(t,.31,.732))+.16*cos(3*a)*r*ease(t,.59,.89);
      const c=C(0xd3a365).lerp(C(0xffdfa8),ease(y,-1,3.86));
      c.multiplyScalar(1-.12*bell((h-.59)/.12)+.03*cos(4*a)+.013*cos(h*19));
      return [cx+X,y,cz+Z,c];
    });
    reduced.push(planar(prep));
  }
  makeTooth(crown,1,'implant');makeTooth(bridge,1,'pontic');makeTooth(partial,1,'removable');
  for(const [x,y,z] of [[-5.71,4.75,-.86],[4.81,4.67,-.64]]){
    const m=ball(bridge,S.restoration,x,y,z,1.87,1.51,1.84);
    const g=m.geometry=m.geometry.clone();
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.807),3));
  }
  // Pink acrylic saddle and lingual framework. The arms are fitted by casting
  // individual rays at the real mesh, including the asymmetry of the periodontium.
  planar(grid(partial,S.saddleResin,108,49,(a,t)=>{
    const p=sgn(sin(t*pi),.74),q=sgn(-cos(t*pi),.77);
    const X=p*sgn(cos(a),.769),Z=p*sgn(sin(a),.778);
    const h=1.12+.871*q+.57*X*X-1.76*Z**4-.39*Z-.148*X;
    const col=C(0xee8e92).lerp(C(0xffb2ac),.39+.32*q+.08*sin(6*a));
    return [-.35+5.02*X,h,-.58+5.93*Z,col];
  }));
  // The palatal portion follows the measured negative-Z wall of the local
  // scan. Resin covers the embedded ends of both wire arms.
  planar(grid(partial,S.saddleResin,70,130,(a,t)=>{
    const u=2*t-1,x=10.16*u;
    const r=Math.sqrt(max(0,1-u**4)),h=sgn(cos(a),.83)*r;
    const y=-.27+1.89*h-.19*bell(x/3.3)+.26*u*u;
    const lower=curve([8.86,8.49,8.32,8.04,7.54,7.16,7.22,7.39,7.31,7.19,7.17],t);
    const mid=curve([7.31,7.79,7.88,7.68,7.44,7.13,6.98,7.35,7.44,7.38,6.68],t);
    const ridge=curve([5.5,5.87,5.98,4.83,3.91,3.68,3.7,4.13,5.06,5.11,4.92],t);
    const z=-mix(mix(lower,mid,ease(y,-1.52,0)),ridge,ease(y,-.02,1.65))
      -.172+sgn(sin(a),.67)*r*.62;
    return [x,y,z,C(0xed9496).lerp(C(0xffb6aa),.39+.21*h+.11*cos(.63*x))];
  }));

  const contact=group(base);
  const marker=mat(0xffbd4c,.32,.26,{emissive:0x734004});
  for(const [idx,k] of [0,2].entries()){
    const [cx,cz]=locations[k],tooth=natural[idx],side=idx?1:-1;
    tooth.updateWorldMatrix(true,false);
    const point=(theta,y,dr)=>{
      const dir=v(side*cos(theta),0,sin(theta));
      const ray=new T.Raycaster(v(cx,y,cz).addScaledVector(dir,10),dir.clone().negate());
      const hit=ray.intersectObject(tooth,false)[0];
      return (hit?hit.point.addScaledVector(dir,dr):v(cx,y,cz).addScaledVector(dir,idx?5:3.8)).toArray();
    };
    const path=[];
    for(let i=0;i<=24;i++){
      const t=i/24;
      path.push(point(3.45-2.68*t,5.48-2.87*ease(t,.08,1),.198-.087*t));
    }
    const rest=[path[0],point(3.36,6.02,.23),point(3.32,6.63,.21),[cx-side*(idx?2.94:1.85),idx?7.39:7.27,cz-.34]];
    const join=idx?
      [[3.36,.26,-7.27],[3.89,.88,-5.84],[4.24,1.84,-4.29],[4.47,3.58,-3.25]]:
      [[-4.07,.29,-7.53],[-4.63,1.14,-5.61],[-5.1,2.31,-4.32],[-5.28,3.68,-3.41]];
    sweep(partial,metal,[...join,...path],[.56,.464,.413,.387,.352,.31,.26,.185],.795,null,24,114,v(0,1,.14));
    ball(partial,metal,...path.at(-1),.191);
    sweep(partial,metal,rest,[.373,.386,.44,.52],.7,null,18,23);
    ball(partial,metal,...rest.at(-1),.55,.289,.56);
    sweep(contact,marker,path.slice(4),[.34,.34,.261,.18],1,null,14,48,v(0,1,.1));
  }
  const adhesive=group(moving),wingSpot=group(base);
  makeTooth(adhesive,1,'pontic');
  // Fit a single wing on the palatal surface by intersecting the premolar scan.
  const plate=[];
  for(let row=0;row<=24;row++){
    const path=[];
    for(let col=0;col<=24;col++){
      const x=-9.11+2.02*(col/12-1),y=4.37+1.82*(row/12-1);
      const ray=new T.Raycaster(v(x,y,-12),v(0,0,1));
      const hit=ray.intersectObject(natural[0],false)[0];
      path.push(hit?hit.point.z:-4.92);
    }
    plate.push(path);
  }
  function wing(parent,mat,offset){
    grid(parent,mat,72,34,(a,t)=>{
      const x=cos(a)*sin(pi*t),y=sin(a)*sin(pi*t);
      const i=12*(1+x),j=12*(1+y),r=min(23,Math.floor(j)),q=min(23,Math.floor(i));
      const depth=h=>mix(plate[h][q],plate[h][q+1],i-q);
      return [-9.11+2.02*x,4.37+1.82*y,mix(depth(r),depth(r+1),j-r)-offset+.206*cos(pi*t)];
    });
  }
  wing(adhesive,metal,.137);wing(wingSpot,marker,.169);
  K.tube(adhesive,metal,[[-8.52,4.3,-5.26],[-6.66,4.29,-4.82],[-5.64,4.54,-3.62],[-3.66,4.7,-2.51]],.68);
  const liftAt=p=>ease(p,.32,.549)*(1-ease(p,.632,1));
  function draw(ctx,w,h,state,id) {
    const {p,yaw,pitch,zoom,tint,cut}=state;
    const isSource=id===0,prep=ease(p,0,.31),lift=liftAt(p);
    if(isSource)sourceModel();
    base.visible=!isSource;original.visible=isSource;
    const reveal=cut&&id===1&&p>.02;
    normalGum.visible=!reveal;openGum.visible=reveal;inset.visible=reveal;
    post.visible=id===1&&prep>0;post.scale.y=max(.001,prep);
    natural.forEach((tooth,i)=>{
      const trim=id===2?prep:0;
      scale(tooth,1-.405*trim,1-.44*trim,1-.38*trim);
      tooth.visible=trim<.93;reduced[i].visible=trim>.04&&p<.997;
      reduced[i].scale.y=1-.27*ease(p,.874,1);
    });
    contact.visible=id===3&&p>.06&&p<.41;
    moving.visible=!isSource&&p>.39;
    crown.visible=id===1;bridge.visible=id===2;partial.visible=id===3;
    moving.position.y=lift*9.68+15.51*(1-ease(p,.395,.544));
    S.restoration.color.set(tint?0x42cddc:0xffffff);
    world.rotation.y=yaw;
    // Avoid the rising support protruding through the shoulder during seating.
    if(id===2&&moving.visible&&moving.position.y<1.27)
      reduced.forEach(o=>{o.visible=false});

    adhesive.visible=id===4;wingSpot.visible=id===4&&p>.08&&p<.395;
    const frame=state.held?1:liftAt(state.frame??p);
    const angle=clamp(pitch-.167*frame*(1-ease(pitch,.76,1.42)),.043,1.546);
    const aspect=w/h;
    const span=state.thumbnail?30:max(isSource?21.6:24.12+8.02*frame,38.3/aspect);
    const dist=span/.454/zoom;
    const at=v(.44,isSource?2.69:-.36+4.49*frame,-.63);
    K.draw(w,h,{eye:at.clone().add(v(0,dist*sin(angle),dist*cos(angle))),at,angle:25.58,aperture:.10,ev:1.139});
    ctx.drawImage(canvas,0,0,w,h);
    const gap=[-.25,.69,-.4],adj=[9.54,4.24,4.63],support=reveal?[-.25,-4.48,.7]:[-.25,2.36,1.16];
    const up=moving.position.y;
    const part=[-.34,5.41+up,id===4?-5.42:3.97];
    const wingAnchor=[-9.12,4.24,-5.23];
    const second=[adj,support,[9.57,4.42+up,4.33],[9.36,3.16+up,5.14],[-9.08,4.35+up,-5.41]][id];
    const ready=[null,[support,adj],[[-9.2,4.63,1.4],[9.33,4.6,3.46]],[gap,adj],[gap,wingAnchor]][id];
    const points=!p||id<1?[gap,adj]:moving.visible?[part,second]:ready;
    const project=xyz=>{
      const q=v(...xyz).applyMatrix4(world.matrixWorld).project(K.cam);
      return [(1+q.x)/2,(1-q.y)/2];
    };
    return {points:points.map(project),defect:project(gap),materialPoint:moving.visible?project(part):null};
  }
  function render(ctx,w,h,o){
    return draw(ctx,w,h,{...o,p:o.progress/100,frame:(o.framingProgress??o.progress)/100,
      tint:!(o.naturalTone&&o.progress>99),cut:o.solo},o.id||-1);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('dental-context-lost'))});
  return {draw,render,dispose:()=>K.renderer.dispose()};
}
