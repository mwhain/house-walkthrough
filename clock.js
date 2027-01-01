// The black kitchen clock with the white balls, over the sink window from the 1970s on. Measured from a print of the 1970s and a photo of 2014:
// 6 1/2 inches across, its middle 9.4 ft left of the house's center line. It keeps real time.
import * as T from 'three';
export function makeClock({S,V,env,pano=1,nightK,solids}){
  const I=1/12,g=new T.Group();g.position.copy(V(-9.4,11.005,10.868));S.add(g);   // inside the group: x right, y up, z out into the room, in feet
  const mats=[],mat=(c,r,m,k=1)=>{const q=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap:env});q.userData={k,c:new T.Color(c)};mats.push(q);return q};
  const put=(geo,m,x=0,y=0,z=0,p=g)=>{const o=new T.Mesh(geo,m);o.position.set(x*I,y*I,z*I);o.userData={prop:1,grp:'props',nm:'clock'};p.add(o);solids.push(o);return o};
  const turn=(p,n=96)=>{const q=new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a*I,b*I)),n);q.rotateX(Math.PI/2);return q};
  // a fine brushed-in-a-circle finish for the brass, drawn here
  const spun=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);let s=7;const rn=()=>(s=s*16807%2147483647)/2147483647;for(let r=2;r<181;r+=.8){const v=112+rn()*70|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=.9;x.beginPath();x.arc(128,128,r,0,7);x.stroke()}const t=new T.CanvasTexture(c);t.anisotropy=4;return t})();
  const black=mat('#15150f',.42,.0),navy=mat('#0e1a46',.20,.0,1.1),white=mat('#fbf8ee',.28,.0,1.35),copper=mat('#dba062',.34,.84,1.3),copperD=mat('#dfa666',.44,.45,1.5),sock=mat('#050505',.9,0);
  // case: a shallow black pan, a rounded rim, then a band that slopes in to the face
  put(turn([[2.80,0],[3.02,.10],[3.18,.34],[3.25,.62],[3.245,.78],[3.20,.90],[3.10,.965],[2.95,.965],[2.75,.93],[2.52,.86],[2.36,.79],[2.34,.74],[2.33,.66]]),black);
  put(turn([[2.335,.665],[2.0,.665],[1.2,.665],[0,.665]]),navy);
  put(new T.TorusGeometry(2.335*I,.022*I,8,96),black,0,0,.77);
  // one white ball for every hour, half sunk in the band
  const ball=new T.SphereGeometry(.205*I,24,16),ring=new T.TorusGeometry(.20*I,.03*I,8,28);
  for(let h=0;h<12;h++){const a=h*Math.PI/6,x=2.83*Math.sin(a),y=2.83*Math.cos(a);put(ball,white,x,y,1.01);put(ring,sock,x,y,.952)}
  // plain brass dome in the middle, with a beaded edge and two turned grooves
  {const p=[[1.27,.67],[1.285,.72],[1.26,.775],[1.21,.79],[1.17,.775]];for(let i=0;i<=22;i++){const r=1.15*(1-i/22),z=.775+.17*(1-(r/1.15)**2)-(Math.abs(r-.86)<.03||Math.abs(r-.50)<.03?.012:0);p.push([r,z])}
   const G=turn(p),P=G.attributes.position,U=G.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,.5+P.getX(i)/I/2.7,.5+P.getY(i)/I/2.7);copper.roughnessMap=spun;copper.roughness=.62;copper.bumpMap=spun;copper.bumpScale=.25;put(G,copper)}
  // hands: thin flat strips stamped out of sheet brass, a little wider past the middle, with dull rounded ends. Up close they look flimsy, and they were:
  // each one is bent very slightly, and there is nothing to them but the thickness of the sheet
  const strip=(L,w0,w1,tail,bend)=>{const c=new T.Shape(),r=w1/2,n=8;c.moveTo(-w0/2,-tail);c.lineTo(w0/2,-tail);c.lineTo(w1/2,L-r);for(let i=1;i<=n;i++){const a=Math.PI*i/n;c.lineTo(r*Math.cos(a),L-r+r*.72*Math.sin(a))}c.lineTo(-w0/2,-tail);
    const G=new T.ExtrudeGeometry(c,{depth:.014,bevelEnabled:false,curveSegments:8,steps:1}),P=G.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setXYZ(i,P.getX(i)*I,y*I,(P.getZ(i)+bend*Math.max(0,y/L)**2)*I)}G.computeVertexNormals();return G};
  copperD.side=T.DoubleSide;const hand=(L,w0,w1,tail,z,bend)=>{const p=new T.Group();g.add(p);put(strip(L,w0,w1,tail,bend),copperD,0,0,z,p);const b=put(strip(L,w0,w1,tail,bend),shade,.045,-.05,z-.06,p);b.userData={};const k=solids.indexOf(b);if(k>=0)solids.splice(k,1);return p};
  const shade=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.34,depthWrite:false});
  const hr=hand(1.72,.17,.27,.30,.985,.03),mn=hand(2.38,.15,.22,.34,1.035,.05);
  // second hand: a thin brass wire with a little leaf for a tail
  const sc=new T.Group();g.add(sc);put(new T.BoxGeometry(.036*I,2.42*I,.012*I),copperD,0,1.21,1.10,sc);{const s=new T.Shape(),W=.10*I,L=.66*I;s.moveTo(0,0);s.quadraticCurveTo(W*1.5,-L*.5,0,-L);s.quadraticCurveTo(-W*1.5,-L*.5,0,0);put(new T.ExtrudeGeometry(s,{depth:.012*I,bevelEnabled:false}),copperD,0,-.05,1.09,sc)}
  put(turn([[.15,1.06],[.155,1.11],[.12,1.15],[.05,1.165],[0,1.167]],32),copper);
  // soft shadow on the boards behind it
  {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,34,64,64,64);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.45,'rgba(0,0,0,.42)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,128,128);const m=new T.Mesh(new T.PlaneGeometry(8.6*I,8.6*I),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.position.set(.05*I,-.28*I,.02*I);g.add(m)}
  g.updateMatrixWorld(true);let on=false,last=-1;const warm=new T.Color('#ffc890');
  return{set(y){on=y=='75'||y=='80'||y=='88'},tick(inside){g.visible=on&&inside;if(!g.visible)return;const d=new Date(),s=d.getSeconds()+d.getMilliseconds()/1000,m=d.getMinutes()+s/60,h=d.getHours()%12+m/60,R=Math.PI*2;sc.rotation.z=-R*s/60;mn.rotation.z=-R*m/60;hr.rotation.z=-R*h/12;
    const k=nightK.value;if(Math.abs(k-last)>.004){last=k;for(const q of mats){q.envMapIntensity=pano*q.userData.k*(1-.66*k);q.color.copy(q.userData.c).lerp(q.userData.c.clone().multiply(warm),k)}}}}
}
