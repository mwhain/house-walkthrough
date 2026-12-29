// First-person walk-through. Units are feet. House axes: x carport to side yard, y road to back yard, z up. Three.js uses y up, so (x,y,z) -> (x,z,-y).
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeYard} from './yard.js?v=b7c3051d';
import {makeProps} from './props.js?v=b7c3051d';
import {makeTV} from './tv.js?v=b7c3051d';
const TVS=makeTV(),tvm=[];
const $=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,z,-y),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const KINDS={thing:'Something goes here',fix:'This is wrong',opening:'Door or window',stairs:'Stairs',finish:'Wall, floor or color',room:'Name this room',photo:'A photo was taken here'};
const ERAS={before:'Before 1971',mine:'1971 to 1990',after:'After 1990',now:'Now'};
let EYE=4.5;try{EYE=clamp(+localStorage.getItem('house-eye')||4.5,2.4,6)}catch{}
const wrap=$('v');let plan,floor='first',tool='walk',notes=new Map(),store=null,edit=null,first=null;
const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.3;r.xr.enabled=true;r.xr.setFramebufferScaleFactor(1);wrap.append(r.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.12,1200),rig=new T.Group();rig.add(cam);S.add(rig);S.background=new T.Color('#dfe9f2');S.fog=new T.FogExp2('#dfe9f2',.0011);
let yaw=0,pitch=0;const pos=new T.Vector2(),keys={};
const size=()=>{r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?82:68;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
const hint=t=>$('hint').textContent=t;
/* ---------- loading ---------- */
async function bytes(u,cb){const q=await fetch(u+'?v=b7c3051d');if(!q.ok)throw new Error(u);const rd=q.body.getReader(),p=[];for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);cb(value.length)}return new Blob(p)}
const tex=async(b,o={})=>{const t=new T.Texture(await createImageBitmap(b,{imageOrientation:o.flip?'flipY':'none'}));t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;Object.assign(t,o.set||{});t.needsUpdate=true;return t};
const solids=[],mirrors=[];
/* ---------- time of day: every surface carries a daytime light map, and a night one that is fetched the first time it is wanted ---------- */
const TOD={day:0,evening:.52,night:1},glow=[],shine=[],dayTint={value:new T.Color(1,1,1)},nightK={value:0},NT={},mix=(a,b,t)=>a+(b-a)*t,step3=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* ---------- years: 1980 comes with the house; another year is fetched the first time it is wanted, and brings its own furniture and light ---------- */
// 1940s: the first front door by the stairs, and a bedroom behind a wall in the living room. The rest is the 1960s house until we know better
let S40=null,L40=null;
async function fetch40(){if(!S40){const m=await(await fetch('meta40.json?v=b7c3051d')).json();hint('Going back to the 1940s.');const[g0,b,bu,bf]=await Promise.all([bytes('house40.glb',()=>{}),bytes('light40-shell.jpg',()=>{}),bytes('light40-up.jpg',()=>{}),bytes('light40-fix.jpg',()=>{})]),g=await new GLTFLoader().parseAsync(await g0.arrayBuffer(),'');L40={k:m,d:await tex(b,WEB),u:await tex(bu,WEB),f:await tex(bf,WEB)};dress(g.scene,{shell:L40.d,up:L40.u,fix:L40.f},{shell:m.light,up:m.lightup,fix:m.lightfix},'40');NK.shell40.value=m.night*Math.PI;NK.up40.value=m.nightup*Math.PI;NK.fix40.value=m.nightfix*Math.PI;g.scene.visible=false;S.add(g.scene);cutDoors(g.scene,'40');S40=g.scene;S40.traverse(o=>{const m=o.isMesh&&o.material;if(m&&m.name=='dkcarp'){m.map=plank();m.color.setRGB(.68,.60,.52);m.roughness=.38;m.needsUpdate=true}});stormDoors(Y)}if(todTo&&!L40.n){L40.n=await tex(await bytes('night40-shell.jpg',()=>{}),WEB);NT.shell40.value=L40.n;NT.up40.value=await tex(await bytes('night40-up.jpg',()=>{}),WEB);NT.fix40.value=await tex(await bytes('night40-fix.jpg',()=>{}),WEB)}}
function seg40(){return[...Y65.meta.first.filter(([a,b,c,d],i)=>i<4||!((b+d)/2<-2.6&&(a+c)/2>-11&&(a+c)/2<15.2&&Math.max(Math.abs(b),Math.abs(d))<12.8)),[5.4,-12.85,5.4,-7.5],[5.8,-12.85,5.8,-7.5],[5.4,-7.5,5.8,-7.5],[5.4,-4.8,5.4,-1.8],[5.8,-4.8,5.8,-1.8],[5.4,-4.8,5.8,-4.8],[9.75,-1.8,9.75,-8.6],[14.55,-1.8,14.55,-8.6],[9.75,-8.6,14.55,-8.6],[5.86,-7.4,8.4,-7.85]]}
// which pieces of the 1960s house show in the years before it
let visK='';
function vis65(){if(!Y65)return;const out=floor=='out',k=year+out+!!S40;if(k==visK)return;visK=k;const e=year=='40',b=year=='40'||year=='50';Y65.scene.traverse(o=>{if(!o.isMesh)return;const g=o.userData.grp,gl=o.material.opacity==.10;o.visible=!(e&&(g=='liv'||g=='shell'||g=='up'||g=='fix'||g=='face'||gl)||b&&out&&(g=='up'||gl))});if(S40){S40.visible=e;S40.traverse(o=>{if(o.isMesh&&(o.material.opacity==.10||o.userData.grp=='up'))o.visible=!out})}}
const doorM=[];let ajar=0,lavM=[],year='80',Y65=null,BASE=null;const HG={},knockMs=[],DAY={},NITE={'80':{},'88':{},'75':{},'65':{}},NK={},lit={shell:[],liv:[]},era80=[];
// years that share the 1980 house but bring their own living room, bedroom, kitchen table and light
const MOD={},ALT=['75','88'],alt=y=>ALT.includes(y);
const ERA3=['liv','bed','tbl'];
async function fetchMod(y){const m=await(await fetch(`meta${y}.json?v=b7c3051d`)).json();let got=0;const cb=n=>{got+=n;hint((y=='88'?'Bringing in 1988: ':'Bringing in the 1970s: ')+Math.min(99,Math.round(got/m.total*100))+'%')};
  const[glb,a,b,c,d]=await Promise.all([`house${y}.glb`,...['shell','liv','bed','tbl'].map(n=>`light${y}-${n}.jpg`)].map(u=>bytes(u,cb))),o={set:{channel:1,generateMipmaps:false,minFilter:T.LinearFilter}};const L={shell:await tex(a,o),liv:await tex(b,o),bed:await tex(c,o),tbl:await tex(d,o)};
  const g=await new GLTFLoader().parseAsync(await glb.arrayBuffer(),'');dress(g.scene,{liv:L.liv,bed:L.bed,tbl:L.tbl},m.light,y);for(const n of ERA3)NK[n+y].value=m.night[n]*Math.PI;g.scene.visible=false;S.add(g.scene);makeRoom(g.scene);return MOD[y]={meta:m,L,scene:g.scene}}
// the 1960s are a whole house of their own: other walls, floors, kitchen and furniture
const WEB={set:{channel:1,generateMipmaps:false,minFilter:T.LinearFilter}},hang=(root,tag)=>{const d=root.getObjectByName('cdoor');if(!d||!plan.door)return;const h=new T.Group();h.position.copy(V(plan.door[0],plan.door[1],0));S.add(h);h.updateMatrixWorld();h.attach(d);HG[tag]=h;PR?.calendar(h)};
async function fetch65(){const m=await(await fetch('meta65.json?v=b7c3051d')).json(),names=Object.keys(m.light);let got=0;const cb=n=>{got+=n;hint('Going back to the 1960s: '+Math.min(99,Math.round(got/m.total*100))+'%')};
  const[glb,...lm]=await Promise.all(['house65.glb',...names.map(n=>`light65-${n}.jpg`)].map(u=>bytes(u,cb))),L={};for(let i=0;i<names.length;i++)L[names[i]]=await tex(lm[i],WEB);
  const g=await new GLTFLoader().parseAsync(await glb.arrayBuffer(),'');dress(g.scene,L,m.light,'65');for(const n of names)NK[n+'65'].value=(m.night[n]||0)*Math.PI;for(const q of m.mirrors)glassy(q,'first','65');g.scene.visible=false;S.add(g.scene);cutDoors(g.scene);makeBath(g.scene,'65');hang(g.scene,'65');Y65={meta:m,L,scene:g.scene};stormDoors(Y);return Y65}
