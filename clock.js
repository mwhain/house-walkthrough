// The black kitchen clock with the white balls, over the sink window from the 1970s on. Measured from a print of the 1970s and a photo of 2014:
// 6 1/2 inches across, its middle 9.2 ft left of the house's center line. It keeps real time.
import * as T from 'three';
export function makeClock({S,V,env,pano=1,nightK,solids}){
  const I=1/12,g=new T.Group();g.position.copy(V(-9.2,11.675,10.868));S.add(g);   // inside the group: x right, y up, z out into the room, in feet
  const mats=[],mat=(c,r,m,k=1)=>{const q=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap:env});q.userData={k,c:new T.Color(c)};mats.push(q);return q};
  const put=(geo,m,x=0,y=0,z=0,p=g)=>{const o=new T.Mesh(geo,m);o.position.set(x*I,y*I,z*I);o.userData={prop:1,grp:'props',nm:'clock'};p.add(o);solids.push(o);return o};
  const turn=(p,n=96)=>{const q=new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a*I,b*I)),n);q.rotateX(Math.PI/2);return q};
  // a fine brushed-in-a-circle finish for the copper, drawn here
  const spun=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);let s=7;const rn=()=>(s=s*16807%2147483647)/2147483647;for(let r=2;r<181;r+=.8){const v=112+rn()*70|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=.9;x.beginPath();x.arc(128,128,r,0,7);x.stroke()}const t=new T.CanvasTexture(c);t.anisotropy=4;return t})();
  const black=mat('#15150f',.42,.0),navy=mat('#0e1a46',.20,.0,1.1),white=mat('#fbf8ee',.28,.0,1.35),copper=mat('#d98a66',.34,.86,1.25),copperD=mat('#dd9068',.40,.45,1.5),brass=mat('#d9a95a',.24,.9,1.25),red=mat('#5e1610',.38,.1),sock=mat('#050505',.9,0);
  // case: a shallow black pan, a rounded rim, then a band that slopes in to the face
  put(turn([[2.80,0],[3.02,.10],[3.18,.34],[3.25,.62],[3.245,.78],[3.20,.90],[3.10,.965],[2.95,.965],[2.75,.93],[2.52,.86],[2.36,.79],[2.34,.74],[2.33,.66]]),black);
  put(turn([[2.335,.665],[2.0,.665],[1.2,.665],[0,.665]]),navy);
  put(new T.TorusGeometry(2.335*I,.022*I,8,96),black,0,0,.77);
  // one white ball for every hour, half sunk in the band
  const ball=new T.SphereGeometry(.205*I,24,16),ring=new T.TorusGeometry(.20*I,.03*I,8,28);
  for(let h=0;h<12;h++){const a=h*Math.PI/6,x=2.83*Math.sin(a),y=2.83*Math.cos(a);put(ball,white,x,y,1.01);put(ring,sock,x,y,.952)}
  // copper dome in the middle, with a beaded edge and two turned grooves
  {const p=[[1.27,.67],[1.285,.72],[1.26,.775],[1.21,.79],[1.17,.775]];for(let i=0;i<=22;i++){const r=1.15*(1-i/22),z=.775+.17*(1-(r/1.15)**2)-(Math.abs(r-.86)<.03||Math.abs(r-.50)<.03?.012:0);p.push([r,z])}
   const G=turn(p),P=G.attributes.position,U=G.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,.5+P.getX(i)/I/2.7,.5+P.getY(i)/I/2.7);copper.roughnessMap=spun;copper.roughness=.62;copper.bumpMap=spun;copper.bumpScale=.25;put(G,copper)}
  // hands: long copper blades that taper to a point, creased down the middle
  const blade=(L,w,t,tail)=>{const q=[[0,-tail],[w*.42,-tail*.5],[w*.5,L*.16],[w*.34,L*.55],[.012,L]],v=[],up=.05;for(const s of[1,-1])for(let i=0;i+1<q.length;i++){const a=[s*q[i][0],q[i][1],0],b=[s*q[i+1][0],q[i+1][1],0],c=[0,q[i][1],up*(q[i][0]/(w*.5))],d=[0,q[i+1][1],up*(q[i+1][0]/(w*.5))],T_=s>0?[a,b,d,a,d,c]:[a,d,b,a,c,d];for(const e of T_)v.push(e[0]*I,e[1]*I,e[2]*I)}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.computeVertexNormals();return G};
  const hand=(L,w,tail,z,m)=>{const p=new T.Group();g.add(p);put(blade(L,w,.05,tail),m,0,0,z,p);const b=put(blade(L,w*1.02,.05,tail),sock,.03,-.03,z-.035,p);b.material.side=T.DoubleSide;return p};
  copperD.side=T.DoubleSide;const hr=hand(1.86,.50,.34,.985,copperD),mn=hand(2.42,.42,.38,1.05,copperD);
  // thin dark red second hand with a leaf-shaped tail
  const sc=new T.Group();g.add(sc);put(new T.BoxGeometry(.045*I,2.35*I,.02*I),red,0,1.17,1.12,sc);{const s=new T.Shape(),W=.13*I,L=.72*I;s.moveTo(0,0);s.quadraticCurveTo(W*1.5,-L*.5,0,-L);s.quadraticCurveTo(-W*1.5,-L*.5,0,0);put(new T.ExtrudeGeometry(s,{depth:.02*I,bevelEnabled:false}),red,0,-.05,1.11,sc)}
  put(turn([[.20,1.08],[.205,1.12],[.16,1.19],[.08,1.22],[0,1.225]],32),brass);
  // soft shadow on the boards behind it
  {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,34,64,64,64);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.45,'rgba(0,0,0,.42)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,128,128);const m=new T.Mesh(new T.PlaneGeometry(8.6*I,8.6*I),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.position.set(.05*I,-.28*I,.02*I);g.add(m)}
  g.updateMatrixWorld(true);let on=false,last=-1;const warm=new T.Color('#ffc890');
  return{set(y){on=y=='75'||y=='80'||y=='88'},tick(inside){g.visible=on&&inside;if(!g.visible)return;const d=new Date(),s=d.getSeconds()+d.getMilliseconds()/1000,m=d.getMinutes()+s/60,h=d.getHours()%12+m/60,R=Math.PI*2;sc.rotation.z=-R*s/60;mn.rotation.z=-R*m/60;hr.rotation.z=-R*h/12;
    const k=nightK.value;if(Math.abs(k-last)>.004){last=k;for(const q of mats){q.envMapIntensity=pano*q.userData.k*(1-.66*k);q.color.copy(q.userData.c).lerp(q.userData.c.clone().multiply(warm),k)}}}}
}
