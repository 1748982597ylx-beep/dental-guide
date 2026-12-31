'use strict';
// The consultation and compact comparison use the same measured posterior segment.
// See SCANS.md for the source region, interpolated surfaces and licence.
function implantFixture(K,metal,dark,gold){
  const {group,lathe,grid,cos,sin,tau,ease,torus,rod}=K;
  return function fixture(parent,x,z,button=false){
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
 };
}
function scanLighting(K,S){
  const {T,key,lamp,chair,scene}=K;
  key.position.set(-38,60,68);
  key.intensity=1.58;
  lamp.position.set(-17,21,31);
  lamp.intensity=782;
  chair.intensity=1975;
  const rimLight=new T.DirectionalLight(0xd6eeff,.78);
  rimLight.position.set(36,21,-25);
  scene.add(rimLight);
  // The source is monochrome. All colours, gloss and relief are illustrative.
  S.enamel.clearcoat=.58;S.enamel.clearcoatRoughness=.154;
  S.restoration.clearcoat=.63;S.tissue.bumpScale=.187;
  S.tissue.clearcoatRoughness=.182;S.tissue.clearcoat=.445;
  S.enamel.bumpScale=.053;S.enamel.roughness=.218;S.enamel.envMapIntensity=.83;
}

function posteriorScan(K,S,base){
  const data=SCAN_MESH,{T,C,cos,sin,abs,max,min,mesh,bell,ease,clamp,mix}=K;
  const locations=[[-9.18,-1.22],[-.25,-.92],[9.39,-.04]];
  const ivory=C(0xfff5e3),amber=C(0xefd0a1),opal=C(0xe3f1ff),deep=C(0xc04d63),gingiva=C(0xf28584),lip=C(0xffb2a5);
  const bytes=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
  function decode(key) {
    const o=data[key],xyz=new Int16Array(bytes(o.p).buffer);
    let f=new Uint16Array(bytes(o.f).buffer);
    if(o.size){
      const [n,m]=o.size,faces=new Uint16Array((n-1)*(m-1)*6+f.length);
      let j=0;
      for(let r=0;r<m-1;r++)for(let c=0;c<n-1;c++){
        const i=r*n+c;
        faces[j++]=i;faces[j++]=i+n;faces[j++]=i+n+1;
        faces[j++]=i;faces[j++]=i+n+1;faces[j++]=i+1;
      }
      faces.set(f,j);f=faces;
    }
    return {v:Float32Array.from(xyz,a=>a*.001),f,d:o.d&&bytes(o.d)};
  }
  const tissue=decode('tissue'),teeth=['premolar','donor','molar'].map(decode);
  function mapped(parent,source,material,fn) {
    const pos=source.v.slice(),col=new Float32Array(pos.length),uv=new Float32Array(pos.length/3*2);
    for(let i=0,k=0;i<pos.length;i+=3,k+=2){
      const x=pos[i],y=pos[i+1],z=pos[i+2],ao=source.d[k]/255,crease=source.d[k+1]*1.22/255-.22;
      const [X,Y,Z,c,u,w]=fn(x,y,z,ao,crease);
      pos[i]=X;pos[i+1]=Y;pos[i+2]=Z;c.toArray(col,i);uv[k]=u;uv[k+1]=w;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));
    g.setIndex(new T.BufferAttribute(source.f,1));g.computeVertexNormals();g.computeBoundingSphere();
    return mesh(parent,g,material);
  }
  function gingivalLayer(cut,occupied=false) {
    return mapped(base,tissue,S.tissue,(x,y,z,ao,cavity)=>{
      const dist=abs(x+.25),t=cut?ease(dist,5.02,3.81):0;
      const foot=ease(y,-6.71,-9.36),wall=ease(y,-1.2,-7.6);
      const papilla=(1.32*bell((x+5.65)/1.27)+1.48*bell((x-4.72)/1.51))*bell((z+.12)/3.29)*ease(y,-1.,1.51);
      const end=ease(abs(x-.53),13.1,16.16);
      const X=.53+(x-.53)*(1-.014*wall-.028*foot*end);
      const Y=mix(y,-9.35,foot)+papilla-(occupied?1.18*bell(x/3.75)*ease(y,-4,.34):0)-.34*end*ease(y,-3,2);
      const rollOff=(.26*foot+.27*wall*end)*Math.sign(z+.68);
      const shape=.19*bell((y+2.67)/2.5)*sin(x*.74+.6*z)+.08*wall*cos(x*1.84+y*.28);
      const Z=mix(z-rollOff+shape,min(z,-1.28),t);
      const vein=.26*sin(x*1.61+z*.65)+.25*sin(x*2.75+.84*y)+.14*cos(x*3.62+z);
      const attached=ease(y+.72*sin(.73*x+.54*z)+vein,-8.16,-1.12);
      const baseShade=deep.clone().lerp(gingiva,attached);
      const roll=bell((y+.59-.68*cos(x*.59)+.17*z)/1.03);
      const c=baseShade.lerp(lip,roll*.33+.135*ease(y,-.42,1.8));
      const tint=1+.067*vein+.035*cos(3.43*z+1.17*x)+.026*sin(2.52*y+1.77*x+.49*z);
      c.multiplyScalar(tint*(1-.53*ao-.071*cavity-.06*foot)*(1-.119*t));
      return [X,Y,Z,c,(x+.24*z)/13.46,(y-.74*z+.14*x)/12.72];
    });
  }
  function cervical(k,x,z){
    const [cx,cz]=locations[k];
    const w=k===0?3.47:5.15;
    const neck=mix(k===0?1.55:1.29,k===0?.035:-1.03,ease(z-cz,-2.43,2.17));
    return neck+(k===0?1.93:2.08)*clamp(((x-cx)/w)**2)+.123*sin(x*1.9);
  }
  function makeTooth(parent,k,style='native'){
    const [cx,cz]=locations[k],own=style==='native',isCap=style==='cover',rpd=style==='removable';
    const height=[7.88,8.67,7.63][k];
    const part=mapped(parent,teeth[k],own?S.enamel:S.restoration,(x,y,z,ao,crease)=>{
      let X=x,Y=y,Z=z;
      if(isCap){
        const stop=cervical(k,x,z)-.936;
        const t=ease(y,stop+2.31,stop-1.0);
        Y=stop+.5*(y-stop+Math.hypot(y-stop,.759));
        const r=1.003-.025*t;
        X=cx+(x-cx)*r; Z=cz+(z-cz)*r;
      }else if(!own){
        const t=clamp((y+1.89)/10.58);
        const end=rpd?.93:-.19;
        Y=mix(end,8.38,Math.pow(t,rpd?1.42:1.315));
        const neck=ease(t,.585,.079);
        const r=(rpd?1.006:1.035)-neck*.239;
        // Fit the non-visible contact areas using the shortest gap to each scanned neighbour.
        const contact=(x<cx?-.629:.181)*ease(abs(x-cx),1.,4.5)*(.59+.41*ease(Y,1.45,4.1));
        X=cx+(x-cx)*r+contact;Z=cz+(z-cz)*r+.24;
      }
      const sat=ease(y,0,height*.654);
      const tip=ease(y,height*.672,height+.21);
      const fissure=max(0,crease)*ease(y,4.8,6.5);
      const body=amber.clone().lerp(ivory,sat).lerp(opal,.58*tip);
      const lobe=.021*cos(x*2.44+y*.29+z*1.35)+.011*sin(5.04*x-.83*y+z);
      const stain=C(0xa46531);
      body.lerp(stain,.671*fissure).multiplyScalar((1+.021*sin(.94*x+z)+lobe)
        *(1-(own?.48:.32)*ao-.178*crease-.124*fissure));
      if(!own)body.lerp(ivory,.089);
      body.multiplyScalar(1.105);
      return [X-cx,Y,Z-cz,body,(x-.53*z)/9.53,(y+.24*z)/10.57];
    });
    part.position.set(cx,0,cz);return part;
  }
  return {locations,makeTooth,gingivalLayer,decode};
}
