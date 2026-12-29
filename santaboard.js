// The Santa on the board in the carport: painted by hand here, in the manner of an old store sign. Plain boards, no words, no lights.
const{PI,sin,cos,max,min,abs,hypot}=Math,mix=(a,b,t)=>a+(b-a)*t;
export function paintBoard(x,W,H,rn){
  const U=(a,b)=>a+(b-a)*rn(),dot=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()},P=(...q)=>{x.beginPath();x.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=6)x.bezierCurveTo(...q.slice(i,i+6));x.closePath()};
  // fill a shape, then model it with soft light from upper left and brush marks that stay inside it
  const form=(path,base,hi,lo,box,n=260,flow=()=>.6)=>{x.save();path();x.fillStyle=base;x.fill();path();x.clip();const[a,b,w,h]=box,g=x.createRadialGradient(a+w*.30,b+h*.22,0,a+w*.42,b+h*.42,Math.max(w,h)*.85);g.addColorStop(0,hi);g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(1,lo);x.fillStyle=g;x.fillRect(a,b,w,h);x.lineCap='round';for(let i=0;i<n;i++){const p=a+rn()*w,q=b+rn()*h,t=(p-a)/w*.6+(q-b)/h*.4,f=flow(p,q)+U(-.2,.2),L=U(14,60);x.globalAlpha=U(.04,.15);x.strokeStyle=rn()<1-t?hi.replace(/[\d.]+\)$/,'1)'):lo.replace(/[\d.]+\)$/,'1)');x.lineWidth=U(4,17);x.beginPath();x.moveTo(p,q);x.quadraticCurveTo(p+cos(f)*L*.5+U(-4,4),q+sin(f)*L*.5+U(-4,4),p+cos(f)*L,q+sin(f)*L);x.stroke()}x.restore()};
  // a lock of white hair: many curved strokes from shade to light
  const lock=(ax,ay,bx,by,cx,cy,w,n)=>{x.lineCap='round';for(let i=0;i<n;i++){const k=i/n,o=U(-1,1),nx=-(cy-ay),ny=cx-ax,l=hypot(nx,ny)||1,s=o*w,e=o*w*.25;x.strokeStyle=k<.3?`rgba(${142+rn()*24|0},${150+rn()*20|0},${166+rn()*20|0},.55)`:k<.68?`rgba(${212+rn()*16|0},${214+rn()*14|0},${214+rn()*14|0},.6)`:`rgba(255,${250+rn()*5|0},${238+rn()*12|0},.8)`;x.lineWidth=k<.3?U(4,9):k<.68?U(3,7):U(1.5,4.5);x.beginPath();x.moveTo(ax+nx/l*s,ay+ny/l*s);x.quadraticCurveTo(bx+nx/l*s*1.1,by+ny/l*s*1.1,cx+nx/l*e+U(-5,5),cy+ny/l*e+U(-5,5));x.stroke()}};
  const fur=(L,r)=>{for(const pass of[0,1,2])for(const[a,b,q=r]of L)for(let i=0;i<(pass?9:5);i++){const t=rn()*6.28,k=q*U(.1,.62);x.fillStyle=pass==0?'rgba(150,152,166,.9)':pass==1?'rgba(226,226,222,.75)':'rgba(255,253,244,.8)';dot(a+cos(t)*k+(pass==0?q*.12:-q*.10*pass),b+sin(t)*k+(pass==0?q*.18:-q*.12*pass),q*(pass==0?.52:pass==1?.40:.24))}};
  /* boards and ground color */
  x.fillStyle='#e9dfc4';x.fillRect(0,0,W,H);{const g=x.createRadialGradient(W*.46,H*.42,60,W*.5,H*.5,W*.62);g.addColorStop(0,'#fbf4dc');g.addColorStop(.55,'#e6d9b4');g.addColorStop(1,'#b9a878');x.fillStyle=g;x.fillRect(0,0,W,H)}
  for(let i=0;i<700;i++){x.globalAlpha=U(.03,.10);x.strokeStyle=rn()<.5?'#fff8e2':'#9c8a5c';x.lineWidth=U(6,26);const a=rn()*W,b=rn()*H,t=U(-.5,.5);x.beginPath();x.moveTo(a,b);x.lineTo(a+cos(t)*U(40,120),b+sin(t)*U(40,120));x.stroke()}x.globalAlpha=1;
  x.save();x.translate(W*.5,H*.5);x.scale(H/960,H/960);
  /* soft shadow behind him */
  {const g=x.createRadialGradient(40,120,80,60,130,470);g.addColorStop(0,'rgba(70,50,30,.55)');g.addColorStop(1,'rgba(70,50,30,0)');x.fillStyle=g;x.fillRect(-640,-480,1280,960)}
  const RH='rgba(244,84,62,.75)',RL='rgba(74,4,12,.92)';
  /* the coat, wide as a barrel */
  form(()=>P(-330,490, -400,300,-330,150,-190,112, -90,86,90,86,200,112, 350,150,410,310,350,490),'#b81a20',RH,RL,[-400,90,800,400],420,(p,q)=>1.35+p/700);
  /* raised arm on our left, waving */
  form(()=>P(-206,140, -330,170,-430,120,-476,-20, -486,-60,-470,-92,-440,-104, -410,-112,-372,-96,-356,-66, -330,0,-262,40,-176,60),'#bd1c22',RH,RL,[-490,-110,320,290],190,()=>1.1);
  fur([[-470,-96,46],[-432,-116,50],[-392,-112,48],[-356,-84,44]],46);
  form(()=>P(-452,-130, -486,-190,-500,-250,-470,-276, -452,-290,-436,-268,-432,-246, -432,-300,-420,-338,-396,-338, -372,-338,-368,-300,-370,-256, -352,-300,-326,-316,-310,-300, -292,-280,-318,-220,-340,-182, -300,-206,-274,-200,-276,-180, -280,-152,-330,-124,-364,-112),'#6d4426','rgba(196,138,86,.8)','rgba(34,16,8,.9)',[-504,-342,236,236],150,()=>1.4);
  /* other arm across, mitten on the belly */
  form(()=>P(190,130, 330,160,392,280,340,372, 300,430,200,430,110,408, 80,398,84,340,116,336, 180,336,220,330,214,286),'#b0181e',RH,RL,[90,120,300,310],190,()=>2.2);
  fur([[120,344,44],[108,374,46],[118,404,42]],44);
  form(()=>P(96,346, 40,322,-30,334,-44,366, -52,398,0,420,60,414, 84,410,100,402,104,392),'#6d4426','rgba(196,138,86,.8)','rgba(34,16,8,.9)',[-50,320,160,104],80,()=>.1);
  /* front trim, belt, buckle */
  fur([...Array(5)].map((_,i)=>[-88+i*2,150+i*46,44]),44);
  x.fillStyle='#17120f';x.beginPath();x.moveTo(-372,418);x.quadraticCurveTo(0,474,380,414);x.lineTo(388,480);x.lineTo(-384,480);x.fill();x.strokeStyle='rgba(140,120,104,.55)';x.lineWidth=6;x.beginPath();x.moveTo(-366,430);x.quadraticCurveTo(0,486,370,428);x.stroke();
  /* hat, flopped over to our right */
  form(()=>P(-208,-168, -214,-330,-120,-446,24,-452, 170,-456,262,-380,300,-250, 316,-196,322,-150,306,-120, 268,-150,236,-236,196,-262, 206,-226,206,-196,202,-160),'#c01d22',RH,RL,[-220,-456,540,340],330,(p,q)=>.5+p/420);
  x.strokeStyle='rgba(70,4,10,.55)';x.lineCap='round';for(const[a,b,c,d,e,f,l]of[[60,-440,150,-390,196,-262,13],[120,-436,230,-380,262,-230,9],[-60,-430,-110,-330,-120,-210,8]]){x.lineWidth=l;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c,d,e,f);x.stroke()}
  fur([[312,-92,58],[330,-70,40],[292,-70,42],[312,-50,38]],50);
  /* face */
  const face=()=>P(-172,-120, -196,-20,-168,96,-90,140, -30,168,40,168,96,138, 174,92,200,-20,174,-120, 110,-190,-104,-190,-172,-120);
  form(face,'#eeb08a','rgba(255,226,190,.9)','rgba(158,66,42,.75)',[-190,-180,380,340],300,(p,q)=>Math.atan2(q+20,p)+1.57);
  const blush=(a,b,r,c)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;dot(a,b,r)};
  for(const s of[-1,1]){blush(s*104,16,74,'rgba(214,62,46,.72)');blush(s*92-16,-4,30,'rgba(255,214,190,.65)')}
  /* eyes: laughing, with creases */
  for(const s of[-1,1]){const e=s*66;x.fillStyle='rgba(132,58,40,.35)';x.beginPath();x.ellipse(e,-66,40,25,s*.1,0,7);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.moveTo(e-32,-58);x.quadraticCurveTo(e,-92,e+32,-58);x.quadraticCurveTo(e,-42,e-32,-58);x.fill();x.save();x.clip();x.fillStyle='#35608c';dot(e-4,-64,15);x.fillStyle='#0d1420';dot(e-4,-64,8);x.fillStyle='#fff';dot(e-9,-70,4.5);x.restore();x.strokeStyle='#5a2a1c';x.lineWidth=6;x.beginPath();x.moveTo(e-35,-56);x.quadraticCurveTo(e,-96,e+35,-56);x.stroke();x.strokeStyle='rgba(140,60,40,.6)';x.lineWidth=4;x.beginPath();x.moveTo(e-28,-46);x.quadraticCurveTo(e,-32,e+28,-46);x.stroke();for(const k of[-1,0,1]){x.beginPath();x.moveTo(e+s*40,-58+k*7);x.lineTo(e+s*(62-abs(k)*6),-62+k*15);x.stroke()}
    lock(e-s*32,-104,e+s*6,-138,e+s*58,-96,13,90)}
  /* nose and smile */
  form(()=>P(-16,-52, -26,-20,-46,-8,-46,18, -44,48,42,50,46,20, 48,-8,24,-20,16,-52),'#e79274','rgba(255,216,190,.95)','rgba(150,48,36,.8)',[-50,-54,100,104],60,()=>1.57);blush(0,22,34,'rgba(206,48,40,.55)');blush(-12,6,13,'rgba(255,240,226,.95)');
  /* beard, mustache */
  x.fillStyle='#c4cad2';P(-184,-40, -216,120,-176,280,-20,316, 140,296,214,130,186,-40, 170,60,110,96,0,92, -110,96,-168,60,-184,-40);x.fill();
  for(let r=0;r<4;r++)for(let i=0;i<13;i++){const t=(i+.5*(r%2))/12.5,a=PI*(1.05-1.10*t),R=[250,214,176,136][r],k=[.98,1.06,1.10,1.12][r];lock(R*.62*cos(a)*k,60+R*.42*sin(a),R*.90*cos(a+.10)*.98,58+R*.86*sin(a+.1),R*.86*cos(a-.05),70+R*1.0*sin(a),24,44)}
  for(const s of[-1,1])for(let i=0;i<5;i++)lock(s*172,-70+i*26,s*(206-i*3),-20+i*30,s*(176-i*4),44+i*30,15,40);
  x.fillStyle='#7c1a1c';x.beginPath();x.ellipse(0,98,40,22,0,0,7);x.fill();x.fillStyle='#d5675a';x.beginPath();x.ellipse(0,108,28,11,0,0,7);x.fill();x.fillStyle='#fbf3e4';x.beginPath();x.ellipse(0,85,26,6,0,0,7);x.fill();
  for(const s of[-1,1])for(let i=0;i<4;i++)lock(s*4,52+i*7,s*(78),58+i*13,s*(150-i*14),30+i*22,15,64);
  for(let i=0;i<4;i++)lock(-24+i*16,124,-20+i*14,170,-10+i*6,206,13,30);
  /* hat brim last, over his forehead */
  fur([...Array(12)].map((_,i)=>{const t=i/11;return[mix(-206,206,t),-146-46*sin(PI*t),43]}),43);x.restore();
  /* age and wood */
  for(let i=0;i<3600;i++){x.globalAlpha=U(.02,.09);x.fillStyle=rn()<.45?'#fff3d2':'#2a1608';x.fillRect(rn()*W,rn()*H,U(20,190),U(.8,2.4))}
  x.globalAlpha=1;for(const k of[.25,.5,.75]){const y=H*k;x.fillStyle='rgba(34,18,8,.75)';x.fillRect(0,y-1.6,W,3.2);x.fillStyle='rgba(255,240,206,.30)';x.fillRect(0,y+1.6,W,2)}
  for(let i=0;i<150;i++){const e=rn()<.75,a=e?(rn()<.5?U(0,W*.05):U(W*.95,W)):rn()*W,b=e?rn()*H:H*pick4(rn)+U(-9,9);x.fillStyle=rn()<.7?'#8a6238':'#a87d4c';x.globalAlpha=U(.5,.95);x.beginPath();x.ellipse(a,b,U(3,20),U(1.5,6),U(-.2,.2),0,7);x.fill()}x.globalAlpha=1;
  for(const a of[.04,.5,.96])for(const k of[.06,.19,.31,.44,.56,.69,.81,.94]){x.fillStyle='rgba(40,24,14,.8)';dot(W*a,H*k,4);x.fillStyle='rgba(120,60,24,.25)';x.fillRect(W*a-2,H*k,4,26)}
}
const pick4=rn=>[0.01,.25,.5,.75,.99][(rn()*5)|0];
