'use strict';
function anteriorSite(K,S,world,highlight){
  const {T,add,scene,group,grid,mesh,scale,tube,curve,sin,cos,pi,tau,abs,min,max,ease,mix,clamp,bell,C}=K;
  const {patch,rings,planar}=dentalPatches(K),face=scannedIncisor(K);
  const {enamel,tissue,restoration}=S;
  add(scene,new T.DirectionalLight(0xfff4e9,1.08),4,-17,44);
  // The three different crowns and the labial roll share a scan coordinate system.
  for(const [kind,cx,cz] of [[1,-7.51,-2.12],[3,8.63,.39]]){
    const adj=rings(world,enamel,112,78,(a,t)=>{
      const [x,h,z,c]=face(a,t,kind);return [x,-h,z,c];
    },2);
    adj.position.set(cx,0,cz);
  }
  const ridge=anteriorRidge(K);
  const upper=(u,t)=>{
    const [x,h,z,c]=ridge(u,t);return [x,-h,z,c];
  };
  const gum=patch(world,tissue,236,160,upper);
  const uv=(x,y,z)=>[x/13.7,(z+.8*y)/12.4];
  planar(gum,uv);
  for(const u of [0,1]){
    const end=patch(world,tissue,32,160,(s,t)=>{
      const [x,y,z,c]=upper(u,t);
      const turn=sin(s*pi/2),r=cos(s*pi/2);
      return [x+(u-.5)*1.91*turn,mix(2.4,y,r),mix(-1.25,z,r),c];
    });
    planar(end,(x,y,z)=>[z/12,y/12]);
  }

  // One fracture line drives both the remaining tooth and its repair.
  const line=x=>10.55-max(0,(x-.56)*1.09+.063*cos(6*x)+.036*sin(11*x));
  function incisor(a,t,mode){
    let [x,h,z,c]=face(a,t);
    const loss=max(0,h-line(x));
    if(mode!=='intact'){
      h-=loss;
      c.lerp(C(0xe09e53),.86*ease(loss,.001,.185));
    }
    const area=ease(t,.123,.216);
    if(mode==='veneer'){
      const f=area*ease(sin(a),-.218,.228);
      z-=f*(.58+.118*bell((t-.5)/.227));
      h-=.48*ease(t,.756,.981);
      c.lerp(C(0xf6ca86),f*.94);
    }else if(mode==='crown'){
      const taper=area*(.769+.231*t);
      x*=1-.29*taper;
      z-=(z-1.17*t)*.364*taper;
      h-=1.68*ease(t,.322,.991);
      c.lerp(C(0xf6ca86),area*.94);
    }
    return [x,-h,z,c];
  }
  const n=176,m=112;
  const build=(mode,parent=null,material=enamel)=>rings(parent,material,n,m,(a,t)=>incisor(a,t,mode),2);
  const center=build('chip',world),intact=build('intact'),partial=build('veneer'),reduced=build('crown');
  // Use GPU morphs for the two preparations and the progressive composite.
  // This avoids recalculating thousands of vertices while scrubbing the slider.
  function morphs(base,targets,attributes){
    for(const name of attributes)base.geometry.morphAttributes[name]=targets.map(t=>t.geometry.attributes[name]);
    base.updateMorphTargets();
  }
  morphs(center,[partial,reduced],['position','normal','color']);
  const trace=[];
  // Locate the visible edge on the original 3D surface, including the turn
  // around the corner. A projected straight line would float on rotation.
  const {position:org}=intact.geometry.attributes;
  for(let i=0;i<=n/4;i++){
    for(let j=1;j<=m;j++){
      const k=j*(n+1)+i,x=org.getX(k),h=-org.getY(k);
      if(h>line(x)){
        trace.push([x,-line(x)+.046,org.getZ(k)+.061]);break;
      }
    }
  }
  const chipEdge=tube(world,highlight,trace,.135,72);
  // Interpolate a signed distance over the triangles along the break. The
  // boundary stays smooth as the composite grows and the camera rotates.
  const repair=S.wet(S.glaze,.261,.654,[.192,.238,.271],{bumpScale:.035,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const coat=repair.onBeforeCompile;
  repair.onBeforeCompile=shader=>{
    coat(shader);
    shader.vertexShader='attribute float overlap; varying float repairEdge;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nrepairEdge=overlap;');
    shader.fragmentShader='varying float repairEdge;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(repairEdge<.001)discard;');
  };
  const fragment=mesh(world,intact.geometry.clone(),repair);
  const distance=new T.BufferAttribute(new Float32Array(org.count),1);
  for(let i=0;i<org.count;i++)distance.setX(i,-org.getY(i)-line(org.getX(i)));
  fragment.geometry.setAttribute('overlap',distance);
  const indices=[],tri=fragment.geometry.index.array,chip=center.geometry.attributes.position;
  const replaced=k=>chip.getY(k)-org.getY(k)>.0005;
  for(let j=0;j<tri.length;j+=3){
    if(replaced(tri[j])||replaced(tri[j+1])||replaced(tri[j+2]))indices.push(tri[j],tri[j+1],tri[j+2]);
  }
  fragment.geometry.setIndex(indices);
  morphs(fragment,[center],['position','normal']);
  fragment.renderOrder=1;

  // Two continuous shells: the thin facing stops at the proximal edge,
  // whereas the crown wraps around the palatal face. Close every margin.
  const veneer=group(world),crown=group(world);
  const lining=S.wet(S.glaze,.39,.22,[.151,.134,.109],{bumpScale:.031});
  for(const full of [false,true]){
    const holder=full?crown:veneer;
    const section=(u,t,inside)=>{
      const a=full?u*tau:pi*(u*1.103-.0515),s=.099+.901*t;
      const [x,y,z,c]=incisor(a,s,inside?(full?'crown':'veneer'):'intact');
      if(inside){
        c.lerp(C(0xf3dfbf),.53);
        return [x*.997,y+.024,z-.013,c];
      }
      return [x*1.003,y-.016,z+(full?.013*sin(a):.026),c];
    };
    for(const inside of [false,true]){
      const g=patch(holder,inside?lining:restoration,full?144:96,82,(u,t)=>section(u,t,inside));
      const uv=g.geometry.attributes.uv,cols=full?145:97;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(full?2:1)*(i%cols)/(cols-1),Math.floor(i/cols)/82);
    }
    const sides=full?[s=>[s,0]]:[s=>[s,0],s=>[s,1],s=>[0,s],s=>[1,s]];
    for(const edge of sides){
      const rim=patch(holder,restoration,132,5,(u,t)=>{
        const [r,q]=edge(u),a=section(r,q,false),b=section(r,q,true);
        return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),a[3].lerp(b[3],t)];
      });
      planar(rim,(x,y,z)=>[(x+.147*z)/8.19,y/8.19]);
    }
  }
  return (o,p,lift,show)=>{
    const k=o.id,finished=show&&o.naturalTone&&o.progress>99;
    chipEdge.visible=k===1&&p>0&&!show;
    repair.color.set(finished?0xfffdf8:0x2ac3bf);
    center.morphTargetInfluences[0]=k===2?p:0;center.morphTargetInfluences[1]=k===3?p:0;
    fragment.visible=k===1&&show;
    fragment.morphTargetInfluences[0]=1-ease(o.progress,36,94);
    lining.color.set(finished?0xfff6e5:0x5ac7c3);
    veneer.visible=k===2&&show;crown.visible=k===3&&show;
    veneer.position.set(0,-.984*lift,7.23*lift);
    crown.position.y=-11.49*lift;
    const gap=[2.93,-8.21,2.81],next=[-2.22,-5.23,3.43];
    const part=k===1?[3.22,-8.96,2.45]:[-1.46,-5.63+(k===3?crown.position.y:veneer.position.y),3.9+(k===2?veneer.position.z:0)];
    return {gap,part,points:!p?[gap,next]:show?[part,k===1?next:k===2?[3.13,-3.39,2.2]:lift>.4?[1,-4,2.56]:[3.64,-3.6,2.51]]:
      k===1?[gap,next]:[[-1.47,-4.83,2.64],[3,-6,2.26]]};
  };
}
