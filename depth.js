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
const FRONT=/^(fh|sd40|tre|dfront|df40|mb50)$/,BACK=/^(dback|hood|lt65|sglass|sun|vgv_lsmall|xst_\w+|lampa|lampb|tre)$/,SIDE=/^(pc|p50|pot|ironp|fib|gnp|vgp_lannual|wpn)$/,BODY=/^(ext|shut|fw|fw40|pane|rf40)$/;
function move(n,mat,x,y,z){
  if(n=='dor'||n=='paned'){const c=DOR.find(c=>abs(x-c)<3.1);return c!=null&&abs(y)<12.6?dormer(x,y,z,mat,c):null}
  if(FRONT.test(n)&&y<-12.5)return[x,y+S,z];
  if(BACK.test(n)&&y>12.5)return[x,y+behind(y),z];
  if(SIDE.test(n)&&x<-15.8&&y>5.2)return[x,y+porch(y),z];
  if(!BODY.test(n)||abs(x)>17.2||abs(y)>15.3||/^(ystone|ygr|yrope|yclay|ywhite|yplank|ygreen|ycstep)$/.test(mat)&&n=='ext'||mat=='yconc'&&(z<.4||abs(x)<15.7&&abs(y)<13.2))return null;   // the window sills are concrete, and so are the walks
  const a=abs(y),s=sign(y),gable=near(abs(x),15.97,.07);
  if(mat=='yroof'){let X=x;for(const c of DOR)if(near(abs(x-c),2.45))X=c+sign(x-c)*2.12;if(near(a,11.62))return[X,s*12.8,14.27];if(a>13.4){const q=eave(a);return near(a,14.72)?[X,s*14.43,z+.174]:[X,s*(a-q),z+.6*q]}return X!=x?[X,y,z]:null}
  if(a>13.3&&z>12.3&&!gable||abs(x)>16.5&&z>12.3&&a>13.3)return[x,s*(a-eave(a)),z+(mat=='ytrim'?rise(a):0)];
  if(a>12.9)  {const d=S;return[x,s*(a-d),gable&&near(z,21.4-.6*a,.05)?z+.6*d:z]}
  if(abs(x)<15.3)return null;
  const d=(x<0?west:east)(y);return[x,y+d,gable&&z>12.5&&near(z,21.4-.6*a,.05)?21.4-.6*abs(y+d):z]}
export function outDepth(T,scene){const M=[];scene.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;let p=o;while(p.parent&&p.parent!==scene)p=p.parent;M.push([p.name.replace(/\.\d+$/,''),o])});const done=new Set();
  for(const[n,o]of M){if(!(BODY.test(n)||FRONT.test(n)||BACK.test(n)||SIDE.test(n)||n=='dor'||n=='paned'))continue;const G=o.geometry,P=G.attributes.position;if(done.has(P))continue;done.add(P);
    const mat=o.material?.name||'',N=new Map();for(let i=0;i<P.count;i++){const q=move(n,mat,P.getX(i),-P.getZ(i),P.getY(i));if(q)N.set(i,q)}if(!N.size)continue;
    const U=G.attributes.uv;if(U&&/^(ybrick|yclapd|yroof|ysold)$/.test(mat)){   // bricks, boards and shingles keep their size: the pattern stays where it is and the edge moves over it
      const ix=G.index,seen=new Set();const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),put=[];for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(!t.some(k=>N.has(k)&&!seen.has(k)))continue;a.fromBufferAttribute(P,t[0]);b.fromBufferAttribute(P,t[1]).sub(a);c.fromBufferAttribute(P,t[2]).sub(a);const bb=b.dot(b),cc=c.dot(c),bc=b.dot(c),D=bb*cc-bc*bc;if(D<1e-5)continue;const u=t.map(k=>[U.getX(k),U.getY(k)]);
        for(const k of t){const q=N.get(k);if(!q||seen.has(k))continue;seen.add(k);p.set(q[0],q[2],-q[1]).sub(a);const pb=p.dot(b),pc=p.dot(c),v=(pb*cc-pc*bc)/D,w=(pc*bb-pb*bc)/D;put.push([k,u[0][0]+v*(u[1][0]-u[0][0])+w*(u[2][0]-u[0][0]),u[0][1]+v*(u[1][1]-u[0][1])+w*(u[2][1]-u[0][1])])}}
      for(const[k,x,y]of put)U.setXY(k,x,y);U.needsUpdate=true}
    for(const[i,q]of N)P.setXYZ(i,q[0],q[2],-q[1]);P.needsUpdate=true;G.computeBoundingBox();G.computeBoundingSphere()}}
