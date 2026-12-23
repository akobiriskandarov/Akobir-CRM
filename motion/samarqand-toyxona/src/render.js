// node render.js <outdir> <mode> args ; mode: stills t1,t2.. [fast] | range a b step
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const web=path.resolve(__dirname,'../web'),[,,out,mode,a,b,c]=process.argv;fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{if(q.method=='POST'){const ch=[];q.on('data',d=>ch.push(d));q.on('end',()=>{fs.writeFileSync(path.join(out,path.basename(q.url)),Buffer.concat(ch));r.end()});return}
 const f=path.join(web,q.url=='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4096']});const p=await br.newPage({viewport:{width:200,height:200}});
 p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|favicon|404/.test(m.text())&&console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.VID);
 const dur=fs.existsSync(web+'/dur.json')?JSON.parse(fs.readFileSync(web+'/dur.json')):null;const t0=Date.now();await p.evaluate(d=>VID.init(d),dur);
 const L=mode=='stills'?a.split(',').map(Number).map(t=>[t,'s'+t.toFixed(2).padStart(5,'0')+'.jpg']):[];if(mode=='range')for(let f=+a;f<+b;f++)L.push([f/30,'f'+String(f).padStart(5,'0')+'.jpg']);
 if(mode=='work'){const T=await p.evaluate(()=>VID.total());for(let f=0;f<Math.round(T*30);f++)if(Math.floor(f/10)%(+b)==+a)L.push([f/30,'f'+String(f).padStart(5,'0')+'.jpg'])}const fast=mode=='stills'&&b=='fast'?1:0;let N=0;for(const[t,n]of L){if(mode!='stills'&&fs.existsSync(path.join(out,n)))continue;N+=await p.evaluate(async([t,n,f])=>{const k=VID.shot(t,f);await VID.save(n);return k},[t,n,fast])}
 console.log(out,L.length,'frames',N,'samples',((Date.now()-t0)/1000).toFixed(1)+'s');await br.close();srv.close()});
