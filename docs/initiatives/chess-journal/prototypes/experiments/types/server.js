// Serves the labelling page on this computer only and saves answers to labels.json. Throwaway.
const http=require('http'),fs=require('fs'),path=require('path'),D=__dirname,L=path.join(D,'labels.json');
const all=JSON.parse(fs.readFileSync(path.join(D,'sorted.json'))).mistakes;
let seed=20261229;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
const sample=all.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).slice(0,100).map(([,x])=>({id:x.game+':'+x.i,game:x.game,white:x.white,no:(x.i>>1)+1,fen:x.fen,played:x.played,loss:x.loss,best:x.best[0].pv.slice(0,6),reply:(x.reply?.pv||[]).slice(0,5)}));
const read=()=>fs.existsSync(L)?JSON.parse(fs.readFileSync(L)):{};
http.createServer((q,r)=>{const send=(c,t,b)=>{r.writeHead(c,{'content-type':t,'cache-control':'no-store'});r.end(b)};
 if(q.method==='POST'&&q.url==='/labels'){if(q.headers.origin&&q.headers.origin!=='http://'+q.headers.host)return send(403,'text/plain','');let b='';q.on('data',d=>{b+=d;if(b.length>5000)q.destroy()});q.on('end',()=>{try{const{id,type}=JSON.parse(b);if(!sample.some(x=>x.id===id)||!/^[a-z]{1,10}$/.test(type))throw 0;const a=read();a[id]=type;fs.writeFileSync(L,JSON.stringify(a,null,1));send(200,'application/json','{}')}catch{send(400,'text/plain','bad')}});return}
 if(q.url==='/data')return send(200,'application/json',JSON.stringify({sample,labels:read()}));
 if(q.url==='/chess.js')return send(200,'text/javascript',fs.readFileSync(path.join(D,'../../chess.js')));
 if(q.url==='/')return send(200,'text/html; charset=utf-8',fs.readFileSync(path.join(D,'index.html')));
 send(404,'text/plain','')}).listen(8125,'127.0.0.1');
