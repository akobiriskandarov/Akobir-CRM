import * as THREE from './three.module.js';
export {THREE};
export const W=1080,H=1920;
export const c01=x=>x<0?0:x>1?1:x, mix=(a,b,k)=>a+(b-a)*k;
export const E={lin:x=>x,out:x=>1-(1-x)**3,out5:x=>1-(1-x)**5,in:x=>x**3,in4:x=>x**4,io:x=>x<.5?4*x**3:1-(-2*x+2)**3/2,ios:x=>.5-.5*Math.cos(Math.PI*x),
 back:x=>1+2.4*(x-1)**3+1.4*(x-1)**2,back2:x=>1+3.2*(x-1)**3+2.2*(x-1)**2,
 spring:x=>x<=0?0:x>=1?1:1-Math.exp(-7*x)*Math.cos(12*x)*(1-x),bounce:x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375}};
export const sg=(t,a,b,e=E.out)=>e(c01((t-a)/(b-a)));
export const pulse=(t,a,b,fi=.25,fo=.25)=>sg(t,a,a+fi,E.ios)*(1-sg(t,b-fo,b,E.ios));
export const kf=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return mix(k[i-1][1],k[i][1],(k[i][2]||E.ios)((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const wob=(t,s)=>Math.sin(t*1.1+s*7)*.6+Math.sin(t*1.93+s*13)*.4;
export const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
export const R=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,alpha:false});
R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=false;R.sortObjects=true;
const PAD=.12;
const mk=(c,mip=true)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.premultiplyAlpha=true;t.generateMipmaps=mip;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;return t};
export const newC=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);const x=c.getContext('2d');if(f)f(x,c.width,c.height);return c};
export const TX={};
// tex entry: {w,h,map,mapM,mapB}
export function reg(name,src){const w=src.width,h=src.height,m=Math.max(w,h);
 const bl=(r,res)=>{const s=Math.min(1,res/m);return mk(newC(w*s*(1+2*PAD),h*s*(1+2*PAD),(x,cw,ch)=>{x.filter=`blur(${r*m*s}px)`;x.drawImage(src,w*s*PAD,h*s*PAD,w*s,h*s)}))};
 const e={w,h,map:mk(src)};let M,B;Object.defineProperty(e,'mapM',{get:()=>M||(M=bl(.007,700))});Object.defineProperty(e,'mapB',{get:()=>B||(B=bl(.028,300))});TX[name]=e;return e}
