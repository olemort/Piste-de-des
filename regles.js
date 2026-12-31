// Règles pures, testées à part
const sum=a=>a.reduce((x,y)=>x+y,0),cnt=v=>{const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);return c};
const run=(v,n)=>{const c=cnt(v);let r=0,b=0;for(let i=1;i<7;i++){r=c[i]?r+1:0;b=Math.max(b,r)}return b>=n};
const CATS=[...[1,2,3,4,5,6].map(n=>[['As','Deux','Trois','Quatre','Cinq','Six'][n-1],v=>n*cnt(v)[n]]),
 ['Brelan',v=>Math.max(...cnt(v))>=3?sum(v):0],['Carré',v=>Math.max(...cnt(v))>=4?sum(v):0],['Full',v=>cnt(v).includes(3)&&cnt(v).includes(2)?25:0],
 ['Petite suite',v=>run(v,4)?30:0],['Grande suite',v=>run(v,5)?40:0],['Yams',v=>cnt(v).includes(5)?50:0],['Chance',sum]];
const yTot=s=>{const u=sum(CATS.slice(0,6).map((_,i)=>s[i]||0)),b=u>=63?35:0;return{u,b,t:sum(CATS.map((_,i)=>s[i]||0))+b}};
function h421(v){const [a,b,c]=v.slice().sort((x,y)=>y-x),k=''+a+b+c;
 if(k==='421')return{r:1000,t:10,n:'421'};if(k==='111')return{r:900,t:7,n:'Trois as'};
 if(b===1)return{r:805+a*10,t:a,n:'Deux as et '+a};if(a===c)return{r:800+a*10,t:a,n:'Brelan de '+a};
 if(a===b+1&&b===c+1)return{r:700+a,t:2,n:'Suite '+a+'-'+b+'-'+c};if(k==='221')return{r:0,t:1,n:'Nénette'};
 return{r:a*36+b*6+c,t:1,n:a+'-'+b+'-'+c}}
// {p: points, u: nombre de dés utiles, idx: indices des dés utiles}
function s10k(v,o){const c=cnt(v);const all=v.map((_,i)=>i);
 if(o.s5&&run(v,5))return{p:1500,idx:all};
 let p=0;const idx=[];for(let n=1;n<7;n++){const I=all.filter(i=>v[i]===n),k=I.length,u=n===1?100:n===5?50:0;if(!k)continue;
  if(k>=3){const b=n===1?1000:n*100;if(o.dbl){p+=b*2**(k-3);idx.push(...I)}else{p+=b+(k-3)*u;idx.push(...(u?I:I.slice(0,3)))}}else if(u){p+=u*k;idx.push(...I)}}
 return{p,idx}}
