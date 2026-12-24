// Things built from photos of Nagasaki: tram Line 5, stops, ice-cream cart, Chinatown gates, Oura Church, shops.
import * as THREE from 'three';
import {V,Bag,box,cyl,ball,disc,lathe,tube,poly,blob,leaf,bush,tuft,rnd,shade,flat,flat2,soft,label,wallStones,pave} from './kit.js';
import {solid} from './world.js';
export const P={stone:0xadaba3,dark:0x7d7b76,wood:0x8d6b4c,woodD:0x5f4938,white:0xe2ddd0,cream:0xe7dcae,green:0x2f5b45,tile:0x5d6a75,iron:0x4b4f54,red:0xb83a2c,maroon:0x7a2f2c,orange:0xc4793f,gold:0xe0b23e,leaf:[0x3f6a49,0x5f8f55],leaf2:[0x4d7550,0x6f9a62],willow:[0x7fa04f,0x9cb862],blue:0x3f7fc0,brick:0x9a5140,glass:0x8fa9ae,asphalt:0x85868a};

export function tram(){const G=new THREE.Group(),b=new Bag(),L=7.8,W=2.0,cr=0xe6dbb0,gr=0x2f5b45;
  b.add(box(L,.16,W,.04),0x3a3d40,0,.42,0);b.add(box(L-.1,.05,W-.1,.01),0x8a6f55,0,.54,0);
  const side=(z,door)=>{const holes=door?[-.55,.75]:null;const seg=(x0,x1)=>{b.add(box(x1-x0,.82,.08,.02),gr,(x0+x1)/2,.92,z);b.add(box(x1-x0,.05,.1,.01),0xd9b04a,(x0+x1)/2,1.33,z)};if(holes){seg(-L/2,holes[0]);seg(holes[1],L/2)}else seg(-L/2,L/2);
    b.add(box(L,.42,.08,.02),cr,0,2.32,z);for(let i=0;i<=8;i++){const x=-L/2+.06+i*(L-.12)/8;if(holes&&x>holes[0]+.1&&x<holes[1]-.1)continue;b.add(box(.12,.85,.09,.02),cr,x,1.75,z)}};
  side(-W/2+.04,false);side(W/2-.04,true);
  for(const s of[-1,1]){const x=s*(L/2-.02);b.add(box(.1,.85,W,.03),gr,x,.92,0);b.add(box(.1,.5,W,.03),cr,x,2.3,0);for(const z of[-W/2+.07,-.36,.36,W/2-.07])b.add(box(.11,.8,.11,.02),cr,x,1.72,z);b.add(ball(.13,12,8),0xf7edc4,x+s*.03,1.05,0);b.add(box(.12,.12,W-.3,.03),0x3a3d40,x+s*.08,.5,0);
    const n=label('5',.34,.34,'#f3efe2','#2f5b45');n.position.set(x+s*.09,2.3,-.62);n.rotation.y=s*Math.PI/2;const d=label('石橋',.8,.3,'#26302c','#f3e9c4');d.position.set(x+s*.09,2.3,.05);d.rotation.y=s*Math.PI/2;G.add(n,d)}
  const n=label('5',.36,.32,'#f3efe2','#2f5b45');n.position.set(1.2,2.32,W/2+.012);const d=label('大浦天主堂  ⇔  めがね橋',2.3,.3,'#26302c','#f3e9c4');d.position.set(-1.9,2.32,W/2+.012);G.add(n,d);
  for(const x of[-2.6,2.5]){b.add(box(1.7,.36,.4,.04),0x9b4a3c,x,.86,-.68);b.add(box(1.7,.5,.1,.03),0x9b4a3c,x,1.2,-.86)}
  for(const x of[-2.5,2.5]){b.add(box(1.7,.24,1.5,.04),0x34373a,x,.27,0);for(const k of[-.55,.55])for(const z of[-.72,.72])b.add(cyl(.24,.24,.1,16),0x5a5d60,x+k,.24,z,Math.PI/2)}
  const r=new Bag();r.add(box(L+.16,.16,W+.12,.07),0xb9b9a6,0,2.62,0);r.add(box(L-1.4,.12,W-.8,.05),0xa5a695,0,2.75,0);r.add(tube([[-.8,2.8,0],[.1,3.3,0],[-.5,3.85,0]],.03,10,5),0x43474c);r.add(tube([[-.5,3.85,-.65],[-.5,3.88,0],[-.5,3.85,.65]],.035,8,5),0x43474c);
  const roof=r.mesh();G.add(b.mesh(),roof);
  const dq=new Bag();dq.add(box(.62,1.72,.06,.02),gr,0,.86,0);dq.add(box(.44,.75,.07,.02),0x9fb6ba,0,1.2,0);const door=[-1,1].map(s=>{const m=dq.mesh();m.position.set(.1+s*.32,.5,W/2-.02);m.userData.s=s;G.add(m);return m});
  G.userData={roof,door,open:0,step(dt,on){const u=G.userData;u.open+=((on?1:0)-u.open)*Math.min(1,dt*5);door.forEach(m=>m.position.x=.1+m.userData.s*(.32+u.open*.6))}};return G}

