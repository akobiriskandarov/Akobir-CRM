import {THREE,c01,mix,E,sg,pulse,kf,rnd,wob,reg,newC,TX,Spr,Scene,Text,Ribbon,glow,dust,common,load,STY,FT,frame,canvas} from './engine.js';
const PI=Math.PI;
export const ASSETS='bg_bordo bg_ivory torn_bordo torn_ivory torn_gold steam toyxona_binolar shahar_kochalari lokatsiya_pin qandil samarqand_oshi shashlik salat gullar stullar toy_stoli kuyov kelin menejer ofitsiant hisob_kitob qol bubble chair pen contract calc bills bill mijoz menejer_yaqin car_b car_w dome cloche dish_1100_904 dish_1818_633 dish_1918_1007 dish_297_1045 clipboard phone table_empty table_full t_p1 t_p2 t_p3 t_p4 t_p5 t_p6 t_p7 t_g1 t_g2 t_g3 t_g4 t_fl t_b1 t_b2'.split(' ');
// Sahnalar davomiyligi (soniya) — diktor ovoziga moslash uchun faqat shu qator o'zgaradi
export const NAT=[4,6,6,5,5,5,11,5.6,2.4];
export let DUR=[...NAT];
let TB={};
const crit=(sc,num,name,sub,o={})=>{const iv=o.ivory;const N=new Text(sc,num,{size:3.4,fol:.7,col:iv?'bordo':'gold',ord:o.nord??-60}),T=new Text(sc,name,{size:o.size||1.75,maxw:9.3,col:iv?'bordo':'gold',ord:900,sh:.8}),S=new Text(sc,sub,{f:'I',size:.92,maxw:9.4,col:iv?'ink':'ivory',ord:900,sh:.8}),L=new Spr(sc,'bar',{w:3.2,h:.07,ord:899});
 return(t,a,b,y=-4.9,ny=6.5)=>{N.x=-3.1+t*.05;N.y=ny;N.z=-3;N.io(t,a,b,'drop',.08,.7).sweep(t,a+.7,a+1.7);T.x=0;T.y=y;T.z=1.5;T.io(t,a+.1,b,'slam',.03,.5).sweep(t,a+.8,a+1.9);
  L.set({x:0,y:y-.5,z:1.5,sx:sg(t,a+.45,a+.95,E.out5)*(1-sg(t,b,b+.25,E.in)),op:1});S.y=y-1.5;S.z=1.5;S.io(t,o.sa??a+.9,b,'rise',.014,.5)}};
const bgB=(sc,o={})=>new Spr(sc,'bg_bordo',{w:34,h:54,z:-30,ord:-400,...o});

// ===== 1 HOOK
const s1=()=>new Scene(sc=>{
 const bg=bgB(sc),g1=glow(sc,{w:34,z:-20,y:3,x:0,ord:-300,tint:[1,.42,.2]}),ring=new Spr(sc,'ring',{w:15,z:-12,y:2,ord:-250}),star=new Spr(sc,'star',{w:40,z:-25,op:.1,ord:-350,add:1});
 const fl=new Spr(sc,'floor',{w:44,h:44,rx:-PI/2,y:-6,z:-4,ord:-200});
 const beamA=new Spr(sc,'beam',{add:1,w:10,h:26,ay:1,z:-10,y:14,x:-6,tint:[1,.7,.4],ord:-240}),beamB=new Spr(sc,'beam',{add:1,w:10,h:26,ay:1,z:-10,y:14,x:6,tint:[1,.7,.4],ord:-240});
 const B=new Spr(sc,'toyxona_binolar',{w:12.4,z:-2,shadow:{op:.7,dy:-.6}}),dg=glow(sc,{w:7,z:-1.9,ord:-15});
 const kl=new Spr(sc,'kelin',{h:11.4,ay:0,z:4,shadow:{op:.55,dx:.5,dy:-.1}}),ky=new Spr(sc,'kuyov',{h:11.7,ay:0,z:3,shadow:{op:.55,dx:.4,dy:-.1}});
 const fade=new Spr(sc,'fadeB',{w:16,h:6,y:-8.6,z:4.2,ord:60});
 const T1=new Text(sc,'TO‘YXONA',{size:1.75,col:'ivory',ord:900,sh:.85}),T2=new Text(sc,'tanlashda',{f:'I',size:1.35,col:'ivory',ord:900,sh:.85}),T3=new Text(sc,'ADASHMANG!',{size:1.8,maxw:9.4,ord:901,sh:.85});
 const D=dust(sc,38,1);const petals=[];for(let i=0;i<14;i++)petals.push(new Spr(sc,'dot',{w:.3,z:mix(4,14,rnd(i)),tint:[1,.95,.9],add:1}));
 return t=>{const dx=.175*12.4,dy=-.045*7.77,bx=-.55,by=.75,go=sg(t,3.05,4.0,E.in);
  B.set({x:bx,y:by,br:kf(t,[0,1],[.7,1.05],[3,1.05],[4,1.35]),rz:0}).sweep(kf(t,[.9,-.4],[2.2,1.7]),.35);
  dg.set({x:bx+dx,y:by+dy,op:.25+.1*wob(t*2,1)+go*.8,w:7});ring.set({rz:t*.12,op:.75,s:sg(t,-.4,.9,E.back)});fl.op=.9;
  g1.op=.75+.1*wob(t,4);beamA.set({rz:.35+.12*Math.sin(t*1.2),op:.35});beamB.set({rz:-.35-.12*Math.sin(t*1.2+1),op:.35});
  const k=sg(t,.12,.95,E.out5),k2=sg(t,.26,1.1,E.out5),o=sg(t,2.95,3.6,E.in);
  kl.set({x:mix(-13,-2.0,k)-o*11,y:-10.4+.04*Math.sin(t*1.5),z:mix(12,4,k)+o*7,rz:mix(.35,0,k)+.008*Math.sin(t*1.3),ry:mix(1,0,k)-o*.6,blur:(1-k)*1.6+o*1.2,op:c01((t-.1)*8)}).sweep(kf(t,[1,-.3],[2,1.7]),.35);
  ky.set({x:mix(13,2.35,k2)+o*11,y:-10.6+.04*Math.sin(t*1.5+1),z:mix(12,3,k2)+o*7,rz:mix(-.35,0,k2)-.008*Math.sin(t*1.2),ry:mix(-1,0,k2)+o*.6,blur:(1-k2)*1.6+o*1.2,op:c01((t-.2)*8)});
  fade.op=1-o;
  T1.set?.({});T1.x=0;T1.y=7.0;T1.z=5-5;T1.io(t,.1,2.95,'slam',.03,.45);T2.y=5.65;T2.io(t,.5,2.98,'rise',.02,.45);T3.y=3.95;T3.z=1;T3.io(t,.75,3.02,'slam',.035,.5).sweep(t,1.5,2.7);
  petals.forEach((p,i)=>{p.x=(rnd(i+.3)*10-5);p.y=9-((t*1.3+rnd(i)*20)%20);p.op=.5});
  D(t,.9);const c=sc.c;c.z=mix(kf(t,[0,32],[.9,24.6,E.out],[3.05,21.9,E.lin]),1.6,go);c.x=mix(kf(t,[0,2.2],[1.2,-.5,E.out],[3.05,.7]),bx+dx,sg(t,2.9,3.75));c.y=mix(kf(t,[0,1.4],[1,0,E.out]),by+dy,sg(t,2.9,3.75));c.rz=kf(t,[0,.06],[1.1,0,E.out])+go*-.05}});

