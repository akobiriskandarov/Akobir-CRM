import {Marq,THREE,c01,mix,E,sg,pulse,kf,rnd,wob,reg,newC,TX,Spr,Scene,Text,Ribbon,glow,dust,common,load,STY,FT,frame,canvas} from './engine.js';
const PI=Math.PI;
export const ASSETS='bg_bordo bg_ivory torn_bordo torn_ivory torn_gold steam toyxona_binolar shahar_kochalari lokatsiya_pin qandil samarqand_oshi shashlik salat gullar stullar toy_stoli kuyov kelin menejer ofitsiant hisob_kitob qol bubble chair pen contract calc bills bill mijoz menejer_yaqin car_b car_w dome cloche dish_1100_904 dish_1818_633 dish_1918_1007 dish_297_1045 clipboard phone table_empty table_full t_p1 t_p2 t_p3 t_p4 t_p5 t_p6 t_p7 t_g1 t_g2 t_g3 t_g4 t_fl t_b1 t_b2'.split(' ');
// Sahnalar davomiyligi (soniya) — diktor ovoziga moslash uchun faqat shu qator o'zgaradi
export const NAT=[4,6,6,5,5,5,15,6.6,2.5];
export let DUR=[4,5.6,5.8,4.9,4.9,4.8,15,6.4,2.5];
let TB={};
const crit=(sc,num,name,sub,o={})=>{const iv=o.ivory;const N=new Text(sc,num,{size:2.9,fol:.7,col:iv?'bordo':'gold',ord:o.nord??-60}),T=new Text(sc,name,{size:o.size||1.6,maxw:9.2,col:iv?'bordo':'ivory',ord:900,sh:.8}),S=sub.split('\n').map(s=>new Text(sc,s,{f:'I',size:.86,maxw:9.2,col:iv?'ink':'yel',ord:900,sh:iv?.1:.85})),L=new Spr(sc,'bar',{w:3.2,h:.08,ord:899});const mq=new Marq(sc,name,{h:4,stroke:iv?'#8a1530':'#f3cf86',add:iv?0:1}),mq2=new Marq(sc,name,{h:4,stroke:iv?'#8a1530':'#f3cf86',add:iv?0:1});
 return(t,a,b,y=-4.5,ny=6.9)=>{const m=sg(t,a-.2,a+.6)*(1-sg(t,b,b+.4));mq.at(t,9.2,1.5,.2*m,-.05);mq2.at(-t,-8,1.5,.2*m,-.05);N.x=-3.0+t*.05;N.y=ny;N.z=-3;N.io(t,a,b,'flip',.1,.7).sweep(t,a+.7,a+1.7);T.x=0;T.y=y;T.z=1.5;T.io(t,a+.1,b,o.mode||'boom',.03,.5).sweep(t,a+.8,a+1.9);
  L.set({x:0,y:y-.42,z:1.5,sx:sg(t,a+.45,a+.95,E.out5)*(1-sg(t,b,b+.25,E.in)),op:1});S.forEach((s,i)=>{s.y=y-1.4-i*.98;s.z=1.5;s.io(t,(o.sa??a+.9)+i*.22,b,'rise',.014,.5)})}};
const bgB=(sc,o={})=>new Spr(sc,'bg_bordo',{w:34,h:54,z:-30,ord:-400,...o});

// ===== 1 HOOK
const s1=()=>new Scene(sc=>{
 const bg=bgB(sc),g1=glow(sc,{w:34,z:-20,y:3,x:0,ord:-300,tint:[1,.42,.2]}),ring=new Spr(sc,'ring',{w:14,z:-12,y:2.4,ord:-250}),star=new Spr(sc,'star',{w:40,z:-25,op:.1,ord:-350,add:1});
 const fl=new Spr(sc,'floor',{w:44,h:44,rx:-PI/2,y:-6,z:-4,ord:-200});
 const beamA=new Spr(sc,'beam',{add:1,w:10,h:26,ay:1,z:-10,y:14,x:-6,tint:[1,.7,.4],ord:-240}),beamB=new Spr(sc,'beam',{add:1,w:10,h:26,ay:1,z:-10,y:14,x:6,tint:[1,.7,.4],ord:-240});
 const mq=new Marq(sc,'SAMARQAND',{h:4.6}),mq2=new Marq(sc,'SAMARQAND',{h:4.6}),vz=[-1,1].map(i=>new Spr(sc,'gullar',{h:4.4,ay:0,z:-1,x:i*4.1,ord:-12,shadow:{op:.5}})),B=new Spr(sc,'toyxona_binolar',{w:10.4,z:-3,shadow:{op:.7,dy:-.6}}),dg=glow(sc,{w:7,z:-1.9,ord:-15});
 const kl=new Spr(sc,'kelin',{h:9.5,ay:0,z:2,shadow:{op:.55,dx:.5,dy:-.1}}),ky=new Spr(sc,'kuyov',{h:9.9,ay:0,z:1.4,shadow:{op:.55,dx:.4,dy:-.1}});
 const fade=new Spr(sc,'fadeB',{w:16,h:3,y:-9.2,z:4.2,ord:60});
 const T1=new Text(sc,'TO‘YXONA',{size:1.75,maxw:9.2,col:'ivory',ord:900,sh:.85}),T2=new Text(sc,'tanlashda',{f:'I',size:1.15,col:'yel',ord:900,sh:.85}),T3=new Text(sc,'ADASHMANG!',{size:1.8,maxw:9.2,col:'yel',ord:901,sh:.85});
 const D=dust(sc,38,1);const petals=[];for(let i=0;i<14;i++)petals.push(new Spr(sc,'dot',{w:.3,z:mix(4,14,rnd(i)),tint:[1,.95,.9],add:1}));
 return t=>{const dx=.175*10.4,dy=-.045*6.51,bx=0,by=kf(t,[0,-1.5],[.8,.45,E.back]),go=sg(t,3.05,4.0,E.in);
  B.set({x:bx,y:by,br:kf(t,[0,1],[.7,1.05],[3,1.05],[4,1.35]),rz:0}).sweep(kf(t,[.9,-.4],[2.2,1.7]),.35);
  dg.set({x:bx+dx,y:by+dy,op:.25+.1*wob(t*2,1)+go*.8,w:7});ring.set({rz:t*.12,op:.75,s:sg(t,-.4,.9,E.back)});fl.op=.9;
  g1.op=.75+.1*wob(t,4);beamA.set({rz:.35+.12*Math.sin(t*1.2),op:.35});beamB.set({rz:-.35-.12*Math.sin(t*1.2+1),op:.35});
  const o=sg(t,2.95,3.6,E.in);mq.at(t,6.3,2.2,.16,-.06);mq2.at(-t,-1.5,2.2,.13,-.06);vz.forEach((v,i)=>{const q=sg(t,.45+i*.12,1.15+i*.12,E.back);v.set({y:mix(-15,-6.4,q),op:c01(q*3)*(1-o)})});
  kl.set({x:-1.5-o*9,y:-7.6+.04*Math.sin(t*1.5),z:2+o*7,rz:mix(.05,0,sg(t,0,.8))+.008*Math.sin(t*1.3),ry:-o*.6,blur:o*1.2,op:1}).sweep(kf(t,[.5,-.3],[1.7,1.7]),.35);
  ky.set({x:2.45+o*9,y:-7.75+.04*Math.sin(t*1.5+1),z:1.4+o*7,rz:mix(-.05,0,sg(t,0,.8))-.008*Math.sin(t*1.2),ry:o*.6,blur:o*1.2,op:1});
  fade.op=1-o;
  T1.set?.({});T1.x=0;T1.y=7.0;T1.z=5-5;T1.io(t,.28,2.95,'track',.02,.55);T2.y=5.65;T2.io(t,.6,2.98,'alt',.025,.5);T3.y=3.95;T3.z=1;T3.io(t,.95,3.02,'boom',.035,.5).sweep(t,1.5,2.7);
  petals.forEach((p,i)=>{p.x=(rnd(i+.3)*10-5);p.y=9-((t*1.3+rnd(i)*20)%20);p.op=.5});
  D(t,.9);const c=sc.c;c.z=mix(kf(t,[0,17.6],[.12,17.2],[.95,24.8,E.io],[3.05,23.6,E.lin]),.6,go);c.x=mix(kf(t,[0,.35],[.95,-.2],[3.05,.3]),bx+dx,sg(t,2.9,3.75));c.y=mix(kf(t,[0,1.2],[.95,0,E.io]),by+dy,sg(t,2.9,3.75));c.rz=kf(t,[0,-.05],[1.1,0])+go*-.05}});