// 1950s: rose paint over plaster and bare hardwood, from the Christmas slides
const W50=[];let boards=null;
function plank(){if(boards)return boards;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let q=9;const rn=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<8;i++){let y=-rn()*400;while(y<512){const h=330+rn()*300,l=.82+rn()*.3;x.fillStyle=`rgb(${168*l|0},${112*l|0},${64*l|0})`;x.fillRect(i*64,y,64,h);x.globalAlpha=.10;for(let k=0;k<26;k++){x.fillStyle=rn()<.6?'#4a2810':'#e0a868';x.fillRect(i*64+rn()*62,y+rn()*h*.6,1+rn()*1.6,h*.4*rn()+20)}x.globalAlpha=1;x.fillStyle='rgba(40,20,8,.55)';x.fillRect(i*64,y+h-1.5,64,1.5);y+=h}x.fillStyle='rgba(40,20,8,.6)';x.fillRect(i*64,0,1.6,512)}boards=new T.CanvasTexture(c);boards.colorSpace=T.SRGBColorSpace;boards.wrapS=boards.wrapT=T.RepeatWrapping;boards.anisotropy=8;return boards}
function paint50(){if(!Y65)return;if(!W50.length)Y65.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,g=o.userData.grp;if(m.name=='wp60')W50.push([m,m.map,m.color.clone(),'wall',m.roughness]);if(m.name=='dkcarp'&&g=='shell')W50.push([m,m.map,m.color.clone(),'floor',m.roughness])});const on=year=='50';
  for(const[m,map,col,k,ro]of W50){const M=on?(k=='wall'?null:plank()):map;if(m.map!=M){m.map=M;m.needsUpdate=true}if(on&&k=='wall')m.color.setRGB(.55,.30,.255);else if(on)m.color.setRGB(.68,.60,.52);else m.color.copy(col);m.roughness=on&&k=='floor'?.38:ro}}
function apply(){paint50();kitchen60();TVS.mode(Y6()?'bw':'col');PR?.set(year);const old=Y6()&&!!Y65;visK='';vis65();if(BASE)BASE.visible=!old;if(HG['80'])HG['80'].visible=!old;if(HG['65'])HG['65'].visible=old;if(Y65)Y65.scene.visible=old;const e=alt(year)&&MOD[year];for(const m of lavM)m.color.set(year=='88'?'#d3bfe2':'#ffffff');for(const o of era80)o.visible=!e;for(const y of ALT)if(MOD[y])MOD[y].scene.visible=e==MOD[y];paint75();clear();
  for(const m of lit.shell){m.lightMap=e?e.L.shell:DAY.shell;m.lightMapIntensity=(e?e.meta.light.shell:META.light.shell)*Math.PI}
  if(NT.shell){NT.shell.value=NITE[e?year:'80'].shell||NT.shell.none;NK.shell.value=((e?e.meta.night.shell:META.night.shell)||0)*Math.PI}
  for(const y of ALT)for(const n of ERA3)if(NT[n+y])NT[n+y].value=NITE[y][n]||NT[n+y].none;light(tod)}
const Y6=()=>year=='65'||year=='40'||year=='50';
let PR=null;
const YN={'40':'The 1940s','50':'The 1950s','65':'The 1960s','75':'The 1970s','80':'1980','88':'1988'};
// 1970s paint: pale yellow in the living room, light blue in the small bedroom
let P75=null;// kitchen floor: the blue carpet from the 1960s stayed down until the middle of the 1980s, then the dark one in the tape and the print
let KF=null,KQ=null,KG=null;async function kitchenFloor(){try{const[a,b]=await Promise.all(['kblue.jpg','kdark.jpg'].map(async n=>tex(await bytes(n,()=>{}))));for(const t of[a,b]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);t.needsUpdate=true}const c=a.clone();c.repeat.set(1,1);c.needsUpdate=true;KG=[a,b,c];paint75();kitchen60()}catch(e){console.error(e)}}
function kitchen60(){if(!KG||!Y65)return;if(!KQ){KQ=[];Y65.scene.traverse(o=>{if(o.isMesh&&o.material.name=='kfl60')KQ.push([o.material,o.material.map,o.material.color.clone(),o.material.roughness])})}for(const[m,map,c,ro]of KQ){const g=year=='65',M=g?KG[2]:map;if(m.map!=M){m.map=M;m.needsUpdate=true}if(g){m.color.setRGB(1,1,1);m.roughness=.95}else{m.color.copy(c);m.roughness=ro}}}
function paint75(){KF??=lit.shell.filter(m=>m.name=='floor').map(m=>[m,m.map,m.color.clone(),m.roughness]);if(KG)for(const[m]of KF){const M=KG[year=='88'?1:0];if(m.map!=M){m.map=M;m.needsUpdate=true}m.color.setRGB(1,1,1);m.roughness=.95}
  P75??=lit.shell.filter(m=>m.name=='plaster'||m.name=='tan').map(m=>[m,m.color.clone()]);for(const[m,c]of P75)if(year=='75')m.name=='tan'?m.color.setRGB(.47,.60,.72):m.color.setRGB(c.r,c.g*.93,c.b*.70);else m.color.copy(c)}
// Christmas: put up over the finished rooms when it is winter, a different one for each year
let XM=null,xmP=null,xmOn=true;try{xmOn=localStorage.getItem('house-xmas')!='0'}catch{}
async function deck(){const want=season=='winter'&&xmOn;$('xm').hidden=season!='winter';$('xm').firstChild.setAttribute('aria-pressed',xmOn);if(!XM){if(!want)return;hint('Putting up the decorations.');try{XM=await(xmP??=import('./xmas.js?v=b7c3051d').then(m=>m.makeXmas({S,V,env,nightK,dayTint,shine:META.pano})))}catch(e){console.error(e);xmP=null;return hint('The decorations didn’t load. Try again.')}}
  const d=XM.set(season=='winter'&&xmOn?year:null,floor,Y?Y.ground:null);if(d){const q=swing.find(s=>s.p==PORT[year=='40'?3:1]&&s.g.parent==(year=='40'?S40:Y6()?Y65?.scene:BASE));if(q){const e=q.g.rotation.y;q.g.rotation.y=0;q.g.updateWorldMatrix(true,false);q.g.attach(d);q.g.rotation.y=e}}clear()}