// Tram stop: raised stone platform, dark canopy, wooden panels, pale-blue sign (from photos of Oura Tenshudo stop).
export function tramStop(g,b,G,x0,x1,z,name,num){const w=x1-x0,xc=(x0+x1)/2;g.add(box(w,.24,1.15,.04),0xb9b5aa,xc,.12,z);g.add(box(w,.02,.16,.004),0xe0b23e,xc,.245,z-.4);
  solid(xc,z,w,1.15,.24,{step:1});for(let x=x0+.3;x<x1;x+=1.25){b.add(box(1.1,.62,.06,.02),0xa9804f,x+.55,.6,z+.52);b.add(box(1.16,.06,.1,.02),P.woodD,x+.55,.94,z+.52)}solid(xc,z+.55,w,.12,.95);
  for(const x of[x0+.8,x0+3.2])b.add(box(.13,2.4,.13,.03),P.woodD,x,1.42,z+.5);b.add(box(3.3,.12,.9,.04),0x4a3a31,x0+2,2.66,z+.42);
  b.add(cyl(.05,.05,2.0,10),0xe0b23e,x1-.5,1.2,z+.35);b.add(box(.5,1.25,.14,.05),0x7fc4cf,x1-.5,1.9,z+.35);const s=label(name,.3,.9,'#f6f3e8','#2f4a50',{vert:1});s.position.set(x1-.5,1.78,z+.43);const n=label(num,.3,.2,'#7fc4cf','#ffffff');n.position.set(x1-.5,2.38,z+.43);G.add(s,n)}
export function tracks(g,x0,x1,z){const w=x1-x0;g.add(box(w,.04,2.5,.004),0x9a978e,(x0+x1)/2,-.012,z);for(let x=x0;x<x1;x+=1.05)g.add(box(1.0,.03,2.42,.012,.01),shade(0xa6a399,rnd(.95,1.04)),x+.5,.002,z);for(const k of[-.72,.72]){g.add(box(w,.05,.09,.006),0x63666a,(x0+x1)/2,.012,z+k);g.add(box(w,.02,.05,.002),0xb5b8bb,(x0+x1)/2,.035,z+k)}}

