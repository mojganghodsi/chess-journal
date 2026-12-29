// Part B type test (H1), step 1: engine facts for the player's mistakes. Throwaway.
// node analyse.js ENGINE GAMES.ndjson USER COUNT OUT.json
const {spawn}=require('child_process'),fs=require('fs'),C=require('../../chess.js');
const [,,BIN,FILE,USER,COUNT,OUT]=process.argv,N1=100000,N2=500000;
const pct=s=>{const c=s.mate!=null?(s.mate>0?1000:-1000):Math.max(-1000,Math.min(1000,s.cp));return 100/(1+Math.exp(-0.00368208*c))};
const games=fs.readFileSync(FILE,'utf8').trim().split('\n').map(JSON.parse).filter(g=>g.variant==='standard'&&g.speed!=='correspondence'&&(g.moves||'').split(' ').length>=20).slice(0,+COUNT);
function moves(g){let s=C.load(C.START);return g.moves.split(' ').map(t=>{const m=C.san(s,t);if(!m)throw Error(g.id+' '+t);s=C.play(s,m);return C.name(m.f)+C.name(m.t)+(m.pr||'')})}
function engine(){const p=spawn(BIN);let buf='',on;p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);on&&on(l)}});
 const until=(cmd,k,f)=>new Promise(r=>{on=l=>{f&&f(l);if(l.startsWith(k)){on=null;r()}};cmd.forEach(x=>p.stdin.write(x+'\n'))});
 return{init:()=>until(['uci'],'uciok').then(()=>until(['setoption name Threads value 1','setoption name Hash value 64','isready'],'readyok')),fresh:()=>until(['ucinewgame','isready'],'readyok'),
 async go(h,n,pv,only){const r={};await until([`setoption name MultiPV value ${pv}`,`position startpos${h.length?' moves '+h.join(' '):''}`,`go nodes ${n}${only?' searchmoves '+only:''}`],'bestmove',l=>{const m=l.match(/multipv (\d+) score (cp|mate) (-?\d+)(.*?) pv (.+)/);if(m&&!/bound/.test(m[4]))r[m[1]]={[m[2]]:+m[3],pv:m[5].split(' ').slice(0,12)}});return Object.values(r)},quit:()=>p.stdin.write('quit\n')}}
(async()=>{const q=[...games],out=[];let my=0;await Promise.all(Array.from({length:6},async()=>{const e=engine();await e.init();let g;while(g=q.shift()){await e.fresh();const u=moves(g),white=g.players.white.user?.id===USER,p=[];
 for(let i=0;i<=u.length;i++)p.push(await e.go(u.slice(0,i),N1,2));
 for(let i=white?0:1;i<u.length;i+=2){my++;const r=p[i],n=p[i+1];if(!r[0])continue;const est=n[0]?pct(r[0])-(100-pct(n[0])):0,gap=r[1]?pct(r[0])-pct(r[1]):0,m3=r[0].mate>0&&r[0].mate<=3;
  if(est<7&&gap<10&&!m3)continue;const h=u.slice(0,i),d=await e.go(h,N2,4);let pl=d.find(x=>x.pv[0]===u[i])||(await e.go(h,N2,1,u[i]))[0];const loss=pct(d[0])-pct(pl),missMate=d[0].mate>0&&d[0].mate<=3&&!(pl.mate>0);
  if(loss<10&&!missMate)continue;const reply=(await e.go(u.slice(0,i+1),N2,1))[0]||null;
  out.push({game:g.id,speed:g.speed,white,i,history:h,played:u[i],loss:+loss.toFixed(1),best:d,playedScore:{cp:pl.cp,mate:pl.mate},reply})}}e.quit()}));
 fs.writeFileSync(OUT,JSON.stringify({games:games.length,playerMoves:my,mistakes:out}));console.log('games',games.length,'player moves',my,'mistakes',out.length)})();
