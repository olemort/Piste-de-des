// Règles pures : réglages modifiables, règles ajoutées, calcul des points. Testées à part.
const sum=a=>a.reduce((x,y)=>x+y,0),cnt=v=>{const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);return c};
// clé, libellé, valeur classique, min, max, pas   (booléen : case à cocher)
const PAR={
 yams:[['rolls','Lancers par tour',3,1,9,1],['seuil','Bonus du haut à partir de',63,1,200,1],['bonus','Valeur du bonus du haut',35,0,500,5],['brelan','Brelan (0 = total des dés)',0,0,500,5],['carre','Carré (0 = total des dés)',0,0,500,5],['full','Full',25,0,500,5],['ps','Petite suite (4 dés)',30,0,500,5],['gs','Grande suite (5 dés)',40,0,500,5],['yams','Yams',50,0,1000,5],['yplus','Bonus par yams supplémentaire (0 = aucun)',0,0,1000,10],
  ['c6','Case Brelan',true],['c7','Case Carré',true],['c8','Case Full',true],['c9','Case Petite suite',true],['c10','Case Grande suite',true],['c12','Case Chance',true]],
 421:[['pot','Jetons au départ',21,3,99,1,'neuf'],['charge','Lancers pendant la charge',1,1,5,1],['rolls','Lancers pendant la décharge',3,1,9,1],['v421','Valeur du 421, en jetons',10,1,50,1],['v111','Valeur des trois as',7,1,50,1],['suite','Valeur d’une suite',2,1,50,1],['autre','Valeur des autres combinaisons',1,1,50,1],['nen','Jetons pris au pot par une nénette (0 = aucun)',0,0,20,1]],
 10000:[['but','Score à atteindre',10000,500,100000,500],['entree','Points pour entrer',500,0,5000,50],['as','Un as',100,0,1000,10],['cinq','Un cinq',50,0,1000,10],['as3','Trois as',1000,0,10000,100],['brelan','Brelan : valeur du dé ×',100,0,1000,10],['suite','Suite de 5 dés (0 = ne compte pas)',1500,0,10000,100],['zil','Points perdus après 3 tours nuls de suite (0 = aucun)',0,0,5000,50],['dbl','4 dés identiques doublent le brelan, 5 le quadruplent',true],['exact','Il faut tomber pile sur le score à atteindre',false],['plein','Main pleine : relance obligatoire',false]]};
const CONDS={k:'Au moins N dés identiques',x:'Ces dés précis',ge:'Total des dés d’au moins',le:'Total des dés d’au plus',eq:'Total des dés égal à',run:'Suite de N dés',pairs:'N paires différentes',even:'Que des dés pairs',odd:'Que des dés impairs'};
const EFFS={yams:{case:'Nouvelle case, qui vaut',pts:'Points ajoutés ou retirés',roll:'Lancers en plus ce tour',skip:'Tour perdu',msg:'Afficher un message, un gage',win:'Gagne la partie',lose:'Perd la partie'},
 421:{fig:'Nouvelle combinaison, qui vaut (jetons)',tok:'Jetons pris au pot pendant la charge',roll:'Lancers en plus ce tour',msg:'Afficher un message, un gage',win:'Gagne la partie',lose:'Perd la partie'},
 10000:{combo:'Nouvelle combinaison, qui vaut (points)',pts:'Points ajoutés ou retirés',skip:'Tour perdu',msg:'Afficher un message, un gage',win:'Gagne la partie',lose:'Perd la partie'}};