// ちりんちりんアイス cart
export function iceCart(){const b=new Bag(),B=0x2f7fc4;b.add(box(1.15,.7,.72,.04),B,0,.72,0);for(let i=0;i<5;i++)b.add(box(.1,.68,.02,.004),0xf3efe4,-.44+i*.22,.72,.365);b.add(box(1.22,.07,.8,.02),0xf3efe4,0,1.1,0);for(const s of[-1,1])for(const k of[-1,1])b.add(box(.05,.95,.05,.01),B,s*.55,1.58,k*.33);b.add(box(1.2,.24,.76,.03),B,0,2.12,0);
  for(const s of[-1,1]){b.add(new THREE.TorusGeometry(.26,.035,6,20),0x3a3d40,s*.62,.28,.1,0,Math.PI/2);for(let i=0;i<3;i++)b.add(box(.02,.5,.02,.003),0x8d9093,s*.62,.28,.1,i*1.047)}b.add(box(.05,.05,.6,.01),B,-.4,.95,-.62);b.add(box(.9,.05,.05,.01),B,0,.95,-.9);b.add(box(.05,.05,.6,.01),B,.4,.95,-.62);
  b.add(cyl(.03,.03,1.4,6),0xd9d5c8,.3,2.7,-.1,0,0,-.1);const n=16;for(let i=0;i<n;i++){const a=i/n*6.283,c=(i+1)/n*6.283,R=1.05,y=3.05;b.tri(V(.38,3.42,-.1),V(.38+Math.cos(c)*R,y,-.1+Math.sin(c)*R),V(.38+Math.cos(a)*R,y,-.1+Math.sin(a)*R),i%2?0x3b74b8:0xf3efe4)}
  for(let i=0;i<4;i++)b.add(cyl(.05,.012,.2,8),0xd9a45c,-.42+i*.12,1.23,.2);b.add(cyl(.17,.17,.16,18),0xc7ccd0,.28,1.18,0);
  const G=new THREE.Group();G.add(b.mesh(flat2));const s=label('ちりんちりんアイス',1.12,.2,'#f6f3e8','#c0392b');s.position.set(0,2.12,.40);G.add(s);
  const q=new Bag();q.add(lathe([[0,.1],[.03,.1],[.06,.05],[.09,-.05],[0,-.05]],14),0xe0b23e);const bell=q.mesh();bell.position.set(-.62,1.72,.42);G.add(bell);G.userData={bell};return G}
export const rose=(eaten)=>{const b=new Bag();b.add(cyl(.062,.012,.22,12),0xd9a45c,0,-.05,0);b.add(cyl(.066,.05,.08,12),0x3b74b8,0,-.0,0);if(!eaten)for(let i=0;i<13;i++){const a=i*2.4,r=.012+i*.0058;b.add(ball(1,8,6),shade(0xf4eac4,.96+.004*i),Math.cos(a)*r,.13-i*.005,Math.sin(a)*r,0,-a,0,.034,.042,.02)}return b.mesh(flat2)};

// A shop front. Local space: faces +z, ground at y=0, centred on x.
export function shop(b,G,w,h,o={}){const c=o.wall||0xcfc7b2,t=o.trim||P.woodD;b.add(box(w,h+1,.4,.02),c,0,h/2-.5,-.2);if(o.siding)for(let y=.3;y<h;y+=.28)b.add(box(w+.02,.05,.05,.01),shade(c,.9),0,y,.01);if(o.brick)for(let i=0;i<w*h*2.2;i++)b.add(box(.3,.09,.03,.008),shade(c,rnd(.84,1.14)),rnd(-w/2+.2,w/2-.2),Math.round(rnd(.2,h-.2)/.13)*.13,.01);
  if(o.deep!==0){const d=o.deep||3.4,rc=o.roof||P.tile;b.add(box(w+.1,.16,d,.03),rc,0,h-.02,-.3-d/2);for(let x=-w/2;x<w/2;x+=.42)b.add(box(.1,.07,d,.02),shade(rc,1.1),x+.2,h+.08,-.3-d/2);b.add(box(w+.14,.2,.24,.04),shade(rc,.86),0,h+.06,-.3-d)}
  b.add(box(w+.08,.3,.5,.04),P.dark,0,.02,-.12);
  if(o.door!==undefined){b.add(box(1.25,2.15,.12,.03),t,o.door,1.08,.04);b.add(box(1.02,1.95,.06,.02),o.doorC||0x8aa0a2,o.door,1.0,.1);b.add(box(.06,1.95,.05,.01),t,o.door,1.0,.14);b.add(box(1.02,.5,.04,.02),shade(t,1.25),o.door,.3,.14)}
  for(const[x,y,ww,hh,n]of o.win||[]){b.add(box(ww+.2,hh+.2,.12,.03),t,x,y,.03);b.add(box(ww,hh,.05,.01),o.glass||P.glass,x,y,.09);b.add(poly([[-ww*.2,-hh/2],[ww*.06,-hh/2],[-ww*.2,hh/2],[-ww*.46,hh/2]].map(p=>[p[0],-p[1]])).rotateX(Math.PI/2),shade(o.glass||P.glass,1.13),x,y,.121);for(let i=1;i<(n||2);i++)b.add(box(.05,hh,.05,.01),t,x-ww/2+ww*i/(n||2),y,.13);b.add(box(ww+.32,.08,.24,.02),shade(t,1.1),x,y-hh/2-.12,.1)}
  if(o.awn){const[y,d,c1,c2]=o.awn,n=Math.round(w/.42);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;b.add(box(w/n,.06,d,.005),i%2?c2:c1,x,y,d/2,.38);b.add(box(w/n,.17,.03,.008),i%2?c2:c1,x,y-.38*d/2-.09,d*.93)}}
  if(o.tiles){const[y,d,c1]=o.tiles;b.add(box(w+.3,.1,d,.02),t,0,y-.08,d/2-.1,.36);for(let x=-w/2-.1;x<w/2+.15;x+=.28){b.add(cyl(.08,.08,d+.05,7),shade(c1||P.tile,rnd(.94,1.08)),x,y,d/2-.08,Math.PI/2+.36);b.add(ball(.086,7,5),shade(c1||P.tile,1.12),x,y-.18*d,d*.95-.1)}}
  if(o.sign){const[tx,x,y,ww,hh,bg,fg,op]=o.sign;b.add(box(ww+.1,hh+.1,.07,.02),shade(t,.9),x,y,.14);const s=label(tx,ww,hh,bg,fg,op);G.push([s,x,y,.185])}}
