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


// Sample the preparation mask more finely on the scan. Share edge midpoints
// between adjacent triangles and keep the original surface and colours intact.
function refineOcclusal(T,g){
  const src=g.index.array,count=g.attributes.position.count;
  const edges=new Map(),pairs=[],triangles=[];
  function mid(a,b){
    const key=Math.min(a,b)*count+Math.max(a,b);
    if(edges.has(key))return edges.get(key);
    const i=count+pairs.length/2;
    pairs.push(a,b);edges.set(key,i);return i;
  }
  for(let i=0;i<src.length;i+=3){
    const a=src[i],b=src[i+1],c=src[i+2],ab=mid(a,b),bc=mid(b,c),ac=mid(a,c);
    triangles.push(a,ab,ac,ab,b,bc,ac,bc,c,ab,bc,ac);
  }
  for(const name of ['position','uv','color','normal']){
    const {array:data,itemSize:size}=g.attributes[name];
    const out=new Float32Array((count+edges.size)*size);
    out.set(data);
    let j=data.length;
    for(let i=0;i<pairs.length;i+=2)
      for(let k=0;k<size;k++)out[j++]=(data[pairs[i]*size+k]+data[pairs[i+1]*size+k])*.5;
    g.setAttribute(name,new T.BufferAttribute(out,size));
  }
  g.setIndex(triangles);
}

// The defect, preparation and restoration share the same measured surface.
function dentalForms(K){
  const S=dentalSurfaces(K.T,false);
  scanLighting(K,S);
  const {scene,group,pi,cos,sin,ease,min,max,mix,bell,C,abs}=K;
  const tooth=group(scene),roots=group(tooth),arch=group(tooth);
  arch.rotation.y=roots.rotation.y=-pi/2;
  const region=group(arch,.25,0,.92);
  const {makeTooth,gingivalLayer}=posteriorScan(K,S,region);
  for(const k of [0,2])makeTooth(region,k);
  gingivalLayer(false,true);
  const original=makeTooth(null,1).geometry;
  refineOcclusal(K.T,original);
  original.rotateY(-pi/2);
  // Illustrative roots. An optical impression cannot measure their surfaces.
  const {rings}=dentalPatches(K);
  for(const [x,z,length,rx,rz] of [[-2.14,1.86,11.92,2.31,2.42],[2.12,1.93,11.37,2.09,2.36],[.31,-2.48,13.32,2.93,2.36]]){
    rings(roots,S.rootMat,68,50,(a,t)=>{
      const end=Math.sqrt(max(.00001,1-t**4.2)),neck=1-ease(t,.03,.365);
      const radial=(1.08-.58*t-.18*t*t+.29*neck)*end;
      const color=C(0xefce95).lerp(C(0xd8ab73),t).multiplyScalar(.96+.046*cos(a*3.11)-.087*bell((t-.084)/.046));
      return [x*(.79+.38*t)+rx*radial*cos(a),-.46-t*length,z*(.72+.5*t)+rz*radial*sin(a),color];
    },2);
  }
  const prepared=original.clone(),{position:p,color:c}=prepared.attributes;
  for(let k=0;k<p.count;k++){
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
    const neck=.27+.61*(z/5.48)**2+.133*cos(x*1.3);
    const shoulder=ease(y,neck-.18,neck+.48);
    const scale=1-shoulder*(.22+.172*ease(y,1.22,6.62));
    const Y=y-max(0,y-4.48)*.819-.23*shoulder;
    p.setXYZ(k,x*scale,Y,z*scale);
    const shade=C(0xd8a465).lerp(C(0xffdc9e),ease(y,0,4.69));
    shade.multiplyScalar(.975+.019*cos(z*1.23+x*.64)-.093*bell((y-neck-.44)/.11));
    c.setXYZ(k,shade.r,shade.g,shade.b);
  }
  function normals(g){g.computeVertexNormals()}
  normals(prepared);
  return {tooth,arch,roots,original,prepared,S,normals};
}