// the lamp table and the heater in the corner made way for the tree, so they are cut loose from the rest of the furniture
/* ---------- the switch by the kitchen door ---------- */
const flood={value:0};let floodOn=true;const SW=[-15.33,4.543,6.877],atSwitch=()=>floor=='first'&&year!='40'&&Math.hypot(pos.x-SW[0],pos.y-SW[1])<5.2;
function flip2(){floodOn=!floodOn;PR?.lever(floodOn);if(!Y)loadYard();hint(floodOn?(todTo>.5?'The floodlight out back is on. Look out the kitchen window.':'The floodlight out back is on. You’ll see it at night.'):'The floodlight out back is off.')}
const aside=[],bath=[];function clear(){for(const m of aside)m.visible=!XM?.on&&(!!m.userData.yr||year=='80');for(const m of bath)m.visible=year=='88'}
// cut out of some meshes everything that lies inside a region, so it can be hidden by itself
function cutLoose(root,which,inside){root.updateMatrixWorld(true);const v=new T.Vector3(),ms=[],out=[];root.traverse(o=>{if(o.isMesh&&which(o))ms.push(o)});for(const o of ms){const G=o.geometry,ix=G.index,P=G.attributes.position;if(!ix)continue;const ok=new Uint8Array(P.count);let n=0;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(inside(v.x,-v.z,v.y)){ok[i]=1;n++}}if(!n)continue;const A=[],B=[];for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];(ok[t[0]]&&ok[t[1]]&&ok[t[2]]?A:B).push(...t)}if(!A.length)continue;const G2=new T.BufferGeometry();for(const k in G.attributes)G2.setAttribute(k,G.attributes[k]);G2.setIndex(A);G.setIndex(B);const m=new T.Mesh(G2,o.material);m.renderOrder=o.renderOrder;m.userData={...o.userData};o.parent.add(m);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);if(solids.includes(o))solids.push(m);out.push(m)}return out}
function makeRoom(root){aside.push(...cutLoose(root,o=>/^livt?$/.test(o.userData.grp)&&!/^(gf|gdrape|lace|drp|shadecloth)/.test(o.material.name),(x,y,z)=>x>13.62&&x<15.22&&y>-6.1&&y<-3.42&&z>plan.FZ-.02&&z<9))}
// before the bathroom was redone in the 1980s it was only a tub: no sliding doors, no shower
function makeBath(root,yr=''){const b=[-.98,5.2],q=cutLoose(root,o=>/^(chrome|glass|sglass)$/.test(o.material.name)||o.userData.grp=='glass',(x,y,z)=>x>b[0]&&x<b[1]&&(y>10.2&&y<10.62&&z>plan.FZ+1.46||x>b[1]-1.1&&y>10.6&&y<12.6&&z>plan.FZ+5.8));if(!yr)return bath.push(...q);for(const m of q){m.removeFromParent();const i=solids.indexOf(m);if(i>=0)solids.splice(i,1)}}
let season='summer',cars=true;
async function setSeason(k){const mark=k=>{for(const b of $('sea').children)b.setAttribute('aria-pressed',b.dataset.s==k)};mark(k);const was=season;season=k;try{if(Y)await Y.season(k)}catch(e){console.error(e);season=was;mark(was);return hint('That season didn’t load. Try again.')}if(k!=season)return;PR?.season(k);await deck();hint(k=='winter'?(xmOn?'Winter, at Christmas. Press Christmas to take the decorations down.':'Winter. Snow on everything, the driveway plowed.'):k=='fall'?'Fall. The leaves are turning and coming down.':'Summer.')}
async function setYear(y){const mark=k=>{for(const b of $('yrs').children)b.setAttribute('aria-pressed',b.dataset.y==k)};mark(y);
  if(y!='80'){try{if(alt(y))MOD[y]||await fetchMod(y);else{Y65||await fetch65();if(y=='40')await fetch40()}if(todTo){if(alt(y))await fetchNight('80');await fetchNight(y)}}catch(e){console.error(e);mark(year);return hint(YN[y]+' didn’t load. Try again.')}if($('yrs').querySelector('[aria-pressed=true]').dataset.y!=y)return}
  else if(todTo&&!NITE['80'].shell){try{await fetchNight('80')}catch{mark(year);return hint('The night lighting didn’t load. Try again.')}}
  if(Y)try{await Y.set(y)}catch(e){console.error(e)}year=y;apply();show();await deck();hint(y=='75'?'The 1970s, mostly from prints dated 1971 and 1973. The red chair, the pipe table and the pole lamp come straight from them.':y=='88'?'1988. The living room, your bedroom, the kitchen table and the lavender room upstairs have changed.':y=='40'?'The 1940s, with the first front door by the stairs and the bedroom wall. Wallpaper, floors and kitchen are still from the 1960s.':y=='50'?'The 1950s, from the slides: rose walls, bare hardwood, the big house next door half built. The furniture is still from the 1960s.':y=='65'?'The 1960s, from the home movies. The bedrooms are empty until we know what was in them.':'The house about 1980.')}
let tod=0,todTo=0,META=null,skyM=null,skyO=null;const skyC=[[0,1.35,1.4,1.4],[.45,1.15,.62,.42],[.62,.30,.20,.30],[1,.014,.022,.05]];
const blank=()=>{const t=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);t.needsUpdate=true;return t};
function light(t){tod=t;const d=Math.pow(1-t,1.6),e=Math.sin(Math.PI*clamp(t*1.15,0,1));dayTint.value.setRGB(d,d*mix(1,.70,e),d*mix(1,.52,e));nightK.value=step3(.12,.62,t);
  for(const[m,a,b]of glow)m.emissiveIntensity=mix(a,b,nightK.value);for(const[m,a]of shine)m.envMapIntensity=a*mix(1,.10,t);
  let i=1;while(i<3&&t>skyC[i][0])i++;const A=skyC[i-1],B=skyC[i],k=(t-A[0])/(B[0]-A[0]);skyM?.color.setRGB(mix(A[1],B[1],k),mix(A[2],B[2],k),mix(A[3],B[3],k));r.toneMappingExposure=mix(1.3,1.75,t);Y?.light(t)}
const NL={};
function fetchNight(y){if(y=='40'||y=='50')y='65';return NL[y]??=(async()=>{const m={'80':META,'65':Y65?.meta}[y]||MOD[y]?.meta,tag=y=='80'?'':y;let got=0;await Promise.all(Object.keys(m.night).map(async n=>{const b=await bytes(`night${tag}-${n}.jpg`,q=>{got+=q;hint('Turning on the lamps: '+Math.min(99,Math.round(got/m.nightTotal*100))+'%')});const t=await tex(b,{set:{channel:1,generateMipmaps:false,minFilter:T.LinearFilter}});NITE[y][n]=t;if(y=='65')NT[n+'65'].value=t;else if(y=='80'&&n!='shell')NT[n].value=t}));apply()})().catch(e=>{delete NL[y];throw e})}
async function setTime(k){for(const b of $('tod').children)b.setAttribute('aria-pressed',b.dataset.k==k);const want=TOD[k];if(want){try{if(!Y6())await fetchNight('80');if(year!='80')await fetchNight(year);if(year=='40'){todTo=want;await fetch40()}await Y?.dusk()}catch{for(const b of $('tod').children)b.setAttribute('aria-pressed',b.dataset.k=='day');todTo=0;return hint('The night lighting didn’t load. Try again.')}if($('tod').querySelector('[aria-pressed=true]').dataset.k!=k)return;hint({evening:'Early evening. The lamps are on.',night:'Night. Only the lamps and the television.'}[k])}else hint('Daytime.');todTo=want}
let env=null;
function glassy(q,fl,yr=''){const m=new Reflector(new T.PlaneGeometry(q.w,q.h),{textureWidth:1024,textureHeight:Math.min(2048,Math.round(1024*q.h/q.w)),clipBias:.002,color:0x7c7f7e,multisample:4});m.position.copy(V(...q.p));m.lookAt(m.position.clone().add(V(...q.n)));m.updateMatrixWorld();m.userData={fl,old:yr=='65'};S.add(m);mirrors.push(m)}
function nightMix(m,nt,nk){m.onBeforeCompile=s=>{s.uniforms.nightMap=nt;s.uniforms.nightScale=nk;s.uniforms.nightK=nightK;s.uniforms.dayTint=dayTint;s.fragmentShader='uniform sampler2D nightMap;uniform float nightScale,nightK;uniform vec3 dayTint;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\([^;]*;/,'').replace('lightMapTexel.rgb * lightMapIntensity;','lightMapTexel.rgb * lightMapIntensity * dayTint + texture2D( nightMap, vLightMapUv ).rgb * nightScale * nightK;'))}}
// the outside doors are part of the walls, so cut each one loose and hang it on its hinge
const swing=[];
function cutDoors(root,tag){root.updateMatrixWorld(true);const DD=[[PORT[0],[-15.8,-15.0],[.43,3.57],3.27,[-15.6,.44],-1.62],[PORT[0],[-15.96,-15.8],[.419,3.581],3.27,[-15.9,.44],1.75],[PORT[1],[-1.101,1.901],[-13.3,-12.55],3.27,[1.88,-13.05],-1.55],[PORT[3],[-14.901,-12.199],[-13.3,-12.55],3.27,[-12.22,-13.05],-1.55],[PORT[2],[8.599,11.201],[12.5,13.3],-4.99,[11.18,13.1],1.5]];const ms=[];root.traverse(o=>{if(o.isMesh)ms.push(o)});const v=new T.Vector3();
  for(const[p,X,Yr,z0,h,a]of DD){if((p==PORT[3])!=(tag=='40')&&(p==PORT[3]||p==PORT[1]))continue;const g=new T.Group();g.position.copy(V(h[0],h[1],0));root.add(g);g.updateMatrixWorld();for(const o of ms){const G=o.geometry,ix=G.index,P=G.attributes.position;if(!ix)continue;G.boundingBox||G.computeBoundingBox();const ok=new Uint8Array(P.count);let n=0;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.x>X[0]&&v.x<X[1]&&-v.z>Yr[0]&&-v.z<Yr[1]&&v.y>z0&&v.y<z0+7.2){ok[i]=1;n++}}if(n<3)continue;const A=[],B=[];for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];(ok[t[0]]&&ok[t[1]]&&ok[t[2]]?A:B).push(...t)}if(!A.length)continue;
      const G2=new T.BufferGeometry();for(const k in G.attributes)G2.setAttribute(k,G.attributes[k]);G2.setIndex(A);G.setIndex(B);const m=new T.Mesh(G2,o.material);m.renderOrder=o.renderOrder;m.userData={...o.userData};m.applyMatrix4(o.matrixWorld);root.add(m);m.updateMatrixWorld();g.attach(m);if(solids.includes(o))solids.push(m);if(era80.includes(o))era80.push(m)}const dim=[];if(p==PORT[0])g.traverse(o=>{if(!o.isMesh||!o.material.lightMap)return;const m=o.material,c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.lightMap=m.lightMap;o.material=c;dim.push([c,c.lightMapIntensity,c.color.clone()])});swing.push({g,p,a,k:0,dim})}}
