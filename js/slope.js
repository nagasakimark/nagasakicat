// Area 2: Oura. Tram stop at the bottom, Glover Slope climbing between the shops, Oura Church at the top.
import * as THREE from 'three';
import {V,Bag,box,cyl,ball,tube,poly,blob,leaf,bush,tuft,rnd,shade,flat,flat2,fadeMat,soft,label,wallStones,pave} from './kit.js';
import {solid} from './world.js';
import {P,tramStop,tracks,iceCart,shop,placeLabels,lampPost,bench,church,postBox,cycad,flowerBed,hydrangea,hillside} from './props.js';
export const S0=-15.4,S1=-31,TOP=3.6,K=TOP/(S0-S1);
export const hill=z=>z>S0?0:z<S1?TOP:(S0-z)*K;
export function buildSlope(world){
  const G=new THREE.Group();world.add(G);const b=new Bag(),g=new Bag(),f=new Bag(),fr=new Bag(),ffr=new Bag();
  const softs=(x,z,w,d,y)=>G.add(soft(x,z,w,d,(y??hill(z))+.02));
  const sol=(x,z,w,d,h,o)=>solid(x,z,w,d,h+hill(z),o);
  // ---- street with tram Line 5
  g.add(new THREE.PlaneGeometry(44,7).rotateX(-Math.PI/2),P.asphalt,-2,-.036,-12.4);tracks(g,-24,20,-12.1);
  pave(g,-24,20,-10.9,-9.4,P.stone);pave(g,-24,20,-15.4,-13.6,P.stone);for(let x=-24;x<20;x+=1.5)for(const z of[-10.88,-13.62])g.add(box(1.46,.08,.16,.02),0xbdb9ae,x+.73,.0,z);
  tramStop(g,b,G,-9.6,-1.4,-10.2,'大浦天主堂','47');
  for(let i=0;i<7;i++)g.add(box(.34,.012,1.9,.002),0xdedbd0,1.0+i*.62,.03,-12.1);
  // low garden wall between the harbour houses and the street
  const low=(x0,x1)=>{b.at((x0+x1)/2,0,-9.2,0,b=>{wallStones(b,x1-x0,.75);b.add(box(x1-x0+.05,.1,.5,.03),0xa8a497,0,.8,-.1)});solid((x0+x1)/2,-9.3,x1-x0,.5,.85);for(let x=x0+.4;x<x1-.2;x+=.85)bush(f,x,1.05,-9.05,.55,.4,.35,P.leaf2,60,.19)};low(-16,.5);low(2.5,14);
  // ---- the slope
  const ang=Math.atan(K),len=(S0-S1)/Math.cos(ang);
  g.at(0,0,S0,0,g=>{g.add(new THREE.PlaneGeometry(9.2,len).rotateX(-Math.PI/2),0x8f8c83,1.8,-.036,-len/2);pave(g,-2.5,6.1,-len,0,0xaaa69b,{lo:.55,hi:.8,wl:.7,wh:1.35,alt:[0xa29c8f,0xb1aca1]})},ang);
  // handrail and gutter
  g.at(6.0,0,S0,0,g=>{g.add(box(.3,.08,len,.02),0x8a877d,0,.0,-len/2)},ang);
  // ---- plaza at the top
  g.add(new THREE.PlaneGeometry(56,19).rotateX(-Math.PI/2),0x86a07f,0,TOP-.045,-40);g.at(0,TOP,0,0,g=>pave(g,-5,9.6,-37.6,S1,P.stone));
  // ---- shops on the left (east side of the street)
  const sh=[[-18.1,{wall:0xd9cdb2,trim:0x6b4a37,door:-1.2,win:[[.75,1.35,1.7,1.35,3]],awn:[2.75,1.15,0xc9503d,0xf0ead9],sign:['カステラ',.3,3.35,1.9,.5,'#f3e6bf','#7a3b25']}],
    [-23.2,{wall:0xc5d2cb,trim:0x40605a,siding:1,door:1.25,win:[[-.7,1.4,1.9,1.35,3]],awn:[2.75,1.1,0x3f7f8f,0xf0ead9],sign:['びいどろ・ガラス',-.1,3.35,2.4,.48,'#eef4f2','#2f6470']}],
    [-28.3,{wall:0xb0604c,trim:0xe2ddd0,brick:1,door:0,doorC:0x44655c,win:[[-1.35,1.45,.9,1.4,2],[1.35,1.45,.9,1.4,2]],tiles:[3.0,.95],sign:['CAFE',0,3.65,1.3,.44,'#2f3a38','#f0e3bd']}]];
  for(const[z,o]of sh){const y=hill(z+2.2);const L=[];b.at(-2.7,y,z,Math.PI/2,b=>{shop(b,L,4.7,5.2,o)});placeLabels(G,L,-2.7,y,z,Math.PI/2);solid(-4.4,z,3.6,5.1,20)}
  b.add(box(4,6,.3,.01),0xc3b89f,-4.8,2.5,-15.6);solid(-6,-15.9,6.7,.8,20);shop0(b);
  function shop0(b){const L=[];b.at(-6.2,0,-15.4,0,b=>shop(b,L,6.8,5.4,{wall:0xc9b79a,trim:0x5f4938,win:[[-1.9,1.5,1.9,1.5,4],[1.9,1.5,1.9,1.5,4]],door:0,tiles:[3.0,1.0],sign:['ちゃんぽん',0,3.75,2.2,.5,'#b5372c','#fff3dc']}));placeLabels(G,L,-6.2,0,-15.4,0);const L2=[];b.at(-13.4,0,-15.4,0,b=>shop(b,L2,7.4,5.4,{wall:0x9cbba8,siding:1,trim:0xe2ddd0,win:[[-2,1.6,1.3,1.6,2],[2,1.6,1.3,1.6,2]],door:0,doorC:0x8a4a40}));placeLabels(G,L2,-13.4,0,-15.4,0);solid(-13,-15.9,8,.8,20)}
  // goods on shop tables
  const table=(x,z,w,d,h,c)=>{const y=hill(z);b.add(box(w,.08,d,.02),c,x,y+h,z);for(const i of[-1,1])for(const k of[-1,1])b.add(box(.07,h+.3,.07,.01),P.woodD,x+i*(w/2-.08),y+h/2-.15,z+k*(d/2-.08));sol(x,z,w,d,h+.04);softs(x,z,w*1.5,d*1.4)};
  table(-1.95,-18.9,.8,1.6,.72,0xb58a5e);for(let i=0;i<6;i++)b.add(box(.22,.16,.42,.02),[0xe0b23e,0xc9503d,0x7a4e34][i%3],-2.1+(i%2)*.32,hill(-18.9)+.86,-19.4+(i>>1)*.5);
  table(-1.95,-22.4,.75,1.5,.72,0xd8d3c6);for(let i=0;i<9;i++){const c=[0x6fb3c9,0xd98aa0,0xe0c25c,0x8fc08a][i%4],x=-2.15+(i%2)*.36,z=-23+(i/2|0)*.32;b.add(ball(.085,10,8),c,x,hill(-22.4)+.85,z);b.add(cyl(.012,.02,.16,6),c,x,hill(-22.4)+.98,z)}
  // ---- right side: stone wall, hedge, hydrangeas and a view of trees
  b.at(6.55,0,0,-Math.PI/2,b=>{});for(let z=S0-.6;z>S1;z-=1.5){const y=hill(z);b.add(box(.45,1.0,1.46,.05,.02),shade(0x9a968a,rnd(.93,1.06)),6.55,y+.28,z);b.add(box(.55,.1,1.5,.03),0xb1ada1,6.55,y+.82,z);solid(6.55,z,.5,1.55,y+.86)}
  for(let z=-16.4;z>-31;z-=1.25){const y=hill(z);bush(f,7.6+rnd(-.2,.3),y+.95,z,.95,.85,.8,P.leaf,110,.24)}for(const[z,c]of[[-18.2,[0x7f93d0,0x9aa9dd]],[-23.6,[0xb48cc6,0xd39ab8]],[-28.6,[0x7f93d0,0xb48cc6]]])hydrangea(f,7.0,hill(z)+.5,z,.85,.95,c);
  g.at(-13,0,S0,0,g=>g.add(new THREE.PlaneGeometry(16,len+2).rotateX(-Math.PI/2),0x74997a,0,.3,-len/2-2.6),ang);for(let i=0;i<22;i++){const z=rnd(-31,-18);bush(f,rnd(-14,-8),hill(z)+1.0,z,rnd(1,1.7),rnd(1,1.6),rnd(1,1.5),i%2?P.leaf:P.leaf2,80,.34)}
  g.at(12,0,S0,0,g=>g.add(new THREE.PlaneGeometry(10.8,len).rotateX(-Math.PI/2),0x74997a,0,.6,-len/2),ang);for(let i=0;i<16;i++){const z=rnd(-31,-16);bush(f,rnd(9.2,14),hill(z)+1.2,z,rnd(.9,1.5),rnd(.9,1.3),rnd(.9,1.4),i%2?P.leaf:P.leaf2,90,.32)}
  for(const z of[-16.8,-24.2])lampPost(b,5.75,hill(z),z),sol(5.75,z,.3,.3,3);
  // ---- cart, bench, red post box, tap
  const cart=iceCart(),C={x:4.6,z:-19.9};cart.position.set(C.x,hill(C.z),C.z);cart.rotation.y=-.42;G.add(cart);sol(C.x,C.z,1.3,.95,1.1);softs(C.x,C.z,2.4,1.8);
  bench(b,5.55,hill(-26.2)-.02,-26.2,-Math.PI/2);sol(5.55,-26.2,.6,1.6,.56);softs(5.5,-26.2,1.3,2.3);
  postBox(b,-1.6,hill(-15.9),-15.75);sol(-1.6,-15.75,.55,.55,1.35);softs(-1.6,-15.75,1.1,1.1);
  // ---- plaza: flower beds by colour, church steps, Kinen-zaka
  const Y=TOP,beds=[{en:'white',x:-3.4,z:-33.3,cols:[0xf4f0e4]},{en:'yellow',x:7.7,z:-33.0,cols:[0xe8bf45]},{en:'pink',x:7.7,z:-35.9,cols:[0xdf8fa8]}];
  for(const d of beds){flowerBed(b,f,d.x,Y,d.z,2.0,1.25,d.cols);solid(d.x,d.z,2.0,1.25,Y+.3,{bed:1});softs(d.x,d.z,2.8,2,Y)}
  for(let i=0;i<8;i++){g.add(box(6.6,.24,1.4,.04,.01),shade(0xb5b0a4,1+(i%2)*.03),2,Y+.1+i*.22,-38.2-i*.44);solid(2,-38.4-i*.44-1,6.6,2,Y+.22*(i+1),{step:1})}
  for(const s of[-1,1]){b.at(2+s*3.65,Y,-37.6,0,b=>wallStones(b,.7,1.0));b.add(box(.7,.5,3.9,.04),0xa39f92,2+s*3.65,Y+.9,-39.6,.44);solid(2+s*3.65,-39.4,.75,4.2,Y+2.4)}
  g.add(box(14,.3,8,.02),0xb5b0a4,2,Y+1.61,-45.4);hillside(b,f,-26,30,-46.8,Y-.1,15,22,74);
  const ch=church();ch.position.set(2,Y+1.76,-42.9);G.add(ch);solid(2,-44,9,3.2,30);
  cycad(b,f,-2.6,Y,-39.3,1.25);cycad(b,f,6.7,Y,-39.3,1.25);for(const x of[-3.6,-4.4,7.9,8.8])bush(f,x,Y+.6,-39.8,.8,.75,.8,P.leaf,90,.22);solid(-4.6,-39.6,5.4,2.4,Y+1.6);solid(9.2,-39.6,5.6,2.4,Y+1.6);
  // Kinen-zaka: brick wall with ivy and narrow steps climbing beside the church
  b.at(-8.6,Y,-37.2,0,b=>{b.add(box(6,3.4,.4,.02),P.brick,0,1.7,-.2);for(let i=0;i<150;i++)b.add(box(.34,.1,.03,.008),shade(P.brick,rnd(.84,1.16)),rnd(-2.8,2.8),Math.round(rnd(.15,3.2)/.14)*.14,.012);b.add(box(6.2,.14,.6,.03),0xb1ada1,0,3.45,-.2)});for(let i=0;i<230;i++)leaf(f,V(rnd(-11.4,-5.8),Y+3.4-rnd()*rnd()*2.6,-37.1),V(rnd(-.5,.5),.5,1),rnd(.15,.23),shade([0x486f3f,0x6b8f4c][i%2],rnd(.93,1.07)),rnd(-.9,.9));solid(-8.6,-37.4,6.2,.9,30);
  const sg=label('祈念坂\nKinen-zaka',1.3,.6,'#5a4336','#f3e6c8');sg.position.set(-5.0,Y+1.35,-36.75);G.add(sg);b.add(cyl(.04,.05,1.5,8),0x4a3a31,-5.0,Y+.7,-36.82);
  const s2=label('グラバー園  →',1.7,.42,'#4c6a5c','#f6f1df');s2.position.set(9.0,Y+1.3,-31.6);G.add(s2);b.add(cyl(.05,.05,1.5,8),0x4a3a31,9,Y+.7,-31.66);
  b.at(-5.2,Y,-34,Math.PI/2,b=>{wallStones(b,6.4,1.1);b.add(box(6.5,.12,.55,.03),0xb1ada1,0,1.15,-.1)});solid(-5.4,-34,.7,6.6,Y+1.2);b.at(9.9,Y,-35.5,-Math.PI/2,b=>wallStones(b,6,1.0));solid(10,-34.4,.7,7.6,Y+1.1);
  for(let i=0;i<14;i++){const x=i%2?rnd(-14,-6.2):rnd(10.6,17),z=rnd(-37,-31);bush(f,x,Y+.9,z,rnd(.9,1.6),rnd(.8,1.3),rnd(.9,1.5),i%3?P.leaf:P.leaf2,100,.3)}
  for(let i=0;i<40;i++){const z=rnd(-36,-15.6),x=[-2.45,6.2,rnd(-2,6)][i%3];tuft(f,x,hill(z),z,rnd(.12,.26),6)}
  // tap for the watering can
  b.add(box(.5,.16,.5,.04),0xa8a497,3.0,Y+.08,-31.9);b.add(cyl(.05,.06,.8,10),0x8d9093,3.0,Y+.5,-32.0);b.add(cyl(.03,.03,.18,8),0x8d9093,3.0,Y+.8,-31.9,Math.PI/2);solid(3,-31.95,.4,.4,Y+.9);
  G.add(b.mesh(flat2),g.mesh(flat,false,true),f.mesh(flat2,true,false));
  return{group:G,cart,C,beds,rect:[-16,14,-46,-9.4],base:(x,z)=>z>-15.4?0:(x>-3.1&&x<6.9)||z<S1?hill(z):hill(z)}}