const FORCE={top:'plus forte que tout',haut:'juste sous le 421',mid:'au-dessus des suites',low:'la plus faible'},RANG={top:1100,haut:950,mid:750,low:-1};
const DES={yams:5,421:3,10000:5},NEEDN={case:1,pts:1,roll:1,fig:1,tok:1,combo:1};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Math.round(Number(x)||0)));
function cleanRule(g,r){if(!r||typeof r!=='object'||!(r.c in CONDS)||!(r.e in EFFS[g]))return null;const o={id:String(r.id||Date.now().toString(36)+Math.random().toString(36).slice(2,5)).replace(/[^a-z0-9]/gi,'').slice(0,16),on:r.on!==false,name:String(r.name||'').slice(0,30),c:r.c,e:r.e,first:!!r.first,n:clamp(r.n,-20000,20000),txt:String(r.txt||'').slice(0,80),f:r.f in FORCE?r.f:'mid'};
 if(r.c==='x'){o.l=(Array.isArray(r.l)?r.l:[]).map(Number).filter(x=>x>=1&&x<=6&&x%1===0).slice(0,DES[g]);if(!o.l.length)return null}
 else if(r.c==='k'){o.a=clamp(r.a,1,DES[g]);o.b=clamp(r.b,0,6);if(!o.b&&o.a<2)o.a=2}else if(r.c==='run')o.a=clamp(r.a,2,DES[g]);else if(r.c==='pairs')o.a=clamp(r.a,1,DES[g]>>1);else if(r.c!=='even'&&r.c!=='odd')o.a=clamp(r.a,1,DES[g]*6);return o}
function cleanR(g,R){const o={};R=R&&typeof R==='object'?R:{};for(const [k,,d,a,b] of PAR[g])o[k]=typeof d==='boolean'?(typeof R[k]==='boolean'?R[k]:d):(typeof R[k]==='number'?clamp(R[k],a,b):d);o.add=(Array.isArray(R.add)?R.add:[]).slice(0,30).map(r=>cleanRule(g,r)).filter(Boolean);return o}
// indices des dés qui remplissent la condition, ou null
function match(r,v){const all=v.map((_,i)=>i),c=cnt(v),t=sum(v);
 if(r.c==='k'){const n=r.b||[6,5,4,3,2,1].find(n=>c[n]>=r.a);return n&&c[n]>=r.a?all.filter(i=>v[i]===n).slice(0,r.a):null}
 if(r.c==='x'){const u=[];for(const x of r.l){const i=all.find(i=>v[i]===x&&!u.includes(i));if(i===undefined)return null;u.push(i)}return u}
 if(r.c==='run'){for(let s=7-r.a;s>0;s--){const u=[];for(let k=0;k<r.a;k++){const i=v.indexOf(s+k);if(i<0)break;u.push(i)}if(u.length===r.a)return u}return null}
 if(r.c==='pairs'){const u=[];let n=0;for(let x=6;x>0&&n<r.a;x--)if(c[x]>=2){u.push(...all.filter(i=>v[i]===x).slice(0,2));n++}return n>=r.a?u:null}
 return v.length&&(r.c==='ge'?t>=r.a:r.c==='le'?t<=r.a:r.c==='eq'?t===r.a:r.c==='even'?v.every(x=>x%2===0):v.every(x=>x%2===1))?all:null}
const run=(v,n)=>!!match({c:'run',a:n},v);
const siTxt=r=>r.c==='k'?(r.b?`au moins ${r.a} dé${r.a>1?'s':''} « ${r.b} »`:`au moins ${r.a} dés identiques`):r.c==='x'?`les dés ${r.l.join('-')}`:r.c==='run'?`une suite de ${r.a} dés`:r.c==='pairs'?`${r.a} paire${r.a>1?'s':''}`:r.c==='ge'?`un total d’au moins ${r.a}`:r.c==='le'?`un total d’au plus ${r.a}`:r.c==='eq'?`un total de ${r.a}`:r.c==='even'?'que des dés pairs':'que des dés impairs';
const alorsTxt=r=>{const n=Math.abs(r.n),s=n>1?'s':'';return{case:r.n?`nouvelle case à ${r.n} points`:'nouvelle case, total des dés',combo:`${r.n} point${s}`,fig:`vaut ${r.n} jeton${s}, ${FORCE[r.f]}`,pts:r.n<0?`${n} point${s} en moins`:`${n} point${s} en plus`,tok:r.n<0?`rend ${n} jeton${s} au pot`:`prend ${n} jeton${s} au pot`,roll:`${n} lancer${s} en plus`,skip:'le tour est perdu',msg:`« ${r.txt||'…'} »`,win:'le joueur gagne',lose:'le joueur perd'}[r.e]};
const phrase=r=>`Si ${siTxt(r)}${r.first?' au premier lancer':''} : ${alorsTxt(r)}.`;
const titre=r=>r.name||(r.e==='msg'?r.txt:'')||siTxt(r).replace(/^./,c=>c.toUpperCase());

