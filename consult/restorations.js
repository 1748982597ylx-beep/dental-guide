'use strict';
// Each family has one patient model. Only the treatment components change.
// All views share the same camera, projection and before/after timeline.
const startViews={
 gap:{yaw:-.122,pitch:.469,zoom:1},
 front:{yaw:-.16,pitch:.06,zoom:1},
 arch:{yaw:-.15,pitch:.66,zoom:1}
};
function restorationModel(T,family){
 const canvas=document.createElement('canvas'),K=theatre(T,canvas),S=dentalSurfaces(T,family!=='front');
 const {scene,cam,renderer,v,C,cos,sin,pi,tau,abs,max,mix,clamp,ease,
   group,mat,rod,torus,grid,lathe}=K;
 const world=group(scene),metal=mat(0xc6d6e1,.245,.74),dark=mat(0x516879,.34,.55),gold=mat(0xe4ad54,.253,.61);
 const highlight=mat(0xffbe51,.46,0,{transparent:true,opacity:.84,depthWrite:false,emissive:0x6b3f00});
 function fixture(parent,x,z,button=false){
   const part=group(parent,x,0,z);
   lathe(part,metal,[[-11.7,0],[-11.5,.86],[-10.9,1.34],[-8,1.52],[-2,1.77],[-1.48,1.91],[-1,1.93],[-.88,1.74],[-.84,0]]);
   // One continuous tapered helical thread.
   grid(part,metal,5,500,(s,t,j,i)=>{
     const a=t*tau*12.8,rad=(1.79-.23*t-.26*t*t)+[0,.37,.39,.34,0,0][i]*ease(t,0,.036)*(1-ease(t,.915,1));
     return [rad*cos(a),-1.55-9.58*t-.57*s,rad*sin(a)];
   },false);
   torus(part,dark,0,-1.41,0,1.86,.072);
   if(button){
     lathe(part,gold,[[-.86,1.59],[.29,1.6],[.55,1.92],[1.22,1.94],[1.5,1.73],[1.5,0]]);
     torus(part,metal,0,.21,0,1.59,.105);
     rod(part,dark,0,1.53,0,.89,.9,.08,6);
   }else{
     lathe(part,metal,[[-.91,1.81],[-.6,1.76],[.68,2.26],[1.02,2.58],[1.35,2.53],[1.45,1.97],[4.09,1.53],[4.26,1.34],[4.27,0]]);
     torus(part,dark,0,1.29,0,2.52,.074);
     rod(part,dark,0,4.27,0,.77,.77,.05,6);
   }
   return part;
 }
 const update=family==='gap'?singleToothSite(K,world,fixture,S)
   :family==='front'?anteriorSite(K,S,world,highlight)
   :fullArchSite(K,S,world,fixture,metal,highlight);
 const anterior=family==='front',full=family==='arch';
 const spread=t=>ease(t,34,55)*(1-ease(t,64,100));
 function render(dst,w,h,o){
   const p=ease(o.progress,0,31),lift=spread(o.progress);
   const show=o.progress>36&&o.id>0;
   const data=update(o,p,lift,show);
   if(family!=='gap')S.restoration.color.set(o.naturalTone&&o.progress>99?0xffffff:0x30cecd);
   const framing=mix(spread(o.framingProgress??o.progress),1,Number(o.held||0));
   // Only a detached anterior crown needs extra room below the teeth.
   // The two panes must still share one camera scale throughout the motion.
   const needsSpace=!anterior||(o.equal?o.compareCrown:o.id===3);
   const rise=needsSpace?framing:0;
   const facing=anterior&&(o.equal?o.compareFacing:o.id===2)?framing:0;
   world.rotation.y=o.yaw-.59*facing;
   const angle=anterior?o.pitch-.11*facing:clamp(o.pitch-(full?.152:.17)*rise,.07,1.497);
   const internals=o.solo&&!anterior;
   const y=full?(internals?-2.1:-1.48)+4.9*rise:anterior?-4.31-5.31*rise:(internals?-1.87:1.19)+4.82*rise;
   const height=full?41+7*rise:anterior?19.92+12.72*rise:(internals?29.5:22.85)+9.74*rise;
   const width=full?41.8:anterior?17.79:o.equal?40.21:31.8;
   const span=o.thumbnail?(full?39:anterior?14.3:o.id===1?23.2:31):max(height,width/(w/h));
   // Keep the lower edge in frame as the cutaway turns toward the viewer.
   const side=family==='gap'&&internals?ease(abs(sin(o.yaw)),.19,.91):0;
   const dist=span*(1+.129*side)/.539/o.zoom;
   const at=v(0,y,full?-.74:0);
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
