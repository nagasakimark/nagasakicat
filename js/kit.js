// Modelling kit: everything in the town is built from flat-coloured shapes, no image files.
import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7;
export const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=(seed-1)/2147483646;return b===undefined?r*a:a+r*(b-a)};
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};

const col=new THREE.Color();
export const shade=(hex,k)=>{const c=new THREE.Color(hex);c.r*=k;c.g*=k;c.b*=k;return c};

export const flat=new THREE.MeshLambertMaterial({vertexColors:true});
export const fadeMat=()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
export const flat2=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});

// Bag: collects many shapes into one mesh, so the whole town costs a few draw calls.
export class Bag{
  constructor(){this.p=[];this.n=[];this.c=[];this.f=null}
  // at(): draw fn's shapes in a moved and turned local space
  at(x,y,z,ry,fn,rx=0,s=1){const o=this.f,m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0,'YXZ')),V(s,s,s));this.f=o?o.clone().multiply(m):m;fn(this);this.f=o;return this}
  add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
    const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));
    return this.addM(g,color,m)}
  addM(g,color,m){if(this.f)m=this.f.clone().multiply(m);
    g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,nm=new THREE.Matrix3().getNormalMatrix(m),v=V(0,0,0);
    col.set(color);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(col.r,col.g,col.b)}
    return this}
  tri(a,b,c,color){if(this.f){a=a.clone().applyMatrix4(this.f);b=b.clone().applyMatrix4(this.f);c=c.clone().applyMatrix4(this.f)}const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();col.set(color);
    for(const v of[a,b,c]){this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(col.r,col.g,col.b)}}
  mesh(mat=flat,cast=true,recv=true){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=recv;return m}
}

// Box with cut edges. The pale cut edge is what makes flat stone and timber read as solid.
export function box(w,h,d,b=.03,j=0){
  const P=[],hx=w/2,hy=h/2,hz=d/2;b=Math.min(b,hx*.9,hy*.9,hz*.9);
  const J=new Map(),jit=(sx,sy,sz)=>{const k=sx+','+sy+','+sz;if(!J.has(k))J.set(k,V(rnd(-j,j),rnd(-j,j)*.3,rnd(-j,j)));return J.get(k)};
  const c=(sx,sy,sz,ax)=>V(sx*(hx-(ax==0?0:b)),sy*(hy-(ax==1?0:b)),sz*(hz-(ax==2?0:b))).add(jit(sx,sy,sz));
  const mid=V(0,0,0),T=(a,q,r)=>{const n=q.clone().sub(a).cross(r.clone().sub(a));const o=a.clone().add(q).add(r);if(n.dot(o)<0)[q,r]=[r,q];P.push(a,q,r)};
  const Q=(a,q,r,s)=>{T(a,q,r);T(a,r,s)};
  for(const s of[-1,1]){Q(c(s,-1,-1,0),c(s,1,-1,0),c(s,1,1,0),c(s,-1,1,0));Q(c(-1,s,-1,1),c(1,s,-1,1),c(1,s,1,1),c(-1,s,1,1));Q(c(-1,-1,s,2),c(1,-1,s,2),c(1,1,s,2),c(-1,1,s,2))}
  for(const s of[-1,1])for(const t of[-1,1]){Q(c(s,t,-1,0),c(s,t,1,0),c(s,t,1,1),c(s,t,-1,1));Q(c(s,-1,t,0),c(s,1,t,0),c(s,1,t,2),c(s,-1,t,2));Q(c(-1,s,t,1),c(1,s,t,1),c(1,s,t,2),c(-1,s,t,2));
    for(const u of[-1,1])T(c(s,t,u,0),c(s,t,u,1),c(s,t,u,2))}
  const g=new THREE.BufferGeometry().setFromPoints(P);g.computeVertexNormals();return g}
export const cyl=(a,b,h,s=18,open=false)=>new THREE.CylinderGeometry(a,b,h,s,1,open);
export const ball=(r=1,w=18,h=12)=>new THREE.SphereGeometry(r,w,h);
export const disc=(r,s=24)=>new THREE.CircleGeometry(r,s).rotateX(-Math.PI/2);
export const lathe=(pts,s=22)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),s);return g};
export const tube=(pts,r,seg=24,rs=8)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,rs);
export function poly(pts,h=0,b=0){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));
  const g=h?new THREE.ExtrudeGeometry(s,{depth:h-b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b*.8,bevelOffset:-b*.8,bevelSegments:1}):new THREE.ShapeGeometry(s);return g.rotateX(-Math.PI/2)}
