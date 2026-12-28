// Shared parts, so the three designs differ only in layout, navigation and flow.
const CJ=(()=>{
let KEY='',S;const DAY=864e5;
const fresh=()=>({notes:{},rep:{},lvl:1,has:true,linked:[{pf:'Chess.com',user:'sample_player',n:75},{pf:'Lichess',user:'sample_player',n:27}]});
const init=k=>{KEY='cj3-'+k;try{S={...fresh(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{S=fresh()}};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const h=(t,p,...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p||{}))a in e&&a!=='role'?e[a]=v:e.setAttribute(a,v);e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const btn=(t,c,f,p)=>h('button',{type:'button',className:c,textContent:t,onclick:f,...p});
const ago=n=>n===0?'today':n===1?'yesterday':`${n} days ago`;
const no=i=>`${(i>>1)+1}${i%2?'…':'.'} `;
const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},PN={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
const cat=id=>DATA.cats.find(c=>c.id===id);
const ST={better:'↑ Improving',worse:'↓ Worsening',same:'= No clear change',few:'Not enough games'};
const status=c=>h('span',{className:'st '+c.state},ST[c.state]);
const fmt=(c,v)=>c.unit[0]==='%'?v+'%':String(v);
const compare=c=>{if(c.state==='few')return h('p',{className:'mute'},c.blurb);const m=c.unit[0]==='%'?100:Math.max(c.before,c.now);const r=(l,v,k)=>[h('span',{},l),h('i',{className:k,style:`width:${v/m*100}%`}),h('span',{className:'num'},fmt(c,v))];
 return h('div',{},h('div',{className:'cmp'},r('Before',c.before,''),r('Now',c.now,'now')),h('p',{className:'mute'},`${c.unit[0]==='%'?'Chances found':'Mistakes per 100 moves'}. ${c.g[0]} rapid games before, ${c.g[1]} now.${c.ch?` ${c.ch[0]} of ${c.ch[1]} chances found now.`:''}`))};
function board(host,s,{flip,played,best,sel,click,dots,label}={}){const o=[...Array(64).keys()];if(flip)o.reverse();
 host.classList.add('bd');host.classList.toggle('mov',!!click);host.setAttribute('role',click?'group':'img');host.setAttribute('aria-label',label||(click?'Chess board. Choose a piece, then a square.':'Chess board'));
 host.replaceChildren(...o.map((i,k)=>{const p=s.b[i],n=Chess.name(i),d=(i%8+(i>>3))%2;const e=h(click?'button':'div',{className:`sq ${d?'dk':'lt'}`+(played&&(i===played.f||i===played.t)?' pl':'')+(best&&(i===best.f||i===best.t)?' be':'')+(sel===i?' se':'')+(dots?.has(i)?' dot'+(p?' cap':''):'')});
  if(click){e.type='button';e.onclick=v=>{if(v.detail===0)click(i)};e.setAttribute('aria-label',n+(p?`, ${Chess.isW(p)?'white':'black'} ${PN[p.toLowerCase()]}`:''))}
  if(p)e.append(h('span',{className:'pc '+(Chess.isW(p)?'w':'b'),textContent:G[p.toLowerCase()]+'\uFE0E','aria-hidden':'true'}));
  if(k>=56)e.append(h('i',{className:'fl',textContent:n[0]}));if(k%8===0)e.append(h('i',{className:'rk',textContent:n[1]}));return e}));return host}
const mini=e=>{const b=board(h('div',{}),e.g.pos[e.i],{flip:e.g.color==='Black',played:e.g.moves[e.i],label:`Position before ${no(e.i)}${e.san}`});b.classList.add('mini');return b};
// ---- puzzles: own mistakes newest first, then repeats that are due, then same-theme, without end
const ownItem=e=>({key:e.key,s:e.g.pos[e.i],sols:e.sols,cat:e.cat,why:e.why,own:e});
const themeItem=t=>({key:t.id,s:t.s,sols:t.sols,cat:t.cat,why:t.why,own:null,lvl:t.lvl});
function Line(topic,mode){const skip=new Set();let last='';
 return{next(){const ok=x=>!topic||x.cat===topic,now=Date.now(),own=DATA.own.filter(ok);
  if(mode!=='theme'){const a=own.find(e=>!S.rep[e.key]&&!skip.has(e.key));if(a)return ownItem(a);const d=own.find(e=>S.rep[e.key]?.next<=now&&!skip.has(e.key));if(d)return ownItem(d)}
  let t=DATA.themes.filter(ok);let near=false;if(!t.length)return null;const at=t.filter(x=>x.lvl===S.lvl);if(at.length)t=at;else{near=true;const b=Math.min(...t.map(x=>Math.abs(x.lvl-S.lvl)));t=t.filter(x=>Math.abs(x.lvl-S.lvl)===b)}
  const n=x=>S.seen?.[x.id]||0;t=[...t].sort((a,b)=>n(a)-n(b));const pick=t.find(x=>x.id!==last)||t[0];last=pick.id;S.seen={...S.seen,[pick.id]:n(pick)+1};save();return{...themeItem(pick),near}},
  skip(k){skip.add(k)},
  left:()=>DATA.own.filter(e=>(!topic||e.cat===topic)&&!S.rep[e.key]&&!skip.has(e.key)).length}}
const same=(a,b)=>a.f===b.f&&a.t===b.t&&(a.pr||'')===(b.pr||'');
function Trainer(host,item,{say,done}){const s=item.s,flip=!s.w,sols=item.sols.map(x=>Chess.san(s,x)),L=Chess.legal(s);let sel=null,over=false,failed=false,drag=null;
 const draw=()=>{const f=document.activeElement?.parentElement===host?[...host.children].indexOf(document.activeElement):-1;
  board(host,over?Chess.play(s,over):s,{flip,sel,best:over||null,dots:sel==null||over?null:new Set(L.filter(m=>m.f===sel).map(m=>m.t)),click:over?null:tap});if(f>=0&&!over)host.children[f].focus()};
 const end=(m,found)=>{over=m;sel=null;draw();const ok=found&&!failed,r=S.rep[item.key]||{streak:0},st=ok?r.streak+1:0,days=ok?[3,7,21][Math.min(st,3)-1]:1;S.rep[item.key]={streak:st,next:Date.now()+days*DAY};save();
  const m0=item.sols[sols.findIndex(x=>same(x,m))];done({ok,found,san:m0,back:st>=3?'Learned. One last check in 21 days.':days===1?'You will see it again tomorrow.':`You will see it again in ${days} days.`})};
 function tap(i){if(over)return;const p=s.b[i];if(p&&Chess.isW(p)===s.w){sel=sel===i?null:i;return draw()}if(sel==null)return;const c=L.filter(m=>m.f===sel&&m.t===i);if(!c.length)return say('That piece cannot move there.');
  const hit=c.find(m=>sols.some(x=>same(x,m)));sel=null;if(hit)return end(hit,true);failed=true;draw();
  say(item.own&&c.some(m=>same(m,item.own.g.moves[item.own.i]))?'That is the move you played in the game. Look for something better.':'There is a better move. Try again.')}
 const at=v=>{const b=host.getBoundingClientRect(),c=Math.floor((v.clientX-b.left)/b.width*8),r=Math.floor((v.clientY-b.top)/b.height*8);if(c<0||c>7||r<0||r>7)return-1;const k=r*8+c;return flip?63-k:k};
 host.onpointerdown=v=>{if(over||!v.isPrimary||v.button)return;v.preventDefault();const i=at(v),p=s.b[i];if(!p||Chess.isW(p)!==s.w){if(sel!=null)tap(i);return}drag={i,x:v.clientX,y:v.clientY,was:sel===i};sel=i;draw();host.setPointerCapture(v.pointerId)};
 host.onpointermove=v=>{if(!drag||!v.isPrimary)return;if(!drag.g){if(Math.hypot(v.clientX-drag.x,v.clientY-drag.y)<6)return;const c=host.children[flip?63-drag.i:drag.i];drag.g=c.querySelector('.pc').cloneNode(true);drag.g.id='ghost';drag.g.style.fontSize=c.clientWidth*.84+'px';document.body.append(drag.g);c.classList.add('lift')}drag.g.style.left=v.clientX+'px';drag.g.style.top=v.clientY+'px'};
 host.onpointerup=host.onpointercancel=v=>{if(!drag)return;const d=drag;drag=null;d.g?.remove();if(!d.g){if(d.was){sel=null;draw()}return}const i=v.type==='pointerup'?at(v):-1;if(i<0||i===d.i)return draw();if(s.b[i]&&Chess.isW(s.b[i])===s.w){draw();return say('Your own piece is on that square.')}tap(i);if(!over)draw()};
 draw();return{answer:()=>end(sols[0],false)}}
const ask=it=>it.own?`You played ${no(it.own.i)}${it.own.san} here. Find a better move.`:`${it.s.w?'White':'Black'} to move. Find the best move.`;
const source=it=>it.own?`Your ${it.own.kind} against ${it.own.g.opp}, ${ago(it.own.g.ago)}`:`Same theme: ${cat(it.cat).name.toLowerCase()}${it.near?'. Nearest difficulty available':''}`;
const LV=['Easier','My rating level','Harder'];
const level=on=>{const s=h('select',{'aria-label':'Puzzle difficulty',onchange:()=>{S.lvl=+s.value;save();on?.()}},LV.map((l,i)=>h('option',{value:i,textContent:l,selected:i===S.lvl})));return s};
// ---- optional note
const REASONS=["Didn't see it",'Misjudged','Rushed','Forgot the opening'];
function note(k,open){const put=x=>{S.notes[k]={...S.notes[k],...x};if(!S.notes[k].reason&&!S.notes[k].text)delete S.notes[k];save()};const row=h('div',{className:'chips'});
 const paint=()=>row.replaceChildren(...REASONS.map((r,i)=>{const on=S.notes[k]?.reason===r;return btn((on?'✓ ':'')+r,'',()=>{put({reason:on?null:r});paint();row.children[i].focus()},{'aria-pressed':String(on)})}));paint();
 const t=h('textarea',{rows:2,maxLength:500,value:S.notes[k]?.text||'',placeholder:'A short note for yourself','aria-label':'Short note',oninput:()=>put({text:t.value.trim()})});
 return h('details',{open:open||!!S.notes[k]},h('summary',{},'What were you thinking? (optional)'),h('div',{className:'col'},row,t))}
// ---- definitions
const defs=()=>dlg('How moves are judged',[h('p',{},'The engine estimates your chance of winning before and after each move.'),h('p',{},'A mistake loses 10 to 19 points of that chance. A blunder loses 20 or more. Your opponent is judged the same way.'),h('p',{},'A strength means you found at least 75% of your chances, over at least 20 chances.'),h('p',{},'Progress compares two groups of at least 20 games. Puzzles never change it.')],[['Close','p']]);
function dlg(t,body,btns,cls=''){const d=h('dialog',{className:cls,'aria-label':t},h('div',{className:'col'},h('h2',{},t),body,h('div',{className:'col'},btns.map(([l,c,f])=>btn(l,c,()=>{d.close();f?.()})))));d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d}
// ---- import (simulated): look up, confirm, import, unlink
function unlink(a,after){dlg(`Unlink ${a.user}?`,[h('p',{},`No new games will be fetched from ${a.pf}. What should happen to this user's games?`),h('p',{className:'mute'},'Removing them also deletes their mistakes, notes and puzzles.')],[['Keep games','p',()=>{S.linked=S.linked.filter(x=>x!==a);save();after('Unlinked. The games were kept.')}],['Remove games','d',()=>{S.linked=S.linked.filter(x=>x!==a);if(!S.linked.length)S.has=false;save();after('Unlinked. The games were removed.')}],['Cancel','']])}
const accounts=redraw=>h('div',{className:'col'},S.linked.map(a=>h('div',{className:'sb'},h('div',{},h('strong',{},a.user),h('div',{className:'mute'},`${a.pf}, ${a.n} games`)),btn('Unlink','',()=>unlink(a,redraw),{'aria-label':`Unlink ${a.user} on ${a.pf}`}))));
function importer(host,{keepForm,done}){let run=0,v={pf:'Chess.com',user:''};const alive=()=>host.isConnected;
 const form=(msg,bad)=>{const u=h('input',{type:'text',id:'u',value:v.user,maxLength:30,autocomplete:'off',autocapitalize:'none',spellcheck:false,enterkeyhint:'go'});
  return h('form',{className:'col',onsubmit:e=>{e.preventDefault();const x=u.value.trim();v={pf:new FormData(e.target).get('pf'),user:x};if(!/^[\w-]{2,30}$/.test(x))return show('form','Enter a username: letters, numbers, - or _ only.',1);look()}},
   h('fieldset',{},h('legend',{},'Where do you play?'),h('div',{className:'seg'},['Chess.com','Lichess'].map(p=>h('label',{},h('input',{type:'radio',name:'pf',value:p,checked:p===v.pf}),p)))),
   h('div',{},h('label',{className:'lab',htmlFor:'u'},'Username'),u),msg&&h('p',{role:'alert',style:bad?'color:var(--bad)':''},msg),h('button',{className:'p'},'Find player'),h('p',{className:'mute'},'Prototype: any name works. Type “nobody” to see an unknown player.'))};
 const show=(st,...a)=>{run++;const box=stages[st](...a);host.replaceChildren(...(keepForm&&st!=='form'?[form(),box]:[box]));if(keepForm&&st!=='form'){host.firstChild.querySelectorAll('input,button').forEach(x=>x.disabled=true);box.scrollIntoView({block:'end'})}};
 const count=(from,to,ms,tick,end)=>{const id=run,t0=performance.now();const f=()=>{if(id!==run||!alive())return;const p=Math.min(1,(performance.now()-t0)/ms);tick(Math.round(from+(to-from)*p));p<1?setTimeout(f,60):end()};f()};
 const look=()=>show('look');
 const stages={form:(m,b)=>form(m,b),
  look(){const n=h('div',{className:'big num'},'0');setTimeout(()=>count(0,214,1500,x=>n.textContent=x,()=>v.user.toLowerCase()==='nobody'?show('form',`No ${v.pf} player called “${v.user}” was found. Check the spelling and the platform.`,1):show('confirm')),0);return h('div',{className:'col',role:'status'},n,h('p',{},`Looking for ${v.user} on ${v.pf} and counting games…`),btn('Cancel','',()=>show('form')))},
  confirm(){return h('div',{className:'col'},h('div',{},h('h2',{},v.user),h('p',{className:'mute'},`${v.pf}. Rapid rating 1480. Last online today.`)),h('div',{},h('div',{className:'big num'},'200'),h('p',{},'games to import')),h('p',{className:'mute'},'214 found in the last 3 months. Only the newest 200 will be imported.'),h('h2',{},'Import games from this user?'),btn('Yes, import 200 games','p',()=>{const a={pf:v.pf,user:v.user,n:200};S.linked=S.linked.filter(x=>x.user!==a.user||x.pf!==a.pf).concat(a);S.has=true;save();show('import',a)}),btn('No, change username','',()=>show('form')))},
  import(a){const n=h('div',{className:'big num'},'0'),t=h('p',{},`games imported from ${a.user}`),go=btn('Open my journal','p',done);go.hidden=true;setTimeout(()=>count(0,200,3000,x=>n.textContent=x,()=>{t.textContent=`games imported from ${a.user}. They will be analysed one by one, newest first.`;go.hidden=false}),0);
   return h('div',{className:'col',role:'status'},n,t,go,btn('Wrong user? Unlink','d',()=>unlink(a,m=>{v.user='';show('form',m)})))}};
 show('form')}
const gameLine=g=>`${g.res} as ${g.color} against ${g.opp}`;
const mineN=g=>g.ev.filter(e=>e.mine).length;
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
// ---- replay state shared by the three review screens
function Replay(g,ply,host,paint){let n=-1,better=false;const go=(x,b=false)=>{n=Math.max(0,Math.min(g.moves.length,x));better=b;const e=g.ev.find(q=>q.i===n-1),best=e&&Chess.san(g.pos[e.i],e.sols[0]);
  board(host,better&&best?Chess.play(g.pos[e.i],best):g.pos[n],{flip:g.color==='Black',played:better?null:g.moves[n-1],best:better?best:null});paint({n,e,better,good:g.good?.find(q=>q.i===n-1),label:n?no(n-1)+g.moves[n-1].san:'Starting position'})};
 return{go,step:d=>go(n+d),toggle:()=>go(n,!better),get n(){return n},at:ply}}
const kind=e=>h('span',{className:'k '+e.kind},`${e.kind==='blunder'?'??':'?'} ${e.mine?'Your':"Opponent's"} ${e.kind}`);
const empty=go=>h('div',{className:'col',style:'padding:24px 16px'},h('h1',{},'No games yet'),h('p',{},'Import your games to see your mistakes and puzzles.'),btn('Import games','p',go));
return{init,h,btn,ago,no,cat,status,compare,board,mini,Line,Trainer,ask,source,level,note,defs,dlg,importer,accounts,gameLine,mineN,plural,Replay,kind,empty,get S(){return S},reset(){localStorage.removeItem(KEY);location.reload()}}})();
