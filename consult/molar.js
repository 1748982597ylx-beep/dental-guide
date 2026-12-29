'use strict';
// Per-viewer helpers. Maintain duplicate UVs, but join the normals at the seam.
function dentalPatches(K){
  const {T,grid,v,tau}=K;
  function patch(parent,material,n,m,sample){
    const o=grid(parent,material,n,m,sample,false);
    const uv=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*2),2);
    o.geometry.setAttribute('uv',uv);return o;
  }
  function rings(parent,material,n,m,sample,repeat=1){
    const g=patch(parent,material,n,m,(a,t,j,i)=>sample(a*tau,t,j,i));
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


  return {patch,rings,planar};
}

// Dental coordinates: +X points distally, +Z toward the cheek, +Y occlusally.
function posteriorForms(K,S){
  const {C,cos,sin,pi,abs,max,min,pow,sqrt,mix,clamp,ease,sgn,bell,mat,rod,curve}=K;
  const {enamel,restoration,rootMat,tissue}=S;
  const {patch,rings,planar}=dentalPatches(K);
  const premolar={x:-9.03,w:3.78,d:4.41,i:0};
  const first={x:0,w:5.37,d:5.14,i:1};
  const second={x:10.28,w:5.01,d:4.99,i:2};
  const adjacent=[premolar,second];

  const inner=mat(0xb19a72,.54);
  const {fissures,tableHeight}=occlusalForm(K);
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
  function crown(spec,parent,kind='tooth',n=136,m=88){
    const {w,d,i}=spec;
    const natural=kind==='tooth',abutment=kind==='cover',pontic=kind==='pontic';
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

  function roots(spec,cut){
    const {x,w,d,i}=spec;
    // Match the full cervical loop for the premolar, and split that loop
    // into adjoining arcs before separating the two roots of the molar.
    const bifid=i!==0;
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
  }

  // Scalloped free margins and interdental papillae blend into an edentulous
  // crest. Both halves meet at the same central cut plane without a UV seam.
  const end=18.57;
  const gingivalPink=C(0xff9893),deep=C(0xcc4158),free=C(0xffac9e);
  const atX=x=>.10+.076*sin(1.6*x)+.037*cos(x*.79)
    +1.52*bell((x+5.36)/1.57)+1.72*bell((x-5.28)/1.53)
    +1.52*bell((x+13.05)/1.74)+1.32*bell((x-15.08)/1.94);
  function shapeAt(x,z,intact=false){
    const middle=intact&&x>-5.29&&x<5.44;
    const tooth=middle?first:x<0?premolar:second;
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
  function softTissue(parent,half,intact=false){
    const g=patch(parent,tissue,216,half?60:120,(u,t)=>{
      const x=(2*u-1)*end,b=half?t-1:2*t-1,s=abs(b);
      const rootContour=.469*bell((x+9.03)/2.66)+.372*bell((x-8.4)/1.91)+.326*bell((x-12.16)/2.07);
      const breadth=5.352+(intact?1.21+.12*cos(1.04*x)-.43*ease(abs(x),3.11,6.72):.78*ease(abs(x),3.11,6.72))+.26*ease(x,4,8)+rootContour+.14*sin(x*1.31);
      const taper=1-.74*(1-sqrt(max(.0001,1-clamp((abs(x)-end+1.91)/1.91)**2)));
      const v=curve([0,.141,.291,.455,.605,.739,.826,.892,.947,.987,1,1.015,1.053,1.038,.956],s);
      const z=Math.sign(b)*v*breadth*taper;
      const [ridge,r,lip]=shapeAt(x,z,intact);
      const y=ridge-curve([0,0,0,0,0,0,0,.052,.291,.906,2.28,4.66,7.31,10.56,14.2],s);
      const Y=mix(y,-14.67,ease(s,.887,1));
      const col=gumColour(x,Y,z,s,lip).multiplyScalar(.79+.21*ease(r,.854,1.0));
      return [x,Y,z,col];
    });
    planar(g,(x,y,z)=>[(x+19)/17.37,(z-Math.sign(z)*min(0,y)*.74+1.39)/17.37]);
    if(!half&&!intact){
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
  return {premolar,first,second,adjacent,patch,rings,planar,crown,polar,tableHeight,roots,
    softTissue,atX,shapeAt,gumColour,end,baseShade,prepShade,inner};
}

// Put the same molar, contacts and gingival margin into the restoration
// viewer's frame. Local -X faces the cheek. +Z points to the second molar.
function dentalForms(K){
  const S=dentalSurfaces(K.T,false);
  const {scene,group,pi,cos,sin,ease,curve,min,max,mix,bell}=K;
  const {first,adjacent,roots:makeRoots,softTissue,crown,polar,tableHeight,baseShade,prepShade}=posteriorForms(K,S);
  const tooth=group(scene),roots=group(tooth),arch=group(tooth);
  arch.rotation.y=roots.rotation.y=-pi/2;
  for(const spec of adjacent)crown(spec,arch);
  softTissue(arch,false,true);
  makeRoots(first,roots);
  const n=176,m=128;
  const original=crown(first,null,'tooth',n,m).geometry;
  original.rotateY(-pi/2);
  // Every prepared vertex has a counterpart on the original surface. Keep
  // the neck in place and let the repair meet it along one continuous margin.
  const prepared=original.clone();
  const {position:p,color:c}=prepared.attributes;
  for(let k=0;k<p.count;k++){
    const t=Math.floor(k/(n+1))/m,a=2*pi*(k%(n+1))/n;
    const [u,v]=polar(first,a),Y=p.getY(k);
    const collar=ease(t,.069,.136),shoulder=ease(t,.106,.174);
    const oc=ease(t,.215,.495);
    const radius=curve([.713,.79,.843,.739,.704,.672,.645,.611,.568,.50,.425,.343,.263,.181,.116,.05,0],t);
    const target=4.7+.425*(tableHeight(1,u*radius,v*radius,0)-6.02);
    const y=mix(Y-.28*shoulder,min(target,Y),oc);
    p.setXYZ(k,mix(p.getX(k),-v*first.d*radius,collar),min(Y,y),mix(p.getZ(k),u*first.w*radius,collar));
    const shade=baseShade.clone().lerp(prepShade,ease(y,-.41,3.32))
      .multiplyScalar(.96+.025*cos(4*a+2*t)-.096*bell((t-.15)/.02)+.014*sin(y*10));
    c.setXYZ(k,shade.r,shade.g,shade.b);
  }
  // Remeshing a cavity changes normals, including both copies of the UV seam.
  function normals(g){
    g.computeVertexNormals();
    const attr=g.attributes.normal;
    for(let j=0;j<=m;j++){
      const k=j*(n+1),a=K.v().fromBufferAttribute(attr,k).add(K.v().fromBufferAttribute(attr,k+n)).normalize();
      attr.setXYZ(k,a.x,a.y,a.z);attr.setXYZ(k+n,a.x,a.y,a.z);
    }
  }
  normals(prepared);
  return {tooth,arch,roots,original,prepared,S,normals};
}