export const placeLabels=(G,list,x,y,z,ry)=>{const p=new THREE.Group();p.position.set(x,y,z);p.rotation.y=ry;for(const[s,a,b,c]of list){s.position.set(a,b,c);p.add(s)}G.add(p);return p};

export const lampPost=(b,x,y,z)=>{b.add(cyl(.05,.07,2.7,10),0x3f4a45,x,y+1.35,z);b.add(box(.3,.36,.3,.04),0xf2e4b0,x,y+2.85,z);b.add(cyl(.05,.24,.18,8),0x3f4a45,x,y+3.12,z);b.add(cyl(.12,.16,.16,10),0x3f4a45,x,y+.08,z)};
export const bench=(b,x,y,z,ry,w=1.6,c=0xa97e52)=>b.at(x,y,z,ry,b=>{for(let i=0;i<3;i++){b.add(box(w,.06,.14,.015),shade(c,rnd(.95,1.05)),0,.5,-.17+i*.17);if(i<2)b.add(box(w,.12,.05,.015),shade(c,rnd(.95,1.05)),0,.75+i*.2,-.3-i*.04,-.15)}for(const s of[-1,1]){b.add(box(.08,.5,.5,.02),P.iron,s*(w/2-.15),.25,-.02);b.add(box(.08,.6,.06,.02),P.iron,s*(w/2-.15),.75,-.31,-.15)}});
export const lantern=(c=0xe8b93a,s=1)=>{const b=new Bag();b.add(lathe([[0,.27],[.11,.26],[.23,.17],[.27,0],[.23,-.17],[.11,-.26],[0,-.27]],16),c);for(let i=-2;i<3;i++)b.add(new THREE.TorusGeometry(.272*Math.cos(i*.42),.007,4,18).rotateX(Math.PI/2),shade(c,.84),0,i*.09,0);for(const k of[-1,1])b.add(cyl(.12,.12,.05,12),c===0xc9432f?0xe0b23e:0xb83a2c,0,k*.27,0);b.add(cyl(.016,.03,.2,6),c===0xc9432f?0xe0b23e:0xb83a2c,0,-.4,0);const m=b.mesh();m.scale.setScalar(s);return m};
export function lanternString(G,a,z,n=6,c=[0xe8b93a],s=.8){const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push([a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t-Math.sin(t*Math.PI)*.45,a[2]+(z[2]-a[2])*t])}const b=new Bag();b.add(tube(pts,.012,24,4),0x4a4a48);G.add(b.mesh(flat,false,false));const L=[];for(let i=0;i<n;i++){const t=(i+.5)/n,m=lantern(c[i%c.length],s);m.position.set(a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t-Math.sin(t*Math.PI)*.45-.3*s,a[2]+(z[2]-a[2])*t);G.add(m);L.push(m)}return L}

