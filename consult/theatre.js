'use strict';
// Local space is in nominal millimetres. +Y = occlusal, +Z = mesial at the
// working molar. These dimensions are for an illustration, not for planning.
function theatre(T,canvas) {
  const {cos,sin,sqrt,abs,pow,max,min,exp,atan2,hypot,PI:pi}=Math,tau=2*pi;
  let seed=5887;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(v,a=0,b=1)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
  const sgn=(x,r)=>Math.sign(x)*pow(abs(x),r),bell=a=>exp(-a*a);
  const v=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),up=v(0,1,0);
  const add=(p,o,...a)=>{if(a.length)o.position.set(...a);if(p)p.add(o);return o};
  const group=(p,...a)=>add(p,new T.Group(),...a);
  const scale=(o,x,y=x,z=x)=>{o.scale.set(x,y,z);return o};
  const rot=(o,...a)=>{o.rotation.set(...a);return o};
  const mat=(color,roughness=.41,metalness=0,props={})=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...props});
  const cache=new Map();
  const getM=c=>{if(c.isMaterial)return c;if(!cache.has(c))cache.set(c,mat(c));return cache.get(c)};
  function mesh(p,g,c,...a){
    const m=add(p,new T.Mesh(g,getM(c)),...a);
    m.castShadow=!m.material.transparent;m.receiveShadow=true;
    return m;
  }
  const sphere=new T.SphereGeometry(1,36,24);
  const ball=(p,c,x,y,z,a,b=a,d=a)=>scale(mesh(p,sphere,c,x,y,z),a,b,d);
  const rod=(p,c,x,y,z,r,s,len,n=52)=>mesh(p,new T.CylinderGeometry(r,s,len,n),c,x,y,z);
  const torus=(p,c,x,y,z,r,w,n=64)=>rot(mesh(p,new T.TorusGeometry(r,w,10,n),c,x,y,z),pi/2,0,0);
  function line(p,c,a,b,r,s=r,n=36){
    a=v(...a);b=v(...b);const q=b.clone().sub(a);
    const m=rod(p,c,...a.lerp(b,.5).toArray(),s,r,q.length(),n);
    m.quaternion.setFromUnitVectors(up,q.normalize());return m;
  }
  const spline=(pts,tension=.44)=>new T.CatmullRomCurve3(pts.map(a=>v(...a)),false,'catmullrom',tension);
  const tube=(p,c,pts,r,n=40,seg=16)=>mesh(p,new T.TubeGeometry(spline(pts),n,r,seg,false),c);
  function grid(p,c,N,M,fn,loop=true){
    const geo=new T.BufferGeometry(),count=(N+(loop?0:1))*(M+1),cols=loop?N:N+1;
    const pos=new T.BufferAttribute(new Float32Array(count*3),3),colors=getM(c).vertexColors?new T.BufferAttribute(new Float32Array(count*3),3):null;
    geo.setAttribute('position',pos);if(colors)geo.setAttribute('color',colors);
    const indices=[];
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){
      const a=j*cols+i,b=j*cols+(i+1)%cols;
      indices.push(a,a+cols,b,b,a+cols,b+cols);
    }
    geo.setIndex(indices);
    function shape(f){
      for(let j=0,k=0;j<=M;j++)for(let i=0;i<cols;i++,k++){
        const [x,y,z,col]=f(loop?i*tau/N:i/N,j/M,j,i,k);
        pos.setXYZ(k,x,y,z);
        if(colors)colors.setXYZ(k,col.r,col.g,col.b);
      }
      pos.needsUpdate=true;if(colors)colors.needsUpdate=true;
      geo.computeVertexNormals();geo.computeBoundingSphere();
    }
    shape(fn);const m=mesh(p,geo,c);m.shape=shape;return m;
  }
  const lathe=(p,c,P,n=64)=>grid(p,c,n,P.length-1,(a,t,j)=>[P[j][1]*cos(a),P[j][0],P[j][1]*sin(a)]);
  function curve(arr,u){
    const t=clamp(u)*(arr.length-1),i=Math.floor(t),a=t-i;
    const p=arr[max(i-1,0)],q=arr[i],r=arr[min(i+1,arr.length-1)],s=arr[min(i+2,arr.length-1)];
    return q+.5*a*(r-p+a*(2*p-5*q+4*r-s+a*(3*(q-r)+s-p)));
  }
  // Profiles are swept in a moving orthonormal frame for the fingers and tubing.
  function sweep(p,c,pts,radii,flat=1,detail=null,n=40,m=58,ref=v(0,0,1)){
    const path=spline(pts),table=[];
    for(let j=0;j<=m;j++){
      const t=j/m,P=path.getPoint(t),tan=path.getTangent(t);
      const X=v().crossVectors(tan,ref).normalize(),Z=v().crossVectors(X,tan).normalize();
      table.push({P,X,Z,r:max(.001,curve(radii,t))});
    }
    const obj=grid(p,c,n,m,(a,t,j)=>{
      const {P,X,Z,r}=table[j];
      const [rx,rz,col]=detail?detail(a,t,r):[r*cos(a),r*sin(a)*flat];
      const q=P.clone().addScaledVector(X,rx).addScaledVector(Z,rz);
      return [q.x,q.y,q.z,col];
    });
    return obj;
  }
  // Seeded, tiled relief, generated on-device. No photographic material.
  function surfaceTexture(span,rough){
    const n=256,raw=new Uint8Array(n*n*4);
    for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
      const a=x*tau/n,b=y*tau/n;
      const noise=clamp(.49+rough*(rand()-.5)+.105*sin(9*a+3*cos(8*b))+.064*cos(28*b+4*sin(3*a))+.064*sin(31*a+43*b));
      raw[i]=raw[i+1]=raw[i+2]=255*noise;raw[i+3]=255;
    }
    const tex=new T.DataTexture(raw,n,n,T.RGBAFormat);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(span,span);
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
    return tex;
  }
  function uv(m,n,k,repeatX=1,repeatY=1){
    const a=new T.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*2),2);
    for(let i=0;i<a.count;i++)a.setXY(i,repeatX*(i%n)/n,repeatY*Math.floor(i/n)/k);
    m.geometry.setAttribute('uv',a);return m;
  }
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1.78,.8,330);
  scene.background=C(0xe4f1f2);
  const renderer=new T.WebGLRenderer({canvas,alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  // Synthetic soft boxes with a warm chair light, cool fill and two strip lights.
  {
    const w=384,h=192,pix=new Float32Array(w*h*4);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const s=x/w,t=y/h;
      let l=.027+.365*t*t;
      for(const [cx,cy,sx,sy,b] of [[.13,.69,.08,.158,3.7],[.81,.66,.023,.17,8],[.935,.58,.013,.21,6],[.61,.73,.072,.019,9],[.38,.77,.12,.084,5.2],[.332,.38,.015,.126,2.55],[.55,.43,.068,.014,1.4]]){
        l+=b*.674*exp(-(((s-cx)/sx)**8+((t-cy)/sy)**8));
      }
      pix.set([l*(1.1-.131*t),l*(.77+.29*t),l*(.65+.501*t),1],i);
    }
    const env=new T.DataTexture(pix,w,h,T.RGBAFormat,T.FloatType);
    env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;
  }
  const key=add(scene,new T.DirectionalLight(0xfff7ed,1.535),-13,53,87);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-20,right:20,top:19,bottom:-20,near:25,far:150});
  key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.000097;key.shadow.normalBias=.071;key.shadow.radius=1.55;
  add(scene,new T.HemisphereLight(0xdbebff,0xffb19e,.22));
  add(scene,new T.DirectionalLight(0xc3e7ff,.546),-4,5,-47);
  const lamp=add(scene,new T.PointLight(0xfff3dc,748,72),-14,22,25);
  const chair=add(scene,new T.PointLight(0xeaf6ff,1442,145),4,49,91);
  const focus=group(scene);
  const target=new T.WebGLRenderTarget(4,4,{depthBuffer:true,stencilBuffer:false,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
  target.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  target.samples=renderer.capabilities.isWebGL2?Math.min(4,renderer.capabilities.maxSamples):0;
  const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const U={tex:{value:target.texture},dep:{value:target.depthTexture},px:{value:new T.Vector2(1,1)},focus:{value:42},lens:{value:.54},exposure:{value:1},fade:{value:1}};
  mesh(screen,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:U,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 coord;
    uniform sampler2D tex,dep;
    uniform vec2 px;
    uniform float focus,lens,exposure,fade;
    float depth(vec2 p){float d=texture2D(dep,p).x;return .8*330./(330.-329.2*d);}
    float hash(vec2 p){return fract(52.982*fract(.06711*p.x+.00583*p.y));}
    vec3 film(vec3 q){
      q*=exposure*.432;
      return clamp((q*(2.51*q+.03))/(q*(2.43*q+.59)+.14),0.,1.);
    }
    void main(){
      vec2 uv=coord; float d=depth(uv);
      float h=hash(gl_FragCoord.xy);
      float dof=clamp((abs(d-focus)-.042*focus)/max(1.,d)*lens,0.,1.);
      vec2 blur=px*13.*dof*(.00134/px.y);
      vec3 color=texture2D(tex,uv).rgb;float total=1.;
      float occ=0.;
      vec2 dir=vec2(cos(h*6.28),sin(h*6.28));
      for(int i=0;i<12;i++){
        dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
        float f=(float(i)+h)/12.;
        if(dof>.045){
          vec2 sampleAt=uv+blur*dir*sqrt(f);
          float w=d<focus?1.:smoothstep(-.183,-.032,(depth(sampleAt)-d)/focus);
          color+=texture2D(tex,sampleAt).rgb*w;total+=w;
        }
        vec2 dist=dir*px*(.00134/px.y)*(1.+f*17.);
        float a=d-depth(uv+dist),b=d-depth(uv-dist);
        float radius=(.001+.016*f)*d;
        float k=max(0.,(a+b)*.5);
        occ+=smoothstep(.042,1.4,k/radius)*(1.-smoothstep(.066,.42,max(abs(a),abs(b))/d));
      }
      color/=total;
      color*=1.-(.057*occ);
      vec2 v=uv-.5;
      color*=1.03-.62*dot(v,v);
      color=film(color);
      // Leave the backdrop to the page. All three viewports share the
      // same studio lighting and the same light or dark backdrop.
      if(d>310.){gl_FragColor=vec4(0.);return;}
      color=mix(color,vec3(dot(color,vec3(.213,.715,.072))),.028);
      color+=(h-.5)*.009;
      gl_FragColor=vec4(mix(vec3(.012,.042,.056),color,fade),1.);
      #include <colorspace_fragment>
    }`
  }));
  function draw(w,h,look,mirror){
    if(target.width!==w||target.height!==h){
      renderer.setSize(w,h,false);target.setSize(w,h);
    }
    const {eye,at,angle=34,roll=0,aperture=1.0,ev=1}=look;
    cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(at);cam.rotateZ(roll);
    cam.aspect=w/h;cam.fov=angle;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    U.focus.value=look.focus||eye.distanceTo(at);U.px.value.set(1/w,1/h);
    U.lens.value=aperture;U.exposure.value=ev;U.fade.value=look.fade??1;
    if(mirror)mirror();
    renderer.setRenderTarget(target);renderer.render(scene,cam);
    renderer.setRenderTarget(null);renderer.render(screen,ortho);
  }
  return {T,scene,cam,renderer,draw,key,lamp,chair,focus,v,up,rand,C,cos,sin,sqrt,abs,pow,max,min,exp,atan2,hypot,pi,tau,mix,clamp,ease,sgn,bell,add,group,scale,rot,mat,mesh,ball,rod,torus,line,spline,tube,grid,lathe,curve,sweep,surfaceTexture,uv};
}
