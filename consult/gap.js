'use strict';
// A single illustrative mandibular posterior site.  +X is distal, +Y is up,
// +Z is buccal. The cutaway and the external view use the same surface and
// cervical landmarks. All detail is generated once in object space.
function singleToothSite(K,world,fixture){
  const {T,rand,C,cos,sin,pi,tau,abs,max,min,pow,sqrt,mix,clamp,ease,sgn,bell,
    group,scale,mat,ball,rod,tube,grid,curve,sweep,v}=K;
  const cut=group(world),outside=group(world);
  const premolar={x:-9.03,w:3.78,d:4.41,i:0};
  const first={x:0,w:5.37,d:5.14,i:1};
  const second={x:10.28,w:5.01,d:4.99,i:2};
  const adjacent=[premolar,second];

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
  const trabeculae=finish(512,(u,w)=>{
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
  const trabecular=mat(0xffffff,.618,0,{...trabeculae,bumpScale:.149,envMapIntensity:.77,emissive:0x311d0f});
  const cortical=mat(0xffefd6,.59,0,{...glaze,bumpScale:.11,envMapIntensity:.78,emissive:0x47321f});
  const metal=mat(0xd4deec,.188,.83,{envMapIntensity:1.1});
  const indicator=mat(0xffc051,.405,0,{transparent:true,opacity:.86,depthWrite:false,emissive:0x492500});
  const inner=mat(0xb19a72,.54);
  const parts=group(world),works=[null,...Array.from({length:4},()=>group(parts))];
  const [,implant,bridge,partial,adhesive]=works;

  // Duplicate the UV seam and average its normals to prevent a stripe on rotation.
  function patch(parent,material,n,m,sample){
    const o=grid(parent,material,n,m,sample,false);
    const uv=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*2),2);
    o.geometry.setAttribute('uv',uv);return o;
  }
  function rings(parent,material,n,m,sample,repeat=1){
    const g=patch(parent,material,n,m,(a,t)=>sample(a*tau,t));
    const {normal,uv}=g.geometry.attributes;
    for(let j=0;j<=m;j++){
      const k=j*(n+1),p=v().fromBufferAttribute(normal,k).add(v().fromBufferAttribute(normal,k+n)).normalize();
      normal.setXYZ(k,p.x,p.y,p.z);normal.setXYZ(k+n,p.x,p.y,p.z);
      for(let i=0;i<=n;i++)uv.setXY(k+i,i*repeat/n,j/m);
    }
    return g;
  }
  function planar(g,coord){
    const {position:p,uv}=g.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const [u,w]=coord(p.getX(i),p.getY(i),p.getZ(i));
      uv.setXY(i,u,w);
    }
    return g;
  }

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
  const profile=[.709,.79,.891,.964,.999,1,.96,.894,.793,.679,.567,.458,.351,.243,.145,.067,0];
  const levels=[-.78,.19,1.25,2.51,3.76,4.77,5.47,5.87,6.023,6.04,6.02,6.02,6.02,6.02,6.02,6.02,6.02];
  const cervical=C(0xe4b782),body=C(0xffefd4),edge=C(0xd8eafb),groove=C(0xb67841);
  const baseShade=C(0xc7955b),prepShade=C(0xfadb92);
  function polar(spec,a){
    const i=spec.i,roundness=[.934,.748,.78][i];
    const X=sgn(cos(a),roundness),Z=sgn(sin(a),roundness);
    const x=X*(1+.047*Z+.012*sin(3*a+i))+(i===0?.032:.022)*Z;
    const z=Z*(1-.05*X+.013*cos(5*a+i))-.036*X;
    return [x,z];
  }
  function crown(spec,parent,kind='tooth'){
    const {w,d,i}=spec;
    const natural=kind==='tooth',abutment=kind==='cover',pontic=kind==='pontic';
    const n=136,m=88;
    // Continue the pontic through the gum-facing underside, sharing
    // the last ring and its normals to avoid a seam around the neck.
    const solid=pontic||kind==='denture',extra=solid?15:0;
    const geo=rings(parent,natural?enamel:restoration,n,m+extra,(a,s)=>{
      const [x,z]=polar(spec,a);
      const t=(s*(m+extra)-extra)/m;
      if(t<0){
        const q=1+t*m/extra,r=profile[0]*(pontic?.886:.857)*q*(1.29-.29*q);
        const rise=.51*x*x+.093*z+.082*cos(3*a+i);
        const y=mix(-.63,(pontic?.17:1.05)+rise,q*q);
        return [w*x*r,y,d*z*r,cervical.clone().multiplyScalar(.88+.04*q)];
      }
      const f=curve(profile,t),oc=ease(t,.311,.53);
      const lobes=(z>0?i===1?.079*bell((x+.239+.031*sin(16*t))/.096)+.066*bell((x-.394-.031*cos(12*t))/.087):
        i===2?.078*bell((x+.03+.018*cos(20*t))/.107):.028*(bell((x-.405)/.11)+bell((x+.489)/.13)):
        .051*bell((x+.026+.031*sin(9*t))/.113))*ease(t,.101,.35)*(1-ease(t,.47,.66));
      const relief=1-lobes+.012*sin(5*a+2*i+6*t)*sin(t*pi)+.006*cos(8*a-3*t)*ease(t,0,.1);
      const ripples=(.0027*sin(18*a+t*10)+.002*cos(26*a-3*t)+.00068*cos(148*t+4*sin(5*a)))*ease(t,.07,.24)*(1-oc);
      const F=f*(relief+ripples),U=x*F,V=z*F;
      const crack=oc>0?fissures(i,U,V):0;
      const top=oc>0?tableHeight(i,U,V,crack):6.02;
      const rise=.51*x*x+.093*z+.082*cos(3*a+i);
      const Y=curve(levels,t)+(top-6.02)*oc+rise*(1-oc);
      const margin=1-ease(t,0,.246);
      let radius=1,y=Y;
      if(!natural){
        // The emergence profile narrows toward the implant abutment.
        if(kind==='implant'){radius-=.302*margin;y+=.42*margin}
        if(pontic){radius-=.114*margin;y+=.95*margin}
        if(kind==='denture'){radius-=.143*margin;y+=1.83*margin}
        if(abutment){y+=1.406*margin;radius+=.178*margin}
      }
      const X=w*U*radius,Z=d*V*radius-.117*oc;
      const chroma=ease(Y,-.013,5.36),incisal=ease(Y,4.651,8.06);
      const shade=cervical.clone().lerp(body,chroma).lerp(edge,.682*incisal);
      const contact=(1-.134*pow(abs(x),7)*(1-oc))*(1-.081*bell((Y-.5)/1.14));
      const striae=.017*sin(13*a+i+1.4*Y)+.017*cos(6*a+7*t)+.009*cos(20*Y+4*a);
      const gloss=1-.176*bell((Y-6.04)/.69)*oc-1.37*lobes+striae;
      shade.multiplyScalar(gloss*contact*(i===0?.99:1)).lerp(groove,clamp(.614*crack*oc,0,.91));
      return [X,y,Z,shade];
    },2);
    geo.position.x=spec.x;
    if(natural)return geo;
    // Concave fitting surfaces for the implant crown and the two retainers.
    if(!solid){
      const socket=kind==='implant';
      const bore=rings(parent,inner,80,16,(a,t)=>{
        const [x,z]=polar(spec,a);
        const r=socket?.495-.196*t:.835-.286*t;
        return [w*x*r,(socket?-.36:.626)+t*(socket?5.76:4.77)+(.51*x*x+.093*z+.082*cos(3*a+i))*(1-t),d*z*r];
      });
      bore.position.x=spec.x;
      rod(parent,inner,spec.x,5.35,0,w*.56,w*.56,.12);
    }
    return geo;
  }

  // Matched reduced teeth and roots. The tooth neck is preserved while
  // switching plans. The thin darker edge separates a root from bone.
  function baseTooth(spec){
    const {x,w,d,i}=spec;
    const natural=crown(spec,world);
    const reduced=rings(world,prepared,104,66,(a,t)=>{
      const [X,Z]=polar(spec,a);
      const r=curve([.70,.774,.805,.816,.793,.707,.69,.67,.647,.623,.60,.532,.431,.331,.218,.113,0],t);
      const h=curve([-.83,-.25,.36,.64,.845,.958,1.27,2.31,3.47,4.51,4.83,4.97,5.04,5.02,5.01,5,5],t);
      const y=h+.49*X*X*(1-t)+.372*(tableHeight(i,X*r,Z*r,0)-6.02)*ease(t,.45,.69);
      const col=baseShade.clone().lerp(prepShade,ease(y,-.17,3.03));
      col.multiplyScalar(.93+.031*sin(a*4)+.016*cos(y*11)-.072*bell((h-.97)/.142));
      return [X*r*w,y,Z*r*d,col];
    });
    reduced.position.x=x;
    // Match the full cervical loop for the premolar, and split that loop
    // into adjoining arcs before separating the two roots of the molar.
    const bifid=i===2;
    for(const side of bifid?[-1,1]:[0]){
      const root=rings(cut,rootMat,100,65,(a,s)=>{
        const t=1-s,split=ease(t,.068,.391);
        const [X,Z]=polar(spec,a);
        const seam=side*cos(a)<0;
        const hx=seam?.022*sin(a):X,hz=seam?sin(a):Z;
        const start=-.78+.51*hx*hx+.093*hz+.082*cos(3*a+i);
        const len=bifid?(side>0?11.75:12.64):12.91;
        const taper=sqrt(max(.00008,1-t**3.96))*(1-.285*t-.45*t*t);
        const drift=bifid?side*(2.132+.534*t+.81*t*t)+.343*t*t:.69*t*t-.206*sin(t*5);
        const xx=mix(profile[0]*w*hx*(1-.659*t),(bifid?1.795:2.54)*cos(a)*taper+drift,split);
        const z=mix(profile[0]*d*hz*(1-.547*t),(bifid?3.15:2.77)*sin(a)*taper-.239*t,split);
        const y=mix(start,-.78,split)-t*len;
        const c=C(0xf6d7a8).lerp(C(0xe2b87e),ease(t,.14,.97));
        const groove=.131*bell((cos(a)+.31)/.218)*bell((t-.418)/.31);
        c.multiplyScalar(.98+.041*sin(3*a+5*t)-groove-.092*bell((t-.023)/.113)-.061*t);
        return [xx,y,z,c];
      });
      root.position.x=x;
    }
    return {natural,reduced};
  }
  const abutments=adjacent.map(baseTooth);

  // Scalloped free margins and interdental papillae blend into an edentulous
  // crest. Both halves meet at the same central cut plane without a UV seam.
  const end=18.57;
  const gingivalPink=C(0xff9893),deep=C(0xcc4158),free=C(0xffac9e);
  const atX=x=>.10+.076*sin(1.6*x)+.037*cos(x*.79)
    +1.52*bell((x+5.36)/1.57)+1.72*bell((x-5.28)/1.53)
    +1.52*bell((x+13.05)/1.74)+1.32*bell((x-15.08)/1.94);
  function shapeAt(x,z){
    const tooth=x<0?premolar:second;
    const dx=abs((x-tooth.x)/tooth.w),dz=abs(z)/tooth.d;
    const r=pow(dx**2.4+dz**2.4,1/2.4);
    const neck=1-ease(r,.87,1.191),lip=bell((r-.958)/.086);
    const base=atX(x)-.038*z*z-.063*bell(x/2.9)+.107*cos(.92*z+.198*x);
    const peak=.77+1.34*clamp(dx*dx)+.138*sin(x*.83+z*.37);
    const y=mix(base,peak,neck)+.467*lip+.068*sin(1.06*x+z*.72)-.144*bell((r-1.135)/.051);
    return [y,r,lip];
  }
  function gumColour(x,y,z,s,lip=0){
    const attached=ease(y+.38*sin(.75*x+.47*z)+.26*cos(x*.98),-7.15,-1.045);
    const col=deep.clone().lerp(gingivalPink,attached).lerp(free,lip*.72);
    const mottling=.045*cos(x*1.57+z*.501+y*.69)+.023*sin(x*2.37+y*.86-z*.89)+.017*cos(x*4.4+z*1.54);
    const shade=1.01+mottling-.103*bell((s-.83)/.054)-.055*bell((x+.91)/3.57);
    return col.multiplyScalar(shade);
  }
  function softTissue(parent,half){
    const g=patch(parent,tissue,216,half?60:120,(u,t)=>{
      const x=(2*u-1)*end,b=half?t-1:2*t-1,s=abs(b);
      const rootContour=.469*bell((x+9.03)/2.66)+.372*bell((x-8.4)/1.91)+.326*bell((x-12.16)/2.07);
      const breadth=5.352+.78*ease(abs(x),3.11,6.72)+.26*ease(x,4,8)+rootContour+.14*sin(x*1.31);
      const taper=1-.74*(1-sqrt(max(.0001,1-clamp((abs(x)-end+1.91)/1.91)**2)));
      const v=curve([0,.141,.291,.455,.605,.739,.826,.892,.947,.987,1,1.015,1.053,1.038,.956],s);
      const z=Math.sign(b)*v*breadth*taper;
      const [ridge,r,lip]=shapeAt(x,z);
      const y=ridge-curve([0,0,0,0,0,0,0,.052,.291,.906,2.28,4.66,7.31,10.56,14.2],s);
      const Y=mix(y,-14.67,ease(s,.887,1));
      const col=gumColour(x,Y,z,s,lip).multiplyScalar(.79+.21*ease(r,.854,1.0));
      return [x,Y,z,col];
    });
    planar(g,(x,y,z)=>[(x+19)/17.37,(z-Math.sign(z)*min(0,y)*.74+1.39)/17.37]);
    if(!half){
      // The gingival rim rises around the abutment as support is added.
      // A morph target keeps it seamless while the comparison slider moves.
      const rim=g.geometry.attributes.position.clone();
      for(let i=0;i<rim.count;i++){
        const x=rim.getX(i),z=rim.getZ(i),y=rim.getY(i);
        const r=Math.hypot(x,z);
        const contact=(1-ease(r,2.13,4.61))*ease(y,-3,-1.21);
        rim.setY(i,y+contact*(1.39+.456*bell((r-2.92)/.472)+.039*sin(x*3)));
      }
      const geo=g.geometry.clone();
      geo.setAttribute('position',rim);geo.computeVertexNormals();
      g.geometry.morphAttributes.position=[rim];
      g.geometry.morphAttributes.normal=[geo.attributes.normal];
      g.updateMorphTargets();
    }
    // Round the two open ends into a short vertical edge.
    const n=217,{position:p,color:c}=g.geometry.attributes;
    for(const side of [0,1]){
      const cover=patch(parent,tissue,3,half?60:120,(u,t,j)=>{
        const index=n*j+side*(n-1);
        const x=p.getX(index),y=p.getY(index),z=p.getZ(index);
        return [x+.09*sin(u*pi)*(2*side-1),y,z*u,C(0).fromBufferAttribute(c,index)];
      });
      planar(cover,(x,y,z)=>[z/12,y/12]);
    }
    return g;
  }
  const labial=softTissue(outside,false);softTissue(cut,true);
  const border=x=>-1.84+.55*atX(x)-.161*cos(x*.667)+.076*sin(x*2.09);
  const floor=x=>-14.61+.326*cos(x*.198)+.91*pow(x/end,12);
  const face=(x,t)=>.106+.069*sin(x*.28)+.039*cos(t*pi);
  planar(patch(cut,tissue,214,10,(u,t)=>{
    const x=(2*u-1)*end,y=mix(border(x)-.108,shapeAt(x,0)[0],t);
    return [x,y,.205*sin(pi*t),gumColour(x,y,0,0).multiplyScalar(.957+.091*t)];
  }),(x,y)=>[x/15.7,y/15.7]);
  planar(patch(cut,cortical,199,36,(u,t)=>{
    const x=(2*u-1)*end;
    return [x,mix(floor(x),border(x),t),face(x,t)];
  }),(x,y)=>[x/18,y/16]);
  planar(patch(cut,trabecular,195,52,(u,t)=>{
    const x=(2*u-1)*(end-.87+.086*sin(21*t)+.061*cos(14*t));
    const lower=floor(x)+.78+.113*cos(1.86*x),upper=border(x)-.594+.11*sin(2.09*x);
    return [x,mix(lower,upper,t),face(x,t)+.053+.012*cos(x*3)*sin(t*24)];
  }),(x,y)=>[(x+.053*y)/13.81,y/12.38]);
  // The implant uses the same world origin as all the replacement crowns.
  const post=fixture(world,0,0);
  const contact=group(world),bond=group(world);
  ball(bond,indicator,-9.08,3.63,-4.04,2.91,2.18,.51);
  crown(first,implant,'implant');
  crown(first,bridge,'pontic');
  crown(first,adhesive,'pontic');
  for(const spec of adjacent){
    crown(spec,bridge,'cover');
    const connector=ball(bridge,restoration,Math.sign(spec.x)*5.21,4.11,-.074,1.68,1.793,2.327);
    // The coated crowns use a vertex colour, including over the connectors.
    const shape=connector.geometry.clone();
    const colours=new Float32Array(shape.attributes.position.count*3).fill(.89);
    shape.setAttribute('color',new T.BufferAttribute(colours,3));connector.geometry=shape;
  }
  const denture=crown(first,partial,'denture');scale(denture,.968,.98,.954);
  rings(partial,saddleResin,108,34,(a,t)=>{
    const lat=(t-.5)*pi,p=sgn(cos(lat),.73),b=sgn(sin(lat),.74);
    const x=5.23*p*sgn(cos(a),.825),z=5.735*p*sgn(sin(a),.762);
    const y=.522+1.075*b+.873*(x/5.23)**2-.913*(z/5.735)**4;
    return [x,y,z,C(0xf29497).lerp(C(0xffb4a3),.51+.332*b+.13*sin(4*a))];
  },2);
  // The segment of the lingual connector in this view is curved to follow
  // the ridge. The clasp arms taper to polished, rounded terminal tips.
  sweep(partial,metal,[[-16.35,-2.35,-6.44],[-10,-2.62,-6.53],[-5.11,-2.36,-6.08],
    [0,-2.11,-5.76],[6.74,-2.33,-6.44],[12.49,-2.51,-6.81],[16.21,-2.35,-6.63]],
    [.663,.734,.69,.721,.648],.627,null,24,82);
  for(const [i,{x,w,d}] of adjacent.entries()){
    const side=Math.sign(x),loc=(a,h,b)=>[x+side*w*a,h,d*b];
    const tooth=abutments[i].natural;
    tooth.updateWorldMatrix(true,false);
    // Fit the curve to each tooth's actual contour at construction time.
    // The highlights in the previous step follow these same contact points.
    const radial=(theta,h,offset)=>{
      const n=v(side*cos(theta),0,sin(theta)),origin=v(x,h,0).addScaledVector(n,10);
      const ray=new T.Raycaster(origin,n.clone().negate());
      const hit=ray.intersectObject(tooth,false)[0];
      return (hit?hit.point.addScaledVector(n,offset):v(x,h,0).addScaledVector(n,d)).toArray();
    };
    const contour=[];
    for(let i=0;i<=16;i++){
      const t=i/16;
      contour.push(radial(3.09-2.31*t,5.189-2.68*ease(t,0,1.18),.246-.113*t));
    }
    tube(contact,indicator,contour.slice(2),.397);
    const path=[[side*1.98,-2.2,-5.68],[side*3.75,.661,-4.47],[side*4.95,3.34,-2.88],...contour];
    sweep(partial,metal,path,[.52,.493,.442,.415,.383,.334,.284,.229],.835,null,24,86,v(0,1,.12));
    ball(partial,metal,...path.at(-1),.226);
    const rest=[path[3],loc(-.850,6.09,.06),loc(-.724,6.769,.054),loc(-.566,6.621,.044)];
    sweep(partial,metal,rest,[.365,.415,.558,.405],.77,null,22,22);
    ball(partial,metal,...rest.at(-1),.581,.391,.69);
  }
  grid(adhesive,metal,62,27,(a,t)=>{
    const x=3.01*cos(a)*sin(pi*t),y=2.14*sin(a)*sin(pi*t);
    return [-9.1+x,3.71+y,-4.325+.068*x*x+.048*y*y+.29*cos(pi*t)];
  });
  tube(adhesive,metal,[[-7.86,3.84,-3.8],[-5.16,4.26,-3.09],[-3.1,4.25,-2.04]],.72);

  return (o,p,lift,show)=>{
    const k=o.id,prep=k===2?p:0;
    contact.visible=k===3&&p>0&&!show;bond.visible=k===4&&p>0&&!show;
    outside.visible=!o.solo;cut.visible=o.solo;
    for(const {natural,reduced} of abutments){
      natural.visible=prep<.995;reduced.visible=prep>.005;
      scale(natural,1-.305*prep,1-.315*prep,1-.301*prep);
    }
    labial.morphTargetInfluences[0]=k===1?p:0;
    post.visible=k===1&&p>0;post.scale.y=p;
    parts.position.y=lift*10.38;
    for(let i=1;i<works.length;i++)works[i].visible=show&&i===k;
    restoration.color.set(o.naturalTone&&o.progress>99?0xffffff:0x38d6d7);
    const gap=[0,.08,0],adj=[10.21,5.31,4.53],part=[-1.54,5.44+parts.position.y,4.57];
    const second=[null,o.solo?[0,-4.9,1.92]:adj,[10,4.41,3.7],[10.03,3.25+parts.position.y,5.21],[-8.73,3.73+parts.position.y,-4.27]];
    const points=!p?[gap,adj]:!show?
      [null,[o.solo?[0,-5.55,1.81]:[0,3.62,1.64],adj],[[-9.1,4.63,2.64],[10.45,4.55,3.52]],
        [gap,adj],[gap,[-8.83,3.62,-4.08]]][k]:[part,second[k]];
    return {gap,points,part};
  };
}