// ===== 2 MUAMMO
const s2=()=>new Scene(sc=>{
 const bg=bgB(sc,{br:.9});const arches=[];for(const[i,x]of[-15,-5,5,15].entries())arches.push(new Spr(sc,'arch',{w:8.6,h:18,x,y:3.2,z:-22,ord:-300,tint:[1,.72,.6]}));
 const fl=new Spr(sc,'floor',{w:60,h:60,rx:-PI/2,y:-6,z:-8,ord:-260});
 const ch2=[-4.6,4.6].map((x,i)=>new Spr(sc,'qandil',{w:5,ay:1,x,z:-13,ord:-150})),cg2=[-4.6,4.6].map(x=>glow(sc,{w:14,x,z:-13,ord:-149}));
 const tb=[[-4.5,-14,6.6,1],[4.5,-14,6.6,1],[0,-8,9.4,0]].map(([x,z,w],i)=>new Spr(sc,'toy_stoli',{w,ay:0,x,z,shadow:{op:.5,dy:-.4,dx:0}}));
 const cr=new Spr(sc,'stullar',{w:5.6,ay:0,z:-3,shadow:{op:.55,dx:.3,dy:-.3}}),cl=new Spr(sc,'chair',{h:5.6,ay:0,z:-2,shadow:{op:.5}});
 const ch=new Spr(sc,'qandil',{w:7.6,ay:1,z:-3,ord:20}),cg=glow(sc,{w:20,z:-3,ord:21});
 const f1=new Spr(sc,'gullar',{h:4.6,ay:0,z:-5}),f2=new Spr(sc,'gullar',{h:4.6,ay:0,z:-5});
 const fade=new Spr(sc,'fadeB',{w:24,h:15,y:-5.2,z:0,ord:700});
 const A=new Text(sc,'HASHAMAT',{size:1.7,maxw:9.2,col:'ivory',ord:900,sh:.85}),B=new Text(sc,'MUKAMMAL TO‘Y',{size:1.6,maxw:9.2,col:'yel',ord:900,sh:.85});
 const e1=new Spr(sc,'barI',{w:1.5,h:.24,ord:901}),e2=new Spr(sc,'barI',{w:1.5,h:.24,ord:901}),sl=new Spr(sc,'slash',{w:.34,h:1.7,ord:902});
 const dim=new Spr(sc,'black',{w:40,h:60,z:0,ord:800});
 const beam=new Spr(sc,'beam',{add:1,w:13,h:22,ay:1,y:12,z:0,ord:810,tint:[1,.82,.55]}),qg=glow(sc,{w:16,y:.6,z:0,ord:811}),ring=new Spr(sc,'ring',{w:10.5,y:.9,z:-1,ord:812});
 const q=new Text(sc,'?',{size:11,ord:960,sh:.7});const D=dust(sc,44,2,{ord:930});
 return t=>{const lit=c01(kf(t,[-.4,.75],[.35,1],[.42,.4],[.55,1],[3.75,1],[3.85,.3],[3.95,.8],[4.15,0]));const L=.14+.78*lit;
  arches.forEach((a,i)=>{a.br=L*.5;a.y=mix(-8,3.2,sg(t,-.9+i*.08,-.1+i*.08,E.out5))});fl.br=L;bg.br=.4+.6*L;
  ch.set({x:.0,y:mix(22,9.4,sg(t,-.15,.75,E.bounce)),rz:.09*Math.exp(-t*.9)*Math.sin(t*4),br:.3+.55*lit}).sweep(kf(t,[1,-.4],[2.4,1.7]),.5*lit);cg.set({y:ch.y-4,op:lit*(.3+.03*wob(t*4,2))});
  ch2.forEach((c,i)=>{c.set({y:mix(24,10.5,sg(t,.05+i*.12,1+i*.12,E.bounce)),br:.25+.4*lit,blur:.7,rz:.06*Math.exp(-t*.8)*Math.sin(t*3.5+i)});cg2[i].set({y:c.y-3,op:lit*.18})});
  tb.forEach((b,i)=>{const k=sg(t,.3+i*.16,1.05+i*.16,E.back);b.set({y:mix(-16,[-5.6,-5.6,-5.7][i],k),op:c01(k*3),br:L,blur:i<2?.6:.15})});tb[2].sweep(kf(t,[1.2,-.3],[2.2,1.6]),.3*lit);
  const k=sg(t,.75,1.5,E.back),k3=sg(t,.95,1.7,E.back);cr.set({x:mix(16,2.5,k),y:-7.0,rz:mix(-.4,0,k),br:L,op:c01(k*4)});cl.set({x:mix(-13,-3.0,k3),y:-7.0,rz:mix(.5,0,k3),br:L,op:c01(k3*4)});
  f1.set({x:-4,y:mix(-16,-5.6,sg(t,.6,1.3,E.back)),br:L*.9,op:1});f2.set({x:4,y:mix(-16,-5.6,sg(t,.7,1.4,E.back)),br:L*.9});
  const out=3.9;fade.op=.86*(1-sg(t,out,out+.3))*sg(t,1.0,1.5);
  A.y=-1.9;A.io(t,1.2,out,'track',.035,.45);const ek=sg(t,2.0,2.3,E.back)*(1-sg(t,out+.05,out+.32,E.in));e1.set({y:-2.75,sx:ek,op:ek>0?1:0});e2.set({y:-3.2,sx:ek,op:ek>0?1:0});sl.set({y:-2.97,rz:-.5,sy:sg(t,2.55,2.75,E.out5),op:t>2.55?1-sg(t,out+.3,out+.42):0,s:1+.5*(1-sg(t,2.55,2.9))});
  B.y=-4.75;B.io(t,2.65,out,'flip',.03,.5).sweep(t,3.1,3.9);
  dim.op=sg(t,3.8,4.25)*.9;const Q=sg(t,4.0,4.75,E.out5);beam.set({op:.65*sg(t,4,4.3),rz:.05*Math.sin(t*1.4)});qg.op=.5*Q+.1*wob(t*2,3)*Q;ring.set({op:Q*.8,s:mix(.5,1,Q)+.03*(t-4),rz:-t*.2});
  q.x=0;q.y=-2.9;q.z=mix(9,1,Q);q.upd(()=>({ry:mix(-2.6,0,Q)+.12*Math.sin((t-4.6)*1.6)*Q,op:c01((t-4)*5),blur:(1-Q)*1.2})).sweep(t,4.6,5.8,.8);
  D(t,.4+.6*Q);const go=sg(t,5.35,6.05,E.in);const c=sc.c;c.z=mix(kf(t,[-.3,33],[1.1,26,E.out],[3.9,21.5,E.ios],[4.3,24]),6,go);c.x=mix(kf(t,[-.3,0],[.8,-.6],[3.8,.6],[4.3,0]),.1,go);c.y=mix(kf(t,[-.3,1],[1.5,0]),-1.64,go);c.ry=mix(kf(t,[0,0],[.8,.05],[3.8,-.05],[4.3,0]),0,go);sc.hole=()=>{const k=2.5/(c.z-1);return{c:[.5+(.1-c.x)*k*.5*(16/9),.5+(-1.64-c.y)*k*.5]}}}});

// ===== 3 LOKATSIYA
const s3=()=>new Scene(sc=>{
 const bg=bgB(sc),map=new Spr(sc,'star',{w:60,h:60,rx:-1.15,z:-8,y:-3,ord:-350,add:1}),gl=glow(sc,{w:30,z:-14,y:4,ord:-340,tint:[1,.4,.18]}),pap=new Spr(sc,'torn_bordo',{w:12,h:15,z:-9,y:3.2,ord:-300,shadow:{op:.6}}),ring=new Spr(sc,'ring',{w:12,z:-8,y:4.5,ord:-290});
 const five=new Text(sc,'5',{size:7.5,ord:950}),orb=[['lokatsiya_pin',1.7],['calc',2.2],['samarqand_oshi',3],['toy_stoli',3.2],['ofitsiant',1.9]].map(([n,w],i)=>{const s=new Spr(sc,n,{w});s.i=i;return s}),f2=new Text(sc,'ta muhim narsa',{f:'I',size:1.15,col:'yel',maxw:9,ord:948});
 const V=new Spr(sc,'toyxona_binolar',{w:7.8,z:-5,ord:-120,shadow:{op:.7,dy:-.5}}),vg=glow(sc,{w:9,z:-5,ord:-119});
 const cw=9.7,CH=cw*1016/1600,C=new Spr(sc,'shahar_kochalari',{w:cw,z:0,ord:0,shadow:{op:.75,dy:-.8,dx:.1}});
 const P=(px,py)=>[((px-40)/2243-.5)*cw,(.5-(py-30)/1424)*CH];const cx=0,cy=-.7;
 const rp=[[900,1290],[1250,1165],[1700,985],[2000,880],[2190,805]].map(([a,b])=>{const p=P(a,b);return[p[0]+cx,p[1]+cy,0]});
 const rib=new Ribbon(sc,[...rp,[4.75,.5,-1.5],[4.3,2.1,-3.5],[2.4,2.9,-4.8],[1.7,3.8,-4.9]],.13,30);
 const cars=[['car_w',0],['car_b',1.15],['car_w',2.4],['car_b',3.4]].map(([n,o])=>{const s=new Spr(sc,n,{w:(n=='car_w'?199:266)/2243*cw,ord:20});s.o=o;s.hl=[0,1].map(()=>glow(sc,{w:.5,ord:21,tint:[1,.9,.65]}));return s});
 const rings=[0,1,2].map(i=>new Spr(sc,'circ',{w:5,z:-4.9,ord:40+i,add:1}));
 const pin=new Spr(sc,'lokatsiya_pin',{w:2.7,ay:0,z:-4.6,ord:60,shadow:{op:.5,dx:.4,dy:-.15}}),pg=glow(sc,{w:7,z:-4.6,ord:59});
 const fade=new Spr(sc,'fadeB',{w:16,h:7,y:-7.4,z:.5,ord:700});const cr=crit(sc,'01','LOKATSIYA','Mehmonlarga kelish\nqulaymi?',{sa:3.6});const D=dust(sc,36,3);
 sc.pin=pin;
 return t=>{map.set({op:.16,rz:t*.03});gl.op=.7;const pk=sg(t,1.15,1.9,E.out5);pap.set({rz:mix(.5,.05,pk),y:mix(22,3.4,pk)});ring.set({op:.6*pk,rz:t*.1});
  const F=sg(t,-.2,.45,E.out5),Fo=sg(t,1.2,1.75,E.in);five.y=-1.2;five.z=mix(-8,0,F)+Fo*22;five.upd(()=>({op:c01((t+.2)*6)*(1-c01((Fo-.6)/.35)),ry:mix(1.6,0,F),blur:Fo*1.3})).sweep(t,.4,1.3);orb.forEach(s=>{const q=sg(t,-.05+s.i*.07,.55+s.i*.07,E.back),th=s.i*2*PI/5+t*1.5-.6;const R0=mix(.5,3.35,q)+Fo*9;const f=Math.cos(th);s.set({x:Math.sin(th)*R0,y:1.7+f*-1.3+Math.sin(t*2+s.i)*.12,z:f*4+Fo*10,s:q*(.85+.25*f),op:c01(q*3)*(1-c01((Fo-.4)/.4)),br:.75+.3*(f*.5+.5),blur:c01(-f*.7)+Fo*1.4,ord:f>0?955+f:940+f,ry:Math.sin(t*2+s.i)*.25});s.fol=0});f2.y=-3.3;f2.io(t,.3,1.15,'rise',.02,.45);
  const ck=sg(t,1.25,2.05,E.back);C.set({x:cx,y:cy+mix(-17,0,ck)+.06*Math.sin(t*1.2),rz:mix(.2,0,ck),op:t>1.2?1:0}).sweep(kf(t,[2.2,-.3],[3.4,1.6]),.25);
  const vk=sg(t,1.45,2.2,E.back);V.set({x:.35,y:5.1+mix(14,0,vk),op:t>1.4?1:0,br:1.05});vg.set({x:1.7,y:4.4,op:.45*vk});
  cars.forEach(s=>{const k=((t-1.6-s.o)/2.6);const u=c01(k);const p=P(mix(2150,860,u),mix(815,1300,u));const sc_=mix(.5,1.75,u);const vis=k>0&&k<1?Math.min(1,k*8,(1-k)*7):0;s.set({x:p[0]+cx,y:p[1]+cy+C.y-cy+.1,s:sc_,op:vis,z:.05});s.hl.forEach((h,i)=>h.set({x:s.x-s.w*sc_*(i?.12:.4),y:s.y-s.h*sc_*.12,z:.06,s:sc_*.9,op:vis*.8}))});
  const pt=2.05,pd=sg(t,pt-.35,pt+.45,E.bounce);const go=sg(t,5.1,6.1,E.in);pin.set({x:1.7,y:4.3+(1-pd)*13,op:t>pt-.35?1:0,ry:t<pt+.2?0:Math.sin((t-pt)*2.2)*.35*(1-sg(t,4.7,5.1)),sy:1+.1*Math.sin(c01((t-pt+.02)/.5)*PI*3)*(1-c01((t-pt)/.5))}).sweep(((t*.6)%2)-.4,.5);pg.set({x:1.7,y:6.1,op:.5*c01(pd)*(t>pt-.2?1:0)});
  rings.forEach((r,i)=>{const k=c01((t-pt-.02-i*.22)/1.1),k2=((t-3.4-i*.5)%1.5)/1.5;const kk=t>3.4&&k2>0?k2:k;r.set({x:1.7,y:4.3,rx:-1.15,s:mix(.1,1.5,E.out(kk)),op:kk>0&&kk<1?(1-kk)*.95:0})});
  rib.set(sg(t,2.6,4.2,E.ios),1-go,t);
  const sh=t>pt?Math.exp(-(t-pt)*7)*.22:0;
  fade.op=sg(t,1.9,2.2)*(1-go);cr(t,2.15,5.05);D(t,.8);
  const c=sc.c;const hx=1.7-.007*2.7,hy=4.3+(1-.366)*2.7*1518/1071;c.z=mix(kf(t,[-.3,20],[.6,24,E.out],[1.4,25],[5,22.6]),-4.6+1.1,go);c.x=mix(kf(t,[1.3,-.7],[3,.3],[5,.15])*sg(t,1,1.6)+Math.sin(t*70)*sh,hx,sg(t,4.95,5.75));c.y=mix(Math.cos(t*63)*sh,hy,sg(t,4.95,5.75));c.ry=mix(kf(t,[1.3,.05],[5,-.03])*sg(t,1,1.6),0,sg(t,4.9,5.6));
  sc.hole=()=>{const d=c.z+4.6;const k=24/9.6/d;return{c:[.5+(hx-c.x)*k*.5*(16/9),.5+(hy-c.y)*k*.5],rad:.21*2.7*k*.5*(16/9)}}}});

