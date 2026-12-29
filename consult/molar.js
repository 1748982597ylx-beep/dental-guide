'use strict';
// Matched models for one illustrative lower molar. Coordinates are schematic.
function dentalForms(K){
  const {T,scene,v,rand,C,cos,sin,sqrt,abs,pow,max,min,exp,atan2,hypot,pi,tau,mix,clamp,ease,sgn,bell,add,group,scale,rot,mat,mesh,ball,rod,torus,line,spline,tube,grid,lathe,curve,sweep,surfaceTexture,uv}=K;
  const fine=surfaceTexture(1.68,.54);
  const ceramic=mat(0xffffff,.265,.0,{vertexColors:true,bumpMap:fine,bumpScale:.021,envMapIntensity:.77});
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
    const peaks=(1.53*bell((x-.519+.042*z)/.33)*ling+1.54*bell((x+.51-.036*z)/.343)*bucc);
    const rim=.53*bell((abs(z)-.709)/.174)*bell(x/.505)+.25*bell((abs(x)-.61)/.21);
    const cross=lingual?bell((z+b-.028)/.049):bell((z-.213+b)/.047)+.83*bell((z+.34+b*.66)/.048);
    let grooves=bell((x-a)/.051)*bell(z/.593)+(P?.25:1)*cross*bell(x/.55);
    grooves+=.586*bell((abs(z)-.36-.66*abs(x)-.042*sin(11*x))/.036)*bell(x/.34);
    const pits=.076*bell((z-.189)/.075)*bell(x/.076)+.132*bell((z+.311)/.067)*bell(x/.074);
    const folds=bell((abs(x)-.42)/.31)*(.065*sin(15*z+4*x)+.034*cos(28*z-6*x));
    return [6.36+peaks+rim+folds-.224*grooves-pits+.058*sin(9*x+2*z)+.028*cos(17*z+x),grooves+.74*pits];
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
        // A continuous profile around the widest part of each crown keeps
        // the highlights rounded when the patient turns it sideways.
        const f=curve([.789,.887,.966,1.003,.99,.936,.792,.642,.51,.38,.25,.125,0],u);
        const q=clamp(f/.82)*.82,oc=ease(u,.26,.58);
        const [h,groove]=relief(x*q,z*q,i);
        const s=.042*bell((z-.207+.04*sin(12*u))/.101)+.034*bell((z+.352-.026*cos(8*u))/.087);
        const lobe=(x<0?s:.03*bell((z+.02)/.108))*ease(u,.115,.36)*(1-ease(u,.47,.64));
        const y1=curve([-1.04,.38,1.94,3.49,4.81,5.78,6.26,6.38,6.36,6.36,6.36,6.36,6.36],u);
        X=x*W*f*taper*(1-lobe+.012*sin(4*a+8*u)*sin(pi*u));
        Z=z*L*f*(.993+.011*cos(3*a)+.009*sin(5*a+9*u));
        Y=y1+(h-6.36)*oc+(.344*z*z+.154*z)*(1-oc);
        occl=oc;crack=groove*oc;detail=lobe*21;
      }else{
        const tip=i===4,thick=(tip?.99:.922)-.535*u*u+.079*sin(u*pi*2);
        const r=1-.997*ease(u,.89,1);
        X=x*W*thick*sqrt(r)+.232*sin(3.1*u);
        Z=z*L*(.744+.283*sin(1.992*u))*r;
        Y=-1.01+min(.938,u)*(upper?10.95:10.135)-(tip?1.31:.295)*z*z*u+.07*cos(z*9)*u;
        X+=.071*cos(8*z)*x;occl=ease(u,.8,.95);
      }
      const color=neck.clone().lerp(enamel,ease(Y,-.44,5.56)).lerp(incisal,.31*ease(Y,4.4,8));
      const shade=(1-.32*bell((Y-.18)/1.04))*(1-.18*pow(abs(z),9)*(1-occl))*(1-.13*detail);
      color.multiplyScalar(shade*(.974+.024*sin(3*a+1.2*i)+.008*cos(Y*12+3*a))).lerp(fissure,clamp(crack*.57,0,.85));
      if(work){
        const r=hypot(X,Z);
        const chamfer=ease(Y,.398,1.235);
        const endW=4.346-.452*chamfer-.393*ease(Y,.989,6.5);
        const endL=4.45-.533*chamfer-.428*ease(Y,1.158,6.644);
        const endR=curve([1,1,.997,.985,.974,.956,.901,.755,.604,.454,.302,.151,0],u);
        const TX=x*endW*endR*taper,TZ=z*endL*endR;
        const f=ease(Y,.322,.931);
        const dstY=mix(Y,4.98+(relief(x*min(endR,.8),z*min(endR,.8),1)[0]-6.36)*.474,ease(u,.18,.565));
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
  const gingiva=mat(0xffffff,.319,0,{vertexColors:true,bumpMap:fine,bumpScale:.097,envMapIntensity:.45});
  const gum=grid(arch,gingiva,80,180,(a,t)=>{
    const z=-19.73+37.45*t,dx=.107*z,dist=min(abs(z),abs(z+10.52)*1.06,abs(z-9.03)*1.25);
    const top=sgn(sin(a),.541),w=sgn(cos(a),.668),end=pow(clamp(min(t,1-t)*10),.3);
    const h=1.63*ease(dist,1.65,5.1),pad=bell((abs(w)-.71)/.19);
    const y=-7.19+(7.9+h)*top-.24*w*w+.43*pad+.081*sin(1.16*z+2*a);
    const x=dx+w*(6.5-.56*ease(z,5,10)+.26*cos(z*.548)+.23*cos(.91*y)+.13*sin(z*1.15+.27*y))*end;
    const hue=.955+.036*sin(10*a+z*.87)+.019*cos(31*a-z*2.1)-.07*pad;
    const color=C(0xa62e49).lerp(C(0xff9e96),ease(y,-6.6,1.42)).multiplyScalar(hue);
    return [x,y,z,color];
  });
  uv(gum,80,180,1.27,2.21);

  return {tooth,arch,roots,original,prepared,N,M,read,ceramic,fine,crown};
}
