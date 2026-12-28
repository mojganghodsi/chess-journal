// Review board and practice line. Throwaway prototype.
const REASONS=["Didn't see it",'Misjudged','Rushed','Forgot the opening'],DAY=864e5;
S.notes??={};S.attempts??=[];S.repeat??={};
const pct=([cp,mate])=>{const c=mate!=null?(mate>0?1000:-1000):Math.max(-1000,Math.min(1000,cp));return 50+50*(2/(1+Math.exp(-0.00368208*c))-1)};
const LAB={mistake:['?','Mistake'],blunder:['??','Blunder']};
const parsed=new Map(),errs=new Map();
const game=id=>S.games.find(g=>g.id===id);
const canReplay=g=>g.std&&/(^|\s)1\. ?\S/.test(g.pgn.replace(/^\s*\[[^\n]*\]\s*$/gm,''));
const getP=g=>{if(!parsed.has(g.id))parsed.set(g.id,Chess.parse(g.pgn));return parsed.get(g.id)};
function errors(g){if(!g.an)return[];if(errs.has(g.id))return errs.get(g.id);const p=getP(g),out=[];
 p.moves.forEach((m,i)=>{const a=g.an[i];if(!a||(i&&!g.an[i-1]))return;const w=p.pos[i].w,b=pct(i?g.an[i-1]:[15]),e=pct(a),loss=Math.round(w?b-e:e-b);if(loss<10)return;
  let best=null,line=[];try{let s=p.pos[i];for(const t of(a[2]||'').split(' ').filter(Boolean)){const x=Chess.san(s,t);if(!x)break;line.push(t);best??={...x,san:t};s=Chess.play(s,x)}}catch{}
  out.push({key:g.id+':'+i,gid:g.id,i,mine:(g.color==='White')===w,loss,kind:loss>=20?'blunder':'mistake',san:m.san,m,best,line,clk:g.clk?.[i]})});
 errs.set(g.id,out);return out}