export const blob=(r,n=22,w=.12,sq=1)=>{const a=[],p=rnd(9),q=rnd(9);for(let i=0;i<n;i++){const t=i/n*Math.PI*2,k=r*(1+w*Math.sin(t*3+p)+w*.6*Math.sin(t*5+q));a.push([Math.cos(t)*k,Math.sin(t)*k*sq])}return a};

// Leaf: a folded diamond. Hundreds of these make the ragged edges on bushes and ivy.
export function leaf(bag,p,n,size,color,rot=rnd(6.28)){
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n.clone().normalize()),r=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),rot);q.multiply(r);
  const L=(x,y,z)=>V(x*size,y*size,z*size).applyQuaternion(q).add(p);
  const a=L(0,.02,-.1),b=L(.42,.14,.42),c=L(0,-.06,1.15),d=L(-.42,.14,.42);
  bag.tri(a,d,c,color);bag.tri(a,c,b,shade(color,.9))}
export function bush(bag,x,y,z,rx,ry,rz,cols,count,size){
  bag.add(ball(1,16,10),shade(cols[0],.72),x,y,z,0,0,0,rx*.9,ry*.9,rz*.9);
  for(let i=0;i<count;i++){const u=rnd(-.35,1),t=rnd(6.283),s=Math.sqrt(1-u*u),n=V(Math.cos(t)*s,u,Math.sin(t)*s),w=1+.05*Math.sin(t*5+u*7);
    leaf(bag,V(x+n.x*rx*w*.93,y+n.y*ry*w*.93,z+n.z*rz*w*.93),V(n.x,n.y+.35,n.z),size*rnd(.75,1.25),shade(cols[(u+rnd(-.4,.4)>.35)?1:0],rnd(.94,1.05)))}}
export function tuft(bag,x,y,z,s=.3,n=7,c=0x5f8a5c){for(let i=0;i<n;i++){const t=rnd(6.28),l=rnd(.1,.45)*s,h=rnd(.55,1.1)*s,w=.055*s*2,dx=Math.cos(t),dz=Math.sin(t),b=V(x+dx*.12*s,y,z+dz*.12*s),k=shade(c,rnd(.9,1.12));
  const A=b.clone().add(V(-dz*w,0,dx*w)),B=b.clone().add(V(dz*w,0,-dx*w)),C=b.clone().add(V(dx*l,h,dz*l));bag.tri(A,B,C,k);bag.tri(B,A,C,k)}}

// Soft contact shadow under things.
const st=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(30,34,48,.36)');g.addColorStop(.55,'rgba(30,34,48,.2)');g.addColorStop(1,'rgba(30,34,48,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const sm=new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const sg=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
export const soft=(x,z,w,d,y=.012)=>{const m=new THREE.Mesh(sg,sm);m.position.set(x,y,z);m.scale.set(w,1,d);m.renderOrder=1;return m};

// ---- Smooth bodies ----------------------------------------------------------
// A body part is a few capsules melted together (a distance field), turned into one smooth skin and weighted to bones.
const sdf=(s,x,y,z)=>{const[ax,ay,az]=s.a;if(s.e){const[ex,ey,ez]=s.e,px=x-ax,py=y-ay,pz=z-az,k0=Math.hypot(px/ex,py/ey,pz/ez),k1=Math.hypot(px/ex/ex,py/ey/ey,pz/ez/ez);return k1<1e-6?-Math.min(ex,ey,ez):k0*(k0-1)/k1}
  const[bx,by,bz]=s.b,dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az,t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz||1),0,1);return Math.hypot(px-dx*t,py-dy*t,pz-dz*t)-lerp(s.r,s.r2??s.r,t)};
