'use strict';
// Chairside atlas. Model coordinates: +Y points up, +Z toward the viewer.
// Everything is constructed locally. A unit is approximately half a molar width.
function dentalStudio(T){
  const pi=Math.PI, tau=2*pi, {cos,sin,abs,pow,sqrt,exp,max,min}=Math;
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const sat=x=>max(0,min(1,x)), blend=(a,b,t)=>a+(b-a)*t;
  const ramp=(x,a=0,b=1)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
  const gauss=x=>exp(-x*x), signed=(n,p)=>Math.sign(n)*pow(abs(n),p);
  const hex=c=>new T.Color(c);
  const skin=0xe68884, light=0xfff9e8, porcelain=0xf5fbff, warm=0xffdfae, gold=0xe6a65c, blue=0x4983bd,
    mint=0x4bd6c0, aqua=0x158e90, dark=0x2a4858, silver=0xc2ced9, steel=0x718493, red=0xc04446;
  const mat=(color,roughness=.36,metalness=0,extra={})=>new T.MeshStandardMaterial({
    color,roughness,metalness,side:T.DoubleSide,...extra
  });
  // Keep material coordinates on the teeth, even as the camera, bur or
  // restoration moves. Textures and lighting match the treatment comparison.
  const layers=dentalSurfaces(T),{enamel,tissue:gingiva}=layers;
  const {glaze,gingival,wet}=layers;
  const porcelainLayer=(color,roughness)=>wet(glaze,roughness,.62,[.204,.254,.301],
    {color,vertexColors:false,bumpScale:.029,envMapIntensity:.817});
  const acrylic=wet(gingival,.293,.505,[.226,.111,.109],{color:0xf59b99,vertexColors:false,bumpScale:.03});
  const metal=mat(silver,.213,.86),satin=mat(steel,.32,.73),rubber=mat(aqua,.48),
    ceramic=porcelainLayer(0xfff4df,.238),ivory=mat(warm,.47),resin=porcelainLayer(0xbcece4,.273),darkMetal=mat(0x4a6474,.31,.64);
  const textureSet=new Set([glaze.map,gingival.map,layers.trabecular.map]);
  const math={C:hex,pi,cos,sin,abs,min,max,pow,mix:blend,clamp:sat,ease:ramp,sgn:signed,bell:gauss};
  const {fissures,tableHeight}=occlusalForm(math),face=incisalForm(math);
  const glass=(color,opacity=.38)=>mat(color,.29,.04,{transparent:true,opacity,depthWrite:false});
  const palette=new Map();
  function material(c){
    if(c?.isMaterial)return c;
    if(!palette.has(c))palette.set(c,mat(c));
    return palette.get(c);
  }
  const node=(p,o,x=0,y=0,z=0)=>{
    o.position.set(x,y,z);if(p)p.add(o);return o;
  };
  const group=(p,...a)=>node(p,new T.Group(),...a);
  function mesh(p,geo,c,...a){
    const o=node(p,new T.Mesh(geo,material(c)),...a);
    o.castShadow=!o.material.transparent;o.receiveShadow=true;
    return o;
  }
  const rotate=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o};
  const size=(o,x,y=x,z=x)=>{o.scale.set(x,y,z);return o};
  const ballGeo=new T.SphereGeometry(1,30,19);
  const ball=(p,c,x,y,z,rx,ry=rx,rz=rx)=>size(mesh(p,ballGeo,c,x,y,z),rx,ry,rz);
  const rod=(p,c,x,y,z,rt,rb,length,n=40)=>mesh(p,new T.CylinderGeometry(rt,rb,length,n),c,x,y,z);
  const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
  function round(p,c,x,y,z,w,h,d,r=.06){
    r=min(r,w*.38,h*.38,d*.45);
    const a=w/2-r,b=h/2-r,s=new T.Shape();
    s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
    const geo=new T.ExtrudeGeometry(s,{depth:d-r*2,bevelSize:r,bevelThickness:r,bevelSegments:4,steps:1});
    geo.center();return mesh(p,geo,c,x,y,z);
  }
  const ring=(p,c,x,y,z,r,t=.025,flat=true)=>rotate(mesh(p,new T.TorusGeometry(r,t,10,64),c,x,y,z),flat?pi/2:0);
  function pipe(p,c,pts,r=.03,closed=false,n){
    const curve=new T.CatmullRomCurve3(pts.map(a=>v(...a)),closed);
    return mesh(p,new T.TubeGeometry(curve,n||max(12,pts.length*5),r,10,closed),c);
  }
  function bar(p,c,A,B,r=.03,r2=r){
    const a=v(...A),b=v(...B),delta=b.clone().sub(a);
    const o=rod(p,c,...a.lerp(b,.5).toArray(),r2,r,delta.length(),22);
    o.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize());return o;
  }
  // Closed azimuthal seam. The indexed surface shares normals and may be
  // re-sculpted locally as a bur, restoration or impression moves.
  function surface(p,c,n,m,fn,loop=true){
    const geo=new T.BufferGeometry(),cols=loop?n:n+1,N=cols*(m+1);
    const pos=new T.BufferAttribute(new Float32Array(N*3),3);
    const tint=material(c).vertexColors?new T.BufferAttribute(new Float32Array(N*3),3):null;
    const idx=[];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=j*cols+i,b=j*cols+(i+1)%cols;
      idx.push(a,a+cols,b,b,a+cols,b+cols);
    }
    geo.setIndex(idx);geo.setAttribute('position',pos);if(tint)geo.setAttribute('color',tint);
    function update(f){
      for(let j=0,k=0;j<=m;j++)for(let i=0;i<cols;i++,k++){
        const [x,y,z,color]=f(loop?i*tau/n:i/n,j/m,j,i);
        pos.setXYZ(k,x,y,z);
        if(tint)tint.setXYZ(k,color.r,color.g,color.b);
      }
      pos.needsUpdate=true;if(tint)tint.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
    }
    update(fn);
    if(material(c).map){
      const uv=new T.BufferAttribute(new Float32Array(N*2),2);
      for(let i=0;i<N;i++)uv.setXY(i,(i%cols)/n,Math.floor(i/cols)/m);
      geo.setAttribute('uv',uv);
    }
    const o=mesh(p,geo,c);o.reshape=update;return o;
  }
  const revolve=(p,c,profile,n=56)=>surface(p,c,n,profile.length-1,(a,u,i)=>{
    const [y,r]=profile[i];return [r*cos(a),y,r*sin(a)];
  });
  const S=2.08;
  const radial=(a,k=.73)=>[signed(cos(a),k),signed(sin(a),k)];
  const top=(x,z,i=1)=>{
    const groove=fissures(i,x,z);
    return [1.421+.178*(tableHeight(i,x,z,groove)-6.02),groove];
  };
  // Profiles run from the cervical margin over the line angles to the occlusal table.
  function polar(a,j,i){
    const [x,z]=radial(a,i===0?.931:.735), f=.995+.014*cos(a*3+.6)+.009*sin(a*5+i);
    let r,h,groove=0;
    if(j<16){
      const u=j/16;
      r=.716+.322*sin(u*2.03)+.042*gauss((u-.45)/.24);
      h=-.19+1.34*u+.08*cos(2*a)*(1-u);
    }else if(j<27){
      const phi=(j-16)/11*pi/2;
      r=.70+.305*cos(phi);h=blend(1.15,top(x*.70,z*.70,i)[0],sin(phi));
    }else{
      r=.7*(1-(j-27)/32);
      [h,groove]=top(x*r,z*r,i);
    }
    const line=.038*gauss((x+.201+.017*sin(j*.42))/.094)+.048*gauss((x-.379-.022*cos(j*.31))/.088);
    const lobe=(z>0&&i===1?line:.046*gauss((x+.021)/.108))*ramp(j,3,15)*(1-ramp(j,20,28));
    const fold=(.005*cos(12*a+j*.092)+.003*cos(17*a-j*.21))*ramp(j,0,9)*(1-ramp(j,19,28));
    return [x*r*f*(1+fold),h,z*r*.94*f*(1-lobe+fold),groove+.75*lobe];
  }
  const neck=hex(0xe1b27f),body=hex(0xffefd4),edge=hex(0xdceafa),shade=hex(0xac7344);
  function molar(p,x=0,kind='tooth',color=null,detail=true,form=1){
    const g=group(p,x);
    const n=detail?112:62,m=detail?59:42;
    // Position and color are stored separately for local material removal.
    const o=surface(g,color||enamel,n,m,(a,u)=>{
      const j=u*59;
      let [X,Y,Z,groove]=polar(a,j,form);
      const depth=sqrt((X/.55)**2+(Z/.52)**2);
      const tint=neck.clone().lerp(body,ramp(Y,-.32,1.23)).lerp(edge,ramp(Y,1.26,1.8)*.54);
      if(kind==='tooth'&&j<24){
        const flute=sin(3*a+.26)*.012+.011*cos(6*a+.25*Y);
        Z+=flute*sin(j*pi/24)*Z;
      }
      tint.multiplyScalar(1-.27*gauss((abs(X)-1)/.11)-.127*gauss(Y/.18));
      tint.lerp(shade,min(.853,groove*.592)).multiplyScalar(1-.035*abs(cos(3*a))*ramp(Y,.18,.65));
      if(kind==='prep'||kind==='core'){
        [X,Y,Z]=prepared(a,j);
        tint.copy(hex(kind==='prep'?0xe9c991:0xe4d8b1)).multiplyScalar(.79+.21*ramp(Y,0,1));
      }
      if(['cavity','decay','onlay'].includes(kind)){
        const well=kind==='onlay'?min(depth,sqrt(((X+.65)/.82)**2+((Z-.35)/.69)**2)):depth;
        const indent=1-ramp(well,.63,.99);
        Y=blend(Y,kind==='decay'?1.13:.94,indent);
        tint.lerp(hex(kind==='decay'?0x8b5032:0xeac78d),indent);
        if(kind==='decay')tint.multiplyScalar(1-.29*gauss(depth/.58));
      }
      if(kind==='cap'){
        Y=max(.015,Y);X*=.997;Z*=.997;
        tint.lerp(edge,.29);
      }
      return [X,Y,Z,tint];
    });
    g.shell=o;g.columns=n;
    if(kind==='cap'){
      // Return surface of the ceramic, open at the gingival margin.
      surface(g,mat(0xe3e5da,.49),n,12,(a,u)=>{
        const [x,z]=radial(a),r=blend(.755,.585,u)*(1-ramp(u,.91,1));
        return [x*r,.016+1.238*min(u*1.105,1),z*r*.94];
      });
    }
    return g;
  }
  function prepared(a,j){
    const [x,z]=radial(a), u=min(j/27,1),k=max(0,(j-27)/32);
    const r=(.723-.15*u+.063*gauss((u-.18)/.073))*(1-k);
    return [x*r,-.165+1.335*sin(u*pi*.5)+.056*sin(3.6*k),z*r*.94];
  }
  // The cutting path is progressive around the circumference, then across the table.
  function prepare(o){
    const geo=o.shell.geometry,xyz=geo.attributes.position,col=geo.attributes.color;
    const src=xyz.array.slice(),tints=col.array.slice(),dest=new Float32Array(src.length),cut=hex(0xefd19e);
    const n=o.columns;
    for(let i=0;i<xyz.count;i++)dest.set(prepared(i%n*tau/n,Math.floor(i/n)*59/(xyz.count/n-1)),i*3);
    let last=-1;
    return t=>{
      if(t===last)return;last=t;
      for(let i=0;i<xyz.count;i++){
        const a=i%n/n,j=Math.floor(i/n)*59/(xyz.count/n-1);
        const circum=ramp(t,.56*a-.041,.56*a+.071);
        const across=.56+.32*(.5+.48*src[i*3]);
        const table=ramp(t,across,across+.112);
        const u=blend(circum,table,ramp(j,16,29)),lateral=blend(circum,table,ramp(j,29,55));
        for(let k=0;k<3;k++){
          const q=i*3+k;
          xyz.array[q]=blend(src[q],dest[q],k===1?u:lateral);
          col.array[q]=blend(tints[q],k===0?cut.r:k===1?cut.g:cut.b,u);
        }
      }
      xyz.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();
    };
  }
  function roots(p,x=0){
    const g=group(p,x);
    for(const s of [-1,1])surface(g,layers.rootMat,54,37,(a,u)=>{
      const w=sqrt(1-(1-u)**6.3)*(.371+.629*u);
      const x=s*(.652-.324*u+.074*sin(3.9*u))+.416*cos(a)*w;
      const y=-2.401+2.448*u+.127*(s>0?1:0)*(1-u);
      const c=hex(0xf4d6a5).lerp(hex(0xe5b87f),1-u).multiplyScalar(.968+.035*cos(3*a+4*u)-.16*gauss((cos(a)+.3)/.25));
      return [x,y,.702*sin(a)*w-.05*(1-u),c];
    });
    return g;
  }
  // Cut the original crown along an oblique plane. The resin and the tooth
  // use complementary halves of the same surface, including the cut face.
  function splitEdge(shell,fragment){
    const geo=shell.geometry;
    const {position,normal,color}=geo.attributes,idx=geo.index.array;
    const pts=[],rim=[],positions=[],normals=[],colors=[];
    const sign=fragment?-1:1;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      const n=v().fromBufferAttribute(normal,i),c=color?v().fromBufferAttribute(color,i):v();
      pts.push({p:v(x,y,z),n,c,d:sign*(y+.804*x-2.201)});
    }
    function emit({p,n,c}){
      positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
      if(color)colors.push(c.x,c.y,c.z);
    }
    for(let i=0;i<idx.length;i+=3){
      const face=[];
      for(let j=0;j<3;j++){
        const a=pts[idx[i+j]],b=pts[idx[i+(j+1)%3]];
        if(a.d<=0)face.push(a);
        if((a.d<=0)===(b.d<=0))continue;
        const t=a.d/(a.d-b.d);
        const p=a.p.clone().lerp(b.p,t);
        face.push({p,n:a.n.clone().lerp(b.n,t).normalize(),c:a.c.clone().lerp(b.c,t)});
        rim.push(p);
      }
      for(let j=2;j<face.length;j++){emit(face[0]);emit(face[j-1]);emit(face[j])}
    }
    const center=rim.reduce((s,p)=>s.add(p),v()).divideScalar(rim.length);
    const angle=p=>Math.atan2(p.z-center.z,p.x-center.x);
    rim.sort((a,b)=>angle(a)-angle(b));
    const n=v(.804,1,0).normalize().multiplyScalar(sign),c=v(.86,.687,.414);
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length];
      if(a.distanceToSquared(b)<1e-12)continue;
      emit({p:center,n,c});emit({p:fragment?a:b,n,c});emit({p:fragment?b:a,n,c});
    }
    const cut=new T.BufferGeometry();
    cut.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    cut.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    if(color)cut.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const uv=[];
    for(let k=0;k<positions.length;k+=3)uv.push(.5+.372*positions[k]+.036*positions[k+2],.41*positions[k+1]);
    cut.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    shell.geometry=cut;geo.dispose();
  }
  // A sculpted incisor, with a broad incisal edge, convex labial surface and mamelons.
  function anteriorPoint(a,u,form=0,side=1){
    const [x,y,z,c]=face(a,u,form,side);
    return [x*.219,y*.199,z*.201,c];
  }
  function incisor(p,x=0,kind='front',color=null,form=0){
    const g=group(p,x);
    g.shell=surface(g,color||enamel,86,52,(a,u)=>{
      const [X,Y,Z,tint]=anteriorPoint(a,u,form,x<0?-1:1);
      const reduction=kind==='prep'?.115*ramp(Z,0,.465)*ramp(Y,-.08,.216):0;
      if(kind==='dark')tint.lerp(hex(0xb4804b),.52);
      return [X,Y,Z-reduction,tint];
    });
    if(kind==='chip'||kind==='fragment')splitEdge(g.shell,kind==='fragment');
    return g;
  }
  function veneer(p,c=ceramic){
    const g=group(p);
    surface(g,c,108,56,(a,u)=>{
      const v=pi*(.5-.544*cos(a)),start=.134+.073*pow(abs(cos(v)),2.7);
      const [x,y,z]=anteriorPoint(v,start+(1-start)*u);
      return [x*1.004,y+.006,z+.014-.064*(1-signed(sin(a),.52))];
    });return g;
  }
  // Gingival papillae are raised between teeth; cervical shadows follow each tooth.
  function jaw(p,occupied=[-S,0,S],cut=false,anterior=false){
    const g=group(p),W=3.21,bottom=cut?-.4:-1.41;
    const gumColor=hex(0xc23952),gumTop=hex(0xff9e96),lip=hex(0xffaea1);
    function profile(a,x){
      const z=signed(cos(a),.61),h=signed(sin(a),.601),t=(h+1)*.5;
      let pap=0,bulge=0,r=10;
      for(const dx of occupied){
        const d=abs(x-dx);
        pap=max(pap,anterior?.483*gauss((d-1.016)/.431):.361*gauss((d-1.016)/.369));
        bulge=max(bulge,.144*gauss(d/.664));
        r=min(r,pow(pow(d,2.41)+pow(abs(z)*1.254,2.41),1/2.41));
      }
      const collar=gauss((r-.889)/.098)*ramp(t,.71,.94);
      const y=blend(bottom,.082+pap+.087*collar,t)-.152*z*z+.012*sin(x*6.6+z*3.2);
      const w=z*(1.067+bulge+.039*sin(2.9*x)+.042*cos(5*y)+.022*sin(7.2*x-y*2))*(1-.31*ramp(abs(x),2.899,3.24));
      const color=gumColor.clone().lerp(gumTop,ramp(y,-1.423,.031)).lerp(lip,.79*collar);
      color.multiplyScalar(.98+.012*sin(29*x+9*z)*cos(47*z)+.039*cos(8*x+4*y)-.19*gauss((r-.82)/.06)*t);
      return [x,y,cut?min(.045,w):w,color];
    }
    const band=surface(g,gingiva,68,144,(a,u)=>profile(a,(u-.5)*W*2));
    const {position,uv}=band.geometry.attributes;
    for(let i=0;i<position.count;i++){
      const z=position.getZ(i),y=position.getY(i);
      uv.setXY(i,position.getX(i)/3.38,(z-Math.sign(z)*min(0,y)*.86)/3.38);
    }
    for(const k of [-1,1]){
      surface(g,gingiva,68,5,(a,u)=>{
        const [x,y,z,c]=profile(a,k*W);
        return [x+k*.032*sin(u*pi),blend(y,bottom/2,u),blend(z,cut?-.39:0,u),c];
      });
    }
    return g;
  }


  // Reusable instruments. The origin of each tool is the working end.
  function grip(g,y=1.38,r=.105){
    rod(g,metal,0,y+.77,0,r*.9,r,1.54);
    for(let j=0;j<17;j++)ring(g,j%5===0?satin:metal,0,y+.034*j,0,r+.001,.009);
    rod(g,rubber,0,y+.73,0,r,r,.089);
    rod(g,satin,0,y-.08,0,r,.36*r,.16);
  }
  function handpiece(p,type='cut'){
    const g=group(p),head=group(g,0,1.125),bit=group(g);
    const long=type==='bone',motor=type==='motor';
    head.position.y+=long?3.014:motor?1.44:.722;
    const h=head.position.y;
    g.rotor=bit;
    if(long){
      rod(bit,satin,0,1.177,0,.127,.09,2.187);
      rod(bit,metal,0,.09,0,.096,.003,.18);
      for(let j=0;j<2;j++)pipe(bit,metal,Array.from({length:52},(_,i)=>{
        const a=i*.52+j*pi,r=.099+.016*i/51;return [r*cos(a),.13+i*.04,r*sin(a)];
      }),.019);
    }else if(motor){
      rod(bit,satin,0,.54,0,.114,.069,1.09,6);
      rod(bit,metal,0,1.424,0,.137,.138,.938);
      for(let j=0;j<9;j++)ring(bit,j===3?rubber:satin,0,1.07+j*.079,0,.139,.017);
    }else if(type==='polish'){
      rod(bit,rubber,0,.136,0,.09,.165,.256);ring(bit,mint,0,.015,0,.148,.021);
    }else{
      rod(bit,mat(0xa8aba8,.73,.26),0,.224,0,.076,.058,.37);
      ball(bit,satin,0,.043,0,.058,.048,.058);
      for(let i=0;i<10;i++)ring(bit,steel,0,.053+.034*i,0,.058+.0017*i,.005);
    }
    bar(bit,metal,[0,long?2.19:.235,0],[0,h-.13,0],.048);
    rod(head,metal,0,0,0,.222,.184,.46);
    rod(head,satin,0,-.28,0,.161,.111,.121);
    for(let i of [-.22,.195,.243])ring(head,metal,0,i,0,i<0?.176:.215,.019);
    rod(head,darkMetal,0,.248,0,.192,.192,.044);
    rod(head,metal,0,.267,0,.155,.16,.038);
    bar(head,metal,[.08,.019,0],[.77,.078,0],.14,.17);
    bar(head,metal,[.69,.073,0],[1.32,.514,0],.168,.239);
    bar(head,metal,[1.22,.44,0],[6,2.24,0],.235,.36);
    for(let j=0;j<8;j++)bar(head,j===3?rubber:satin,[1.31+j*.106,.47+j*.04,0],[1.34+j*.106,.481+j*.04,0],.242+.002*j);
    g.spray=group(g);
    for(let i=0;i<15;i++)ball(g.spray,glass(0xa2e7ff,.8),0,0,0,.017+.009*(i%3),.041,.023);
    g.spin=(t,on=true)=>{
      bit.rotation.y=188*t;g.spray.visible=on;
      g.spray.children.forEach((o,i)=>{
        const u=(t*12.6+i*.372)%1;
        o.position.set((.14-.19*u)+.026*sin(i*9.4+t*41),blend(h-.3,.066,u),.15+.046*sin(8*i+t*19));
      });
    };
    return g;
  }
  function instrument(p,type){
    if(['cut','polish','bone','motor'].includes(type))return handpiece(p,type);
    const g=group(p);
    if(type==='mirror'){
      const d=group(g,0,.396);
      rotate(d,.22,0,.04);
      rotate(rod(d,metal,0,0,0,.403,.398,.073),pi/2);
      rotate(rod(d,mat(0xc2edfa,.14,.71),0,0,.046,.36,.36,.03),pi/2);
      ring(d,metal,0,0,.06,.367,.026,false);
      bar(d,0xebfcff,[-.24,.018,.071],[-.031,.26,.071],.016);
      bar(d,0xebfcff,[-.24,-.093,.071],[.043,.233,.071],.008);
      rod(g,satin,0,1.073,0,.043,.036,.65);grip(g,1.46);
    }else if(type==='probe'||type==='scaler'||type==='pack'||type==='blade'){
      if(type==='blade')size(ball(g,metal,0,.229,0,.107,.25,.023),.106,.25,.022);
      else if(type==='pack')round(g,metal,0,.045,0,.218,.071,.126,.021);
      else pipe(g,satin,[[0,0,0],[-.133,.134,0],[-.178,.278,0],[-.109,.42,0],[0,.546,0]],type==='scaler'?.029:.017);
      bar(g,metal,[0,type==='pack'?.05:type==='blade'?.41:.535,0],[0,.92,0],.026,.044);
      grip(g,.921,.106);
    }else if(type==='swab'||type==='brush'){
      ball(g,type==='swab'?light:gold,0,.104,0,type==='swab'?.139:.073,.127,type==='swab'?.139:.07);
      rod(g,type==='swab'?warm:aqua,0,1.04,0,.068,.038,1.82);
      if(type==='brush')rod(g,rubber,0,1.56,0,.093,.09,1.51);
    }else if(type==='syringe'){
      rod(g,metal,0,.338,0,.015,.007,.676);
      rod(g,blue,0,.76,0,.104,.05,.203);
      rod(g,metal,0,1.53,0,.122,.112,1.37);rod(g,glass(0xdaf7ff,.81),0,1.52,0,.149,.149,1.09);
      for(let i=0;i<8;i++)ring(g,satin,0,1.108+i*.11,0,.149,.008);
      round(g,metal,0,2.207,0,.88,.086,.16);
      rod(g,steel,0,2.494,0,.051,.051,.64);
      ring(g,metal,0,3,0,.229,.042,false);
    }else if(type==='driver'){
      rod(g,metal,0,.405,0,.059,.059,.81,6);
      rod(g,satin,0,.946,0,.163,.129,.746);
      for(let j=0;j<9;j++)ring(g,metal,0,.72+j*.052,0,.147,.015);
      rod(g,metal,0,1.38,0,.243,.243,.214);
      round(g,metal,1.02,1.39,0,2.24,.164,.273);
      round(g,rubber,1.88,1.39,0,.928,.22,.311);
    }else if(type==='scan'){
      round(g,0xeff6fa,.278,.462,0,1.473,.458,.674,.16);
      round(g,satin,0,.222,0,.58,.09,.525,.028);
      round(g,dark,0,.177,0,.512,.032,.41,.011);
      round(g,mint,0,.155,0,.412,.025,.284,.009);
      rotate(round(g,0xeef5f5,1.607,.691,0,2.14,.655,.755,.266),0,0,.227);
      rotate(round(g,rubber,1.817,.474,.367,.638,.104,.047),0,0,.226);
      g.beam=rod(g,glass(0x50e4ff,.38),0,.06,0,.165,.5,.263);
    }else if(type==='light'){
      pipe(g,darkMetal,[[0,.399,0],[0,.78,0],[.21,1.03,0],[.424,1.23,0]],.122);
      rod(g,0xff9948,0,.81,0,.481,.481,.062);
      bar(g,light,[.318,1.138,0],[1.31,2.141,0],.212,.231);
      bar(g,blue,[.393,1.209,0],[.468,1.282,0],.232,.23);
      g.beam=rod(g,glass(0x408cff,.6),0,.197,0,.126,.357,.403);
      g.bulb=node(g,new T.PointLight(0x3688ff,2.14,1.87),0,.27,.026);
    }else if(type==='toothbrush'){
      round(g,rubber,0,.48,0,1.35,.173,.507,.081);
      round(g,0xe8f1ed,1.537,.49,0,2.65,.133,.32,.054);
      round(g,aqua,2.22,.485,0,1.413,.186,.36,.075);
      for(let i=0;i<11;i++)for(let j=0;j<4;j++)
        rod(g,i%4===1?mint:light,i*.11-.55,.2,j*.11-.165,.049,.055,.405-.028*cos(i*2),10);
    }else if(type==='inter'){
      bar(g,satin,[-.465,0,0],[.8,0,0],.022);
      for(let i=0;i<32;i++){
        const r=.116+i*.0012;
        bar(g,0x15b9b5,[i*.03-.391,-r*sin(i*2),-r*cos(i*2)],[i*.03-.391,r*sin(i*2),r*cos(i*2)],.019);
      }
      bar(g,rubber,[.57,0,0],[2.1,0,0],.101,.158);
    }else throw Error('Unknown instrument '+type);
    return g;
  }
  // A synthetic HDR light tent gives enamel and polished metal different highlights.
  function studioMap(){
    const w=256,h=128,data=new Float32Array(w*h*4);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=i/w,l=j/h;
      let n=.04+.105*l;
      for(const [x,y,sx,sy,power] of [[.16,.65,.025,.24,5],[.56,.69,.08,.045,6],[.782,.61,.014,.19,8],[.875,.78,.05,.12,5],[.38,.412,.114,.014,4],[.42,.85,.15,.025,3]]){
        n+=power*.53*exp(-(((u-x)/sx)**4+((l-y)/sy)**4));
      }
      data.set([n,n*.987,n*1.02,1],(j*w+i)*4);
    }
    const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
    t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t;
  }
  function stage(){
    const sc=new T.Scene(),cam=new T.OrthographicCamera(-4,4,2.5,-2.5,.05,90);
    sc.environment=studioMap();
    const key=node(sc,new T.DirectionalLight(0xfff3e3,1.64),-4,8,5);
    key.castShadow=true;
    Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:31});
    key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00042;key.shadow.normalBias=.022;key.shadow.radius=2.5;
    node(sc,new T.DirectionalLight(0xb4dffc,1.13),5,4,-6);
    node(sc,new T.HemisphereLight(0xf0faff,0xf7b398,.32));
    node(sc,new T.DirectionalLight(0xfff3ea,.421),-1,-4,8);
    const root=group(sc);
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
    renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
    renderer.setClearColor(0x000000,0);
    const canvas=renderer.domElement;
    function render(view,w,h,offset={x:0,y:0,zoom:1}){
      const dpr=min(max(1.45,window.devicePixelRatio||1),2,1640/w);
      const W=Math.round(w*dpr),H=Math.round(h*dpr);
      if(W!==canvas.width||H!==canvas.height)renderer.setSize(W,H,false);
      const a=view.yaw+offset.x,b=max(-.81,min(1.53,view.elev+offset.y));
      const focus=v(view.x,view.y,view.z);
      cam.position.copy(focus).add(v(sin(a)*cos(b),sin(b),cos(a)*cos(b)).multiplyScalar(22));
      cam.lookAt(focus);
      const fw=max(view.width,view.height*w/h)/offset.zoom;
      cam.left=-fw/2;cam.right=fw/2;cam.top=fw*h/w/2;cam.bottom=-cam.top;
      cam.updateProjectionMatrix();
      renderer.render(sc,cam);
    }
    return {root,cam,canvas,render,renderer};
  }
  function release(root){
    const geo=new Set(),mats=new Set();
    root.traverse(o=>{if(o.isInstancedMesh)o.dispose();
      if(o.geometry&&o.geometry!==ballGeo)geo.add(o.geometry);
      if(o.material)mats.add(o.material);});
    root.clear();for(const g of geo)g.dispose();
    for(const m of mats){if(m.map&&!textureSet.has(m.map))m.map.dispose();m.dispose()}
  }
  return {layers,acrylic,T,pi,tau,sin,cos,abs,max,min,sqrt,exp,pow,v,sat,blend,ramp,gauss,signed,hex,skin,light,porcelain,warm,gold,blue,mint,aqua,dark,silver,steel,red,mat,enamel,gingiva,metal,satin,rubber,ceramic,ivory,resin,darkMetal,glass,node,group,mesh,rotate,size,ball,rod,box,round,ring,pipe,bar,surface,revolve,S,radial,top,molar,prepare,roots,incisor,veneer,jaw,grip,handpiece,instrument,stage,release};
}

