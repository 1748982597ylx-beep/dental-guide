'use strict';
// Both viewers use the same procedural enamel, soft tissue and section textures.
// A fixed grain keeps each surface stable across tools, views and treatments.
function dentalSurfaces(T,withBone=true){
  const {cos,sin,abs,min,max,sqrt}=Math,tau=2*Math.PI;
  let seed=887166719;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const clamp=u=>min(1,max(0,u)),mix=(a,b,t)=>a+(b-a)*t,bell=t=>Math.exp(-t*t);
  const ease=(v,a=0,b=1)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const mat=(color,roughness,metalness,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...extra});
  // A repeatable, band-limited field for fine relief. No downloaded maps.
  const table=Float32Array.from({length:256*256},()=>rand());
  function noise(u,v,n){
    const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);
    const a=ease(x-i),b=ease(y-j);
    const mask=n-1,l=i&mask,r=(i+1)&mask,t=(j&mask)*256,k=((j+1)&mask)*256;
    return mix(mix(table[t+l],table[t+r],a),mix(table[k+l],table[k+r],a),b);
  }
  function texture(data,n){
    const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
    return tex;
  }
  function finish(n,sample){
    const colour=new Uint8ClampedArray(n*n*4),depth=new Uint8ClampedArray(n*n*4);
    for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
      const [r,g,b,h]=sample(x/n,y/n,k>>2);
      colour[k]=r;colour[k+1]=g;colour[k+2]=b;colour[k+3]=255;
      depth[k]=depth[k+1]=depth[k+2]=h;depth[k+3]=255;
    }
    return {map:texture(new Uint8Array(colour.buffer),n),bumpMap:texture(new Uint8Array(depth.buffer),n)};
  }
  function stipple(n,count){
    const p=new Float32Array(n*n);
    for(let i=0;i<count;i++){
      const x0=rand()*n,y0=rand()*n,diam=1.5+rand()*3.6,scale=.26+.74*rand();
      for(let j=-8;j<=8;j++)for(let k=-8;k<=8;k++){
        const x=Math.round(x0)+j,y=Math.round(y0)+k;
        const d=((x-x0)**2+1.12*(y-y0)**2)/(diam*diam);
        if(d<3)p[(y&n-1)*n+(x&n-1)]+=scale*(Math.exp(-3*d)-.14*bell((d-.87)/.38));
      }
    }
    return p;
  }
  const glaze=finish(256,(u,w)=>{
    const fleck=noise(u,w,64),bands=noise(u,w,32);
    const ring=sin(tau*(42*w+.71*noise(u,w,4)+.11*noise(u,w,16)));
    const lum=241+7*noise(u,w,8)+6*fleck+1.9*ring;
    return [lum,lum+1,lum+2,105+42*bands+20*fleck+4*ring+22*(rand()-.5)];
  });
  const dots=stipple(512,1760);
  const gingival=finish(512,(u,w,k)=>{
    const m=noise(u,w,4),c=noise(u,w,16),fine=noise(u,w,64);
    const speck=dots[k],blush=24*m+16*c+9*fine;
    const vessels=bell((noise(u+.026*c,w+.012*fine,8)-.486)/.034)*ease(m,.21,.88);
    return [220+blush*.74-39*speck,178+2.13*blush-62*speck-45*vessels,
      197+1.72*blush-56*speck-31*vessels,99+27*c+32*fine+26*rand()-136*speck-8*vessels];
  });
  // Spongy interior and a smoother rim on the section face.
  // A jittered cell lattice supplies a continuous bony network. Low frequency
  // distortion varies the pore shapes and small bridges within each tile.
  const trabeculae=withBone&&finish(512,(u,w)=>{
    const a=noise(u,w,8),b=noise(u,w,32),f=noise(u,w,128);
    const x=u*19+.81*b+.21*f,y=w*19+.68*noise(u+.27,w,32)+.16*f;
    let nearest=10,next=10;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const ix=Math.floor(x)+i,iy=Math.floor(y)+j,k=(ix+19)%19+19*((iy+19)%19);
      const d=(ix+.06+.88*table[k]-x)**2+(iy+.06+.88*table[k+391]-y)**2;
      if(d<nearest){next=nearest;nearest=d}else next=min(next,d);
    }
    const span=sqrt(next)-sqrt(nearest);
    const field=span+.246*a+.196*noise(u,w,64)+.072*f;
    const pore=ease(field,.317,.876),bridge=ease(field,.265,.449);
    const l=24*f+11*b+11*a;
    return [235+l-72*pore,212+l-99*pore-29*bridge,177+l-92*pore-36*bridge,
      205+21*f-113*pore-51*bridge];
  });
  // Two specular lobes separate the broad enamel reflection from the clear,
  // damp surface film. The soft rim is an approximation of light scattering.
  function wet(layer,rough,coat,scatter,extra={}){
    const m=new T.MeshPhysicalMaterial({
      ...layer,color:0xffffff,roughness:rough,clearcoat:coat,clearcoatRoughness:.137,
      envMapIntensity:.73,ior:1.54,side:T.DoubleSide,vertexColors:true,...extra
    });
    m.onBeforeCompile=shader=>{
      shader.uniforms.wrapColour={value:new T.Vector3(...scatter)};
      shader.fragmentShader='uniform vec3 wrapColour;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'float grazing=1.-abs(dot(normal,normalize(vViewPosition)));\n'+
        'outgoingLight+=wrapColour*(.22+.78*grazing*grazing)*sqrt(max(diffuseColor.rgb,vec3(.0)));\n'+
        '#include <opaque_fragment>');
    };
    return m;
  }
  const enamel=wet(glaze,.233,.72,[.248,.302,.368],{bumpScale:.041});
  const restoration=wet(glaze,.241,.73,[.201,.266,.313],{bumpScale:.024});
  // Preserve the patient's colour cue at the margins and let the cusp tips
  // pick up more light. Switch only the tint, never the crown's geometry.
  const coating=restoration.onBeforeCompile;
  restoration.onBeforeCompile=shader=>{
    coating(shader);
    shader.vertexShader='varying float translucency;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ntranslucency=smoothstep(3.6,8.34,position.y);');
    shader.fragmentShader='varying float translucency;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb+=vec3(.318,.096,.069)*translucency*(1.-diffuse.r);');
  };

  const tissue=wet(gingival,.334,.51,[.37,.091,.096],{bumpScale:.166,envMapIntensity:.574,ior:1.412,clearcoatRoughness:.188});
  const saddleResin=wet(gingival,.276,.51,[.206,.092,.102],{bumpScale:.021,envMapIntensity:.65});
  const rootMat=mat(0xffffff,.47,0,{...glaze,bumpScale:.086,vertexColors:true,envMapIntensity:.57});
  const prepared=mat(0xffffff,.45,0,{...glaze,bumpScale:.092,vertexColors:true,envMapIntensity:.58});
  const trabecular=withBone&&mat(0xffffff,.618,0,{...trabeculae,bumpScale:.149,envMapIntensity:.77,emissive:0x311d0f});
  const cortical=mat(0xffefd6,.59,0,{...glaze,bumpScale:.11,envMapIntensity:.78,emissive:0x47321f});
  return {wet,glaze,gingival,enamel,restoration,tissue,saddleResin,rootMat,prepared,trabecular,cortical};
}