function dress(root,L,K,tag){
  root.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&!(p.name in L)&&!['glass','tiny','livt'].includes(p.name))p=p.parent;const grp=p?.name||'tiny',m=o.material=o.material.clone();m.side=T.DoubleSide;m.envMap=env;m.envMapIntensity=META.pano;if(m.map)m.map.anisotropy=8;
    if(L[grp]){const key=grp+tag,none=NT[key]?.none||blank(),nt=NT[key]??={value:none,none},nk=NK[key]??={value:((tag?0:META.night?.[grp])||0)*Math.PI};if(grp=='shell'&&tag!='65'&&tag!='40')lit.shell.push(m);if(grp=='cdoor')doorM.push([m,K.cdoor]);m.lightMap=L[grp];m.lightMapIntensity=K[grp]*Math.PI;
      // the baked light already holds the bounce, so the room reflection only adds shine
      nightMix(m,nt,nk)}
    if(grp=='glass'){m.transparent=true;m.opacity=.10;m.depthWrite=false;m.roughness=.03}
    if(m.name=='gdrape')m.color.multiplyScalar(1.9);if(m.name=='lav')lavM.push(m);if(m.name=='fridge')m.color.set(tag=='65'?'#e6e3d8':'#5a3922');if(m.name=='knock'){m.map=m.map.clone();m.map.wrapS=T.RepeatWrapping;m.map.needsUpdate=true;knockMs.push(m)}
    if(m.name=='lace'){m.transparent=true;m.opacity=.80;m.depthWrite=false;m.envMapIntensity=0;o.renderOrder=1}
    // things that give off light: [color, by day, by night]
    if(m.name=='screen6')m.name='tv';const G={shade:['#ffdca8',.85,1.0],crown:['#ffdca8',0,.45],crt:['#fff',.8,1.0],pc:['#fff',.8,1.0],clk:['#fff',.9,1.0],tv:['#fff',.80,1.1],glowb:['#ffc070',.9,1.5],glowb60:['#ffe6c4',.75,1.05],lampsh:['#ffc98a',0,.85],tubes:['#fffbe8',2.2,2.2],nlamp:['#ffd49a',0,1.7],vtube:['#f2f7ff',1.5,0],bankg:['#1fa030',.05,1.1],crad:['#fff',.9,1.0],burl:['#d8a060',.35,.05],holes:['#dfeaff',.8,1.3],diffu:['#ffe2b8',.7,1.2]}[m.name];
    if(G){if(m.map&&m.name!='crown')m.emissiveMap=m.map;if(m.name=='tv'){TVS.fit(o);tvm.push(o);m.map=null;m.emissiveMap=TVS.tex;m.color.set('#0b0d0d');m.roughness=.12}m.emissive=new T.Color(G[0]);m.emissiveIntensity=G[1];glow.push([m,G[1],G[2]])}
    shine.push([m,m.name=='lace'?0:META.pano]);
    if(grp!='glass'){o.userData.grp=grp;o.userData.yr=tag;solids.push(o);if(!tag&&(ERA3.includes(grp)||grp=='livt'))era80.push(o)}});
}
async function boot(){
  const meta=await(await fetch('meta.json?v=b7c3051d')).json();META=meta;plan=meta.plan;let got=0;const cb=n=>{got+=n;$('bar').firstChild.style.width=Math.min(100,got/meta.total*100)+'%'};
  const names=['shell','cab','furn','up','down','fix','bed','base','liv','cdoor','mom','tbl'],[glb,pano,out,...lm]=await Promise.all(['house.glb','pano.jpg','outside.jpg',...names.map(n=>`light-${n}.jpg`)].map(u=>bytes(u,cb)));
  $('lt').textContent='Opening the door';
  const pt=await tex(pano,{set:{mapping:T.EquirectangularReflectionMapping}}),pm=new T.PMREMGenerator(r),e0=pm.fromEquirectangular(pt).texture;env=e0;
  const L={};for(let i=0;i<names.length;i++){L[names[i]]=await tex(lm[i],{set:{channel:1,generateMipmaps:false,minFilter:T.LinearFilter}})}
  const g=await new GLTFLoader().parseAsync(await glb.arrayBuffer(),'');
  dress(g.scene,L,meta.light,'');Object.assign(DAY,L);
  S.add(g.scene);BASE=g.scene;cutDoors(g.scene);makeRoom(g.scene);makeBath(g.scene);
  // the cellar door hangs on its hinge, so it can swing
  hang(g.scene,'80');
  // real mirrors: each one redraws the room from behind the glass, only while you are close enough to see it
  for(const y of['','65'])glassy({p:[-15.27,4.9,7.84],n:[1,0,0],w:1.66,h:1.2},'first',y);   // the long mirror over the kitchen tile
  for(const q of plan.mirrors||[])glassy(q,'first');for(const q of plan.mirrorsUp||[])glassy(q,'up');
  // yard and trees beyond the glass, bright as they look from indoors
  const ot=await tex(out,{flip:false,set:{wrapS:T.RepeatWrapping}});ot.repeat.set(2,1);const sky=new T.Mesh(new T.CylinderGeometry(120,120,150,48,1,true),new T.MeshBasicMaterial({map:ot,side:T.BackSide,color:new T.Color(1.35,1.4,1.4)}));skyM=sky.material;skyO=sky;sky.position.y=-8;sky.scale.y=-1;S.add(sky);
  PR=makeProps({S,V,nightK,solids,sprite(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,150,60,1)');q.addColorStop(.4,'rgba(255,110,40,.3)');q.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false,transparent:true})}});PR.set(year);PR.season(season);for(const h of Object.values(HG))PR.calendar(h);kitchenFloor();
  start('first');$('load').remove();hint(coarse?'Drag to look around. Use the circle to walk.':'Click the room, then move the mouse to look. Walk with W A S D or the arrow keys.');r.setAnimationLoop(tick);connect();setTimeout(()=>loadYard().catch(()=>{}),1200)}
// the outside doors get their outer face once the yard is here, in each year's copy of the house
function stormDoors(y){if(!y)return;for(const[n,q]of[['dfront',PORT[1]],['dback',PORT[2]],['df40',PORT[3]]])for(const d of swing)if(d.p==q&&!d.face){d.face=true;const e=d.g.rotation.y;d.g.rotation.y=0;d.g.updateWorldMatrix(true,false);for(const o of y.parts[n]||[]){const m=o.clone();m.visible=true;m.userData={...o.userData,grp:'face'};S.add(m);m.matrix.copy(o.matrixWorld);m.matrix.decompose(m.position,m.quaternion,m.scale);m.matrixAutoUpdate=true;m.updateMatrixWorld();d.g.attach(m)}d.g.rotation.y=e;for(const o of y.parts[n]||[])o.visible=false}}
let Y=null,yardP=null;
function loadYard(){return yardP??=(async()=>{const y=await makeYard({flood,S,V,bytes,tex,nightMix,dayTint,nightK,env,r,solids,blank,small:coarse,outside:()=>floor=='out',progress:n=>{if($('floors').querySelector('[data-f=out]').classList.contains('wait'))hint('Bringing in the yard: '+n+'%')}});await y.set(year);if(season!='summer')await y.season(season);y.cars(cars);if(todTo)await y.dusk();stormDoors(y);Y=y;if(skyO)skyO.visible=false;y.light(tod);show();if(XM?.on)deck();return y})().catch(e=>{console.error(e);yardP=null;hint('The yard didn’t load. Press Outside to try again.');throw e})}
const coarse=matchMedia('(pointer:coarse)').matches;
const START={out:[-10,-47,-1,0,.02],first:[-3.4,1.7,-9.6,8.4],up:[-4,3.2,-13,-4],down:[5,-3,-12,-5]};
const fz=()=>floor=='out'?feet():({first:plan.FZ,up:plan.UF,down:plan.BF})[floor];
const setFloor=f=>{floor=f;first=null;for(const b of $('floors').children)b.setAttribute('aria-pressed',b.dataset.f==f);show()};
function start(f,at){if(f=='out'&&!Y){hint('Bringing in the yard.');loadYard().then(()=>start(f,at)).catch(()=>{});return}lane=null;floor=f;outZ=null;first=null;for(const b of $('floors').children)b.setAttribute('aria-pressed',b.dataset.f==f);const s=at||START[f];pos.set(s[0],s[1]);yaw=Math.atan2(-(s[2]-s[0]),(s[3]-s[1]));pitch=s[4]??-.12;show()}
/* ---------- walking ---------- */
const segs=()=>floor=='out'?Y.segs():[...(floor=='first'&&alt(year)&&MOD[year]?MOD[year].meta.first:year=='40'&&Y65&&floor=='first'?seg40():Y6()&&Y65?.meta[floor]||plan[floor]),...[...notes.values()].filter(n=>n.kind=='wall'&&n.floor==floor&&!n.done).map(n=>[n.a[0],n.a[1],n.b[0],n.b[1]])];
// doors to the outside: [floor, axis, wall line, way out, middle of the door, half width, wall number in the plan]
const PORT=[{f:'first',ax:'x',at:-15.35,s:-1,c:2,w:1.5,i:3},{f:'first',ax:'y',at:-12.85,s:-1,c:.4,w:1.4,i:0},{f:'down',ax:'y',at:12.85,s:1,c:9.9,w:1.25,i:2},{f:'first',ax:'y',at:-12.85,s:-1,c:-13.55,w:1.35,i:0,yr:'40'}];
const usable=q=>q.yr?year==q.yr:!(year=='40'&&q==PORT[1]);
const port=(p,f)=>Y&&PORT.find(q=>q.f==f&&usable(q)&&Math.abs((q.ax=='x'?p.y:p.x)-q.c)<q.w-.45&&(p[q.ax]-q.at)*q.s>-1.2);
let seat=null;const sitB=document.createElement('button');sitB.id='sit';sitB.textContent='Sit down';sitB.hidden=true;document.body.append(sitB);
function nearSeat(){return Y&&floor=='out'?Y.seats().map(s=>[Math.hypot(s.x-pos.x,s.y-pos.y),s]).filter(a=>a[0]<4.2).sort((a,b)=>a[0]-b[0])[0]?.[1]:null}
function sit(){if(seat){pos.x=seat.back[0];pos.y=seat.back[1];seat=null;return}const s=nearSeat();if(!s)return;seat={...s,back:[pos.x,pos.y]};pos.x=s.x;pos.y=s.y;yaw=s.yaw;pitch=0}
sitB.onclick=()=>{sit();sitB.blur()};addEventListener('keydown',e=>{if(e.code=='KeyX'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))sit()});
function pass(){if(!Y||lane)return;if(floor=='out'){for(const q of PORT){if(!usable(q))continue;const d=(pos[q.ax]-q.at)*q.s,l=(q.ax=='x'?pos.y:pos.x)-q.c;if(d<.55&&d>-2.5&&Math.abs(l)<q.w&&Math.abs((outZ??0)-lev(q.f))<2){setFloor(q.f);return}}}else{const q=port(pos,floor);if(q&&(pos[q.ax]-q.at)*q.s>.75){outZ=lev(floor);setFloor('out')}}}
let outZ=null;
function push(p){const R=.55,q0=floor=='out'?null:port(p,floor);if(q0){const l=q0.ax=='x'?'y':'x';p[l]=clamp(p[l],q0.c-q0.w+.55,q0.c+q0.w-.55)}for(let k=0;k<2;k++){let si=-1;for(const[a,b,c,d]of segs()){si++;if(q0&&si==q0.i)continue;const x=c-a,y=d-b,t=clamp(((p.x-a)*x+(p.y-b)*y)/(x*x+y*y||1),0,1),ex=p.x-a-x*t,ey=p.y-b-y*t,l=Math.hypot(ex,ey);if(l<R&&l>1e-4){p.x+=ex/l*(R-l);p.y+=ey/l*(R-l)}}
  if(floor=='first'||floor=='out')for(const[x,y,q]of floor=='out'?Y.circ():XM?[...plan.round,...XM.round()]:plan.round){const ex=p.x-x,ey=p.y-y,l=Math.hypot(ex,ey);if(l<q+.45){p.x=x+ex/l*(q+.45);p.y=y+ey/l*(q+.45)}}}
  if(floor=='out'){p.x=clamp(p.x,-57,62);p.y=clamp(p.y,-64,302);return}
  if(!(q0&&q0.ax=='x'))p.x=clamp(p.x,plan.X0+.7,plan.X1-.7);if(!(q0&&q0.ax=='y'))p.y=clamp(p.y,plan.Y0+.7,plan.Y1-.7)}
let mv=[0,0],last=0;
function go(f,s,dt,h){const n=Math.hypot(f,s);if(!n)return;const v=4.6*(keys.ShiftLeft?1.9:1)*dt/Math.max(1,n);let dx=(-Math.sin(h)*f+Math.cos(h)*s)*v,dy=(Math.cos(h)*f+Math.sin(h)*s)*v;for(let i=0;i<3;i++){const px=pos.x,py=pos.y;pos.x+=dx/3;pos.y+=dy/3;lane?climb():step1(px,py)}}
function step1(px,py){push(pos);if(floor=='out'){const z=Y.level(pos.x,pos.y,outZ??Y.ground(pos.x,pos.y));if(outZ!=null&&outZ-z>1.9){pos.x=px;pos.y=py}else outZ=z}else board(py);pass()}
/* stairs: stepping past either end puts you on a flight, and it carries you to the next floor */
let lane=null,camY=null;const FLIGHT={main:['first','up'],cellar:['down','first']},lev=f=>({first:plan.FZ,up:plan.UF,down:plan.BF})[f];
function board(py){const t=plan.stair;if(!t||pos.x>t.x1-.2)return;const y=pos.y;if(floor=='first'&&py<t.y0&&y>=t.y0||floor=='up'&&py>t.y1&&y<=t.y1)lane='main';else if(floor=='first'&&py>t.y1&&y<=t.y1||floor=='down'&&py<t.y0&&y>=t.y0)lane='cellar'}
function climb(){const t=plan.stair,f=FLIGHT[lane];pos.x=clamp(pos.x,t.x0+.6,t.x1-.55);if(pos.y<t.y0){lane=null;if(floor!=f[0])setFloor(f[0])}else if(pos.y>t.y1){lane=null;if(floor!=f[1])setFloor(f[1])}}
function feet(){if(floor=='out')return outZ??(outZ=Y.level(pos.x,pos.y,99));if(!lane)return lev(floor);const t=plan.stair,f=FLIGHT[lane],k=clamp((pos.y-t.y0)/(t.y1-t.y0),0,1);return lev(f[0])+(lev(f[1])-lev(f[0]))*k}
function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;edge(dt);
  if(r.xr.isPresenting)xr(dt);else{const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-mv[1],s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+mv[0];yaw+=((keys.ArrowLeft||keys.KeyQ?1:0)-(keys.ArrowRight||keys.KeyE?1:0))*1.9*dt;if(seat&&(Math.abs(f)+Math.abs(s)>.3||floor!='out'))sit();if(!seat)go(f,s,dt,yaw);{const n=!!(seat||nearSeat());if(sitB.hidden==n)sitB.hidden=!n;const t=seat?'Stand up':'Sit down';if(sitB.textContent!=t)sitB.textContent=t}rig.position.set(0,0,0);rig.rotation.y=0;const ty=seat?seat.eye:feet()+EYE;camY=camY==null||Math.abs(ty-camY)>3?ty:camY+(ty-camY)*Math.min(1,dt*14);cam.position.copy(V(pos.x,pos.y,camY));cam.rotation.set(pitch,yaw,0,'YXZ')}
  if(tod!=todTo)light(Math.abs(todTo-tod)<.004?todTo:tod+Math.sign(todTo-tod)*Math.min(Math.abs(todTo-tod),dt/2.6));
  if(HG['80']){const near=(floor=='first'||lane=='cellar')&&Math.hypot(pos.x-plan.door[2],pos.y-plan.door[1])<(ajar>.02?4.2:3.2);ajar=clamp(ajar+(near?1:-1)*dt/.75,0,1);const e=ajar*ajar*(3-2*ajar),k=(1+3.6*e)*Math.PI;for(const h of Object.values(HG))h.rotation.y=-3.0*e;
    // its back was lit by the dark stairwell, so brighten it as it swings into the kitchen
    for(const[m,a]of doorM)m.lightMapIntensity=a*k;NK.cdoor.value=(META.night.cdoor||0)*k;if(Y65)NK.cdoor65.value=(Y65.meta.night.cdoor||0)*k}
  vis65();if(floor!='out')TVS.tick(t);{const f=(floodOn&&year!="40"?1:0)*nightK.value,o=flood.value;if(Math.abs(f-o)>.001){flood.value=Math.abs(f-o)<.04?f:o+(f-o)*.35;Y?.relight?.()}}PR?.tick(t,floor=='first',floor);XM?.tick(t);
  Y?.tick(pos.x,pos.y);for(const d of swing){const q=d.p,on=!seat&&Y&&(floor=='out'||floor==q.f)&&Math.hypot(pos[q.ax]-q.at,(q.ax=='x'?pos.y:pos.x)-q.c)<(d.k>.02?5.2:3.9)&&(floor=='out'?Math.abs((outZ??0)-lev(q.f))<3:true);d.k=clamp(d.k+(on?1:-1)*dt/.8,0,1);const e=d.k*d.k*(3-2*d.k);d.g.rotation.y=d.a*e;const o=floor=='out';if(d.o!=o){d.o=o;for(const[m,i,c]of d.dim){m.lightMapIntensity=i*(o?.34:1);m.color.copy(c);if(o)m.color.multiply(new T.Color(.80,1,.88))}}}
  // the picture by the stairs has two views in it, and which one you see depends on where you stand
  if(floor=='first')for(const m of knockMs)m.map.offset.x=Math.sin(Math.atan2(pos.y+11.1,pos.x-plan.X0+.2)*26)>0?.5:0;
  for(const m of mirrors)m.visible=!lane&&floor==m.userData.fl&&m.userData.old==Y6()&&Math.hypot(m.position.x-pos.x,-m.position.z-pos.y)<15;
  r.render(S,cam);if(!r.xr.isPresenting)labels()}
