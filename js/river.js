// Area 4: Hamanomachi arcade leads to the Nakashima River: Fukuro Bridge, stepping stones, and Megane Bridge.
import * as THREE from 'three';
import {V,Bag,box,cyl,ball,disc,lathe,tube,poly,blob,leaf,bush,tuft,rnd,shade,flat,flat2,fadeMat,soft,label,wallStones,pave} from './kit.js';
import {solid} from './world.js';
import {hillside,P,tramStop,tracks,shop,placeLabels,lampPost,bench,willow,hydrangea,flowerBed,lanternString} from './props.js';
export const WY=-2.75,LY=-2.3,RX0=61,RX1=70.4,BZ=-74;
export function buildRiver(world){
  const G=new THREE.Group();world.add(G);const b=new Bag(),g=new Bag(),f=new Bag(),br=new Bag(),cut=new Bag(),cutG=new THREE.Group(),cut2=new Bag(),cutG2=new THREE.Group();G.add(cutG,cutG2);const softs=(x,z,w,d,y=0)=>G.add(soft(x,z,w,d,y+.016));
  // ---- arcade: arched ribs, banners, shop fronts on the left
  pave(g,57.4,62.6,-51.0,-44.4,0xc3b9a8,{lo:.6,hi:.62,wl:.9,wh:.95,e:.004,alt:[0xb58f7c,0xcfc7b8]});g.add(new THREE.PlaneGeometry(60,8).rotateX(-Math.PI/2),0x97948b,60,-.04,-48);
  const put=(bag,x,z,ry,w,h,o,tg)=>{const L=[];bag.at(x,0,z,ry,q=>shop(q,L,w,h,o));placeLabels(tg||G,L,x,0,z,ry)};
  put(cut2,57.3,-48,Math.PI/2,7,5,{wall:0xe3dccb,trim:0x5f6f78,win:[[-2.1,1.35,2.1,1.7,2],[2.1,1.35,2.1,1.7,2]],door:0,doorC:0x9fb6ba,awn:[2.7,.6,0x3f7f8f,0xf0ead9],sign:['浜んまち',0,3.2,2.2,.5,'#2f6470','#f6f1df']},cutG2);solid(55.8,-48,3.2,7.2,20);
  put(cut,62.7,-48,-Math.PI/2,7,3.4,{wall:0xd3c3a8,trim:0x5f6f78,win:[[0,1.35,3.6,1.7,4]]},cutG);solid(64.2,-48,3.2,7.2,20);solid(48.5,-47.4,12,5.4,20);solid(71.6,-47.4,12,5.4,20);
  g.add(box(15,.02,5.6,.004),0x937660,70.4,-.03,-47.8);for(let i=0;i<14;i++)g.add(box(14.9,.012,.025,.002),0x7d6350,70.4,-.015,-50.4+i*.4);for(const[x,z,w,d]of[[70.4,-45,15,.25],[70.4,-50.6,15,.25],[62.95,-47.8,.25,5.6]])g.add(box(w,.42,d,.03),0xb8a58c,x,.15,z);
  for(let k=0;k<4;k++)for(const z of[-46.6,-48.9]){const x=65.4+k*3;g.add(box(1.9,.7,.7,.03),0xd8d3c6,x,.35,z);for(let i=0;i<5;i++)g.add(box(.26,.2,.36,.02),[0xd45b45,0x3f73b5,0xe0b23e,0x6f9a62,0xd98aa0][(i+k)%5],x-.7+i*.35,.8,z)}
  for(let i=0;i<4;i++){const z=-45.0-i*2.0;cut.add(tube([[57.5,3.3,z],[58.4,4.3,z],[60,4.75,z],[61.6,4.3,z],[62.5,3.3,z]],.06,18,6),0xe7e3d8)}for(let i=0;i<5;i++)cut.add(tube([[57.5+i*1.25,[3.3,4.45,4.75,4.45,3.3][i],-45],[57.5+i*1.25,[3.3,4.45,4.75,4.45,3.3][i],-51]],.035,2,5),0xd5d0c3);
  cut2.at(50.2,0,-50.2,0,b=>{shop(b,[],14,5,{wall:0xc9b79a,trim:0x5f4938,win:[[-4,1.5,2.4,1.5,4],[0,1.5,2.4,1.5,4],[4,1.5,2.4,1.5,4]]})});
  g.add(box(16.5,.02,5.6,.004),0x8a6a50,48.9,-.03,-47.8);for(let i=0;i<14;i++)g.add(box(16.4,.012,.025,.002),0x755741,48.9,-.015,-50.4+i*.4);for(const[x,z,w,d]of[[48.9,-45,16.5,.25],[48.9,-50.6,16.5,.25],[57.05,-47.8,.25,5.6]])g.add(box(w,.42,d,.03),0xb8a58c,x,.15,z);
  for(let k=0;k<4;k++){const x=44+k*3.4;g.add(cyl(.7,.7,.06,22),0xb58a5e,x,.68,-47.6);g.add(cyl(.08,.28,.68,10),0x5f4938,x,.33,-47.6);for(let i=0;i<3;i++)g.add(cyl(.2,.2,.42,12),0x9b4a3c,x+Math.cos(i*2.1+k)*1.0,.2,-47.6+Math.sin(i*2.1+k)*.9)}cut.at(70,0,-50.2,0,b=>shop(b,[],14,3.6,{wall:0xb0604c,brick:1,trim:0xe2ddd0,win:[[-4,1.5,2.4,1.5,4],[1,1.5,2.4,1.5,4]]}));solid(50.4,-50.4,14,.8,20);solid(69.8,-50.4,14,.8,20);
  // ---- tram street
  g.add(box(44,.02,7,.004),P.asphalt,60,-.03,-54);tracks(g,38,84,-54.2);pave(g,40,80,-52.6,-51.0,P.stone);pave(g,40,80,-58.2,-55.8,P.stone);tramStop(g,b,G,46.6,54.8,-52.3,'めがね橋','35');for(let i=0;i<7;i++)g.add(box(.34,.012,1.9,.002),0xdedbd0,58.2+i*.62,.03,-54.2);
  // ---- banks
  g.add(box(44,.02,2.4,.004),0x97948b,60,-.05,-58.0);
  g.add(new THREE.PlaneGeometry(22,34).rotateX(-Math.PI/2),0x7fa07c,48.4,-.03,-74.6);g.at(0,0,0,0,g=>pave(g,57.0,59.5,-88,-58.2,0xb0aca0,{wl:1,wh:1.8}));pave(g,72.0,76.6,-88,-58.2,P.stone);g.add(new THREE.PlaneGeometry(9,34).rotateX(-Math.PI/2),0x97948b,76.5,-.04,-74.6);
  g.add(poly(blob(3.2,30,.05,.75),.04,.015),0xc7bda7,53.8,-.012,-69.2);g.at(0,0,0,0,g=>{pave(g,49,57.0,-72.4,-71.0,0xb8b2a4,{wl:1,wh:1.6,lo:.6,hi:.8});pave(g,50.4,51.8,-71,-58.2,0xb8b2a4,{wl:.7,wh:1.0,lo:.8,hi:1.2})});
  // river walls of rounded stones, both sides, plus the lower walk and stairs
  const wl=(x,z0,z1,ry,h,y)=>b.at(x,y,(z0+z1)/2,ry,b=>{let yy=0;const w=z1-z0;while(yy<h-.05){const hh=Math.min(rnd(.34,.5),h-yy);let u=-w/2;while(u<w/2-.03){const ww=Math.min(rnd(.4,.8),w/2-u);b.add(box(ww-.03,hh-.03,.42,.13,.03),shade(0x86837a,rnd(.84,1.12)),u+ww/2,yy+hh/2,-.12);u+=ww}yy+=hh}b.add(box(w,h,.3,.01),0x5d5b54,0,h/2,-.24)});
  const LX=59.45,RX=71.95;
  wl(LX,-88,-61.9,Math.PI/2,2.3,LY);wl(RX,-88,-61.9,-Math.PI/2,2.3,LY);
  for(const[x,s]of[[LX,1],[RX,-1]]){b.add(box(.5,.12,26,.03),0xb1ada1,x-s*.12,.04,-75);for(let z=-65.9;z>-87.6;z-=.9)b.add(box(.3,.5,.87,.05,.015),shade(0x8b887e,rnd(.9,1.08)),x+s*1.62,LY-.2,z-.45);
    for(let i=0;i<10;i++){const z=-62.1-i*.38,y=-.23*(i+1);b.add(box(1.5,.23,.42,.03,.008),shade(0xa39f92,1+(i%2)*.04),x+s*.78,y-.115,z);b.add(box(1.5,2.4+y,.42,.01),0x77756c,x+s*.78,y-.23-(2.4+y)/2,z);solid(x+s*.78,z-.0,1.5,.40,y,{step:1})}
    g.at(0,LY,0,0,g=>pave(g,Math.min(x,x+s*1.55),Math.max(x,x+s*1.55),-88,-65.9,0x9d998d,{wl:.6,wh:1.0,lo:.7,hi:1.1}));
    // railing along the top, open where the stairs start
    for(let z=-64;z>-87;z-=1.5){if(Math.abs(z-BZ)<1.7)continue;b.add(box(.16,.62,.16,.03),0x8f8c82,x-s*.12,.36,z);b.add(box(.1,.1,1.5,.02),0xa39f92,x-s*.12,.6,z-.75);}solid(x-s*.12,-68.3,.3,8.4,.68,{y0:-.2});solid(x-s*.12,-81.7,.3,12.2,.68,{y0:-.2})}
  // south end: the road goes over the river
  b.add(box(12.4,2.9,.5,.03),0x86837a,65.7,-1.45,-61.6);for(let x=59.9;x<72;x+=1.35)b.add(box(.16,.72,.16,.03),0x8f8c82,x,.36,-61.5);b.add(box(12.2,.1,.14,.02),0xa39f92,65.7,.68,-61.5);solid(66.6,-61.5,9.2,.3,.8);g.add(box(16,.05,3.6,.01),0xb0aca0,65.7,-.02,-59.8);
  // ---- Megane Bridge: two round arches of dark stone. It is mirrored under the water so the "glasses" appear.
  const M=(RX0+RX1)/2-.0,arc=2.02,off=2.42,deck=x=>.12+.62*(1-Math.pow((x-M)/6.4,2));
  const sh=new THREE.Shape();sh.moveTo(-6.3,LY-.9);const hole=(cx)=>{sh.lineTo(cx-arc,LY-.9);sh.lineTo(cx-arc,WY+.05);sh.absarc(cx,WY+.05,arc,Math.PI,0,true);sh.lineTo(cx+arc,LY-.9)};hole(-off);hole(off);sh.lineTo(6.3,LY-.9);for(let i=0;i<=16;i++){const x=6.3-i*12.6/16;sh.lineTo(x,deck(M+x)-.06)}
  const D=1.9,eg=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false,curveSegments:22});br.add(eg,0x716e67,M,0,BZ-D/2);
  for(const z of[BZ+D/2+.02,BZ-D/2-.02])for(const s of[-1,1])for(let i=0;i<17;i++){const a=(i+.5)/17*Math.PI;br.add(box(.36,.36,.08,.03,.008),shade(0x8b8880,rnd(.88,1.1)),M+s*off+Math.cos(a)*(arc+.15),WY+.05+Math.sin(a)*(arc+.15),z,0,0,a+Math.PI/2)}
  for(let i=0;i<90;i++){const x=rnd(-6.1,6.1),y=rnd(-1.6,deck(M+x)-.3),d=Math.min(Math.hypot(x-off,y-WY),Math.hypot(x+off,y-WY));if(d>arc+.5)br.add(box(rnd(.4,.7),rnd(.2,.28),.06,.03,.01),shade(0x7a776f,rnd(.86,1.12)),M+x,y,BZ+D/2+.01)}
  for(let i=0;i<22;i++){const x=M-6.2+i*.59;br.add(box(.57,.12,D+.1,.02),shade(0x9d998d,rnd(.95,1.05)),x,deck(x)-.05,BZ,0,0,(M-x)*.024)}
  for(const s of[-1,1])for(let i=0;i<=10;i++){const x=M-6.1+i*1.22;br.add(box(.2,.78,.2,.03),0x86837a,x,deck(x)+.3,BZ+s*(D/2-.06));br.add(ball(.09,8,6),0x9d998d,x,deck(x)+.74,BZ+s*(D/2-.06));if(i<10){br.add(box(1.22,.12,.14,.03),0x86837a,x+.61,deck(x+.61)+.5,BZ+s*(D/2-.06),0,0,(M-x-.61)*.032)}}
  const bridge=br.mesh(flat2);G.add(bridge);const mir=new THREE.Mesh(bridge.geometry,flat2);mir.scale.y=-1;mir.position.y=2*WY+.02;G.add(mir);
  solid(M,BZ,12.9,D-.35,0,{f:x=>deck(x)});for(const s of[-1,1])solid(M,BZ+s*(D/2-.05),12.2,.16,1.35,{y0:-.4});solid(M,BZ,.5,.5,-1.9,{});for(const[x]of[[LX+.8],[RX-.8]])solid(x,BZ,1.7,D,-.75,{y0:-9});
  // ---- water, bed, stepping stones, weir
  g.add(new THREE.PlaneGeometry(16,42).rotateX(-Math.PI/2),0x59706a,65.7,WY-2.3,-81);for(const s of[-1,1])g.add(box(1.7,.3,24,.01),0x807d73,s<0?LX+.72:RX-.72,LY-.2,-76.8);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(12.2,27).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x7f9f9c,transparent:true,opacity:.66}));water.position.set(65.7,WY,-75);water.receiveShadow=true;G.add(water);
  const SZ=-68.4,stones=[];for(let i=0;i<9;i++){const x=RX0+.62+i*1.02;b.add(box(.68,.75,.72,.09,.02),shade(0x99958a,rnd(.93,1.06)),x,LY-.31,SZ+((i%2)-.5)*.14);solid(x,SZ+((i%2)-.5)*.14,.62,.66,LY+.07,{stone:i});stones.push(x)}
  const rip=[];for(let i=0;i<26;i++){const w=new THREE.Mesh(poly([[-.6,0],[-.2,-.04],[.2,-.04],[.6,0],[.2,.03],[-.2,.03]]),new THREE.MeshBasicMaterial({color:0xc3d6d3,transparent:true,opacity:.5}));w.position.set(rnd(62,69.6),WY+.012,rnd(-87,-62.6));w.userData={x:w.position.x,p:rnd(6),s:rnd(.6,1.3)};G.add(w);rip.push(w)}
  // heart stone in the wall
  const hs=new THREE.Shape();hs.moveTo(0,-.24);hs.bezierCurveTo(-.42,.06,-.2,.36,0,.14);hs.bezierCurveTo(.2,.36,.42,.06,0,-.24);const hg=new THREE.ExtrudeGeometry(hs,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1}),heart=new THREE.Mesh(hg,new THREE.MeshLambertMaterial({color:0xb9a89c}));heart.position.set(LX+.1,-1.55,-71.2);heart.rotation.y=Math.PI/2;G.add(heart);
  // turtle rock
  b.add(ball(1,10,7),0x7a776f,67.9,WY+.02,-71.0,0,.4,0,.62,.3,.45);
  // ---- park: willows, lamps, benches, hydrangeas, statue plinth
  willow(b,f,57.9,0,-79.2,4.2,56);solid(57.9,-79.2,.5,.5,9);willow(b,f,73.4,0,-66.6,3.7,46);solid(73.4,-66.6,.5,.5,9);willow(b,f,57.6,0,-85.4,4.2,40);softs(57.9,-79.2,3.4,3.4);softs(73.4,-66.6,3.2,3.2);
  for(const[x,z,c]of[[48.6,-60.6,[0x7f93d0,0x9aa9dd]],[47.0,-63.2,[0xb48cc6,0xd39ab8]],[47.2,-67,[0x7f93d0,0xb48cc6]],[73.6,-61,[0xb48cc6,0xd39ab8]],[74.6,-72,[0x7f93d0,0x9aa9dd]]]){hydrangea(f,x,0,z,.95,1.05,c);solid(x,z,1.5,1.3,1.1);softs(x,z,2.8,2.4)}
  bench(b,56.4,0,-62.6,.0,1.7);solid(56.4,-62.6,1.6,.6,.56);softs(56.4,-62.6,2.4,1.4);lampPost(b,59.0,0,-60.4);solid(59.0,-60.4,.3,.3,3);lampPost(b,57.9,0,-76.0);solid(57.9,-76.0,.3,.3,3);lampPost(b,72.9,0,-76.4);
  for(let i=0;i<70;i++){const x=rnd(44,57),z=rnd(-87,-59);tuft(f,x,0,z,rnd(.12,.26),6)}for(let i=0;i<60;i++){const s=i%2;tuft(f,s?LX+.25:RX-.25,LY,rnd(-86,-66),rnd(.12,.24),5)}
  for(let i=0;i<120;i++)leaf(f,V(LX+.12,rnd(-1.2,.05),rnd(-86,-79)),V(1,.4,rnd(-.5,.5)),rnd(.13,.2),shade([0x486f3f,0x6b8f4c][i%2],rnd(.93,1.07)),Math.PI+rnd(-.9,.9));
  // ---- castella shop (it really stands at the end of the bridge) and houses behind
  put(b,51.4,-77.4,0,7.6,5.6,{wall:0xe9e2d0,trim:0x4a382c,door:2.6,doorC:0x6a5443,win:[[-1.4,1.6,3.6,1.5,6]],tiles:[3.0,1.15,0x55616b],sign:['長崎カステラ',-.6,3.9,3.4,.62,'#4a2f22','#efd38a',{line:'#c99a3a'}]});solid(51.4,-77.9,8,1,20);
  put(b,44.4,-77.4,0,6,5.6,{wall:0xc5b69a,trim:0x5f4938,siding:1,win:[[0,1.6,2.6,1.5,4]],tiles:[3.0,1.0]});solid(44,-77.9,7,1,20);
  const CT={x:49.9,z:-75.3};b.add(box(3.0,.8,.7,.03),0x6a4a36,CT.x,.42,CT.z);b.add(box(3.1,.07,.8,.02),0xcda36c,CT.x,.85,CT.z);solid(CT.x,CT.z,3.05,.78,.9);softs(CT.x,CT.z,4.2,1.8);for(let i=0;i<4;i++)b.add(box(.34,.15,.2,.02),0xe9c45c,CT.x-1.15+(i%2)*.42,.97+(i>>1)*.15,CT.z+.08),b.add(box(.345,.04,.205,.01),0x8a5534,CT.x-1.15+(i%2)*.42,1.045+(i>>1)*.15,CT.z+.08);
  const bn=label('カステラ',.42,1.2,'#8e2b25','#fff3dc',{vert:1});bn.position.set(47.5,1.5,-75.1);G.add(bn);b.add(cyl(.025,.03,2.4,8),0xc9a06a,47.24,1.2,-75.12);
  for(const[x,w,c,s]of[[79.2,0,0xcbbda2,0]]){}b.at(77.4,0,-68,-Math.PI/2,b=>shop(b,[],9,2.6,{wall:0xcbbda2,trim:0x5f4938}));solid(78,-73,1.6,32,20);b.at(65.7,-3,-88,0,b=>{wallStones(b,12.6,3.4,0x86837a)});put(b,64.5,-90,0,14,7,{wall:0xd7cbb4,trim:0x5f6f78,win:[[-4,2.6,2,1.5,3],[0,2.6,2,1.5,3],[4,2.6,2,1.5,3]]});solid(66,-88.6,30,1,20);hillside(b,f,40,84,-97,2,13,18,56);solid(43.6,-68,1,32,20);bush(f,45,.6,-72,1,.8,1.6,P.leaf,120,.25);bush(f,44.6,.6,-58.8,1,.8,1,P.leaf,120,.25);solid(66,-88.4,12,1,9);solid(50,-88,16,1,9);
  const cm=fadeMat(),cm2=fadeMat();cutG.add(cut.mesh(cm));cutG2.add(cut2.mesh(cm2));G.add(b.mesh(flat2),g.mesh(flat,false,true),f.mesh(flat2,true,false));
  const low=(x,z)=>z<-65.7&&z>-87.4&&((x>LX&&x<LX+1.6)||(x>RX-1.6&&x<RX));
  return{group:G,cut:{group:cutG,mat:cm},cut2:{group:cutG2,mat:cm2},rip,water,heart,stones,SZ,CT,M,deck,rect:[43,78,-88.4,-44.6],base:(x,z)=>x>LX&&x<RX&&z<-61.8?(low(x,z)?LY:WY-.1):0,low:-2.5,
    update(t){rip.forEach(w=>{const u=w.userData;w.position.x=u.x+Math.sin(t*.3*u.s+u.p)*.3;w.scale.x=.8+.3*Math.sin(t*.8*u.s+u.p);w.material.opacity=.25+.3*Math.sin(t*.7*u.s+u.p)})}}}
