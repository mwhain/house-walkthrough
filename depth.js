// Jan 1 2027: the bricks on the side wall count to 25.6 ft front to back, not 26.9. The outside is moved to fit when it arrives:
// front and back walls come in by .67 ft with everything fastened to them, the roof keeps its slope and ridge, and the dormers stand flush with the house wall, narrower and with taller windows
const{abs,sign,min,max,hypot}=Math,S=.67;
const pl=(b,s)=>v=>{if(v<=b[0])return s[0];for(let i=1;i<b.length;i++)if(v<=b[i])return s[i-1]+(v-b[i-1])/(b[i]-b[i-1])*(s[i]-s[i-1]);return s[s.length-1]};
export const west=pl([-12.4,-7.2,3.3,5.9,9.6,12.5],[S,0,0,-.42,-.42,-S]),east=pl([-5.2,-2.5,2.5,5.3],[S,0,0,-S]),porch=pl([5.2,12.5],[0,-S]),behind=pl([26,34],[-S,0]);
const eave=pl([13.5,14.0,14.6],[S,.64,.29]),rise=pl([13.4,13.9],[0,.174]);
const R1=pl([0,1.1,1.6,2.32,2.58,2.9],[0,0,0,-.33,-.33,-.28]),near=(a,b,e=.03)=>abs(a-b)<e;
const DOR=[-6.6,7.2];
function dormer(x,y,z,mat,c){const r=x-c,a=abs(r),s=sign(y),Y=abs(y),o=Y-11.62;let X=c+sign(r)*(a+R1(a)),yy,zz;
  const top=z>17.9&&(near(a,2.9)||near(a,0)&&z>20.1&&mat!='yclapd');
  if(top){const pk=a<1;zz=pk?(z>20.3?20.48:20.16):(z>18.2?19.07:18.75);yy=Y>11?13.11:pk?(Y>2?2.98:1.2):(Y>5.5?5.33:3.6)}
  else if(Y<9){yy=4.92;zz=19.0}                                                            // where the side of a dormer runs into the roof
  else{yy=12.8+o;
    if(mat=='yclapd'||a>1.9)zz=z<15.05?14.2:z<15.21?14.64:z<17.9?14.64+(z-15.2)*(18.24-14.64)/2.85:z<18.1?18.24:near(z,18.55)?(a>1.9?19.0:18.6):20.18-.538*abs(X-c);
    else zz=z<15.2?14.39+(z-14.9)*.25/.3:z<=18.055?14.64+(z-15.2)*3.6/2.85:18.24+(z-18.05)*.36/.3}
  return[X,s*yy,zz]}