// ===== 2 MUAMMO
const s2=()=>new Scene(sc=>{
 const bg=bgB(sc,{br:.9});const arches=[];for(const[i,x]of[-15,-5,5,15].entries())arches.push(new Spr(sc,'arch',{w:8.6,h:18,x,y:3.2,z:-22,ord:-300,tint:[1,.72,.6]}));
 const fl=new Spr(sc,'floor',{w:60,h:60,rx:-PI/2,y:-6,z:-8,ord:-260});
 const ch2=[-7,7].map((x,i)=>new Spr(sc,'qandil',{w:6,ay:1,x,z:-13,ord:-150})),cg2=[-7,7].map(x=>glow(sc,{w:14,x,z:-13,ord:-149}));
 const tb=[[-7.5,-14,8,1],[7.5,-14,8,1],[0,-9,9,0]].map(([x,z,w],i)=>new Spr(sc,'toy_stoli',{w,ay:0,x,z,shadow:{op:.5,dy:-.4,dx:0}}));
 const cr=new Spr(sc,'stullar',{w:8,ay:0,z:-3,shadow:{op:.55,dx:.3,dy:-.3}}),cl=new Spr(sc,'chair',{h:7,ay:0,z:0,shadow:{op:.5}});
 const ch=new Spr(sc,'qandil',{w:8.4,ay:1,z:-3,ord:20}),cg=glow(sc,{w:20,z:-3,ord:21});
 const f1=new Spr(sc,'gullar',{w:8,ay:0,z:11}),f2=new Spr(sc,'gullar',{w:7,ay:0,z:8});
 const fade=new Spr(sc,'fadeB',{w:24,h:15,y:-5.2,z:0,ord:700});
 const A=new Text(sc,'HASHAMAT',{size:1.7,maxw:9.2,col:'ivory',ord:900,sh:.85}),B=new Text(sc,'MUKAMMAL TO‘Y',{size:1.6,maxw:9.4,ord:900,sh:.85});
 const e1=new Spr(sc,'barI',{w:1.5,h:.24,ord:901}),e2=new Spr(sc,'barI',{w:1.5,h:.24,ord:901}),sl=new Spr(sc,'slash',{w:.2,h:1.5,ord:902});
 const dim=new Spr(sc,'black',{w:40,h:60,z:0,ord:800});
 const beam=new Spr(sc,'beam',{add:1,w:13,h:22,ay:1,y:12,z:0,ord:810,tint:[1,.82,.55]}),qg=glow(sc,{w:16,y:.6,z:0,ord:811}),ring=new Spr(sc,'ring',{w:10.5,y:.9,z:-1,ord:812});
 const q=new Text(sc,'?',{size:11,ord:960,sh:.7});const D=dust(sc,44,2,{ord:930});
 return t=>{const lit=c01(kf(t,[-.4,.75],[.35,1],[.42,.4],[.55,1],[3.75,1],[3.85,.3],[3.95,.8],[4.15,0]));const L=.14+.78*lit;
  arches.forEach((a,i)=>{a.br=L*.5;a.y=mix(-8,3.2,sg(t,-.9+i*.08,-.1+i*.08,E.out5))});fl.br=L;bg.br=.4+.6*L;
  ch.set({x:.0,y:mix(22,9.4,sg(t,-.15,.75,E.bounce)),rz:.09*Math.exp(-t*.9)*Math.sin(t*4),br:.3+.55*lit}).sweep(kf(t,[1,-.4],[2.4,1.7]),.5*lit);cg.set({y:ch.y-4,op:lit*(.3+.03*wob(t*4,2))});
  ch2.forEach((c,i)=>{c.set({y:mix(24,10.5,sg(t,.05+i*.12,1+i*.12,E.bounce)),br:.25+.4*lit,blur:.7,rz:.06*Math.exp(-t*.8)*Math.sin(t*3.5+i)});cg2[i].set({y:c.y-3,op:lit*.18})});
  tb.forEach((b,i)=>{const k=sg(t,.3+i*.16,1.05+i*.16,E.back);b.set({y:mix(-16,[-5.6,-5.6,-5.7][i],k),op:c01(k*3),br:L,blur:i<2?.6:.15})});tb[2].sweep(kf(t,[1.2,-.3],[2.2,1.6]),.3*lit);
  const k=sg(t,.75,1.5,E.back),k3=sg(t,.95,1.7,E.back);cr.set({x:mix(16,2.9,k),y:-7.2,rz:mix(-.4,0,k),br:L,op:c01(k*4)});cl.set({x:mix(-13,-3.5,k3),y:-7.6,rz:mix(.5,0,k3),br:L,op:c01(k3*4)});
  f1.set({x:-5.3-sg(t,.4,3.6,E.ios)*1.2,y:-7.2,blur:1.3,br:L*.9,op:1});f2.set({x:5.2+sg(t,.4,3.6,E.ios)*1.5,y:-7.6,blur:.9,br:L*.9,rz:-.05});
  const out=3.9;fade.op=.86*(1-sg(t,out,out+.3))*sg(t,1.0,1.5);
  A.y=-1.9;A.io(t,1.2,out,'slam',.035,.45);const ek=sg(t,2.0,2.3,E.back)*(1-sg(t,out+.05,out+.32,E.in));e1.set({y:-2.75,sx:ek,op:ek>0?1:0});e2.set({y:-3.2,sx:ek,op:ek>0?1:0});sl.set({y:-2.97,rz:-.5,sy:sg(t,2.55,2.75,E.out5),op:t>2.55?1-sg(t,out+.3,out+.42):0,s:1+.5*(1-sg(t,2.55,2.9))});
  B.y=-5.1;B.io(t,2.65,out,'rise',.03,.5).sweep(t,3.1,3.9);
  dim.op=sg(t,3.8,4.25)*.9;const Q=sg(t,4.0,4.75,E.out5);beam.set({op:.65*sg(t,4,4.3),rz:.05*Math.sin(t*1.4)});qg.op=.5*Q+.1*wob(t*2,3)*Q;ring.set({op:Q*.8,s:mix(.5,1,Q)+.03*(t-4),rz:-t*.2});
  q.x=0;q.y=-2.9;q.z=mix(9,1,Q);q.upd(()=>({ry:mix(-2.6,0,Q)+.12*Math.sin((t-4.6)*1.6)*Q,op:c01((t-4)*5),blur:(1-Q)*1.2})).sweep(t,4.6,5.8,.8);
  D(t,.4+.6*Q);const go=sg(t,5.35,6.05,E.in);const c=sc.c;c.z=mix(kf(t,[-.3,33],[1.1,26,E.out],[3.9,21.5,E.ios],[4.3,24]),6,go);c.x=mix(kf(t,[-.3,0],[.8,-1],[3.8,1.1],[4.3,0]),-.4,go);c.y=mix(kf(t,[-.3,1],[1.5,0]),-2.19,go);c.ry=mix(kf(t,[0,0],[.8,.05],[3.8,-.05],[4.3,0]),0,go);sc.hole=()=>{const k=2.5/(c.z-1);return{c:[.5+(-.4-c.x)*k*.5*(16/9),.5+(-2.19-c.y)*k*.5]}}}});

