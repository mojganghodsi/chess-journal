// Saved data, import from Lichess and Chess.com, progress and practice order. Everything stays in this browser.
const Store=(()=>{
const KEY='cj-app-1',DAY=864e5,MAX=200,SAMPLE='maia1';
const fresh=()=>({linked:[],games:[],notes:{},rep:{},attempts:[],saved:{},seen:[],level:null,day:{d:'',n:0}});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{return false}};
const oops=m=>Object.assign(new Error(m),{user:true});
const since=()=>{const d=new Date();d.setMonth(d.getMonth()-3);return+d};
const low=x=>String(x).toLowerCase();
function check(r,pf,u){if(r.status===404)throw oops(`No ${pf} player called “${u}” was found. Check the spelling and the platform.`);if(r.status===429)throw oops(`${pf} asked us to slow down. Wait a minute, then try again.`);if(!r.ok)throw oops(`${pf} is not responding properly. Try again later.`);return r}
const canReplay=g=>g.std&&/(^|\s)1\. ?\S/.test(g.pgn.replace(/^\s*\[[^\n]*\]\s*$/gm,''));
const link=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch{return''}};
// ---- Lichess
function lgame(g,u){const P=g.players,w=low(P.white.user?.name)===low(u),me=w?P.white:P.black,op=w?P.black:P.white;
 return{id:'lichess:'+g.id,pf:'Lichess',user:low(u),t:g.lastMoveAt,opp:op.user?.name||(op.aiLevel?'Computer level '+op.aiLevel:'Anonymous'),oppR:op.rating,myR:me.rating,color:w?'White':'Black',res:!g.winner?'Drew':(g.winner==='white')===w?'Won':'Lost',speed:g.speed,std:g.variant==='standard',url:'https://lichess.org/'+g.id,pgn:g.pgn||'',clk:g.clocks,clock:g.clock&&{initial:g.clock.initial,increment:g.clock.increment},an:g.analysis?.map(a=>[a.eval??null,a.mate??null,...(a.variation?[a.variation]:[])])}}