// Restorative components use the same cervical, occlusal and implant interfaces.
function restorativeParts(k){
  const {layers,acrylic}=k;
  const {T,pi,tau,sin,cos,abs,max,min,sqrt,exp,pow,v,sat,blend,ramp,gauss,signed,hex,skin,light,porcelain,warm,gold,blue,mint,aqua,dark,silver,steel,red,mat,enamel,gingiva,metal,satin,rubber,ceramic,ivory,resin,darkMetal,glass,node,group,mesh,rotate,size,ball,rod,box,round,ring,pipe,bar,surface,revolve,S,radial,top,molar,prepare,roots,incisor,veneer,jaw}=k;
  function segment(p,kind='tooth',options={}){
    const g=group(p),gap=kind==='gap',cut=options.cut;
    const positions=gap?[-S,S]:[-S,0,S];
    if(!options.nogum)jaw(g,positions,cut);
    g.sides=[];
    for(const x of [-S,S]){
      const t=molar(g,x,options.stumps?'prep':'tooth',null,!!options.detail,x>0?2:0);
      if(!options.stumps){
        t.rotation.y=x>0?.14:-.095;
        size(t,x>0?.968:.98,x>0?.962:1.016,x>0?.925:.971);
      }
      if(cut)roots(g,x);
      g.sides.push(t);
    }
    if(!gap)g.tooth=molar(g,0,kind);
    return g;
  }
  function filling(p,onlay=false,material=resin){
    const g=group(p);
    surface(g,material,52,21,(a,u)=>{
      const q=ramp(u,.73,1),X=.472*cos(a)*(1-q)*(.75+.25*ramp(u,0,.54)),Z=.45*sin(a)*(1-q)*(.79+.21*ramp(u,0,.6));
      const y=top(X,Z)[0]+.013;
      return [X,blend(.955,y,min(1,u/.73)),Z];
    });
    if(onlay){
      surface(g,material,60,20,(a,u)=>{
        const r=1-ramp(u,.59,1),X=-.494+.491*cos(a)*r,Z=.289+.576*sin(a)*r;
        return [X,blend(1.05,top(X,Z)[0]+.025-.15*ramp(abs(X),.75,.99),min(1,u/.59)),Z];
      });
    }
    return g;
  }
  function front(p,kind,back=false){
    const g=group(p,0,1.96);g.scale.y=-1;
    const arch=group(g);size(arch,.938,.9,.89);
    jaw(arch,kind==='gap'?[-S,S]:[-S,0,S],false,true);
    for(const x of [-1.885,1.885]){
      const adj=incisor(g,x);adj.rotation.y=x*.087;
      if(x>0){size(adj,.881,.925,.917);adj.position.x=1.775;adj.rotation.z=-.032}
      else size(adj,.986,1.005,1);
    }
    if(kind!=='gap')g.tooth=incisor(g,0,kind);
    if(back)g.rotation.y=pi;
    return g;
  }
  function chip(p,c=resin){
    const g=group(p);
    const piece=incisor(g,0,'fragment',c);
    piece.scale.y=-1;
    piece.position.y=1.96;
    return g;
  }
  function bridge(p,temp=false){
    const g=group(p),c=temp?mat(0xffe2b6,.49):null;
    for(const x of [-S,S]){
      molar(g,x,'cap',c);
      ball(g,c||ceramic,x*.51,.871,0,.301,.474,.581);
    }
    size(molar(g,0,'cap',c),1.008,.984,.99);
    ball(g,c||ceramic,0,.219,0,.769,.329,.744);return g;
  }
  function wing(p){
    const g=group(p);
    const plate=surface(g,metal,48,19,(a,u)=>{
      const X=cos(a)*.638*(1-ramp(u,.38,1)),Y=sin(a)*.778*(1-ramp(u,.38,1));
      return [1.898+X,.984+Y,.618+.07*Y-.358*(X**2+Y**2*.29)+.14*min(1,u/.38)];
    });
    bar(g,satin,[.729,.93,.18],[1.401,.976,.584],.114,.138);
    return g;
  }
  function pontic(p){
    const g=group(p,0,1.96);g.scale.y=-1;
    size(incisor(g,0,'front',ceramic),1,.96,.969);return g;
  }
  function shadeTabs(p,small=false){
    const g=group(p),colors=[0xfffdf2,0xffefc9,0xf3d097];
    for(let i=0;i<3;i++){
      const j=rotate(group(g),0,0,(i-1)*.538);
      round(j,satin,0,.67,0,.171,1.34,.088,.029);
      const t=incisor(j,0,'front',mat(colors[i],.25));size(t,.339,.38,.29);t.position.y=1.202;
      rod(j,metal,0,.914,0,.098,.106,.068);
    }
    rotate(rod(g,metal,0,0,0,.208,.208,.181),pi/2);
    return size(g,small?.735:1);
  }
  // The labial wall is removed in this view so the roots and the osteotomy stay visible.
  function bone(p,positions=[0],floor=-2.61,wide=3.197,closed=false){
    const g=group(p);
    round(g,layers.cortical,0,(floor-.28)/2,-.545,wide*2,-floor-.28,1.112,.154);
    const inner=round(g,layers.trabecular,0,(floor-.28)/2,.012,wide*2-.221,-floor-.578,.108,.037);
    const {position:pts,uv}=inner.geometry.attributes;
    for(let i=0;i<pts.count;i++)uv.setXY(i,pts.getX(i)/2.66,pts.getY(i)/2.37);
    if(!closed)for(const x of positions){
      const slot=group(g,x,-.212,.079);
      round(slot,mat(0x8d5241,.74),0,-.956,0,.648,1.92,.021,.01);
      ball(slot,0x8d5241,0,-1.895,0,.323,.21,.018);
      (g.sockets??=[]).push(slot);
    }
    return g;
  }
  function fixture(p,x=0){
    const g=group(p,x);
    revolve(g,satin,[[-2.119,.015],[-2.094,.158],[-1.98,.205],[-1.714,.23],[-.456,.278],[-.318,.327],[-.23,.327],[-.221,.176],[-.29,.136]]);
    const thread=surface(g,metal,216,5,(u,f,j)=>{
      const r=blend(.214,.281,u)+[0,.03,.081,.081,.026,0][j];
      const a=-u*tau*10;
      return [cos(a)*r,-1.97+1.461*u+f*.115,sin(a)*r];
    },false);
    thread.castShadow=false;
    for(let i=0;i<4;i++)ring(g,metal,0,-.244-.058*i,0,.329-i*.014,.021);
    rod(g,darkMetal,0,-.24,0,.168,.139,.056,6);
    return g;
  }
  function connector(p,type='heal',x=0){
    const g=group(p,x);
    if(type==='post'){
      revolve(g,metal,[[-.32,.146],[-.218,.298],[-.013,.478],[.124,.557],[.192,.531],[.208,.438],[1.045,.326],[1.063,.128],[.989,.108]]);
      rod(g,darkMetal,0,1.009,0,.142,.153,.052);
    }else if(type==='scan'){
      rod(g,metal,0,-.079,0,.291,.185,.319);
      rod(g,0xeceadc,0,.608,0,.279,.28,1.114,9);
      round(g,steel,0,.988,.264,.216,.239,.025,.011);
      rod(g,darkMetal,0,1.164,0,.091,.091,.033);
    }else if(type==='button'){
      rod(g,metal,0,-.076,0,.211,.14,.338);
      rod(g,mat(0xe3ae55,.27,.73),0,.129,0,.291,.289,.176);
      ring(g,metal,0,.24,0,.238,.049);
      rod(g,dark,0,.216,0,.17,.17,.043);
    }else if(type==='cover'){
      rod(g,metal,0,-.172,0,.329,.31,.094);rod(g,darkMetal,0,-.117,0,.094,.094,.022,6);
    }else{
      revolve(g,metal,[[-.261,.205],[-.202,.318],[.184,.421],[.27,.426],[.335,.376],[.335,.138],[.3,.121]]);
      rod(g,darkMetal,0,.313,0,.145,.145,.035,6);
    }
    return g;
  }
  function implant(p,state='heal',multi=''){
    const g=group(p),multiUnit=multi==='archFixed'||multi==='overdenture';
    const xs=multiUnit?multi==='archFixed'?[-2.372,-.79,.79,2.372]:[-1.347,1.347]:[0];
    g.xs=xs;g.work=multiUnit?xs[1]:0;
    g.block=bone(g,xs,-2.574,3.19,state==='intact');
    if(!multiUnit)segment(g,'gap',{cut:true});
    else jaw(g,[],true);
    g.items=[];g.connections=[];
    for(let x of xs){
      if(state==='intact'||state==='hole')continue;
      const t=fixture(g,x);g.items.push(t);
      if(state!=='bare')g.connections.push(connector(g,state==='final'?'post':state,x));
    }
    if(state==='final'&&!multiUnit)g.cap=molar(g,0,'cap');
    if(state==='final'&&multiUnit){
      const bar=round(g,metal,0,.946,0,5.885,.312,.831);
      for(let i=-3;i<=3;i++){
        const o=molar(g,.863*i,'cap',ceramic,false);
        size(o,.432,.485,.53);o.position.y=.721;
      }
    }
    return g;
  }
  const teeth=[];
  for(const side of [-1,1]){
    [[.381,2.212,.081],[1.103,2.049,.361],[1.722,1.676,.717],[2.145,1.061,1.184],[2.393,.266,1.366],[2.494,-.655,1.491],[2.512,-1.701,1.567]]
    .forEach(([x,z,a],i)=>teeth.push({x:x*side,z,a:side*a,i,side}));
  }
  const missing=[3,4,11,12,13];
  const archPoint=(i,h=0)=>[teeth[i].x,h,teeth[i].z];
  const horseshoe=(y=0,s=1)=>[...teeth.slice(0,7).reverse(),...teeth.slice(7)].map(({x,z})=>[x*s,y,z*s]);
  function shoe(p,c,y,width,depth,flat=.65){
    const path=new T.CatmullRomCurve3(horseshoe(y).map(a=>v(...a)));
    const g=group(p);
    const gingival=c===gingiva,base=c===layers.saddleResin,shaped=gingival||base;
    const n=shaped?52:26,m=shaped?192:96;
    const line=Array.from({length:m+1},(_,i)=>[path.getPoint(i/m),path.getTangent(i/m)]);
    const band=surface(g,c,n,m,(a,t,j)=>{
      const [at,dir]=line[j];
      const pad=shaped?.028*cos(t*tau*13+.46)+.013*sin(27*tau*t):0;
      const d=(width+pad)*signed(cos(a),flat);
      const b=signed(sin(a),flat);
      const yy=at.y+depth*b+(base?.103:gingival?.056:0)*ramp(b,.22,1)*(.5-.5*cos(t*tau*13));
      const col=shaped?hex(gingival?0xc4445b:0xf0848a).lerp(hex(0xffa598),gingival?ramp(yy,-.968,.16):.6+.32*b):null;
      return [at.x+dir.z*d,yy,at.z-dir.x*d,col];
    });
    if(shaped){
      const uv=band.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(i%n)/n,4.47*Math.floor(i/n)/m);
    }
    for(let i of [0,m]){
      const [pt]=line[i];ball(g,shaped?acrylic:c,pt.x,y,pt.z,width,depth,.157);
    }
    return g;
  }
  function dentition(p,indices=null,c=null){
    const g=group(p);
    teeth.forEach(({x,z,a,i,side},j)=>{
      if(indices&&!indices.includes(j))return;
      const tooth=i<=2?incisor(g,x,'front',c,i):molar(g,x,'tooth',c,false,i<5?0:i===5?1:2);
      tooth.position.z=z;
      tooth.rotation.y=a;
      size(tooth,i===0?.38:i===1?.359:i===2?.399:i<5?.421:.501,i<3?i===2?.516:.473:.521,i<=2?.485:.492);
      tooth.position.y=i<=2?-.078:0;
    });return g;
  }
  function arch(p,type='gum'){
    const g=group(p);
    shoe(g,gingiva,-.424,.744,.543);
    shoe(g,gingiva,-.129,.57,.286);
    if(type==='partial')dentition(g,teeth.map((_,i)=>i).filter(i=>!missing.includes(i)));
    if(type==='full')dentition(g);
    return g;
  }
  function denture(p,type='teeth'){
    const g=group(p);
    const base=shoe(g,type==='wax'?mat(0xe85d71,.28):layers.saddleResin,.242,.701,.27);
    if(type==='rim')shoe(g,mat(0xe34c65,.39),.669,.469,.414,.35);
    else if(type==='tray'){
      shoe(g,mint,.524,.595,.145);
      round(g,metal,0,.169,3.231,.558,.124,1.213);
    }else if(type!=='base'){
      const row=dentition(g,null,type==='wax'?mat(0xfde5bc,.42):null);
      row.position.y=.344;
    }
    return g;
  }
  function partial(p,finished=false){
    const g=group(p);
    pipe(g,metal,horseshoe(.165,.774).slice(1,12),.082);
    for(const j of [2,5,10]){
      const {x,z,a}=teeth[j];
      const band=rotate(group(g,x,.342,z),0,a);
      pipe(band,metal,Array.from({length:28},(_,i)=>{
        const h=blend(-.97*pi,.61*pi,i/27);return [.44*cos(h),.082*sin(h*2),.423*sin(h)];
      }),.042);
      bar(band,satin,[0,.1,-.385],[0,-.207,-.629],.059);
      ball(band,metal,-.311,.401,-.075,.132,.055,.146);
    }
    for(let j of missing){
      const [x,y,z]=archPoint(j,.207);
      ball(g,finished?acrylic:satin,x,y,z,finished?.574:.335,.138,finished?.539:.43);
      if(!finished){
        ring(g,metal,x,.363,z,.216,.035);
        bar(g,satin,[x,.264,z],[.77*x,.165,.77*z],.074);
      }
    }
    if(finished)dentition(g,missing,ceramic).position.y=.143;
    return g;
  }
  return {segment,filling,front,chip,bridge,wing,pontic,shadeTabs,bone,fixture,connector,implant,teeth,missing,archPoint,horseshoe,shoe,dentition,arch,denture,partial};
}