// Share the landmarks between the chairside and procedure viewers. The
// latter uses a smaller scene scale so the instruments retain their paths.
function occlusalForm(K){
  const {sin,cos,abs,bell,mix,ease}=K;
  // The three silhouettes and occlusal tables are deliberately distinct.
  // Each cusp has a centre, a mesiodistal and buccolingual radius and a height.
  const cusps=[
    [[-.065,.465,.515,.368,1.94],[-.29,-.398,.30,.30,1.36],[.28,-.427,.263,.291,1.04]],
    [[-.473,.435,.345,.333,1.45],[.069,.489,.305,.328,1.41],[.566,.334,.272,.31,1.16],
      [-.367,-.501,.365,.337,1.76],[.362,-.478,.35,.336,1.65]],
    [[-.351,.454,.37,.344,1.51],[.376,.468,.33,.337,1.35],
      [-.372,-.464,.36,.315,1.77],[.338,-.469,.35,.337,1.58]]
  ];
  function fissures(i,x,z){
    const path=.043*sin(8*x+.85*i)+.014*sin(25*x)-.025+.082*x*x;
    const mid=z-path,along=bell(mid/.045)*bell((x/.59)**2);
    const lean=.026*sin(z*12)+.018*cos(z*22);
    const cross=i===1?mix(bell((x+.012+lean)/.043),
      bell((x+.197+.1*z+lean)/.041)+.92*bell((x-.344-.034*z-lean)/.039),ease(mid,-.09,.14)):
      i===2?bell((x-.025+lean)/.044):
        bell((x+.017+lean)/.045)*(1-ease(mid,-.15,.09));
    const diagonal=bell((abs(x)-.384-.593*abs(mid)+.034*cos(mid*9))/.032);
    return along+cross*bell((mid/.595)**2)+.48*diagonal*bell(mid/.33);
  }
  function tableHeight(i,x,z,crack){
    let peak=0;
    for(const [u,w,r,s,h] of cusps[i]){
      const a=(x-u)/r,b=(z-w)/s;
      peak+=h*bell(a)*bell(b)+.16*bell((a-b*.52)*1.9)*bell(b);
    }
    const ridge=.78*bell((abs(x)-.712)/.146)*bell(z/.49)+.27*bell((abs(z)-.66)/.17);
    const pit=.185*bell(x/.148)*bell(z/.108)+.156*bell((abs(x)-.443)/.087)*bell(z/.089);
    return 6.02+peak+ridge-.265*crack-pit+.058*sin(11*x+7*z)+.034*cos(20*z-5*x);
  }
  return {fissures,tableHeight};
}

