'use strict';
function anteriorSite(K,S,world,highlight){
  const {T,add,scene,group,grid,mesh,scale,tube,curve,sin,cos,pi,tau,abs,min,max,ease,mix,clamp,bell,C}=K;
  const {patch,rings,planar}=dentalPatches(K),face=incisalForm(K);
  const {enamel,tissue,restoration}=S;
  add(scene,new T.DirectionalLight(0xfff4e9,1.08),4,-17,44);
  // Each neck sits in its own scalloped margin. The lateral incisor is
  // narrower and follows the turn of the arch.
  const teeth=[[-8.13,3.61,.37,-.717,-.244],[0,4.43,0,0,0],[8.566,4.43,.052,-.555,.141]];
  for(const i of [0,2]){
    const [x,w,h,z,turn]=teeth[i];
    const side=i===0?-1:1;
    const adj=rings(world,enamel,112,76,(a,t)=>{
      const [X,Y,Z,c]=face(a,t,i===0?1:0,side);
      return [X,-Y,Z,c];
    },2);
    adj.position.set(x,h,z);adj.rotation.y=turn;adj.rotation.z=side*.016;
    scale(adj,w/4.38,i===0?.931:1.006,i===0?.91:1);
  }
  const free=C(0xffaca3),pink=C(0xff968f),deep=C(0xc53b53);
  const gum=patch(world,tissue,244,152,(u,t)=>{
    const x=(2*u-1)*17.94,s=abs(2*t-1),b=Math.sign(2*t-1);
    const [cx,w,h]=teeth[x<-4.45?0:x>4.34?2:1];
    const dx=(x-cx)/w,arc=-.0094*x*x;
    const crest=.75*bell((x+4.46)/1.15)+.78*bell((x-4.39)/1.24);
    const papilla=crest+1.707*bell((x+4.42)/2.15)+1.715*bell((x-4.29)/2.2)
      +2.04*bell((x+11.81)/1.73)+1.93*bell((x-13.14)/1.78);
    const breadth=4.312+.79*bell(dx/.661)+.18*sin(.99*x)+.057*cos(2.48*x)+.262*ease(s,.66,.974);
    const offset=b*breadth*curve([0,.16,.33,.47,.595,.68,.741,.812,.89,.961,1,1.032,1.068,1.047,.983],s);
    const r=Math.hypot(dx,offset/(cx<0?3.16:3.46));
    const lip=bell((r-1.012)/.094);
    const scallop=.072*sin(1.2*x+.6*offset)+.081*cos(1.52*offset-x*.343);
    const y=h-.176-papilla+scallop-.326*lip+.103*bell((r-1.16)/.066)
      +curve([0,0,0,0,0,0,0,.066,.248,.69,1.82,3.55,6.73,10.08,14.4],s);
    const z=arc+offset+.18*sin(y*1.09+x*.313)*ease(s,.62,.91);
    const col=deep.clone().lerp(pink,1-ease(y+.4*sin(x*.8+z*.51),1.84,7.56)).lerp(free,.81*lip);
    col.multiplyScalar((1-.137*bell((r-.89)/.084))*(.974+.029*cos(2*x+.83*y)+.022*cos(4*x+z)-.082*bell((s-.8)/.042)));
    return [x,y,z,col];
  });
  planar(gum,(x,y,z)=>[(x+18.07)/16.43,(z+Math.sign(z)*max(0,y)*.75)/16.43]);

  // One fracture line drives both the remaining tooth and its repair.
  const line=x=>10.173-max(0,(x-.852)*.958+.066*cos(6*x)+.034*sin(11*x));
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