// The side porch and carport, where seven pictures put them (the same rules as build/yard/port.py: change both). White edge of the roof 11.48 high at the house, falling .199 a foot, y -6.7 to 12.6, out to x -34.7;
// porch front y -6.4, outer edge x -23.1; low wall x -33.75 with four posts. The cars stand in the middle of the bay.
const run=(b,s)=>v=>{if(v<=b[0])return s[0]+v-b[0];for(let i=1;i<b.length;i++)if(v<=b[i])return s[i-1]+(v-b[i-1])/(b[i]-b[i-1])*(s[i]-s[i-1]);return s[s.length-1]+v-b[b.length-1]},cl=v=>min(1,max(0,v));
const ZO=x=>12.35+.185714*(x+16),ZN=x=>11.48+.199*(x+15.96),RX=run([-37.4,-36.85,-29.5,-22.05,-16.15],[-34.65,-33.75,-29.1,-22.6,-16.15]),PX=x=>x<-21.1?x-.9:x<-19.9?x-.75*(-19.9-x):x,LY=run([-6.1,-1.2,3.7,8.7,13.6],[-6,-.7,4.65,9.95,10.55]),PY=run([-3.95,5.2,8.05],[-6.4,4.7,7.33]),PB=run([-34.8,-31.9,-27.1,-22.3],[-33.2,-30.5,-27.1,-23.3]);
const tie=(z,x,X,lo,n=lo)=>{const hi=ZO(x)-.8,t=cl((z-lo)/(hi-lo));return z+(n-lo)*(1-t)+(ZN(X)-ZO(x))*t},PO=[-6.1,-1.2,3.7,8.7,13.6],PN=[-6,-.7,4.65,9.95,9.95];
function port(n,m,x,y,z){let X;
  if(n=='fib'){X=RX(x);return[X,y<0?-6.7:12.6,z+ZN(X)-ZO(x)]}
  if(/^car(65|80|88)$/.test(n))return x>-33.6&&x<-26&&y>-6&&y<13?[x+1.45,n=='car65'?y-.8:y,z]:null;
  if(n=='pic')return[x+1.4,y,z];
  if(n=='f80'||n=='k75'){if(x<-19.35&&x>-23.2&&y>.7&&y<4.6){const[cx,cy,t]=n=='f80'?[-20.75,2.75,-.436]:[-20.6,2.6,-.489],c=Math.cos(t),s=Math.sin(t);return[-21.25+(x-cx)*c-(y-cy)*s,-3.6+(x-cx)*s+(y-cy)*c,z]}   // the lawn chair, out of the way of the steps
    return n=='f80'&&x>-19.5&&x<-15.8&&y>3.3&&y<5.6?[x,y-.55,z]:null}   // the iron chair, off the edge of the porch floor
  if(x>-15.85||y>17||x<-38)return null;const low=x<-36;
  if(n=='ironp'||n=='irong'||n=='pc'){
    if(m=='ytrim'){X=RX(x);const i=Math.round((y+6.2)/(20.6/14)),c=-6.2+i*20.6/14,r=abs(abs(y-c)-.07)<.006;if(r&&(i==2||i==6||i==9||i==13))return[-25,0,9.5];return[X,r?-6.55+1.905*Math.round(i*10/14)+(y>c?.07:-.07):y<0?y-.2:y-2.08,z+ZN(X)-ZO(x)]}   // eleven rafters, not fifteen
    if(low){if(m!='yiron')return[x+3.1,y<0?max(y+.5,-6.04):y-3.5,z];   /* the front end comes up to the middle of the first pole */let k=0;for(let i=1;i<5;i++)if(abs(y-PO[i])<abs(y-PO[k]))k=i;if(k==4)return[-33.75,9.95,5];return[-33.75+(x+36.85)*1.7,(y-PO[k])*1.7+PN[k],tie(z,x,x+3.1,2.4,k?2.4:.55)]}   // 3-inch poles
    if(m=='yterra')return null;
    if(m=='yhose')return[x-.9,y-.67,z-.77*cl(z/2)];
    if(m=='yiron'){if(y>12.4){if(x>-19)return[-17.6,12.6,2.5];X=x-.8;return[X,y-.67,tie(z,x,X,3.42,2.65)]}
      if(abs(y-8.2)<.1)return[x-.6,y-.8,tie(z,x,x-.6,.12)];
      X=PX(x);return[X,y<-3.6?y-2.43:x<-21.9?(y<3.36?-6.28+(y+3.85)*.887:y<4.5?y-3.25:y):PY(y),tie(z,x,X,5.6)]}
    return y>12.3?[PX(x),y-.67,z>.3?z-.77:z]:[PX(x),PY(y),z]}
  if(n=='wpn'){if(low)return[x+3.1,LY(y),tie(z,x,x+3.1,2.6)];
    if(y>13.3){if(x<-22.265){X=PB(x);return[X,y-1.4,tie(z,x,X,0)]}X=PX(x);return[X,y-.67,tie(z,x,X,3.46,2.69)]}
    X=PX(x);return[X,y-2.45,tie(z,x,X,2.73)]}
  if(low)return[x+3.1,LY(y),z];                                       // flowers and their boxes, on the low wall and on the back wall of the porch
  if(y>12.3&&z>3)return[PX(x),y-.67,z-.77];
  return y>5.2?[x,y-.67*cl((y-5.2)/7.3),z]:null}
