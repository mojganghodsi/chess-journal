// Made-up sample data, the same in all three designs. No engine produced these labels or figures.
const DATA=(()=>{
const games=[
{id:'g1',ago:0,pf:'Chess.com',speed:'rapid',opp:'marta_k',oppR:1512,color:'Black',res:'Lost',m:'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+ Be7 Nxd8 Kxd8',
 ev:[{i:5,loss:12,cat:'opening',sols:['d6'],line:'d6 Nf3 Nxe4',clk:'9:41',why:'Taking back at once lets White attack the knight. Push the e5 knight away first.'},{i:7,loss:41,cat:'tactic',sols:['Qe7'],line:'Qe7 Qxe4 d6',clk:'9:12',why:'Moving the knight opens the e-file, so Nc6 gives check and attacks the queen.'}]},
{id:'g2',ago:0,pf:'Chess.com',speed:'rapid',opp:'pawnstorm77',oppR:1466,color:'White',res:'Lost',m:'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#',
 ev:[{i:6,loss:14,cat:'opening',sols:['Nxd4','O-O','c3'],line:'Nxd4 exd4 O-O',clk:'9:50',why:'The e5 pawn is bait. Taking it lets the queen hit the knight and g2 together.'},{i:8,loss:35,cat:'tactic',sols:['Bxf7+'],line:'Bxf7+ Kd8 O-O',clk:'9:22',fast:1,why:'Taking with the knight ignores the threat to g2.'}]},
{id:'g3',ago:1,pf:'Lichess',speed:'rapid',opp:'nordlys',oppR:1455,color:'White',res:'Won',m:'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
 ev:[{i:7,loss:11,cat:'opening',sols:['Nf6'],line:'Nf6 h3 Bh5',clk:'8:58',why:'This leaves the king exposed.'},{i:9,loss:46,cat:'mate',sols:['dxe5'],line:'dxe5 Qxg4',clk:'8:20',why:'Taking the queen allows mate in two.'}],good:[{i:8,text:'You gave up your queen for a forced mate.'}]},
{id:'g4',ago:2,pf:'Lichess',speed:'rapid',opp:'tomasz_b',oppR:1498,color:'White',res:'Lost',m:'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxe5+ Nxe5',
 ev:[{i:5,loss:48,cat:'mate',sols:['g6','Qe7'],line:'g6 Qf3 Nf6',clk:'9:30',why:'This leaves f7 undefended.'},{i:6,loss:97,cat:'mate',sols:['Qxf7#'],line:'Qxf7#',clk:'9:44',fast:1,why:'Mate was available on f7.'}]},
{id:'g5',ago:3,pf:'Chess.com',speed:'rapid',opp:'elif.chess',oppR:1530,color:'Black',res:'Lost',m:'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke8 Bxd5 Qe7 Bxc6+ bxc6 Qxc6+ Qd7 Qxa8',
 ev:[{i:9,loss:13,cat:'opening',sols:['Na5','Nd4','b5'],line:'Na5 Bb5+ c6',clk:'8:47',why:'Taking back allows a knight sacrifice on f7.'},{i:13,loss:22,cat:'tactic',sols:['Ke6'],line:'Ke6 Nc3 Ne7',clk:'0:38',late:1,why:'The king had to stay close to defend the d5 knight.'}]},
{id:'g6',ago:5,pf:'Chess.com',speed:'rapid',opp:'riverbend',oppR:1471,color:'Black',res:'Won',m:'d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',
 ev:[{i:10,loss:38,cat:'tactic',sols:['e3'],line:'e3 c6 Bd3',clk:'8:02',why:'The knight only looked pinned.'}],good:[{i:11,text:'You saw that the pin was not real.'}]},
{id:'g7',ago:6,pf:'Chess.com',speed:'daily',opp:'old_rook',oppR:1440,color:'Black',res:'Lost',m:'d4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3 Nc6 Qxc6+ Bd7 Qa6',
 ev:[{i:5,loss:10,cat:'opening',sols:['Nf6','e5','e6'],line:'Nf6 Bxc4 e6',why:'The extra pawn cannot be held.'},{i:9,loss:33,cat:'hanging',sols:['Bb7','Nf6','e6'],line:'Bb7 bxc6 Nxc6',why:'This opens the long diagonal to your rook.'}]}];
const cats=[
{id:'opening',name:'Opening',state:'worse',before:1.1,now:2.3,unit:'mistakes per 100 moves',n:39,g:[48,48],blurb:'You make more mistakes in the first 10 moves than you did before.'},
{id:'tactic',name:'Missed tactics',state:'same',before:52,now:53,unit:'% of chances found',n:37,g:[48,48],ch:[41,78],blurb:'You find about half of the tactics you are given.'},
{id:'hanging',name:'Hanging pieces',state:'better',before:2.1,now:1.2,unit:'mistakes per 100 moves',n:20,g:[48,48],blurb:'You leave fewer pieces undefended than before.'},
{id:'mate',name:'Missed mates',state:'same',strength:true,before:79,now:81,unit:'% of chances found',n:4,g:[48,48],ch:[17,21],blurb:'You find most of the mates you are given.'},
{id:'endgame',name:'Endgame',state:'few',n:9,g:[6,7],blurb:'Only 13 games reached an endgame. 20 are needed in each period.'}];
const clock={late:'31 of 109 mistakes came with under a tenth of your time left.',fast:'22 came on moves played in under 3 seconds.',skip:'6 games were left out: they had no clock times or were played over several days.'};
const fromMoves=(m)=>Chess.parse(m).pos.at(-1);
const T=(id,cat,lvl,s,sols,why)=>({id,cat,lvl,s,sols,why});
const themes=[
T('t1','tactic',0,Chess.load('r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1'),['Nc7+'],'The knight attacks king and rook at once.'),
T('t2','tactic',1,Chess.load('4k3/8/8/4q3/8/8/5PPP/3R1K2 w - - 0 1'),['Re1'],'The queen is stuck in front of its king.'),
T('t3','tactic',2,fromMoves('e4 e5 Nf3 d6 Bc4 h6 Nc3 Bg4'),['Nxe5'],'If Black takes the queen, Bxf7+ and Nd5 is mate.'),
T('o1','opening',0,fromMoves('e4 e5 Qh5 Nc6 Bc4'),['g6','Qe7','Qf6'],'White was threatening mate on f7.'),
T('o2','opening',1,fromMoves('e4 e5 Nf3 f6'),['Nxe5'],'If Black takes back, Qh5+ wins material.'),
T('o3','opening',2,fromMoves('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6'),['Nd6#'],'The e7 pawn is pinned, so the king has no way out.'),
T('h1','hanging',0,Chess.load('6k1/5ppp/8/3q4/8/2N5/5PPP/6K1 w - - 0 1'),['Nxd5'],'The queen was undefended.'),
T('h2','hanging',1,Chess.load('r5k1/5ppp/8/8/8/5B2/5PPP/6K1 w - - 0 1'),['Bxa8'],'The rook was undefended on the long diagonal.'),
T('m1','mate',0,Chess.load('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'),['Rd8#'],'The pawns block their own king.'),
T('m2','mate',1,Chess.load('6rk/6pp/8/4N3/8/8/6PP/6K1 w - - 0 1'),['Nf7#'],'The king is boxed in by its own pieces.'),
T('m3','mate',2,Chess.load('4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1'),['Qb8+'],'The knight must take, and Rd8 is mate.')];
for(const g of games){const p=Chess.parse(g.m);g.pos=p.pos;g.moves=p.moves;for(const e of g.ev){e.key=g.id+':'+e.i;e.g=g;e.san=p.moves[e.i].san;e.mine=(g.color==='White')===(e.i%2===0);e.kind=e.loss>=20?'blunder':'mistake'}}
return{games,cats,clock,themes,own:games.flatMap(g=>g.ev.filter(e=>e.mine).reverse())}})();
if(typeof module!=='undefined')module.exports=DATA;