// ===== 4 NARX
const s4=()=>new Scene(sc=>{
 const bg=new Spr(sc,'bg_ivory',{w:34,h:54,z:-30,ord:-400,tint:[1.03,1,.94]}),st=new Spr(sc,'star',{w:42,z:-24,ord:-390,op:.18}),pap=new Spr(sc,'torn_bordo',{w:13,h:13,z:-9,ord:-300,shadow:{op:.4}}),ring=new Spr(sc,'ring',{w:13,z:-7,ord:-290});
 const book=new Spr(sc,'hisob_kitob',{w:7.4,z:-4,ord:-60,shadow:{op:.45}}),bl=new Spr(sc,'bills',{w:9.4,z:-1,ord:-10,shadow:{op:.45}});
 const CJ=TB.calc,cw=CJ[2]*9.4;const calc=new Spr(sc,'calc',{w:cw,z:0,ord:5,shadow:{op:.5,dx:.3,dy:-.35}});
 const disp=[];for(let i=0;i<9;i++){reg('dg'+i,newC(1065,1036,x=>{x.setTransform(531/300,94/300,-64/100,171/100,440,76);x.fillStyle='#1c2218';x.font='78px Mont';x.textAlign='right';x.fillText(i<8?[...Array(5)].map((_,j)=>Math.floor(rnd(i*7+j)*10)).join(' '):'?  ?  ?',282,78)}));disp.push(new Spr(sc,'dg'+i,{w:cw,ord:6}))}
 const G=sc.group();const con=new Spr(sc,'contract',{w:7.4,br:.93,parent:G,ord:100,bend:.0,shadow:{op:.5,dx:.35,dy:-.4}});const u=7.4/1020;
 const rows=['Zal','Taomlar','Bezak','Musiqa','Xizmat haqi'].map((s,i)=>{reg('row'+i,newC(760,110,x=>{x.fillStyle='#4b1420';x.font='68px Mont';x.textBaseline='middle';x.fillText(s,120,52);x.fillStyle='rgba(150,105,50,.55)';x.fillRect(120,98,600,3)}));const y=(700-455-i*138)*u;const r=new Spr(sc,'row'+i,{w:760*u,parent:G,ord:101,x:.1,y});const b=new Spr(sc,'box',{w:82*u,parent:G,ord:101,x:.1-(380-55)*u,y:y+.02});const c=i<4?new Spr(sc,'check',{w:104*u,parent:G,ord:103,x:.1-(380-62)*u,y:y+.1}):null;return{r,b,c,y}});
 const qm=new Text(sc,'?',{size:1.25,col:'bordo',ord:140,sh:.2});
 const pen=new Spr(sc,'pen',{w:2.7,ax:.03,ay:.02,parent:G,ord:120,shadow:{op:.4,dx:.3,dy:-.25}});
 const bills=[];for(let i=0;i<16;i++)bills.push(new Spr(sc,'bill',{w:3.6,z:mix(-12,10,rnd(i+.7)),bend:.5,sd:i,tint:[[1,1,1],[.86,1,.9],[1,.9,.94]][i%3]}));
 const fade=new Spr(sc,'fadeI',{w:16,h:7,y:-7.5,z:.6,ord:700});const cr=crit(sc,'02','NARX','Barcha xizmatlar\nkiradimi?',{ivory:1,size:2.3,sa:1.5});
 const dome=new Spr(sc,'cloche',{w:11,z:4,ord:960,shadow:{op:.6,dy:.3,dx:0}});
 return t=>{st.rz=t*.02;const p=sg(t,-.3,.4,E.out5);pap.set({y:2.6,rz:mix(-.4,-.06,p),s:p});ring.set({y:2.8,rz:-t*.12,op:.8,s:p});
  const a=sg(t,-.1,.55,E.back),o=sg(t,1.85,2.45,E.io);book.set({x:mix(-14,-2.4,sg(t,.25,.9,E.back))+1.0-o*.6,y:5.2,rz:mix(.8,.12,a),blur:o*.9});
  const gx=.0-o*1.0,gy=2.2+o*1.6,gs=mix(1,.8,o);bl.set({x:gx,y:gy+(1-a)*14,rz:mix(-.5,0,a),s:gs,blur:o*.7});
  const pc=sg(t,.3,.85,E.back2);const ox=CJ[0]*9.4,oy=CJ[1]*9.4;const cxx=gx+ox*gs,cyy=gy+oy*gs+(1-pc)*4;calc.set({x:cxx,y:cyy,s:gs*mix(1.6,1,pc),op:c01((t-.28)*10),rz:mix(.5,0,pc),blur:o*.7,z:o*-.5});
  const di=t<1.5?Math.floor(t*14)%8:8;disp.forEach((d,i)=>d.set({x:calc.x,y:calc.y,s:calc.s,rz:calc.rz,op:i==di?calc.op:0,blur:calc.blur,z:calc.z}));
  const k=sg(t,1.9,2.6,E.out5),oo=sg(t,4.35,4.95,E.in);G.position.set(mix(9,.55,k),mix(-12,2.35,k)+oo*3,1);G.rotation.set(mix(-.9,0,k),mix(.8,-.1,k)+.04*Math.sin(t*1.6),mix(-.7,-.07,k));con.sweep(kf(t,[2.7,-.3],[4,1.6]),.2);
  let px=2.6,py=-3.4;rows.forEach((r,i)=>{const s=2.45+i*.12;r.r.op=1;r.r.wipe(sg(t,s,s+.4));r.b.set({s:sg(t,s,s+.3,E.back)});const ct=2.85+i*.32;if(r.c){r.c.op=t>ct?1:0;r.c.wipe(sg(t,ct,ct+.2,E.lin),1,0,.1).set({s:1+.5*(1-sg(t,ct,ct+.3))})}});
  const W=[[2.75,2.4,-3.2]];for(let i=0;i<4;i++){const x=.1-318*u,y=rows[i].y;W.push([2.85+i*.32,x-.3,y],[2.95+i*.32,x-.08,y-.22],[3.05+i*.32,x+.35,y+.36])}W.push([4.15,.1-325*u+.2,rows[4].y-.1],[4.6,.4,rows[4].y-.4]);px=kf(t,...W.map(w=>[w[0],w[1],E.ios]));py=kf(t,...W.map(w=>[w[0],w[2],E.ios]));pen.set({x:px,y:py,op:sg(t,2.5,2.75),rz:.05*Math.sin(t*9)});
  const qk=sg(t,4.1,4.45,E.back2);qm.x=G.position.x-325*u;qm.y=G.position.y+rows[4].y-.45+oo*0;qm.z=1.3;qm.upd(()=>({s:mix(2.4,1,qk),op:c01((t-4.1)*9),rz:.1}));
  bills.forEach((b,i)=>{const s=b.sd,r=(24-b.z)/24,h=26;const y=13-((t*(5.5+3*rnd(s+3))+rnd(s+9)*h)%h);b.set({x:(rnd(s+.2)*13-6.5)*r+Math.sin(t*2+s)*.6,y:y*r,rz:rnd(s+4)*6+t*(rnd(s+5)-.5)*2.4,rx:Math.sin(t*2.3+s)*.9,ry:Math.cos(t*1.9+s*2)*.9,bph:t*5+s,op:(b.z>2?.95:1)*(1-sg(t,1.7+rnd(s)*.5,2.3+rnd(s)*.5)*.85),blur:Math.abs(b.z)/7})});
  fade.op=1;cr(t,.35,4.35);
  const dk=sg(t,4.4,5.02,E.in);dome.set({x:0,y:mix(-17,0,sg(t,4.4,4.98,E.io)),s:mix(1,3.2,dk),op:t>4.4?1:0,rz:mix(-.2,0,dk)});
  const c=sc.c;c.z=kf(t,[-.3,30],[.7,24.5,E.out],[1.9,23],[2.6,24],[4.5,22.6]);c.x=kf(t,[0,.6],[1.9,-.4],[2.7,.2],[4.5,-.1]);c.rz=kf(t,[-.2,-.08],[.8,0,E.out],[4.4,.015]);c.y=0}});

