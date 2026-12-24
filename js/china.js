// Area 3: Shinchi Chinatown. A crossroads with four gates that really point north, east, south and west.
import * as THREE from 'three';
import {V,Bag,box,cyl,ball,disc,lathe,tube,poly,blob,leaf,bush,tuft,rnd,shade,flat,flat2,fadeMat,soft,label,wallStones,pave} from './kit.js';
import {solid} from './world.js';
import {P,tramStop,tracks,shop,placeLabels,lampPost,bench,chinaGate,lantern,lanternString} from './props.js';
export const CX=60,CZ=-26;
export function buildChina(world){
  const G=new THREE.Group();world.add(G);const b=new Bag(),g=new Bag(),f=new Bag(),cut=new Bag();const cutG=new THREE.Group();G.add(cutG);
  const softs=(x,z,w,d)=>G.add(soft(x,z,w,d,.014));
  // ---- tram street (south), then the paved crossroads
  g.add(new THREE.PlaneGeometry(44,32.7).rotateX(-Math.PI/2),0x97948b,60,-.037,-23.35);g.add(box(44,.02,2.9,.004),P.asphalt,60,-.03,-11.6);tracks(g,38,82,-11.6);
  tramStop(g,b,G,46.4,54.6,-9.7,'新地中華街','31');pave(g,40,80,-14.6,-12.9,P.stone);pave(g,40,80,-10.35,-9.0,P.stone);
  pave(g,57.6,62.4,-39.6,-14.6,0xb0a79c,{lo:.7,hi:.8,wl:1.1,wh:1.3,e:.015,alt:[0xb79f8f,0xa8a196]});pave(g,40,57.6,-28.4,-23.6,0xb0a79c,{lo:.7,hi:.8,wl:1.1,wh:1.3,e:.015,alt:[0xb79f8f,0xa8a196]});pave(g,62.4,80,-28.4,-23.6,0xb0a79c,{lo:.7,hi:.8,wl:1.1,wh:1.3,e:.015,alt:[0xb79f8f,0xa8a196]});
  pave(g,62.4,80,-23.6,-14.6,P.stone,{alt:[0xb5aca0]});
  // compass laid into the middle of the crossing
  g.add(cyl(1.35,1.35,.03,40),0x8f5a4c,CX,.0,CZ);g.add(cyl(1.2,1.2,.034,40),0xcfc6b4,CX,.004,CZ);for(let i=0;i<4;i++){const a=i*Math.PI/2;g.add(poly([[0,-1.1],[.22,-.22],[-.22,-.22]],.03,.004),i==0?0xb83a2c:0x6b6860,CX,.012,CZ,0,-a,0)}
  [['N',0,-.78],['E',.78,0],['S',0,.78],['W',-.78,0]].forEach(([t,x,z])=>{const s=label(t,.34,.34,'#cfc6b4',t=='N'?'#b83a2c':'#4a4741');s.rotation.x=-Math.PI/2;s.position.set(CX+x*1.0+(x?0:.42),.055,CZ+z*1.0+(z?0:.42));G.add(s)});
  // ---- four gates
  const N=chinaGate(4.9,5.6,'長崎新地中華街','NORTH  北'),S=chinaGate(4.9,5.6,'長崎新地中華街','SOUTH  南'),E=chinaGate(4.9,5.6,'長崎新地中華街','EAST  東'),W=chinaGate(3.6,5.2,'長崎新地中華街','WEST  西');
  N.position.set(CX,0,-38.4);S.position.set(CX,0,-15.0);E.position.set(74.4,0,CZ);E.rotation.y=-Math.PI/2;W.position.set(46.2,0,CZ);W.rotation.y=Math.PI/2;
  const sMat=fadeMat();S.traverse(m=>{if(m.isMesh&&m.material===flat)m.material=sMat});const nMat=fadeMat();N.traverse(m=>{if(m.isMesh&&m.material===flat)m.material=nMat});G.add(N,S,E,W);
  for(const s of[-1,1]){solid(CX+s*2.45,-38.4,.5,.5,9);solid(CX+s*2.45,-15,.5,.5,9);solid(74.4,CZ+s*2.45,.5,.5,9);solid(46.2,CZ+s*1.8,.5,.5,9)}
  const gates={north:{x:CX,z:-37.2},south:{x:CX,z:-16.2},east:{x:73.0,z:CZ},west:{x:47.7,z:CZ}};
  // ---- restaurants on the north side of the crossing
  const put=(bag,x,z,ry,w,h,o,tg)=>{const L=[];bag.at(x,0,z,ry,q=>shop(q,L,w,h,o));placeLabels(tg||G,L,x,0,z,ry)};
  const red=0x9c3328;
  put(b,50.3,-28.6,0,5.2,5.4,{wall:0xe6dfcc,trim:red,door:-1.5,doorC:0x6e2a28,win:[[.9,1.5,2.2,1.4,4]],tiles:[3.05,1.0,0x3f7a68],sign:['皿うどん',0,3.85,2.4,.56,'#8e2b25','#f0cf6a',{line:'#d9a94a'}]});
  put(b,55.3,-28.6,0,4.6,5.4,{wall:0xc9b98e,trim:0x3d3532,brick:1,win:[[-1.25,1.5,1.5,1.4,3]],door:1.1,doorC:0x39433f,tiles:[3.05,1.0,0x9a4a35],sign:['中華まん',0,3.85,2.4,.56,'#1f4f45','#f3e0a4',{line:'#d9a94a'}]});
  put(b,57.45,-33.6,Math.PI/2,9.8,5.4,{wall:0xd7cbb4,trim:red,win:[[-3.2,1.5,2,1.4,4],[3.2,1.5,2,1.4,4]],door:0,doorC:0x6e2a28,tiles:[3.05,.9,0x9a4a35],sign:['ちゃんぽん',0,3.9,3,.6,'#f0e6cd','#a5302a',{line:'#a5302a'}]});
  solid(48.5,-31.5,17.8,5.8,20);solid(56.2,-34,2.6,9.6,20);solid(43.6,-31,5.6,5,20);
  put(cut,65.6,-28.6,0,6.2,4.6,{wall:0xc7a08c,trim:0x3d3532,door:1.9,doorC:0x39433f,win:[[-1,1.5,2.6,1.4,5]],tiles:[3.05,1.0,0x3f7a68],sign:['おみやげ',0,3.8,2.2,.52,'#e8c04a','#5a2c1c']},cutG);
  put(cut,71.6,-28.6,0,5.4,4.6,{wall:0xe6dfcc,trim:red,door:-1.4,doorC:0x6e2a28,win:[[1,1.5,1.9,1.4,4]],tiles:[3.05,1.0,0x9a4a35],sign:['ごまだんご',0,3.8,2.4,.52,'#8e2b25','#f0cf6a']},cutG);
  cut.at(62.55,0,-33.6,-Math.PI/2,q=>shop(q,[],9.6,4.6,{wall:0xc7a08c,trim:0x3d3532,win:[[0,1.5,3,1.4,5]]}));solid(68.7,-31.6,12.2,5.8,20);solid(65.2,-34.5,5.2,9,20);solid(77.5,-31,6,5,20);
  // floor plan that shows when the shops fade away
  g.add(box(12.2,.02,8.6,.004),0x8a6a50,68.7,-.02,-33.4);for(let i=0;i<20;i++)g.add(box(12.1,.012,.03,.002),0x755741,68.7,-.004,-37.5+i*.43);for(const[x,z,w,d]of[[68.7,-28.9,12.2,.3],[62.8,-33.4,.3,9.2],[68.7,-37.8,12.2,.3]])g.add(box(w,.4,d,.03),0xb8a58c,x,.12,z);for(const[x,z]of[[65.4,-32],[69.6,-33.4],[66,-35.6]]){g.add(cyl(.8,.8,.07,24),0x8e2b25,x,.75,z);g.add(cyl(.09,.3,.75,12),0x5f4938,x,.37,z);for(let i=0;i<4;i++)g.add(cyl(.22,.22,.45,14),0xc9a06a,x+Math.cos(i*1.57+.7)*1.15,.22,z+Math.sin(i*1.57+.7)*1.15)}
  // the canal side south of the tram street
  g.add(new THREE.PlaneGeometry(60,13).rotateX(-Math.PI/2),0x7fa07c,60,-.05,-2.3);g.add(box(60,.1,.4,.02),0xbdb9ae,60,.0,-8.75);for(let x=36;x<86;x+=.95)bush(f,x,.42,-8.2,.62,.45,.42,P.leaf2,52,.2);pave(g,36,86,-6.9,-5.2,0xb8b2a4,{wl:1,wh:1.6});for(let i=0;i<26;i++)tuft(f,rnd(40,80),0,rnd(-7.4,-3),rnd(.14,.26),6);for(const[x,z]of[[44,-4],[52.4,-3.4],[60.6,-4.2],[70,-3.6]])bush(f,x,.55,z,1.1,.7,.8,P.leaf,110,.24);
  // walls beyond the east and west gates
  for(const[x,s]of[[42.4,1],[78.0,-1]]){b.at(x,0,CZ,s*Math.PI/2,q=>shop(q,[],7,5,{wall:0xb9b2a3,trim:0x5f5a52,win:[[-1.8,1.6,1.4,1.4,2],[1.8,1.6,1.4,1.4,2]]}));solid(x-s*.4,CZ,1,8,20)}
  // ---- Minato Park (south-west): grass, path, pavilion, lantern statues
  g.add(poly([[40,-23.4],[57.4,-23.4],[57.4,-14.8],[40,-14.8]],.05,.02),0x7fa07c,0,-.03,0);g.add(poly(blob(3.0,34,.05,.8),.05,.02),0xc7bda7,51.2,-.02,-18.9);g.at(54.6,.0,-21.2,.75,g=>pave(g,-.6,.6,-3.2,2.4,0xc0b8a6,{wl:.6,wh:.9,lo:.5,hi:.7}));
  for(const[x,z]of[[44,-22.6],[46,-22.9],[42.4,-20],[43,-16.4],[56.6,-15.8],[48.0,-15.5]])bush(f,x,.55,z,.9,.7,.7,P.leaf,120,.22),solid(x,z,1.3,1,.9),softs(x,z,2.4,2);
  bench(b,47.2,0,-20.6,.6);solid(47.2,-20.6,1.4,.8,.56);softs(47.2,-20.6,2.2,1.4);
  for(let i=0;i<30;i++)tuft(f,rnd(41,57),0,rnd(-23,-15),rnd(.12,.24),6);
  // dragon stand and big drum
  b.add(box(1.5,.7,.8,.04),0x8e2b25,49.0,.35,-17.4);b.add(box(1.6,.08,.9,.02),0xe0b23e,49.0,.74,-17.4);solid(49,-17.4,1.5,.8,.78);softs(49,-17.4,2.4,1.7);
  // ---- Mr. Lin's steamed-bun counter and the champon pot
  const CT={x:53.6,z:-27.0};b.add(box(3.3,.78,.66,.03),0x8e2b25,CT.x,.42,CT.z);b.add(box(3.45,.08,.8,.02),0xc9a06a,CT.x,.85,CT.z);for(let i=0;i<7;i++)b.add(box(.06,.6,.03,.008),0xe0b23e,CT.x-1.5+i*.5,.42,CT.z+.34);solid(CT.x,CT.z,3.4,.76,.9);softs(CT.x,CT.z,4.4,1.7);
  const steam=[];for(const x of[-1.15,-.55])for(let k=0;k<2;k++){b.add(cyl(.27,.27,.14,20),0xd0a46c,CT.x+x,.97+k*.15,CT.z);b.add(cyl(.28,.28,.03,20),0xa9814f,CT.x+x,1.04+k*.15,CT.z)}
  b.add(lathe([[0,0],[.3,0],[.36,.06],[.36,.3],[.4,.32],[.4,.35],[.33,.34],[.33,.08],[0,.06]],22),0x50555a,CT.x+1.05,.89,CT.z);b.add(disc(.33,22),0xe8dcb4,CT.x+1.05,1.13,CT.z);for(let i=0;i<9;i++)b.add(box(.07,.03,.05,.01),[0xe88f7a,0x7fa04f,0xf3ecd8,0xe0a03c][i%4],CT.x+1.05+rnd(-.22,.22),1.145,CT.z+rnd(-.22,.22),0,rnd(3));
  // ---- ingredient table, toy stand (south-east corner)
  const tb=(x,z,w,d,c)=>{b.add(box(w,.08,d,.02),c,x,.66,z);for(const i of[-1,1])for(const k of[-1,1])b.add(box(.08,.64,.08,.012),P.woodD,x+i*(w/2-.1),.33,z+k*(d/2-.1));solid(x,z,w,d,.7);softs(x,z,w*1.5,d*1.7)};
  tb(66.2,-17.6,2.2,.9,0xb58a5e);tb(68.6,-26.9,2.9,.85,0xc9503d);
  const sg=label('えび・バナナ・にんじん',1.9,.3,'#f3e6c8','#7a3b25');sg.position.set(66.2,.42,-17.14);G.add(sg);const s2=label('四神 Toys',1.6,.3,'#f3e6c8','#7a3b25');s2.position.set(68.6,.42,-26.46);G.add(s2);
  bench(b,70.6,0,-20.4,-.5);solid(70.6,-20.4,1.4,.8,.56);softs(70.6,-20.4,2.2,1.4);for(const[x,z]of[[64.2,-22.6],[72.6,-22.8],[72.4,-15.7],[63.6,-15.6]]){b.add(lathe([[0,0],[.3,0],[.42,.42],[.46,.42],[.46,.5],[0,.46]],18),0x3f6f8f,x,0,z);bush(f,x,.85,z,.5,.45,.5,P.leaf,80,.17);solid(x,z,.8,.8,.55);softs(x,z,1.5,1.5)}
  // low walls round the edge of the square
  for(const[x0,x1]of[[62.9,76],[40,57.1]]){b.at((x0+x1)/2,0,-14.75,0,b=>{b.add(box(x1-x0,.5,.3,.03),0x8e2b25,0,.25,0);b.add(box(x1-x0+.05,.09,.4,.02),0xd9cdb2,0,.54,0)});solid((x0+x1)/2,-14.75,x1-x0,.35,.6)}
  b.at(76,0,-19.2,-Math.PI/2,b=>b.add(box(9,.5,.3,.03),0x8e2b25,0,.25,0));solid(76,-19,.35,9.2,9);solid(40.6,-19,.35,9.4,9);
  // ---- gong
  const gg=new Bag();gg.add(cyl(.44,.44,.07,28),0xd0a23e,0,0,0,Math.PI/2);gg.add(cyl(.17,.17,.1,20),0xb88a2e,0,0,0,Math.PI/2);gg.add(new THREE.TorusGeometry(.44,.035,8,28),0xb88a2e);const gong=gg.mesh();gong.position.set(64.0,.98,-24.3);G.add(gong);for(const s of[-1,1]){b.add(box(.1,1.75,.12,.02),0x8e2b25,64+s*.66,.87,-24.35);b.add(box(.16,.1,.7,.02),0x8e2b25,64+s*.66,.05,-24.35)}b.add(box(1.6,.12,.14,.03),0x8e2b25,64,1.72,-24.35);solid(64,-24.35,1.4,.3,1.75);softs(64,-24.3,2.1,1.2);
  // ---- lanterns overhead
  const Y=[0xe8b93a],R=[0xc9432f],strings=[];strings.push(...lanternString(cutG,[57.7,4.0,-30],[62.3,4.1,-30.6],5,Y,.85),...lanternString(cutG,[57.7,4.0,-33.5],[62.3,4.1,-34],5,R,.85));lanternString(G,[47,4.2,-28.2],[57.4,4.2,-28.2],11,Y,.8);lanternString(cutG,[62.6,4.0,-28.2],[74,4.0,-28.2],12,Y,.8);
  // ladder for Aoi
  const lad=new Bag();for(const s of[-1,1])lad.add(box(.07,1.7,.07,.012),0xc9a06a,s*.3,.83,-.18,-.2),lad.add(box(.07,1.7,.07,.012),0xb18a55,s*.3,.83,.2,.2);for(let i=0;i<4;i++)lad.add(box(.6,.05,.13,.012),0xc9a06a,0,.25+i*.36,-.30+i*.07+.0);lad.add(box(.6,.06,.3,.015),0xc9a06a,0,1.02,0);const ladder=lad.mesh();ladder.position.set(60.4,0,-30.3);G.add(ladder);solid(60.4,-30.3,.7,.8,1.6);softs(60.4,-30.3,1.4,1.5);
  // ---- Shinchi Bridge over the Douza River
  g.add(new THREE.PlaneGeometry(44,5.4).rotateX(-Math.PI/2),0x6d8c8c,60,-1.6,-42.3);b.add(box(4.6,.4,5.6,.04),0xb5b0a4,60,-.25,-42.2);b.at(60,-1.6,-44.75,0,b=>wallStones(b,40,1.6));b.add(box(40,.12,.5,.03),0xb1ada1,60,.0,-44.9);pave(g,57.8,62.2,-45,-39.5,0xb0a79c,{e:.02});
  for(const s of[-1,1]){for(let i=0;i<5;i++){b.add(box(.2,.95,.2,.03),P.red,60+s*2.25,.45,-39.9-i*1.15);b.add(box(.26,.08,.26,.02),0xe0b23e,60+s*2.25,.95,-39.9-i*1.15)}for(const y of[.32,.78])b.add(box(.1,.1,4.7,.02),P.red,60+s*2.25,y,-42.2);solid(60+s*2.25,-42.2,.25,5.2,1.1)}
  for(const[x0,x1]of[[40,57.4],[62.6,80]]){b.at((x0+x1)/2,-1.6,-39.6,Math.PI,b=>wallStones(b,x1-x0,1.6));b.add(box(x1-x0,.55,.2,.03),0x8e2b25,(x0+x1)/2,.27,-39.5);solid((x0+x1)/2,-41.8,x1-x0,5,9)}
  // delivery bicycle parked across the bridge
  const bk=new Bag();for(const s of[-1,1]){bk.add(new THREE.TorusGeometry(.33,.03,6,22),0x34373a,s*.55,.34,0);for(let i=0;i<4;i++)bk.add(box(.012,.62,.012,.002),0xa8abad,s*.55,.34,0,0,0,i*.785)}for(const[a,z]of[[[-.55,.34,0],[-.2,.72,0]],[[-.2,.72,0],[.38,.76,0]],[[-.2,.72,0],[0,.32,0]],[[0,.32,0],[.38,.76,0]],[[-.55,.34,0],[0,.32,0]],[[.55,.34,0],[.36,.98,0]]])bk.add(tube([a,z],.024,2,6),0x2f6f8f);bk.add(box(.26,.06,.14,.03),0x3a2a26,-.24,.8,0);bk.add(tube([[.36,.98,-.24],[.36,1.0,0],[.36,.98,.24]],.018,6,5),0x8d9093);bk.add(box(.4,.04,.4,.01),0x5a5d60,-.62,.76,0);const bike=bk.mesh();
  const barr=new Bag();for(const x of[-1.6,1.55]){barr.add(box(.95,.12,.05,.012),0xe8b93a,x,.62,0);barr.add(box(.95,.12,.05,.012),0xe8b93a,x,.3,0);for(let i=0;i<4;i++)barr.add(box(.13,.12,.055,.004),0x3a3d40,x-.36+i*.25,.62,0,0,0,.4);for(const s of[-1,1])barr.add(box(.05,.8,.3,.012),0x8d9093,x+s*.42,.4,0)}const bar=barr.mesh();const block=new THREE.Group();block.add(bar,bike);block.position.set(60,0,-40.2);G.add(block);const blockS=solid(60,-40.2,4.4,.5,9);
  const cm=fadeMat();cutG.add(cut.mesh(cm));cutG.traverse(m=>{if(m.isMesh&&(m.material===flat||m.material===flat2))m.material=cm});
  G.add(b.mesh(flat2),g.mesh(flat,false,true),f.mesh(flat2,true,false));
  return{group:G,gates,CT,gong,ladder,block,bike,bar,blockS,cut:{group:cutG,mat:cm},cutS:{group:S,mat:sMat},cutN:{group:N,mat:nMat},rect:[40.6,75.8,-44.6,-8.6],base:(x,z)=>z<-39.7?(Math.abs(x-60)<2.4?0:-9):0}}