export async function load(names){await Promise.all(names.map(async n=>{const r=await fetch('cut/'+n+'.png');const b=await createImageBitmap(await r.blob());reg(n,newC(b.width,b.height,x=>x.drawImage(b,0,0)))}))}
const geo=new THREE.PlaneGeometry(1,1),geoS=new THREE.PlaneGeometry(1,1,16,8);
const VS=`uniform vec2 size;uniform vec2 anch;uniform float bend,bph;varying vec2 q;void main(){q=(uv-.5)*(1.+2.*${PAD})+.5;vec3 p=vec3((q-anch)*size,0.);
 p.z+=bend*sin(q.x*5.+bph)*(.4+.6*q.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FS=`precision highp float;varying vec2 q;uniform sampler2D map,mapM,mapB;uniform float op,blur,br,add,sh;uniform vec3 tint;uniform vec4 mc;uniform vec4 sweep;uniform vec4 rev;uniform vec2 fb;uniform float sat;uniform vec4 lig;
 vec4 sharp(vec2 u){vec2 b=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(map,u)*b.x*b.y;}
 void main(){vec2 ub=(q+${PAD})/${1+2*PAD};vec4 c;
 if(sh>.5){c=vec4(0.,0.,0.,texture2D(mapB,ub).a);}
 else if(blur<=.001)c=sharp(q);else if(blur<1.)c=mix(sharp(q),texture2D(mapM,ub),blur);else c=mix(texture2D(mapM,ub),texture2D(mapB,ub),min(blur-1.,1.));
 float L=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(L),c.rgb,sat);
 c.rgb=c.rgb*tint*br; c.rgb=mix(c.rgb,mc.rgb*c.a,mc.a);
 if(lig.w>0.){float d=distance(q,lig.xy);c.rgb*=mix(1.,smoothstep(lig.z,0.,d)*1.9,lig.w);}
 if(sweep.w>0.){float s=q.x*sweep.y+q.y*sweep.z-sweep.x;c.rgb+=c.a*vec3(1.,.86,.6)*sweep.w*exp(-s*s*90.);}
 float m=op; if(rev.w<900.){m*=1.-smoothstep(rev.z-rev.w,rev.z,dot(q,rev.xy));}
 if(fb.y>fb.x)m*=smoothstep(fb.x,fb.y,q.y);
 c*=m; if(add>.5)c.a=0.; gl_FragColor=c;}`;
const DEF={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:1,sx:1,sy:1,op:1,blur:0,br:1,sat:1,bend:0,bph:0};
export class Spr{constructor(sc,tex,o={}){const T=typeof tex=='string'?TX[tex]:tex;if(!T)throw Error('tex '+tex);this.T=T;this.sc=sc;
  const w=o.w||(o.h?o.h*T.w/T.h:1),h=o.h&&o.w?o.h:w*T.h/T.w;this.w=w;this.h=h;Object.assign(this,DEF,o);
  const ad=!!o.add;this.m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
  uniforms:{map:{value:T.map},mapM:{value:T.map},mapB:{value:T.map},size:{value:new THREE.Vector2(w,h)},anch:{value:new THREE.Vector2(o.ax??.5,o.ay??.5)},op:{value:1},blur:{value:0},br:{value:1},sat:{value:1},add:{value:ad?1:0},sh:{value:o.isSh?1:0},bend:{value:0},bph:{value:0},tint:{value:new THREE.Vector3(...(o.tint||[1,1,1]))},mc:{value:new THREE.Vector4(...(o.mc||[0,0,0,0]))},sweep:{value:new THREE.Vector4(0,1,.4,0)},rev:{value:new THREE.Vector4(1,0,0,999)},fb:{value:new THREE.Vector2(...(o.fb||[0,0]))},lig:{value:new THREE.Vector4(.5,.5,1,0)}}});
  this.u=this.m.uniforms;this.mesh=new THREE.Mesh(o.bend!==undefined?geoS:geo,this.m);this.mesh.frustumCulled=false;(o.parent||sc.g).add(this.mesh);sc.sp.push(this);
  if(o.shadow){const S=o.shadow;this.shd=new Spr(sc,T,{...o,shadow:null,isSh:1,add:false});this.shdo={op:.5,dx:.25,dy:-.45,s:1.03,...S}}}
 set(o){Object.assign(this,o);return this}
 sweep(p,k=1){this.u.sweep.value.x=p;this.u.sweep.value.w=k;return this}
 wipe(k,dx=1,dy=0,soft=.15){const v=this.u.rev.value;if(k>=1){v.w=999}else v.set(dx,dy,(dx<0||dy<0?-1:0)+k*(1+soft),soft);return this}
 light(x,y,r,k){this.u.lig.value.set(x,y,r,k);return this}
 sync(){const m=this.mesh,u=this.u;m.visible=this.op>.004;if(this.shd){const d=this.shdo,q=this.shd;for(const k in DEF)q[k]=this[k];q.x+=d.dx;q.y+=d.dy;q.z-=.05;q.s*=d.s;q.op=this.op*d.op;q.ord=(this.ord??this.z*10)-.5}
  if(!m.visible)return;const fo=this.fol??(this.ord>=898&&this.ord<950?.94:0),cc=this.sc.c,ds=cc.z-this.z,hud=this.ord>=898&&this.ord<950?mix(1,Math.max(.2,cc.z-1)/24,.9):1;m.position.set(this.x*hud+(cc.x-cc.ry*ds)*fo,this.y*hud+(cc.y+cc.rx*ds)*fo,this.z);m.rotation.set(this.rx,this.ry,this.rz);m.scale.set(this.s*this.sx*hud,this.s*this.sy*hud,this.s);m.renderOrder=this.ord??this.z*10;
  if((this.blur>.001||u.sh.value)&&!this.bl){this.bl=1;u.mapM.value=this.T.mapM;u.mapB.value=this.T.mapB}
  u.op.value=this.op;u.blur.value=this.blur;u.br.value=this.br;u.sat.value=this.sat;u.bend.value=this.bend;u.bph.value=this.bph}}
export class Scene{constructor(build){this.g=new THREE.Scene();this.sp=[];this.cam=new THREE.PerspectiveCamera(2*Math.atan(9.6/24)*180/Math.PI,W/H,.5,400);this.cam.rotation.order='YXZ';this.c={x:0,y:0,z:24,rx:0,ry:0,rz:0};this.up=build(this)}
 at(t){this.up(t);for(const s of this.sp)s.sync();const c=this.c;this.cam.position.set(c.x,c.y,c.z);this.cam.rotation.set(c.rx,c.ry,c.rz);this.cam.updateMatrixWorld();this.g.updateMatrixWorld()}
 pts(){const o=[],v=new THREE.Vector3();for(const s of this.sp){if(!s.mesh.visible||s.op<.05)continue;const a=s.u.anch.value;for(const[p,q]of[[0,0],[1,1],[0,1],[1,0]]){v.set((p-a.x)*s.w,(q-a.y)*s.h,0).applyMatrix4(s.mesh.matrixWorld);v.applyMatrix4(this.cam.matrixWorldInverse);const beh=v.z>-.6;v.applyMatrix4(this.cam.projectionMatrix);o.push(s,beh?null:[v.x*540,v.y*960],s.op*(1-s.blur*.35))}}return o}
 group(){const g=new THREE.Group();this.g.add(g);return g}}
// ---- helpers: textures
const goldG=(x,h,y0=0)=>{const g=x.createLinearGradient(0,y0,h*.25,y0+h);[[0,'#fff3c9'],[.18,'#f0cf83'],[.42,'#c98f35'],[.55,'#fbe6a6'],[.75,'#d9a548'],[1,'#8d5a1d']].forEach(a=>g.addColorStop(...a));return g};
export const STY={gold:goldG,ivory:(x,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#e2d3b8');return g},bordo:(x,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8a1530');g.addColorStop(1,'#4a0818');return g},ink:()=>'#3a0d16',yel:(x,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe07a');g.addColorStop(1,'#f3c443');return g}};
export const FT={A:'Black',I:'Bold',M:'Mont'};
const PX=170,gc={};
export class Text{constructor(sc,str,{f='A',size=1.4,col='gold',ls=0,x=0,y=0,z=0,ord,maxw,sh=.55,fol}={}){const key=f;const m=document.createElement('canvas').getContext('2d');m.font=`100px ${FT[f]}`;
  let adv=[],tot=0;for(let i=0;i<str.length;i++)adv.push((m.measureText(str.slice(0,i+1)).width-m.measureText(str[i]).width)/100*size+i*ls);tot=m.measureText(str).width/100*size+(str.length-1)*ls;
  if(maxw&&tot>maxw){const k=maxw/tot;size*=k;adv=adv.map(a=>a*k);tot=maxw}
  this.w=tot;this.size=size;Object.assign(this,{x,y,z,s:1,ry:0,rx:0,rz:0,op:1,blur:0,br:1});this.L=[];const n=[...str];
  n.forEach((ch,i)=>{if(ch==' ')return;const cw=m.measureText(ch).width/100*size,p=size*.35,k=`${f}|${col}|${size.toFixed(3)}|${ch}|${sh}`;const w=cw+2*p,h=size*1.35+2*p;
   if(!TX[k])reg(k,newC(w*PX,h*PX,(c,CW,CH)=>{c.font=`${size*PX}px ${FT[f]}`;c.textBaseline='alphabetic';const bx=p*PX,by=(p+size*1.0)*PX;c.save();c.shadowColor=col=='bordo'||col=='ink'?'rgba(60,20,10,.28)':`rgba(0,0,0,${sh})`;c.shadowBlur=size*.16*PX;c.shadowOffsetY=size*.05*PX;c.fillStyle='#000';c.fillText(ch,bx,by);c.restore();
     const G=newC(CW,CH,g=>{g.font=c.font;g.translate(0,p*PX+size*.2*PX);g.fillStyle=STY[col](g,size*.85*PX);g.fillText(ch,bx,size*.8*PX)});
     if(f=='A'&&size>1){c.save();c.globalAlpha=1;c.fillStyle={gold:'#5e3710',ivory:'#8d1f2a',yel:'#8a5a12',bordo:'#c99a4a'}[col]||'#3a0d16';for(let d=1;d<=size*.03*PX;d++)c.fillText(ch,bx+d*.6,by+d);c.restore()}
     c.drawImage(G,0,0)}));
   const s=new Spr(sc,k,{w,fol});s.bx=adv[i]-p+w/2-tot/2;s.by=-(p+size*1.0-h/2)+0;s.by=(p+size*1.0)-h/2;s.i=i;this.L.push(s)});this.n=str.length;this.ord=ord;this.fn=null}
 // fn(letter index 0..1, i, L) -> partial overrides
 upd(fn){const c=Math.cos(this.rz),sn=Math.sin(this.rz);for(const l of this.L){const o=fn?fn(l.i,this.n):{};const lx=l.bx*this.s+(o.dx||0),ly=l.by*this.s+(o.dy||0);l.x=this.x+(lx*c-ly*sn)*Math.cos(this.ry);l.y=this.y+lx*sn+ly*c;l.z=this.z+(o.dz||0)-lx*Math.sin(this.ry);l.s=this.s*(o.s??1);l.op=this.op*(o.op??1);l.blur=this.blur+(o.blur||0);l.rx=o.rx||0;l.ry=this.ry+(o.ry||0);l.rz=this.rz+(o.rz||0);l.br=this.br*(o.br??1);l.ord=this.ord;}return this}
 sweep(t,a,b,k=.9){const p=mix(-.3,1.3,c01((t-a)/(b-a)));for(const l of this.L){l.u.sweep.value.set((p-l.i/this.n)*6+.5,1,.3,t>a&&t<b?k:0)}return this}
 // in-out presets
 io(t,a,b=99,mode='rise',st=.03,d=.55){return this.upd((i,n)=>{const k=E.out5(c01((t-a-i*st)/d)),q=E.in(c01((t-b-i*st*.4)/.3));const o={op:c01(k*1.6)*(1-q),blur:(1-k)*1.8+q*1.6,dy:0,dz:0,dx:0};const lv=k>=1?.018*Math.sin(t*2.2+i*.55)*this.size:0;
  if(mode=='rise'){o.dy=-(1-k)*this.size*1.1+q*this.size*.7;o.rx=(1-k)*-1.3}
  if(mode=='slam'){o.dz=(1-k)*12-q*0;o.dy=q*this.size*.7;o.rz=(1-k)*(rnd(i+3)-.5)*.6}
  if(mode=='fly'){o.dx=(1-k)*5;o.ry=(1-k)*1.2;o.dx-=q*4}
  if(mode=='drop'){o.dy=(1-k)*this.size*1.6-q*this.size;o.rz=(1-k)*(rnd(i)-.5)*1.2}
  if(mode=='flip'){o.ry=(1-k)*-2.4;o.dz=(1-k)*5;o.dy=q*this.size*.7;o.dx=(1-k)*(i-n/2)*.35}
  if(mode=='alt'){const d=i%2?1:-1;o.dy=(1-k)*this.size*2.2*d+q*this.size*d;o.rx=(1-k)*1.2*d}
  if(mode=='boom'){const a=rnd(i+5)*6.28;o.s=1+(1-k)*1.6;o.dz=(1-k)*7;o.dx=q*Math.cos(a)*5;o.dy=q*Math.sin(a)*4;o.rz=q*(rnd(i)-.5)*4;o.dz+=q*9}
  if(mode=='track'){o.dx=(1-k)*(i-n/2+.5)*this.size*.9;o.dz=(1-k)*-6}
  o.dy+=lv;return o})}}
export class Marq{constructor(sc,str,o={}){const k='mq'+str+(o.fill?1:0);if(!TX[k]){const m=document.createElement('canvas').getContext('2d');m.font='220px Black';const w=m.measureText(str+'   ').width;reg(k,newC(w*3,300,c=>{c.font=m.font;c.lineWidth=4;c.strokeStyle=o.stroke||'#f3cf86';for(let i=0;i<3;i++)c.strokeText(str,i*w,225)}))}
  const T=TX[k],h=o.h||3;this.p=h*T.w/T.h/3;this.s=new Spr(sc,k,{h,z:-14,ord:-270,op:.2,...o,add:o.add??1})}
 at(t,y,v=1.2,op=.2,rz=0){this.s.set({x:((t*v)%this.p+this.p)%this.p-this.p*.5,y,op,rz});return this}}
export function common(){
 reg('glow',newC(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=10;i++){const r=i/10;g.addColorStop(r,`rgba(255,255,255,${(1-r)**2.2})`)}x.fillStyle=g;x.fillRect(0,0,256,256)}));
 reg('dot',newC(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,236,190,1)');g.addColorStop(.35,'rgba(255,205,120,.8)');g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
 reg('beam',newC(512,1024,x=>{x.filter='blur(16px)';const g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'rgba(255,240,210,.95)');g.addColorStop(.6,'rgba(255,230,190,.32)');g.addColorStop(1,'rgba(255,220,170,0)');x.fillStyle=g;x.beginPath();x.moveTo(236,20);x.lineTo(276,20);x.lineTo(470,1024);x.lineTo(42,1024);x.fill()}));
 reg('shadow',newC(512,160,x=>{x.scale(1,160/512);const g=x.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.5,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512)}));
 reg('ring',newC(1200,1200,x=>{x.translate(600,600);x.strokeStyle='#d9a94e';x.lineWidth=4;x.beginPath();x.arc(0,0,580,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,545,0,7);x.stroke();for(let i=0;i<120;i++){x.rotate(Math.PI/60);x.lineWidth=i%10?2:6;x.beginPath();x.moveTo(0,i%10?556:548);x.lineTo(0,574);x.stroke()}}));
 reg('circ',newC(800,800,x=>{x.strokeStyle='#ffd98a';x.lineWidth=16;x.beginPath();x.arc(400,400,385,0,7);x.stroke()}));
 reg('star',newC(1024,1024,x=>{x.strokeStyle='#d9a94e';x.lineWidth=2.5;const n=4,s=256;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){x.save();x.translate(i*s,j*s);for(const a of[0,Math.PI/4]){x.save();x.rotate(a);x.strokeRect(-72,-72,144,144);x.restore()}x.beginPath();for(let k=0;k<4;k++){x.rotate(Math.PI/2);x.moveTo(102,0);x.lineTo(154,0);x.moveTo(72,30);x.lineTo(128,86);x.moveTo(72,-30);x.lineTo(128,-86)}x.stroke();x.restore()}}));
 const arch=(x,w,h)=>{x.beginPath();x.moveTo(0,h);x.lineTo(0,h*.42);x.bezierCurveTo(0,h*.2,w*.28,h*.1,w/2,0);x.bezierCurveTo(w*.72,h*.1,w,h*.2,w,h*.42);x.lineTo(w,h);x.closePath()};
 reg('arch',newC(640,1300,x=>{x.translate(40,40);const g=x.createRadialGradient(280,620,30,280,620,760);g.addColorStop(0,'#fbe3b4');g.addColorStop(.35,'#d9a062');g.addColorStop(.7,'#8c3a33');g.addColorStop(1,'#4a1019');arch(x,560,1220);x.fillStyle=g;x.fill();x.save();x.clip();x.globalAlpha=.22;x.drawImage(TX.star.map.image,-100,0,760,760);x.drawImage(TX.star.map.image,-100,760,760,760);x.restore();arch(x,560,1220);x.strokeStyle='#e9c27a';x.lineWidth=14;x.stroke();x.lineWidth=3;x.strokeStyle='#fff0c8';x.translate(26,34);arch(x,508,1200);x.stroke()}));
 reg('floor',newC(1024,1024,x=>{const g=x.createRadialGradient(512,512,40,512,512,512);g.addColorStop(0,'rgba(196,110,70,.95)');g.addColorStop(.45,'rgba(104,24,34,.9)');g.addColorStop(1,'rgba(20,5,9,0)');x.fillStyle=g;x.fillRect(0,0,1024,1024);x.globalCompositeOperation='source-atop';x.globalAlpha=.3;x.drawImage(TX.star.map.image,0,0)}));
 reg('streak',newC(64,512,x=>{x.filter='blur(6px)';const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(255,220,150,0)');g.addColorStop(.5,'rgba(255,225,160,.9)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.fillRect(22,0,20,512)}));
 reg('bar',newC(400,60,x=>{x.fillStyle=STY.gold(x,60);x.fillRect(4,4,392,52)}));reg('barI',newC(400,60,x=>{x.fillStyle='#f6ead4';x.fillRect(4,4,392,52)}));
 reg('slash',newC(80,600,x=>{const g=x.createLinearGradient(0,0,80,0);g.addColorStop(0,'#ff5068');g.addColorStop(1,'#b0112d');x.fillStyle=g;x.fillRect(12,10,56,580)}));
 reg('black',newC(64,64,x=>{x.fillStyle='#070203';x.fillRect(0,0,64,64)}));
 reg('fadeB',newC(64,512,x=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(12,3,6,0)');g.addColorStop(.45,'rgba(12,3,6,.82)');g.addColorStop(1,'rgba(8,2,4,1)');x.fillStyle=g;x.fillRect(0,0,64,512)}));
 reg('fadeI',newC(64,512,x=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(236,224,202,0)');g.addColorStop(.5,'rgba(236,224,202,.9)');g.addColorStop(1,'rgba(232,219,196,1)');x.fillStyle=g;x.fillRect(0,0,64,512)}));
 reg('check',newC(300,300,x=>{x.lineCap='round';x.lineJoin='round';x.lineWidth=44;x.strokeStyle='#7a4a12';x.beginPath();x.moveTo(56,166);x.lineTo(118,232);x.lineTo(250,72);x.stroke();x.translate(-4,-7);x.lineWidth=36;x.strokeStyle=STY.gold(x,300);x.beginPath();x.moveTo(56,166);x.lineTo(118,232);x.lineTo(250,72);x.stroke()}));
 reg('box',newC(200,200,x=>{x.strokeStyle='#b8862f';x.lineWidth=11;x.beginPath();x.roundRect(20,20,160,160,24);x.stroke()}));
}
export const glow=(sc,o,rgb=[1,.72,.36])=>new Spr(sc,'glow',{add:1,w:10,tint:rgb,...o});
export function dust(sc,n,seed=1,o={}){const a=[];for(let i=0;i<n;i++){const z=mix(-14,15,rnd(seed+i*3.3));a.push(new Spr(sc,'dot',{add:1,w:mix(.05,.16,rnd(i+seed*9)),z,sd:i+seed*50,...o}))}
 return(t,op=1,v=.35)=>a.forEach(p=>{const s=p.sd,r=(24-p.z)/24;p.x=(rnd(s)*14-7)*r+Math.sin(t*.6+s)*.5;let y=(rnd(s+.5)*22+t*v*(1+rnd(s+2)))%22-11;p.y=y*r;p.op=op*(.35+.65*Math.abs(Math.sin(t*1.7+s*2)))})}
// ribbon along 3D curve
export class Ribbon{constructor(sc,pts,w=.22,ord=0){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'centripetal'),N=120,P=[],U=[],I=[];this.cv=cv;for(let i=0;i<=N;i++){const p=cv.getPointAt(i/N),d=cv.getTangentAt(i/N),n=new THREE.Vector3(-d.y,d.x,0).normalize().multiplyScalar(w*2);P.push(p.x+n.x,p.y+n.y,p.z,p.x-n.x,p.y-n.y,p.z);U.push(i/N,1,i/N,-1);if(i<N){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const len=cv.getLength();
  this.m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{p:{value:0},op:{value:1},t:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 q;uniform float p,op,t;void main(){if(q.x>p)discard;float d=abs(q.y);float core=smoothstep(.5,.4,d);float dash=smoothstep(.42,.36,abs(fract(q.x*${(len*1.1).toFixed(1)}-t*1.6)-.5));float gl=pow(max(0.,1.-d),2.5)*.5;float head=exp(-(p-q.x)*22.);vec3 c=mix(vec3(.80,.50,.16),vec3(1.,.93,.7),dash);float a=core;gl_FragColor=vec4(c*a+vec3(1.,.6,.25)*gl*(1.+2.*head),a)*op;}`});
  this.mesh=new THREE.Mesh(g,this.m);this.mesh.renderOrder=ord;this.mesh.frustumCulled=false;sc.g.add(this.mesh)}
 set(p,op,t){this.mesh.visible=p>0&&op>.01;this.m.uniforms.p.value=p;this.m.uniforms.op.value=op;this.m.uniforms.t.value=t}}