// ===== 5 TAOMLAR
const s5=()=>new Scene(sc=>{
 const bg=bgB(sc,{br:1.1}),g1=glow(sc,{w:36,z:-18,y:2,ord:-300,tint:[1,.45,.2]}),ar=[-9,9,0].map((x,i)=>new Spr(sc,'arch',{w:8,h:17,x,y:4,z:-20,ord:-280,blur:.8})),ring=new Spr(sc,'ring',{w:16,z:-10,y:2,ord:-250});
 const tab=new Spr(sc,'floor',{w:34,h:30,rx:-1.2,y:-3.5,z:-4,ord:-150});
 const pl=['samarqand_oshi','shashlik','salat'].map(n=>new Spr(sc,n,{w:9.8})),ps=pl.map(()=>new Spr(sc,'shadow',{w:11,h:3.6})),pg=pl.map(()=>glow(sc,{w:13}));
 const dome=new Spr(sc,'dome',{w:9.3,ay:0,ord:400}),st=[...Array(7)].map((_,i)=>new Spr(sc,'steam',{w:4.6,add:1,ord:300+i,tint:[1,.9,.78]}));
 const wt=new Spr(sc,'ofitsiant',{h:12,ay:0,z:-1,ord:200,shadow:{op:.55}});
 const wd=['Mazasi','Sifati','Tortilishi'].map(s=>new Text(sc,s+(s=='Tortilishi'?'':','),{f:'I',size:1.3,col:'yel',ord:905,sh:.85}));
 const mq=new Marq(sc,'TAOMLAR',{h:4}),mq2=new Marq(sc,'TAOMLAR',{h:4}),T=new Text(sc,'TAOMLAR',{size:1.85,maxw:8.7,col:'ivory',ord:900,sh:.85}),N=new Text(sc,'03',{size:2.9,fol:.7,ord:-60}),bar=new Spr(sc,'bar',{w:3.2,h:.07,ord:899});
 const fade=new Spr(sc,'fadeB',{w:18,h:7.5,y:-7.6,z:1,ord:700});const D=dust(sc,34,5);
 return t=>{g1.op=.65;ring.set({rz:t*.1,op:.55});ar.forEach(a=>a.br=.75);
  const rot=kf(t,[1.75,0],[2.35,1],[2.75,1],[3.3,2],[9,2]);const wk=sg(t,3.35,4.2,E.out5);const end=sg(t,4.6,5.15,E.in);
  pl.forEach((p,i)=>{const th=(i-rot)*2*PI/3;const f=Math.cos(th);const pk=i?sg(t,1.2,1.8,E.out5):1;let x=Math.sin(th)*4.7,z=-7+f*8.2,y=.2+(1-f)*2.4;
   // yakun: taomlar ofitsiant oldida qator
   const q=[[-2.35,1.1,1.6,.46],[-2.5,3.4,.6,.45],[-2.1,-1.3,2.4,.47]][i];x=mix(x,q[0],wk);y=mix(y,q[1],wk);z=mix(z,q[2],wk);const s=mix(.74+.26*c01(f*.5+.5),q[3],wk);
   p.set({x,y:y+.05*Math.sin(t*2+i),z,s,op:pk,blur:mix(c01((1-f)*.7),0,wk),br:mix(.62+.4*c01(f+.4),1.02,wk),ord:z*10}).sweep(kf(t,[[.9,2.2,3.1][i],-.4],[[1.9,2.9,3.9][i],1.7]),.35);ps[i].set({x,y:y-2.6*s,z:z-.02,s,op:.8*pk,ord:z*10-1});pg[i].set({x,y,z:z-.03,s,op:.28*pk*c01(f+.5),ord:z*10-2})});
  const dk=sg(t,.75,1.45,E.in);dome.set({x:mix(0,3.5,dk),y:-1.6+dk*15,z:1.4,rz:-dk*.5,op:t<1.6?1:0}).sweep(kf(t,[-.1,-.4],[.9,1.8]),.7);
  st.forEach((s,i)=>{const k=((t*.45+i/7)%1);s.set({x:Math.sin(i*2.4)*2.2+Math.sin(t+i)*.3,y:1.2+k*7,z:1.5,rz:i+t*.2,s:.7+k*1.2,op:.5*Math.sin(k*PI)*sg(t,.85,1.3)*(1-wk)})});
  wt.set({x:mix(13,2.45,wk),y:-7.4+Math.abs(Math.sin(t*6))*.14*(1-sg(t,4,4.4)),op:t>3.3?1:0,rz:.012*Math.sin(t*6)}).sweep(kf(t,[3.9,-.3],[4.8,1.6]),.25);
  mq.at(t,9.2,1.5,.2*sg(t,.7,1.4),-.05);mq2.at(-t,-8,1.5,.2*sg(t,.7,1.4),-.05);N.x=-3;N.y=6.9;N.z=-3;N.io(t,.8,4.55,'flip',.1,.7);T.y=-4.5;T.z=1.5;T.io(t,.85,4.6,'boom',.03,.5).sweep(t,1.5,2.6);bar.set({y:-4.92,z:1.5,sx:sg(t,1.1,1.6)*(1-end)});
  wd.forEach((w,i)=>{w.y=-6.1;w.z=1.5;w.io(t,[1.6,2.45,3.35][i],[2.35,3.25,4.6][i],['alt','flip','alt'][i],.02,.4)});fade.op=sg(t,.7,1.1);D(t,.8);
  const c=sc.c;c.z=mix(kf(t,[-.2,7],[.65,24,E.out],[1.6,21],[2.3,23],[2.8,21],[3.4,24.5],[4.6,23.4]),25,end);c.y=kf(t,[-.2,1],[.6,.6],[2,0])-sg(t,4.72,5.12,E.in)*20;c.x=kf(t,[.6,.4],[1.6,-.3],[2.8,.4],[4.6,0]);c.rz=kf(t,[-.2,.06],[.7,0,E.out])}});

// ===== 6 DASTURXON
const s6=()=>new Scene(sc=>{
 const bg=bgB(sc,{w:56,h:90,y:6}),g1=glow(sc,{w:36,z:-18,y:3,ord:-300,tint:[1,.5,.24]}),ar=[-11,0,11].map(x=>new Spr(sc,'arch',{w:9.4,h:20,x,y:4.5,z:-20,ord:-290})),fl=new Spr(sc,'floor',{w:56,h:50,rx:-PI/2,y:-6.2,z:-5,ord:-260});
 const ch=new Spr(sc,'qandil',{w:6.4,ay:1,z:-7,ord:-120}),cg=glow(sc,{w:17,z:-7,ord:-119});
 const cs=[[-3.9,-4.4,-6,7,1],[3.9,-4.4,-6,7,-1],[-1.5,-3.9,-8,7.2,1],[1.9,-3.9,-8,7.2,-1]].map(([x,y,z,h,f],i)=>new Spr(sc,'chair',{h,ay:0,x,y,z,sx:f,f,ord:-60+i,shadow:{op:.5}}));
 const w=10,uu=w/2304,ty=-.6;const sh=new Spr(sc,'shadow',{w:13,h:3.4,ord:-5});const tb=new Spr(sc,'table_empty',{w,ord:0}),full=new Spr(sc,'table_full',{w,ord:30});
 const ord=['p4','p7','b1','b2','p3','p6','p2','p5','p1','g1','g4','g2','g3','fl'];const L=ord.map((n,i)=>{const b=TB[n];const s=new Spr(sc,'t_'+n,{w:(b[2]-b[0])*uu,ord:1+(n=='fl'?20:i)});s.X=((b[0]+b[2])/2-1152)*uu;s.Y=(768-(b[1]+b[3])/2)*uu;s.t0=.95+i*.1+(n=='fl'?.12:0);return s});
 const fd=[['samarqand_oshi',800,600],['shashlik',1570,600],['salat',1185,690]].map(([n,x,y],i)=>{const s=new Spr(sc,n,{w:1.8,ord:40+i,shadow:{op:.5,dx:.03,dy:-.12}});s.X=(x-1152)*uu;s.Y=(768-y)*uu;s.t0=2.65+i*.17;return s});
 const cand=[[860,520],[1525,480]].map(([x,y])=>{const s=glow(sc,{w:2.2,ord:60});s.X=(x-1152)*uu;s.Y=(768-y)*uu;return s});
 const fly=[['dish_297_1045',-1,.1],['dish_1918_1007',1,.3],['dish_1818_633',-1,.55],['dish_1100_904',1,.75]].map(([n,d,a],i)=>{const s=new Spr(sc,n,{h:6,z:9,ord:300+i});s.d=d;s.a=a;return s});
 const fgF=new Spr(sc,'gullar',{w:7,ay:0,z:10,ord:500});
 const fade=new Spr(sc,'fadeB',{w:16,h:7,y:-7.5,z:1,ord:700});const cr=crit(sc,'04','DASTURXON','Yetarli va munosib\nbezatilganmi?',{sa:1.9});const D=dust(sc,34,6);const dim=new Spr(sc,'black',{w:40,h:60,ord:990});
 return t=>{const lit=kf(t,[4.35,1],[4.42,.25],[4.52,.9],[4.62,.15],[4.72,.6],[4.9,0]);const l=.12+.9*lit;tb.br=full.br=.93;[bg,fl,ch,...ar,...cs,...fd].forEach(s=>s.br=l);[tb,full,...L].forEach(s=>s.br=l*.92);ch.br=l*.72;ar.forEach(a=>a.br=.5*l);g1.op=.6*lit;cg.set({y:7.4,op:.35*lit});ch.set({x:0,y:mix(20,11.5,sg(t,.1,1,E.bounce)),rz:.05*Math.exp(-t)*Math.sin(t*4)});
  const k=sg(t,-.15,.5,E.back);const Y=ty+(1-k)*-12;tb.set({y:Y,sy:1+.05*Math.sin(c01((t-.3)/.5)*PI*2)*(1-c01((t-.3)/.5))});sh.set({y:Y-3.05,op:.9*k});
  cs.forEach((c,i)=>{const q=sg(t,.3+i*.13,.95+i*.13,E.bounce);c.y=[-2.6,-2.6,-1.2,-1.2][i]+(1-q)*15;c.rz=(1-sg(t,.3+i*.13,.95+i*.13))*(i%2?-.7:.7);c.op=t>.28+i*.13?1:0;c.blur=.25});
  L.forEach((s,i)=>{const q=sg(t,s.t0,s.t0+.38,E.out),b=sg(t,s.t0,s.t0+.45,E.back2);s.set({x:s.X,y:ty+s.Y+(1-q)*2.6,op:c01((t-s.t0)*7),s:mix(1.35,1,b),rz:(1-q)*(i%2?.25:-.25)})});
  full.set({y:ty,op:sg(t,2.75,2.95,E.lin)}).sweep(kf(t,[3.1,-.3],[4.2,1.6]),.4*lit);
  fd.forEach((s,i)=>{const b=sg(t,s.t0,s.t0+.5,E.back);s.set({x:s.X,y:ty+s.Y+(1-b)*4,s:mix(1.7,1,b),op:c01((t-s.t0)*8)})});
  cand.forEach((s,i)=>s.set({x:s.X,y:ty+s.Y,op:sg(t,2.2,2.6)*(.75+.25*wob(t*7,i))*lit}));
  fly.forEach((s,i)=>{const q=c01((t-s.a)/1.0);s.set({x:-s.d*mix(9,-9,q),y:mix(-4,5,q)+i*.5-1,rz:q*5*s.d+i,ry:q*2,blur:.9,op:q>0&&q<1?1:0,z:8+i})});
  fgF.op=0;fade.op=1;cr(t,.6,4.4);D(t,.9*lit);dim.op=1-c01(lit*3+(t<4.6?1:0));
  const c=sc.c;c.z=kf(t,[-.2,29],[.7,25,E.out],[2.6,23.6],[4.5,22.4]);c.x=kf(t,[-.2,-2.2],[2.4,.9],[4.6,0]);c.ry=kf(t,[-.2,-.09],[2.4,.04],[4.6,0]);c.y=kf(t,[0,1.6],[2.5,.5],[4.6,.2])+16*(1-sg(t,-.1,.5,E.out));c.rx=kf(t,[0,-.04],[2.5,-.01])}});

