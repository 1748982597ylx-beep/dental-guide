'use strict';
// One WebGL context, a common local frame and a common camera for both options.
function consultationModel(T) {
  const buffer=document.createElement('canvas'),K=theatre(T,buffer),A=dentalForms(K);
  const {scene,cam,renderer,v,C,cos,sin,pi,abs,max,min,hypot,atan2,mix,clamp,ease,group,mat,mesh}=K;
  const {tooth,arch,roots,original,prepared,S,normals}=A;
  const top=original.attributes.position;
  const sourceColour=original.attributes.color;
  const shaded=(hex,k=1)=>C(hex).multiplyScalar(k);
  const kept=S.enamel;
  const working=mesh(tooth,original.clone(),kept);
  working.frustumCulled=false;
  const removable=group(tooth);
  const cyan=S.restoration;
  const inner=mat(0x218c90,.36,.01,{envMapIntensity:.59});
  const margin=shader=>{
    shader.vertexShader='attribute float cutDepth;varying float margin;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n margin = cutDepth;');
    shader.fragmentShader='varying float margin;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(margin < 0.0) discard;');
  };
  const coat=cyan.onBeforeCompile;
  cyan.onBeforeCompile=shader=>{coat(shader);margin(shader)};
  inner.onBeforeCompile=margin;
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
      const white=C().fromBufferAttribute(sourceColour,k);
      let shade=white,d=0,border=0;
      if(id!==4){
        // Inner contours share a longitudinal groove and retain cusps on
        // either side. The overlay extends over the weakened buccal cusps.
        const r=id===0?.935:id===1?1.035:1.155;
        const X=(x+.29+.124*cos(1.88*z)-.068*sin(2.32*x))/(1.69*r);
        const Z=(z-.24)/(2.79*r);
        const a=atan2(X,Z);
        const uneven=id===0?.04*sin(8*a+.2)+.028*cos(13*a):id===1?.018*sin(8*a):.005*sin(8*a);
        const edge=(abs(X)**2.48+abs(Z)**2.48)**(1/2.48)+uneven-.064*cos(5*a)-.05*cos(a*2);
        const interior=1-ease(edge,id===0?.43:.69,1);
        const mask=interior*ease(y,4.69,5.93);
        const damage=id===0;
        const floor=damage?4.82+.075*cos(5*x)*sin(5.8*z)+.062*cos(7.6*z+x):id===1?4.59+.084*cos(2*x+z):4.45+.045*z*z;
        const inside=mix(y,min(y,floor),mask);
        let Y=inside;
        // Interpolate the signed boundary across the scan triangles. A
        // clamped depth by itself gives the seated inlay a serrated outline.
        border=min(.978-edge,y-4.84,y-floor-.016);
        if(id===3){
          const width=ease(-x,.53,2.17)*(1-ease(abs(z-.86),2.54,3.73));
          const cover=width*ease(y,3.88,6.24);
          const h=4.93+.186*(y-4.65)+.08*cos(z*1.8);
          const cap=mix(y,min(y,h),cover);
          const blend=.57*width*mask;
          Y=min(inside,cap)-(blend>0?max(0,blend-abs(inside-cap))**2/(4*blend):0);
          border=max(border,min(-x-.598,3.63-abs(z-.86),y-4.56));
          // A small inward slope under the cap, on the cheek side only.
          p.setX(k,x+.52*width*ease(y,4.36,5.78)*ease(-x,2.91,5));
        }
        p.setY(k,Y);
        d=hypot(Y-y,p.getX(k)-x);
        if(d>.0001){
          const shadeCore=damage?shaded(0xb9753e,.93+.16*cos(z*7.4)*sin(x*9.25)+.06*sin(15*x)):C(0xf0b55e);
          shade=white.clone().lerp(damage?C(0xe19c53):C(0xffd698),ease(d,.02,.48));
          shade.lerp(shadeCore,ease(d,.275,1.7));
        }
      }else{
        d=hypot(p.getX(k)-x,p.getY(k)-y,p.getZ(k)-z);
        shade=white.clone().lerp(C().fromBufferAttribute(c,k).lerp(C(0xf6b860),.35),ease(d,.001,.92));
      }
      c.setXYZ(k,shade.r,shade.g,shade.b);
      deviation[k]=id===4?Math.sqrt(d)-.072:min(border,Math.sqrt(d)-.032);
      if(d>.0001)active[k]=1;
      else p.setXYZ(k,x,y,z);
    }
    normals(g);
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
    exterior.material.polygonOffset=true;
    exterior.material.polygonOffsetFactor=-1;
    exterior.material.polygonOffsetUnits=-1;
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
    out.needsUpdate=true;normals(e.geometry);
  }
  const pos=(m,pt)=>pt.applyMatrix4(m.matrixWorld).project(cam);
  function render(dst,width,height,state){
    const {id,progress=0,yaw=.069,pitch=.676,zoom=1,solo=false,naturalTone=false,thumbnail=false,held=false}=state;
    const w=Math.round(width),h=Math.round(height);
    const t=id?clamp(progress/100):0;
    const preparation=ease(t,0,.31);
    // First open the field of view, then bring the custom piece in from
    // above. Never show it seated before the patient sees the trial fit.
    const show=t>(id===1?.345:.37);
    const insertion=ease(t,.635,.968);
    const lift=(1-insertion)*(1+1.15*(1-ease(t,.37,.626)));
    const viewTime=id?clamp((state.framingProgress??progress)/100):0;
    const framingLift=ease(viewTime,.313,.555)*(1-ease(viewTime,.76,1));
    const buildup=ease(t,.345,1);
    const naturalLook=naturalTone&&t>.994;
    cyan.color.set(naturalLook?0xfffdf8:0x20bfbd);
    morph(id,preparation);
    roots.visible=solo;
    arch.visible=!solo&&!thumbnail;
    for(let i=1;i<=4;i++){
      const item=options[i];
      item.o.visible=id===i&&show;
      if(item.o.visible){
        if(id===1)addComposite(buildup);
        item.o.position.set(0,id===1?0:lift*(id===4?11.48:7.63),0);
        item.seat.visible=id!==1&&lift>.001;
      }
    }
    // In paired mode match the magnification and pose, independent of plan.
    const framing=mix(framingLift,1,Number(held));
    const scaleLift=state.equal?framing:id===4?framing:(id===1?0:.58*framing);
    tooth.rotation.y=pi/2+yaw;
    const theta=clamp(pitch-(solo?.116:.469)*scaleLift,.035,1.515);
    const interior=thumbnail?3.42+(id===4?5.2:3.12)*lift:
       solo?(-2.11+6.37*scaleLift):(4.5+5.48*scaleLift);
    const ratio=w/h;
    const field=thumbnail?(id===1?15.5:id===4?24.8:20.8):
        solo?max(26.73+12.01*scaleLift,16.52/ratio):max(15.72+10.6*scaleLift,17.85/ratio);
    const dist=field/.539/zoom;
    const look={eye:v(0,interior+dist*sin(theta),dist*cos(theta)),at:v(0,interior,0),angle:30.17,aperture:solo?0:.238,ev:1.21};
    K.draw(w,h,look,null);dst.drawImage(buffer,0,0,w,h);
    const mousePoint=(obj,p)=>{
      const q=pos(obj,p);return [(q.x+1)*.5,(1-q.y)*.5];
    };
    const changed=options[id];
    const materialPoint=show?mousePoint(changed.o,id===4?v(-3.98,5.35,-1.12):id===3?v(-3.2,6.89,-.59):v(-.5,id===1?4.26+2.27*buildup:6.47,-.65)):null;
    // Labels project with the same camera as the model. Keep their ends
    // on the near edge of the cavity and the opposite, intact cusp.
    const onTooth=(x,y,z)=>mousePoint(tooth,v(x,y,z));
    return {materialPoint,defect:onTooth(.65,5.73,-.68),zone:onTooth(-2.85,4.79,1.29),
      nearCusp:onTooth(-2.72,7.72,2.38),
      prep:id===4?onTooth(-2.77,4.73,-1.02):onTooth(.53,4.96,-.56),
      cover:onTooth(-2.83,5.39,-1.2),cusp:onTooth(2.56,7.82,2.1),neighbour:onTooth(-1.05,7.12,7.48)};
  }
  function dispose(){
    scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
    renderer.dispose();
  }
  buffer.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('dental-context-lost'))});
  return {render,dispose};
}