async function lgames(u,tick,signal,q){const p=new URLSearchParams({max:MAX,pgnInJson:true,clocks:true,evals:true,...q});
 const r=check(await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(u)}?${p}`,{signal,headers:{Accept:'application/x-ndjson'}}),'Lichess',u);
 const out=[],rd=r.body.getReader(),dec=new TextDecoder();let buf='';const add=l=>{if(l.trim())out.push(lgame(JSON.parse(l),u))};
 for(;;){const{done,value}=await rd.read();buf+=done?dec.decode():dec.decode(value,{stream:true});const k=buf.split('\n');buf=k.pop();k.forEach(add);tick(out.length);if(done){add(buf);return out.slice(0,q.max||MAX)}}}
async function lichess(u,tick,signal){const r=check(await fetch('https://lichess.org/api/user/'+encodeURIComponent(u),{signal}),'Lichess',u),p=await r.json();if(p.disabled)throw oops(`The Lichess account “${u}” is closed.`);
 const best=Object.entries(p.perfs||{}).filter(([k])=>['bullet','blitz','rapid','classical'].includes(k)).sort((a,b)=>b[1].games-a[1].games)[0];
 const games=await lgames(p.username,tick,signal,{since:since()});let older=0;
 if(games.filter(g=>g.an).length<20){const ids=new Set(games.map(g=>g.id)),x=(await lgames(p.username,()=>{},signal,{analysed:true,max:60})).filter(g=>!ids.has(g.id));older=x.length;games.push(...x)}
 return{pf:'Lichess',user:p.username,rating:best&&best[1].games?`${best[0]} rating ${best[1].rating}`:'',seen:p.seenAt,games,older,capped:games.length-older>=MAX}}
// ---- Chess.com
async function chesscom(u,tick,signal){const b='https://api.chess.com/pub/player/'+encodeURIComponent(low(u)),get=async x=>check(await fetch(x,{signal}),'Chess.com',u).json();
 const p=await get(b),st=await get(b+'/stats').catch(e=>{if(signal.aborted)throw e;return{}}),n=x=>{const r=st['chess_'+x]?.record;return r?r.win+r.loss+r.draw:0},best=['bullet','blitz','rapid'].sort((a,c)=>n(c)-n(a))[0];
 const from=since(),f=new Date(from),lim=f.getUTCFullYear()*100+f.getUTCMonth()+1,out=[];
 for(const a of(await get(b+'/games/archives')).archives.reverse()){const[y,m]=a.split('/').slice(-2);if(+y*100+ +m<lim||out.length>=MAX)break;
  for(const g of(await get(a)).games.reverse()){if(out.length>=MAX||g.end_time*1000<from)break;if(!g.pgn)continue;const w=low(g.white.username)===low(u),me=w?g.white:g.black,op=w?g.black:g.white;
   out.push({id:'chesscom:'+g.uuid,pf:'Chess.com',user:low(u),t:g.end_time*1000,opp:op.username,oppR:op.rating,myR:me.rating,color:w?'White':'Black',res:me.result==='win'?'Won':op.result==='win'?'Lost':'Drew',speed:g.time_class,std:g.rules==='chess',url:link(g.url),pgn:g.pgn})}
  tick(out.length)}
 return{pf:'Chess.com',user:(p.url||'').split('/').pop()||u,rating:n(best)?`${best} rating ${st['chess_'+best].last?.rating}`:'',seen:p.last_online*1000,games:out,older:0,capped:out.length>=MAX}}
const find=async(pf,u,tick,signal)=>{try{return await(pf==='Lichess'?lichess:chesscom)(u,tick,signal)}catch(e){if(signal.aborted||e.user)throw e;console.warn(e);throw oops(`Could not reach ${pf}. Check your connection and try again.`)}};
// Adds new games, and analysis that arrived later. Nothing is stored twice.
function add(f,sample){const old={...S,linked:[...S.linked],games:[...S.games]},by=new Map(S.games.map(g=>[g.id,g]));let n=0,marked=0;
 for(const g of f.games){const o=by.get(g.id);if(!o){by.set(g.id,g);n++}else if(g.an&&!o.an){by.set(g.id,g);marked++}}
 S.games=[...by.values()].sort((a,b)=>b.t-a.t);S.linked=S.linked.filter(x=>x.pf!==f.pf).concat({pf:f.pf,user:f.user,last:Date.now(),...(sample?{sample:true}:{})});
 if(!save()){S=old;throw oops('This browser has no room left for more games. Unlink a user or delete the journal, then try again.')}return{n,marked}}
function unlink(a){const gone=new Set(S.games.filter(g=>g.pf===a.pf&&g.user===low(a.user)).map(g=>g.id)),of=k=>gone.has(k.slice(0,k.lastIndexOf(':')));
 S.games=S.games.filter(g=>!gone.has(g.id));S.linked=S.linked.filter(x=>x.pf!==a.pf);for(const o of[S.notes,S.rep])for(const k of Object.keys(o))if(of(k))delete o[k];S.attempts=S.attempts.filter(x=>!of(x.key));save()}
const clear=()=>{S=fresh();localStorage.removeItem(KEY)};
async function sample(tick,signal){try{const games=await lgames(SAMPLE,tick,signal,{analysed:true,max:60,perfType:'rapid'});if(!games.length)throw oops('No sample games are available right now.');add({pf:'Lichess',user:SAMPLE,games},true)}catch(e){if(signal.aborted||e.user)throw e;console.warn(e);throw oops('Could not reach Lichess. Check your connection and try again.')}}
// ---- reading
const ready=()=>S.games.filter(g=>g.an&&canReplay(g)).filter(g=>{try{return Judge.game(g)}catch(e){console.warn(g.id,e.message);return false}});
const mine=g=>Judge.game(g).ev.filter(e=>e.mine);
const mistakes=t=>ready().flatMap(g=>mine(g).slice().sort((a,b)=>b.loss-a.loss)).filter(e=>Judge.inTopic(e,t));
const isSample=()=>S.linked.some(a=>a.sample);
function rating(){const c={};for(const g of S.games)if(g.myR&&g.t>since()){const k=g.pf+g.speed;(c[k]??=[]).push(g)}const b=Object.values(c).sort((a,b)=>b.length-a.length)[0];return b?b[0].myR:1200}
// ---- progress: two periods, one time class
function periods(speed,days){const all=ready().filter(g=>g.speed===speed);if(isSample()){const h=all.length>>1;return{now:all.slice(0,h),before:all.slice(h,h*2)}}
 const t=Date.now()-days*DAY;return{now:all.filter(g=>g.t>=t),before:all.filter(g=>g.t<t&&g.t>=t-days*DAY)}}
const rate=(G,t)=>{let n=0,m=0;for(const[x,y]of G.map(g=>[mine(g).filter(e=>e.type===t).length,Judge.game(g).own])){n+=x;m+=y}return{n,m,per:m?100*n/m:0}};
function trend(p,t){const a=rate(p.before,t),b=rate(p.now,t),r={before:a,now:b};if(p.now.length<20||p.before.length<20)return{...r,state:'few'};if(a.n+b.n<10)return{...r,state:'rare'};
 let seed=7;const rnd=()=>{let x=seed=(seed+0x6D2B79F5)|0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296},cell=G=>G.map(g=>[mine(g).filter(e=>e.type===t).length,Judge.game(g).own]),A=cell(p.before),B=cell(p.now);
 const pick=X=>{let n=0,m=0;for(let k=0;k<X.length;k++){const x=X[Math.floor(rnd()*X.length)];n+=x[0];m+=x[1]}return n/m},d=Array.from({length:1000},()=>pick(B)-pick(A)).sort((x,y)=>x-y);
 return{...r,state:d[50]>0?'worse':d[949]<0?'better':'same'}}
function weaknesses(G){const m={};for(const g of G)for(const e of mine(g))if(e.type!=='none'){const k=Judge.topic(e);(m[k]??=[]).push(e)}
 return Object.entries(m).filter(([,l])=>l.length>=3).map(([id,l])=>{const c=[0,0,0];l.forEach(e=>c[e.phase]++);const top=c.indexOf(Math.max(...c));return{id,n:l.length,cost:l.reduce((x,e)=>x+e.loss,0)/G.length,where:c[top]/l.length>=.6?Judge.PHASES[top]:'',list:l}}).sort((a,b)=>b.cost-a.cost)}
// ---- practice: ten newest untried mistakes a day, then older mistakes and same-theme puzzles in turn
const today=()=>new Date().toLocaleDateString('en-CA');
const inDays=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return+d};
const own=e=>({key:e.key,own:e,s:Judge.game(e.g).pos[e.i],line:[e.best],topic:e});
const uci=(s,u)=>Chess.legal(s).find(m=>Chess.name(m.f)+Chess.name(m.t)+(m.pr||'')===u);
function lich(p){let s=Chess.load(p.fen);const st=s,line=[];for(const u of p.sol){const m=uci(s,u);if(!m)return null;line.push(m);s=Chess.play(s,m)}return{key:'puzzle:'+p.id,s:st,line,pz:p}}
const OFF=[-300,0,300],BANDS=[['easiest',-600],['easier',-300],['normal',0],['harder',300],['hardest',600]];
const target=()=>S.level?S.level.r:rating();
const level=()=>S.level?S.level.i:1;
function setLevel(i){S.level=i===1?null:{i,r:Math.max(600,rating()+OFF[i])};pool.clear();save()}
const pool=new Map();
async function puzzle(ang,signal){const aim=target(),ok=p=>!S.seen.includes(p.id);let l=(pool.get(ang)||[]).filter(ok);
 if(!l.length){const band=BANDS.reduce((a,b)=>Math.abs(1500+b[1]-aim)<Math.abs(1500+a[1]-aim)?b:a)[0];
  const r=await fetch(`https://lichess.org/api/puzzle/batch/${ang}?nb=15&difficulty=${band}`,{signal});if(!r.ok)throw Error('puzzles '+r.status);
  l=(await r.json()).puzzles.map(({puzzle:p,game:g})=>({id:p.id,rating:p.rating,sol:p.solution,fen:p.fen||null,pgn:g.pgn,ply:p.initialPly,ang})).map(p=>{if(!p.fen){const q=Chess.parse(p.pgn.split(' ').slice(0,p.ply+1).join(' ')).pos.at(-1);p.fen=Chess.fen(q)}delete p.pgn;delete p.ply;return p}).filter(ok)}
 l.sort((a,b)=>Math.abs(a.rating-aim)-Math.abs(b.rating-aim));const p=l.shift();pool.set(ang,l);return p}