// ===== foto kartalar (berilgan PNG'lardan yig'iladi)
async function photos(){const hb=await createImageBitmap(await(await fetch('cut/hall_ref.jpg')).blob());const im=n=>TX[n].map.image;
 const card=(n,W,H,draw,b=34)=>reg(n,newC(W,H,x=>{x.fillStyle='#fbf3e2';x.beginPath();x.roundRect(0,0,W,H,14);x.fill();x.save();x.beginPath();x.rect(b,b,W-2*b,H-2*b-70);x.clip();x.translate(b,b);draw(x,W-2*b,H-2*b-70);x.restore();x.save();x.translate(b,b);const w=W-2*b,h=H-2*b-70;const g=x.createRadialGradient(w/2,h*.45,h*.3,w/2,h*.5,h*.85);g.addColorStop(0,'rgba(255,190,110,.10)');g.addColorStop(1,'rgba(30,4,10,.55)');x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()}));
 const bg=(x,w,h,bl=9,z=1.15)=>{x.filter=`blur(${bl}px) brightness(1.25)`;const s=Math.max(w/hb.width,h/(hb.height*.62))*z;x.drawImage(hb,(w-hb.width*s)/2,-hb.height*s*.06,hb.width*s,hb.height*s);x.filter='none'};
 const put=(x,n,cx,by,h)=>{const i=im(n),w=h*i.width/i.height;x.save();x.shadowColor='rgba(20,0,5,.55)';x.shadowBlur=30;x.shadowOffsetY=10;x.drawImage(i,cx-w/2,by-h,w,h);x.restore()};
 card('ph_couple',820,1040,(x,w,h)=>{bg(x,w,h);put(x,'kuyov',w*.66,h*1.42,h*1.3);put(x,'kelin',w*.36,h*1.42,h*1.24)});
 card('ph_table',1000,840,(x,w,h)=>{bg(x,w,h,7,1.3);put(x,'qandil',w*.5,h*.36,h*.5);put(x,'toy_stoli',w*.5,h*.97,h*.66)});
 card('ph_waiter',820,1040,(x,w,h)=>{bg(x,w,h);put(x,'ofitsiant',w*.52,h*1.6,h*1.5)});
 card('ph_hand',1000,760,(x,w,h)=>{bg(x,w,h,12,1.5);const i=im('qol'),W=w*1.02;x.drawImage(i,-w*.01,h*.18,W,W*i.height/i.width)});
 card('ph_venue',1000,800,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a0a1c');g.addColorStop(.6,'#a8432f');g.addColorStop(1,'#e8a35c');x.fillStyle=g;x.fillRect(0,0,w,h);put(x,'toyxona_binolar',w*.5,h*.95,h*.8)});
 // imzo chizig'i, muhr, arka ramkasi, strelka, xona
 reg('sign',newC(700,220,x=>{x.strokeStyle='#5a0f24';x.lineCap='round';x.lineWidth=9;x.beginPath();x.moveTo(30,150);x.bezierCurveTo(90,20,150,10,130,110);x.bezierCurveTo(115,190,70,170,120,120);x.bezierCurveTo(190,50,200,190,250,110);x.bezierCurveTo(280,70,290,170,340,110);x.bezierCurveTo(380,60,390,170,450,105);x.bezierCurveTo(520,40,600,130,670,70);x.stroke()}));
 reg('seal',newC(620,620,x=>{x.translate(310,310);x.fillStyle=STY.gold(x,600,-300);x.beginPath();for(let i=0;i<=72;i++){const a=i*PI/36,r=i%2?290:268;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill();x.fillStyle='#7a1530';x.beginPath();x.arc(0,0,228,0,7);x.fill();x.strokeStyle='#f6d891';x.lineWidth=6;x.beginPath();x.arc(0,0,205,0,7);x.stroke();x.drawImage(TX.check.map.image,-150,-150)}));
 const ap=(x,w,h,o)=>{x.beginPath();x.moveTo(o,h-o);x.lineTo(o,h*.36);x.bezierCurveTo(o,h*.17,w*.28,h*.09,w/2,o);x.bezierCurveTo(w*.72,h*.09,w-o,h*.17,w-o,h*.36);x.lineTo(w-o,h-o);x.closePath()};
 const AW=1000,AH=1640;for(const[n,c]of[['aL','#23395e'],['aR','#8a1530']])reg(n,newC(AW,AH,x=>{ap(x,AW,AH,20);x.save();x.clip();x.filter='blur(16px) brightness(1.1)';const s=AH/hb.height*1.2;x.drawImage(hb,(AW-hb.width*s)/2,-150,hb.width*s,hb.height*s);x.filter='none';x.globalAlpha=.45;x.fillStyle=c;x.fillRect(0,0,AW,AH);x.restore()}));
 reg('aF',newC(AW,AH,x=>{ap(x,AW,AH,20);x.strokeStyle=STY.gold(x,AH);x.lineWidth=30;x.stroke();x.lineWidth=4;x.strokeStyle='#fff0c8';ap(x,AW,AH,44);x.stroke()}));
 // odamlar arka ichida: pastki kesik chizig'i ramka bilan yopiladi
 for(const[n,src,W,dx]of[['inL','menejer_yaqin',1010,-8],['inR','mijoz',860,AW-20-860],['inC','kelin',0,0]])reg(n,newC(AW,AH,x=>{ap(x,AW,AH,24);x.clip();if(!W){put(x,'kuyov',660,AH*1.62,AH*1.38);put(x,'kelin',380,AH*1.62,AH*1.3)}else{const i=im(src),h=W*i.height/i.width;x.drawImage(i,dx,AH-20-h,W,h)}const g=x.createLinearGradient(0,AH*.75,0,AH);g.addColorStop(0,'rgba(20,3,8,0)');g.addColorStop(1,'rgba(20,3,8,.7)');x.globalCompositeOperation='source-atop';x.fillStyle=g;x.fillRect(0,0,AW,AH)}));
 reg('chev',newC(300,180,x=>{x.lineCap='round';x.lineJoin='round';x.lineWidth=44;x.strokeStyle=STY.yel(x,180);x.beginPath();x.moveTo(40,40);x.lineTo(150,136);x.lineTo(260,40);x.stroke()}));
 reg('inp',newC(720,130,x=>{x.fillStyle='#fff';x.strokeStyle='#d9b06a';x.lineWidth=5;x.beginPath();x.roundRect(8,8,704,114,57);x.fill();x.stroke()}));
 reg('typ',newC(560,130,x=>{x.fillStyle='#3a0d16';x.font='38px Bold';x.textBaseline='middle';x.fillText('Menimcha, eng yaxshisi…',0,66)}));
 reg('plc',newC(560,130,x=>{x.fillStyle='#a08a84';x.font='38px Bold';x.textBaseline='middle';x.fillText('Izoh yozing…',0,66)}));reg('cur',newC(10,70,x=>{x.fillStyle='#8a1530';x.fillRect(2,0,6,70)}));
 reg('send',newC(130,130,x=>{x.fillStyle=STY.bordo(x,130);x.beginPath();x.arc(65,65,58,0,7);x.fill();x.strokeStyle='#ffe07a';x.lineWidth=13;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(65,96);x.lineTo(65,36);x.moveTo(38,62);x.lineTo(65,36);x.lineTo(92,62);x.stroke()}));
}
// ===== 7 XIZMAT MADANIYATI
const s7=()=>new Scene(sc=>{
 const bg=bgB(sc,{w:44,h:66}),red=glow(sc,{w:40,z:-12,ord:-300,tint:[.9,.06,.12]}),warm=glow(sc,{w:36,z:-11,ord:-299,tint:[1,.5,.24]});
 const ar=[-8,0,8].map(x=>new Spr(sc,'arch',{w:7,h:16,x,y:4,z:-16,ord:-280})),fl=new Spr(sc,'floor',{w:44,h:40,rx:-PI/2,y:-6.6,z:-4,ord:-260}),ring=new Spr(sc,'ring',{w:13,z:-8,ord:-250});
 const beams=[-1,1].map(()=>new Spr(sc,'beam',{add:1,w:9,h:25,ay:1,y:13.5,z:-3,ord:-100,tint:[1,.8,.52]}));
 const qa=[1.7].map(x=>new Spr(sc,'qandil',{w:5.4,ay:1,x,z:-10,ord:-150}));
 const tb=new Spr(sc,'toy_stoli',{w:6.4,ay:0,x:0,z:-9,ord:-140,shadow:{op:.5}});
 const M=new Spr(sc,'menejer',{h:11.6,ay:0,ord:10,shadow:{op:.6}}),Wt=new Spr(sc,'ofitsiant',{h:11.4,ay:0,ord:0,shadow:{op:.55}});
 const N=new Text(sc,'05',{size:2.9,fol:.7,ord:-60}),eng=new Text(sc,'Eng muhimi —',{f:'I',size:1.1,col:'yel',ord:905,sh:.9}),X1=new Text(sc,'XIZMAT',{size:2.1,maxw:9.2,col:'ivory',ord:900,sh:.9}),X2=new Text(sc,'MADANIYATI',{size:1.9,maxw:9.3,col:'ivory',ord:900,sh:.9}),hur=new Text(sc,'Mijozga hurmat',{f:'I',size:1.1,col:'yel',ord:905,sh:.9});
 const mq=new Marq(sc,'XIZMAT MADANIYATI',{h:4}),mq2=new Marq(sc,'XIZMAT MADANIYATI',{h:4});
 const fade=new Spr(sc,'fadeB',{w:20,h:9,y:-6.4,z:1.4,ord:700});
 // B: kelishuv
 const G=sc.group(),con=new Spr(sc,'contract',{w:6.2,br:.93,parent:G,ord:100,shadow:{op:.6,dx:.35,dy:-.45}}),u=6.2/1020;
 const rw=['Zal','Taomlar','Bezak','Xizmat'].map((s,i)=>{reg('kr'+i,newC(700,110,x=>{x.fillStyle='#4b1420';x.font='58px Bold';x.textBaseline='middle';x.fillText(s,110,54);x.fillStyle='rgba(150,105,50,.5)';x.fillRect(110,100,560,3)}));const y=(700-440-i*120)*u;return{r:new Spr(sc,'kr'+i,{w:700*u,parent:G,ord:101,x:.1,y}),c:new Spr(sc,'check',{w:96*u,parent:G,ord:103,x:-300*u,y:y+.05})}});
 const sg1=new Spr(sc,'sign',{w:3,parent:G,ord:104,x:.9,y:-2.75}),pen=new Spr(sc,'pen',{w:2.7,ax:.03,ay:.02,parent:G,ord:120,shadow:{op:.4,dx:.3,dy:-.25}}),seal=new Spr(sc,'seal',{w:2.5,ord:130,shadow:{op:.6,dx:.12,dy:-.2}}),shock=[0,1].map(i=>new Spr(sc,'circ',{w:5,add:1,ord:128+i}));
 const hs=new Spr(sc,'ph_hand',{w:4.5,ord:125,shadow:{op:.6}});
 const K1=new Text(sc,'KELISHUVGA',{size:1.6,maxw:9.2,col:'ivory',ord:900,sh:.9}),K2=new Text(sc,'amal qiladi',{f:'I',size:1.3,col:'yel',ord:905,sh:.9});
 // C: muammo -> yechim
 const aw=4.95,mkA=(L)=>{const g=sc.group();return{g,b:new Spr(sc,L?'aL':'aR',{w:aw,parent:g,ord:200,shadow:{op:.6}}),p:new Spr(sc,L?'inL':'inR',{w:aw,parent:g,ord:205}),f:new Spr(sc,'aF',{w:aw,parent:g,ord:210})}};const AL=mkA(1),AR=mkA(0);
 const CP=new Spr(sc,'inC',{w:aw,parent:AR.g,ord:205});const wv=[...Array(5)].map((_,i)=>new Spr(sc,'circ',{w:6,add:1,ord:215+i,tint:[1,.25,.25]})),link=new Ribbon(sc,[[-3.4,.4,1.2],[-1.6,-.9,1.8],[0,-.2,2],[1.6,-.9,1.8],[3.4,.4,1.2]],.09,230),lg=glow(sc,{w:7,ord:229,tint:[1,.8,.45]});
 const P1=new Text(sc,'MUAMMO',{size:2.1,maxw:9.2,col:'ivory',ord:905,sh:.9}),P2=new Text(sc,'YECHIM',{size:2.1,maxw:9.2,col:'yel',ord:905,sh:.9}),P3=new Text(sc,'topib beradi',{f:'I',size:1.25,col:'ivory',ord:905,sh:.9});
 // D: yakuniy fikr
 const dbg=new Spr(sc,'bg_bordo',{w:44,h:66,z:-20,ord:290}),dg=glow(sc,{w:30,z:-12,ord:291,tint:[1,.5,.24]}),dr=new Spr(sc,'ring',{w:13,z:-6,ord:292}),V=new Spr(sc,'toyxona_binolar',{w:9.6,ord:300,shadow:{op:.7,dy:-.5}}),vz=[-1,1].map(()=>new Spr(sc,'gullar',{h:4.2,ay:0,ord:305,shadow:{op:.5}})),qd=new Spr(sc,'qandil',{w:5,ay:1,ord:296});
 const PH=[['ph_table',5.0,-1.75,4.6,-3,.12],['ph_waiter',3.9,2.6,4.1,-2.4,-.11],['ph_hand',4.9,1.95,-.75,.2,.08],['ph_venue',4.4,-2.45,-1.1,-1,-.09],['ph_couple',4.5,-.15,1.75,2.2,-.03]].map(([n,w,x,y,z,r],i)=>{const s=new Spr(sc,n,{w,ord:320+i*4,shadow:{op:.65,dx:.15,dy:-.3}});Object.assign(s,{X:x,Y:y,Z:z,R:r,i});return s});
 const F=[['Chiroyli restoran','I','yel',1.1],['KO‘ZNI','A','ivory',1.8],['QUVONTIRADI','A','ivory',1.6],['sifatli xizmat esa','I','yel',1.1],['YAXSHI XOTIRA','A','ivory',1.5],['QOLDIRADI','A','yel',1.7]].map(([s,f,col,size])=>new Text(sc,s,{f,col,size,maxw:9.2,ord:905,sh:.95}));
 const fl2=new Spr(sc,'glow',{w:50,add:1,ord:880,tint:[1,.9,.7]});const D=dust(sc,46,7,{ord:750});
 return t=>{
  const on=sg(t,.08,.5),oA=sg(t,4.15,4.75,E.in),c=sc.c;const inA=t<4.8;
  // A
  const L=kf(t,[.05,0],[.2,.7],[.28,.2],[.45,1],[4.2,1],[4.7,.55]);bg.br=.3+.7*L;ar.forEach(a=>a.br=.62*L);fl.op=.95*L*(t<10.7?1:0);ring.set({y:2.6,rz:t*.12,op:.75*on*(t<10.7?1:0)});
  beams.forEach((b,i)=>b.set({op:.45*on*(1-oA),rz:(i?-1:1)*mix(.5,.16,sg(t,0,1.1))+.03*Math.sin(t*1.3+i)}));qa.forEach((q,i)=>q.set({y:mix(24,12.6,sg(t,.1+i*.1,1+i*.1,E.bounce)),br:.8*L,rz:.05*Math.exp(-t)*Math.sin(t*4+i)}));tb.set({y:-5.8,br:.7*L,blur:.5,op:1-oA});
  const m=sg(t,.1,.85,E.out5),w=sg(t,.45,1.25,E.out5);M.set({x:mix(-10,-1.55,m)-oA*10,y:-6.9,z:1,br:mix(.1,1.03,sg(t,.2,.6)),rz:.006*Math.sin(t*1.6),blur:(1-m)*1.4+oA*1.5,op:t<4.8?1:0}).sweep(kf(t,[1.2,-.4],[2.4,1.6]),.25);
  Wt.set({x:mix(12,2.55,w)+oA*10,y:-6.5+Math.abs(Math.sin(t*7))*.14*(1-sg(t,.9,1.3)),z:-1.6,br:1.0,rz:.008*Math.sin(t*1.4+1),blur:(1-w)*1.4+oA*1.5,op:t<4.8?c01((t-.4)*6):0}).sweep(kf(t,[1.6,-.4],[2.8,1.6]),.25);
  const mk=.2*sg(t,.9,1.5)*(1-sg(t,10.4,10.7));mq.at(t,9.4,1.7,mk,-.05);mq2.at(-t,-7.8,1.7,mk,-.05);
  N.x=-3;N.y=7.0;N.z=-3;N.io(t,.8,4.1,'flip',.1,.7);eng.y=-2.55;eng.z=1.6;eng.io(t,.6,2.75,'alt',.02,.5);hur.y=-2.55;hur.z=1.6;hur.io(t,2.85,4.1,'flip',.022,.5);X1.y=-4.35;X1.z=1.6;X1.io(t,1.05,4.1,'boom',.05,.55).sweep(t,1.9,3);X2.y=-6.05;X2.z=1.6;X2.io(t,1.4,4.15,'boom',.04,.55).sweep(t,2.1,3.3);
  // B
  const k=sg(t,4.3,5.05,E.out5),oB=sg(t,7.1,7.65,E.in),hb=t>4.25&&t<7.7;G.visible=hb;G.position.set(mix(8,.55,k)-oB*2,mix(-10,2.7,k)+oB*3,mix(6,0,k)-oB*22);G.rotation.set(mix(-1,0,k)-oB*.8,mix(1.4,-.16,k)+.22*Math.sin((t-4.4)*1.1)*k+oB*2.2,mix(-.6,-.05,k));con.op=hb?1-sg(t,7.45,7.65):0;con.sweep(kf(t,[5,-.3],[6.3,1.6]),.22);
  rw.forEach((r,i)=>{const s=4.75+i*.16;r.r.op=con.op;r.r.wipe(sg(t,s,s+.3));r.c.set({op:t>s+.15?con.op:0,s:1+.6*(1-sg(t,s+.15,s+.4))}).wipe(sg(t,s+.15,s+.35,E.lin),1,0,.1)});
  const sk=sg(t,5.4,6.05,E.ios);sg1.op=t>5.4?con.op:0;sg1.wipe(sk,1,0,.03);pen.set({x:.9-1.5+3*sk+.05,y:-2.75+.18*Math.sin(sk*22)*(sk<1?1:0)+sg(t,6.05,6.4)*1.5,z:.3,op:con.op*sg(t,5.1,5.35)*(1-sg(t,6.15,6.4)),rz:.06*Math.sin(t*20)*(sk>0&&sk<1?1:0)});
  const ss=sg(t,6.2,6.42,E.in),jolt=t>6.42?Math.exp(-(t-6.42)*9):0;seal.set({x:3.0,y:.2+oB*3,z:mix(13,1.2,ss)-oB*20,rz:mix(1,-.18,ss),op:t>6.2?1-sg(t,7.4,7.6):0,blur:(1-ss)*1.2}).sweep(kf(t,[6.45,-.4],[7.2,1.6]),.7);shock.forEach((s,i)=>{const q=c01((t-6.42-i*.1)/.6);s.set({x:3.0,y:.2,z:1.1,s:mix(.3,1.9,E.out(q)),op:q>0&&q<1?(1-q)*.9:0})});
  const hk=sg(t,5.0,5.65,E.back);hs.set({x:mix(-12,-2.2,hk)-oB*10,y:-1.0,z:.8,rz:mix(-.6,.09,hk),op:hb?c01(hk*4):0,blur:oB});
  K1.y=-4.6;K1.z=1.6;K1.io(t,4.75,7.05,'track',.03,.55).sweep(t,5.5,6.6);K2.y=-6.1;K2.z=1.6;K2.io(t,5.3,7.05,'alt',.025,.5);
  // C
  const a1=sg(t,7.35,8.05,E.out5),a2=sg(t,8.55,9.2,E.out5),heal=sg(t,8.9,9.6,E.ios),oC=sg(t,10.1,10.6,E.in),hc=t>7.3&&t<10.9;const ten=(1-heal)*pulse(t,7.5,9.1,.2,.4);
  AR.g.visible=hc;AL.g.visible=hc&&t>8.5;AR.g.position.set(mix(13,mix(.0,2.62,a2),a1),1.4+oC*1,mix(4,-1,a1)-oC*0);AR.g.rotation.set(0,mix(-1.6,-.10*heal,a1)+(t<9.55?sg(t,9.2,9.55,E.in)*1.57:-1.57*(1-sg(t,9.55,9.95,E.out))),Math.sin(t*46)*.006*ten);AL.g.position.set(mix(-13,-2.62,a2),1.4+oC*1,-1);AL.g.rotation.set(0,mix(1.6,.10*heal,a2)+0,0);AR.g.position.x+=oC*13;AL.g.position.x-=oC*13;
  for(const[A,v]of[[AR,mix(.6,1.04,heal)],[AL,mix(.75,1.04,heal)]]){const op=1-sg(t,10.7,10.88);A.b.set({op,br:v*.9});A.p.set({op,br:v,z:.25,sat:A==AR?mix(.4,1,heal):1});if(A==AR){A.p.op=t<9.55?op:0;CP.set({op:t<9.55?0:op,z:.25,br:1})}A.f.set({op,z:.4,br:v}).sweep(((t*.5)%1.8)-.3,.4)}
  red.set({y:2,op:.8*pulse(t,7.35,9.2,.3,.6)*(.8+.2*Math.sin(t*14))});warm.set({y:2,op:t<7.3?.55*on:.8*heal});wv.forEach((b,i)=>{const q=((t-7.6)*.9-i*.2)%1;b.set({x:AR.g.position.x-.8,y:2,z:.6,s:mix(.2,1.6,q),op:q>0&&hc?ten*(1-q)*.8:0})});
  link.set(sg(t,9.0,9.7,E.ios),hc?1-sg(t,10.1,10.3):0,t);lg.set({x:0,y:-.2,z:1.5,op:hc?sg(t,9.3,9.8)*(1-oC)*.6:0});
  P1.y=-5.0;P1.z=1.8;P1.x=Math.sin(t*50)*.05*ten;P1.io(t,7.6,8.95,'boom',.04,.45);P2.y=-5.0;P2.z=1.8;P2.io(t,9.1,10.15,'flip',.045,.55).sweep(t,9.6,10.4);P3.y=-6.5;P3.z=1.8;P3.io(t,9.4,10.15,'rise',.02,.45);
  // D
  const hd=t>10.5,d0=sg(t,10.5,10.8);dbg.op=d0;dg.set({y:2.5,op:.7*d0});dr.set({y:2.6,rz:t*.15,op:.7*d0});
  const vk=sg(t,10.55,11.2,E.back),fv=sg(t,12.5,12.95,E.in);V.set({x:0,y:mix(-14,1.9,vk)+fv*.3,z:-1-fv*0,s:mix(1,.35,fv),ry:mix(.5,0,vk)+fv*1.5,op:hd?1-sg(t,12.85,12.95):0,br:1.08}).sweep(kf(t,[11.3,-.4],[12.4,1.7]),.55);vz.forEach((v,i)=>{const q=sg(t,10.95+i*.12,11.55+i*.12,E.back);v.set({x:(i?1:-1)*3.7,y:mix(-16,-2.6,q)-fv*14,z:.6,op:hd?c01(q*4):0})});qd.set({x:0,y:mix(22,11.2,sg(t,10.8,11.6,E.bounce))+fv*12,z:-3,op:hd?1:0,rz:.05*Math.sin(t*2.5)});
  PH.forEach(p=>{const s=12.6+p.i*.2,q=sg(t,s,s+.7,E.out5);p.set({x:mix(p.i%2?9:-9,p.X,q)+.06*Math.sin(t*1.2+p.i),y:mix(p.i<2?14:-12,p.Y,q)+.07*Math.sin(t*1.5+p.i*2),z:mix(12,p.Z,q),rz:mix((p.i%2?1:-1)*1.6,p.R,q),ry:mix(p.i%2?1.6:-1.6,0,q)+.1*Math.sin(t*1.1+p.i),op:t>s?1:0,blur:(1-q)*1.1}).sweep(kf(t,[s+.6,-.4],[s+1.5,1.6]),.3)});
  const fy=[-3.0,-4.75,-6.35,-3.75,-5.15,-6.75];F.forEach((x,i)=>{x.y=fy[i];x.z=2.6;const a=[10.95,11.25,11.5,12.8,13.15,13.6][i];x.io(t,a,i<3?12.45:99,['alt','boom','track','alt','boom','flip'][i],.026,.5);if(i==2)x.sweep(t,11.9,12.6);if(i==5)x.sweep(t,14.1,15)});
  fl2.op=.55*pulse(t,10.3,10.95,.25,.4);fade.set({op:hd?.95:.95*sg(t,.5,1),y:-6.4});D(t,.9);
  const go=sg(t,14.6,15.1,E.in);c.z=mix(kf(t,[0,20],[1.1,24.4,E.out],[4.1,23.2],[4.7,24],[7,23],[7.6,24.4],[10.3,23.4],[10.9,24.6],[12.5,23.4],[13.3,24.4],[14.7,23.6]),18,go);c.x=kf(t,[0,1.6],[1.4,-.25,E.out],[4.1,.3],[4.8,-.2],[7,.3],[9,-.2],[12.4,.3],[15,-.2])+Math.sin(t*61)*(.05*ten+.12*jolt);c.y=kf(t,[0,1.4],[1.3,0],[15,0])+Math.cos(t*57)*.12*jolt;c.ry=kf(t,[0,.09],[1.4,-.012],[4.1,.012],[15,0]);c.rz=kf(t,[7.4,0],[8,.02],[9.6,0])}});

// ===== 8 CTA
const s8=()=>new Scene(sc=>{
 const bg=bgB(sc,{br:1.05}),g1=glow(sc,{w:34,z:-16,y:2,ord:-300,tint:[1,.45,.2]}),ring=new Spr(sc,'ring',{w:14,z:-9,y:.6,ord:-250}),mq=new Marq(sc,'SAMARQAND',{h:4}),mq2=new Marq(sc,'SAMARQAND',{h:4});
 const G=sc.group(),w=7.8,u=w/1184,cb=new Spr(sc,'clipboard',{w,parent:G,ord:100,shadow:{op:.6,dx:.35,dy:-.45}});
 const rows=['LOKATSIYA','NARX','TAOMLAR','DASTURXON','XIZMAT MADANIYATI'].map((s,i)=>{reg('cr'+i,newC(840,120,x=>{x.font='74px Black';x.fillStyle=STY.bordo(x,110);const m=x.measureText(s).width;x.save();const k=Math.min(1,680/m);x.scale(k,k);x.fillText(s,0,82/k-(k<1?6:0));x.restore();x.fillStyle='rgba(120,70,40,.5)';x.fillRect(0,112,680,3)}));const y=(800-470-i*212)*u;return{b:new Spr(sc,'box',{w:130*u,parent:G,ord:101,x:-330*u,y}),c:new Spr(sc,'check',{w:170*u,parent:G,ord:103,x:-318*u,y:y+.12}),r:new Spr(sc,'cr'+i,{w:840*u,parent:G,ord:102,x:170*u,y:y-.02})}});
 const V=[0,1].map(i=>new Spr(sc,'toyxona_binolar',{w:6.2,z:-9-i,ord:-100+i,shadow:{op:.6}}));
 const pw=4.3,pu=pw/820,PG=sc.group(),ph=new Spr(sc,'phone',{w:pw,br:.95,parent:PG,ord:200,shadow:{op:.65,dx:.4,dy:-.4}});
 const cm=['Qaysi to‘yxona?','Men tavsiya qilaman','Narxi qanday?'].map((s,i)=>{reg('cm'+i,newC(620,160,x=>{x.fillStyle='#fffaf0';x.shadowColor='rgba(80,30,20,.35)';x.shadowBlur=14;x.shadowOffsetY=5;x.beginPath();x.roundRect(16,12,588,130,40);x.fill();x.shadowColor='transparent';x.fillStyle=['#7a1530','#c9912f','#3a1a1c'][i];x.beginPath();x.arc(84,77,38,0,7);x.fill();x.fillStyle='#f6ead4';x.beginPath();x.arc(84,66,13,0,7);x.fill();x.beginPath();x.arc(84,102,23,PI,0);x.fill();x.fillStyle='#2a1416';x.font='38px Bold';x.fillText(s,142,91)}));return new Spr(sc,'cm'+i,{w:5.1,parent:PG,ord:210+i,shadow:{op:.4,dx:.05,dy:-.12}})});
 const inp=new Spr(sc,'inp',{w:6.6,parent:PG,ord:220,shadow:{op:.5,dx:.05,dy:-.15}}),typ=new Spr(sc,'typ',{w:4.75,parent:PG,ord:222}),plc=new Spr(sc,'plc',{w:4.75,parent:PG,ord:221}),cur=new Spr(sc,'cur',{w:.08,h:.62,parent:PG,ord:223}),send=new Spr(sc,'send',{w:1.08,parent:PG,ord:224}),tap=new Spr(sc,'circ',{w:1.8,add:1,parent:PG,ord:225});
 const Bb=[['Nomini\nyozing',-2.9,-3.1,2.4,3.0,1],['?',3.85,3.5,1.0,1.8,-1],['?',-4.0,1.1,.4,1.7,1],['Siz-chi?',2.95,-3.0,2.2,2.7,-1]].map(([s,x,y,z,w,f],i)=>{const B=TX.bubble;reg('bb'+i,newC(B.w,B.h,c=>{c.save();if(f>0){c.translate(B.w,0);c.scale(-1,1)}c.drawImage(B.map.image,0,0);c.restore();c.textAlign='center';c.fillStyle='#4a0a1a';const X=B.w*(f>0?.52:.48),L=s.split('\n');c.font=(s=='?'?480:L.length>1?190:180)+'px Black';L.forEach((l,j)=>c.fillText(l,X,L.length>1?B.h*.36+j*205:s=='?'?B.h*.58:B.h*.46))}));const b=new Spr(sc,'bb'+i,{w,ord:300+i,shadow:{op:.55}});Object.assign(b,{X:x,Y:y,Z:z,f});return b});
 const T=[['SAMARQANDDA','ivory',1.3,7.55,'track'],['QAYSI TO‘YXONANI','yel',1.3,6.3,'boom'],['TAVSIYA QILASIZ?','ivory',1.3,5.05,'flip']].map(([s,col,size,y,m])=>{const x=new Text(sc,s,{col,size,maxw:9.2,ord:900,sh:.9});x.y=y;x.m=m;return x});
 const C1=new Text(sc,'Izohlarda',{f:'I',size:1.35,col:'yel',ord:900,sh:.95}),C2=new Text(sc,'yozib qoldiring',{f:'I',size:1.35,maxw:9,col:'yel',ord:900,sh:.95}),ch=[0,1].map(i=>new Spr(sc,'chev',{w:1.1,ord:901}));
 const fade=new Spr(sc,'fadeB',{w:18,h:7,z:1,ord:700}),fadeT=new Spr(sc,'fadeB',{w:18,h:8.6,y:7.6,z:1,sy:-1,ord:690});const D=dust(sc,40,8);
 return t=>{g1.op=.7;ring.set({rz:t*.12,op:.7});mq.at(t,1.8,1.8,.16*sg(t,2.2,2.8),-.05);mq2.at(-t,-3.4,1.8,.16*sg(t,2.2,2.8),-.05);
  const k=sg(t,-.15,.55,E.out5),o=sg(t,2.15,2.7,E.io);G.position.set(0,mix(-3,.9,k),mix(10,0,k)-o*16);G.rotation.set(mix(.9,0,k),mix(-1.1,0,k)+.12*Math.sin(t*2)+o*2.2,mix(.3,0,k));const go=1-sg(t,2.35,2.7,E.lin);cb.op=go;cb.sweep(kf(t,[.4,-.4],[1.9,1.6]),.3);
  rows.forEach((r,i)=>{const s=.3+i*.27;r.r.op=go;r.r.wipe(sg(t,s,s+.3));r.b.set({op:go,s:sg(t,s-.1,s+.15,E.back)});r.c.set({op:t>s+.12?go:0,s:1+.7*(1-sg(t,s+.12,s+.4))}).wipe(sg(t,s+.12,s+.3,E.lin),1,0,.1)});
  V.forEach((v,i)=>{const q=sg(t,2.4+i*.15,3.1+i*.15,E.back);v.set({x:[-3.9,4.1][i]*mix(3,1,q),y:[-1.2,.6][i],op:c01(q*4),blur:.35,br:.75})});
  const p=sg(t,2.5,3.2,E.back),sent=5.0;PG.visible=t>2.45;PG.position.set(0,mix(-16,-.35,p)+.06*Math.sin(t*1.7),0);PG.rotation.set(0,mix(1.6,0,p)+.12*Math.sin(t*1.3),mix(.4,-.02,p));ph.sweep(kf(t,[3.2,-.4],[4.5,1.6]),.3);
  const push=sg(t,sent+.02,sent+.35,E.out5)*0;cm.forEach((c,i)=>{const q=sg(t,3.05+i*.28,3.4+i*.28,E.back);c.set({x:[-.25,.3,-.1][i],y:3.0-i*1.35-(1-q)*1,op:c01((t-3.05-i*.28)*8),s:mix(.6,1,q),z:.3+.15*i})});
  const iq=sg(t,3.7,4.05,E.back),tk=sg(t,4.05,4.85,E.lin);inp.set({y:-1.15,s:iq,op:c01(iq*3),z:.8});typ.set({x:-.5,y:-1.15,z:.85,op:t>4.0&&t<sent+.05?1:0}).wipe(Math.floor(tk*23)/23,1,0,.01);cur.set({x:-2.85+4.35*tk,y:-1.15,z:.86,op:t>3.95&&t<sent+.05&&(tk>0&&tk<1||Math.sin(t*14)>0)?1:0});send.set({x:2.65,y:-1.15,z:.87,s:iq*(1-.22*pulse(t,sent-.1,sent+.15,.08,.12)),op:c01(iq*3)});plc.set({x:-.5,y:-1.15,z:.84,op:t<4.05?c01(iq*3):sg(t,sent+.1,sent+.35)});const tq=c01((t-sent)/.5);tap.set({x:2.65,y:-1.15,z:.9,s:mix(.3,1.9,tq),op:tq>0&&tq<1?1-tq:0});
  Bb.forEach((b,i)=>{const s=[5.05,3.5,3.75,5.2][i],q=sg(t,s,s+.75,E.spring),m=sg(t,s,s+.5,E.out);b.set({x:mix(1.2,b.X,m),y:mix(-.8,b.Y,m)+1.2*Math.sin(m*PI)+.12*Math.sin(t*2+i*2),z:b.Z,s:q,op:t>s?1:0,rz:.05*Math.sin(t*1.8+i*3)+(1-m)*.9}).sweep(((t*.7+i*.4)%2.2)-.4,.45)});
  T.forEach((x,i)=>{x.z=1.2;x.io(t,2.45+i*.22,99,x.m,.022,.5)});T[1].sweep(t,3.3,4.6);
  C1.y=-5.05;C1.z=1.5;C1.io(t,3.9,99,'alt',.03,.5);C2.y=-6.35;C2.z=1.5;C2.io(t,4.1,99,'rise',.02,.45);const pu2=1+.03*Math.sin(t*7)*sg(t,4.7,5);C1.s=C2.s=pu2;ch.forEach((c,i)=>c.set({x:0,y:-7.25-i*.42-.18*Math.abs(Math.sin(t*4)),z:1.5,op:sg(t,4.6,4.9)*(.45+.55*Math.max(0,Math.sin(t*8-i*1.1)))}));
  fade.op=sg(t,2.5,3);fade.y=-6.6;fadeT.op=.95*sg(t,2.3,2.8);D(t,.9);const c=sc.c;c.z=kf(t,[-.1,20],[.7,24.4,E.out],[2.1,23],[2.9,24.6],[6.6,23.8]);c.y=kf(t,[0,.6],[2.1,.1],[2.9,0]);c.x=kf(t,[2.6,-.4],[6.6,.25])*sg(t,2.2,2.7);c.rz=kf(t,[-.1,-.05],[.7,0,E.out])}});

// ===== 9 IMZO
const s9=()=>new Scene(sc=>{const bg=bgB(sc,{br:.55}),g=glow(sc,{w:22,z:-6,y:.4,ord:-200,tint:[1,.35,.2]}),ring=new Spr(sc,'ring',{w:11.5,z:-5,y:.2,ord:-190});
 const A=new Text(sc,'AKOBIR',{size:1.75,ls:.2,ord:900}),M=new Text(sc,'MARKETING & STRATEGIYA',{f:'I',size:.52,ls:.06,maxw:9,col:'yel',ord:900}),b=new Spr(sc,'bar',{w:5,h:.06,ord:899});const D=dust(sc,44,9);
 return t=>{g.op=.3*sg(t,0,1);ring.set({op:.28*sg(t,.1,1),rz:t*.1,s:mix(.7,1,sg(t,0,1.4,E.out5))});A.y=.2;A.io(t,.15,99,'track',.05,.8).sweep(t,.9,1.9);b.set({y:-.45,sx:sg(t,.65,1.2,E.io),op:t>.6?1:0});M.y=-1.35;M.io(t,.75,99,'rise',.018,.5);D(t,.6,.2);sc.c.z=mix(22.5,24,sg(t,-.2,2.4,E.out))}});

const B=[s1,s2,s3,s4,s5,s6,s7,s8,s9];const inst=[];const S=i=>inst[i]||(inst[i]=B[i]());
export function starts(){let a=0;return DUR.map(d=>{const s=a;a+=d;return s}).concat(a)}
// o'tishlar: [turi, oldin, keyin]
const TR=[['arch',.42,.12],['dot',.30,.16],['pin',.62,.25],['x',.1,.08],['x',.08,.06],['x',.12,.12],['flash',.18,.22],['close',.3,.3]];
export function stateAt(t){const st=starts();let i=0;while(i<8&&t>=st[i+1])i++;const loc=(j,t)=>(t-st[j])*NAT[j]/DUR[j];
 const mk=(j)=>{const[m,a,b]=TR[j],T0=st[j+1]-a,p=c01((t-T0)/(a+b));const A=S(j),Bn=S(j+1),ta=loc(j,t),tb=loc(j+1,t);const r={A,ta,B:Bn,tb,p};
  if(m=='arch'){r.mode=2;r.rad=E.in(p)*1.75;r.c=[.5,.5]}
  if(m=='dot'){A.at(ta);r.mode=3;r.rad=E.in(p)*1.35;r.c=A.hole().c;r.p=1}
  if(m=='pin'){A.at(ta);const h=A.hole();r.mode=3;r.rad=p>=.995?3:h.rad*(1+.0*p);r.c=h.c;r.p=.25}
  if(m=='x'){r.mode=1;r.p=E.ios(p)}
  if(m=='flash')r.mode=4;
  if(m=='close'){r.mode=3;r.A=Bn;r.ta=tb;r.B=A;r.tb=ta;r.rad=(1-E.io(p))*1.2;r.p=1;r.c=[.5,.52]}return r};
 if(i<8&&t>=st[i+1]-TR[i][1])return mk(i);if(i>0&&t<st[i]+TR[i-1][2])return mk(i-1);return{A:S(i),ta:loc(i,t)}}
export async function init(dur){if(dur)DUR=dur;for(const[n,f]of[['Black','black'],['Bold','bold'],['Mont','mont']]){const F=new FontFace(n,`url(fonts/${f}.woff2)`);await F.load();document.fonts.add(F)}common();TB=await(await fetch('cut/table.json')).json();TB.calc=await(await fetch('cut/calc.json')).json();await load(ASSETS);await photos();document.body.append(canvas);return starts()}
window.VID={init,total:()=>starts().at(-1),shot:(t,fast)=>{const n=frame(stateAt,t,fast);return n},save:async(name,q=.97)=>{const b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));await fetch('/save/'+name,{method:'POST',body:b})}};