const PORT=/^(pc|ironp|irong|fib|wpn|pot|pic|f80|k75|car65|car80|car88|vgp_lannual)$/;
// The chimney comes up through the back slope, 16 inches wide, and ends less than a foot above the ridge
const chimney=(m,x,y,z)=>{const k=m=='ybrick'?[.744,.778]:m=='yconc'?[.62,.647]:[.644,.644];return[-2.87+(x+3.4)*k[0],5.65+(y-.5)*k[1],m=='ybrick'?(z<21?17.5:22.75):m=='yconc'?(z<24.3?22.75:22.84):z<24.8?22.84:23.45]};
const FRONT=/^(fh|sd40|tre|dfront|df40|mb50)$/,BACK=/^(dback|hood|lt65|sglass|sun|vgv_lsmall|xst_\w+|lampa|lampb|tre)$/,SIDE=/^(p50|gnp)$/,BODY=/^(ext|shut|fw|fw40|pane|rf40)$/;
// Second round of notes, Jan 1: around each window a wide flat casing that fills the hole in the brick, a sill under it, and the upright bricks above just as wide and flush with the wall (pictures of 1965, 1990 and 2014)
const WIN={F:[[-9.455,-4.025,5.8,9.86],[6.455,11.885,5.8,9.86]],B:[[-11.76,-7.04,6.53,9.93],[-1.3,1.3,6.5,9.93],[8.35,10.95,5.8,9.86],[-6.66,-4.12,1.22,2.67]],N:[[6.08,8.68,5.8,9.86],[-6.35,-4.05,.7,2],[-1.3,1.3,14.28,18.34]],E:[[-8.67,-6.07,5.8,9.86],[6.32,8.92,5.8,9.86],[6.44,9.02,1.33,2.74],[-8.74,-6.14,1.24,2.67],[-1.3,1.3,14.28,18.34]]};
function casing(m,x,y,z){if(!/^(ymint|ytrim|ysold|yconc)$/.test(m))return null;const fb=abs(y)>12.3&&abs(y)<13.3,k=fb&&abs(x)<15.6?(y<0?'F':'B'):abs(abs(x)-15.97)<.45?(x<0?'N':'E'):null;if(!k)return null;const fr=k=='F'||k=='B',sg=fr?sign(y):sign(x),at=fr?12.8:15.97;let a=fr?x:y,o=(fr?abs(y):abs(x))-at,c=z;const W=WIN[k].find(w=>a>w[0]-.55&&a<w[1]+.55&&z>w[2]-.6&&z<w[3]+1);if(!W)return null;const[l,r,b,t]=W,ins=a>l-.1&&a<r+.1&&z>b-.1&&z<t+.1;
  if(m=='ysold'){if(z<t-.1||a<l-.42||a>r+.42)return null;a=a<(l+r)/2?l-.14:r+.14;c=z<t+.4?t+.02:t+.80;if(o>-.02)o=.012}
  else if(m=='yconc'){if(z>b+.06||o<-.2)return null;a=a<l-.25?a+.16:a>r+.25?a-.16:a;if(z<b-.28)c=z-.14;if(o>.1)o-=.07}
  else{if(!ins||o>.02||o<-.3)return null;const q=(l+r)/2,d=abs(a-q);a=abs(a-l)<.09?l-.14:abs(a-r)<.09?r+.14:a<l+.27?l+.20:a>r-.27?r-.20:r-l>4&&d<.3?q+sign(a-q)*.20:a;c=abs(z-t)<.08?t+.07:z>t-.27?t-.19:abs(z-b)<.05?b-.03:c;if(o>-.1)o=.045}
  return fr?[a,sg*(at+o),c]:[sg*(at+o),a,c]}
