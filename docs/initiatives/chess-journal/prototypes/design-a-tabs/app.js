// Design A: four bottom tabs, each a full section. The refined version of the first prototype.
CJ.init('a');const{h,btn}=CJ,app=document.getElementById('app');let line=null;
const go=x=>{if(location.hash==='#'+x)route();else location.hash=x};
const TABS=[['home','Home'],['games','Games'],['practice','Practise'],['progress','Progress']];
const shell=(tab,title,...k)=>{app.replaceChildren(h('div',{className:'sample'},'Prototype with made-up sample data'),title?h('header',{},h('h1',{},title),btn('Account','t',()=>go('import'))):'',...k.flat().filter(Boolean),h('nav',{'aria-label':'Main'},TABS.map(([v,l])=>btn(l,'',()=>go(v),v===tab?{'aria-current':'page'}:{}))));scrollTo(0,0)};
const gameRow=g=>btn('','',()=>go('review/'+g.id),{'aria-label':`Review game: ${CJ.gameLine(g)}`});
const games=n=>h('div',{className:'list'},DATA.games.slice(0,n).map(g=>{const b=gameRow(g);b.append(h('strong',{},CJ.gameLine(g)),h('div',{className:'mute'},`${g.pf}, ${g.speed}, ${CJ.ago(g.ago)}. ${CJ.plural(CJ.mineN(g),'mistake')}`));return b}));
const V={
home(){const left=CJ.Line().left();shell('home','Chess Journal',
 h('section',{},h('h2',{},left?`${left} of your mistakes to retry`:'You are caught up'),h('p',{},left?'The newest game comes first.':'Practise more puzzles on the same themes, as many as you like.'),btn('Start practising','p',()=>go('practice'))),
 h('section',{},h('h2',{},'2 new games today'),games(2)),
 h('section',{},h('h2',{},'Work on next'),h('div',{className:'sb'},h('span',{},'Opening'),CJ.status(CJ.cat('opening'))),h('div',{className:'sb'},h('span',{},'Missed tactics'),CJ.status(CJ.cat('tactic'))),btn('See progress','',()=>go('progress'))))},
games(){shell('games','Games',h('section',{},h('p',{className:'mute'},'7 of the 102 sample games can be opened.'),games(9)))},
review(id='g1',ply){const g=DATA.games.find(x=>x.id===id),bd=h('div',{className:'full'}),info=h('div',{'aria-live':'polite'}),mv=h('div',{className:'mvs'});let all=false,cur;
 const prev=btn('<','',()=>R.step(-1),{'aria-label':'Previous move'}),next=btn('>','',()=>R.step(1),{'aria-label':'Next move'}),jump=btn('Next mistake','p',()=>{const e=g.ev.find(e=>e.mine&&e.i>=R.n);R.go(e.i+1)}),lst=h('div',{className:'col'});
 mv.append(...g.moves.map((m,i)=>{const e=g.ev.find(e=>e.i===i);return btn((i%2?'':CJ.no(i))+m.san+(e?e.kind==='blunder'?'??':'?':''),e?'k '+e.kind:'',()=>R.go(i+1))}));
 const er=e=>{const b=btn('','er',()=>{R.go(e.i+1);scrollTo(0,0)});b.append(CJ.kind(e),` ${CJ.no(e.i)}${e.san}`,h('span',{className:'mute'},` lost ${e.loss} points`));return b};
 const lists=()=>{const mine=g.ev.filter(e=>e.mine).sort((a,b)=>b.loss-a.loss),op=g.ev.filter(e=>!e.mine);lst.replaceChildren(h('h2',{},mine.length?'Your costliest mistakes':'You made no mistakes in this game'),...mine.slice(0,3).map(er),h('h2',{},`Opponent's mistakes (${op.length})`),...op.map(er),h('details',{},h('summary',{},'All moves'),mv))};lists();
 const R=CJ.Replay(g,0,bd,x=>{prev.disabled=!x.n;next.disabled=x.n===g.moves.length;jump.hidden=!g.ev.some(e=>e.mine);jump.disabled=!g.ev.some(e=>e.mine&&e.i>=x.n);[...mv.children].forEach((b,i)=>b.toggleAttribute('aria-current',i===x.n-1));
  const e=x.e;info.replaceChildren(h('p',{style:'margin-bottom:8px'},h('strong',{},x.label),x.good?` Hard move, well found. ${x.good.text}`:''));if(e)info.append(h('div',{className:'why'},h('div',{},CJ.kind(e),h('span',{className:'mute'},` Lost ${e.loss} points of winning chance.${e.clk?` ${e.clk} left.`:''}`)),h('p',{},e.why),btn(x.better?'Back to the move played':`Show the better move`,'',()=>R.toggle()),x.better&&h('p',{},`Better: ${e.line}`),e.mine&&CJ.note(e.key)))});
 shell('games',null,h('div',{className:'row',style:'align-items:center;padding:4px 0 8px;flex-wrap:nowrap'},btn('Back','',()=>go('games')),h('div',{},h('h2',{},CJ.gameLine(g)),h('p',{className:'mute'},`${g.pf}, ${g.speed}, ${CJ.ago(g.ago)}`))),bd,h('div',{className:'row nav fill'},prev,next,jump),info,lst);R.go(ply!=null?+ply:(g.ev.find(e=>e.mine)?.i??-1)+1)},
practice(cat){line=CJ.Line(cat);puzzle(cat)},
progress(){const cs=[...DATA.cats];const block=(t,l,f)=>h('section',{},h('h2',{},t),l.map(f));
 const full=c=>h('div',{className:'topic'},h('div',{className:'sb'},h('h3',{},c.name),CJ.status(c)),CJ.compare(c),btn('Practise this','',()=>go('practice/'+c.id),{'aria-label':`Practise ${c.name}`,hidden:c.id==='endgame'}));
 const weak=cs.filter(c=>!c.strength);shell('progress','Progress',h('p',{className:'mute',style:'margin-bottom:10px'},'Last 3 months, rapid games'),block('What to improve',weak,full),block('Strengths',cs.filter(c=>c.strength),full),
 h('section',{},h('h2',{},'Most frequent mistakes'),cs.toSorted((a,b)=>b.n-a.n).map(c=>h('div',{className:'sb'},h('span',{},c.name),h('span',{className:'num'},c.n)))),
 h('section',{},h('h2',{},'Clock'),h('p',{},DATA.clock.late),h('p',{},DATA.clock.fast),h('p',{className:'mute'},DATA.clock.skip)),btn('How moves are judged','t',CJ.defs))},
import(){const s=h('section',{},h('h2',{},'Import games')),host=h('div',{}),l=h('section',{}),dl=msg=>l.replaceChildren(h('h2',{},'Linked users'),msg?h('p',{role:'status'},msg):'',CJ.S.linked.length?CJ.accounts(dl):h('p',{className:'mute'},'No linked users.'));s.append(host);dl();shell('home','Account',s,l);new MutationObserver(()=>{l.hidden=host.children.length>1;dl()}).observe(host,{childList:true});CJ.importer(host,{keepForm:true,done:()=>go('home')})}};
function puzzle(cat){const it=line.next();const bd=h('div',{className:'full'}),msg=h('div',{className:'col','aria-live':'polite',style:'margin:12px 0'}),bar=h('div',{className:'row fill'});
 if(!it){shell('practice','Practise',h('p',{},'No sample puzzles for this topic.'),btn('Practise everything','p',()=>go('practice')));return}
 const say=t=>msg.replaceChildren(h('p',{},t)),T=CJ.Trainer(bd,it,{say,done:r=>{msg.replaceChildren(h('p',{},h('strong',{},r.ok?'Solved. ':r.found?'Found after another try. ':'The answer: '),`${r.san}. ${it.why}`),h('p',{className:'mute'},r.back),it.own?CJ.note(it.key):'');bar.replaceChildren(btn('Next puzzle','p',()=>puzzle(cat)),it.own?btn('See the game','',()=>go(`review/${it.own.g.id}/${it.own.i+1}`)):'');bar.firstChild.focus({preventScroll:true})}});
 bar.append(btn('Show answer','',()=>T.answer()),btn('Skip','',()=>{line.skip(it.key);puzzle(cat)}));say(CJ.ask(it));
 shell('practice','Practise',h('p',{className:'mute',style:'margin-bottom:8px'},CJ.source(it)),bd,msg,bar,h('div',{style:'margin-top:16px'},h('span',{className:'lab'},'Puzzle difficulty'),CJ.level()))}
function route(){const[v,...a]=(location.hash.slice(1)||'home').split('/');if(!CJ.S.has&&v!=='import')return shell(v,'Chess Journal',CJ.empty(()=>go('import')));(V[v]||V.home)(...a)}
addEventListener('hashchange',route);route();
