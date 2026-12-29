// Part B type test (H1), step 2: sort mistakes into types from stored engine facts. Throwaway.
// node sort.js FACTS.json OUT.json
const fs=require('fs'),C=require('../../chess.js');
const V={p:1,n:3,b:3,r:5,q:9,k:0},val=p=>p?V[p.toLowerCase()]:0;
const mv=(s,u)=>C.legal(s).find(m=>C.name(m.f)+C.name(m.t)+(m.pr||'')===u);
const mat=(s,w)=>s.b.reduce((x,p)=>x+(p?(C.isW(p)===w?1:-1)*val(p):0),0);
const taken=(s,m)=>m.ep!==undefined?1:val(s.b[m.t]);
// Net gain of a capture, assuming both sides keep recapturing on that square with their cheapest piece.
function see(s,m){const t=C.play(s,m),r=C.legal(t).filter(x=>x.t===m.t).sort((a,b)=>val(a.p)-val(b.p))[0];return taken(s,m)+(m.pr?V[m.pr]-1:0)-(r?Math.max(0,see(t,r)):0)}
// Material won by the side to move along a line, counted after the other side's replies.
function gain(s,pv,plies=8){const w=s.w,a=mat(s,w);let t=s,g=0;for(let k=0;k<Math.min(plies,pv.length);k++){const m=mv(t,pv[k]);if(!m)break;t=C.play(t,m);if(k%2||!C.legal(t).length)g=mat(t,w)-a}return g}
function theme(s,pv){let t=s;for(let k=0;k<Math.min(3,pv.length);k++){const m=mv(t,pv[k]);if(!m)break;if(k%2===0){
  if(k===0&&taken(t,m)&&see(t,m)>=2)return'free piece';
  const after=C.play(t,m),me={...after,w:t.w,ep:-1},hits=C.legal(me).filter(x=>x.f===m.t&&me.b[x.t]&&(val(me.b[x.t])>val(me.b[m.t])||(see(me,x)>=2))).length+(C.inCheck(after,after.w)?1:0);
  if(hits>=2)return'fork'}t=C.play(t,m)}return null}
const d=JSON.parse(fs.readFileSync(process.argv[2]));
for(const x of d.mistakes){let s=C.load(C.START);for(const u of x.history)s=C.play(s,mv(s,u));
 const b=x.best[0],pm=mv(s,x.played),after=C.play(s,pm),got=taken(s,pm),rp=x.reply?.pv,rm=rp&&mv(after,rp[0]);
 x.fen=C.board(s)+' '+(s.c||'-')+' '+(s.ep>=0?C.name(s.ep):'-')+' 0 1';x.bestGain=gain(s,b.pv);x.theme=null;
 const freeLoss=rm&&after.b[rm.t]&&val(after.b[rm.t])>=3?see(after,rm)-got:0;
 x.pawnLoss=!!(rm&&taken(after,rm)===1&&see(after,rm)-got>=1);x.allowsMate=!!(x.reply?.mate>0);x.allowsTactic=!!rp&&gain(after,rp)-got>=2;
 if(b.mate>0&&!(x.playedScore.mate>0)&&(b.mate<=3||x.loss>=10))x.type='mate';
 else if(freeLoss>=2)x.type='hanging';
 else if(x.bestGain>=2){x.type='tactic';x.theme=theme(s,b.pv)}
 else if(x.allowsMate||x.allowsTactic)x.type='allowed';
 else if(x.pawnLoss)x.type='pawn';
 else x.type='none'}
fs.writeFileSync(process.argv[3],JSON.stringify(d));
const n=d.mistakes.length,c=f=>d.mistakes.filter(f).length,un=d.mistakes.filter(x=>x.type==='none');
for(const t of['mate','hanging','tactic','allowed','pawn','none'])console.log(t,c(x=>x.type===t),(100*c(x=>x.type===t)/n).toFixed(0)+'%');
console.log('tactic themes',d.mistakes.filter(x=>x.type==='tactic').reduce((o,x)=>(o[x.theme]=(o[x.theme]||0)+1,o),{}));