/* ---------- headset: left stick walks, right stick turns in steps ---------- */
let snap=0,vyaw=0;const head=new T.Vector3(),dirv=new T.Vector3();
function xr(dt){let f=0,s=0,tn=0;for(const i of r.xr.getSession().inputSources){const a=i.gamepad?.axes;if(!a)continue;const x=a[2]??a[0]??0,y=a[3]??a[1]??0;if(i.handedness=='right')tn=x;else{f=Math.abs(y)>.15?-y:0;s=Math.abs(x)>.15?x:0}}
  if(Math.abs(tn)>.6){if(!snap){snap=1;vyaw-=Math.sign(tn)*Math.PI/6}}else if(Math.abs(tn)<.3)snap=0;
  const c=r.xr.getCamera();c.getWorldDirection(dirv);go(f,s,dt,Math.atan2(-dirv.x,-dirv.z));
  // the rig is in feet and a headset reports metres, so the rig is scaled by 3.2808
  rig.scale.setScalar(3.28084);rig.rotation.y=vyaw;head.copy(cam.position).multiplyScalar(3.28084).applyAxisAngle(new T.Vector3(0,1,0),vyaw);const p=V(pos.x,pos.y,feet());rig.position.set(p.x-head.x,p.y,p.z-head.z)}
navigator.xr?.isSessionSupported?.('immersive-vr').then(ok=>{$('vr').hidden=!ok}).catch(()=>{});
$('vr').onclick=async()=>{try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});vyaw=yaw;await r.xr.setSession(s);s.addEventListener('end',()=>{rig.scale.setScalar(1);size()})}catch(e){hint('This browser won’t open VR from here.')}};
/* ---------- looking and pointing ---------- */
const ray=new T.Raycaster(),pt=new T.Vector2();let drag=null;
function hit(x,y,floorOnly){pt.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pt,cam);if(floorOnly){const o=ray.ray.origin,d=ray.ray.direction,k=(fz()-o.y)/d.y;return k>0&&k<60?{p:[o.x+d.x*k,-(o.z+d.z*k),fz()]}:null}
  const h=ray.intersectObjects([...solids.filter(o=>o.visible&&(o.userData.prop?o.parent.visible:o.userData.any||(o.userData.yr?(o.userData.yr==year||o.userData.yr=='65'&&Y6()):!Y6()))),...wallG.children,...(XM?.pick()||[])],false)[0];if(!h)return null;const m=h.object.material;return{p:[h.point.x,-h.point.z,h.point.y].map(v=>+v.toFixed(3)),on:h.object.userData.note?'drawn wall':(m.name||''),part:h.object.userData.grp||''}}