// cases du Yams selon les règles
function cats(R){const mx=v=>Math.max(...cnt(v));const L=[1,2,3,4,5,6].map(n=>({k:n-1,n:['As','Deux','Trois','Quatre','Cinq','Six'][n-1],f:v=>n*cnt(v)[n],on:true,up:1}));
 [['Brelan',v=>mx(v)>=3?R.brelan||sum(v):0],['Carré',v=>mx(v)>=4?R.carre||sum(v):0],['Full',v=>cnt(v).includes(3)&&cnt(v).includes(2)?R.full:0],['Petite suite',v=>run(v,4)?R.ps:0],['Grande suite',v=>run(v,5)?R.gs:0],['Yams',v=>mx(v)>=5?R.yams:0],['Chance',sum]].forEach(([n,f],i)=>L.push({k:i+6,n,f,on:i===5||R['c'+(i+6)]!==false}));
 for(const r of R.add)if(r.e==='case')L.push({k:'r'+r.id,n:titre(r),f:v=>match(r,v)?r.n||sum(v):0,on:r.on,r});return L}
const yTot=(s,R,adj=0)=>{const u=sum([0,1,2,3,4,5].map(i=>s[i]||0)),b=u>=R.seuil?R.bonus:0;return{u,b,t:sum(Object.values(s))+b+adj}};
function h421(v,R){const [a,b,c]=v.slice().sort((x,y)=>y-x),k=''+a+b+c;
 const F=R.add.filter(r=>r.on&&r.e==='fig'&&match(r,v)).sort((x,y)=>RANG[y.f]-RANG[x.f])[0];if(F)return{r:RANG[F.f],t:Math.max(1,F.n),n:titre(F)};
 if(k==='421')return{r:1000,t:R.v421,n:'421'};if(k==='111')return{r:900,t:R.v111,n:'Trois as'};
 if(b===1)return{r:805+a*10,t:a,n:'Deux as et '+a};if(a===c)return{r:800+a*10,t:a,n:'Brelan de '+a};
 if(a===b+1&&b===c+1)return{r:700+a,t:R.suite,n:'Suite '+a+'-'+b+'-'+c};if(k==='221')return{r:0,t:R.autre,n:'Nénette',nen:1};
 return{r:a*36+b*6+c,t:R.autre,n:a+'-'+b+'-'+c}}
// meilleur score du 10 000 et indices des dés utiles
function s10k(v,R){const all=v.map((_,i)=>i),c=cnt(v);let best;
 if(R.suite&&v.length===5&&run(v,5))best={p:R.suite,idx:all};
 else{let p=0;const idx=[];for(let n=1;n<7;n++){const I=all.filter(i=>v[i]===n),k=I.length,u=n===1?R.as:n===5?R.cinq:0;if(!k)continue;const b=n===1?R.as3:n*R.brelan;
   if(k>=3&&b>=3*u&&b){if(R.dbl){p+=b*2**(k-3);idx.push(...I)}else{p+=b+(k-3)*u;idx.push(...(u?I:I.slice(0,3)))}}else if(u){p+=u*k;idx.push(...I)}}best={p,idx}}
 for(const r of R.add)if(r.on&&r.e==='combo'&&r.n>0){const m=match(r,v);if(!m)continue;const rest=all.filter(i=>!m.includes(i)),s=rest.length?s10k(rest.map(i=>v[i]),R):{p:0,idx:[]},p=r.n+s.p;if(p>best.p||p===best.p&&m.length+s.idx.length>best.idx.length)best={p,idx:m.concat(s.idx.map(i=>rest[i]))}}
 return best}
if(typeof module!=='undefined')module.exports={PAR,cats,yTot,h421,s10k,match,cleanR,cleanRule,phrase,EFFS,CONDS};
