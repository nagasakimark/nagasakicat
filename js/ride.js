// The tram ride: the tram stands still and the city slides past. Used while the next area is made ready.
import * as THREE from 'three';
import {V,Bag,box,cyl,poly,blob,bush,rnd,shade,flat,flat2,pave} from './kit.js';
import {hillside,P,tracks,shop,placeLabels,lampPost} from './props.js';
export const RZ=220,LEN=72;
export function buildRide(world){const G=new THREE.Group();G.position.set(0,0,RZ);world.add(G);const mk=()=>{const M=new THREE.Group(),b=new Bag(),g=new Bag(),f=new Bag();
    g.add(box(LEN,.02,14,.004),P.asphalt,LEN/2,-.03,1);tracks(g,0,LEN,0);pave(g,0,LEN,-4.4,-2.2,P.stone);pave(g,0,LEN,4.2,6.4,P.stone);g.add(box(LEN,.02,6,.004),0x7fa07c,LEN/2,-.01,9.4);
    hillside(b,f,0,LEN,-9,3.5,14,20,58);
    let x=.4;const names=['ラーメン','本','花','くすり','パン','すし','とけい','めがね','お茶','ホテル','さかな','カフェ'];let i=0;while(x<LEN-4){const w=Math.min(rnd(4.4,6.6),LEN-x-.2),h=rnd(5,8.5),L=[],c=[0xe3dccb,0xc5d2cb,0xb0604c,0xd9cdb2,0x9cbba8,0xc7a08c,0xcfc7b2][i%7];b.at(x+w/2,0,-4.6,0,b=>shop(b,L,w-.15,h,{wall:c,trim:[0x5f4938,0x40605a,0xe2ddd0][i%3],siding:i%4==1,brick:i%7==2,door:w*.28*(i%2?1:-1),win:[[w*.2*(i%2?-1:1),1.5,w*.36,1.5,3],[-w*.22,4.2,1.2,1.3,2],[w*.22,4.2,1.2,1.3,2]],awn:i%3==0?[2.75,.9,[0xc9503d,0x3f7f8f,0xe0b23e][i%9/3|0],0xf0ead9]:undefined,tiles:i%3==1?[2.9,.8]:undefined,sign:[names[i%12],0,3.35,1.5,.46,['#8e2b25','#2f6470','#4a2f22','#f3e6bf'][i%4],['#f0cf6a','#f6f1df','#efd38a','#7a3b25'][i%4]]}));placeLabels(M,L,x+w/2,0,-4.6,0);x+=w;i++}
    for(let x=3;x<LEN;x+=9){lampPost(b,x,0,-2.5);bush(f,x+4,1.0,8.2,1.2,1,.9,P.leaf,110,.26)}for(let x=0;x<LEN;x+=6)b.add(cyl(.07,.08,6,8),0x6b706c,x+2,3,4.5);
    M.add(b.mesh(flat2),g.mesh(flat,false,true),f.mesh(flat2,true,false));return M};
  const a=mk(),c=a.clone();G.add(a,c);return{group:G,step(d){let x=-(d%LEN);a.position.x=x-LEN*.5;c.position.x=x+LEN*.5}}}