const el=r.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,m:0};wrap.focus({preventScroll:true})});
// the wheel makes you taller or shorter
el.addEventListener('wheel',e=>{e.preventDefault();EYE=clamp(EYE-Math.sign(e.deltaY)*.15,2.4,6);hint('Your height: '+ft(EYE+.4));try{localStorage.setItem('house-eye',EYE.toFixed(2))}catch{}},{passive:false});
const locked=()=>document.pointerLockElement==el;
// mouse right looks right, as in a game. If the page can't capture the mouse, a click still lets the bare mouse steer: 'free' look, turning on by itself near the edges
let flip=1,free=null;try{flip=localStorage.getItem('house-flip')=='1'?-1:1}catch{}
function setFree(e){free=e?{x:e.clientX,y:e.clientY}:null;document.body.classList.toggle('locked',false);el.style.cursor=free?'none':'';if(free)hint('Move the mouse to look, W A S D to walk. Click or press Esc to get your pointer back.')}
function edge(dt){if(!free||document.querySelector('#ed.on'))return;const x=free.x/innerWidth*2-1,y=free.y/innerHeight*2-1,q=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.55)/.45;yaw-=q(x)*2.3*dt*flip;pitch=clamp(pitch-q(y)*.9*dt,-1.45,1.45)}
el.addEventListener('pointerleave',()=>{if(free){free.x=innerWidth/2;free.y=innerHeight/2}});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code=='Escape'&&free)setFree(null);if(e.code=='KeyF'&&atSwitch())flip2();if(e.code=='KeyI'){flip=-flip;try{localStorage.setItem('house-flip',flip<0?'1':'0')}catch{}hint(flip<0?'Left and right are flipped. Press I to put them back.':'Left and right are normal.')}});
el.addEventListener('pointermove',e=>{if(locked()){const k=.0021;yaw-=clamp(e.movementX,-150,150)*k*flip;pitch=clamp(pitch-clamp(e.movementY,-150,150)*k,-1.45,1.45)}else if(free&&e.pointerType=='mouse'){const k=.0032,dx=clamp(e.clientX-free.x,-150,150),dy=clamp(e.clientY-free.y,-150,150);free.x=e.clientX;free.y=e.clientY;yaw-=dx*k*flip;pitch=clamp(pitch-dy*k,-1.45,1.45);if(drag)drag.m+=Math.abs(dx)+Math.abs(dy)}else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.m>5){const k=.0042*(coarse?1.25:1);yaw+=dx*k*(e.pointerType=='mouse'?-flip:1);pitch=clamp(pitch-dy*k,-1.45,1.45)}}
  if(tool=='wall'){const h=hit(...aim(e),true);if(h)ghost(snapTo(h.p))}});
