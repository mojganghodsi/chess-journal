// Finds and names mistakes from the analysis Lichess stores with a game. Throwaway prototype code.
// Rules: BR-1, ER-1, ER-4, ER-7 and BR-13. The mistake types are rough and their accuracy is not proven.
const Judge=(()=>{
const C=Chess,V={p:1,n:3,b:3,r:5,q:9,k:0},NAME={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
const val=p=>p?V[p.toLowerCase()]:0,nm=p=>NAME[p.toLowerCase()];
const pct=([cp,mate])=>{const c=mate!=null?(mate>0?1000:-1000):Math.max(-1000,Math.min(1000,cp));return 100/(1+Math.exp(-0.00368208*c))};
const mat=(s,w)=>s.b.reduce((x,p)=>x+(p?(C.isW(p)===w?1:-1)*val(p):0),0);
const taken=(s,m)=>m.ep!==undefined?1:val(s.b[m.t]);
// Net gain of a capture if both sides keep recapturing on that square with their cheapest piece.
function see(s,m){const t=C.play(s,m),r=C.legal(t).filter(x=>x.t===m.t).sort((a,b)=>val(a.p)-val(b.p))[0];return taken(s,m)+(m.pr?V[m.pr]-1:0)-(r?Math.max(0,see(t,r)):0)}
function gain(s,line,plies=8){const w=s.w,a=mat(s,w);let t=s,g=0;line.slice(0,plies).forEach((m,k)=>{t=C.play(t,m);if(k%2||!C.legal(t).length)g=mat(t,w)-a});return g}
function theme(s,line){let t=s;for(let k=0;k<Math.min(3,line.length);k++){const m=line[k];
 if(k%2===0){if(k===0&&taken(t,m)&&see(t,m)>=2)return{id:'free',piece:m.ep!==undefined?'pawn':nm(t.b[m.t])};
  const after=C.play(t,m),me={...after,w:t.w,ep:-1},hits=C.legal(me).filter(x=>x.f===m.t&&me.b[x.t]&&(val(me.b[x.t])>val(me.b[m.t])||see(me,x)>=2)).map(x=>nm(me.b[x.t]));
  if(C.inCheck(after,after.w))hits.unshift('king');if(hits.length>=2)return{id:'fork',hits:hits.slice(0,2),first:k===0}}
 t=C.play(t,m)}return null}
function phases(pos){const HOME={w:[57,58,61,62],b:[1,2,5,6]},P=['N','B','B','N'];let cur=0;
 const dev=(s,w)=>HOME[w?'w':'b'].filter((q,i)=>s.b[q]===(w?P[i]:P[i].toLowerCase())).length<=1;
 const few=(s,w)=>{let q=0,r=0,m=0;for(const p of s.b){if(!p||C.isW(p)!==w)continue;const l=p.toLowerCase();if(l==='q')q++;else if(l==='r')r++;else if(l==='n'||l==='b')m++}return q?q===1&&!r&&!m:r?r===1&&m<=1:m<=2};
 return pos.map((s,i)=>{const n=(i>>1)+1;if(few(s,true)&&few(s,false))cur=2;else if(cur<1&&(n>15||(n>10&&dev(s,true)&&dev(s,false))))cur=1;return cur})}
const memo=new Map();
function game(g){const k=g.id+(g.an?'a':'');if(memo.has(k))return memo.get(k);
 const {pos,moves}=C.parse(g.pgn),ph=phases(pos),mineW=g.color==='White',ev=[],mates={n:0,found:0},phaseMoves=[0,0,0];let own=0;
 const loss=moves.map((m,i)=>{const a=g.an?.[i],p=i?g.an?.[i-1]:[15,null];return a&&p?(pos[i].w?1:-1)*(pct(p)-pct(a)):null});
 moves.forEach((m,i)=>{const s=pos[i],w=s.w,mine=w===mineW;if(mine){own++;phaseMoves[ph[i]]++}if(!g.an)return;
  const prev=i?g.an[i-1]:[15,null],a=g.an[i],side=x=>x==null?null:w?x:-x,mt=prev?side(prev[1]):null,forced=mt>0&&mt<=3,over=!C.legal(pos[i+1]).length&&C.inCheck(pos[i+1],pos[i+1].w),kept=over||(a&&side(a[1])>0);
  if(forced&&mine){mates.n++;if(kept)mates.found++}
  if(over||loss[i]==null)return;const l=loss[i],missed=forced&&!kept;if(l<10&&!missed)return;
  const line=[],sans=[];let t=s;for(const x of(a[2]||'').split(' ').filter(Boolean)){const y=C.san(t,x);if(!y)break;line.push({...y,san:x});sans.push(x);t=C.play(t,y)}
  const e={key:g.id+':'+i,g,i,mine,loss:Math.round(l),kind:l>=20?'blunder':'mistake',san:m.san,m,best:line[0]||null,line:sans.slice(0,6).join(' '),phase:ph[i]};
  Object.assign(e,type(e,s,pos[i+1],moves,loss,missed?mt:0,side(a[1])<0,line));Object.assign(e,clock(g,i));ev.push(e)});
 const r={pos,moves,ev,own,mates,phaseMoves,ph};memo.set(k,r);return r}
function type(e,s,after,moves,loss,mate,allowsMate,line){const i=e.i,got=taken(s,e.m),who=e.mine?'your':'their',opp=s.w?'Black':'White',b=e.best;
 if(mate)return{type:'mate',sub:'mateIn'+mate,why:`Checkmate in ${mate} was available${b?`: ${b.san}`:''}.`};
 const next=moves[i+1],calm=next&&loss[i+1]!=null&&loss[i+1]<10;
 const caps=C.legal(after).filter(x=>taken(after,x)).map(x=>({x,net:see(after,x)-got})).sort((p,q)=>q.net-p.net);
 // If the opponent replied well with something else, the capture was not the point.
 const real=x=>!calm||next.t===x.t,big=caps.find(c=>c.net>=2&&val(after.b[c.x.t])>=3&&real(c.x));
 if(big)return{type:'hanging',why:`This let ${opp} win ${who} ${nm(after.b[big.x.t])} on ${C.name(big.x.t)}.`};
 if(line.length&&gain(s,line)>=2){const t=theme(s,line);
  return{type:'tactic',sub:t?.id,why:t?.id==='free'?`${b.san} wins a ${t.piece}.`:t?.id==='fork'&&t.first?`${b.san} attacks the ${t.hits[0]} and ${t.hits[1]==='king'?'the king':t.hits[1]===t.hits[0]?'another '+t.hits[1]:'the '+t.hits[1]} at once.`:t?.id==='fork'?`${b.san} leads to a double attack.`:`${b.san} wins material.`}}
 if(allowsMate)return{type:'allowed',why:`This let ${opp} force checkmate.`};
 const run=[];for(let k=i+1;k<moves.length&&run.length<8&&loss[k]!=null&&loss[k]<10;k++)run.push(moves[k]);
 if(run.length>1&&gain(after,run)-got>=2)return{type:'allowed',why:`This let ${opp} win material, starting with ${run[0].san}.`};
 const pawn=caps.find(c=>c.net>=1&&val(after.b[c.x.t])===1&&real(c.x));
 if(pawn)return{type:'pawn',why:`This let ${opp} win ${who} pawn on ${C.name(pawn.x.t)}.`};
 return{type:'none',why:b?`${b.san} was better.`:'The engine preferred another move.'}}
function clock(g,i){const T=g.clock?.initial*100;if(!T||!g.clk||g.speed==='correspondence'||g.clk[i]==null)return{};const before=i<2?T:g.clk[i-2];if(before==null)return{};
 return{left:before,late:before<T*.1,fast:i>1&&T*.01>=10&&before-g.clk[i]+g.clock.increment*100<T*.01}}
const TYPES={hanging:'Hanging pieces',tactic:'Missed tactics',mate:'Missed checkmates',allowed:'Allowed a tactic or checkmate',pawn:'Lost pawns',none:'Uncategorised'};
const SUBS={fork:'Missed forks',free:'Missed free pieces'};
const topic=e=>e.type==='tactic'&&SUBS[e.sub]?e.sub:e.type;
const topicName=t=>t==='tactic'?'Other missed tactics':SUBS[t]||TYPES[t]||'All mistakes';
const PHASES=['opening','middlegame','endgame'];
const inTopic=(e,t)=>!t||topic(e)===t;
// The Lichess puzzle theme closest to a mistake.
const angle=e=>e.type==='mate'?e.sub:e.type==='hanging'||e.sub==='free'?'hangingPiece':e.sub==='fork'?'fork':e.type==='allowed'?'defensiveMove':PHASES[e.phase];
return{game,pct,TYPES,PHASES,topic,topicName,inTopic,angle}})();
if(typeof module!=='undefined')module.exports=Judge;