// ===== 3 LOKATSIYA
const s3=()=>new Scene(sc=>{
 const bg=bgB(sc),map=new Spr(sc,'star',{w:60,h:60,rx:-1.15,z:-8,y:-3,ord:-350,add:1}),gl=glow(sc,{w:30,z:-14,y:4,ord:-340,tint:[1,.4,.18]}),pap=new Spr(sc,'torn_bordo',{w:12,h:15,z:-9,y:3.2,ord:-300,shadow:{op:.6}}),ring=new Spr(sc,'ring',{w:12,z:-8,y:4.5,ord:-290});
 const five=new Text(sc,'5',{size:9,ord:950}),f2=new Text(sc,'ta muhim narsa',{f:'I',size:1.35,col:'ivory',ord:950});
 const V=new Spr(sc,'toyxona_binolar',{w:7.8,z:-5,ord:-120,shadow:{op:.7,dy:-.5}}),vg=glow(sc,{w:9,z:-5,ord:-119});
 const cw=11.6,CH=cw*1016/1600,C=new Spr(sc,'shahar_kochalari',{w:cw,z:0,ord:0,shadow:{op:.75,dy:-.8,dx:.1}});
 const P=(px,py)=>[((px-40)/2243-.5)*cw,(.5-(py-30)/1424)*CH];const cx=-.35,cy=-.9;
 const rp=[[900,1290],[1250,1165],[1700,985],[2000,880],[2190,805]].map(([a,b])=>{const p=P(a,b);return[p[0]+cx,p[1]+cy,0]});
 const rib=new Ribbon(sc,[...rp,[5.0,.6,-1.5],[4.3,2.1,-3.5],[2.4,2.9,-4.8],[1.7,3.8,-4.9]],.13,30);
 const cars=[['car_w',0],['car_b',1.15],['car_w',2.4],['car_b',3.4]].map(([n,o])=>{const s=new Spr(sc,n,{w:(n=='car_w'?199:266)/2243*cw,ord:20});s.o=o;s.hl=[0,1].map(()=>glow(sc,{w:.5,ord:21,tint:[1,.9,.65]}));return s});
 const rings=[0,1,2].map(i=>new Spr(sc,'circ',{w:5,z:-4.9,ord:40+i,add:1}));
 const pin=new Spr(sc,'lokatsiya_pin',{w:2.7,ay:0,z:-4.6,ord:60,shadow:{op:.5,dx:.4,dy:-.15}}),pg=glow(sc,{w:7,z:-4.6,ord:59});
 const fade=new Spr(sc,'fadeB',{w:16,h:7,y:-7.4,z:.5,ord:700});const cr=crit(sc,'01','LOKATSIYA','Mehmonlarga kelish qulaymi?',{sa:3.6});const D=dust(sc,36,3);
 sc.pin=pin;
 return t=>{map.set({op:.16,rz:t*.03});gl.op=.7;const pk=sg(t,1.15,1.9,E.out5);pap.set({rz:mix(.5,.05,pk),y:mix(22,3.4,pk)});ring.set({op:.6*pk,rz:t*.1});
  const F=sg(t,-.2,.45,E.out5),Fo=sg(t,1.2,1.75,E.in);five.y=-1.2;five.z=mix(-8,0,F)+Fo*22;five.upd(()=>({op:c01((t+.2)*6)*(1-c01((Fo-.6)/.35)),ry:mix(1.6,0,F),blur:Fo*1.3})).sweep(t,.4,1.3);f2.y=-3.3;f2.io(t,.3,1.15,'rise',.02,.45);
  const ck=sg(t,1.25,2.05,E.back);C.set({x:cx,y:cy+mix(-17,0,ck)+.06*Math.sin(t*1.2),rz:mix(.2,0,ck),op:t>1.2?1:0}).sweep(kf(t,[2.2,-.3],[3.4,1.6]),.25);
  const vk=sg(t,1.45,2.2,E.back);V.set({x:.35,y:5.1+mix(14,0,vk),op:t>1.4?1:0,br:1.05});vg.set({x:1.7,y:4.4,op:.45*vk});
  cars.forEach(s=>{const k=((t-1.6-s.o)/2.6);const u=c01(k);const p=P(mix(2150,860,u),mix(815,1300,u));const sc_=mix(.5,1.75,u);const vis=k>0&&k<1?Math.min(1,k*8,(1-k)*7):0;s.set({x:p[0]+cx,y:p[1]+cy+C.y-cy+.1,s:sc_,op:vis,z:.05});s.hl.forEach((h,i)=>h.set({x:s.x-s.w*sc_*(i?.12:.4),y:s.y-s.h*sc_*.12,z:.06,s:sc_*.9,op:vis*.8}))});
  const pt=2.05,pd=sg(t,pt-.35,pt+.45,E.bounce);const go=sg(t,5.1,6.1,E.in);pin.set({x:1.7,y:4.3+(1-pd)*13,op:t>pt-.35?1:0,ry:t<pt+.2?0:Math.sin((t-pt)*2.2)*.35*(1-sg(t,4.7,5.1)),sy:1+.1*Math.sin(c01((t-pt+.02)/.5)*PI*3)*(1-c01((t-pt)/.5))}).sweep(((t*.6)%2)-.4,.5);pg.set({x:1.7,y:6.1,op:.5*c01(pd)*(t>pt-.2?1:0)});
  rings.forEach((r,i)=>{const k=c01((t-pt-.02-i*.22)/1.1),k2=((t-3.4-i*.5)%1.5)/1.5;const kk=t>3.4&&k2>0?k2:k;r.set({x:1.7,y:4.3,rx:-1.15,s:mix(.1,1.5,E.out(kk)),op:kk>0&&kk<1?(1-kk)*.95:0})});
  rib.set(sg(t,2.6,4.2,E.ios),1-go,t);
  const sh=t>pt?Math.exp(-(t-pt)*7)*.22:0;
  fade.op=sg(t,1.9,2.2)*(1-go);cr(t,2.15,5.05,-4.9,6.7);D(t,.8);
  const c=sc.c;const hx=1.7-.007*2.7,hy=4.3+(1-.366)*2.7*1518/1071;c.z=mix(kf(t,[-.3,20],[.6,24,E.out],[1.4,25],[5,22.6]),-4.6+1.1,go);c.x=mix(kf(t,[1.3,-.7],[3,.3],[5,.15])*sg(t,1,1.6)+Math.sin(t*70)*sh,hx,sg(t,4.95,5.75));c.y=mix(Math.cos(t*63)*sh,hy,sg(t,4.95,5.75));c.ry=mix(kf(t,[1.3,.05],[5,-.03])*sg(t,1,1.6),0,sg(t,4.9,5.6));
  sc.hole=()=>{const d=c.z+4.6;const k=24/9.6/d;return{c:[.5+(hx-c.x)*k*.5*(16/9),.5+(hy-c.y)*k*.5],rad:.21*2.7*k*.5*(16/9)}}}});

