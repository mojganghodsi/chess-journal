// Design B: no tabs. The app opens on the newest mistake; one thing fills the screen and the thumb bar moves on.
CJ.init('b');const{h,btn}=CJ,app=document.getElementById('app');let line=null;
const go=x=>{if(location.hash==='#'+x)route();else location.hash=x};
const menu=()=>{const d=CJ.dlg('Menu',[],[['Continue practising','big-b p',()=>go('home')],['My games','big-b',()=>go('games')],['My progress','big-b',()=>go('progress')],['Import and linked users','big-b',()=>go('import')]],'menu-d');d.firstChild.append(h('div',{},h('span',{className:'lab'},'Puzzle difficulty'),CJ.level()),btn('Close','',()=>d.close()))};
const show=(kids,bar)=>{app.replaceChildren(h('div',{className:'sample'},'Prototype with made-up sample data'),...kids.filter(Boolean),h('div',{className:'thumb'},btn('Menu','menu',menu),...bar.filter(Boolean)));scrollTo(0,0)};
const V={
home(){line=CJ.Line();puzzle()},
practice(c){line=CJ.Line(c||'','theme');puzzle()},
review(id='g1',ply){const g=DATA.games.find(x=>x.id===id),bd=h('div',{}),info=h('div',{className:'body col','aria-live':'polite'}),L=g.moves.length,pos=n=>n/L*100+'%',now=h('i',{className:'now'});
 const track=h('div',{className:'track','aria-label':'Key moments',role:'group'},now,g.ev.map(e=>btn(e.kind==='blunder'?'??':'?','k '+e.kind,()=>R.go(e.i+1),{style:`left:${pos(e.i+1)};${e.mine?'':'opacity:.65;font-style:italic'}`,'aria-label':`${e.mine?'Your':"Opponent's"} ${e.kind}, ${CJ.no(e.i)}${e.san}`})),(g.good||[]).map(q=>btn('!','k',()=>R.go(q.i+1),{style:`left:${pos(q.i+1)};color:var(--acc)`,'aria-label':'Hard move, well found'})));
 const M=[...g.ev.map(e=>e.i+1),...(g.good||[]).map(q=>q.i+1)].sort((a,b)=>a-b);
 const pb=btn('Previous moment','',()=>R.go(M.findLast(m=>m<R.n))),nb=btn('Next moment','p',()=>{const m=M.find(m=>m>R.n);m?R.go(m):go('games')});
 const s1=btn('<  One move back','',()=>R.step(-1)),s2=btn('One move on  >','',()=>R.step(1));
 const R=CJ.Replay(g,0,bd,x=>{now.style.left=pos(x.n);s1.disabled=!x.n;s2.disabled=x.n===L;pb.disabled=!M.some(m=>m<x.n);nb.textContent=M.some(m=>m>x.n)?'Next moment':'All games';const e=x.e;
  info.replaceChildren(h('h2',{},x.label,e?' ':'',e?CJ.kind(e):''));if(x.good)info.append(h('p',{},`Hard move, well found. ${x.good.text}`));if(e)info.append(h('p',{},`${e.why} It cost ${e.loss} points of winning chance.`),btn(x.better?`Better was ${e.line}. Go back`:'Show the better move','',()=>R.toggle()),e.mine?CJ.note(e.key):'')});
 show([h('div',{className:'top'},h('h1',{},CJ.gameLine(g)),h('p',{className:'mute'},`${g.pf}, ${g.speed}, ${CJ.ago(g.ago)}. ${CJ.plural(CJ.mineN(g),'mistake')} by you.`)),bd,track,h('div',{className:'steps'},s1,s2),info],[pb,nb]);R.go(ply!=null?+ply:(M[0]||0))},
games(){show([h('div',{className:'top'},h('h1',{},'My games'),h('p',{className:'mute'},'7 of the 102 sample games can be opened.')),h('div',{className:'body gl'},DATA.games.map(g=>{const b=btn('','',()=>go('review/'+g.id));b.append(h('strong',{},CJ.gameLine(g)),h('div',{className:'mute'},`${CJ.ago(g.ago)}, ${g.speed}. ${CJ.plural(CJ.mineN(g),'mistake')}`));return b}))],[btn('Continue practising','p',()=>go('home'))])},
progress(n=0){n=+n;const P=[...DATA.cats.map(c=>()=>[h('h1',{},c.name),h('div',{},CJ.status(c),c.strength?h('span',{className:'st'},'  A strength'):''),h('p',{},c.blurb),c.state!=='few'?CJ.compare(c):'',c.id!=='endgame'?btn('Practise this','',()=>go('practice/'+c.id)):'']),
  ()=>[h('h1',{},'Clock'),h('p',{},DATA.clock.late),h('p',{},DATA.clock.fast),h('p',{className:'mute'},DATA.clock.skip)],
  ()=>[h('h1',{},'Most frequent mistakes'),h('div',{className:'col'},DATA.cats.toSorted((a,b)=>b.n-a.n).map(c=>h('div',{className:'sb'},h('span',{},c.name),h('strong',{className:'num'},c.n)))),btn('How moves are judged','t',CJ.defs)]];
 show([h('div',{className:'top'},h('p',{className:'mute'},`My progress, ${n+1} of ${P.length}`)),h('div',{className:'page'},P[n]())],[btn('Back','',()=>go('progress/'+(n-1)),{disabled:!n}),n<P.length-1?btn('Next','p',()=>go('progress/'+(n+1))):btn('Continue practising','p',()=>go('home'))])},
import(){const host=h('div',{}),l=h('div',{className:'col',style:'margin-top:28px'}),dl=m=>l.replaceChildren(...[CJ.S.linked.length?h('h2',{},'Linked users'):'',m?h('p',{role:'status'},m):'',CJ.accounts(dl)].filter(Boolean));dl();show([h('div',{className:'top'},h('h1',{},'Import games')),h('div',{className:'body'},host,l)],[]);
 new MutationObserver(()=>{l.hidden=!host.querySelector('form');dl()}).observe(host,{childList:true});CJ.importer(host,{done:()=>go('home')})}};
