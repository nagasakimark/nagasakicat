// A small corner of a Nagasaki harbour: stone quay, café, hillside steps, moored boat.
import * as THREE from 'three';
import {V,Bag,pave,box,cyl,ball,disc,lathe,tube,poly,blob,leaf,bush,tuft,rnd,shade,flat,flat2,fadeMat,soft} from './kit.js';
import {solids,solid} from './world.js';
const C={stone:0xadaba3,stoneD:0x8c8979,quay:0xbdb9ae,wood:0x8d6b4c,woodD:0x6d5340,plaster:0xcfc7b2,tile:0x5d6a75,indigo:0x3d5784,white:0xdcd8cc,sea:0x7396b8,leaf:[0x3f6a49,0x5f8f55],ivy:[0x486f3f,0x6b8f4c],red:0xc24a3a,blue:0x3f73b5,yellow:0xe0b23e,mint:0x9cbba8,iron:0x4b4f54};
export const QZ=4.6,QX=10.4;          // quay edges
function label(txt,w,h,bg,fg,font,px=128){const c=document.createElement('canvas');c.width=px*w/h;c.height=px;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,px);x.fillStyle=fg;x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,c.width/2,px*.54);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}))}

const lerpN=(a,b,t)=>a+(b-a)*t;
export function buildHarbor(world){const scene=new THREE.Group();world.add(scene);
  let b=new Bag(),f=new Bag();const g=new Bag(),b0=b,f0=f,bb=new Bag(),bf=new Bag();   // casters, ground, foliage
  const softs=(...a)=>scene.add(soft(...a));
  // ---- ground: big uneven slabs with grass in the gaps
  g.add(new THREE.PlaneGeometry(40,18).rotateX(-Math.PI/2),0x9b998f,-9.6,-.035,-4.4);
  let z=-5.2;while(z<3.75){const d=Math.min(rnd(.95,1.35),4-z);let x=-9.7+rnd(-.6,0);while(x<QX-.8){const w=Math.min(rnd(1.1,2.1),QX-.72-x);if(w<.3)break;const q=.035,e=()=>rnd(0,.05);
      g.add(poly([[x+q+e(),z+q+e()],[x+w-q-e(),z+q+e()],[x+w-q-e(),z+d-q-e()],[x+w/2,z+d-q-e()*.5],[x+q+e(),z+d-q-e()]],.05,.022),shade(rnd()<.12?0xa7a59f:rnd()<.12?0xb3aea4:C.stone,rnd(.965,1.03)),0,-.05,0);x+=w}z+=d}
  for(let i=0;i<6;i++)g.add(poly(blob(rnd(.5,1.1),20,.2,.6)),shade(C.stone,.955),rnd(-8,9),.004,rnd(-4,3.4));
  for(let x=QX;x>-13;x-=1.5)g.add(box(1.46,.3,.72,.04,.012),shade(C.quay,rnd(.97,1.05)),x-.73,-.1,QZ-.36);
  for(let zz=-9;zz<QZ-.8;zz+=1.5)g.add(box(.72,.3,1.46,.04,.012),shade(C.quay,rnd(.97,1.05)),QX-.36,-.1,zz+.12);
  g.add(box(30,3,.3,.01),0x9d9a90,QX-15.02,-1.7,QZ-.2);g.add(box(30,.5,.32,.01),0x6f7a68,QX-15.02,-1.35,QZ-.19);
  g.add(box(.3,3,20,.01),0xa7a192,QX-.2,-1.7,QZ-10.02);g.add(box(.32,.5,20,.01),0x76806d,QX-.19,-1.35,QZ-10.02);
  for(const x of[-6,-1.2,1.6,8.6]){b.add(new THREE.TorusGeometry(.33,.13,8,18),0x43474c,x,-.55,QZ+.05);b.add(tube([[x,.05,QZ-.1],[x,-.2,QZ+.02],[x,-.35,QZ+.06]],.02,8,5),0xcbbf9c)}
  // bollards
  for(const[x,zz]of[[-3.4,4.2],[7.9,4.15],[9.95,-1.5]]){b.add(lathe([[0,.52],[.2,.5],[.235,.42],[.14,.32],[.15,.06],[.24,0]]),0x575c60,x,.04,zz);solid(x,zz,.42,.42,.5);softs(x,zz,.95,.95,.06)}
  // ---- café (left back)
  b=bb;f=bf;const front=new THREE.Group();scene.add(front);
  const wall=(x0,x1,zf,h,c,pl)=>{const w=x1-x0;b.add(box(w,h,.4,.01),c,(x0+x1)/2,h/2,zf-.2);for(let y=pl;y<h;y+=pl)b.add(box(w+.02,.05,.06,.012),shade(c,.88),(x0+x1)/2,y,zf);solid((x0+x1)/2,zf-1.5,w,3,9)};
  wall(-6.8,.6,-5.3,7,C.wood,.3);
  b.add(box(7.4,.34,.5,.04),C.stoneD,-3.1,.12,-5.2);
  const win=(x,y,w,h,c,nx,ny,glass=0x8fa9ae,z=-5.3)=>{b.add(box(w+.24,h+.24,.16,.03),c,x,y,z+.03);b.add(box(w,h,.05,.01),glass,x,y,z+.12);b.add(poly([[-w*.2,-h/2],[w*.08,-h/2],[-w*.18,h/2],[-w*.46,h/2]].map(p=>[p[0],-p[1]])).rotateX(Math.PI/2),shade(glass,1.14),x,y,z+.152);for(let i=1;i<nx;i++)b.add(box(.05,h,.05,.01),c,x-w/2+w*i/nx,y,z+.16);for(let i=1;i<ny;i++)b.add(box(w,.05,.05,.01),c,x,y-h/2+h*i/ny,z+.16);b.add(box(w+.4,.09,.28,.02),shade(c,1.08),x,y-h/2-.13,z+.12)};
  win(-5.2,1.6,2.1,1.5,C.woodD,6,2);win(-.35,1.75,.95,1.1,C.woodD,3,2);
  // sliding door + noren
  b.add(box(1.75,2.5,.14,.03),C.woodD,-2.5,1.28,-5.26);for(const s of[-1,1]){b.add(box(.74,2.25,.06,.02),0x7d8d8c,-2.5+s*.4,1.24,-5.17);for(let i=0;i<5;i++)b.add(box(.035,2.25,.05,.01),C.wood,-2.5+s*.4-.3+i*.15,1.24,-5.13);b.add(box(.76,.62,.07,.02),C.wood,-2.5+s*.4,.42,-5.13)}
  b.add(tube([[-3.5,2.52,-4.98],[-1.5,2.52,-4.98]],.025,2,6),0xb59a6a);
  const noren=[];for(let i=0;i<4;i++){const q=new Bag(),w=.45,n=6;for(let r=0;r<n;r++)for(let k=0;k<3;k++){const P=(u,v)=>V((u-.5)*w,-v*.8,Math.sin(u*5+i)*.03*v);q.tri(P(k/3,r/n),P(k/3,(r+1)/n),P((k+1)/3,(r+1)/n),C.indigo);q.tri(P(k/3,r/n),P((k+1)/3,(r+1)/n),P((k+1)/3,r/n),C.indigo)}
    if(i==1||i==2)q.add(poly(i==1?[[.02,.2],[.225,.14],[.225,.62],[.1,.6],[.02,.42]]:[[-.225,.14],[-.02,.2],[-.02,.42],[-.1,.6],[-.225,.62]]).rotateX(Math.PI/2),0xd9d5c8,0,0,.045);
    const m=q.mesh(flat2);m.position.set(-3.2+i*.47,2.5,-4.96);front.add(m);noren.push(m)}
  // tiled awning
  b.add(box(7.7,.1,1.3,.02),C.woodD,-3.1,3.12,-4.75,.32);for(let x=-6.85;x<.75;x+=.3){b.add(cyl(.085,.085,1.36,8),shade(C.tile,rnd(.94,1.08)),x,3.2,-4.74,Math.PI/2+.32);b.add(ball(.092,8,6),shade(C.tile,1.12),x,2.98,-4.09)}
  const s1=label('CAFE',1.5,.52,'#3a2f28','#e9dfc6','700 92px Andika,sans-serif');s1.position.set(-5.2,2.68,-4.98);s1.rotation.x=0;b.add(box(1.62,.62,.08,.02),C.woodD,-5.2,2.68,-5.04);front.add(s1);
  // paper lantern
  b.add(lathe([[0,.32],[.1,.3],[.2,.2],[.23,0],[.2,-.2],[.1,-.3],[0,-.32]]),0xc8513f,-1.2,2.1,-4.86);b.add(cyl(.11,.11,.05,14),0x3a332f,-1.2,2.42,-4.86);b.add(cyl(.11,.11,.05,14),0x3a332f,-1.2,1.78,-4.86);
  // ---- alley with fence and hydrangea
  for(const x of[.68,2.32])b.add(box(.16,2.1,.16,.03),C.woodD,x,1.05,-5.5);b.add(box(1.9,.14,.2,.03),C.woodD,1.5,2.1,-5.5);
  const doors=[-1,1].map(k=>{const q=new Bag();for(let i=0;i<3;i++)q.add(box(.24,1.55,.06,.02,.008),shade(C.wood,rnd(.92,1.08)),-k*(.13+i*.25),.95,0);for(const y of[.5,1.4])q.add(box(.76,.09,.1,.02),C.woodD,-k*.39,y,-.03);if(k>0){q.add(box(.13,.16,.07,.02),C.yellow,-.7,.95,.06);q.add(new THREE.TorusGeometry(.05,.014,6,12,Math.PI),C.iron,-.7,1.03,.06)}const m=q.mesh();m.position.set(1.5+k*.76,.0,-5.5);scene.add(m);return m});
  // fences either side of the houses
  for(const[x0,x1,z]of[[-9.35,-6.85,-5.75],[9.42,10.38,-5.4]]){const n=Math.round((x1-x0)/.25),w=(x1-x0)/n;for(let i=0;i<n;i++)b.add(box(w-.02,1.75+(i%2)*.05,.06,.02,.008),shade(C.wood,rnd(.92,1.08)),x0+(i+.5)*w,.88,z);for(const y of[.4,1.4])b.add(box(x1-x0,.09,.1,.02),C.woodD,(x0+x1)/2,y,z-.06);solid((x0+x1)/2,z,x1-x0+.6,.4,9)}
  solid(12.2,-6,3.4,.4,9);
  const gateS=solid(1.5,-5.5,1.6,.25,9);
  // ---- clapboard house (right back), like the old hillside houses of Minamiyamate
  wall(2.4,9.4,-5.3,7,C.mint,.24);b.add(box(7.05,.36,.5,.04),0x9b5a48,5.9,.13,-5.2);
  for(const x of[2.42,9.38])b.add(box(.2,7,.12,.02),C.white,x,3.4,-5.24);
  for(const x of[4,7.8]){win(x,1.85,1.1,1.55,C.white,2,3,0x84a1ae);for(const s of[-1,1]){b.add(box(.42,1.75,.07,.02),0x4f7568,x+s*.92,1.85,-5.22);for(let i=0;i<7;i++)b.add(box(.32,.04,.04,.01),0x456659,x+s*.92,1.2+i*.22,-5.17)}
    b.add(box(1.2,.24,.3,.03),0x9c6347,x,.9,-4.98);for(let i=0;i<34;i++)leaf(f,V(x+rnd(-.55,.55),1.02+rnd(.02,.16),-4.98+rnd(-.12,.14)),V(rnd(-1,1),1,rnd(0,1)),.13,shade(C.ivy[i%2],1));for(let i=0;i<9;i++)f.add(ball(.05,7,5),[0xd4564a,0xe8dcc6][i%2],x+rnd(-.5,.5),1.2+rnd(.05),-4.92+rnd(-.08,.12))}
  b.add(box(1.15,2.3,.16,.03),C.white,5.9,1.3,-5.26);b.add(box(.9,2.1,.08,.02),0x8a4a40,5.9,1.24,-5.17);for(const y of[.75,1.7])b.add(box(.6,.7,.04,.02),0x79403a,5.9,y,-5.12);b.add(ball(.045,8,6),C.yellow,6.22,1.2,-5.08);b.add(box(1.5,.2,.6,.04),C.stone,5.9,.1,-4.95);solid(5.9,-4.95,1.5,.6,.2);
  b.add(cyl(.05,.05,6.5,10),0x7f9a8b,9.05,3.3,-5.14);
  b=b0;f=f0;
  // ---- left: retaining wall, terrace and steps going up the hill
  const stones=(x,z0,z1,h)=>{let y=.0;while(y<h){const hh=Math.min(rnd(.34,.5),h-y+.05);let zz=z0;while(zz<z1){const w=Math.min(rnd(.45,.9),z1-zz+.02);b.add(box(.4,hh-.03,w-.03,.06,.025),shade(0x969080,rnd(.88,1.08)),x-.1,y+hh/2,zz+w/2);zz+=w}y+=hh}b.add(box(.3,h,z1-z0,.01),0x6c695c,x-.2,h/2,(z0+z1)/2)};
  const stonesF=(x0,x1,z,h)=>{let y=0;while(y<h){const hh=Math.min(rnd(.34,.5),h-y+.05);let x=x0;while(x<x1){const w=Math.min(rnd(.45,.9),x1-x+.02);b.add(box(w-.03,hh-.03,.4,.06,.025),shade(0x969287,rnd(.88,1.08)),x+w/2,y+hh/2,z-.12);x+=w}y+=hh}b.add(box(x1-x0,h,.3,.01),0x6f6d64,(x0+x1)/2,h/2,z-.22)};
  stonesF(-15.4,-9.3,-.3,2.1);stonesF(-15.4,-9.3,QZ-.02,1.7);stones(-9.4,-8,-.3,2.1);stones(-9.4,2.9,QZ,1.7);solid(-12.9,-4.3,6.6,8,9);solid(-12.9,3.75,6.6,1.7,9);
  const GR=0x74997a;b.add(box(8,.16,7.8,.04),GR,-13.35,2.06,-4.25);b.add(box(8,.16,1.7,.04),GR,-13.35,1.66,3.72);
  const fringe=(x0,z0,x1,z1,y)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L*9);for(let i=0;i<n;i++){const t=(i+rnd())/n,x=lerpN(x0,x1,t),zz=lerpN(z0,z1,t);tuft(f,x,y-.03,zz,rnd(.1,.2),4,shade(GR,rnd(.86,1.02)));}};
  fringe(-9.35,-8,-9.35,-.38,2.15);fringe(-15,-.38,-9.35,-.38,2.15);fringe(-9.35,2.95,-9.35,4.5,1.75);fringe(-15,4.55,-9.35,4.55,1.75);fringe(-15,2.92,-9.4,2.92,1.75);
  bush(f,-10.7,2.6,-1.35,.9,.75,.8,C.leaf,190,.22);bush(f,-12.1,2.55,-2.2,.8,.65,.8,[0x4d7550,0x6f9a62],170,.22);bush(f,-10.6,2.7,-4.4,1.0,.95,1.2,C.leaf,260,.22);bush(f,-11,2.05,3.8,.75,.5,.55,[0x4d7550,0x6f9a62],150,.2);bush(f,-12.6,2.1,3.7,.8,.6,.6,C.leaf,170,.2);
  for(let i=0;i<40;i++)tuft(f,rnd(-13,-9.7),2.13,rnd(-7,-.6),rnd(.15,.3),6,shade(GR,.88));
  for(let i=0;i<9;i++){b.add(box(.62,.28,3.2,.045,.01),shade(C.stone,1+((i%2)*.03)),-9.6-i*.52,.1+i*.24,1.3);solid(-9.62-i*.52-1,1.3,2.5,3.2,.24*(i+1),{step:1})}
  solid(-14.5,1.3,3.4,3.4,9);
  b.add(tube([[-9.3,1.05,2.75],[-13.6,3.0,2.75]],.035,2,8),0x5a6166);for(const i of[0,2.1,4.2])b.add(cyl(.03,.03,.95,8),0x5a6166,-9.35-i,.6+i*.46,2.75);
  for(let i=0;i<330;i++){const zz=rnd(-7.6,-.4),d=Math.max(0,.55+.5*Math.sin(zz*1.9)+.35*Math.sin(zz*4.1)),y=2.2-rnd()*rnd()*d*2.2;leaf(f,V(-9.28+rnd(.05),y,zz),V(1,.5,rnd(-.5,.5)),rnd(.15,.23),shade(C.ivy[rnd()<.4?1:0],rnd(.93,1.07)),Math.PI+rnd(-.9,.9))}
  // ---- hydrangeas (Nagasaki's city flower)
  const hyd=(x,z,r,h,cols)=>{bush(f,x,h*.72,z,r,h*.78,r*.86,C.leaf,Math.round(230*r),.21);for(let i=0;i<Math.round(13*r+3);i++){const u=rnd(.05,.95),t=rnd(6.28),s=Math.sqrt(1-u*u),n=V(Math.cos(t)*s,u,Math.sin(t)*s),p=V(x+n.x*r*1.0,h*.72+n.y*h*.8,z+n.z*r*.88),c=cols[i%cols.length];
      f.add(ball(.13,9,7),shade(c,.86),p.x,p.y,p.z);for(let k=0;k<16;k++){const m=V(rnd(-1,1),rnd(-.4,1),rnd(-1,1)).normalize();leaf(f,p.clone().addScaledVector(m,.115),m,.075,shade(c,rnd(.96,1.14)))}}softs(x,z,r*2.9,r*2.6);solid(x,z,r*1.5,r*1.35,h*1.1)};
  hyd(-8.35,-3.9,.95,1.05,[0x7f93d0,0x9aa9dd]);hyd(-8.65,-2.3,.62,.72,[0xb48cc6,0xc7a3d3])
  // potted plants
  const pot=(x,z,r,h,c,k)=>{b.add(lathe([[0,0],[r*.72,0],[r,h],[r*1.1,h],[r*1.1,h*1.12],[r*.9,h*1.12],[r*.85,h*.95],[0,h*.95]]),c,x,0,z);if(k)bush(f,x,h+r*k,z,r*1.15,r*k*1.15,r*1.15,C.leaf,70,.16);softs(x,z,r*3.2,r*3.2);solid(x,z,r*1.9,r*1.9,h*1.1)};
  pot(-6.55,-4.6,.26,.42,0xb5654a,1.2);pot(-7.1,-4.35,.19,.3,0x6f84a8,1);pot(-.95,-4.72,.22,.36,0x6f84a8,1.7);pot(3.05,-4.72,.28,.46,0xb5654a,1.6);pot(8.95,-4.65,.3,.4,0xcfc7b2,1.3);
  // ---- Hana's table with chair, and the drinks bench
  const T={x:-3.6,z:-2.5};b.add(cyl(.86,.83,.07,30),0xb58a5e,T.x,.86,T.z);b.add(cyl(.05,.05,.8,10),C.iron,T.x,.44,T.z);b.add(lathe([[0,.1],[.12,.09],[.4,.03],[.42,0]]),C.iron,T.x,.03,T.z);solid(T.x,T.z,1.4,1.4,.9,{table:1});softs(T.x,T.z,2.3,2.3);
  const chair=(x,z,ry)=>{const m=new Bag();m.add(box(.52,.06,.5,.02),C.wood,0,.56,0);for(const[i,k]of[[-1,-1],[1,-1],[-1,1],[1,1]])m.add(box(.055,.56,.055,.012),C.woodD,i*.21,.28,k*.2);for(const i of[-1,1])m.add(box(.055,.7,.055,.012),C.woodD,i*.22,.9,-.23,-.1);for(const y of[.86,1.04,1.2])m.add(box(.46,.08,.04,.012),C.wood,0,y,-.24-(y-.8)*.1);const o=m.mesh();o.position.set(x,0,z);o.rotation.y=ry;scene.add(o);softs(x,z,.95,.95)};
  chair(-3.6,-3.85,0);
  const BN={x:-6.7,z:-2.0};b.add(box(1.9,.09,.62,.025),0xb58a5e,BN.x,.55,BN.z);for(const s of[-1,1])b.add(box(.09,.5,.5,.02),C.wood,BN.x+s*.75,.25,BN.z);b.add(box(1.5,.07,.07,.015),C.wood,BN.x,.22,BN.z);solid(BN.x,BN.z,1.9,.62,.6);softs(BN.x,BN.z,2.6,1.3);
  // ---- drum on its stand
  const D={x:7.6,z:-2.7};const dm=new Bag();dm.add(lathe([[0,-.42],[.4,-.42],[.5,-.2],[.53,0],[.5,.2],[.4,.42],[0,.42]],26),0xa1472f,0,0,0);for(const s of[-1,1]){dm.add(cyl(.41,.41,.03,26),0xe9e0c8,0,s*.43,0);for(let i=0;i<18;i++){const t=i/18*6.283;dm.add(ball(.022,6,4),0x3a332f,Math.cos(t)*.425,s*.37,Math.sin(t)*.425)}dm.add(new THREE.TorusGeometry(.412,.022,6,26).rotateX(Math.PI/2),0x3a332f,0,s*.42,0)}
  const drum=dm.mesh();drum.position.set(D.x,.78,D.z);drum.rotation.x=Math.PI/2;scene.add(drum);
  for(const s of[-1,1]){b.add(box(.12,1.05,.62,.02),C.woodD,D.x+s*.6,.52,D.z);b.add(box(.2,.1,.85,.03),C.woodD,D.x+s*.6,.05,D.z)}b.add(box(1.2,.1,.12,.02),C.woodD,D.x,.16,D.z);solid(D.x,D.z,1.35,.85,1.22);softs(D.x,D.z,2,1.6);
  // ---- crates
  const crate=(x,z,c,ry=0,w=.98,h=.46,d=.7)=>{const m=new Bag();m.add(box(w,.05,d,.01),shade(c,.7),0,.03,0);for(const s of[-1,1]){for(const y of[.09,.25,.41]){m.add(box(w,.085,.05,.012),c,0,y,s*(d/2-.025));m.add(box(.05,.085,d,.012),c,s*(w/2-.025),y,0)}for(const k of[-1,1])m.add(box(.09,h,.09,.015),shade(c,1.05),s*(w/2-.04),h/2,k*(d/2-.04));for(let i=1;i<5;i++)m.add(box(.04,h-.06,.03,.008),shade(c,.93),-w/2+i*w/5,h/2,s*(d/2-.03))}
    const o=m.mesh();o.position.set(x,0,z);o.rotation.y=ry;scene.add(o);softs(x,z,w*1.7,d*1.9);return o};
  const boxes={blue:{x:-6.7,z:1.0},red:{x:-5.2,z:1.55},yellow:{x:-6.3,z:2.55}};crate(-6.7,1.0,C.blue,.12);crate(-5.2,1.55,C.red,-.1);crate(-6.3,2.55,C.yellow,.05);for(const k in boxes){const o=boxes[k];o.name=k;solid(o.x,o.z,1.02,.76,.14,{rim:.42,box:k})}
  // ---- Umi's corner: stool, step crates, fish tray, net, buoys
  const U={x:2.6,z:3.45};b.add(cyl(.27,.29,.09,20),0xb58a5e,U.x,.57,U.z);for(let i=0;i<3;i++){const t=i*2.094+.5;b.add(cyl(.032,.038,.56,8),C.wood,U.x+Math.cos(t)*.18,.28,U.z+Math.sin(t)*.18,Math.sin(t)*.14,0,-Math.cos(t)*.14)}softs(U.x,U.z,1.1,1.1);
  const wc=(x,y,z,ry,w=.86,h=.44,d=.66)=>{b.add(box(w-.08,h-.04,d-.08,.01),shade(C.woodD,.8),x,y+h/2,z,0,ry);for(let i=0;i<3;i++)for(const s of[-1,1]){const yy=y+.08+i*.14,cs=Math.cos(ry),sn=Math.sin(ry);b.add(box(w,.115,.04,.012),shade(0xa98660,rnd(.94,1.06)),x+sn*s*d/2,yy,z+cs*s*d/2,0,ry);b.add(box(.04,.115,d,.012),shade(0xa98660,rnd(.94,1.06)),x+cs*s*w/2,yy,z-sn*s*w/2,0,ry)}for(let i=0;i<4;i++)b.add(box(w,.04,.145,.01),shade(0xb28f68,rnd(.94,1.06)),x+Math.sin(ry)*(i-1.5)*.165,y+h,z+Math.cos(ry)*(i-1.5)*.165,0,ry)};
  wc(3.55,0,2.95,.08);wc(3.52,.46,2.97,-.1,.74,.4,.6);wc(4.5,0,2.75,-.12);solid(3.55,2.95,.92,.72,.93);solid(4.5,2.75,.92,.72,.47);softs(4.0,2.9,2.6,1.5);
  const F={x:1.15,z:3.3};b.add(box(1.0,.07,.7,.02),0xd8d6cd,F.x,.32,F.z);for(const s of[-1,1]){b.add(box(1.02,.16,.05,.015),0xe8e6de,F.x,.37,F.z+s*.35);b.add(box(.05,.16,.7,.015),0xe8e6de,F.x+s*.5,.37,F.z)}for(let i=0;i<46;i++)b.add(box(.08,.07,.08,.02),shade(0xd3e2e8,rnd(.94,1.05)),F.x+rnd(-.43,.43),.375,F.z+rnd(-.27,.27),rnd(1),rnd(3));for(const s of[-1,1])b.add(box(.1,.29,.6,.02),C.wood,F.x+s*.34,.145,F.z);solid(F.x,F.z,1.02,.74,.4,{tray:1});softs(F.x,F.z,1.7,1.4);
  for(const[x,y,zz,r,c]of[[6.35,.26,3.45,.26,0xd9683c],[6.85,.22,3.75,.22,0xe0b23e],[6.6,.2,3.05,.2,0xd9683c]]){b.add(ball(r,16,12),c,x,y,zz);b.add(new THREE.TorusGeometry(r*.28,.02,6,12),C.iron,x,y+r,zz);softs(x,zz,r*3.4,r*3.4)}solid(6.6,3.45,.85,.9,.45);
  b.add(poly(blob(.62,24,.14,.7),.08,.04),0x58786f,5.7,0,3.65);for(let i=0;i<9;i++)b.add(tube(Array.from({length:7},(_,k)=>[5.7+Math.cos(k+i)*rnd(.2,.52),.1+rnd(.05),3.65+Math.sin(k+i)*rnd(.14,.36)]),.014,18,4),0x83a196);
  b.add(tube(Array.from({length:40},(_,i)=>[-3.4+Math.cos(i*.5)*(.42-i*.002),.03+i*.0035,3.5+Math.sin(i*.5)*(.32-i*.002)]),.03,120,6),0xcbbf9c);
  // ---- squid and fish drying rack
  const RK={x:4.6,z:-1.35};for(const s of[-1,1]){for(const k of[-1,1])b.add(cyl(.035,.04,1.75,8),0xb0895a,RK.x+s*1.15,.82,RK.z+k*.26,-k*.3);b.add(ball(.05,8,6),0xcbbf9c,RK.x+s*1.15,1.55,RK.z)}b.add(cyl(.03,.03,2.7,8),0xb0895a,RK.x,1.6,RK.z,0,0,Math.PI/2);b.add(cyl(.022,.022,2.35,8),0xb0895a,RK.x,.62,RK.z+.4,0,0,Math.PI/2);
  for(let i=0;i<6;i++){const x=RK.x-.95+i*.38,sq=i%3!=1,c=sq?shade(0xe3cdb0,rnd(.95,1.04)):0x9fb1b8,rz=rnd(-.06,.06);b.add(cyl(.012,.012,.12,5),0xd9d5c8,x,1.53,RK.z);
    if(sq){b.add(poly([[0,-.38],[.17,-.2],[.12,-.12],[.13,.16],[.07,.2],[-.07,.2],[-.13,.16],[-.12,-.12],[-.17,-.2]],.025,.008).rotateX(Math.PI/2),c,x,1.12,RK.z-.0,0,0,rz);for(let k=0;k<5;k++)b.add(box(.022,rnd(.16,.26),.016,.004),shade(c,.93),x-.06+k*.03,.83,RK.z,0,0,(k-2)*.07)}
    else{b.add(poly([[0,-.3],[.1,-.14],[.095,.1],[.03,.26],[.1,.38],[-.1,.38],[-.03,.26],[-.095,.1],[-.1,-.14]],.03,.01).rotateX(Math.PI/2),c,x,1.15,RK.z,0,0,rz)}}
  solid(RK.x,RK.z,2.5,.6,1.5);softs(RK.x,RK.z,3.2,1.5);
  const brl=(x,zz,c)=>{b.add(lathe([[0,0],[.29,0],[.36,.3],[.36,.52],[.3,.8],[0,.8]],16),c,x,0,zz);for(const y of[.14,.41,.68])b.add(cyl(.0+[.335,.375,.335][[.14,.41,.68].indexOf(y)],[.335,.375,.335][[.14,.41,.68].indexOf(y)],.055,18,false),0x7d7a72,x,y,zz);b.add(cyl(.26,.26,.02,16),shade(c,.8),x,.805,zz);softs(x,zz,1.15,1.15);solid(x,zz,.62,.62,.8)};
  brl(9.0,-4.0,0x8a6547);
  g.add(box(.95,.03,.5,.01),0x74736c,-1.4,.0,1.9,0,.03);for(let i=0;i<7;i++)g.add(box(.055,.02,.4,.004),0x4f5150,-1.79+i*.13,.016,1.9,0,.03);
  // street lamp
  bb.add(cyl(.07,.1,5.6,12),0x5b625f,-.4,2.8,-4.55);solid(-.4,-4.55,.24,.24,9);softs(-.4,-4.55,.7,.7);
  // grass in the gaps
  for(let i=0;i<50;i++){const x=rnd(-9,9.3),zz=[-5.0,-4.95,rnd(-4.6,3.6)][i%3],q=rnd(.16,.34);if(i%3<2||!solids.some(s=>x>s.x0-.3&&x<s.x1+.3&&zz>s.z0-.3&&zz<s.z1+.3))tuft(f,x,0,zz,q,7)}for(let i=0;i<26;i++)tuft(f,-9.05,0,rnd(-7,-.5),rnd(.2,.4),7);for(let i=0;i<8;i++)tuft(f,-9.6-i*.52,.25+i*.24,-.2+rnd(.15),.25,6);
  for(let i=0;i<22;i++){const x=rnd(-8.6,9),zz=rnd(-4.8,3.6);g.add(poly(blob(rnd(.03,.06),7,.2)),shade(0x8fa565,rnd(.9,1.1)),x,.012,zz)}
  g.add(new THREE.PlaneGeometry(1.8,5).rotateX(-Math.PI/2),0x9b998f,1.5,-.034,-7.4);pave(g,.62,2.4,-9.4,-5.2,C.stone);
  // floors and low walls that show when the house fronts fade away
  const plan=(x0,x1,c,wc)=>{const w=x1-x0,x=(x0+x1)/2;g.add(box(w-.1,.02,3.1,.004),c,x,.0,-7.05);for(let i=0;i<8;i++)g.add(box(w-.12,.012,.025,.002),shade(c,.86),x,.012,-8.5+i*.4);for(const zz of[-5.55,-8.65])g.add(box(w,.42,.22,.03),wc,x,.16,zz);for(const xx of[x0+.1,x1-.1])g.add(box(.22,.42,3.2,.03),wc,xx,.16,-7.1)};plan(-6.8,.55,0x8a6a50,0xb09a7c);plan(2.45,9.4,0x937660,0xa9bfb0);
  for(const[x,zz,c]of[[-5.2,-7.1,0xb58a5e],[-2.0,-7.4,0xb58a5e],[5.0,-7.1,0xc9b18c]]){g.add(cyl(.62,.62,.06,22),c,x,.62,zz);g.add(cyl(.07,.24,.62,10),C.woodD,x,.3,zz);for(let i=0;i<3;i++)g.add(cyl(.2,.2,.4,12),shade(c,.88),x+Math.cos(i*2.1+.5)*.95,.2,zz+Math.sin(i*2.1+.5)*.8)}g.add(box(1.5,.8,.6,.04),C.woodD,7.9,.4,-8.0);
  const cutM=fadeMat();front.add(bb.mesh(cutM),bf.mesh(cutM));scene.add(b.mesh(),g.mesh(flat,false,true),f.mesh(flat2,true,false));
  // ---- sea
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(90,70).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:C.sea}));sea.position.set(10,-1.25,0);sea.receiveShadow=true;scene.add(sea);
  const waves=[];for(let i=0;i<34;i++){const w=new THREE.Mesh(poly([[-.8,0],[-.3,-.05],[.3,-.05],[.8,0],[.3,.035],[-.3,.035]]),new THREE.MeshBasicMaterial({color:0xa9c3d8,transparent:true}));const side=i%3==0;w.position.set(side?rnd(QX+1,QX+11):rnd(-13,QX+8),-1.235,side?rnd(-9,3):rnd(QZ+.8,QZ+6.5));w.userData={x:w.position.x,p:rnd(6.28),s:rnd(.5,1.2)};scene.add(w);waves.push(w)}
  for(let x=-13;x<QX;x+=rnd(.9,1.7)){const w=new THREE.Mesh(poly(blob(rnd(.35,.7),14,.18,.16)),new THREE.MeshBasicMaterial({color:0x8fb0ca,transparent:true,opacity:.6}));w.position.set(x,-1.236,QZ+rnd(.05,.2));w.userData={x,p:rnd(6),s:.6};scene.add(w);waves.push(w)}
  // ---- boat
  const boat=new THREE.Group(),q=new Bag(),L=2.35,sec=[];for(let i=0;i<=12;i++){const t=i/12,x=-L+2*L*t,w=(t<.6?.98:.98*(1-Math.pow((t-.6)/.4,2.1))+.01),r=.18*Math.pow(t,3);sec.push([x,w,r])}
  const hull=(w0,y0,w1,y1,c,inn)=>{for(let i=0;i<12;i++)for(const s of[-1,1]){const A=sec[i],B=sec[i+1],p=(S,w,y)=>V(S[0]*(1-(1-w)*.05),y+S[2]*(y>0?1:.5),s*S[1]*w);const a=p(A,w0,y0),b2=p(B,w0,y0),c2=p(B,w1,y1),d=p(A,w1,y1);(s>0)!==!!inn?(q.tri(a,b2,c2,c),q.tri(a,c2,d,c)):(q.tri(a,c2,b2,c),q.tri(a,d,c2,c))}};
  hull(.72,-.5,.95,.02,0x3f6f8f);hull(.95,.02,1,.36,0xe4dfd1);hull(1,.36,1.06,.4,0xb0573f);hull(.9,.4,1.06,.4,0xb0573f,1);hull(.9,.02,.9,.4,0xc9c3b2,1);
  {const top=[];for(const S of sec)top.push([S[0],S[1]*.9]);for(const S of[...sec].reverse())top.push([S[0],-S[1]*.9]);q.add(poly(top),0xa77f58,0,.1,0)}
  for(let i=1;i<7;i++)q.add(box(3.5,.012,.02,.002),0x8a6747,-.35,.104,-.75+i*.215);
  q.add(box(.1,.72,1.7,.02),0xdcd7c9,-L+.03,.02,0);q.add(box(.5,.95,1.05,.05),0xdfdacc,-1.72,.55,0);q.add(box(.72,.08,1.25,.03),0x3f6f8f,-1.7,1.07,0);q.add(box(.03,.4,.75,.01),0x7d98a3,-1.455,.72,0);q.add(box(.35,.42,.3,.04),0x4b4f54,-L-.2,.05,0);
  q.add(cyl(.03,.035,1.5,8),0x8d6b4c,1.5,.8,0);q.add(box(.42,.05,.55,.015),0xb58a5e,.95,.15,0);q.add(poly(blob(.5,20,.08,.8),.07,.03),0x7ea0b5,.1,.1,.05);
  const hm=q.mesh(flat2);boat.add(hm);const fl=new Bag();for(let k=0;k<6;k++)for(const[v0,v1,c]of[[0,.5,0xd45b45],[.5,1,0xf0ebdd]]){const P=(u,v)=>V(u*.62,-v*.4,Math.sin(u*4)*.05);fl.tri(P(k/6,v0),P(k/6,v1),P((k+1)/6,v1),c);fl.tri(P(k/6,v0),P((k+1)/6,v1),P((k+1)/6,v0),c)}const flag=fl.mesh(flat2);flag.position.set(1.52,1.5,0);boat.add(flag);
  boat.position.set(5.3,-.95,QZ+1.35);scene.add(boat);
  const boatS={x0:5.3-2.1,x1:5.3+1.7,z0:QZ+.42,z1:QZ+2.2,h:-.84,boat:1};solids.push(boatS);solids.push({x0:3.3,x1:3.9,z0:QZ+.75,z1:QZ+1.9,h:.17,boat:2});
  const rope=new THREE.Mesh(tube([[7.9,.36,4.15],[7.3,-.1,4.95],[7.0,-.55,5.85]],.026,16,6),new THREE.MeshLambertMaterial({color:0xcbbf9c}));scene.add(rope);
  const wake=soft(5.3,QZ+1.35,6,3,-1.23);scene.add(wake);
  // a basket where three kittens live
  {const k=new Bag();k.add(lathe([[0,.02],[.44,.02],[.56,.3],[.6,.32],[.6,.36],[.5,.34],[.4,.08],[0,.08]],22),0xb98d58);for(const y of[.1,.18,.26])k.add(new THREE.TorusGeometry(.47+y*.3,.018,5,26).rotateX(Math.PI/2),0x99713f,0,y,0);k.add(poly(blob(.42,18,.06),.05,.02),0xd98d86,0,.09,0);const m=k.mesh();m.position.set(.35,.12,-.28);boat.add(m)}
  return{group:scene,seaM:sea,rect:[-16,13,-9.4,9],base:(x,z)=>x<QX&&z<QZ?0:-1.25,sea:(x,z,h)=>h<-1.1,wy:-1.2,out:(x,z)=>{let X=Math.max(-8.4,Math.min(QX-1.1,x)),Z=Math.min(z,QZ-1.1);if(solids.some(s=>!s.off&&X>s.x0-.3&&X<s.x1+.3&&Z>s.z0-.3&&Z<s.z1+.3)){X=.2;Z=2.2}return[X,Z,0]},cut:{group:front,mat:cutM},doors,gateS,boat,boatS,flag,waves,noren,drum,D,T,BN,U,F,boxes,rope,wake,
    update(t){noren.forEach((n,i)=>n.rotation.x=Math.sin(t*1.1+i*.5)*.06);waves.forEach(w=>{const u=w.userData;w.position.x=u.x+Math.sin(t*.25*u.s+u.p)*.5;w.scale.x=.75+.35*Math.sin(t*.8*u.s+u.p);w.material.opacity=.5+.4*Math.sin(t*.6*u.s+u.p)});flag.rotation.y=.35+Math.sin(t*2.1)*.16}}
}
// ---- loose props
const mk=(fn,...a)=>{const b=new Bag();fn(b);return b.mesh(...a)};
export const fishMesh=(s,c,belly)=>mk(b=>{const G=ball(1,18,12);b.add(G,c,0,0,0,0,0,0,.062*s,.11*s,.27*s);b.add(G,belly,0,-.028*s,.01*s,0,0,0,.056*s,.082*s,.245*s);for(const k of[1,-1]){b.add(G,0xf2efe6,k*.046*s,.024*s,.19*s,0,0,0,.018*s,.026*s,.026*s);b.add(G,0x26241f,k*.058*s,.024*s,.195*s,0,0,0,.01*s,.014*s,.014*s);
  b.tri(V(0,0,-.24*s),V(k*.012,.13*s,-.40*s),V(0,0,-.32*s),shade(c,.88));b.tri(V(0,0,-.24*s),V(k*.012,0,-.32*s),V(0,-.12*s,-.40*s),shade(c,.88));b.tri(V(0,.09*s,.08*s),V(k*.01,.17*s,-.06*s),V(0,.09*s,-.12*s),shade(c,.88));b.tri(V(k*.06*s,-.02*s,.06*s),V(k*.12*s,-.08*s,-.05*s),V(k*.06*s,-.05*s,-.04*s),shade(c,.88))}},flat2);
