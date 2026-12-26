'use strict';
// One WebGL context, a common local frame and a common camera for both options.
function consultationModel(T) {
  const buffer=document.createElement('canvas'),K=theatre(T,buffer),A=dentalForms(K);
  const {scene,cam,renderer,v,C,cos,sin,pi,abs,max,min,hypot,atan2,mix,clamp,ease,group,mat,mesh}=K;
  const {tooth,arch,roots,original,prepared,ceramic,fine}=A;
  const top=original.attributes.position;
  const sourceColour=original.attributes.color;
  const shaded=(hex,k=1)=>C(hex).multiplyScalar(k);
  const kept=mat(0xffffff,.315,0,{vertexColors:true,bumpMap:fine,bumpScale:.014,envMapIntensity:.77});
  const working=mesh(tooth,original.clone(),kept);
  working.frustumCulled=false;
  const removable=group(tooth);
  const cyan=mat(0x58c8cb,.205,.022,{envMapIntensity:.94});
  const inner=mat(0x389da7,.362,.01,{envMapIntensity:.65});
  cyan.onBeforeCompile=inner.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float cutDepth;varying float margin;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n margin = cutDepth;');
    shader.fragmentShader='varying float margin;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(margin < 0.008) discard;');
  };
  const natural=ceramic.clone();
  natural.roughness=.228;
  // The common lesion is a shallow irregular loss in the occlusal table.
  // Three local preparations and one full coverage contour share the margins
  // of the same reference surface. The illustrated preparations cannot be
  // used to estimate a patient's tooth reduction.
  function specimen(id){
    const g=id===4?prepared.clone():original.clone();
    const {position:p,color:c}=g.attributes;
    const active=new Uint8Array(p.count),deviation=new Float32Array(p.count);
    for(let k=0;k<p.count;k++){
      const x=top.getX(k),z=top.getZ(k),y=top.getY(k);
      const white=C().fromBufferAttribute(sourceColour,k).lerp(C(0xfff6dc),.22);
      let shade=white,d=0;
      if(id!==4){
        // Inner contours share a longitudinal groove and retain cusps on
        // either side. The overlay extends over the weakened buccal cusps.
        const r=id===0?1:id===1?1.095:1.175;
        const X=(x+.29+.124*cos(1.88*z)-.068*sin(2.32*x))/(1.69*r);
        const Z=(z-.24)/(2.79*r);
        const a=atan2(X,Z);
        const uneven=id===0?.05*sin(8*a+.2)+.034*cos(13*a):id===1?.022*sin(8*a):.005*sin(8*a);
        const edge=(abs(X)**2.48+abs(Z)**2.48)**(1/2.48)+uneven-.064*cos(5*a)-.05*cos(a*2);
        const interior=1-ease(edge,id===0?.43:.69,1);
        const mask=interior*ease(y,4.69,5.93);
        const damage=id===0;
        const floor=damage?4.37+.12*cos(5*x)*sin(5.8*z)+.094*cos(7.6*z+x):id===1?4.16+.084*cos(2*x+z):4.04+.045*z*z;
        const inside=mix(y,min(y,floor),mask);
        let Y=inside;
        if(id===3){
          const width=ease(-x,.53,2.17)*(1-ease(abs(z-.86),2.54,3.73));
          const cover=width*ease(y,3.88,6.24);
          const h=4.93+.186*(y-4.65)+.08*cos(z*1.8);
          Y=min(inside,mix(y,min(y,h),cover));
          // A small inward slope under the cap, on the cheek side only.
          p.setX(k,x+.52*width*ease(y,4.36,5.78)*ease(-x,2.91,5));
        }
        p.setY(k,Y);
        d=hypot(Y-y,p.getX(k)-x);
        if(d>.0001){
          const shadeCore=damage?shaded(0xb96a36,.95+.1*cos(z*7.4)*sin(x*9.25)):C(0xf6cc8c);
          shade=white.clone().lerp(damage?C(0xd6934a):C(0xffdfad),ease(d,0,.32));
          shade.lerp(shadeCore,ease(d,.275,1.7));
        }
      }else{
        d=hypot(p.getX(k)-x,p.getY(k)-y,p.getZ(k)-z);
        shade=white.clone().lerp(C().fromBufferAttribute(c,k),ease(d,.001,.92));
      }
      c.setXYZ(k,shade.r,shade.g,shade.b);
      deviation[k]=d;
      if(d>.0001)active[k]=1;
      else p.setXYZ(k,x,y,z);
    }
    g.computeVertexNormals();
    if(id===0)return {g};
    // The exposed and fitting surfaces meet at the last unaltered row.
    // Only faces touching the altered footprint belong to the repair.
    const ref=original.index.array,faces=[];
    for(let j=0;j<ref.length;j+=3){
      const a=ref[j],b=ref[j+1],c=ref[j+2];
      if(active[a]||active[b]||active[c])faces.push(a,b,c);
    }
    const outside=original.clone(),inside=g.clone();
    // Smooth the footprint without altering the neighbouring natural surface.
    const delta=new T.BufferAttribute(deviation,1);
    outside.setAttribute('cutDepth',delta);inside.setAttribute('cutDepth',delta);
    outside.setIndex(faces);inside.setIndex(faces);
    const o=group(removable);
    const exterior=mesh(o,outside,cyan),seat=mesh(o,inside,inner);
    seat.castShadow=exterior.castShadow=false;
    seat.renderOrder=1;exterior.renderOrder=2;
    seat.material.polygonOffset=true;seat.material.polygonOffsetFactor=1;seat.material.polygonOffsetUnits=1;
    exterior.material.polygonOffset=natural.polygonOffset=true;
    exterior.material.polygonOffsetFactor=natural.polygonOffsetFactor=-1;
    exterior.material.polygonOffsetUnits=natural.polygonOffsetUnits=-1;
    if(id===1)seat.visible=false;
    // The original geometry is the tooth-coloured outer surface at seating.
    return {g,o,exterior,seat,faces};
  }
  const options=[0,1,2,3,4].map(specimen);
  const raw=options[0].g;
  let token='',resin=-1;
  function moveAttribute(dest,start,end,u){
    const a=start.array,b=end.array,out=dest.array;
    for(let j=0;j<out.length;j++)out[j]=mix(a[j],b[j],u);
    dest.needsUpdate=true;
  }
  function morph(id,amount){
    const key=amount===0?'raw':id+'/'+amount;
    if(key===token)return;
    token=key;
    const g=working.geometry;
    for(const name of ['position','color','normal'])
      moveAttribute(g.attributes[name],raw.attributes[name],options[id].g.attributes[name],amount);
  }
  // Composite is placed in situ. Its free face grows out of the cavity,
  // never floats above it as a pre-made piece.
  function addComposite(u){
    if(resin===u)return;
    resin=u;
    const {g,exterior:e}=options[1],out=e.geometry.attributes.position;
    const a=g.attributes.position;
    for(let j=0;j<top.count;j++){
      const x=top.getX(j),y=top.getY(j),z=top.getZ(j);
      const s=clamp(u+.4*u*(1-u)*cos(z*1.34+x*.44));
      out.setY(j,mix(a.getY(j),y,s));
    }
    out.needsUpdate=true;e.geometry.computeVertexNormals();
  }
  const pos=(m,pt)=>pt.applyMatrix4(m.matrixWorld).project(cam);
  function render(dst,width,height,state){
    const {id,progress=0,yaw=.069,pitch=.676,zoom=1,solo=false,naturalTone=false,thumbnail=false,held=false}=state;
    const w=Math.round(width),h=Math.round(height);
    const t=id?clamp(progress/100):0;
    const preparation=ease(t,0,.31);
    const show=t>.326;
    const insertion=ease(t,.635,1);
    const rise=ease(t,.326,.57);
    const lift=rise*(1-insertion);
    const buildup=ease(t,.345,1);
    const naturalLook=naturalTone&&t>.994;
    morph(id,preparation);
    roots.visible=solo;
    arch.visible=!solo;
    for(let i=1;i<=4;i++){
      const item=options[i];
      item.o.visible=id===i&&show;
      if(item.o.visible){
        if(id===1)addComposite(buildup);
        item.o.position.set(0,id===1?0:lift*(id===4?11.48:7.63),0);
        item.exterior.material=naturalLook?natural:cyan;
        item.seat.visible=id!==1&&lift>.001;
      }
    }
    // In paired mode match the magnification and pose, independent of plan.
    const framing=mix(lift,1,Number(held));
    const scaleLift=state.equal?framing:id===4?framing:(id===1?0:.58*framing);
    tooth.rotation.y=pi/2+yaw;
    const theta=clamp(pitch-(solo?.116:.469)*scaleLift,.035,1.515);
    const interior=solo?(-2.11+6.37*scaleLift):(3.62+6.77*scaleLift);
    const ratio=w/h;
    const field=solo?max(26.73+12.01*scaleLift,16.52/ratio):
        max(14.1+11.61*scaleLift,(thumbnail?12.73:16.85)/ratio);
    const dist=field/.539/zoom;
    const look={eye:v(0,interior+dist*sin(theta),dist*cos(theta)),at:v(0,interior,0),angle:30.17,aperture:solo?0:.38,ev:1.22};
    K.draw(w,h,look,null);dst.drawImage(buffer,0,0,w,h);
    const mousePoint=(obj,p)=>{
      const q=pos(obj,p);return [(q.x+1)*.5,(1-q.y)*.5];
    };
    const changed=options[id];
    const materialPoint=show?mousePoint(changed.o,id===4?v(-2.2,4.68,.17):id===3?v(-2.31,6.13,.61):v(-.5,id===1?4.26+2.27*buildup:6.47,.23)):null;
    const defect=mousePoint(tooth,v(-.19,6.58,0));
    const zone=mousePoint(tooth,v(-3,4.82,1.01));
    return {materialPoint,defect,zone};
  }
  function dispose(){
    scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
    renderer.dispose();
  }
  buffer.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('dental-context-lost'))});
  return {render,dispose};
}