const move=(n,m,x,y,z)=>{const q=move0(n,m,x,y,z);return n=='ext'||n=='fw'||n=='fw40'?casing(m,...(q||[x,y,z]))||q:q};
function move0(n,mat,x,y,z){
  // the front stoop comes out to the walk and the walk in to the stoop, so the two meet: no step between
  if((n=='fh'||n=='sd40')&&mat=='yconc'){const L=n=='fh'?[-2.36,3.16]:[-15.46,-11.74];if(z<2.1&&y<-16.9&&x>L[0]&&x<L[1])return[(L[0]+L[1])/2,-15,1];if(y<(n=='fh'?-17:-15.5))return[x,y-(n=='fh'?.65:1.95),z]}
  if(n=='ext'&&mat=='yconc'&&y<-19.2&&y>-22.5&&x>-22&&x<2.4&&z<4)return[x>1.9?x+1.84:x,y+.45,z+.03];
  if(n=='dor'||n=='paned'){const c=DOR.find(c=>abs(x-c)<3.1);return c!=null&&abs(y)<12.6?dormer(x,y,z,mat,c):null}
  if(PORT.test(n))return port(n,mat,x,y,z);
  if(n=='ext'&&x>-4.6&&x<-2.2&&y>-.7&&y<1.7&&z>19&&/^(ybrick|yconc|yterra)$/.test(mat))return chimney(mat,x,y,z);
  if(FRONT.test(n)&&y<-12.5)return[x,y+S,z];
  if(BACK.test(n)&&y>12.5)return[x,y+behind(y),z];
  if(SIDE.test(n)&&x<-15.8&&y>5.2)return[x,y+porch(y),z];
  if(!BODY.test(n)||abs(x)>17.2||abs(y)>15.3||/^(ystone|ygr|yrope|yclay|ywhite|yplank|ygreen|ycstep)$/.test(mat)&&n=='ext'||mat=='yconc'&&(z<.4||abs(x)<15.7&&abs(y)<13.2))return null;   // the window sills are concrete, and so are the walks
  const a=abs(y),s=sign(y),gable=near(abs(x),15.97,.07);
  if(mat=='yroof'){let X=x;for(const c of DOR)if(near(abs(x-c),2.45))X=c+sign(x-c)*2.12;if(near(a,11.62))return[X,s*12.8,14.27];if(near(a,3.967))return[X,s*4.417,19.3];if(a>13.4){const q=eave(a);return near(a,14.72)?[X,s*14.43,z+.174]:[X,s*(a-q),z+.6*q]}return X!=x?[X,y,z]:null}
  if(a>13.3&&z>12.3&&!gable||abs(x)>16.5&&z>12.3&&a>13.3)return[x,s*(a-eave(a)),z+(mat=='ytrim'?rise(a):0)];
  if(a>12.9)  {const d=S;return[x,s*(a-d),gable&&near(z,21.4-.6*a,.05)?z+.6*d:z]}
  if(abs(x)<15.3)return null;
  const d=(x<0?west:east)(y);return[x,y+d,gable&&z>12.5&&near(z,21.4-.6*a,.05)?21.4-.6*abs(y+d):z]}
