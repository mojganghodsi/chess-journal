// Board, puzzle trainer, notes and dialogs. Throwaway prototype code.
const UI=(()=>{
const S=()=>Store.S;
const h=(t,p,...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p||{}))a in e&&a!=='role'?e[a]=v:e.setAttribute(a,v);e.append(...k.flat(3).filter(x=>x!=null&&x!==false&&x!==''));return e};
const btn=(t,c,f,p)=>h('button',{type:'button',className:c||'',textContent:t,onclick:f,...p});
const no=i=>`${(i>>1)+1}${i%2?'…':'.'} `;
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const ago=t=>{const a=new Date(),b=new Date(t);a.setHours(0,0,0,0);b.setHours(0,0,0,0);const n=Math.round((a-b)/864e5);return n<=0?'today':n===1?'yesterday':n<30?`${n} days ago`:b.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},PN={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
function board(host,s,{flip,played,best,sel,click,dots,label}={}){const o=[...Array(64).keys()];if(flip)o.reverse();
 host.classList.add('bd');host.classList.toggle('mov',!!click);host.setAttribute('role',click?'group':'img');host.setAttribute('aria-label',label||(click?'Chess board. Choose a piece, then a square.':'Chess board'));
 host.replaceChildren(...o.map((i,k)=>{const p=s.b[i],n=Chess.name(i),d=(i%8+(i>>3))%2;const e=h(click?'button':'div',{className:`sq ${d?'dk':'lt'}`+(played&&(i===played.f||i===played.t)?' pl':'')+(best&&(i===best.f||i===best.t)?' be':'')+(sel===i?' se':'')+(dots?.has(i)?' dot'+(p?' cap':''):'')});
  if(click){e.type='button';e.onclick=v=>{if(v.detail===0)click(i)};e.setAttribute('aria-label',n+(p?`, ${Chess.isW(p)?'white':'black'} ${PN[p.toLowerCase()]}`:'')+(dots?.has(i)?', can move here':''))}
  if(p)e.append(h('span',{className:'pc '+(Chess.isW(p)?'w':'b'),textContent:G[p.toLowerCase()]+'\uFE0E','aria-hidden':'true'}));
  if(k>=56)e.append(h('i',{className:'fl',textContent:n[0]}));if(k%8===0)e.append(h('i',{className:'rk',textContent:n[1]}));return e}));return host}
function dlg(t,body,btns,onclose){const d=h('dialog',{'aria-label':t},h('div',{className:'col'},h('h2',{},t),body,h('div',{className:'col'},btns.map(([l,c,f])=>btn(l,c,()=>{d.onclose=()=>d.remove();d.close();f?.()})))));d.onclose=()=>{d.remove();onclose?.()};document.body.append(d);d.showModal();return d}
const same=(a,b)=>a.f===b.f&&a.t===b.t&&(a.pr||'')===(b.pr||'');
const mates=(s,m)=>{const t=Chess.play(s,m);return Chess.inCheck(t,t.w)&&!Chess.legal(t).length};
// Plays a puzzle: our move, the reply, our next move, until the line ends.
function Trainer(host,item,{say,done}){let s=item.s,at=0,sel=null,over=false,wait=false,failed=false,drag=null,last=null,L=Chess.legal(s);const flip=!s.w,line=item.line;
 const idle=()=>over||wait;
 const draw=()=>{const f=document.activeElement?.parentElement===host?[...host.children].indexOf(document.activeElement):-1;
  board(host,s,{flip,sel,played:over?null:last,best:over?last:null,dots:sel==null||idle()?null:new Set(L.filter(m=>m.f===sel).map(m=>m.t)),click:over?null:tap});if(f>=0&&!over)host.children[f].focus()};
 const step=m=>{s=Chess.play(s,m);last=m;L=Chess.legal(s)};
 const end=found=>{over=true;sel=null;draw();done({ok:found&&!failed,found})};
 function right(m){step(m);sel=null;at++;if(at>=line.length)return end(true);wait=true;draw();say('Good. Now the reply…');
  setTimeout(()=>{if(!host.isConnected||over)return;step(line[at++]);wait=false;draw();say('Right so far. Find the next move.')},650)}
 function attempt(m){if(same(m,line[at])||mates(s,m))return mates(s,m)?(step(m),end(true)):right(m);failed=true;sel=null;draw();
  say(item.own&&same(m,item.own.m)?'That is the move you played in the game. Look for something better.':item.own?'The engine prefers another move. Try again.':'Not that one. Try again.')}
 function tap(i){if(idle())return;const p=s.b[i];if(p&&Chess.isW(p)===s.w){sel=sel===i?null:i;return draw()}if(sel==null)return;const c=L.filter(m=>m.f===sel&&m.t===i);
  if(!c.length){draw();return say(Chess.inCheck(s,s.w)?'You are in check. That move does not stop it.':'That piece cannot move there.')}if(c.length===1)return attempt(c[0]);
  dlg('Promote to',null,['q','r','b','n'].map(x=>[PN[x][0].toUpperCase()+PN[x].slice(1),'',()=>attempt(c.find(m=>m.pr===x))]),()=>{sel=null;draw()})}
 const sq=v=>{const b=host.getBoundingClientRect(),c=Math.floor((v.clientX-b.left)/b.width*8),r=Math.floor((v.clientY-b.top)/b.height*8);if(c<0||c>7||r<0||r>7)return-1;const k=r*8+c;return flip?63-k:k};
 host.onpointerdown=v=>{if(idle()||!v.isPrimary||v.button)return;v.preventDefault();const i=sq(v),p=s.b[i];if(!p||Chess.isW(p)!==s.w){if(sel!=null)tap(i);return}drag={i,x:v.clientX,y:v.clientY,was:sel===i};sel=i;draw();host.setPointerCapture(v.pointerId)};
 host.onpointermove=v=>{if(!drag||!v.isPrimary)return;if(!drag.g){if(Math.hypot(v.clientX-drag.x,v.clientY-drag.y)<6)return;const c=host.children[flip?63-drag.i:drag.i];drag.g=c.querySelector('.pc').cloneNode(true);drag.g.id='ghost';drag.g.style.fontSize=c.clientWidth*.84+'px';document.body.append(drag.g);c.classList.add('lift')}drag.g.style.left=v.clientX+'px';drag.g.style.top=v.clientY+'px'};
 host.onpointerup=host.onpointercancel=v=>{if(!drag)return;const d=drag;drag=null;d.g?.remove();if(!d.g){if(d.was){sel=null;draw()}return}const i=v.type==='pointerup'?sq(v):-1;if(i<0||i===d.i)return draw();if(s.b[i]&&Chess.isW(s.b[i])===s.w){draw();return say('Your own piece is on that square.')}tap(i)};
 draw();return{answer(){if(over)return;while(at<line.length)step(line[at++]);end(false)}}}
const REASONS=["Didn't see it",'Misjudged','Rushed','Forgot the opening'];
function note(k){const put=x=>{const N=S().notes;N[k]={...N[k],...x};if(!N[k].reason&&!N[k].text)delete N[k];Store.save()},row=h('div',{className:'chips'});
 const paint=()=>row.replaceChildren(...REASONS.map((r,i)=>{const on=S().notes[k]?.reason===r;return btn((on?'✓ ':'')+r,'',()=>{put({reason:on?null:r});paint();row.children[i].focus()},{'aria-pressed':String(on)})}));paint();
 const t=h('textarea',{rows:2,maxLength:500,value:S().notes[k]?.text||'',placeholder:'A short note for yourself','aria-label':'Short note',oninput:()=>put({text:t.value.trim()})});
 return h('details',{open:!!S().notes[k]},h('summary',{},'What were you thinking? (optional)'),h('div',{className:'col'},row,t))}
const kind=e=>h('span',{className:'k '+e.kind},`${e.kind==='blunder'?'??':'?'} ${e.mine?'Your':"Opponent's"} ${e.kind}`);
const p=(t,c)=>h('p',{className:c||''},t);
const rules=()=>dlg('How moves are judged',h('div',{className:'col'},p('Lichess’s computer analysis estimates the chance of winning before and after each move.'),p('A mistake loses 10 to 19 points of that chance. A blunder loses 20 or more. Missing a checkmate in 3 moves or fewer always counts. Your opponent is judged the same way.'),p('Each mistake gets one type, checked in this order: missed checkmate, hanging piece, missed tactic, allowed a tactic or checkmate, lost pawn. If none fits, it is uncategorised.'),p('These types come from simple rules and are sometimes wrong.'),p('Progress needs at least 20 games in each period. Puzzles never change it.')),[['Close','p']]);
const about=()=>dlg('About this prototype',h('div',{className:'col'},p('It works with real games, but it is not the finished app.'),h('ul',{},['Your games, notes and results stay in this browser. There is no account and no server.','Mistakes are marked only in games Lichess has already analysed. Chess.com games can be replayed, but not judged.','Practice puzzles on the same theme come live from Lichess.','Only the engine’s first choice, or any checkmate, counts as right in puzzles from your games.','Clearing your browser data removes your journal. Export it from Account first.'].map(x=>h('li',{},x)))),[['Close','p']]);
return{h,btn,no,plural,ago,board,dlg,Trainer,note,kind,rules,about,p}})();
