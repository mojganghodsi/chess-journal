// Minimal chess rules for the throwaway prototype. Squares: 0 = a8 … 63 = h1.
const Chess=(()=>{
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const sq=n=>'abcdefgh'.indexOf(n[0])+(8-n[1])*8,name=i=>'abcdefgh'[i%8]+(8-(i>>3));
const load=f=>{const[p,t,c,e]=f.split(' '),b=[];for(const x of p.replace(/\//g,''))/\d/.test(x)?b.push(...Array(+x).fill('')):b.push(x);return{b,w:t==='w',c:c==='-'?'':c,ep:!e||e==='-'?-1:sq(e)}};
const isW=p=>p!==''&&p===p.toUpperCase();
const N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],D=[[1,1],[1,-1],[-1,1],[-1,-1]],O=[[1,0],[-1,0],[0,1],[0,-1]];
const at=(i,dx,dy)=>{const x=i%8+dx,y=(i>>3)+dy;return x<0||x>7||y<0||y>7?-1:y*8+x};
function attacked(b,i,byW){for(const[dx,dy]of N){const j=at(i,dx,dy);if(j>=0&&b[j]===(byW?'N':'n'))return true}
 for(const[set,l]of[[D,'b'],[O,'r']])for(const[dx,dy]of set)for(let j=at(i,dx,dy),d=1;j>=0;j=at(j,dx,dy),d++){const p=b[j];if(!p)continue;if(isW(p)===byW){const q=p.toLowerCase();if(q===l||q==='q'||(q==='k'&&d===1))return true}break}
 for(const dx of[-1,1]){const j=at(i,dx,byW?1:-1);if(j>=0&&b[j]===(byW?'P':'p'))return true}return false}
const inCheck=(s,w)=>attacked(s.b,s.b.indexOf(w?'K':'k'),!w);
function pseudo(s){const M=[],b=s.b;const add=(f,t,x={})=>M.push({f,t,p:b[f],...x});
 for(let i=0;i<64;i++){const p=b[i];if(!p||isW(p)!==s.w)continue;const l=p.toLowerCase();
  if(l==='p'){const d=s.w?-1:1,last=s.w?0:7,push=(t,x)=>{if(t>>3===last)for(const q of'qrbn')add(i,t,{...x,pr:q});else add(i,t,x)};
   const a=at(i,0,d);if(a>=0&&!b[a]){push(a);const c=at(a,0,d);if(i>>3===(s.w?6:1)&&!b[c])add(i,c,{dbl:a})}
   for(const dx of[-1,1]){const t=at(i,dx,d);if(t<0)continue;if(b[t]&&isW(b[t])!==s.w)push(t);else if(t===s.ep)add(i,t,{ep:t-d*8})}continue}
  const slide=l!=='n'&&l!=='k';for(const[dx,dy]of l==='n'?N:l==='b'?D:l==='r'?O:[...D,...O])for(let t=at(i,dx,dy);t>=0;t=at(t,dx,dy)){if(b[t]&&isW(b[t])===s.w)break;add(i,t);if(b[t]||!slide)break}
  if(l==='k'){const r=s.w?56:0;if(i===r+4&&!inCheck(s,s.w)){
   if(s.c.includes(s.w?'K':'k')&&!b[r+5]&&!b[r+6]&&!attacked(b,r+5,!s.w))add(i,r+6,{ca:[r+7,r+5]});
   if(s.c.includes(s.w?'Q':'q')&&!b[r+1]&&!b[r+2]&&!b[r+3]&&!attacked(b,r+3,!s.w))add(i,r+2,{ca:[r,r+3]})}}}
 return M}
function play(s,m){const b=s.b.slice();b[m.t]=m.pr?(s.w?m.pr.toUpperCase():m.pr):b[m.f];b[m.f]='';if(m.ep!==undefined)b[m.ep]='';if(m.ca){b[m.ca[1]]=b[m.ca[0]];b[m.ca[0]]=''}
 let c=s.c;const kill=x=>{c=c.replace(x,'')};for(const q of[m.f,m.t]){if(q===60){kill('K');kill('Q')}if(q===4){kill('k');kill('q')}if(q===63)kill('K');if(q===56)kill('Q');if(q===7)kill('k');if(q===0)kill('q')}
 return{b,w:!s.w,c,ep:m.dbl??-1}}
const legal=s=>pseudo(s).filter(m=>!inCheck(play(s,m),s.w));
function san(s,t){t=t.replace(/[+#?!]/g,'').replace(/0/g,'O');const L=legal(s);if(t==='O-O'||t==='O-O-O')return L.find(m=>m.ca&&(m.t%8===6)===(t==='O-O'));
 const r=/^([KQRBN]?)([a-h]?)([1-8]?)x?([a-h][1-8])(?:=?([QRBNqrbn]))?$/.exec(t);if(!r)return;const[,p,fx,fy,to,pr]=r;
 const c=L.filter(m=>m.p.toUpperCase()===(p||'P')&&m.t===sq(to)&&(!fx||name(m.f)[0]===fx)&&(!fy||name(m.f)[1]===fy)&&(!m.pr||m.pr===(pr||'q').toLowerCase()));return c.length===1?c[0]:undefined}
function parse(pgn){const f=/\[FEN "([^"]+)"\]/.exec(pgn);const body=pgn.replace(/^\s*\[[^\n]*\]\s*$/gm,'').replace(/\{[^}]*\}/g,' ').replace(/\$\d+/g,' ');
 const toks=body.split(/\s+/).map(x=>x.replace(/^\d+\.+/,'')).filter(x=>x&&!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
 const pos=[load(f?f[1]:START)],moves=[];for(const t of toks){const s=pos[pos.length-1],m=san(s,t);if(!m)throw Error('Cannot read move '+t);moves.push({...m,san:t});pos.push(play(s,m))}return{pos,moves}}
const board=s=>{let o='';for(let y=0;y<8;y++){let e=0;for(let x=0;x<8;x++){const p=s.b[y*8+x];if(!p)e++;else{if(e)o+=e;e=0;o+=p}}if(e)o+=e;if(y<7)o+='/'}return o+(s.w?' w':' b')};
const fen=s=>`${board(s)} ${s.c||'-'} ${s.ep>=0?name(s.ep):'-'} 0 1`;
return{fen,START,load,legal,play,san,parse,board,name,sq,isW,inCheck}})();
if(typeof module!=='undefined')module.exports=Chess;