export const hatMesh=()=>mk(b=>{const S=0xe3c57e;b.add(lathe([[0,.17],[.09,.165],[.165,.12],[.185,.03],[.19,0],[.30,-.035],[.34,-.05],[.335,-.065],[.18,-.03]],28),S);b.add(cyl(.189,.194,.055,28,true),0x3d5784,0,.03,0);for(const r of[.235,.29])b.add(new THREE.TorusGeometry(r,.006,4,30).rotateX(Math.PI/2),shade(S,.85),0,-.005-(r-.19)*.33,0)},flat2);
export const cups=()=>{const out={};
  out.milk=mk(b=>{b.add(lathe([[0,0],[.085,0],[.09,.02],[.09,.2],[.045,.27],[.045,.33],[.055,.33],[.055,.35],[0,.35]]),0xf4f1ea);b.add(cyl(.091,.091,.09,20,true),0x7fb0d6,0,.12,0);b.add(cyl(.056,.056,.03,16),0x7fb0d6,0,.35,0);b.add(lathe([[0,.01],[.15,.02],[.19,.06],[.2,.06],[.17,0],[0,0]]),0x7f9fc4,.27,0,.08);b.add(disc(.17,22),0xfaf8f2,.27,.052,.08)},flat2);
  out.tea=mk(b=>{b.add(lathe([[0,0],[.08,0],[.105,.05],[.11,.2],[.1,.2],[.095,.05],[0,.03]]),0x6d7f6a);b.add(disc(.1,20),0xa9b65a,0,.175,0);b.add(cyl(.111,.108,.035,20,true),0xb9b8a0,0,.13,0)},flat2);
  out.juice=mk(b=>{b.add(lathe([[0,0],[.075,0],[.095,.26],[.088,.26],[.07,.02],[0,.02]]),0xcfdcd9);b.add(lathe([[0,.015],[.078,.015],[.092,.215],[0,.215]]),0xee9a34);b.add(cyl(.012,.012,.36,6),0xc24a3a,.03,.2,0,.0,0,-.22);b.add(cyl(.075,.075,.02,16),0xf2b04d,-.09,.27,0,0,0,1.4)},flat2);return out};
