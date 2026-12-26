/* Orthographic, two-layer triangle renderer. All planes are evaluated in tooth space.
 * Each closed surface supplies both the front wall and the cut cap at that pixel.
 * No WebGL dependency. The same meshes drive free rotation, sections and worksheets. */
'use strict';
window.teeth = {};
window.Tooth3D = (() => {
  const rad = Math.PI / 180;
  const mul = (a,b) => a.map((_,i) => {
    const r = 3*Math.floor(i/3), c = i%3;
    return a[r]*b[c]+a[r+1]*b[3+c]+a[r+2]*b[6+c];
  });
  function turn(yaw=0,pitch=0,roll=0) {
    const u=Math.cos(yaw*rad), v=Math.sin(yaw*rad), s=Math.sin(pitch*rad), c=Math.cos(pitch*rad);
    const a=Math.cos(roll*rad), b=Math.sin(roll*rad);
    return mul([a,-b,0,b,a,0,0,0,1],[u,0,-v,-s*v,c,-s*u,c*v,s,c*u]);
  }
  function preset(id,face) {
    const upper=id<30, mx=(id<20||id>=40)?1:-1, my=upper?-1:1;
    const rot={
      free:turn(mx*(id%10>5&&upper?44:32),my*15,-mx*my*10),
      front:turn(), back:turn(180), near:turn(mx*90), far:turn(-mx*90),
      top:turn(0,my*90,upper?0:180)
    }[face]||turn();
    return mul(rot,[mx,0,0,0,my,0,0,0,1]);
  }
  const smooth = x => (x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
  function decode(raw,dim) {
    if (raw.verts) return raw;
    const [n,m,encoded]=raw, s=atob(encoded), bytes=Uint8Array.from(s,l=>l.charCodeAt(0));
    const data = new DataView(bytes.buffer);
    const verts=new Float32Array(n*3), normals=new Float32Array(n*3), indices=new Uint16Array(m*3);
    const shade=new Float32Array(n), enamel=new Float32Array(n);
    for(let i=0;i<n*3;i++) verts[i]=(i<3?0:verts[i-3])+data.getInt16(i*2,true)/1000;
    let p=7*n, prev=0;
    for(let i=0;i<m*3;i++) {
      let a=bytes[p++], value=a&127;
      if (a>127) {
        a=bytes[p++]; value|=(a&127)<<7;
        if(a>127) value|=bytes[p++]<<14;
      }
      prev+=(value>>1)^-(value&1);
      if (prev>=n || prev<0) throw Error('网格索引异常');
      indices[i]=prev;
    }
    if(p!==bytes.length)throw Error('模型未完整加载');
    for(let i=0;i<indices.length;i+=3) {
      const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
      const u=verts[b]-verts[a],v=verts[b+1]-verts[a+1],w=verts[b+2]-verts[a+2];
      const x=verts[c]-verts[a],y=verts[c+1]-verts[a+1],z=verts[c+2]-verts[a+2];
      const f=v*z-w*y,g=w*x-u*z,h=u*y-v*x;
      for(let j=i;j<i+3;j++){
        const q=indices[j]*3;
        normals[q]+=f; normals[q+1]+=g; normals[q+2]+=h;
      }
    }
    for(let i=0;i<n;i++){
      const a=i*3;
      const len= Math.hypot(normals[a],normals[a+1],normals[a+2])||1;
      normals[a]/=len;normals[a+1]/=len;normals[a+2]/=len;
      shade[i]=bytes[n*6+i]/255;
      const x=verts[a]/(dim[2]*.5), z=verts[a+2]/(dim[5]*.5);
      const neck=(dim[1]>8.9?2.19:.805)*Math.min(1,x*x/(x*x+z*z+.0001))*(x>0?1:.755);
      enamel[i]=smooth((verts[a+1]-neck+.27)/.62);
    }
    return {verts,indices,normals,shade,enamel,n};
  }
  const cache=new Map();
  function get(key) {
    if(cache.has(key))return cache.get(key);
    const raw=window.teeth[key];
    if(!raw)return null;
    const base=raw.shell?null:get(key-100);
    const data={...raw,shell:base?base.shell:decode(raw.shell,raw.size),pulp:decode(raw.pulp,raw.size),
       land:base?base.land:raw.land,
       labs:base?base.labs:raw.labs,top:base?base.top:raw.top};
    cache.set(key,data);
    return data;
  }
  function project(pt,cam) {
    const [x,y,z]=pt, r=cam.rot;
    return [cam.cx+(r[0]*x+r[1]*y+r[2]*z)*cam.k,cam.cy-(r[3]*x+r[4]*y+r[5]*z)*cam.k,(r[6]*x+r[7]*y+r[8]*z)];
  }
  function buffer(count) {
    return {depth:new Float32Array(count),rgba:new Uint8ClampedArray(4*count)};
  }
  // Project and light the exact mesh, then resolve visible triangles at pixel centres.
  function layer(mesh,cam,pulp,out,work) {
    const {verts:v,normals:n,shade,indices,enamel}=mesh;
    const {rot:r,w,h,k,cx,cy,cut,mode}=cam;
    const ghost=mode==='glass'&&!pulp;
    const {depth,rgba}=out;
    const axis=cut?cut.axis:0, dir=cut?cut.sign:1, offset=cut?cut.d:0;
    const determinant=(r[1]*r[5]-r[2]*r[4])*r[6]+(r[2]*r[3]-r[0]*r[5])*r[7]+(r[0]*r[4]-r[1]*r[3])*r[8];
    depth.fill(-1e5,0,w*h);
    for(let i=0,j=0,t=0;i<mesh.n;i++,j+=3,t+=8){
      const x=v[j],y=v[j+1],z=v[j+2];
      work[t]=cx+(r[0]*x+r[1]*y+r[2]*z)*k;
      work[t+1]=cy-(r[3]*x+r[4]*y+r[5]*z)*k;
      work[t+2]=r[6]*x+r[7]*y+r[8]*z;
      work[t+3]=cut?(v[j+axis]-offset)*dir:-1;
      const a=n[j],b=n[j+1],c=n[j+2];
      const X=r[0]*a+r[1]*b+r[2]*c,Y=r[3]*a+r[4]*b+r[5]*c,Z=r[6]*a+r[7]*b+r[8]*c;
      const ao=Math.max(0,shade[i]-.365);
      const key=Math.max(0,.395+.605*(-.557*X+.659*Y+.496*Z));
      const fill=Math.max(0,.71*X-.44*Y+.23*Z);
      const rim=Math.max(0,.76*X+.62*Y-.17*Z);
      const sheen=1-Math.min(1,Math.abs(Z)), edge=sheen*sheen;
      const spec=Math.pow(Math.max(0,-.374*X+.395*Y+.839*Z),48);
      const glint=Math.pow(Math.max(0,.624*X+.054*Y+.779*Z),64);
      let R,G,B,A=255;
      if(pulp) {
        const light=(.47+.58*key+.136*fill+.162*rim)*(1-.68*ao);
        const hi=41*spec+20*glint+24*edge;
        R=238*light+29+hi; G=131*key+22+hi-56*ao+28*fill; B=83*key+35+hi-43*ao+16*fill;
      } else if (ghost){
        const bright=key*.48+.40+.18*rim+.117*fill;
        const hi=51*spec+25*glint+73*edge;
        R=213*bright+hi-ao*125;G=235*bright+hi-ao*106;B=254*bright+hi-ao*79;
        A=118+127*edge+65*spec+37*glint-ao*56;
      } else {
        const e=enamel[i];
        // Softbox above the facial side. Warm dentin shows through at
        // the neck, with cooler enamel and transmitted light over cusp tips.
        const ax=Math.max(0,Math.min(1,y/cam.crown));
        const tip=smooth((ax-.56)*2.23)*e;
        const bodyY=.81*Y-.49*X+.298*Z;
        const bounce=Math.max(0,-.293*Y+.757*X+.53*Z);
        const scatter=.10*rim+.073*fill+.086*bounce+.048*edge;
        const diffuse=(.387+.523*key+.053*bodyY+scatter)*(1-.77*ao);
        const box=Math.max(0,1-7.4*Math.abs(X+.385*Z+.061*Y)-2.02*Math.abs(Y-.303));
        const satiny=Math.pow(Math.max(0,.862*Z+.369*Y-.348*X),12);
        const hi=(spec*32+glint*14+box*box*38+satiny*11)*(.32+.68*e)*(1-ao);
        const groove=Math.max(0,ao-.067)*e, cool=tip*(.73+.35*sheen);
        const pa=(3+15*rim+21*edge)*(.53+.47*e);
        R=(242+11*e-6*cool)*diffuse+hi+pa+32*groove;
        G=(202+42*e+2*cool)*diffuse+hi+pa+2*rim-14*groove+1.5*edge;
        B=(154+65*e+13*cool)*diffuse+hi+pa+15*rim+17*edge+16*(1-key)-52*groove;
      }
      work[t+4]=R;work[t+5]=G;work[t+6]=B;work[t+7]=A;
    }
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*8,b=indices[i+1]*8,c=indices[i+2]*8;
      const ax=work[a],ay=work[a+1],az=work[a+2];
      const bx=work[b],by=work[b+1],cx0=work[c],cy0=work[c+1];
      const ux=bx-ax,uy=by-ay,vx=cx0-ax,vy=cy0-ay;
      const area=ux*vy-uy*vx,back=area*determinant>0;
      if((back&&!cut)||Math.abs(area)<1e-7)continue;
      const q0=work[a+3],q1=work[b+3],q2=work[c+3];
      if(q0>0&&q1>0&&q2>0)continue;
      const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx0))),right=Math.min(w-1,Math.floor(Math.max(ax,bx,cx0)));
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy0))),bottom=Math.min(h-1,Math.floor(Math.max(ay,by,cy0)));
      if(right<left||bottom<top) continue;
      const d1=vy/area,d2=-uy/area,e1=-vx/area,e2=ux/area;
      const bz=work[b+2],cz=work[c+2];
      for(let y=top;y<=bottom;y++){
        let u=(left-ax)*d1+(y-ay)*e1,vv=(left-ax)*d2+(y-ay)*e2;
        let p=y*w+left;
        for(let x=left;x<=right;x++,p++,u+=d1,vv+=d2){
          if(u<-.000001 || vv<-.000001 || u+vv>1.000001) continue;
          const l=1-u-vv;
          if(cut&&l*q0+u*q1+vv*q2>0)continue;
          const dep=l*az+u*bz+vv*cz;
          if(depth[p]>=dep)continue;
          depth[p]=dep;
          let s=p*4;
          if(back){
            rgba[s]=pulp?234:242;rgba[s+1]=pulp?78:201;rgba[s+2]=pulp?76:148;rgba[s+3]=1;
          }else{
            for(let j=4;j<8;j++)rgba[s++]=work[a+j]*l+work[b+j]*u+work[c+j]*vv;
          }
        }
      }
    }
  }
  let surf,internal,work,capacity=0;
  function render(canvas,model,cam) {
    const {w,h,mode,opacity=.42}=cam;
    const count=w*h;
    const workSize=Math.max(model.shell.n,model.pulp.n)*8;
    if(count>capacity){capacity=count;surf=buffer(count);internal=buffer(count);}
    if(!work||work.length<workSize) work=new Float32Array(workSize);
    const ctx=canvas.getContext('2d',{alpha:true});
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    const image=ctx.createImageData(w,h), dst=image.data;
    const showS=mode!=='pulp', showP=mode!=='outer', ghost=mode==='glass',section=mode==='cut';
    if(showS)layer(model.shell,cam,false,surf,work);
    if(showP)layer(model.pulp,cam,true,internal,work);
    const a=surf.rgba,b=internal.rgba;
    const deep=surf.depth,core=internal.depth;
    for(let i=0,j=0;i<count;i++,j+=4){
      const shell=showS&&deep[i]>-1e4, pulp=showP&&core[i]>-1e4;
      if(!shell&&!pulp)continue;
      if(ghost){
        const t=shell?Math.min(1,opacity*a[j+3]/132):0;
        if(pulp) {
          const cover=t*t*.69;
          dst[j]=b[j]*(1-cover)+a[j]*cover;
          dst[j+1]=b[j+1]*(1-cover)+a[j+1]*cover;
          dst[j+2]=b[j+2]*(1-cover)+a[j+2]*cover;
          dst[j+3]=255;
        } else {
          dst[j]=a[j];dst[j+1]=a[j+1];dst[j+2]=a[j+2];dst[j+3]=t*255;
        }
      }else{
        let useP=!shell;
        if(section)useP=pulp&&shell&&a[j+3]===1&&b[j+3]===1;
        const src=useP?b:a;
        let f=1;
        if(section&&src[j+3]===1) {
          const d=useP?core:deep;
          if(d[i+1]<-1e4||d[i-1]<-1e4||d[i+w]<-1e4||d[i-w]<-1e4||
             src[j+7]!==1||src[j-1]!==1||src[j+3-4*w]!==1||src[j+3+4*w]!==1)f=.7;
        }
        dst[j]=src[j]*f;dst[j+1]=src[j+1]*f;dst[j+2]=src[j+2]*f;dst[j+3]=255;
      }
    }
    ctx.putImageData(image,0,0);
  }
  function camera(model,rot,w,h,mode,zoom=1,cut=null,opacity=.42,pan=[0,0]) {
    const dims=model.size;
    const span=mode==='pulp'?0.84:1;
    const axial=Math.abs(rot[7]);
    const long=(dims[1]+dims[3])*span;
    const across=Math.max(dims[0],dims[4]);
    const height=long-(long-across)*smooth((axial-.68)/.32);
    let k=Math.min(w/(height*.86),h/height);
    const v=(mode==='pulp'?model.pulp:model.shell).verts;
    let xmax=0,ymax=0;
    const yc0=mode==='pulp'?(dims[1]*.43-dims[3])/2:(dims[1]-dims[3])/2;
    for(let i=0;i<v.length;i+=3){
      const x=v[i],y=v[i+1]-yc0,z=v[i+2];
      xmax=Math.max(xmax,Math.abs(rot[0]*x+rot[1]*y+rot[2]*z));
      ymax=Math.max(ymax,Math.abs(rot[3]*x+rot[4]*y+rot[5]*z));
    }
    k=Math.min(k,w/(2*xmax),h/(2*ymax))*zoom;
    const yc=yc0;
    return {rot,w,h,k,crown:dims[1],cx:w*(.50+pan[0])-rot[1]*yc*k,cy:h*(.50+pan[1])+rot[4]*yc*k,mode,cut,opacity};
  }
  // Skip callouts hidden behind another root in this particular projection.
  function occluded(cam,x,y,z,shell,tolerance) {
    const d=shell?surf.depth:internal.depth;
    const i=Math.round(y)*cam.w+Math.round(x);
    return d[i]>z+tolerance;
  }
  return {decode,get,preset,turn,mul,render,project,camera,occluded};
})();