// ---- pipeline
const RT=(w,h,f=THREE.HalfFloatType)=>new THREE.WebGLRenderTarget(w,h,{type:f,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,colorSpace:THREE.NoColorSpace});
const ra=RT(W,H,THREE.UnsignedByteType),rb=RT(W,H,THREE.UnsignedByteType),acc=RT(W,H),b1=RT(270,480),b2=RT(270,480);
const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsM=(fs,u,bl)=>{const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',fragmentShader:'precision highp float;varying vec2 v;'+fs,...bl});const s=new THREE.Scene();const q=new THREE.Mesh(geo,m);q.frustumCulled=false;s.add(q);return{s,u:m.uniforms}};
const comp=fsM(`uniform sampler2D a,b;uniform float mode,p,k,rad;uniform vec2 c;
 float arch(vec2 d){d.x=abs(d.x);float r=d.y>0.?length(vec2(d.x*1.15+d.y*.42,d.y*.86)):max(d.x*1.15,-d.y*.72);return r;}
 void main(){vec3 A=texture2D(a,v).rgb,o=A;if(mode>.5){vec3 B=texture2D(b,v).rgb;vec2 d=(v-c)*vec2(1.,1.7778);
 if(mode<1.5)o=mix(A,B,p);
 else if(mode<2.5){float r=arch(d);float e=rad;o=mix(B,A,smoothstep(e-.012-.04*rad,e,r));o+=vec3(1.,.66,.3)*exp(-(r-e)*(r-e)/.0012)*.9*step(.001,rad);}
 else if(mode<3.5){float r=length(d);o=mix(B,A,smoothstep(rad-.004,rad,r));o+=vec3(1.,.7,.34)*exp(-(r-rad)*(r-rad)/.00015)*p;}
 else {o=mix(A,B,step(.5,p));float f=1.-abs(p-.5)*2.;o+=vec3(1.,.78,.46)*f*f*1.6*(1.-.5*length(d));}}
 gl_FragColor=vec4(o*k,k);}`,{a:{value:ra.texture},b:{value:rb.texture},mode:{value:0},p:{value:0},k:{value:1},rad:{value:0},c:{value:new THREE.Vector2(.5,.5)}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
const thr=fsM(`uniform sampler2D a;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*vec2(2./1080.,2./1920.);s+=texture2D(a,v+o).rgb;}s*=.25;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.62,1.05,l),1.);}`,{a:{value:acc.texture}});
const blr=fsM(`uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/26.);s+=texture2D(a,v+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{a:{value:b1.texture},d:{value:new THREE.Vector2()}});
const fin=fsM(`uniform sampler2D a,b;uniform float t,bl,ca;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*3.17)*43758.5453);}
 void main(){vec2 d=v-.5;vec3 o=vec3(texture2D(a,v+d*ca).r,texture2D(a,v).g,texture2D(a,v-d*ca).b);o+=texture2D(b,v).rgb*bl;
 float vg=1.-dot(d*vec2(1.05,.95),d*vec2(1.05,.95))*.75;o*=vg;o=mix(o,.78+.22*(1.-exp(-(o-.78)/.22)),step(.78,o));o=mix(o,o*o*(3.-2.*o),.28);o*=vec3(1.015,1.,.975);o+=(h(gl_FragCoord.xy)-.5)*.028;gl_FragColor=vec4(o,1.);}`,{a:{value:acc.texture},b:{value:b1.texture},t:{value:0},bl:{value:.42},ca:{value:.0012}});
const draw=(m,t,clr)=>{R.setRenderTarget(t);if(clr){R.setClearColor(0,1);R.clear()}R.render(m.s,oc)};
export function frame(stateAt,t,fast=0){ // stateAt(t)->{A,ta,B,tb,mode,p,rad,c}
 const sh=1/60;let mv=0;const s0=stateAt(t);const grab=s=>{const o=[];s.A.at(s.ta);o.push(s.A.pts());if(s.B){s.B.at(s.tb);o.push(s.B.pts())}return o};
 let n=fast?1:2;if(!fast){const p0=grab(s0),s1=stateAt(t+sh),p1=grab(s1);p0.forEach((a,k)=>{const b=p1[k];if(!b)return;const M=new Map();for(let i=0;i<b.length;i+=3){(M.get(b[i])||M.set(b[i],[]).get(b[i])).push(b[i+1])}const cn=new Map();for(let i=0;i<a.length;i+=3){const s=a[i],j=cn.get(s)||0;cn.set(s,j+1);const q=M.get(s)?.[j],p=a[i+1];if(!p||!q)continue;const l=v=>Math.max(-1100,Math.min(1100,v)),L=v=>Math.max(-1500,Math.min(1500,v));if(Math.abs(p[0])>2500&&Math.abs(q[0])>2500)continue;mv=Math.max(mv,Math.hypot(l(p[0])-l(q[0]),L(p[1])-L(q[1]))*a[i+2])}});n=Math.max(2,Math.min(14,Math.ceil(mv/7)))}
 R.setRenderTarget(acc);R.setClearColor(0,0);R.clear();
 for(let i=0;i<n;i++){const s=stateAt(t+sh*(i/n));const jx=(i%2)*.5-.25,jy=((i>>1)%2)*.5-.25;
  for(const[S,tt,T]of[[s.A,s.ta,ra],[s.B,s.tb,rb]]){if(!S)continue;S.cam.setViewOffset(W,H,jx,jy,W,H);S.at(tt);R.setRenderTarget(T);R.setClearColor(0x0a0305,1);R.clear();R.render(S.g,S.cam)}
  comp.u.mode.value=s.B?s.mode:0;comp.u.p.value=s.p||0;comp.u.rad.value=s.rad||0;comp.u.c.value.set(...(s.c||[.5,.5]));comp.u.k.value=1/n;draw(comp,acc)}
 draw(thr,b1,1);for(const r of[1,2.2]){blr.u.a.value=b1.texture;blr.u.d.value.set(r/270,0);draw(blr,b2,1);blr.u.a.value=b2.texture;blr.u.d.value.set(0,r/480);draw(blr,b1,1)}
 fin.u.t.value=t;R.setRenderTarget(null);draw(fin,null,1);return n}