function Line(t){const skip=new Set();let turn=0,rot=0;
 const lists=()=>{const now=Date.now(),all=mistakes(t).filter(e=>e.best&&!skip.has(e.key));return{fresh:all.filter(e=>!S.rep[e.key]),due:all.filter(e=>S.rep[e.key]?.next<=now).sort((a,b)=>S.rep[a.key].next-S.rep[b.key].next)}};
 const quota=()=>S.day.d===today()?Math.max(0,10-S.day.n):10;
 async function themed(signal){const d=Object.entries(S.rep).find(([k,r])=>k.startsWith('puzzle:')&&r.next<=Date.now()&&S.saved[k]&&!skip.has(k)&&!t);if(d)return lich(S.saved[d[0]]);
  const G=ready();let src;if(t)src=mistakes(t)[0];else{const w=weaknesses(G).slice(0,3);src=w.length?w[rot++%w.length].list[0]:mistakes()[0]}
  const p=await puzzle(src?Judge.angle(src):'middlegame',signal);return p&&lich(p)}
 return{async next(signal){const{fresh,due}=lists();if(fresh.length&&quota()>0)return own(fresh[0]);const older=due[0]||fresh[0];
   if(older&&turn++%2===0)return own(older);try{const p=await themed(signal);if(p)return p}catch(e){if(signal.aborted)throw e;console.warn(e);if(!older)throw oops('Could not get a puzzle from Lichess. Check your connection and try again.')}return older?own(older):null},
  skip(k){skip.add(k);if(k.startsWith('puzzle:'))S.seen.push(k.slice(7))},left(){const{fresh,due}=lists();return{fresh:fresh.length,due:due.length}}}}
function result(it,ok){const r=S.rep[it.key],now=Date.now();if(it.own&&!r){if(S.day.d!==today())S.day={d:today(),n:0};S.day.n++}
 S.attempts.push({key:it.key,ok,at:now});if(it.pz){S.seen=[...S.seen.filter(x=>x!==it.pz.id),it.pz.id].slice(-300);if(ok&&!r){save();return'Solved the first time, so it will not come back.'}S.saved[it.key]=it.pz}
 if(ok&&r&&r.next>now){save();return'Extra practice. Its next date stays the same.'}
 const st=ok?(r?.streak||0)+1:0,d=ok?[3,7,21][Math.min(st,3)-1]:1;S.rep[it.key]={streak:st,next:inDays(d)};save();return st>=3?'Learned. One last check in 21 days.':d===1?'You will see it again tomorrow.':`You will see it again in ${d} days.`}
return{get S(){return S},save,find,add,unlink,clear,sample,ready,mine,mistakes,isSample,rating,periods,trend,weaknesses,Line,result,level,setLevel,target,canReplay,MAX}})();
