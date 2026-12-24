// The ground everyone walks on. Every area adds its floor (base) and its solid things here.
export const solids=[],zones=[];
export const solid=(x,z,w,d,h,o={})=>{const s={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h,...o};solids.push(s);return s};
export const inR=(r,x,z,m=0)=>x>=r[0]-m&&x<=r[1]+m&&z>=r[2]-m&&z<=r[3]+m;
export const zoneAt=(x,z)=>zones.find(q=>inR(q.rect,x,z))||null;
export const base=(x,z)=>{const q=zoneAt(x,z);return q?q.base(x,z):-9};
const top=(s,x,z)=>s.f?s.f(x,z):s.h;
let near=[],nx=1e9,nz=1e9,nn=0;
const around=(x,z)=>{if(Math.abs(x-nx)>3||Math.abs(z-nz)>3||nn!==solids.length){nx=x;nz=z;nn=solids.length;near=solids.filter(s=>s.x0<x+5&&s.x1>x-5&&s.z0<z+5&&s.z1>z-5)}return near};
export const dirty=()=>{nn=-1};
// Height of the highest thing a body at height y can stand on.
export const ground=(x,z,y,pad=.08)=>{let h=base(x,z),o=null;if(h>y+.6)h=-9;for(const s of around(x,z)){if(s.off||x<s.x0-pad||x>s.x1+pad||z<s.z0-pad||z>s.z1+pad)continue;const t=top(s,x,z);if(t<=y+.3&&t>h){h=t;o=s}}return[h,o]};
export const blocked=(x,z,y,pad=.2)=>{const b=base(x,z);if(b>y+.45)return true;if(b<-8&&ground(x,z,y)[0]<-8)return true;for(const s of around(x,z)){if(s.off||s.f)continue;if((s.rim||s.h)>y+.3&&(s.y0??-9)<y+.7&&x>s.x0-pad&&x<s.x1+pad&&z>s.z0-pad&&z<s.z1+pad)return true}return false};

// ---- walking routes for people: a grid per area, with heights so they use the slopes and stairs
const CW=.4;
export function mkGrid(q){const[x0,x1,z0,z1]=q.rect,NX=Math.ceil((x1-x0)/CW)+1,NZ=Math.ceil((z1-z0)/CW)+1,H=new Float32Array(NX*NZ),bad=new Uint8Array(NX*NZ);
  const S=solids.filter(s=>s.x1>x0-1&&s.x0<x1+1&&s.z1>z0-1&&s.z0<z1+1);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=x0+i*CW,z=z0+j*CW,k=i+j*NX;let h=q.base(x,z);for(const s of S)if((s.step||s.f)&&!s.off&&x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1)h=Math.max(h,top(s,x,z));H[k]=h;
    if(h<(q.low??-.5)||q.keep&&q.keep(x,z))bad[k]=1;else for(const s of S)if(!s.off&&!s.step&&!s.f&&(s.rim||s.h)>h+.2&&(s.y0??-9)<h+1.5&&x>s.x0-.3&&x<s.x1+.3&&z>s.z0-.3&&z<s.z1+.3){bad[k]=1;break}}
  q.grid={x0,z0,NX,NZ,H,bad}}
const cell=(g,x,z)=>{let b=0,m=1e9;const ci=Math.round((x-g.x0)/CW),cj=Math.round((z-g.z0)/CW);for(let R=8;R<200&&m>1e8;R*=3)for(let j=Math.max(0,cj-R);j<=Math.min(g.NZ-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(g.NX-1,ci+R);i++){const k=i+j*g.NX;if(!g.bad[k]){const d=(i-ci)**2+(j-cj)**2;if(d<m){m=d;b=k}}}return b};
export const reach=(q,x,z)=>{const g=q.grid,c=cell(g,x,z);return[g.x0+(c%g.NX)*CW,g.z0+(c/g.NX|0)*CW]};
export function path(q,x,z,tx,tz){const g=q.grid,{NX,NZ,H,bad}=g,a=cell(g,x,z),b=cell(g,tx,tz),n=NX*NZ,from=new Int32Array(n).fill(-1),cost=new Float32Array(n).fill(1e9),hp=[],bi=b%NX,bj=b/NX|0;
  const push=(k,p)=>{let i=hp.length;hp.push([p,k]);while(i&&hp[(i-1)>>1][0]>p){const u=(i-1)>>1;[hp[i],hp[u]]=[hp[u],hp[i]];i=u}},pop=()=>{const r=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[c][0]>=hp[i][0])break;[hp[i],hp[c]]=[hp[c],hp[i]];i=c}}return r[1]};
  cost[a]=0;push(a,0);let guard=0;while(hp.length&&guard++<9000){const c=pop();if(c===b)break;const i=c%NX,j=c/NX|0;for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const u=i+di,v=j+dj;if(u<0||v<0||u>=NX||v>=NZ)continue;const k=u+v*NX;if(bad[k]||Math.abs(H[k]-H[c])>.42||(di&&dj&&(bad[i+v*NX]||bad[u+j*NX])))continue;const w=cost[c]+Math.hypot(di,dj);if(w<cost[k]-1e-4){cost[k]=w;from[k]=c;push(k,w+Math.hypot(u-bi,v-bj))}}}
  if(from[b]<0&&a!==b)return null;
  const o=[];for(let c=b;c!==-1&&c!==a;c=from[c])o.push([g.x0+(c%NX)*CW,g.z0+(c/NX|0)*CW]);o.reverse();
  const free=(p,r)=>{const d=Math.hypot(r[0]-p[0],r[1]-p[1]),m=Math.ceil(d/.18);let lh=null;for(let i=0;i<=m;i++){const X=p[0]+(r[0]-p[0])*i/m,Z=p[1]+(r[1]-p[1])*i/m,k=Math.round((X-g.x0)/CW)+Math.round((Z-g.z0)/CW)*NX;if(bad[k]||(lh!==null&&Math.abs(H[k]-lh)>.42))return false;lh=H[k]}return true};
  const P=[];let cur=[x,z];for(let i=0;i<o.length;){let j=Math.min(o.length-1,i+40);while(j>i&&!free(cur,o[j]))j--;P.push(o[j]);cur=o[j];i=j+1}return P}