// ===== 4 NARX
const s4=()=>new Scene(sc=>{
 const bg=new Spr(sc,'bg_ivory',{w:34,h:54,z:-30,ord:-400,tint:[1.03,1,.94]}),st=new Spr(sc,'star',{w:42,z:-24,ord:-390,op:.18}),pap=new Spr(sc,'torn_bordo',{w:13,h:13,z:-9,ord:-300,shadow:{op:.4}}),ring=new Spr(sc,'ring',{w:13,z:-7,ord:-290});
 const book=new Spr(sc,'hisob_kitob',{w:8.5,z:-4,ord:-60,shadow:{op:.45}}),bl=new Spr(sc,'bills',{w:10.2,z:-1,ord:-10,shadow:{op:.45}});
 const CJ=TB.calc,cw=CJ[2]*10.2;const calc=new Spr(sc,'calc',{w:cw,z:0,ord:5,shadow:{op:.5,dx:.3,dy:-.35}});
 const disp=[];for(let i=0;i<9;i++){reg('dg'+i,newC(1065,1036,x=>{x.setTransform(531/300,94/300,-64/100,171/100,440,76);x.fillStyle='#1c2218';x.font='78px Mont';x.textAlign='right';x.fillText(i<8?[...Array(5)].map((_,j)=>Math.floor(rnd(i*7+j)*10)).join(' '):'?  ?  ?',282,78)}));disp.push(new Spr(sc,'dg'+i,{w:cw,ord:6}))}
 const G=sc.group();const con=new Spr(sc,'contract',{w:7.4,br:.93,parent:G,ord:100,bend:.0,shadow:{op:.5,dx:.35,dy:-.4}});const u=7.4/1020;
 const rows=['Zal','Taomlar','Bezak','Musiqa','Xizmat haqi'].map((s,i)=>{reg('row'+i,newC(760,110,x=>{x.fillStyle='#4b1420';x.font='68px Mont';x.textBaseline='middle';x.fillText(s,120,52);x.fillStyle='rgba(150,105,50,.55)';x.fillRect(120,98,600,3)}));const y=(700-455-i*138)*u;const r=new Spr(sc,'row'+i,{w:760*u,parent:G,ord:101,x:.1,y});const b=new Spr(sc,'box',{w:82*u,parent:G,ord:101,x:.1-(380-55)*u,y:y+.02});const c=i<4?new Spr(sc,'check',{w:104*u,parent:G,ord:103,x:.1-(380-62)*u,y:y+.1}):null;return{r,b,c,y}});
 const qm=new Text(sc,'?',{size:1.25,col:'bordo',ord:140,sh:.2});
 const pen=new Spr(sc,'pen',{w:3.5,ax:.03,ay:.02,parent:G,ord:120,shadow:{op:.4,dx:.3,dy:-.25}});
 const bills=[];for(let i=0;i<16;i++)bills.push(new Spr(sc,'bill',{w:3.6,z:mix(-12,10,rnd(i+.7)),bend:.5,sd:i,tint:[[1,1,1],[.86,1,.9],[1,.9,.94]][i%3]}));
 const fade=new Spr(sc,'fadeI',{w:16,h:7,y:-7.5,z:.6,ord:700});const cr=crit(sc,'02','NARX','Barcha xizmatlar kiradimi?',{ivory:1,size:2.3,sa:1.5});
 const dome=new Spr(sc,'cloche',{w:11,z:4,ord:960,shadow:{op:.6,dy:.3,dx:0}});
 return t=>{st.rz=t*.02;const p=sg(t,-.3,.4,E.out5);pap.set({y:2.6,rz:mix(-.4,-.06,p),s:p});ring.set({y:2.8,rz:-t*.12,op:.8,s:p});
  const a=sg(t,-.1,.55,E.back),o=sg(t,1.85,2.45,E.io);book.set({x:mix(-14,-2.4,sg(t,.25,.9,E.back))-o*1.5,y:5.2,rz:mix(.8,.12,a),blur:o*.9});
  const gx=.1-o*2.6,gy=2.2+o*1.6,gs=mix(1,.8,o);bl.set({x:gx,y:gy+(1-a)*14,rz:mix(-.5,0,a),s:gs,blur:o*.7});
  const pc=sg(t,.3,.85,E.back2);const ox=CJ[0]*10.2,oy=CJ[1]*10.2;const cxx=gx+ox*gs,cyy=gy+oy*gs+(1-pc)*4;calc.set({x:cxx,y:cyy,s:gs*mix(1.6,1,pc),op:c01((t-.28)*10),rz:mix(.5,0,pc),blur:o*.7,z:o*-.5});
  const di=t<1.5?Math.floor(t*14)%8:8;disp.forEach((d,i)=>d.set({x:calc.x,y:calc.y,s:calc.s,rz:calc.rz,op:i==di?calc.op:0,blur:calc.blur,z:calc.z}));
  const k=sg(t,1.9,2.6,E.out5),oo=sg(t,4.35,4.95,E.in);G.position.set(mix(9,.55,k),mix(-12,2.35,k)+oo*3,1);G.rotation.set(mix(-.9,0,k),mix(.8,-.1,k)+.04*Math.sin(t*1.6),mix(-.7,-.07,k));con.sweep(kf(t,[2.7,-.3],[4,1.6]),.2);
  let px=2.6,py=-3.4;rows.forEach((r,i)=>{const s=2.45+i*.12;r.r.op=1;r.r.wipe(sg(t,s,s+.4));r.b.set({s:sg(t,s,s+.3,E.back)});const ct=2.85+i*.32;if(r.c){r.c.op=t>ct?1:0;r.c.wipe(sg(t,ct,ct+.2,E.lin),1,0,.1).set({s:1+.5*(1-sg(t,ct,ct+.3))})}});
  const W=[[2.75,2.4,-3.2]];for(let i=0;i<4;i++){const x=.1-318*u,y=rows[i].y;W.push([2.85+i*.32,x-.3,y],[2.95+i*.32,x-.08,y-.22],[3.05+i*.32,x+.35,y+.36])}W.push([4.15,.1-325*u+.2,rows[4].y-.1],[4.6,.4,rows[4].y-.4]);px=kf(t,...W.map(w=>[w[0],w[1],E.ios]));py=kf(t,...W.map(w=>[w[0],w[2],E.ios]));pen.set({x:px,y:py,op:sg(t,2.5,2.75),rz:.05*Math.sin(t*9)});
  const qk=sg(t,4.1,4.45,E.back2);qm.x=G.position.x-325*u;qm.y=G.position.y+rows[4].y-.45+oo*0;qm.z=1.3;qm.upd(()=>({s:mix(2.4,1,qk),op:c01((t-4.1)*9),rz:.1}));
  bills.forEach((b,i)=>{const s=b.sd,r=(24-b.z)/24,h=26;const y=13-((t*(5.5+3*rnd(s+3))+rnd(s+9)*h)%h);b.set({x:(rnd(s+.2)*13-6.5)*r+Math.sin(t*2+s)*.6,y:y*r,rz:rnd(s+4)*6+t*(rnd(s+5)-.5)*2.4,rx:Math.sin(t*2.3+s)*.9,ry:Math.cos(t*1.9+s*2)*.9,bph:t*5+s,op:(b.z>2?.95:1)*(1-sg(t,1.7+rnd(s)*.5,2.3+rnd(s)*.5)*.85),blur:Math.abs(b.z)/7})});
  fade.op=1;cr(t,.35,4.35,-4.9,6.7);
  const dk=sg(t,4.4,5.02,E.in);dome.set({x:0,y:mix(-17,0,sg(t,4.4,4.98,E.io)),s:mix(1,3.2,dk),op:t>4.4?1:0,rz:mix(-.2,0,dk)});
  const c=sc.c;c.z=kf(t,[-.3,30],[.7,24.5,E.out],[1.9,23],[2.6,24],[4.5,22.6]);c.x=kf(t,[0,.6],[1.9,-.4],[2.7,.2],[4.5,-.1]);c.rz=kf(t,[-.2,-.08],[.8,0,E.out],[4.4,.015]);c.y=0}});