function skinGeo(prims,boneIx,k,h){
  const f=(x,y,z)=>{let d=1e9;for(const s of prims){const e=sdf(s,x,y,z),q=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-q*q*k*.25}return d};
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const s of prims)for(const[q,r]of s.e?[[s.a,s.e]]:[[s.a,[s.r,s.r,s.r]],[s.b,[s.r2??s.r,s.r2??s.r,s.r2??s.r]]])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]-r[i]-h*2.5);hi[i]=Math.max(hi[i],q[i]+r[i]+h*2.5)}
  const N=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[nx,ny,nz]=N,F=new Float32Array(nx*ny*nz),id=(i,j,l)=>i+nx*(j+ny*l);
  for(let l=0;l<nz;l++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,l)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+l*h);
  const vix=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
  for(let l=0;l<nz-1;l++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,sx=0,sy=0,sz=0;
    const v=[];for(let q=0;q<8;q++)v[q]=F[id(i+(q&1),j+(q>>1&1),l+(q>>2&1))];
    for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)){const u=v[a],w=v[a|b];if((u<0)!==(w<0)){const t=u/(u-w);sx+=(a&1)+(b==1?t:0);sy+=(a>>1&1)+(b==2?t:0);sz+=(a>>2&1)+(b==4?t:0);c++}}
    if(c){vix[id(i,j,l)]=P.length/3;P.push(lo[0]+(i+sx/c)*h,lo[1]+(j+sy/c)*h,lo[2]+(l+sz/c)*h)}}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let l=1;l<nz-1;l++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=F[id(i,j,l)]<0;
    if(o!==(F[id(i+1,j,l)]<0))quad(vix[id(i,j-1,l-1)],vix[id(i,j,l-1)],vix[id(i,j,l)],vix[id(i,j-1,l)],o);
    if(o!==(F[id(i,j+1,l)]<0))quad(vix[id(i-1,j,l-1)],vix[id(i-1,j,l)],vix[id(i,j,l)],vix[id(i,j,l-1)],o);
    if(o!==(F[id(i,j,l+1)]<0))quad(vix[id(i-1,j-1,l)],vix[id(i,j-1,l)],vix[id(i,j,l)],vix[id(i-1,j,l)],o)}
  const n=P.length/3,NN=new Float32Array(n*3),SI=new Uint16Array(n*4),SW=new Float32Array(n*4),e=h*.6;
  for(let v=0;v<n;v++){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];
    let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),L=Math.hypot(a,b,c)||1;NN.set([a/L,b/L,c/L],v*3);
    const w={};let m=1e9;const ds=prims.map(s=>{const d=sdf(s,x,y,z);m=Math.min(m,d);return d});
    prims.forEach((s,q)=>{const g=Math.exp(-(ds[q]-m)*(s.f||26));w[s.bone]=Math.max(w[s.bone]||0,g)});
    const o=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),t=o.reduce((a,b)=>a+b[1],0);o.forEach(([b,g],q)=>{SI[v*4+q]=boneIx[b];SW[v*4+q]=g/t})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(NN,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4));g.setIndex(I);return g}

