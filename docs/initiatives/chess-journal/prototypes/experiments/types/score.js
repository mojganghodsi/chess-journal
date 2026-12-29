// Part B type test (H1), step 3: compare the owner's labels with the detectors. Throwaway.
const fs=require('fs'),L=JSON.parse(fs.readFileSync(__dirname+'/labels.json')),M=new Map(JSON.parse(fs.readFileSync(__dirname+'/sorted.json')).mistakes.map(x=>[x.game+':'+x.i,x]));
const T=['mate','hanging','tactic','allowed','pawn','none'],c={};let sure=0,ok=0,cat=0,catOk=0;
for(const[id,l]of Object.entries(L)){const a=M.get(id).type;(c[a]??={})[l]=(c[a][l]||0)+1;if(l==='unsure')continue;sure++;ok+=a===l;if(a!=='none'){cat++;catOk+=a===l}}
console.log('labels',Object.keys(L).length,'sure',sure,'| all agree',ok,'| app gave a type',cat,'agree',catOk,(100*catOk/cat).toFixed(0)+'%');
console.log('rows = app, columns = owner');console.table(Object.fromEntries(T.map(a=>[a,Object.fromEntries([...T,'unsure'].map(l=>[l,c[a]?.[l]||0]))])));