export const paper=()=>{const c=document.createElement('canvas');c.width=512;c.height=360;const x=c.getContext('2d');x.fillStyle='#e9e4d6';x.fillRect(0,0,512,360);x.fillStyle='#3d3a36';x.font='700 44px Andika,sans-serif';x.fillText('Harbor News',30,58);x.fillRect(30,74,452,4);x.fillStyle='#8fa3b3';x.fillRect(30,94,190,130);x.fillStyle='#e8e0d0';x.beginPath();x.arc(125,160,34,0,7);x.fill();x.beginPath();x.moveTo(95,145);x.lineTo(100,112);x.lineTo(122,130);x.moveTo(155,145);x.lineTo(150,112);x.lineTo(128,130);x.fill();x.fillStyle='#a39e92';for(let i=0;i<9;i++){x.fillRect(268,96+i*28,214-(i%3)*22,9);if(i>4)x.fillRect(30,96+i*28,190-(i%2)*24,9)}x.fillStyle='rgba(0,0,0,.12)';x.fillRect(253,0,5,360);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.BoxGeometry(.86,.012,.6),[0,0,1,0,0,0].map(k=>new THREE.MeshLambertMaterial(k?{map:t}:{color:0xd8d2c2})));m.receiveShadow=true;return m};
export const rod=()=>mk(b=>{b.add(tube([[0,0,0],[0,.55,.75],[0,1.0,1.75],[0,1.12,2.35]],.016,20,6),0x6d5340);b.add(cyl(.028,.028,.34,8),0x3a332f,0,.06,.09,.95)});
export const broom=()=>mk(b=>{b.add(cyl(.02,.02,1.5,8),0xb59a6a,0,.75,0);for(let i=0;i<22;i++){const t=i*2.4,r=.05+.012*(i%5);b.add(cyl(.008,.012,.42,4),shade(0xa98a55,rnd(.85,1.1)),Math.cos(t)*r,-.12,Math.sin(t)*r*.6,-Math.sin(t)*.25,0,Math.cos(t)*.35)}b.add(cyl(.05,.07,.09,10),0x9b4a3c,0,.06,0)});
export {label,C};