// with the mouse captured, everything happens at the ring in the middle of the screen
const aim=e=>locked()?[innerWidth/2,innerHeight/2]:[e.clientX,e.clientY];
document.addEventListener('pointerlockchange',()=>{document.body.classList.toggle('locked',locked());drag=null;if(locked()){if(free)setFree(null);hint({walk:'Move the mouse to look, W A S D to walk, mouse wheel to be taller or shorter. Press Esc to get your pointer back.',note:'Aim the ring at something and click.',wall:'Aim the ring at the floor and click where a wall starts.'}[tool])}});
el.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||(!locked()&&d.m>5))return;const[mx,my]=aim(e);if(tool=='walk'&&atSwitch()&&hit(mx,my)?.on=='floodlight switch'){flip2();return}
  if(tool=='walk'&&!locked()&&e.pointerType=='mouse'){if(free){setFree(null);return}try{el.requestPointerLock()?.catch?.(()=>{})}catch{}setTimeout(()=>{if(!locked()&&tool=='walk')setFree(e)},350);return}
  if(tool=='note'){const h=hit(mx,my);if(h)open({kind:'thing',floor,scene:{'40':'1940s','50':'1950s','65':'1960s','75':'1970s','80':'1980','88':'1988'}[year],p:h.p,on:h.on,part:h.part,view:view()},true)}
  if(tool=='wall'){const h=hit(mx,my,true);if(!h)return hint('Point at the floor to start a wall.');const q=snapTo(h.p);if(!first){first=q;hint('Now click where the wall ends.')}else if(Math.hypot(q[0]-first[0],q[1]-first[1])>.4){const n={kind:'wall',floor,a:first,b:q,view:view()};first=null;ghost(null);open(n,true)}}});
el.addEventListener('pointercancel',()=>drag=null);
const view=()=>[pos.x,pos.y,yaw,pitch].map(v=>+v.toFixed(3));
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code=='Escape'){first=null;ghost(null);close()}if(/^Digit[123]$/.test(e.code))$('tools').children[+e.code[5]-1].click();keys[e.code]=1;if(/Arrow|Space/.test(e.code)&&e.target.tagName!='BUTTON')e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
{const p=$('pad'),k=p.firstElementChild,set=e=>{const b=p.getBoundingClientRect();let x=(e.clientX-b.left-56)/42,y=(e.clientY-b.top-56)/42;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}mv=[x,y];k.style.transform=`translate(${x*36}px,${y*36}px)`};p.addEventListener('pointerdown',e=>{p.setPointerCapture(e.pointerId);set(e)});p.addEventListener('pointermove',e=>{if(p.hasPointerCapture(e.pointerId))set(e)});for(const n of['pointerup','pointercancel'])p.addEventListener(n,()=>{mv=[0,0];k.style.transform=''})}
/* ---------- drawn walls ---------- */
const wallG=new T.Group(),ghostG=new T.Group();S.add(wallG,ghostG);
const ceilAt=f=>({first:plan.CZ-plan.FZ,up:5,down:7.3,out:6})[f],ft=l=>{const i=Math.round(l*12);return`${Math.floor(i/12)} ft ${i%12} in`};
function snapTo(p){let x=Math.round(p[0]*4)/4,y=Math.round(p[1]*4)/4;for(const v of[plan.X0,plan.X1])if(Math.abs(p[0]-v)<.6)x=v;for(const v of[plan.Y0,plan.Y1])if(Math.abs(p[1]-v)<.6)y=v;if(first){if(Math.abs(x-first[0])<.9)x=first[0];else if(Math.abs(y-first[1])<.9)y=first[1]}return[x,y]}
function wallMesh(a,b,f,c,op){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),h=ceilAt(f),m=new T.Mesh(new T.BoxGeometry(l,h,.4),new T.MeshBasicMaterial({color:c,transparent:true,opacity:op}));const z={first:plan.FZ,up:plan.UF,down:plan.BF}[f]??Y?.ground((a[0]+b[0])/2,(a[1]+b[1])/2)??0;m.position.copy(V((a[0]+b[0])/2,(a[1]+b[1])/2,z+h/2));m.rotation.y=Math.atan2(b[1]-a[1],b[0]-a[0]);m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:'#0b3d34'})));return m}
function ghost(q){ghostG.clear();if(!q)return;if(first){ghostG.add(wallMesh(first,q,floor,'#5fd0b8',.45));if(Math.hypot(q[0]-first[0],q[1]-first[1])>.3)hint('Wall: '+ft(Math.hypot(q[0]-first[0],q[1]-first[1]))+'. Click to finish it.')}
  const d=new T.Mesh(new T.CylinderGeometry(.16,.16,.06,20),new T.MeshBasicMaterial({color:'#5fd0b8'}));d.position.copy(V(q[0],q[1],fz()+.04));ghostG.add(d)}
/* ---------- notes ---------- */
const labs=new Map();
function show(){XM?.show(floor);wallG.clear();for(const[id,n]of notes)if(n.kind=='wall'&&n.floor==floor&&!n.done){const m=wallMesh(n.a,n.b,n.floor,'#9fd8cb',.72);m.userData.note=id;wallG.add(m)}
  for(const[id,l]of labs)if(!notes.has(id)||notes.get(id).done){l.remove();labs.delete(id)}
  for(const[id,n]of notes){if(n.done)continue;let l=labs.get(id);if(!l){l=document.createElement('button');l.className='lab';l.onclick=()=>open(notes.get(id),false,id);document.body.insertBefore(l,$('ed'));labs.set(id,l)}l.classList.toggle('wall',n.kind=='wall');l.textContent=n.text||(n.kind=='wall'?'Wall':KINDS[n.kind]||'Note')}
  $('n').textContent=[...notes.values()].filter(n=>!n.done).length;list()}