function puzzle(){const it=line.next();if(!it)return show([h('div',{className:'page'},h('h1',{},'No sample puzzles for this topic'))],[btn('Continue practising','p',()=>go('home'))]);
 const bd=h('div',{}),msg=h('div',{className:'body col','aria-live':'polite'}),say=t=>msg.replaceChildren(h('p',{},t));let bar;
 const T=CJ.Trainer(bd,it,{say,done:r=>{msg.replaceChildren(h('h2',{},r.ok?'Solved':r.found?'Found after another try':'The answer',`: ${r.san}`),h('p',{},it.why),h('p',{className:'mute'},r.back),...(it.own?[CJ.note(it.key),btn('See this moment in the game','t',()=>go(`review/${it.own.g.id}/${it.own.i+1}`))]:[]));const t=app.querySelector('.thumb');t.replaceChildren(t.firstChild,btn('Next','p',puzzle));t.lastChild.focus({preventScroll:true})}});
 show([h('div',{className:'top'},h('h1',{},it.own?`You played ${CJ.no(it.own.i)}${it.own.san}. Find a better move.`:CJ.ask(it)),h('p',{className:'mute'},CJ.source(it))),bd,msg],[btn('Show answer','',()=>T.answer()),btn('Skip','',()=>{line.skip(it.key);puzzle()})]);
 say(it.s.w?'You are White. Drag or tap a piece.':'You are Black. Drag or tap a piece.')}
function route(){const[v,...a]=(location.hash.slice(1)||'home').split('/');if(!CJ.S.has&&v!=='import')return show([CJ.empty(()=>go('import'))],[]);(V[v]||V.home)(...a)}
addEventListener('hashchange',route);route();
