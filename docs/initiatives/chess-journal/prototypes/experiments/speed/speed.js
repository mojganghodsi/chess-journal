// Part B speed test (H2). Throwaway. Usage: node speed.js ENGINE GAMES.ndjson USER MODE OUT.json [FROM-TO]
// MODE: "N1,N2" = two-pass node budgets, one engine process; "ref,N" = every position at N nodes, 6 processes.
const {spawn}=require('child_process'),fs=require('fs'),C=require('../../chess.js');
const [,,BIN,FILE,USER,MODE,OUT]=process.argv;
const pct=s=>{const c=s.mate!=null?(s.mate>0?1000:-1000):Math.max(-1000,Math.min(1000,s.cp));return 100/(1+Math.exp(-0.00368208*c))};
function load(){return fs.readFileSync(FILE,'utf8').trim().split('\n').map(JSON.parse).filter(g=>g.variant==='standard'&&g.moves&&g.moves.split(' ').length>=50).slice(...(process.argv[7]||'0-20').split('-').map(Number)).map(g=>{
 let s=C.load(C.START);const uci=[];
 for(const t of g.moves.split(' ')){const m=C.san(s,t);if(!m)throw Error(g.id+' '+t);const a=C.name(m.f),b=C.name(m.t);const pr=(t.match(/=([QRBN])/)||[])[1];uci.push(a+b+(pr?pr.toLowerCase():''));s=C.play(s,m)}
 return{id:g.id,white:g.players.white.user?.id===USER,uci}})}
function engine(){const p=spawn(BIN);let buf='',on;p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);on&&on(l)}});
 const w=x=>p.stdin.write(x+'\n'),until=(cmd,k,f)=>new Promise(r=>{on=l=>{f&&f(l);if(l.startsWith(k)){on=null;r(l)}};cmd.forEach(w)});
 return{init:()=>until(['uci'],'uciok').then(()=>until(['setoption name Threads value 1','setoption name Hash value 64','isready'],'readyok')),
 fresh:()=>until(['ucinewgame','isready'],'readyok'),
 async go(moves,nodes,pv,only){const r={};await until([`setoption name MultiPV value ${pv}`,`position startpos${moves.length?' moves '+moves.join(' '):''}`,`go nodes ${nodes}${only?' searchmoves '+only:''}`],'bestmove',l=>{const m=l.match(/multipv (\d+) score (cp|mate) (-?\d+)(.*?) pv (\S+)/);if(m&&!/bound/.test(m[4]))r[m[1]]={[m[2]]:+m[3],mv:m[5]}});return Object.values(r)},
 quit:()=>w('quit')}}
(async()=>{const games=load(),[a,b]=MODE.split(',');
 if(a==='ref'){const q=[...games],out=[];await Promise.all(Array.from({length:6},async()=>{const e=engine();await e.init();let g;while(g=q.shift()){await e.fresh();const v=[];for(let i=0;i<=g.uci.length;i++){const r=await e.go(g.uci.slice(0,i),+b,1);v.push(r[0]?pct(r[0]):null)}
   out.push({id:g.id,loss:g.uci.map((_,i)=>v[i]==null||v[i+1]==null?null:v[i]-(100-v[i+1]))})}e.quit()}));fs.writeFileSync(OUT,JSON.stringify(out));return}
 const e=engine();await e.init();const out=[];
 for(const g of games){const t=process.hrtime.bigint();await e.fresh();const p1=[];
  for(let i=0;i<=g.uci.length;i++)p1.push(await e.go(g.uci.slice(0,i),+a,2));
  const t1=process.hrtime.bigint();const loss=[];let deep=0;
  for(let i=0;i<g.uci.length;i++){const r=p1[i],n=p1[i+1],mine=(i%2===0)===g.white;if(!r[0]){loss.push(null);continue}
   const est=n[0]?pct(r[0])-(100-pct(n[0])):0,gap=r[1]?pct(r[0])-pct(r[1]):0;
   if(est<7&&!(mine&&gap>=10)){loss.push(est);continue}
   deep++;const h=g.uci.slice(0,i),d=await e.go(h,+b,4);let pl=d.find(x=>x.mv===g.uci[i]);if(!pl)pl=(await e.go(h,+b,1,g.uci[i]))[0];loss.push(pct(d[0])-pct(pl));
   if(mine&&d[0].mv===g.uci[i])await e.go(h,1000,1)}
  const t2=process.hrtime.bigint();out.push({id:g.id,plies:g.uci.length,deep,s1:Number(t1-t)/1e9,s2:Number(t2-t1)/1e9,loss})}
 e.quit();fs.writeFileSync(OUT,JSON.stringify(out));
 const tot=out.map(o=>o.s1+o.s2).sort((x,y)=>x-y),per=out.map(o=>(o.s1+o.s2)/o.plies*80).sort((x,y)=>x-y);
 console.log(MODE,'games',out.length,'plies',out.reduce((x,o)=>x+o.plies,0),'deep',out.reduce((x,o)=>x+o.deep,0),'median s',tot[tot.length>>1].toFixed(1),'max',tot.at(-1).toFixed(1),'per 40 moves median',per[per.length>>1].toFixed(1),'max',per.at(-1).toFixed(1))
})();