// ===== 5 TAOMLAR
const s5=()=>new Scene(sc=>{
 const bg=bgB(sc,{br:1.1}),g1=glow(sc,{w:36,z:-18,y:2,ord:-300,tint:[1,.45,.2]}),ar=[-9,9,0].map((x,i)=>new Spr(sc,'arch',{w:8,h:17,x,y:4,z:-20,ord:-280,blur:.8})),ring=new Spr(sc,'ring',{w:16,z:-10,y:2,ord:-250});
 const tab=new Spr(sc,'floor',{w:34,h:30,rx:-1.2,y:-3.5,z:-4,ord:-150});
 const pl=['samarqand_oshi','shashlik','salat'].map(n=>new Spr(sc,n,{w:9.8})),ps=pl.map(()=>new Spr(sc,'shadow',{w:11,h:3.6})),pg=pl.map(()=>glow(sc,{w:13}));
 const dome=new Spr(sc,'dome',{w:9.3,ay:0,ord:400}),st=[...Array(7)].map((_,i)=>new Spr(sc,'steam',{w:4.6,add:1,ord:300+i,tint:[1,.9,.78]}));
 const wt=new Spr(sc,'ofitsiant',{h:14.5,ay:0,z:-1,ord:200,shadow:{op:.55}});
 const wd=['Mazasi','Sifati','Tortilishi'].map(s=>new Text(sc,s+(s=='Tortilishi'?'':','),{f:'I',size:1.5,col:'ivory',ord:905,sh:.85}));
 const T=new Text(sc,'TAOMLAR',{size:1.85,maxw:8.7,ord:900,sh:.85}),N=new Text(sc,'03',{size:3.4,fol:.7,ord:-60}),bar=new Spr(sc,'bar',{w:3.2,h:.07,ord:899});
 const fade=new Spr(sc,'fadeB',{w:18,h:7.5,y:-7.6,z:1,ord:700});const D=dust(sc,34,5);
 return t=>{g1.op=.65;ring.set({rz:t*.1,op:.55});ar.forEach(a=>a.br=.75);
  const rot=kf(t,[1.75,0],[2.35,1],[2.75,1],[3.3,2],[9,2]);const wk=sg(t,3.35,4.2,E.out5);const end=sg(t,4.6,5.15,E.in);
  pl.forEach((p,i)=>{const th=(i-rot)*2*PI/3;const f=Math.cos(th);const pk=i?sg(t,1.2,1.8,E.out5):1;let x=Math.sin(th)*7.5,z=-7+f*8.2,y=.2+(1-f)*2.4;
   // yakun: taomlar ofitsiant oldida qator
   const q=[[-2.9,1.2,2.4,.6],[-3.2,3.3,1.2,.55],[-2.5,-1.2,3.4,.64]][i];x=mix(x,q[0],wk);y=mix(y,q[1],wk);z=mix(z,q[2],wk);const s=mix(1,q[3],wk);
   p.set({x,y:y+.05*Math.sin(t*2+i),z,s,op:pk,blur:mix(c01((1-f)*.7),0,wk),br:mix(.62+.4*c01(f+.4),1.02,wk),ord:z*10}).sweep(kf(t,[[.9,2.2,3.1][i],-.4],[[1.9,2.9,3.9][i],1.7]),.35);ps[i].set({x,y:y-2.6*s,z:z-.02,s,op:.8*pk,ord:z*10-1});pg[i].set({x,y,z:z-.03,s,op:.28*pk*c01(f+.5),ord:z*10-2})});
  const dk=sg(t,.75,1.45,E.in);dome.set({x:mix(0,3.5,dk),y:-1.6+dk*15,z:1.4,rz:-dk*.5,op:t<1.6?1:0}).sweep(kf(t,[-.1,-.4],[.9,1.8]),.7);
  st.forEach((s,i)=>{const k=((t*.45+i/7)%1);s.set({x:Math.sin(i*2.4)*2.2+Math.sin(t+i)*.3,y:1.2+k*7,z:1.5,rz:i+t*.2,s:.7+k*1.2,op:.5*Math.sin(k*PI)*sg(t,.85,1.3)*(1-wk)})});
  wt.set({x:mix(13,2.45,wk),y:-9.6+Math.abs(Math.sin(t*6))*.14*(1-sg(t,4,4.4)),op:t>3.3?1:0,rz:.012*Math.sin(t*6)}).sweep(kf(t,[3.9,-.3],[4.8,1.6]),.25);
  N.x=-3.1;N.y=6.6;N.z=-3;N.io(t,.8,4.55,'drop',.08,.7);T.y=-4.7;T.z=1.5;T.io(t,.85,4.6,'slam',.03,.5).sweep(t,1.5,2.6);bar.set({y:-5.2,z:1.5,sx:sg(t,1.1,1.6)*(1-end)});
  wd.forEach((w,i)=>{w.y=-6.5;w.z=1.5;w.io(t,[1.6,2.45,3.35][i],[2.35,3.25,4.6][i],'rise',.02,.4)});fade.op=sg(t,.7,1.1);D(t,.8);
  const c=sc.c;c.z=mix(kf(t,[-.2,7],[.65,24,E.out],[1.6,21],[2.3,23],[2.8,21],[3.4,24.5],[4.6,23.4]),25,end);c.y=kf(t,[-.2,1],[.6,.6],[2,0])-sg(t,4.72,5.12,E.in)*20;c.x=kf(t,[.6,.4],[1.6,-.3],[2.8,.4],[4.6,0]);c.rz=kf(t,[-.2,.06],[.7,0,E.out])}});

// ===== 6 DASTURXON
const s6=()=>new Scene(sc=>{
 const bg=bgB(sc,{w:56,h:90,y:6}),g1=glow(sc,{w:36,z:-18,y:3,ord:-300,tint:[1,.5,.24]}),ar=[-11,0,11].map(x=>new Spr(sc,'arch',{w:9.4,h:20,x,y:4.5,z:-20,ord:-290})),fl=new Spr(sc,'floor',{w:56,h:50,rx:-PI/2,y:-6.2,z:-5,ord:-260});
 const ch=new Spr(sc,'qandil',{w:6.4,ay:1,z:-7,ord:-120}),cg=glow(sc,{w:17,z:-7,ord:-119});
 const cs=[[-4.4,-4.4,-6,8.2,1],[4.4,-4.4,-6,8.2,-1],[-1.5,-3.9,-8,8,1],[2.2,-3.9,-8,8,-1]].map(([x,y,z,h,f],i)=>new Spr(sc,'chair',{h,ay:0,x,y,z,sx:f,f,ord:-60+i,shadow:{op:.5}}));
 const w=12,uu=w/2304,ty=-1.6;const sh=new Spr(sc,'shadow',{w:13,h:3.4,ord:-5});const tb=new Spr(sc,'table_empty',{w,ord:0}),full=new Spr(sc,'table_full',{w,ord:30});
 const ord=['p4','p7','b1','b2','p3','p6','p2','p5','p1','g1','g4','g2','g3','fl'];const L=ord.map((n,i)=>{const b=TB[n];const s=new Spr(sc,'t_'+n,{w:(b[2]-b[0])*uu,ord:1+(n=='fl'?20:i)});s.X=((b[0]+b[2])/2-1152)*uu;s.Y=(768-(b[1]+b[3])/2)*uu;s.t0=.95+i*.1+(n=='fl'?.12:0);return s});
 const fd=[['samarqand_oshi',800,600],['shashlik',1570,600],['salat',1185,690]].map(([n,x,y],i)=>{const s=new Spr(sc,n,{w:2.15,ord:40+i,shadow:{op:.5,dx:.03,dy:-.12}});s.X=(x-1152)*uu;s.Y=(768-y)*uu;s.t0=2.65+i*.17;return s});
 const cand=[[860,520],[1525,480]].map(([x,y])=>{const s=glow(sc,{w:2.2,ord:60});s.X=(x-1152)*uu;s.Y=(768-y)*uu;return s});
 const fly=[['dish_297_1045',-1,.1],['dish_1918_1007',1,.3],['dish_1818_633',-1,.55],['dish_1100_904',1,.75]].map(([n,d,a],i)=>{const s=new Spr(sc,n,{h:6,z:9,ord:300+i});s.d=d;s.a=a;return s});
 const fgF=new Spr(sc,'gullar',{w:7,ay:0,z:10,ord:500});
 const fade=new Spr(sc,'fadeB',{w:16,h:7,y:-7.5,z:1,ord:700});const cr=crit(sc,'04','DASTURXON','Yetarli va munosib bezatilganmi?',{sa:1.9});const D=dust(sc,34,6);const dim=new Spr(sc,'black',{w:40,h:60,ord:990});
 return t=>{const lit=kf(t,[4.35,1],[4.42,.25],[4.52,.9],[4.62,.15],[4.72,.6],[4.85,0]);const l=.12+.9*lit;tb.br=full.br=.93;[bg,fl,ch,...ar,...cs,...fd].forEach(s=>s.br=l);[tb,full,...L].forEach(s=>s.br=l*.92);ch.br=l*.72;ar.forEach(a=>a.br=.5*l);g1.op=.6*lit;cg.set({y:7.4,op:.35*lit});ch.set({x:0,y:mix(20,11.5,sg(t,.1,1,E.bounce)),rz:.05*Math.exp(-t)*Math.sin(t*4)});
  const k=sg(t,-.15,.5,E.back);const Y=ty+(1-k)*-12;tb.set({y:Y,sy:1+.05*Math.sin(c01((t-.3)/.5)*PI*2)*(1-c01((t-.3)/.5))});sh.set({y:Y-3.7,op:.9*k});
  cs.forEach((c,i)=>{const q=sg(t,.3+i*.13,.95+i*.13,E.bounce);c.y=[-3.4,-3.4,-1.9,-1.9][i]+(1-q)*15;c.rz=(1-sg(t,.3+i*.13,.95+i*.13))*(i%2?-.7:.7);c.op=t>.28+i*.13?1:0;c.blur=.25});
  L.forEach((s,i)=>{const q=sg(t,s.t0,s.t0+.38,E.out),b=sg(t,s.t0,s.t0+.45,E.back2);s.set({x:s.X,y:ty+s.Y+(1-q)*2.6,op:c01((t-s.t0)*7),s:mix(1.35,1,b),rz:(1-q)*(i%2?.25:-.25)})});
  full.set({y:ty,op:sg(t,2.75,2.95,E.lin)}).sweep(kf(t,[3.1,-.3],[4.2,1.6]),.4*lit);
  fd.forEach((s,i)=>{const b=sg(t,s.t0,s.t0+.5,E.back);s.set({x:s.X,y:ty+s.Y+(1-b)*4,s:mix(1.7,1,b),op:c01((t-s.t0)*8)})});
  cand.forEach((s,i)=>s.set({x:s.X,y:ty+s.Y,op:sg(t,2.2,2.6)*(.75+.25*wob(t*7,i))*lit}));
  fly.forEach((s,i)=>{const q=c01((t-s.a)/1.0);s.set({x:-s.d*mix(9,-9,q),y:mix(-4,5,q)+i*.5-1,rz:q*5*s.d+i,ry:q*2,blur:.9,op:q>0&&q<1?1:0,z:8+i})});
  fgF.set({x:-6.2+t*.25,y:-8.2,blur:1.4,op:.95*lit,br:.9});fade.op=1;cr(t,.6,4.4,-5.15,6.6);D(t,.9*lit);dim.op=1-c01(lit*3+(t<4.6?1:0));
  const c=sc.c;c.z=kf(t,[-.2,29],[.7,25,E.out],[2.6,23],[4.5,20.5]);c.x=kf(t,[-.2,-2.2],[2.4,.9],[4.6,0]);c.ry=kf(t,[-.2,-.09],[2.4,.04],[4.6,0]);c.y=kf(t,[0,1.6],[2.5,.5],[4.6,.2])+16*(1-sg(t,-.1,.5,E.out));c.rx=kf(t,[0,-.04],[2.5,-.01])}});