// Crown profiles for upper and lower incisors and the cuspid. Axial distance
// increases from the gingival margin to the free edge. Positive Z is labial.
function incisalForm(K){
  const {C,cos,sin,pi,abs,max,min,pow,ease,sgn,bell,clamp}=K;
  function curve(arr,u){
    const t=clamp(u)*(arr.length-1),i=Math.floor(t),a=t-i;
    const p=arr[max(i-1,0)],q=arr[i],r=arr[min(i+1,arr.length-1)],s=arr[min(i+2,arr.length-1)];
    return q+.5*a*(r-p+a*(2*p-5*q+4*r-s+a*(3*(q-r)+s-p)));
  }
  const amber=C(0xe3b780),ivory=C(0xfff0d8),opal=C(0xd5e7f6);
  return function face(a,t,kind=0,side=1){
    const canine=kind===2,lateral=kind===1;
    const u=sgn(cos(a),canine?.793:.60),w=sgn(sin(a),.811);
    const s=side*u,tip=ease(t,.91,1),inc=ease(t,.54,1);
    const width=curve([3.31,3.84,4.13,4.31,4.405,4.42,4.37,4.29],t);
    const edge=(canine?1.87*pow(abs(s+.09),1.38):(.31+.12*s)*u*u+(lateral?.72:.51)*pow(abs(u),7));
    const x=width*u*(1-(lateral?.061:.027)*tip-.041*s*(1-t))
      +side*(.112*sin(4*t)-.057*inc+.047*tip);
    const scallop=(.16+.023*cos(5*s))*u*u*(1-t);
    const y=-1.67+12.02*t-.281*tip-edge*inc-scallop
      +(.041*cos(11*u)+.031*sin(7*u+.28)+.013*cos(21*u))*inc;
    const bulge=curve([2.57,3.16,3.36,3.29,3.09,2.78,2.36,1.81,1.15,.67,.001],t);
    const lobe=(.14*bell((u-.315+.11*t)/.12)+.107*bell((u+.371-.027*sin(t*6))/.13));
    const perikymata=.004*sin(201*t+.7*cos(11*u)+5*u*u)+.003*cos(86*t+7*u);
    const labial=.116*cos(6*u+.21)-lobe+.013*sin(24*u+3*t)+perikymata+
       (canine?.43*bell((u+.052)/.31):.038*cos(11*u-.27*t));
    const cingulum=1.02*bell((t-.305)/.145)*bell((u+.075)/.49);
    const ridges=.53*bell((abs(u)-.748)/.16)*bell((t-.605)/.25);
    const fossa=.84*bell((t-.584)/.238)*bell(u/.52)-cingulum-ridges;
    const z=1.504*t-.404*u*u+.093*sin(pi*t)*s+w*bulge+
      (w>0?labial*w*sin(t*pi):fossa*(-w))*(1-tip);
    const c=amber.clone().lerp(ivory,ease(t,.066,.584)).lerp(opal,.70*ease(t,.712,.997));
    const translucence=ease(t,.77,.99)*(.054+.043*cos(11*u+.27));
    const hue=1-.173*pow(abs(u),8)-.132*bell((t-.128)/.092)+.019*sin(14*u+2*t)
      +.01*cos(32*u+4*t)-.25*lobe-.046*fossa*max(0,-w)-translucence;
    c.multiplyScalar(hue*(lateral?.988:1)).lerp(ivory,.23*tip);
    return [x,y,z,c];
  };
}
