'use strict';
// Matched models for one illustrative lower molar. Coordinates are schematic.
function dentalForms(K){
  const {T,scene,v,rand,C,cos,sin,sqrt,abs,pow,max,min,exp,atan2,hypot,pi,tau,mix,clamp,ease,sgn,bell,add,group,scale,rot,mat,mesh,ball,rod,torus,line,spline,tube,grid,lathe,curve,sweep,surfaceTexture,uv}=K;
  const fine=surfaceTexture(1.68,.54);
  const ceramic=mat(0xffffff,.243,.0,{vertexColors:true,bumpMap:fine,bumpScale:.016,envMapIntensity:.75});
  const neck=C(0xdca969),enamel=C(0xffedd0),incisal=C(0xe0eafa),fissure=C(0xbd8856),prep=C(0xeac385);
  // Mandibular first molar. Five cusps, intersecting developmental grooves,
  // two buccal sulci and two lingual cusps. Subtle wear and irregular ridges.
  function relief(x,z,i){
    const P=i===3||i===4, a=.052*sin(z*6.4)+.033*sin(z*14)+.021;
    const b=.044*sin(x*7)+.064*x*x;
    const lingual=x>0;
    const m=bell((z-.405)/.366),d=bell((z+.364)/.344);
    const bucc=P?bell(z/.58):.88*bell((z-.46)/.332)+.78*bell((z+.074)/.298)+.68*bell((z+.57)/.273);
    const ling=P?.763*bell((z+.041)/.57):m+.938*d;
    const peaks=(1.467*bell((x-.519)/.323)*ling+1.354*bell((x+.518)/.349)*bucc);
    const rim=.53*bell((abs(z)-.709)/.174)*bell(x/.505)+.25*bell((abs(x)-.61)/.21);
    const cross=lingual?bell((z+b-.028)/.049):bell((z-.213+b)/.047)+.83*bell((z+.34+b*.66)/.048);
    let grooves=bell((x-a)/.051)*bell(z/.593)+(P?.25:1)*cross*bell(x/.55);
    grooves+=.586*bell((abs(z)-.36-.66*abs(x)-.042*sin(11*x))/.036)*bell(x/.34);
    const pits=.076*bell((z-.189)/.075)*bell(x/.076)+.132*bell((z+.311)/.067)*bell(x/.074);
    return [6.43+peaks+rim-.201*grooves-pits+.053*sin(9*x+2*z)+.024*cos(17*z+x),grooves+.74*pits];
  }
  function crown(parent,i,work=false,upper=false){
    const n=work?128:i<4?98:30,m=work?132:i<4?64:22;
    const W=[4.981,5.156,4.173,4.05,3.72,3.21,3.014][i];
    const L=[5.042,5.316,3.571,3.511,3.596,3.106,2.788][i];
    const info=[];
    const g=group(parent),body=grid(g,ceramic,n,m,(a,u,j,k)=>{
      let x=sgn(cos(a),i<=1?.696:i<=3?.85:.77),z=sgn(sin(a),i<2?.705:.76);
      let X,Z,Y,crack=0,occl=0,detail=0;
      const taper=.99+.026*z+.023*sin(a*3+.254*i)+.008*cos(7*a);
      if(i<4){
        // Rounded emergence profile and equator, with two anatomical planes.
        const r=mix(.789,1.006,sin(clamp(u/.311)*pi*.524));
        const slope=ease(u,.282,.516);
        const f=(r-.26*slope)*(1-clamp((u-.516)/.484));
        const [h,groove]=relief(x*(u>.516?f:.746),z*(u>.516?f:.746),i);
        const s=.032*bell((z-.21)/.087)+.026*bell((z+.37)/.066);
        const lobe=(x<0?s:.027*bell(z/.102))*ease(u,.12,.355);
        const y1=-1.041+5.924*clamp(u/.313)+.344*z*z*(1-slope);
        X=x*W*f*taper*(1-lobe);Z=z*L*f*(.993+.011*cos(3*a));
        Y=mix(y1,h,ease(u,.304,.515))+.154*z*(1-slope);
        occl=ease(u,.298,.508);crack=groove*occl;
        detail=lobe*23;
      }else{
        const tip=i===4,thick=(tip?.99:.922)-.535*u*u+.079*sin(u*pi*2);
        const r=1-.997*ease(u,.89,1);
        X=x*W*thick*sqrt(r)+.232*sin(3.1*u);
        Z=z*L*(.744+.283*sin(1.992*u))*r;
        Y=-1.01+min(.938,u)*(upper?10.95:10.135)-(tip?1.31:.295)*z*z*u+.07*cos(z*9)*u;
        X+=.071*cos(8*z)*x;occl=ease(u,.8,.95);
      }
      const color=neck.clone().lerp(enamel,ease(Y,-.81,4.51)).lerp(incisal,.247*ease(Y,4.4,8));
      const shade=(1-.268*bell(Y/.89))*(1-.171*pow(abs(z),9)*(1-occl))*(1-.094*detail);
      color.multiplyScalar(shade*(.972+.025*sin(3*a+1.2*i))).lerp(fissure,clamp(crack*.51,0,.85));
      if(work){
        const r=hypot(X,Z);
        const chamfer=ease(Y,.398,1.235);
        const endW=4.346-.452*chamfer-.393*ease(Y,.989,6.5);
        const endL=4.45-.533*chamfer-.428*ease(Y,1.158,6.644);
        const endR=1-.119*ease(u,.309,.52)-.881*clamp((u-.52)/.48);
        const TX=x*endW*endR*taper,TZ=z*endL*endR;
        const f=ease(Y,.322,.931);
        const dstY=mix(Y,4.955+(relief(x*min(endR,.72),z*min(endR,.72),1)[0]-6.395)*.555,ease(Y,3.274,6.52));
        info.push({a,u,x,z,X,Y,Z,col:color,occl,dx:(TX-X)*f,dz:(TZ-Z)*f,dY:dstY-Y,f,rad:r,
          base:prep.clone().lerp(enamel,.14+.113*occl).multiplyScalar(.79+.185*ease(Y,.2,4)+.033*sin(3*a))});
      }
      return [X,Y,Z,color];
    });
    uv(body,n,m);
    if(!work)return g;

    const before=body.geometry,after=before.clone();
    const {position,color}=after.attributes;
    info.forEach((d,k)=>{
      position.setXYZ(k,d.X+d.dx,d.Y+d.dY,d.Z+d.dz);
      const q=clamp(max(d.occl,d.f));
      const c=d.col.clone().lerp(d.base,q).lerp(C(0xffdda8),.23);
      color.setXYZ(k,c.r,c.g,c.b);
    });
    after.computeVertexNormals();
    return {before,after};
  }
  const tooth=group(scene),roots=group(tooth);
  const {before:original,after:prepared}=crown(null,1,true);
  const N=128,M=132;
  const read=(g,j,i)=>v().fromBufferAttribute(g.attributes.position,j*N+(i+N)%N);
  // Each root starts with one half of the neck contour and a shared seam.
  // The upper arcs coincide exactly with the cervical edge of the tooth.
  const rootMat=mat(0xffffff,.431,0,{vertexColors:true,envMapIntensity:.63,bumpMap:fine,bumpScale:.022});
  for(let s of [1,-1]){
    const model=grid(roots,rootMat,96,76,(a,t,j,i)=>{
      const k=i<=64?i:0;
      const P=read(original,0,k+(s<0?64:0));
      if(i>64) P.copy(read(original,0,s>0?64:0)).lerp(read(original,0,s>0?0:64),(i-64)/32);
      const d=ease(t,0,.43),q=s===1?1:.93;
      const len=11.81*q;
      const b=a-pi/6;
      const round=pow(max(0,1-pow(t,2.23)),.51);
      const r=round*(1-.527*pow(t,1.3));
      const X=s*(3.68+.16*s)*r*cos(b)-.58*t+.11*sin(7*t);
      const Z=s*((2.09-.137*s)*r*sin(b)+2.58+.46*sin(3.31*t)+1.12*t*t)+.57*t*t*t;
      const Y=-1.04-t*len+.16*sin(b)*r*t;
      const c=C(0xffebcb).lerp(C(0xffdaa4),ease(t,.13,.91));
      c.lerp(C(0xe1af6b),.24*bell((t-.019)/.12));
      c.multiplyScalar(.987+.018*cos(6*b+t*5)-.16*bell((t-.226)/.18)*bell((sin(b)+1)/.35));
      return [mix(P.x*(1-.4*t),X,d),Y+(P.y+1.04)*(1-d),mix(P.z*(1-.21*t),Z,d),c];
    });
    uv(model,96,76,1.4,2.2);
  }

  // Both neighbouring teeth stay unchanged in all plans.
  const arch=group(tooth);

  const molars=[];
  for(const [idx,x,z,a] of [[0,-.71,-10.52,-.11],[2,1.03,9.03,.115]]){
    const clone=crown(null,idx);
    clone.position.set(x,-.105,z);clone.rotation.y=a;
    arch.add(clone);molars.push(clone);
  }
  const gingiva=mat(0xffffff,.349,0,{vertexColors:true,bumpMap:fine,bumpScale:.079,envMapIntensity:.49});
  const gum=grid(arch,gingiva,80,180,(a,t)=>{
    const z=-19.73+37.45*t,dx=.107*z,dist=min(abs(z),abs(z+10.52)*1.06,abs(z-9.03)*1.25);
    const top=sgn(sin(a),.541),w=sgn(cos(a),.668),end=pow(clamp(min(t,1-t)*10),.3);
    const h=1.37*ease(dist,2.1,5.14);
    const y=-7.19+(7.88+h)*top-.23*w*w;
    const x=dx+w*(6.54-.56*ease(z,5,10)+.24*cos(z*.548)+.25*cos(.88*y))*end;
    const color=C(0xb74159).lerp(C(0xff9391),ease(y,-6.5,.7)).multiplyScalar(.97+.024*sin(12*a+z*.87));
    return [x,y,z,color];
  });
  uv(gum,80,180,1.27,2.21);

  return {tooth,arch,roots,original,prepared,N,M,read,ceramic,fine};
}