const no=i=>`${(i>>1)+1}${i%2?'…':'.'} `;
const clock=c=>c==null?'':`${Math.floor(c/6000)}:${String(Math.floor(c/100)%60).padStart(2,'0')} left on the clock`;
const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},PN={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
function board(host,s,{flip,played,best,sel,click,dots}={}){const o=[...Array(64).keys()];if(flip)o.reverse();
 host.replaceChildren(...o.map((i,k)=>{const p=s.b[i],n=Chess.name(i),d=(i%8+(i>>3))%2;const e=el(click?'button':'div',{className:`sq ${d?'dk':'lt'}`+(played&&(i===played.f||i===played.t)?' pl':'')+(best&&(i===best.f||i===best.t)?' be':'')+(sel===i?' se':'')+(dots?.has(i)?' dot'+(p?' cap':''):'')});
  if(click){e.type='button';e.onclick=v=>{if(v.detail===0)click(i)};e.setAttribute('aria-label',n+(p?`, ${Chess.isW(p)?'white':'black'} ${PN[p.toLowerCase()]}`:''))}
  if(p)e.append(el('span',{className:'pc '+(Chess.isW(p)?'w':'b'),textContent:G[p.toLowerCase()]+'\uFE0E',ariaHidden:'true'}));
  if(k>=56)e.append(el('i',{className:'fl',textContent:n[0]}));if(k%8===0)e.append(el('i',{className:'rk',textContent:n[1]}));return e}))}
// ---- views
let from='games',cur='home';
function view(v){if(v==='rev'&&cur!=='rev')from=cur;cur=v;for(const x of['home','games','rev','pra','acc'])$(x).hidden=x!==v;const t=v==='rev'?'games':v;for(const b of $('tabs').children)b.toggleAttribute('aria-current',b.dataset.v===t);if(v!=='rev'&&v!=='pra')draw();scrollTo(0,0)}
// ---- review
let R=null;
function openReview(id,ply=0){const g=game(id);let p;try{p=getP(g)}catch(e){return say('This game could not be read: '+e.message,true)}R={g,p,ply,all:false,best:false};view('rev');
 $('rt').textContent=`${g.res} as ${g.color} against ${g.opp}`;$('rs').textContent=`${NAME[g.pf]}, ${g.speed}, ${new Date(g.t).toLocaleDateString()}${g.sample?'. Sample game':''}`;
 const E=errors(g);$('rm').replaceChildren(...p.moves.map((m,i)=>{const e=E.find(x=>x.i===i);return el('button',{type:'button',className:'mv'+(e?' '+e.kind+(e.mine?'':' op'):''),onclick:()=>go(i+1),ariaLabel:`${no(i)}${m.san}${e?`, ${e.mine?'your':"opponent's"} ${e.kind}`:''}`},(i%2?'':no(i))+m.san+(e?LAB[e.kind][0]:''))}));lists();go(ply)}
function lists(){const{g}=R,E=errors(g),mine=E.filter(e=>e.mine),top=[...mine].sort((a,b)=>b.loss-a.loss),show=R.all?mine:top.slice(0,3);
 const item=e=>el('button',{type:'button',className:'er '+e.kind,onclick:()=>go(e.i+1)},el('strong',{textContent:`${LAB[e.kind][0]} ${LAB[e.kind][1]}`}),` ${no(e.i)}${e.san}`,el('span',{className:'mute',textContent:` lost ${e.loss} points`}));
 $('rl').replaceChildren();if(!g.an){$('rl').append(el('p',{textContent:g.pf==='lichess'?'This game has no computer analysis yet. On Lichess, open the game and choose “Request a computer analysis”, then check for new games here.':'You can replay this game, but its mistakes are not marked yet. In the real app, your own Stockfish will analyse it.'}));return}
 $('rl').append(el('h3',{textContent:mine.length?(R.all?`All your mistakes (${mine.length})`:`Your costliest mistakes`):'You made no mistakes or blunders in this game'}),...show.map(item));
 if(mine.length>3)$('rl').append(el('button',{type:'button',textContent:R.all?'Show the 3 costliest':`Show all ${mine.length}`,onclick:()=>{R.all=!R.all;lists()}}));
 const op=E.filter(e=>!e.mine);$('rl').append(el('h3',{textContent:`Opponent's mistakes (${op.length})`}),...op.map(item))}
function go(n){const{g,p}=R;R.ply=n=Math.max(0,Math.min(p.moves.length,n));const e=errors(g).find(x=>x.i===n-1);R.best=R.best&&R.e===e;R.e=e;
 board($('rb'),R.best&&e?.best?p.pos[n-1]:p.pos[n],{flip:g.color==='Black',played:R.best?null:p.moves[n-1],best:R.best?e?.best:null});
 $('r1').disabled=!n;$('r2').disabled=n===p.moves.length;const nx=errors(g).find(x=>x.mine&&x.i>=n);$('r4').hidden=!errors(g).some(x=>x.mine);$('r4').disabled=!nx;$('r4').onclick=()=>go(nx.i+1);
 [...$('rm').children].forEach((b,i)=>{b.toggleAttribute('aria-current',i===n-1);if(i===n-1){const c=$('rm');c.scrollTop=b.offsetTop-c.offsetTop-c.clientHeight/2}});
 const a=g.an?.[n-1],st=!n?'Starting position':`${no(n-1)}${p.moves[n-1].san}`,ev=!n||!a?'':a[1]!=null?`${a[1]>0?'White':'Black'} can force mate in ${Math.abs(a[1])}`:`White's winning chance: ${Math.round(pct(a))}%`;
 $('ri').replaceChildren(el('p',{},el('strong',{textContent:st}),ev?` ${ev}`:'',el('span',{className:'mute',textContent:n&&g.clk?.[n-1]!=null?`  ${clock(g.clk[n-1])}`:''})));
 if(!e)return;const box=el('div',{className:'why '+e.kind});box.append(el('p',{},el('strong',{textContent:`${LAB[e.kind][0]} ${e.mine?'Your':"Opponent's"} ${e.kind}`}),`: ${e.san} lost ${e.loss} points of winning chance.`));
 if(e.best){box.append(el('button',{type:'button',textContent:R.best?'Back to the move played':'Show the better move',onclick:()=>{R.best=!R.best;R.e=e;go(n)}}));if(R.best)box.append(el('p',{textContent:`Better: ${e.line.slice(0,6).join(' ')}`}))}
 if(e.mine){box.append(noteBox(e.key));if(e.best)box.append(el('button',{type:'button',textContent:'Practise this position',onclick:()=>practise([e])}))}
 $('ri').append(box)}
function noteBox(k){const n=S.notes[k]||{},put=x=>{S.notes[k]={...S.notes[k],...x,at:Date.now()};if(!S.notes[k].reason&&!S.notes[k].text)delete S.notes[k];save()};
 const d=el('details',{open:!!(n.reason||n.text)},el('summary',{textContent:'What were you thinking? (optional)'})),row=el('div',{className:'row'});
 const paint=()=>row.replaceChildren(...REASONS.map(r=>{const on=S.notes[k]?.reason===r,b=el('button',{type:'button',className:on?'on':'',textContent:(on?'✓ ':'')+r,onclick:()=>{put({reason:on?null:r});paint();[...row.children][REASONS.indexOf(r)].focus()}});b.setAttribute('aria-pressed',on);return b}));paint();
 const t=el('textarea',{value:n.text||'',maxLength:500,rows:2,placeholder:'A short note for yourself',ariaLabel:'Short note',oninput:()=>put({text:t.value.trim()})});d.append(row,t);return d}
// ---- practice: newest games' mistakes first, then repeats that are due
function queue(){const now=Date.now(),all=S.games.filter(g=>g.an&&canReplay(g)).sort((a,b)=>b.t-a.t).flatMap(g=>{try{return errors(g).filter(e=>e.mine&&e.best)}catch{return[]}});
 const r=e=>S.repeat[e.key];return{fresh:all.filter(e=>!r(e)),due:all.filter(e=>r(e)&&r(e).next<=now).sort((a,b)=>r(a).next-r(b).next),all}}
let P=null;
function practise(list){P={q:list,n:0,one:list.length===1};view('pra');puzzle()}
function startLine(){const q=queue(),l=[...q.fresh,...q.due];practise(l.length?l:q.all)}
function puzzle(){const e=P.q[P.n];if(!P.q.length){$('pt').textContent='No puzzles yet';$('pb').replaceChildren();$('pb').hidden=true;$('pi').replaceChildren(el('p',{textContent:'Puzzles come from mistakes in analysed games. Import your Lichess games, or try the sample game on Home.'}));$('px').replaceChildren(el('button',{className:'p',textContent:'Go to Home',onclick:()=>view('home')}));return}$('pb').hidden=!e;if(!e){$('pt').textContent='That is every puzzle in this line';$('pb').replaceChildren();$('pi').replaceChildren(el('p',{textContent:'You can keep practising as long as you like.'}),el('button',{className:'p',textContent:'Go again',onclick:()=>{P.n=0;puzzle()}}));$('px').replaceChildren();return}
 const g=game(e.gid),p=getP(g);P.s=p.pos[e.i];P.e=e;P.sel=null;P.failed=false;P.done=false;P.flip=!P.s.w;
 $('pt').textContent=`Puzzle ${P.n+1} of ${P.q.length}`;$('pi').replaceChildren(el('p',{textContent:`${P.s.w?'White':'Black'} to move. Drag or tap a piece to play a better move.`}));
 $('px').replaceChildren(el('button',{textContent:'Show answer',onclick:()=>finish(false)}),el('button',{textContent:'Skip',onclick:()=>{P.n++;puzzle()}}));pdraw()}
function pdraw(){const foc=document.activeElement?.parentElement===$('pb')?[...$('pb').children].indexOf(document.activeElement):-1;board($('pb'),P.done?Chess.play(P.s,P.e.best):P.s,{flip:P.flip,sel:P.sel,dots:P.sel==null||P.done?null:new Set(Chess.legal(P.s).filter(m=>m.f===P.sel).map(m=>m.t)),best:P.done?P.e.best:null,click:P.done?null:tap});if(foc>=0&&!P.done)$('pb').children[foc].focus()}
function tap(i){const own=P.s.b[i]&&Chess.isW(P.s.b[i])===P.s.w;if(own){P.sel=P.sel===i?null:i;return pdraw()}if(P.sel==null)return;
 const c=Chess.legal(P.s).filter(m=>m.f===P.sel&&m.t===i);if(!c.length){hint('That piece cannot move there.');return}attempt(c.find(m=>m.pr===P.e.best.pr)||c[0])}
// drag or tap: one pointer path for mouse and touch, clicks are kept for keyboards
let drag=null;const sqAt=(x,y)=>{const b=$('pb').getBoundingClientRect(),c=Math.floor((x-b.left)/b.width*8),r=Math.floor((y-b.top)/b.height*8);if(c<0||c>7||r<0||r>7)return-1;const k=r*8+c;return P.flip?63-k:k};
const cell=i=>$('pb').children[P.flip?63-i:i];
$('pb').onpointerdown=v=>{if(!P?.e||P.done||!v.isPrimary||v.button)return;v.preventDefault();const i=sqAt(v.clientX,v.clientY),p=P.s.b[i];if(!p||Chess.isW(p)!==P.s.w){if(P.sel!=null)tap(i);return}
 drag={i,x:v.clientX,y:v.clientY,was:P.sel===i};P.sel=i;pdraw();$('pb').setPointerCapture(v.pointerId)};
$('pb').onpointermove=v=>{if(!drag||!v.isPrimary)return;if(!drag.g){if(Math.hypot(v.clientX-drag.x,v.clientY-drag.y)<6)return;const c=cell(drag.i),w=c.clientWidth;drag.g=c.querySelector('.pc').cloneNode(true);drag.g.id='ghost';drag.g.style.fontSize=w*.84+'px';document.body.append(drag.g);c.classList.add('lift')}drag.g.style.left=v.clientX+'px';drag.g.style.top=v.clientY+'px'};
const dropPiece=v=>{if(!drag)return;const d=drag;drag=null;d.g?.remove();const i=v.type==='pointerup'?sqAt(v.clientX,v.clientY):-1;if(!d.g){if(d.was){P.sel=null;pdraw()}return}if(i<0||i===d.i)return pdraw();if(P.s.b[i]&&Chess.isW(P.s.b[i])===P.s.w){pdraw();return hint('Your own piece is on that square.')}tap(i);if(!P.done)pdraw()};
$('pb').onpointerup=$('pb').onpointercancel=dropPiece;
const hint=t=>$('pi').replaceChildren(el('p',{textContent:t}));
function attempt(m){const b=P.e.best,x=P.e.m,same=(a,c)=>a.f===c.f&&a.t===c.t&&a.pr===c.pr;P.sel=null;if(same(m,b))return finish(!P.failed,true);P.failed=true;pdraw();hint(same(m,x)?'That is the move you played in the game. Look for something better.':'Not the engine\'s first choice. Try again, or show the answer.')}
function finish(ok,found){const e=P.e,k=e.key,r=S.repeat[k]||{streak:0},g=game(e.gid);const st=ok?r.streak+1:0,days=ok?[3,7,21][Math.min(st,3)-1]:1;
 S.repeat[k]={streak:st,next:Date.now()+days*DAY};S.attempts.push({key:k,ok,at:Date.now()});save();P.done=true;pdraw();
 $('pi').replaceChildren(el('p',{},el('strong',{textContent:ok?'Solved. ':found?'You found it after another try. ':'The answer: '}),`${e.best.san} was better. You played ${e.san}, which lost ${e.loss} points of winning chance.`),el('p',{textContent:`Best line: ${e.line.slice(0,6).join(' ')}`}),el('p',{className:'mute',textContent:st>=3?'Learned. One last check in 21 days.':`Comes back in ${days} day${days>1?'s':''}.`}));
 $('px').replaceChildren(el('button',{className:'p',textContent:'Next puzzle',onclick:()=>{P.n++;puzzle()}}),el('button',{textContent:'See it in the game',onclick:()=>openReview(g.id,e.i+1)}));$('px').firstChild.focus({preventScroll:true})}
// ---- wiring
$('r1').onclick=()=>go(R.ply-1);$('r2').onclick=()=>go(R.ply+1);
for(const b of document.querySelectorAll('.back'))b.onclick=()=>view(from);
for(const b of $('tabs').children)b.onclick=()=>b.dataset.v==='pra'?startLine():view(b.dataset.v);
document.addEventListener('keydown',e=>{if($('rev').hidden||$('app').hidden||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName)||e.altKey||e.metaKey||e.ctrlKey)return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(R.ply+d)}});
$('ps').onclick=startLine;
$('sm').onclick=async()=>{$('sm').disabled=true;say('Getting a sample game…');try{const r=await fetch('https://lichess.org/game/export/q7ZvsdUF?evals=true&clocks=true&pgnInJson=true',{headers:{Accept:'application/json'}});check(r,'lichess','');
 const g=await r.json(),x=lgame(g,g.players.white.user.name);Object.assign(x,{id:'sample:'+g.id,user:'',sample:true});if(!game(x.id))S.games.push(x);const m=errors(x).filter(e=>e.mine).length;if(m<errors(x).length-m){Object.assign(x,{color:'Black',opp:g.players.white.user.name,oppR:g.players.white.rating,res:x.res==='Won'?'Lost':x.res==='Lost'?'Won':'Drew'});errs.delete(x.id)}save();draw();openReview(x.id)}catch(e){console.warn(e);say('The sample game could not be loaded. Try again in a moment.',true)}$('sm').disabled=false};