// ===== 7 ODAMGARCHILIK
const s7=()=>new Scene(sc=>{
 const bg=bgB(sc),red=glow(sc,{w:40,z:-12,ord:-300,tint:[.9,.06,.12]}),warm=glow(sc,{w:36,z:-11,ord:-299,tint:[1,.58,.26]}),pap=new Spr(sc,'torn_bordo',{w:12.5,h:15,z:-6,ord:-200,shadow:{op:.6}}),ring=new Spr(sc,'ring',{w:12,z:-5,ord:-190});
 const fl=new Spr(sc,'floor',{w:40,h:36,rx:-PI/2,y:-6.4,z:-4,ord:-180});
 const beam=new Spr(sc,'beam',{add:1,w:13,h:24,ay:1,y:13.5,z:-3,ord:-100,tint:[1,.8,.52]});
 const M=new Spr(sc,'menejer',{h:14.4,ay:0,z:-1,ord:0,shadow:{op:.6}}),ms=new Spr(sc,'shadow',{w:8,h:1.4,ord:-3});
 const bills=[...Array(14)].map((_,i)=>new Spr(sc,'bill',{w:3.4,z:mix(-8,9,rnd(i+2)),bend:.5,sd:i+40}));
 const eng=new Text(sc,'Eng muhimi —',{f:'I',size:1.35,col:'ivory',ord:905,sh:.85}),N=new Text(sc,'05',{size:3.4,fol:.7,ord:-60}),T=new Text(sc,'ODAMGARCHILIK',{size:1.9,maxw:9.4,ord:900,sh:.85}),bar=new Spr(sc,'bar',{w:3.2,h:.07,ord:899});
 const pul=new Text(sc,'Pul to‘laganingizda',{f:'I',size:1.35,maxw:8.6,col:'ivory',ord:905,sh:.85}),em=new Text(sc,'EMAS',{size:2.6,ord:905,col:'ivory',sh:.85}),cut=new Spr(sc,'slash',{w:.16,h:9.2,ord:906});
 const mu=new Text(sc,'MUAMMO',{size:2.4,maxw:9.4,ord:905,col:'ivory',sh:.85}),ml=new Text(sc,'MULOQOT',{size:1.9,ord:905,sh:.85});
 const u=12.2/1881;const WM=new Spr(sc,'mijoz',{w:956*u,ay:0,z:1.5,ord:50,shadow:{op:.5}}),MN=new Spr(sc,'menejer_yaqin',{w:1174*u,ay:0,z:0,ord:40,shadow:{op:.5}});
 const br=[...Array(5)].map((_,i)=>new Spr(sc,'circ',{w:6,add:1,ord:60+i,tint:[1,.25,.25]}));
 const spark=glow(sc,{w:6,ord:70,tint:[1,.8,.45]});
 const HS=new Spr(sc,'qol',{w:13.4,z:0,ord:200,shadow:{op:.6}}),hg=glow(sc,{w:24,ord:190,tint:[1,.6,.28]}),hp=new Spr(sc,'torn_ivory',{w:14.5,h:9.5,ord:180,shadow:{op:.6}}),hr=new Spr(sc,'ring',{w:11,ord:195}),rays=[...Array(12)].map((_,i)=>new Spr(sc,'beam',{add:1,w:4.5,h:22,ay:1,ord:185,tint:[1,.6,.3]}));
 const dk2=new Spr(sc,'bg_bordo',{w:26,h:40,z:-2,ord:170});
 const fade=new Spr(sc,'fadeB',{w:18,h:9,y:-6.9,z:1.6,ord:700});
 const F1=new Text(sc,'HAQIQIY XIZMAT',{size:1.5,maxw:9.3,col:'ivory',ord:905,sh:.85}),F2=new Text(sc,'muammo paytida',{f:'I',size:1.6,maxw:9,col:'ivory',ord:905,sh:.85}),F3=new Text(sc,'BILINADI',{size:2.1,ord:905,sh:.85});
 const D=dust(sc,46,7,{ord:750});
 return t=>{
  const a=t<8.35;const m1=sg(t,.25,1.1,E.out5),mo=sg(t,5.1,5.7,E.in);
  // A: boshqaruvchi projektor nurida
  const dimM=kf(t,[.25,.0],[.8,1.05],[3.9,1.05],[4.6,.32]);
  beam.set({op:.75*sg(t,.1,.35)*(1-mo),rz:mix(.4,0,sg(t,0,.9))+.02*Math.sin(t)});M.set({x:0,y:mix(-11.4,-8.6,m1),z:-1,br:dimM,op:t<5.75?c01((t-.1)*5):0,s:1+t*.006,blur:mo*1.5,rz:0}).sweep(kf(t,[1.2,-.4],[2.4,1.6]),.25);M.x=mo*-12;ms.set({y:-8.6,op:.8*(1-mo)});
  pap.set({y:2.4,rz:-.05,s:sg(t,.4,1.2,E.back),op:a?.9*(1-sg(t,5.1,5.6)*.55):0});ring.set({y:3.4,rz:t*.12*(t>5.6&&t<6.9?1:1),op:a?.8*sg(t,.5,1.2):0,s:sg(t,.5,1.3,E.back)});fl.op=.8*(1-mo)*sg(t,.1,.7);
  eng.y=-3.0;eng.z=1.6;eng.io(t,.75,3.75,'rise',.025,.5);N.x=-3.1;N.y=6.7;N.z=-3;N.io(t,1.2,5.1,'drop',.08,.7);T.y=-5.0;T.z=1.6;T.io(t,1.35,3.75,'slam',.045,.55).sweep(t,2.1,3.5);bar.set({y:-5.6,z:1.6,sx:sg(t,1.8,2.3)*(1-sg(t,3.7,3.9))});
  // B: pul to'laganingizda EMAS
  const mb=pulse(t,3.7,5.5,.3,.35);bills.forEach((b,i)=>{const s=b.sd,r=(24-b.z)/24,h=26,y=13-((t*(5+3*rnd(s+3))+rnd(s+9)*h)%h);b.set({x:(rnd(s+.2)*13-6.5)*r+Math.sin(t*2+s)*.6,y:y*r,rz:rnd(s+4)*6+t*(rnd(s+5)-.5)*2.4,rx:Math.sin(t*2.3+s)*.9,ry:Math.cos(t*1.9+s*2)*.9,bph:t*5+s,op:mb,blur:Math.abs(b.z)/7,br:.8})});
  pul.y=-3.2;pul.z=1.6;pul.io(t,3.95,5.3,'rise',.018,.45);em.y=-5.9;em.z=1.6;em.io(t,4.55,5.25,'slam',.04,.4);cut.set({y:-2.85,z:1.6,rz:PI/2+.03,sy:sg(t,4.5,4.75,E.out5),op:t>4.5?1-sg(t,5.35,5.6):0});
  // C: muammo -> muloqot
  const w=sg(t,5.45,6.15,E.out5),n=sg(t,6.75,7.4,E.out5),heal=sg(t,6.9,7.7,E.ios),cx=sg(t,8.05,8.4,E.in);const sk=(1-heal)*pulse(t,5.6,7.3,.2,.4);
  WM.set({x:mix(12,2.98,w)+cx*2,y:-5.6,br:mix(.72,1.05,heal),sat:mix(.45,1,heal),op:t>5.4&&t<8.45?1:0,blur:(1-w)*1.4+cx}).light(.25,.6,1.1,.55*(1-heal));
  MN.set({x:mix(-13,-2.2,n)-cx*2,y:-5.6,br:mix(.6,1.03,heal),op:t>6.7&&t<8.45?1:0,blur:(1-n)*1.4+cx});
  red.set({y:2,op:.7*pulse(t,5.35,7.5,.3,.7)*(.8+.2*Math.sin(t*14))});warm.set({y:2,op:t<5.3?.45*sg(t,.5,1.2):.75*heal});
  mu.y=-5.6;mu.z=2;mu.io(t,5.65,7.0,'slam',.04,.4);mu.x=Math.sin(t*50)*.05*sk;
  br.forEach((b,i)=>{const k=((t-5.7)*.9-i*.2)%1;b.set({x:1.2,y:2.6,z:1,s:mix(.2,2.2,k),op:k>0?sk*(1-k)*.75:0})});
  spark.set({x:-.3,y:-2.0,z:1.6,op:sg(t,7.3,7.9)*(1-cx)*.8+cx,s:1+cx*3});
  // D: qo'l siqish
  const h=sg(t,8.3,8.95,E.out5);const hv=t>8.3?1:0;dk2.set({op:hv,br:1.15});hp.set({x:0,y:2.3,z:-.5,rz:mix(.3,-.05,h),op:hv,s:mix(.6,1,h),br:.74});HS.set({x:0,y:2.1,z:mix(9,0,h),op:hv,rz:mix(-.12,0,h)+.012*Math.sin(t*2),y:2.3+.18*Math.sin(c01((t-8.75)/.7)*PI*4)*(1-c01((t-8.75)/.7)),blur:(1-h)*1.2}).sweep(kf(t,[9.2,-.4],[10.4,1.6]),.2);
  hg.set({y:2.2,op:hv*mix(1.2,.3,h),z:-.6});hr.set({y:2.2,op:hv*.9,rz:t*.25,s:mix(.3,1,sg(t,8.4,9.2,E.back)),z:-.3});rays.forEach((r,i)=>r.set({y:2.2,z:-1,rz:i*PI/6+t*.12,op:hv*.4*h}));
  F1.y=-3.1;F1.z=1.6;F1.io(t,8.75,99,'slam',.025,.5);F2.y=-4.45;F2.z=1.6;F2.io(t,9.35,99,'rise',.02,.45);F3.y=-6.25;F3.z=1.6;F3.io(t,9.8,99,'slam',.04,.5).sweep(t,10.2,11);
  fade.op=1;fade.y=-6.9+1.7*pulse(t,5.4,8.5,.3,.2);ml.y=-5.6;ml.z=2;ml.io(t,7.2,8.0,'slam',.03,.4);D(t,.9);
  const c=sc.c,go=sg(t,10.6,11.1,E.in);c.z=mix(kf(t,[0,20],[1.1,24,E.out],[3.8,22.4],[5.3,23.6],[6.2,23,E.out],[8.2,21.8],[8.3,24],[10.6,22.8]),17,go);c.x=Math.sin(t*61)*.05*sk;c.y=kf(t,[0,1.6],[1.4,0],[9,0]);c.rz=kf(t,[5.3,0],[5.9,.025],[7.4,0])+Math.sin(t*47)*.003*sk}});