const SLAB=1.46;   // the top of the walk where it meets the drive
export function outDepth(T,scene){const M=[];scene.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;let p=o;while(p.parent&&p.parent!==scene)p=p.parent;M.push([p.name.replace(/\.\d+$/,''),o])});
  {const q=m=>M.find(([n,o])=>n=='pc'&&o.material?.name==m)?.[1],a=q('yblock'),b=q('ybrick');if(a&&b){a.material=b.material;const U=a.geometry.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)/1.2,U.getY(i)/1.2)}}   // the porch stands on brick, not block
  for(const[n,o]of M)if(n=='ext'&&o.material?.name=='ybrick'){   // the foot of the chimney was inside the roof when its light was made: give it the light from just above
    const P=o.geometry.attributes.position,U=o.geometry.attributes.uv1,I=o.geometry.index,S_=new Map();if(!U)continue;const at=i=>P.getX(i)>-4.6&&P.getX(i)<-2.2&&P.getY(i)>19&&-P.getZ(i)>-.7&&-P.getZ(i)<1.7;
    for(let k=0;k<I.count;k+=3){const t=[I.getX(k),I.getX(k+1),I.getX(k+2)];if(!t.every(at))continue;for(const a of t)for(const b of t)if(P.getY(a)<20&&P.getY(b)>24&&abs(P.getX(a)-P.getX(b))<.01&&abs(P.getZ(a)-P.getZ(b))<.01)S_.set(a,b)}
    for(const[a,b]of S_)U.setXY(a,U.getX(a)+.36*(U.getX(b)-U.getX(a)),U.getY(a)+.36*(U.getY(b)-U.getY(a)))}
  const done=new Set();
  for(const[n,o]of M){if(!(BODY.test(n)||FRONT.test(n)||BACK.test(n)||SIDE.test(n)||PORT.test(n)||n=='dor'||n=='paned'))continue;const G=o.geometry,P=G.attributes.position;if(done.has(P))continue;done.add(P);
    const mat=o.material?.name||'',N=new Map();for(let i=0;i<P.count;i++){const q=move(n,mat,P.getX(i),-P.getZ(i),P.getY(i));if(q)N.set(i,q)}if(!N.size)continue;
    const U=G.attributes.uv;if(U&&/^(ybrick|yclapd|yroof|ysold)$/.test(mat)){   // bricks, boards and shingles keep their size: the pattern stays where it is and the edge moves over it
      const ix=G.index,seen=new Set();const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),put=[];for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(!t.some(k=>N.has(k)&&!seen.has(k)))continue;a.fromBufferAttribute(P,t[0]);b.fromBufferAttribute(P,t[1]).sub(a);c.fromBufferAttribute(P,t[2]).sub(a);const bb=b.dot(b),cc=c.dot(c),bc=b.dot(c),D=bb*cc-bc*bc;if(D<1e-5)continue;const u=t.map(k=>[U.getX(k),U.getY(k)]);
        for(const k of t){const q=N.get(k);if(!q||seen.has(k))continue;seen.add(k);p.set(q[0],q[2],-q[1]).sub(a);const pb=p.dot(b),pc=p.dot(c),v=(pb*cc-pc*bc)/D,w=(pc*bb-pb*bc)/D;put.push([k,u[0][0]+v*(u[1][0]-u[0][0])+w*(u[2][0]-u[0][0]),u[0][1]+v*(u[1][1]-u[0][1])+w*(u[2][1]-u[0][1])])}}
      for(const[k,x,y]of put)U.setXY(k,x,y);U.needsUpdate=true}
    for(const[i,q]of N)P.setXYZ(i,q[0],q[2],-q[1]);P.needsUpdate=true;G.computeBoundingBox();G.computeBoundingSphere()}
  // one more slab, so the front walk reaches the drive: the same as the first one, four feet farther on
  for(const[n,o]of M){if(n!='ext'||o.material?.name!='yconc')continue;const G=o.geometry,P=G.attributes.position,I=G.index,q=[],ok=i=>P.getX(i)<-17.7&&P.getX(i)>-22&&-P.getZ(i)>-22&&-P.getZ(i)<-18.8&&P.getY(i)<3;for(let i=0;i<I.count;i+=3){const t=[I.getX(i),I.getX(i+1),I.getX(i+2)];if(t.every(ok))q.push(...t)}if(!q.length)continue;
    const top=(a,b)=>{let z=-9;for(const i of q)if(P.getX(i)>a&&P.getX(i)<b)z=max(z,P.getY(i));return z},z0=top(-22,-21.6),z1=top(-18,-17.7),e=SLAB-z0,N=P.count;for(const k in G.attributes){const A=G.attributes[k],c=A.itemSize,F=new Float32Array((A.count+q.length)*c);for(let i=0;i<A.count;i++)for(let j=0;j<c;j++)F[i*c+j]=A.getComponent(i,j);q.forEach((i,m)=>{for(let j=0;j<c;j++)F[(A.count+m)*c+j]=A.getComponent(i,j);if(k=='position'){const t=(P.getX(i)+21.8)/4;F[(A.count+m)*c]=P.getX(i)-3.98;F[(A.count+m)*c+1]=P.getY(i)-(z0+(z1-z0)*t)+SLAB+(z0-SLAB)*t}});G.setAttribute(k,new T.BufferAttribute(F,c))}
    G.setIndex([...Array.from(I.array),...q.map((_,m)=>N+m)]);G.computeBoundingBox();G.computeBoundingSphere()}}