// Chinatown gate: red pillars, white carved beams, maroon board with gold letters, three orange-tiled roofs.
export function chinaGate(w,h,txt,dir){const G=new THREE.Group(),b=new Bag(),narrow=w<4;
  for(const s of[-1,1]){b.add(cyl(.2,.2,h*.62,16),P.red,s*w/2,h*.31+.2,0);b.add(cyl(.27,.3,.42,16),0x8a8a86,s*w/2,.21,0);b.add(box(.34,.34,.44,.03),0x3f8f8a,s*w/2,h*.62+.05,0);if(!narrow){b.add(cyl(.17,.17,h*.6,14),P.red,s*w*.3,h*.3+.2,0);b.add(cyl(.23,.26,.36,14),0x8a8a86,s*w*.3,.18,0)}}
  b.add(box(w+.7,.42,.3,.03),0xdfe0d6,0,h*.62,0);for(let i=0;i<9;i++)b.add(box(w/12,.2,.34,.03),i%2?0x3f8f8a:0xc98b86,-w/2+(i+.5)*w/9,h*.62,0);
  for(const s of[-1,1])b.add(box(w*.1,.2,.2,.04),0xdfe0d6,s*w*.36,h*.62-.3,0,0,0,s*.5);
  const bw=narrow?w*.7:w*.56;b.add(box(bw+.16,.86,.3,.03),0x4c2422,0,h*.62+.66,0);
  const roof=(x,y,ww,d)=>{for(const k of[-1,1])for(let i=0;i<=Math.round(ww/.15);i++){const u=i/Math.round(ww/.15)*2-1,lift=Math.pow(Math.abs(u),3)*.3;b.add(cyl(.08,.08,d*.62,6),shade(P.orange,rnd(.92,1.08)),x+u*ww/2,y+lift-.02,k*d*.26,Math.PI/2+k*.48);b.add(ball(.075,6,5),shade(P.orange,1.1),x+u*ww/2,y+lift-.17,k*d*.53)}
    const pts=[];for(let i=0;i<=8;i++){const u=i/4-1;pts.push([x+u*(ww/2+.12),y+.14+Math.pow(Math.abs(u),3)*.42,0])}b.add(tube(pts,.09,16,7),shade(P.orange,.86));b.add(box(ww*.94,.14,d*.7,.03),0x2f6b5f,x,y-.2,0);for(let i=0;i<Math.round(ww/.4);i++)b.add(box(.12,.16,d*.86,.02),i%2?0x3f8f8a:0x2f6b5f,x-ww/2+.25+i*.4,y-.3,0);
    for(const s of[-1,1])b.add(ball(1,8,6),P.orange,x+s*(ww/2+.05),y+.62,0,0,0,s*.4,.07,.16,.07)};
  if(!narrow)for(const s of[-1,1])roof(s*(w/2-.1),h*.62+.72,w*.36,1.2);roof(0,h*.62+1.42,bw+.7,1.5);
  G.add(b.mesh());for(const k of[1,-1]){const s=label(txt,bw,.66,'#6e2a28','#e9c25a',{line:'#c99a3a'});s.position.set(0,h*.62+.66,k*.165);if(k<0)s.rotation.y=Math.PI;G.add(s);const d=label(dir,.95,.3,'#f3e9d2','#b5372c');d.position.set(0,h*.62-.42,k*.13);if(k<0)d.rotation.y=Math.PI;G.add(d)}
  return G}

