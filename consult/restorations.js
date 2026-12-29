'use strict';
// Each family has one patient model. Only the treatment components change.
// All views share the same camera, projection and before/after timeline.
const startViews={
 gap:{yaw:-.122,pitch:.469,zoom:1},
 front:{yaw:-.16,pitch:.06,zoom:1},
 arch:{yaw:-.15,pitch:.66,zoom:1}
};
function restorationModel(T,family){
 const canvas=document.createElement('canvas'),K=theatre(T,canvas),A=family==='gap'?null:dentalForms(K);
 const {scene,cam,renderer,v,C,cos,sin,pi,tau,abs,max,min,pow,sqrt,mix,clamp,ease,sgn,bell,
   add,group,scale,rot,mat,mesh,ball,rod,torus,tube,grid,lathe,curve,uv,surfaceTexture}=K;
 if(A)scene.remove(A.tooth);
 const world=group(scene),porcelain=mat(0x28bdb6,.244,.01,{envMapIntensity:.74});
 const pearl=mat(0xfff1df,.25,0,{envMapIntensity:.79}),lining=mat(0x177e82,.44);
 const metal=mat(0xc6d6e1,.245,.74),dark=mat(0x516879,.34,.55),gold=mat(0xe4ad54,.253,.61);
 const pink=mat(0xf09597,.315,0,{envMapIntensity:.52});
 const highlight=mat(0xffbe51,.46,0,{transparent:true,opacity:.84,depthWrite:false,emissive:0x6b3f00});
 const gums=mat(0xffffff,.354,0,{vertexColors:true,bumpMap:A?.fine||null,bumpScale:.083,envMapIntensity:.51});
 const bone=mat(0xf1ce9e,.68,0,{bumpMap:surfaceTexture(6,.94),bumpScale:.285,envMapIntensity:.45,emissive:0x482f1c});
 const teeth=[];
 function tint(m){teeth.push(m);return m}
 function tissue(y,t){return C(0xb44761).lerp(C(0xffa9a0),ease(y,-6.8,1.8)).multiplyScalar(.956+.03*sin(t*2.3)+.023*cos(6*t))}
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
 // Closed profiles for the denture base and the edentulous lower ridge.
 function arch(){
   const jaw=group(world),moving=group(world),implants=group(world),fasteners=group(world);
   const archPoint=(a,r=0)=>[(22.6+r)*sin(a),0,(29+r)*cos(a)-8.2];
   function saddle(parent,colour,y,thick,breadth,limit){
     const g=grid(parent,colour,60,140,(b,t)=>{
       const a=limit*(2*t-1),cap=pow(clamp(min(t,1-t)*21),.44),edge=sgn(cos(b),.69);
       const [x,,z]=archPoint(a,(breadth+.36*cos(9*a))*edge*cap);
       const yy=y+(thick+.23*cos(14*a))*sgn(sin(b),.64)*cap+.44*abs(a);
       return [x,yy,z,colour===gums?tissue(yy,17*a+b):null];
     });
     uv(g,60,140,1.7,4);return g;
   }
   saddle(jaw,gums,-7.2,7.18,6.32,2.215);
   const contact=tube(jaw,highlight,Array.from({length:35},(_,i)=>{
     const a=(i-17)*.111,[x,,z]=archPoint(a);return [x,.3+.44*abs(a),z];
   }),.72,92);
   const base=saddle(moving,pink,1.2,3.38,6.01,2.121);
   const fixed=saddle(moving,pink,3.06,1.68,4.5,2.02);
   const teethRow=group(moving,0,3.64,0);
   for(const sign of [-1,1]){
     for(const [i,a,width] of [[6,.124,1.02],[5,.382,1],[4,.647,1],[3,.915,1],[2,1.182,1.07],[1,1.501,.98],[0,1.873,1.048]]){
       const [x,,z]=archPoint(a*sign);
       const item=A.crown(teethRow,i),tooth=item.children[0];tint(tooth);
       item.position.set(x,.6*abs(a),z);item.rotation.y=pi/2+sign*a;
       scale(item,.95,i>3?.95:1.03,width);
     }
   }
   const clip=group(implants),screws=group(implants);
   const bar=group(fasteners);
   tube(bar,metal,Array.from({length:27},(_,i)=>{
     const [x,,z]=archPoint((i-13)*.132);return [x,2.56,z];
   }),1.45,90);
   for(const sign of [-1,1]){
     const [x,,z]=archPoint(sign*.647);fixture(clip,x,z,true);
     for(const a of [.364,1.24]){
       const [x,,z]=archPoint(sign*a);fixture(screws,x,z);
       rod(bar,metal,x,1.92,z,2.44,2.04,2.27);
     }
   }
   // Internal view keeps the same tooth positions, but exposes the anchors.
   const core=saddle(world,bone,-10.83,3.97,5.5,2.15);
   scale(world,.62);
   return (o,p,lift,show)=>{
     const k=o.id,over=k===2,locked=k===3;
     contact.visible=k===1&&p>0&&!show;
     jaw.visible=!o.solo;core.visible=o.solo;
     moving.visible=show;moving.position.y=lift*16;
     base.visible=!locked;fixed.visible=locked;
     implants.visible=k>1&&p>0;
     implants.scale.y=p;
     clip.visible=over;screws.visible=locked;
     fasteners.visible=locked&&show;
     fasteners.position.y=lift*16;
     const gap=[-14,.2,14],other=[16,.32,12];
     const part=[-5.4,10+moving.position.y,22];
     const anchor=over?[13.54,1.54,15]:locked?[8,4,19]:other;
     return {gap,part,points:!p?[gap,other]:show?[part,lift>.2?anchor:[15,3,17]]:k===1?[gap,other]:[over?[-13.6,1.5,15]:[-8,4,19],anchor]};
   };
 }
 function gap(){return singleToothSite(K,world,fixture)}
 function front(){
   add(scene,new T.DirectionalLight(0xfff4e9,1.22),4,-17,44);
   const enamel=A.ceramic,incisor=group(world),resin=group(world),veneer=group(world),crown=group(world);
   const gum=grid(world,gums,90,140,(a,t)=>{
     const x=(t-.5)*31,w=sgn(cos(a),.67),d=abs(x),h=1.73*bell((d-4.43)/1.89)+1.12*bell((d-12.66)/2.03);
     const y=7.92-(7.96+h)*sgn(sin(a),.64)+.68*w*w+.16*sin(x*.83);
     const z=w*(5.1+.21*sin(1.1*x)+.13*cos(y*1.15))*pow(clamp(min(t,1-t)*10),.34)-.0095*x*x;
     return [x,y,z,tissue(-y,2*a+x)];
   });
   uv(gum,90,140,1.3,2.33);
   // The chip boundary is a single curve shared by the tooth and filling.
   function enamelPoint(a,t,chip=0,reduce=0,cover=false){
     const u=sgn(cos(a),.58),w=sgn(sin(a),.73),tip=ease(t,.923,1);
     const x=u*curve([3.47,3.91,4.27,4.43,4.49,4.45,4.31],t)*(1-.028*tip);
     const damage=ease(t,.52,.98)*max(0,(u-.185)*3.81+.085*cos(u*19));
     const y=1.04-11.23*t+.582*u*u*t*t+.079*cos(10*u)*t+.22*tip+chip*damage;
     const z=w*(curve([2.94,3.43,3.39,3.06,2.52,1.62,.68],t)*(1-tip)+.025)+1.52*t-.292*u*u+.115*cos(6*u)*sin(pi*t);
     const fade=ease(t,.12,.42);
     const color=C(0xeac088).lerp(C(0xffedcf),ease(t,0,.61)).lerp(C(0xe1edf2),.4*ease(t,.72,1))
       .multiplyScalar(.987-.115*abs(u)**7+.022*sin(u*11)-.17*bell((t-.117)/.079));
     if(chip&&damage>.02)color.lerp(C(0xc58341),ease(t,.861,1)*.8);
     if(reduce)color.lerp(C(0xeeb96b),reduce*fade*(cover?1:ease(w,-.3,.38)));
     return [x*(1-(cover?.24:.026)*fade*reduce),y+reduce*fade*t*(cover?1.89:.46),
       z-(cover?(z-1.16*t)*.304*reduce:.68*reduce*ease(w,-.26,.58))*fade,color];
   }
   const center=uv(grid(incisor,enamel,112,72,(a,t)=>enamelPoint(a,t,1)),112,72);
   const chipEdge=tube(incisor,highlight,[[.86,-10.03,1.82],[2.05,-9.02,1.89],[3.35,-7.78,1.79],[4.2,-6.65,1.32]],.2);
   for(const side of [-1,1]){
     const obj=uv(grid(world,enamel,92,54,(a,t)=>enamelPoint(a,t)),92,54);
     obj.position.set(side*(side<0?8.38:8.98),side<0?.7:.075,-.86);
     obj.rotation.y=side*.211;obj.scale.x=side<0?.876:1;
   }
   // A wedge closes the chip, a thin facing follows the labial surface,
   // the crown encloses both faces and the incisal edge.
   const patch=tint(grid(resin,porcelain,94,34,(a,t)=>enamelPoint(a,t)));
   for(const z of [0,-.27]){
     const sheet=grid(veneer,z?lining:porcelain,106,48,(u,t)=>{
       const [x,y,p]=enamelPoint(pi*(1.061*u-.0305),.034+.966*t);
       return [x*1.009,y-.061,p+.116+z];
     },false);
     if(!z)tint(sheet);
   }
   tint(grid(crown,porcelain,115,56,(a,t)=>{
     const [x,y,z]=enamelPoint(a,.028+.972*t);return [1.007*x,y-.02,1.021*z];
   }));
   grid(crown,lining,84,41,(a,t)=>{
     const [x,y,z]=enamelPoint(a,.12+.88*t,1,1,true);return [x*.984,y+.029,z*.976];
   });
   let prev='',build=-1;
   return (o,p,lift,show)=>{
     const k=o.id,shaping=k===1?0:p,signature=shaping+'/'+k;
     chipEdge.visible=k===1&&p>0&&!show;
     if(prev!==signature){
       center.shape((a,t)=>enamelPoint(a,t,1,shaping,k===3));prev=signature;
     }
     const fill=ease(o.progress,39,91);
     if(show&&k===1&&fill!==build){
       build=fill;
       patch.shape((u,t)=>{
         const a=u<pi?u/2.064:tau-(tau-u)/2.064;
         const begin=1-.38*clamp((sgn(cos(a),.58)-.17)/.83);
         const [x,y,z]=enamelPoint(a,begin+t*(1-begin),1-fill);
         return [x+.018,y-.026,z+(u<pi?.041:-.041)];
       });
     }
     resin.visible=k===1&&show;veneer.visible=k===2&&show;crown.visible=k===3&&show;
     veneer.position.set(0,-1.25*lift,7.72*lift);
     crown.position.y=-11.43*lift;
     const gap=[2.92,-8.45,2.79],next=[-2.2,-5.2,3.45];
     const part=k===1?[3.29,-8.44,2.37]:[-1.5,-5.67+(k===3?crown.position.y:veneer.position.y),3.91+(k===2?veneer.position.z:0)];
     return {gap,part,points:!p?[gap,next]:show?[part,k===1?next:k===2?[3.14,-3.39,2.2]:lift>.4?[1,-4,2.57]:[3.64,-3.6,2.5]]:
       k===1?[gap,next]:[[-1.47,-4.83,2.64],[3,-6,2.26]]};
   };
 }
 const update={gap,arch,front}[family]();
 const anterior=family==='front',full=family==='arch';
 const spread=t=>ease(t,34,55)*(1-ease(t,64,100));
 function render(dst,w,h,o){
   const p=ease(o.progress,0,31),lift=spread(o.progress);
   const show=o.progress>36&&o.id>0;
   const data=update(o,p,lift,show);
   for(const tooth of teeth)tooth.material=o.naturalTone&&o.progress>99?pearl:porcelain;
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
