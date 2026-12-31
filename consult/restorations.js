'use strict';
// Each family has one patient model. Only the treatment components change.
// All views share the same camera, projection and before/after timeline.
const startViews={
 gap:{yaw:.124,pitch:.557,zoom:1},
 front:{yaw:-.16,pitch:.06,zoom:1},
 arch:{yaw:-.15,pitch:.66,zoom:1}
};
function restorationModel(T,family){
 const canvas=document.createElement('canvas'),K=theatre(T,canvas),S=dentalSurfaces(T,family!=='front');
 const {scene,cam,renderer,v,cos,sin,max,mix,clamp,ease,group,mat}=K;
 if(family==='gap')return scanGapRenderer(K,S,canvas);
 const world=group(scene),metal=mat(0xc6d6e1,.245,.74),dark=mat(0x516879,.34,.55),gold=mat(0xe4ad54,.253,.61);
 const highlight=mat(0xffbe51,.46,0,{transparent:true,opacity:.84,depthWrite:false,emissive:0x6b3f00});
 const fixture=implantFixture(K,metal,dark,gold);
 scanLighting(K,S);
 const update=family==='front'?anteriorSite(K,S,world,highlight)
   :fullArchSite(K,S,world,fixture,metal,highlight);
 const anterior=family==='front';
 const spread=t=>ease(t,34,55)*(1-ease(t,64,100));
 function render(dst,w,h,o){
   const p=ease(o.progress,0,31),lift=spread(o.progress);
   const show=o.progress>36&&o.id>0;
   const data=update(o,p,lift,show);
   S.restoration.color.set(o.naturalTone&&o.progress>99?0xffffff:0x30cecd);
   const framing=mix(spread(o.framingProgress??o.progress),1,Number(o.held||0));
   // Only a detached anterior crown needs extra room below the teeth.
   // The two panes must still share one camera scale throughout the motion.
   const needsSpace=!anterior||(o.equal?o.compareCrown:o.id===3);
   const rise=needsSpace?framing:0;
   const facing=anterior&&(o.equal?o.compareFacing:o.id===2)?framing:0;
   world.rotation.y=o.yaw-.385*facing;
   const angle=anterior?o.pitch-.11*facing:clamp(o.pitch-.152*rise,.07,1.497);
   const internals=o.solo&&!anterior;
   const y=anterior?-4.31-5.31*rise:(internals?-2.1:-1.48)+4.9*rise;
   const height=anterior?19.92+11.84*rise:39.3+5.61*rise;
   const width=anterior?17.79:41.8;
   const span=o.thumbnail?(anterior?15.5:46):max(height,width/(w/h));
   const dist=span/.539/o.zoom;
   const at=v(0,y,anterior?0:-.74);
   const eye=at.clone().add(v(0,dist*sin(angle),dist*cos(angle)));
   K.draw(w,h,{eye,at,angle:30.17,aperture:.265,ev:1.21});
   dst.drawImage(canvas,0,0,w,h);
   const project=a=>{
     const q=v(...a).applyMatrix4(world.matrixWorld).project(cam);
     return [(1+q.x)*.5,(1-q.y)*.5];
   };
   return {points:data.points.map(project),materialPoint:show?project(data.part):null,defect:project(data.gap)};
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('dental-context-lost'))});
 return {render,dispose:()=>{renderer.dispose();renderer.forceContextLoss()}};
}