// Oura Church front (from photos): white walls, three pointed doors, tall middle tower with a green-grey spire.
export function church(){const b=new Bag(),W=0xece8de,T=0xc9c4b8,R=0x4f5d60;const arch=(w,h)=>{const s=[];for(let i=0;i<=8;i++){const t=i/8;s.push([w/2*(1-Math.pow(t,2.1)),h*.62+h*.38*Math.sin(t*Math.PI/2)])}return[[-w/2,0],[w/2,0],...s,...s.slice(0,-1).reverse().map(p=>[-p[0],p[1]])]},A=(w,h,d,c,x,y,z)=>b.add(poly(arch(w,h).map(p=>[p[0],-p[1]]),d,.01).rotateX(Math.PI/2),c,x,y,z);
  b.add(box(7.6,4.3,3,.03),W,0,2.15,-1.5);b.add(box(3.1,6.3,.8,.03),W,0,3.15,-.1);
  for(const s of[-1,1]){b.add(box(2.35,.18,3.2,.03),R,s*2.75,4.38,-1.5,0,0,s*-.16);for(const x of[1.62,3.72]){b.add(box(.34,5.2,.42,.03),T,s*x,2.6,.1);b.add(cyl(0,.3,1.1,4),R,s*x,5.75,.1,0,Math.PI/4);b.add(ball(.07,8,6),0xe0b23e,s*x,6.32,.1)}A(1.25,2.6,.1,T,s*2.68,.12,.05);A(1.0,2.35,.1,0x5a4336,s*2.68,.12,.1);b.add(cyl(.34,.34,.06,18),T,s*2.68,3.42,.03,Math.PI/2);b.add(cyl(.26,.26,.08,18),0x6f8fa8,s*2.68,3.42,.05,Math.PI/2)}
  A(2.0,3.5,.1,T,0,.12,.32);A(1.7,3.2,.1,0x5a4336,0,.12,.38);b.add(box(.06,2.4,.06,.01),T,0,1.3,.52);A(1.0,1.9,.1,T,0,4.0,.32);A(.78,1.65,.1,0x7f6fa0,0,4.05,.38);
  b.add(box(2.7,.2,1.2,.03),T,0,6.35,-.15);b.add(cyl(.85,1.0,1.3,8),W,0,7.05,-.3);b.add(cyl(0,1.0,2.9,8),R,0,9.1,-.3);b.add(box(.08,.75,.08,.01),0xe0d9c4,0,10.8,-.3);b.add(box(.42,.08,.08,.01),0xe0d9c4,0,10.9,-.3);
  return b.mesh()}
export const postBox=(b,x,y,z)=>{b.add(cyl(.26,.26,1.15,18),0xc0392b,x,y+.68,z);b.add(cyl(.31,.31,.12,18),0xa83226,x,y+.06,z);b.add(cyl(.29,.31,.08,18),0xa83226,x,y+1.24,z);b.add(ball(.28,16,8),0xc0392b,x,y+1.26,z,0,0,0,1,.45,1);b.add(box(.26,.05,.06,.01),0x3a2a26,x,y+1.02,z+.25);b.add(box(.2,.26,.03,.01),0xf0ece0,x,y+.72,z+.255)};
export function willow(b,f,x,y,z,h=4,n=60){b.add(tube([[x,y,z],[x+.15,y+h*.45,z],[x-.05,y+h*.8,z+.1]],.17,10,8),0x6d5b48);bush(f,x,y+h*.92,z,1.15,.62,1.05,P.willow,150,.24);for(let i=0;i<n;i++){const a=rnd(6.28),r=rnd(.5,1.35),L=rnd(1.0,2.2),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=y+h*.95-r*.25;for(let k=0;k<L/.24;k++)leaf(f,V(X+Math.cos(a)*k*.022+rnd(-.03,.03),Y-k*.24,Z+Math.sin(a)*k*.022),V(Math.cos(a),.1,Math.sin(a)),.17,shade(P.willow[(i+k)%2],rnd(.92,1.08)),Math.PI/2+rnd(-.4,.4))}}
export function cycad(b,f,x,y,z,s=1){b.add(cyl(.16*s,.22*s,.7*s,10),0x6d5a45,x,y+.35*s,z);for(let i=0;i<16;i++){const a=i*2.4,l=(.8+.25*(i%3))*s;for(let k=0;k<8;k++){const t=k/8,X=x+Math.cos(a)*l*t,Z=z+Math.sin(a)*l*t,Y=y+.72*s+Math.sin(t*2.6)*.36*s;for(const q of[-1,1])leaf(f,V(X,Y,Z),V(0,1,0),.2*s*(1.1-t*.5),shade(P.leaf[k%2],rnd(.95,1.1)),Math.PI/2-a+q*1.0)}}}
export const flowerBed=(b,f,x,y,z,w,d,cols)=>{for(const s of[-1,1]){b.add(box(w,.3,.12,.03),0xa3795a,x,y+.15,z+s*(d/2-.06));b.add(box(.12,.3,d,.03),0xa3795a,x+s*(w/2-.06),y+.15,z)}b.add(box(w-.15,.22,d-.15,.01),0x6a5443,x,y+.12,z);for(let i=0;i<w*d*46;i++)leaf(f,V(x+rnd(-w/2+.15,w/2-.15),y+.26+rnd(.12),z+rnd(-d/2+.12,d/2-.12)),V(rnd(-1,1),1,rnd(-1,1)),.15,shade(P.leaf[i%2],rnd(.95,1.1)));for(let i=0;i<w*d*13;i++){const X=x+rnd(-w/2+.18,w/2-.18),Z=z+rnd(-d/2+.15,d/2-.15),c=cols[i%cols.length],Y=y+.46+rnd(.12);for(let k=0;k<5;k++){const a=k*1.257;f.add(ball(1,6,4),shade(c,rnd(.96,1.05)),X+Math.cos(a)*.05,Y,Z+Math.sin(a)*.05,0,0,0,.04,.022,.04)}f.add(ball(.026,6,4),0xe0b23e,X,Y+.012,Z)}};
export const hydrangea=(f,x,y,z,r,h,cols)=>{bush(f,x,y+h*.72,z,r,h*.78,r*.86,P.leaf,Math.round(200*r),.21);for(let i=0;i<Math.round(12*r+3);i++){const u=rnd(.05,.95),t=rnd(6.28),s=Math.sqrt(1-u*u),n=V(Math.cos(t)*s,u,Math.sin(t)*s),p=V(x+n.x*r,y+h*.72+n.y*h*.8,z+n.z*r*.88),c=cols[i%cols.length];f.add(ball(.13,8,6),shade(c,.86),p.x,p.y,p.z);for(let k=0;k<14;k++){const m=V(rnd(-1,1),rnd(-.4,1),rnd(-1,1)).normalize();leaf(f,p.clone().addScaledVector(m,.115),m,.075,shade(c,rnd(.96,1.14)))}}};