// glsl: optional pattern (stripes, patches) painted from the resting position, so edges stay crisp.
export function skinMat(color,glsl){const m=new THREE.MeshLambertMaterial({color});
  if(glsl){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vR;\nvoid main() {\nvR=position;');
    s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vR;\nvec3 hx(int h){vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.;return pow(c,vec3(2.2));}\nvoid main() {').replace('#include <color_fragment>','{vec3 p=vR;vec3 c=diffuseColor.rgb;'+glsl+'diffuseColor.rgb=c;}')};
    m.customProgramCacheKey=()=>glsl}
  return m}
export function rig(bones,parts,h){
  const root=new THREE.Group(),B={},ix={},list=[],W={};
  bones.forEach(([n,par,p],i)=>{const b=new THREE.Bone();b.name=n;W[n]=V(...p);b.position.copy(W[n]);if(par)b.position.sub(W[par]);(par?B[par]:root).add(b);B[n]=b;ix[n]=i;list.push(b)});
  root.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);
  for(const p of parts){const m=new THREE.SkinnedMesh(skinGeo(p.s,ix,p.k||.06,p.h||h),skinMat(p.c,p.g));m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;root.add(m);m.bind(sk,m.matrixWorld);p.m=m;if(p.id)B['#'+p.id]=m}
  return{root,B,W}}

// Two-bone limb: puts a hand or paw on a target (in the actor's own space), bending toward pole.
const mt=new THREE.Matrix4(),mi=new THREE.Matrix4(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
export function limb(root,up,lo,end,l1,l2,target,pole,flip,endQ){
  mi.identity();for(let b=up.parent;b&&b!==root;b=b.parent){b.updateMatrix();mi.premultiply(b.matrix)}
  const pq=new THREE.Quaternion().setFromRotationMatrix(mi).invert(),inv=mi.clone().invert();
  const t=target.clone().applyMatrix4(inv),pl=pole.clone().applyQuaternion(pq),d=t.sub(up.position);
  const D=clamp(d.length(),.06,l1+l2-.003),dir=d.normalize(),a=(l1*l1-l2*l2+D*D)/(2*D),hh=Math.sqrt(Math.max(0,l1*l1-a*a));
  const pp=pl.addScaledVector(dir,-pl.dot(dir)).normalize(),v1=dir.clone().multiplyScalar(a).addScaledVector(pp,hh),v2=dir.clone().multiplyScalar(D).sub(v1).normalize();v1.normalize();
  const X=dir.clone().negate().cross(pp).normalize();if(flip)X.negate();
  const Q=(v,o)=>{const Y=v.clone().negate(),x=X.clone().addScaledVector(Y,-X.dot(Y)).normalize();return o.setFromRotationMatrix(mt.makeBasis(x,Y,x.clone().cross(Y)))};
  Q(v1,q1);Q(v2,q2);up.quaternion.copy(q1);lo.quaternion.copy(q1).invert().multiply(q2);
  if(end){end.quaternion.copy(q2).invert().multiply(pq);if(endQ)end.quaternion.multiply(endQ)}}

// Big uneven paving slabs over a rectangle (local space, so it can lie on a slope).
export function pave(g,x0,x1,z0,z1,col,o={}){const q=o.gap||.035,lo=o.lo||.95,hi=o.hi||1.35,wl=o.wl||1.1,wh=o.wh||2.1,alt=o.alt||[col];let z=z0;
  while(z<z1-.05){const d=Math.min(rnd(lo,hi),z1-z);let x=x0-rnd(0,.6);while(x<x1){const w=Math.min(rnd(wl,wh),x1-x),a=Math.max(x,x0);if(x+w-a>.12){const e=()=>rnd(0,o.e??.05);
    g.add(poly([[a+q+e(),z+q+e()],[x+w-q-e(),z+q+e()],[x+w-q-e(),z+d-q-e()],[a+q+e(),z+d-q-e()]],.05,.022),shade(rnd()<.2?alt[rnd(alt.length)|0]:col,rnd(.965,1.03)),0,-.05,0)}x+=w}z+=d}}
// Rough stone wall facing +z, built from stacked blocks, in local space.
export function wallStones(b,w,h,c=0x969287,t=.4){let y=0;while(y<h-.04){const hh=Math.min(rnd(.32,.48),h-y);let x=-w/2;while(x<w/2-.03){const ww=Math.min(rnd(.42,.88),w/2-x);b.add(box(ww-.03,hh-.03,t,.06,.022),shade(c,rnd(.88,1.08)),x+ww/2,y+hh/2,-t/2+.08);x+=ww}y+=hh}b.add(box(w,h,t*.6,.01),shade(c,.7),0,h/2,-t/2)}
export function label(txt,w,h,bg,fg,o={}){const px=o.px||128,c=document.createElement('canvas');c.height=px;c.width=Math.round(px*w/h);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,px);if(o.line){x.strokeStyle=o.line;x.lineWidth=px*.05;x.strokeRect(px*.05,px*.05,c.width-px*.1,px*.9)}
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';const L=o.vert?[...txt]:txt.split('\n');const fs=o.vert?Math.min(c.width*.72,px*.92/L.length):Math.min(px*(L.length>1?.38:.66),1e3);x.font=`700 ${fs}px "Zen Maru Gothic","Andika",sans-serif`;
  if(o.vert)L.forEach((ch,i)=>x.fillText(ch,c.width/2,px*(.04+.92*(i+.5)/L.length)));else L.forEach((l,i)=>x.fillText(l,c.width/2,px*((i+.5)/L.length*.88+.08),c.width*.9));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}))}