const at=n=>n.kind=='wall'?[(n.a[0]+n.b[0])/2,(n.a[1]+n.b[1])/2,({first:plan.FZ,up:plan.UF,down:plan.BF}[n.floor]??Y?.ground(n.a[0],n.a[1])??0)+4.6]:n.p,pv=new T.Vector3();
function labels(){for(const[id,l]of labs){const n=notes.get(id),p=n&&at(n);let on=!!p&&n.floor==floor;if(on){pv.copy(V(...p)).project(cam);on=pv.z<1&&Math.abs(pv.x)<1&&Math.abs(pv.y)<1}l.style.display=on?'':'none';if(on)l.style.transform=`translate(${(pv.x+1)/2*innerWidth}px,${(1-pv.y)/2*innerHeight}px) translate(-50%,-50%)`}}
$('kc').innerHTML=Object.entries(KINDS).map(([k,t])=>`<label><input type="radio" name="k" value="${k}"><span>${t}</span></label>`).join('');
$('ec').innerHTML=Object.entries(ERAS).map(([k,t])=>`<label><input type="checkbox" name="e" value="${k}"><span>${t}</span></label>`).join('');
const close=()=>{$('ed').classList.remove('on');$('ls').classList.remove('on');edit=null};
let lastEra=[];
function open(n,isNew,id){close();if(locked())document.exitPointerLock();edit={n:{...n},id:id||'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)};$('edh').textContent=n.kind=='wall'?'Wall, '+ft(Math.hypot(n.a[0]-n.b[0],n.a[1]-n.b[1])):'What’s here?';$('kinds').hidden=n.kind=='wall';$('tx').value=n.text||'';$('tx').placeholder=n.kind=='wall'?'Between my room and the hall. Door in the middle.':'My bed was here, headboard on this wall. Brown carpet.';$('yr').value=n.years||'';
  document.querySelectorAll('[name=k]').forEach(q=>q.checked=q.value==n.kind);document.querySelectorAll('[name=e]').forEach(q=>q.checked=(n.eras||(isNew?lastEra:[])).includes(q.value));$('del').hidden=!!isNew;$('ed').classList.add('on');if(!coarse)$('tx').focus()}
$('ed').onsubmit=async e=>{e.preventDefault();const n=edit.n,id=edit.id;n.text=$('tx').value.trim();n.years=$('yr').value.trim();if(n.kind!='wall')n.kind=document.querySelector('[name=k]:checked')?.value||'thing';n.eras=lastEra=[...document.querySelectorAll('[name=e]:checked')].map(q=>q.value);n.at=new Date().toISOString();notes.set(id,n);close();show();hint(n.kind=='wall'?'Wall added.':'Saved. Point at the next thing.');await save(id,n)};
$('cx').onclick=()=>{close();first=null;ghost(null)};
$('del').onclick=async()=>{const id=edit.id;notes.delete(id);close();show();hint('Deleted.');local();try{await store?.doc('notes/'+id).delete()}catch{hint('Couldn’t delete that from the saved copy. Try again.')}};
$('lst').onclick=()=>{const o=$('ls').classList.contains('on');close();if(!o)$('ls').classList.add('on')};$('lsx').onclick=close;
/* ---------- snapshots: remembers the exact spot, year, season and hour, so a finished picture can be made from it ---------- */
let shots=[];const YL={40:'1940s',50:'1950s',65:'1960s',75:'1970s',80:'1980',88:'1988'},hour=()=>$('tod').querySelector('[aria-pressed=true]').dataset.k;
const shotName=n=>[YL[n.year],n.season+(n.xmas?', Christmas':''),n.time].join(', ');
async function takeShot(){tick(performance.now());const q=cam.getWorldPosition(new T.Vector3()),id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n={kind:'shot',floor,view:view(),cam:[q.x,-q.z,q.y].map(v=>+v.toFixed(3)),fov:cam.fov,aspect:+cam.aspect.toFixed(4),year,season,time:hour(),xmas:!!(season=='winter'&&XM?.on),cars,floodlight:floodOn,at:new Date().toISOString()};
  if(!store){r.domElement.toBlob(b=>{if(!b)return hint('The picture didn’t save. Try again.');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`house ${shotName(n).replaceAll(',','')} ${FN[floor].toLowerCase()} x${n.cam[0].toFixed(1)} y${n.cam[1].toFixed(1)} z${n.cam[2].toFixed(1)} yaw${yaw.toFixed(2)} pitch${pitch.toFixed(2)} fov${n.fov}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)},'image/png');return hint('Snapshot saved to your downloads. Its name holds the exact spot.')}
  try{await store.doc('notes/'+id).set(n);hint('Snapshot saved: '+shotName(n)+'. Claude can make the finished picture from it.')}catch{hint('The snapshot didn’t save. Try again.')}}
$('shot').onclick=()=>{takeShot();$('shot').blur()};addEventListener('keydown',e=>{if(e.code=='KeyP'&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))takeShot()});
async function toShot(n){close();start(n.floor);if(year!=n.year)await setYear(n.year);if(season!=n.season)await setSeason(n.season);if(hour()!=n.time)await setTime(n.time);[pos.x,pos.y,yaw,pitch]=n.view}
const FN={out:'Outside',first:'First floor',up:'Upstairs',down:'Basement'};
function list(){const b=$('items');b.textContent='';if(!notes.size)b.innerHTML='<p>Nothing yet. Choose Point out, then click anything in the room.</p>';
  for(const[,n]of[...shots].sort((a,c)=>(c[1].at||'').localeCompare(a[1].at||'')).slice(0,12)){const a=document.createElement('article'),s=document.createElement('small'),p=document.createElement('p'),g=document.createElement('button');s.textContent='Snapshot · '+(FN[n.floor]||'')+(n.done?' · picture made':'');p.textContent=shotName(n);g.textContent='Go there';g.onclick=()=>toShot(n);a.append(s,p,g);b.append(a)}
  for(const[id,n]of[...notes].sort((a,b)=>(a[1].done?1:0)-(b[1].done?1:0)||(b[1].at||'').localeCompare(a[1].at||''))){if(n.done&&!b.querySelector('h3')){const h=document.createElement('h3');h.textContent='Built from your notes';b.append(h)}const a=document.createElement('article'),s=document.createElement('small'),p=document.createElement('p'),g=document.createElement('button'),c=document.createElement('button');s.textContent=[FN[n.floor],n.kind=='wall'?'Wall':KINDS[n.kind],n.years||(n.eras||[]).map(k=>ERAS[k]).join(', ')].filter(Boolean).join(' · ');p.textContent=n.text||'(no words yet)';g.textContent='Go there';g.onclick=()=>{close();start(n.floor);if(n.view)[pos.x,pos.y,yaw,pitch]=n.view};c.textContent='Edit';c.onclick=()=>open(n,false,id);a.append(s,p,g,c);b.append(a)}}
/* saved with the page, so Claude can read them; also kept in this browser in case the save fails */
const local=()=>{try{localStorage.setItem('house-notes',JSON.stringify([...notes]))}catch{}};
async function save(id,n){local();if(!store){$('state').textContent='Kept in this browser only for now.';return}try{await store.doc('notes/'+id).set(n);$('state').textContent='All notes saved.'}catch{hint('That note didn’t reach the saved copy. It’s kept in this browser.')}}
async function connect(){if(!window.claude){$('tools').hidden=$('lst').hidden=true;$('hint').style.bottom='22px';return}   // hosted copy: just for looking around, notes stay on the working page
  let mineOnly=[];try{mineOnly=JSON.parse(localStorage.getItem('house-notes')||'[]')}catch{}
  store=await(window.claude?.use?.('db'))||null;if(!store){for(const[k,n]of mineOnly)notes.set(k,n);show();$('state').textContent='Notes are kept in this browser only.';return}
  store.collection('notes').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;const ed=edit?.id;const all=s.docs.map(d=>[d.id,d.data()]);shots=all.filter(d=>d[1].kind=='shot');notes=new Map(all.filter(d=>d[1].kind!='shot'));if(ed&&!notes.has(ed)&&edit.isOld)close();show();local();$('state').textContent='All notes saved.'},()=>{$('state').textContent='Couldn’t load saved notes. Reload to try again.'})}
/* ---------- tools ---------- */
$('tools').onclick=e=>{if(free)setFree(null);const b=e.target.closest('button');if(!b)return;tool=b.dataset.t;for(const q of $('tools').children)q.setAttribute('aria-pressed',q==b);first=null;ghost(null);close();document.body.classList.toggle('mark',tool!='walk');el.style.cursor=tool=='walk'?'grab':'crosshair';hint({walk:'',note:'Click anything: a wall, the floor, a corner. You can still walk and look around.',wall:'Click the floor where a wall starts.'}[tool])};
$('tod').onclick=e=>{const b=e.target.closest('button');if(b)setTime(b.dataset.k)};
$('cars').onclick=()=>{cars=!cars;$('cars').firstChild.setAttribute('aria-pressed',cars);Y?.cars(cars);hint(cars?'The cars are back.':Y4(year)?'The car is gone.':season=='winter'?'The cars are gone.':'The cars are gone and the picnic table is out in the carport.')};const Y4=y=>y=='40'||y=='50';
$('xm').onclick=()=>{xmOn=!xmOn;try{localStorage.setItem('house-xmas',xmOn?'1':'0')}catch{}$('xm').firstChild.setAttribute('aria-pressed',xmOn);deck().then(()=>hint(xmOn?'Christmas is up.':'The decorations are put away.'))};
$('sea').onclick=e=>{const b=e.target.closest('button');if(b)setSeason(b.dataset.s)};
$('yrs').onclick=e=>{const b=e.target.closest('button');if(b)setYear(b.dataset.y)};
$('floors').onclick=e=>{const b=e.target.closest('button');if(b){close();start(b.dataset.f)}};el.style.cursor='grab';
// a new version reloads the page: come back to the same spot
const hot=window.claude?.hot;let hotState=hot?.data||null;hot?.snapshot?.(()=>({floor,view:view(),k:$('tod').querySelector('[aria-pressed=true]').dataset.k,y:year,s:season}));hot?.ready?.(d=>{hotState=d||hotState});
boot().then(()=>{if(hotState?.view){start(hotState.floor);[pos.x,pos.y,yaw,pitch]=hotState.view;(async()=>{if(hotState.y&&hotState.y!='80')await setYear(hotState.y);if(hotState.s&&hotState.s!='summer')await setSeason(hotState.s);if(hotState.k&&hotState.k!='day')setTime(hotState.k)})()}}).catch(e=>{console.error(e);$('lt').textContent='The rooms didn’t load. Reload the page to try again.'});
window.houseTest={tick,flip2,flood,atSwitch,tvm,TVS,get yard(){return Y},T,S,cam,loadYard,go:(f,x,y,a,b)=>{start(f);pos.set(x,y);yaw=a;pitch=b},get notes(){return notes},get pos(){return pos},view,step:(f,s,h,n)=>{for(let i=0;i<n;i++)go(f,s,.05,h);return[floor,lane,pos.x.toFixed(1),pos.y.toFixed(1),feet().toFixed(1)].join()},keys,r,push,setTime,setYear,setSeason,xmas:async v=>{xmOn=v;await deck()},get XM(){return XM},jump:async k=>{await setTime(k);light(TOD[k]);return tod}};