// ===== 8 CTA
const s8=()=>new Scene(sc=>{
 const bg=bgB(sc,{br:1.05}),g1=glow(sc,{w:34,z:-16,y:2,ord:-300,tint:[1,.45,.2]}),st=new Spr(sc,'star',{w:40,z:-24,add:1,op:.12,ord:-350}),ring=new Spr(sc,'ring',{w:15,z:-9,y:1.8,ord:-250});
 const G=sc.group(),w=8.6,u=w/1184,cb=new Spr(sc,'clipboard',{w,parent:G,ord:100,shadow:{op:.6,dx:.35,dy:-.45}});
 const rows=['LOKATSIYA','NARX','TAOMLAR','DASTURXON','ODAMGARCHILIK'].map((s,i)=>{reg('cr'+i,newC(840,120,x=>{x.font='88px Abril';x.fillStyle=STY.bordo(x,110);const m=x.measureText(s).width;x.save();if(m>680){x.scale(680/m,680/m)}x.fillText(s,0,m>680?96:84);x.restore();x.fillStyle='rgba(120,70,40,.5)';x.fillRect(0,112,680,3)}));const y=(800-470-i*212)*u;return{y,b:new Spr(sc,'box',{w:130*u,parent:G,ord:101,x:-330*u,y}),c:new Spr(sc,'check',{w:170*u,parent:G,ord:103,x:-318*u,y:y+.12}),r:new Spr(sc,'cr'+i,{w:840*u,parent:G,ord:102,x:(170)*u,y:y-.02})}});
 const V=[[-3.6,5.0,-9,8.5],[4.4,4.2,-11,8.5]].map(([x,y,z,w],i)=>new Spr(sc,'toyxona_binolar',{w,x,y,z,ord:-100+i,shadow:{op:.6}}));
 const ph=new Spr(sc,'phone',{w:4.9,br:.9,ord:200,shadow:{op:.65,dx:.4,dy:-.4}});const pcs=['?','Nomi…','?'].map((s,i)=>{reg('cm'+i,newC(620,170,x=>{x.fillStyle='#fffaf0';x.shadowColor='rgba(80,30,20,.35)';x.shadowBlur=14;x.shadowOffsetY=5;x.beginPath();x.roundRect(16,14,588,136,40);x.fill();x.shadowColor='transparent';x.fillStyle=['#7a1530','#b98532','#3a1a1c'][i];x.beginPath();x.arc(86,82,40,0,7);x.fill();x.fillStyle='#f6ead4';x.beginPath();x.arc(86,70,14,0,7);x.fill();x.beginPath();x.arc(86,108,24,PI,0);x.fill();x.fillStyle='#2a1416';x.font='40px Mont';x.fillText(['Qaysi to‘yxona?','Men tavsiya qilaman','Narxi qanday?'][i],146,96)}));return new Spr(sc,'cm'+i,{w:4.0,ord:210+i})});
 const Bb=[['Nomini\nyozing',-3.25,-2.7,3,3.9,1],['?',3.7,2.4,2,3.2,-1],['?',3.75,-1.5,4,2.6,-1]].map(([s,x,y,z,w,f],i)=>{const B=TX.bubble;reg('bb'+i,newC(B.w,B.h,c=>{c.save();if(f>0){c.translate(B.w,0);c.scale(-1,1)}c.drawImage(B.map.image,0,0);c.restore();c.textAlign='center';c.fillStyle='#4a0a1a';const X=B.w*(f>0?.53:.47),L=s.split('\n');c.font=(L.length>1?200:480)+'px Abril';L.forEach((l,j)=>c.fillText(l,X,L.length>1?B.h*.36+j*215:B.h*.6))}));const b=new Spr(sc,'bb'+i,{w,ord:300+i,shadow:{op:.55}});Object.assign(b,{X:x,Y:y,Z:z,f});return b});
 const T=[['SAMARQANDDA','A','ivory',1.25,7.6],['qaysi to‘yxonani','I','ivory',1.35,6.2],['TAVSIYA QILASIZ?','A','gold',1.35,4.65]].map(([s,f,col,size,y],i)=>{const x=new Text(sc,s,{f,col,size,maxw:9.4,ord:900,sh:.9});x.y=y;return x});
 const C1=new Text(sc,'IZOHDA',{size:1.75,ord:900,sh:.9}),C2=new Text(sc,'yozib qoldiring',{f:'I',size:1.5,col:'ivory',ord:900,sh:.9});
 const fade=new Spr(sc,'fadeB',{w:18,h:8,y:-7.2,z:1,ord:700}),fadeT=new Spr(sc,'fadeB',{w:18,h:8.6,y:7.2,z:1,sy:-1,ord:690});const D=dust(sc,40,8);
 return t=>{g1.op=.7;st.rz=t*.03;ring.set({rz:t*.12,op:.7});const k=sg(t,-.15,.55,E.out5),o=sg(t,2.05,2.6,E.io);G.position.set(mix(0,0,k),mix(-3,1.1,k)-o*0,mix(10,0,k)-o*16);G.rotation.set(mix(.9,0,k),mix(-1.1,0,k)+.07*Math.sin(t*2)+o*2.2,mix(.3,0,k));const go=1-sg(t,2.25,2.6,E.lin);cb.op=go;cb.sweep(kf(t,[.4,-.4],[1.9,1.6]),.3);
  rows.forEach((r,i)=>{const s=.3+i*.27;r.r.op=go;r.r.wipe(sg(t,s,s+.3));r.b.set({op:go,s:sg(t,s-.1,s+.15,E.back)});r.c.set({op:t>s+.12?go:0,s:1+.7*(1-sg(t,s+.12,s+.4))}).wipe(sg(t,s+.12,s+.3,E.lin),1,0,.1)});
  V.forEach((v,i)=>{const q=sg(t,2.2+i*.15,2.95+i*.15,E.back);v.set({x:[-4,5][i]*mix(3,1,q),y:[1.6,-.4][i],op:c01(q*4),blur:.55,br:.8})});
  const p=sg(t,2.4,3.1,E.back);ph.set({x:.1,y:mix(-16,-.55,p)+.07*Math.sin(t*1.7),ry:mix(1.3,.0,p)+.1*Math.sin(t*1.3),rz:mix(.4,-.03,p),op:t>2.35?1:0,z:0}).sweep(kf(t,[3.1,-.4],[4.5,1.6]),.3);
  pcs.forEach((c,i)=>{const q=sg(t,3.1+i*.42,3.5+i*.42,E.back);c.set({x:ph.x,y:ph.y+2.6-i*1.25-(1-q)*1.2,ry:ph.ry,rz:ph.rz,op:c01((t-3.1-i*.42)*8),s:mix(.6,1,q),z:.1})});
  Bb.forEach((b,i)=>{const s=2.95+i*.22,q=sg(t,s,s+.75,E.spring);b.set({x:b.X*mix(.2,1,sg(t,s,s+.4)),y:b.Y+.14*Math.sin(t*2+i*2),z:b.Z,s:q,op:t>s?1:0,rz:.06*Math.sin(t*1.8+i*3)+(1-sg(t,s,s+.5))*.8}).sweep(((t*.7+i*.4)%2.2)-.4,.45)});
  T.forEach((x,i)=>{x.z=1.2;x.io(t,2.3+i*.22,99,i==1?'rise':'slam',.022,.45)});T[2].sweep(t,3.2,4.6);C1.y=-5.45;C1.z=1.5;C1.io(t,3.7,99,'slam',.045,.5).sweep(t,4.2,5.2);C1.s=1+.025*Math.sin(t*7)*sg(t,4.3,4.6);C2.y=-6.7;C2.z=1.5;C2.io(t,4.0,99,'rise',.018,.45);
  fade.op=sg(t,2.4,2.9);fade.y=-6.3;fadeT.op=.95*sg(t,2.2,2.7);D(t,.9);const c=sc.c;c.z=kf(t,[-.1,20],[.7,24,E.out],[2,22.8],[2.8,24.6],[5.6,23.2]);c.y=kf(t,[0,.6],[2,.2],[2.8,0]);c.x=kf(t,[2.6,-.5],[5.6,.3])*sg(t,2.2,2.7);c.rz=kf(t,[-.1,-.05],[.7,0,E.out])}});