// Nagasaki's hillsides: small houses stacked up the green slopes.
export function hillside(b,f,x0,x1,z,y,rise=11,depth=20,n=60){const pts=[];b.at(0,y,z,0,b=>{const a=Math.atan2(rise,depth),L=Math.hypot(rise,depth);b.at((x0+x1)/2,0,0,0,b=>b.add(new THREE.PlaneGeometry(x1-x0,L).rotateX(-Math.PI/2),0x86a78a,0,0,-L/2),a)});
  for(let i=0;i<n*4&&pts.length<n;i++){const t=rnd(.04,.96),x=rnd(x0+1,x1-1);if(pts.some(p=>Math.hypot(p[0]-x,(p[1]-t)*depth)<1.9))continue;pts.push([x,t]);const zz=z-depth*t,yy=y+rise*t,w=rnd(1.2,1.9),h=rnd(.8,1.3),ry=rnd(-.35,.35),c=[0xe8e1cf,0xd9cdb2,0xcfd6cf,0xe3c9ae,0xd0b49c][i%5],r=[0x6d7a85,0x8a5a4a,0x5f7f78,0x7a6f66][i%4];
    b.at(x,yy,zz,ry,b=>{b.add(box(w,h+1,1.1,.03),c,0,h/2-.5,0);b.add(poly([[-w/2-.12,0],[w/2+.12,0],[0,-.55]],1.3,.02).rotateX(Math.PI/2),r,0,h,-.65);b.add(box(.28,.3,.03,.01),0x7f959b,-w*.22,h*.55,.56);b.add(box(.28,.3,.03,.01),0x7f959b,w*.22,h*.55,.56)})}
  for(let i=0;i<n*.8;i++){const t=rnd(0,1);bush(f,rnd(x0,x1),y+rise*t+.2,z-depth*t,rnd(.6,1.2),rnd(.5,.9),rnd(.6,1),i%2?[0x6f9474,0x86a884]:[0x5f8a68,0x7a9f78],34,.32)}}
