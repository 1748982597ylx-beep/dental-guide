'use strict';
// Only the requested grids are expanded. Both renderers use the same source
// surface coordinates. The rectangular grids are sampled in model space.
const scanGrid=(()=>{
  const cache=new Map();
  return (key,wrap=false)=>{
    if(cache.has(key))return cache.get(key);
    const [cols,rows,data]=measuredSurfaces[key];
    const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0));
    const raw=new Int16Array(bytes.buffer),channels=raw.length/cols/rows;
    const field=(u,v)=>{
      const X=wrap?(u-Math.floor(u))*cols:Math.min(1,Math.max(0,u))*(cols-1);
      const Y=Math.min(1,Math.max(0,v))*(rows-1);
      const i=Math.min(cols-1,Math.floor(X)),j=Math.floor(Y);
      const next=wrap?(i+1)%cols:Math.min(i+1,cols-1);
      const dx=X-i,dy=Y-j;
      const a=(j*cols+i)*channels,b=(j*cols+next)*channels,n=j===rows-1?0:cols*channels;
      const read=k=>.001*((raw[a+k]*(1-dx)+raw[b+k]*dx)*(1-dy)+(raw[a+n+k]*(1-dx)+raw[b+n+k]*dx)*dy);
      return channels===1?read(0):[read(0),read(1),read(2)];
    };
    cache.set(key,field);return field;
  };
})();

function scannedIncisor(K){
  const {C,cos,sin,abs,pi,ease,bell}=K;
  const ivory=C(0xfff6e5),amber=C(0xebc595),opal=C(0xd9eafb);
  // Index 3 is the contralateral central incisor from the same upper scan.
  return (a,t,i=0,side=1)=>{
    const key=['incisor','lateral','incisor','opposite'][i];
    let [x,y,z]=scanGrid(key,true)(a/(2*pi),t);
    if(i===2){x*=.895;y-=1.61*ease(t,.69,1)*Math.pow(abs(x)/4.3,1.5);z+=.58*bell(x/1.6)*sin(pi*t)}
    const lip=ease(t,.695,1);
    const c=amber.clone().lerp(ivory,ease(t,.095,.57)).lerp(opal,.62*lip);
    const lobe=.015*cos(x*4.2+y*.45)+.014*sin(6.37*x+z)+.014*cos(.44*y+x*2);
    c.multiplyScalar((1.051+lobe-.156*Math.pow(abs(cos(a)),10)-.086*bell((t-.154)/.107))*(i===1?.985:1));
    return [x,y,z,c];
  };
}

// The captured labial surface turns over a short free margin and returns
// along a reconstructed palatal wall. Tissue behind the scan is illustrative.
function anteriorRidge(K){
  const {sin,cos,pi,ease,bell,mix,C,abs}=K;
  const captured=scanGrid('frontGum');
  const deep=C(0xbf5163),pink=C(0xf48e8c),edge=C(0xffb3a0);
  return (u,t)=>{
    const s=t<=.43?1-t/.43:0;
    let [x,h,z]=captured(u,s);
    const d=ease(Math.abs(2*u-1),.893,1);
    if(t>.43){
      const amount=ease(t,.43,.612),back=ease(t,.613,1);
      const inner=-5.03-.0092*x*x-.34*cos(.85*x);
      h=mix(h,2.49+.195*sin(.72*x)+.3*cos(x*1.49),amount)+.32*sin(pi*amount);
      h=mix(h,-9.11,back);
      z=mix(z,inner,amount)-.82*back;
    }
    // Curve the cropped gum gently around the distal tooth on both sides.
    h=mix(h,-2.4,.27*d);
    z=mix(z,-1.25,.29*d);
    const c=deep.clone().lerp(pink,ease(h+.42*sin(x*.81+z*.49),-7.67,-.96));
    c.lerp(edge,.44*bell((t-.412)/.069)).multiplyScalar(1+.043*sin(x*1.48+z*.77)+.018*cos(4.4*x+.31*h)-.16*bell((t-.47)/.049));
    return [x,h,z,c];
  };
}

// 19.stl provides the dental arc and partial facial wall profile. Heights of
// a healed ridge and all internal structures are explanatory additions.
function lowerScan(){
  const samples=scanGrid('lowerRidge');
  const arc=(a,r=0,y=0)=>{
    const u=a/4.4+.5;
    const [x,z]=samples(u,0);
    const [left,back]=samples(u-.011,0),[right,front]=samples(u+.011,0);
    const dx=right-left,dz=front-back,len=Math.hypot(dx,dz)||1;
    return [x-r*dz/len,y,z+r*dx/len];
  };
  const relief=(u,t)=>{
    const value=samples(u,t)[2];
    const smooth=.5*(samples(u-.043,t)[2]+samples(u+.043,t)[2]);
    return Math.max(-1.21,Math.min(1.21,(value-smooth)*.59+.28*(value-samples(u,0)[2])));
  };
  return {arc,relief};
}
function lowerCrown(K,i,a,t,side=1){
  const {C,pi,sin,cos,ease,bell}=K;
  const [x,y,z]=scanGrid('lower'+i,true)(a/(2*pi),1-t);
  const color=C(0xe7be8d).lerp(C(0xfff2dc),ease(y,.13,5.13)).lerp(C(0xddeefe),.57*ease(y,6.24,8.92));
  const shade=1.04+.017*cos(z*3.13)-.145*bell((Math.abs(x)-.996)/.107)-.104*bell((y-.9)/.73);
  color.multiplyScalar(shade+.012*sin(7*z+4*x));
  return [side*x,y,z,color];
}