// ===== 9 IMZO
const s9=()=>new Scene(sc=>{const bg=bgB(sc,{br:.55}),g=glow(sc,{w:22,z:-6,y:.4,ord:-200,tint:[1,.35,.2]}),ring=new Spr(sc,'ring',{w:11.5,z:-5,y:.2,ord:-190});
 const A=new Text(sc,'AKOBIR',{size:2.0,ls:.28,ord:900}),M=new Text(sc,'MARKETING & STRATEGIYA',{f:'M',size:.5,ls:.13,col:'ivory',ord:900}),b=new Spr(sc,'bar',{w:5,h:.06,ord:899});const D=dust(sc,44,9);
 return t=>{g.op=.3*sg(t,0,1);ring.set({op:.28*sg(t,.1,1),rz:t*.1,s:mix(.7,1,sg(t,0,1.4,E.out5))});A.y=.2;A.io(t,.15,99,'fly',.05,.75).sweep(t,.9,1.9);b.set({y:-.45,sx:sg(t,.65,1.2,E.io),op:t>.6?1:0});M.y=-1.35;M.io(t,.75,99,'rise',.018,.5);D(t,.6,.2);sc.c.z=mix(22.5,24,sg(t,-.2,2.4,E.out))}});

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
export async function init(dur){if(dur)DUR=dur;for(const[n,f]of[['Abril','abril'],['Inst','inst'],['Mont','mont']]){const F=new FontFace(n,`url(fonts/${f}.woff2)`);await F.load();document.fonts.add(F)}common();TB=await(await fetch('cut/table.json')).json();TB.calc=await(await fetch('cut/calc.json')).json();await load(ASSETS);document.body.append(canvas);return starts()}
window.VID={init,total:()=>starts().at(-1),shot:(t,fast)=>{const n=frame(stateAt,t,fast);return n},save:async(name,q=.97)=>{const b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));await fetch('/save/'+name,{method:'POST',body:b})}};
