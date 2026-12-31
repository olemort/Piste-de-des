{const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),nf=n=>n.toLocaleString('fr-FR');
const F=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],KEY='piste-des';
const NG={yams:5,421:3,10000:5};let fix=false,st=null,hist=[],cfg={g:'yams',prof:['Olive','Max','Ju','Chris','Léa','Zel','Nj','Juju'],sel:[],rules:{}},voice=true,armed=true,low=0,prev=null,reread=false,pend=null,prop=null;
const die=(n,i,sel,tag='button')=>`<${tag} class="die${sel?' sel':''}" ${tag==='button'?`data-d="${i}" aria-label="Dé ${i+1} : ${n}. Toucher pour changer"`:''}>${Array.from({length:9},(_,k)=>`<i class="${F[n-1].includes(k)?'p':''}"></i>`).join('')}</${tag}>`;
const P=Voix.phrases,speak=t=>{Voix.on=voice;Voix.dire(t)};let dit='';
const GET=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},PUT=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const GET2=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let arch=GET(KEY+'-parties',[]);if(!Array.isArray(arch))arch=[];
// en continu : seulement la partie en cours, le lancer à valider et 25 étapes d'« Annuler ». Une partie n'entre dans la liste que si on le demande en quittant.
const save=()=>{const ok=PUT(KEY,{st,cfg,voice,prop,hist:hist.slice(-25),at:Date.now()});if(st&&st.id)backup();return ok};
let jete=GET(KEY+'-quittees',[]);if(!Array.isArray(jete))jete=[];
const keepGame=()=>{arch=[{id:st.id,at:Date.now(),st:JSON.parse(JSON.stringify(st))},...arch.filter(a=>a.id!==st.id)].slice(0,30);return PUT(KEY+'-parties',arch)};
// partie quittée : l'iPhone oublie sa copie, et ne la renverra pas
const drop=id=>{clearTimeout(bt);jete=[id,...jete.filter(x=>x!==id)].slice(0,40);PUT(KEY+'-quittees',jete);Lien.send({t:'x',id})};
let bt=0;const backup=()=>{clearTimeout(bt);bt=setTimeout(()=>{if(st&&st.id)Lien.send({t:'s',d:{id:st.id,at:Date.now(),st}})},400)};
// une partie reçue ou relue n'est reprise que si elle a la bonne forme
const nums=a=>Array.isArray(a)&&a.every(x=>typeof x==='number'),valid=x=>{try{return !!x&&!!NG[x.g]&&Array.isArray(x.pl)&&x.pl.length>0&&x.pl.length<9&&x.pl.every(p=>typeof p==='string'&&p.length<40)&&(x.dice===null||nums(x.dice)&&x.dice.length<=NG[x.g]&&x.dice.every(d=>[1,2,3,4,5,6].includes(d)))&&nums(x.sel||[])&&typeof x.roll==='number'&&Number.isInteger(x.i)&&x.i>=0&&x.i<x.pl.length
 &&(x.g!=='yams'||Array.isArray(x.s)&&x.s.length===x.pl.length&&x.s.every(o=>Object.values(o).every(v=>typeof v==='number')))&&(x.g!=='421'||nums(x.tok)&&x.tok.length===x.pl.length&&nums(x.q)&&typeof x.pot==='number'&&Array.isArray(x.res)&&(!!x.over||Number.isInteger(x.q[x.qi])))&&(x.g!=='10000'||nums(x.tot)&&x.tot.length===x.pl.length&&typeof x.run==='number'&&typeof x.n==='number')}catch(e){return false}};
// partie complétée et nettoyée à la reprise
const norm=x=>{const n=x.pl.length,z=k=>{if(!nums(x[k])||x[k].length!==n)x[k]=x.pl.map(()=>0)};x.R=cleanR(x.g,x.R||(x.o?{dbl:x.o.dbl!==false,suite:x.o.s5===false?0:1500}:{}));z('adj');z('nul');if(!nums(x.in)||x.in.length!==n)x.in=(x.tot||x.pl).map(t=>t>0?1:0);x.pot0=typeof x.pot0==='number'?x.pot0:x.g==='421'?x.pot+sum(x.tok):0;x.xr=+x.xr||0;x.fired=Array.isArray(x.fired)?x.fired.map(String):[];x.ev=Array.isArray(x.ev)?x.ev.map(String):[];x.skip=!!x.skip;x.sel??=[];x.kept??=[];const t=x.tir,ix=i=>Number.isInteger(i)&&i>=0&&i<n;if(t&&!(nums(t.q)&&t.q.every(ix)&&ix(t.qi)&&t.qi<t.q.length&&Array.isArray(t.r)&&t.r.length===n&&t.r.every(v=>v===null||[1,2,3,4,5,6].includes(v))))delete x.tir;return x};
// dernier lancer validé : refait proprement si ses dés sont déplacés sur la piste. Toute autre action l'oublie.
let last=null,sorti=false,vide0=0;
const act=f=>{last=null;hist.push(JSON.stringify(st));if(hist.length>80)hist.shift();f();save();render()};
const cur=()=>st.tir?st.pl[st.tir.q[st.tir.qi]]:st.pl[st.q?st.q[st.qi]:st.i];
const maxR=()=>(st.g==='yams'?st.R.rolls:st.g==='421'?st.max:1)+(st.g==='10000'?0:st.xr);
const want=()=>st.tir?1:st.g==='10000'?st.n:NG[st.g];

function newGame(pl=cfg.sel.slice()){if(st)drop(st.id);st={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),g:cfg.g,pl,i:0,dice:null,roll:0,over:null,note:'',sel:[]};hist=[];
 const R=st.R=cleanR(st.g,cfg.rules[st.g]);if(st.g==='yams')st.s=pl.map(()=>({}));
 if(st.g==='421')Object.assign(st,{pot:R.pot,pot0:R.pot,tok:pl.map(()=>0),ph:'charge',q:pl.map((_,i)=>i),qi:0,max:R.charge,res:[],best:null});
 if(st.g==='10000')Object.assign(st,{tot:pl.map(()=>0),run:0,n:5,kept:[]});if(pl.length>1)st.tir={q:pl.map((_,i)=>i),qi:0,r:pl.map(()=>null)};norm(st);
 armed=true;prev=pend=prop=null;fix=false;save();render()}
function next(){prop=null;st.dice=null;st.roll=0;st.sel=[];st.xr=0;st.fired=[];st.skip=false;armed=false;pend=null}
function setDice(v,held=[]){st.dice=v.concat(held).sort((a,b)=>b-a);if(st.g==='10000')st.sel=s10k(st.dice,st.R).idx;else{const h=held.slice();st.sel=[];st.dice.forEach((x,i)=>{const k=h.indexOf(x);if(k>=0){h.splice(k,1);st.sel.push(i)}})}}
// règles ajoutées « si… alors… » : une fois par tour chacune
function fx(){if(!st.dice)return;const p=st.q?st.q[st.qi]:st.i;for(const u of st.R.add){if(st.over)return;if(!u.on||['case','fig','combo'].includes(u.e)||st.fired.includes(u.id)||u.first&&st.roll>1||!match(u,st.dice))continue;
  st.fired.push(u.id);const who=st.pl[p],t=u.name?u.name+' : ':'',n=Math.abs(u.n),s=n>1?'s':'';
  if(u.e==='msg')st.ev.push(t+u.txt);
  if(u.e==='pts'){if(st.g==='yams')st.adj[p]+=u.n;else st.tot[p]+=u.n;st.ev.push(`${t}${who} ${u.n<0?'perd':'gagne'} ${nf(n)} point${s}`)}
  if(u.e==='tok'){if(st.ph!=='charge')continue;const k=u.n>0?Math.min(n,st.pot):Math.min(n,st.tok[p]);if(!k)continue;const d=u.n>0?k:-k;st.pot-=d;st.tok[p]+=d;st.ev.push(`${t}${who} ${d>0?'prend':'rend'} ${k} jeton${k>1?'s':''}`)}
  if(u.e==='roll'){st.xr+=n;st.ev.push(`${t}${n} lancer${s} en plus`)}
  if(u.e==='skip'){st.skip=true;st.ev.push(t+'tour perdu')}
  if(u.e==='win')st.over=`${who} gagne ! ${titre(u)}`;if(u.e==='lose')st.over=`${who} perd la partie ! ${titre(u)}`}}
// un lancer lu attend la validation du joueur (réglage « Valider les lancers »)
function gotRoll(v,held=[],before){if(cfg.ok===false){newRoll(v,held,before);return}prop={v:v.slice(),held,before};armed=false;low=0;save();render();speak(P.lu(v.concat(held)))}
// qui commence : un dé chacun, le plus haut commence, les ex æquo relancent. Puis on tourne dans l'ordre de la table.
function tirer(v){const t=st.tir,p=t.q[t.qi];t.r[p]=v;st.note=`${st.pl[p]} fait ${v}.`;t.qi++;if(t.qi<t.q.length)return;
 const hi=Math.max(...t.q.map(i=>t.r[i])),W=t.q.filter(i=>t.r[i]===hi);if(W.length>1){st.note+=` Égalité à ${hi} entre ${W.map(i=>st.pl[i]).join(' et ')} : ils relancent.`;t.q=W;t.qi=0;W.forEach(i=>t.r[i]=null);return}
 const w=W[0];st.pl=st.pl.slice(w).concat(st.pl.slice(0,w));delete st.tir;st.note+=` ${st.pl[0]} commence !`}
const okRoll=()=>{const p=prop;prop=null;newRoll(p.v,p.held,p.before)};
const PRE=b=>{if(b==='pass'){lose10();st.note='';dit=''}else if(b&&b.k){st.sel=b.k;go10()}};
function newRoll(v,held,before){const snap=JSON.stringify(st);if(st.tir){act(()=>tirer(v[0]));armed=false;low=0;pend=null;speak(P.tire(st.note)+' '+(st.tir?P.tour(cur()):''));return}
 act(()=>{PRE(before);st.roll++;st.note='';st.ev=[];setDice(v,held);fx()});last={n:v.length,v:v.slice(),held,before,snap};sorti=false;armed=false;low=0;pend=null;announce()}
function redo(v){const l=last;let h;do h=hist.pop();while(h!==undefined&&h!==l.snap);st=norm(JSON.parse(l.snap));newRoll(v,l.held,l.before);Rd.say('Dés relus.')}
function announce(){const v=st.dice,E=st.ev.length?'. '+st.ev.join('. '):'';if(st.over){speak(P.fin(st.over));return}if(st.skip){speak(st.ev.join('. '));return}const L=cfg.ok===false?P.lu(v)+' ':'';
 if(st.g==='421')speak(P.q421(h421(v,st.R))+E);else if(st.g==='10000'){const s=s10k(v,st.R);speak(P.d10(s.p,st.run)+E)}
 else{const RG=[11,10,7,8,9],rg=c=>{const i=RG.indexOf(c.k);return i>=0?i:c.k===6?9:7},b=openC().filter(c=>!c.up&&c.k!==12&&c.f(v)).sort((a,b)=>rg(a)-rg(b))[0]; // la figure la plus rare, pas la plus payante
 speak(L+P.yams(b?b.k:null,b?b.n:'',st.roll<maxR())+E)}}
// cases encore libres d'un joueur
const openC=(p=st.i)=>cats(st.R).filter(c=>c.on&&st.s[p][c.k]==null);
// joueur suivant au Yams : on saute ceux qui ont fini leur grille
function turnY(){const n=st.pl.length;if(st.pl.every((_,p)=>!openC(p).length)){const t=st.s.map((x,i)=>yTot(x,st.R,st.adj[i]).t);end(t,Math.max(...t));return}for(let k=1;k<=n;k++){const j=(st.i+k)%n;if(openC(j).length){st.i=j;return}}}

// --- lecture caméra ---
// a privé des éléments de b, ou null si b n'est pas inclus dans a
const minus=(a,b)=>{a=a.slice();for(const x of b){const k=a.indexOf(x);if(k<0)return null;a.splice(k,1)}return a};
const pl=n=>n+' dé'+(n>1?'s':'');
Rd.onframe=D=>{if(!st||st.over)return;
 // avec une piste : elle doit se vider entre deux lancers ; sans piste : des dés doivent quitter le cadre
 if(Rd.tray?!D.length:D.length<want()){if(++low>=(Rd.tray?3:2)){armed=true;if(prop){if(prop.v.length>1)okRoll()}}}else low=0;if(!D.length)sorti=true;
 // un dé seul retiré : reposé ou relancé, il est relu ; sinon il est validé au bout de 3 secondes
 if(prop&&prop.v.length===1&&!D.length){vide0=vide0||Date.now();const t=3-Math.floor((Date.now()-vide0)/1000);if(t<=0){vide0=0;okRoll();Rd.say('Dé validé.')}else Rd.say(`Dé retiré : validé dans ${t} s s’il n’est pas reposé.`);return true}vide0=0}; // tout ramasser vaut validation, sauf un dé seul qu'on repositionne peut-être

Rd.onread=(v,D,photo,out=[])=>{if(!st||st.over)return;const N=NG[st.g],m=v.length;
 if(reread&&!st.tir){if(m!==(st.dice&&st.sel.length&&m<N?N-st.sel.length:st.dice?st.dice.length:want())){Rd.say(pl(m)+' dans la piste : le compte n’y est pas pour relire.');return}
  reread=false;prev=D;const h=st.dice&&m<st.dice.length?st.sel.map(i=>st.dice[i]):[];act(()=>{if(!st.dice)st.roll=1;setDice(v,h)});return}
 // avant validation : des dés déplacés ou reposés sont relus, et la proposition se met à jour
 if(prop){const n=prop.v.length;if(m!==n){Rd.say(pl(m)+' dans la piste au lieu de '+n+' : remets le compte, ou valide.');return}
  const still=prev&&prev.length===m&&D.every(o=>prev.some(p=>Math.hypot(p.x-o.x,p.y-o.y)<o.side*.25)),diff=v.slice().sort().join()!==prop.v.slice().sort().join();
  if(!still||!prop.edit){if(diff){prop.v=v.slice();prop.edit=false;prop.re=true;save();render();speak(P.relu(v))}if(!still)prev=D}
  armed=false;low=0;Rd.say(prop.re?'Dés relus. À valider.':'À valider sur l’écran.');return}
 const same=prev&&D.every(o=>prev.some(p=>Math.hypot(p.x-o.x,p.y-o.y)<o.side*.35))&&!(pend&&m>prev.length);
 // après validation, tant que la piste n'a pas été vidée : un dé déplacé est relu, sans compter de lancer
 if(!photo&&!armed&&!same&&!pend&&!sorti&&st.dice&&last&&m===last.n){prev=D;if(v.slice().sort().join()!==last.v.slice().sort().join())redo(v);return}
 if(!photo&&(!armed||same)){if(!pend)Rd.say(st.dice?(st.roll<maxR()||st.g==='10000'?'Lu. Sors les dés gardés, relance les autres.':'Lu. À toi de choisir.'):'Vide la piste, puis lance.');return}
 if(st.tir){if(m!==1){Rd.say('Un seul dé pour le tirage : '+m+' dés dans la piste.');return}prev=D;gotRoll(v);return}
 if(!st.dice){if(m!==want()){Rd.say(pl(m)+' dans la piste, il en faut '+want()+'.'+(out.length?' '+pl(out.length)+' à côté.':''));return}prev=D;gotRoll(v);return}
 if(st.g==='10000'){const L=st.dice.length;
  if(st.skip||!s10k(st.dice,st.R).p){if(m===N){prev=D;gotRoll(v,[],'pass')}else Rd.say('Tour perdu : au suivant, avec les '+N+' dés.');return}
  const full=st.sel.length===L&&m===N;let k=null;
  if(full)k=st.sel;else if(m<L){const o=out.length===N-m&&minus(out,st.kept),r=o&&o.length===L-m&&minus(st.dice,o);if(r&&s10k(o,st.R).idx.length===o.length){const h=o.slice();k=[];st.dice.forEach((x,i)=>{const q=h.indexOf(x);if(q>=0){h.splice(q,1);k.push(i)}})}else if(st.sel.length===L-m&&selScore().ok)k=st.sel}
  if(!k){Rd.say(pl(m)+' relancé'+(m>1?'s':'')+' : touche d’abord les '+pl(Math.max(1,L-m))+' que tu gardes.');return}
  prev=D;gotRoll(v,[],{k});return}
 if(st.skip){Rd.say('Tour perdu : touche « Joueur suivant ».');return}
 if(st.roll>=maxR()){Rd.say('Plus de lancer : fais ton choix.');return}
 const k=N-m;prev=D;
 if(!k){gotRoll(v);return}
 if(out.length===k&&minus(st.dice,out)){gotRoll(v,out);return}
 if(st.sel.length===k){gotRoll(v,st.sel.map(i=>st.dice[i]));return}
 if(new Set(st.dice).size===1){gotRoll(v,st.dice.slice(0,k));return}
 pend={v,k};render();speak(P.quels())};
function go10(){const s=selScore();st.run+=s.p;const g=st.sel.map(i=>st.dice[i]),left=st.dice.length-st.sel.length;st.n=left||5;st.kept=left?st.kept.concat(g):[];st.note=left?`Garde ces dés hors de la piste et relance ${pl(left)}.`:'Main pleine ! Relance les 5 dés.';dit=left?P.garde(st.note):P.pleine(st.note);next()}

// --- actions ---
const A={
 cat(k){act(()=>{const p=st.i,x=st.s[p],c=cats(st.R).find(c=>String(c.k)===k),v=c.f(st.dice);let more='';if(st.R.yplus&&new Set(st.dice).size===1&&x[11]>0){st.adj[p]+=st.R.yplus;more=` Yams supplémentaire : ${st.R.yplus} de plus.`}x[k]=v;st.note=`${st.pl[p]} : ${c.n}, ${v} points.${more}`;dit=P.case(st.pl[p],c.n,v)+more;next();turnY()});after()},
 skip(){act(()=>{st.note=`${st.pl[st.i]} perd son tour.`;dit=' ';if(st.g==='yams'){next();turnY()}else lose10()});after()},
 keep(){act(()=>{const h=h421(st.dice,st.R),me=st.q[st.qi];st.res.push({i:me,...h,k:st.dice.join('')});if(st.ph==='decharge'&&!st.best&&st.qi===0)st.max=st.roll;st.note=`${st.pl[me]} : ${h.n}.`;dit=' ';if(h.nen&&st.R.nen&&st.ph==='charge'){const k=Math.min(st.R.nen,st.pot);if(k){st.pot-=k;st.tok[me]+=k;st.note+=` ${k} jeton${k>1?'s':''} d’office.`}}next();st.qi++;if(st.qi>=st.q.length)round()});after()},
 cont(){act(go10);after(true)},
 bank(){act(()=>{const p=st.run+selScore().p,i=st.i;if(st.R.exact&&st.tot[i]+p>st.R.but)st.note=`${st.pl[i]} dépasse ${nf(st.R.but)} : les ${nf(p)} points du tour ne comptent pas.`;else{st.tot[i]+=p;st.in[i]=1;st.nul[i]=0;st.note=`${st.pl[i]} encaisse ${nf(p)}.`;dit=P.banque(st.pl[i],p)}pass()});after()},
 lost(){act(lose10);after()}};
function lose10(){const i=st.i;st.note=`${st.pl[i]} perd ${nf(st.run)} points.`;st.nul[i]++;dit=' ';if(st.R.zil&&st.nul[i]>=3){st.nul[i]=0;st.tot[i]-=st.R.zil;{const z=` Trois tours nuls : ${nf(st.R.zil)} de moins.`;st.note+=z;dit=z}}pass()}
const after=meme=>{if(st.over)speak(P.fin(st.over));else speak((dit||st.note)+(meme?'':' '+P.tour(cur())));dit=''};
function end(t,b){const w=st.pl.filter((_,i)=>t[i]===b);st.over=w.length>1?'Égalité : '+w.join(' et ')+' !':w[0]+' gagne !'}
function pass(){next();st.run=0;st.n=5;st.kept=[];st.i=(st.i+1)%st.pl.length;if(st.i===0&&Math.max(...st.tot)>=st.R.but)end(st.tot,Math.max(...st.tot))}
const selScore=()=>{const v=st.sel.map(i=>st.dice[i]),s=s10k(v,st.R);return{p:s.p,ok:v.length>0&&s.idx.length===v.length}};
function round(){const R=st.res,lo=Math.min(...R.map(r=>r.r)),hi=Math.max(...R.map(r=>r.r)),W=R.filter(r=>r.r===lo);
 if(!st.best){const b=R.find(r=>r.r===hi);st.best={t:b.t,n:b.n,i:lo===hi?null:b.i}}
 if(W.length>1){st.note=`Rampo entre ${W.map(r=>st.pl[r.i]).join(' et ')} : un seul lancer.`;dit=P.rampo();st.q=W.map(r=>r.i);st.qi=0;st.max=1;st.res=[];return}
 if(st.best.i==null)st.best.i=R.find(r=>r.r===hi).i;
 const L=W[0].i,B=st.best;let n;
 if(st.ph==='charge'){n=Math.min(B.t,st.pot);st.pot-=n;st.tok[L]+=n;st.note=`${B.n} : ${st.pl[L]} prend ${n} jeton${n>1?'s':''}.`;dit=P.prend(st.pl[L],n);if(!st.pot){dit+=P.vide();st.ph='decharge';st.note+=' Pot vide, place à la décharge.'}}
 else{n=Math.min(B.t,st.tok[B.i]);st.tok[B.i]-=n;st.tok[L]+=n;st.note=`${B.n} : ${st.pl[B.i]} donne ${n} jeton${n>1?'s':''} à ${st.pl[L]}.`;dit=P.prend(st.pl[L],n)}
 if(st.ph==='decharge'&&st.tok.some(t=>t===st.pot0)){st.over=st.pl[st.tok.indexOf(st.pot0)]+' a les '+st.pot0+' jetons et perd la partie !';return}
 const N=st.pl.length;st.q=[];for(let k=0;k<N;k++){const j=(L+k)%N;if(st.ph==='charge'||st.tok[j]>0)st.q.push(j)}
 st.qi=0;st.res=[];st.best=null;st.max=st.ph==='charge'?st.R.charge:st.R.rolls}

// --- affichage ---
const RULES={yams:R=>`${R.rolls} lancer${R.rolls>1?'s':''} par tour. Bonus de ${R.bonus} à partir de ${R.seuil} points en haut. Brelan : ${R.brelan||'total des 5 dés'}, carré : ${R.carre||'total des 5 dés'}, full ${R.full}, petite suite (4 dés) ${R.ps}, grande suite ${R.gs}, yams ${R.yams}, chance : total des dés.${R.yplus?` Chaque yams supplémentaire : ${R.yplus} de plus.`:''} Tu peux barrer une case à 0.`,
421:R=>`${st.pot0} jetons. Charge : ${R.charge} lancer${R.charge>1?'s':''}, le plus faible prend au pot la valeur du meilleur coup. Décharge : ${R.rolls} lancer${R.rolls>1?'s':''} au plus, les suivants n’en font pas plus que le premier ; le meilleur donne ses jetons au plus faible. 421 = ${R.v421} jetons, trois as = ${R.v111}, deux as = l’autre dé, brelan = sa valeur, suite = ${R.suite}, le reste = ${R.autre}. La nénette (2-2-1) est la plus faible${R.nen?` et coûte ${R.nen} jeton${R.nen>1?'s':''} pendant la charge`:''}. Égalité en bas : rampo. Celui qui finit avec tous les jetons perd.`,
10000:R=>`As ${R.as}, cinq ${R.cinq}, brelan = ${R.brelan} × la valeur, trois as ${nf(R.as3)}${R.dbl?', 4 dés identiques doublent, 5 quadruplent':''}${R.suite?`, suite de 5 dés = ${nf(R.suite)}`:''}. ${R.entree?`Il faut ${nf(R.entree)} points en un tour pour entrer. `:''}Aucun dé qui marque : le tour est perdu.${R.zil?` Trois tours nuls de suite : ${nf(R.zil)} de moins.`:''} Les 5 dés marquent : main pleine, tu ${R.plein?'dois':'peux'} relancer les 5. Quand quelqu’un atteint ${nf(R.but)}${R.exact?' pile':''}, on finit le tour de table et le plus haut gagne.`};
function render(){$('setup').hidden=!!st;$('play').hidden=!st;if(!st){setupView();if(Rd.on)Rd.stop();$('start').textContent='Caméra de cet appareil';return}
 Rd.want=want();Rd.max=NG[st.g];const g=st.g,v=st.dice;$('undo').disabled=!hist.length;$('voice').textContent='Voix : '+(voice?'oui':'non');
 const m=maxR(),info=st.tir?'Qui commence ?':g==='10000'?`Tour : ${nf(st.run)} pts, ${st.n} dé${st.n>1?'s':''}`:g==='421'&&st.ph==='charge'||m===1?(g==='421'&&m>1?`Charge, lancer ${st.roll} sur ${m}`:g==='yams'?'Un seul lancer':st.best?'Rampo, un lancer':st.ph==='charge'?'Charge, un lancer':'Un seul lancer'):`Lancer ${st.roll} sur ${m}`;
 $('who').innerHTML=st.over?`<b>${esc(st.over)}</b>`:`<b>${esc(cur())}</b><span>${info}</span>`;
 $('vals').innerHTML=prop?prop.v.map((n,i)=>die(n,i,0)).join('')+prop.held.map(n=>die(n,0,1,'span')).join(''):v&&!st.over?v.map((n,i)=>die(n,i,!fix&&st.sel.includes(i))).join(''):'';$('ok').setAttribute('aria-pressed',cfg.ok!==false);$('ok').textContent='Valider les lancers : '+(cfg.ok!==false?'oui':'non');
 let h='',msg=st.note;const btn=(a,t,c='',dis)=>`<button data-a="${a}" class="${c}" ${dis?'disabled':''}>${t}</button>`;
 if(st.over)h=btn('again','Rejouer','go');
 else if(v&&st.skip){msg='Tour perdu.';h='<div class="row">'+btn('skip','Joueur suivant','go big')+'</div>'}
 else if(v){if(g==='yams'){msg=st.roll<m?'Choisis une case, ou sors les dés gardés et relance les autres.':'Choisis une case.';const o=openC().map(c=>[c.k,esc(c.n),c.f(v)]),b=Math.max(...o.map(x=>x[2]));h='<div class="opts">'+o.map(x=>btn('cat:'+x[0],`${x[1]} <b>${x[2]}</b>`,x[2]&&x[2]===b?'go':'')).join('')+'</div>'}
  if(g==='421'){const k=h421(v,st.R);msg=`${k.n}, ${k.t} jeton${k.t>1?'s':''}`;h='<div class="row">'+btn('keep',st.roll<m?'Je garde':'Valider','go')+'</div>'}
  if(g==='10000'){const a=s10k(v,st.R),s=selScore();if(!a.p){msg=st.run?`Rien ne marque : ${nf(st.run)} points perdus.`:'Rien ne marque.';h='<div class="row">'+btn('lost','Joueur suivant','go')+'</div>'}
   else{const t=st.run+s.p,left=v.length-st.sel.length;msg=s.ok?`${nf(s.p)} points gardés, ${nf(t)} dans le tour.`:'Un dé choisi ne marque pas.';const low=!st.in[st.i]&&t<st.R.entree,must=!left&&st.R.plein;
    h='<div class="row">'+btn('cont',left?`Relancer ${left} dé${left>1?'s':''}`:'Main pleine : relancer 5','',!s.ok)+btn('bank',low?nf(st.R.entree)+' pour entrer':must?'Relance obligatoire':`Encaisser ${nf(t)}`,'go',!s.ok||low||must)+'</div><p style="color:var(--soft);margin:8px 0 0">Touche un dé pour le garder ou non.</p>'}}
  h+='<div class="row" style="margin-top:8px">'+btn('re','Relire ces dés')+btn('fix',fix?'Fini de corriger':'Corriger un dé')+(g!=='10000'&&st.roll>1?btn('less','Compter un lancer de moins'):'')+'</div>'}
 if(pend&&v){msg=`${pl(pend.v.length)} relancé${pend.v.length>1?'s':''} (${pend.v.join(', ')}). Touche ${pend.k>1?'les '+pend.k+' dés que tu as gardés':'le dé que tu as gardé'}.`;h='<div class="row">'+btn('nop','Ignorer ce lancer')+'</div>'}
 if(fix&&v)msg='Touche un dé pour changer sa valeur.';
 if(st.tir&&!prop){msg=(st.note?st.note+' ':'')+'Lance un seul dé.';h='<p class="soft" style="margin:0 0 10px">Le plus haut commence, puis on tourne dans le sens des aiguilles d’une montre. En cas d’égalité, les ex æquo relancent.</p>'+btn('notir','Passer le tirage : '+esc(st.pl[0])+' commence')}
 if(prop){msg=(prop.re?'Dés relus.':'Lancer lu.')+' Déplace un dé pour le relire, ou touche-le pour le corriger.';h='<div class="row">'+btn('okroll',st.tir?'Valider ce dé':'Valider le lancer','go big')+btn('noroll','Ignorer')+'</div>'}
 $('msg').textContent=msg||(g==='421'||g==='yams'?'Vide la piste et lance les '+NG[g]+' dés.':'À toi de lancer.');$('act').innerHTML=h;$('rules').innerHTML='<p>'+RULES[g](st.R)+'</p>'+st.R.add.filter(u=>u.on).map(u=>`<p>${u.name?'<b>'+esc(u.name)+'.</b> ':''}${esc(phrase(u))}</p>`).join('');$('ev').hidden=!st.ev.length||!!prop;$('ev').textContent=st.ev.join(' · ');score()}
function score(){const g=st.g;$('sct').textContent=st.tir?'Tirage':'Scores';if(st.tir){const t=st.tir;$('score').innerHTML='<div class="tir">'+st.pl.map((p,i)=>`<div class="${i===t.q[t.qi]?'cur':''}${t.q.includes(i)?'':' out'}"><span>${esc(p)}</span>${t.r[i]?die(t.r[i],0,0,'span'):'<b>·</b>'}</div>`).join('')+'</div>';return}if(g==='yams'){const row=(n,f,c='')=>`<tr class="${c}"><td>${n}</td>${st.pl.map((_,i)=>`<td class="${i===st.i&&!st.over?'cur':''}">${f(i)}</td>`).join('')}</tr>`,T=st.s.map((x,i)=>yTot(x,st.R,st.adj[i])),C=cats(st.R).filter(c=>c.on||st.s.some(x=>x[c.k]!=null));
  const c=c=>row(esc(c.n),p=>st.s[p][c.k]??(c.on?'·':'–'));$('score').innerHTML='<div class="scroll"><table><tr><th></th>'+st.pl.map((p,i)=>`<th class="${i===st.i&&!st.over?'cur':''}">${esc(p)}</th>`).join('')+'</tr>'+row('Total',i=>T[i].t,'t')+C.filter(c=>c.up).map(c).join('')+row(`Bonus (${st.R.seuil})`,i=>T[i].b||T[i].u+'/'+st.R.seuil)+C.filter(c=>!c.up).map(c).join('')+(st.adj.some(x=>x)?row('Règles ajoutées',i=>st.adj[i]):'')+'</table></div>'}
 else{const a=g==='421'?st.tok:st.tot,mx=g==='421'?st.pot0:st.R.but,c=st.q?st.q[st.qi]:st.i;$('score').innerHTML=(g==='421'?`<p style="margin:0 0 8px">${st.ph==='charge'?'Charge, pot : '+st.pot+' jetons':'Décharge'}</p>`:'')+'<div class="tk">'+st.pl.map((p,i)=>`<div class="${i===c&&!st.over?'cur':''}"><span>${esc(p)}</span><u><i style="width:${Math.max(0,Math.min(100,a[i]/mx*100))}%"></i></u><b>${nf(a[i])}</b></div>`).join('')+'</div>'
  +(g==='421'&&st.res.length?'<p>'+st.res.map(r=>esc(st.pl[r.i])+' : '+esc(r.n)).join('<br>')+'</p>':'')}}
const LAB={yams:'Yams',421:'421',10000:'10 000'};
function archView(){const L=arch.filter(a=>a&&valid(a.st));$('arch').hidden=!L.length;$('archl').innerHTML=L.map(a=>`<div class="sv"><div><b>${LAB[a.st.g]}</b> ${a.st.pl.map(esc).join(', ')}<br><small>${new Date(a.at).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${a.st.over?', terminée':''}${a.tel?', copie de l’iPhone':''}</small></div><span class="row"><button data-r="${esc(a.id)}">${a.st.over?'Revoir':'Reprendre'}</button><button data-z="${esc(a.id)}">Supprimer</button></span></div>`).join('')}
function resume(x,h,p){last=null;st=norm(x);hist=Array.isArray(h)?h.filter(t=>typeof t==='string'):[];prop=p&&nums(p.v)&&nums(p.held||[])?p:null;pend=null;fix=false;prev=null;
 armed=!st.dice&&!prop&&!hist.length&&!st.roll} // des dés déjà sur la piste ne comptent pas : il faut d'abord la vider
$('archl').onclick=e=>{const z=e.target.closest('[data-z]');if(z){if(z.dataset.ok){arch=arch.filter(a=>String(a.id)!==z.dataset.z);PUT(KEY+'-parties',arch);drop(z.dataset.z);archView()}else{z.dataset.ok=1;z.textContent='Confirmer';setTimeout(()=>{z.dataset.ok='';z.textContent='Supprimer'},4000)}return}const b=e.target.closest('[data-r]');if(!b)return;const a=arch.find(a=>String(a.id)===b.dataset.r);if(!a)return;jete=jete.filter(x=>x!==a.id);PUT(KEY+'-quittees',jete);resume(JSON.parse(JSON.stringify(a.st)));armed=false;save();render()};
const resumeR=(g,R0)=>{const R=cleanR(g,R0),n=PAR[g].filter(p=>R[p[0]]!==p[2]).length,a=R.add.filter(u=>u.on).length;return n||a?[n?`${n} réglage${n>1?'s':''} changé${n>1?'s':''}`:'',a?`${a} règle${a>1?'s':''} ajoutée${a>1?'s':''}`:''].filter(Boolean).join(', ')+'.':'Règles classiques.'};
let gere=false;
function setupView(){archView();document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===cfg.g));$('rsum').textContent=resumeR(cfg.g,cfg.rules[cfg.g]);
 const min=cfg.g==='421'?2:1,n=cfg.sel.length;$('pls').innerHTML=cfg.prof.map((p,i)=>{const k=cfg.sel.indexOf(p);return gere?`<button class="pf del" data-del="${i}" aria-label="Supprimer le profil ${esc(p)}">${esc(p)}<b>×</b></button>`:`<button class="pf" data-pf="${i}" aria-pressed="${k>=0}">${esc(p)}${k>=0?`<b>${k+1}</b>`:''}</button>`}).join('')||'<p class="soft">Aucun profil.</p>';
 $('plh').textContent=gere?'Touche un profil pour le supprimer.':n?`${n} joueur${n>1?'s':''}. Les numéros suivent la table, dans le sens des aiguilles d’une montre. Le dé dira qui commence.`:'Touche les joueurs dans l’ordre où ils sont assis, dans le sens des aiguilles d’une montre.';$('gere').textContent=gere?'Terminé':'Supprimer des profils';$('none').hidden=gere||!n;$('go').disabled=n<min;$('go').textContent=n<min?(min===2?'Choisis au moins 2 joueurs':'Choisis au moins un joueur'):'Commencer'}

// --- événements ---
$('games').onclick=e=>{const b=e.target.closest('[data-g]');if(b){cfg.g=b.dataset.g;save();setupView()}};
$('pls').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.del){const p=cfg.prof[+b.dataset.del];cfg.prof=cfg.prof.filter(x=>x!==p);cfg.sel=cfg.sel.filter(x=>x!==p)}else{const p=cfg.prof[+b.dataset.pf];if(cfg.sel.includes(p))cfg.sel=cfg.sel.filter(x=>x!==p);else if(cfg.sel.length<8)cfg.sel.push(p);else{$('plh').textContent='8 joueurs au maximum.';return}}save();setupView()};
$('padd').onsubmit=e=>{e.preventDefault();const p=$('pnew').value.trim().slice(0,14);if(!p)return;if(cfg.prof.some(x=>x.toLowerCase()===p.toLowerCase())){$('plh').textContent='« '+p+' » existe déjà.';return}cfg.prof.push(p);if(cfg.sel.length<8)cfg.sel.push(p);$('pnew').value='';save();setupView()};
$('gere').onclick=()=>{gere=!gere;setupView()};$('none').onclick=()=>{cfg.sel=[];save();setupView()};
$('rmod').onclick=()=>Editeur.open(cfg.g,cfg.rules[cfg.g],{jeu:false,onok(R){cfg.rules[cfg.g]=R;save();setupView()}});
$('rjeu').onclick=()=>{if(!st||st.over)return;Editeur.open(st.g,st.R,{jeu:true,onok(R,keep){if(keep)cfg.rules[st.g]=JSON.parse(JSON.stringify(R));act(()=>{st.R=R;if(st.g==='10000'&&st.dice)st.sel=s10k(st.dice,R).idx;
 if(st.g==='421'&&!st.res.length&&!st.best&&!st.qi)st.max=st.ph==='charge'?R.charge:R.rolls;
 if(st.g==='yams'&&!openC().length){next();turnY()}})}})};
$('go').onclick=()=>{newGame();speak(P.debut(cur(),!!st.tir))};
$('undo').onclick=()=>{if(hist.length){last=null;st=norm(JSON.parse(hist.pop()));armed=false;pend=prop=null;fix=false;save();render()}};
$('ok').onclick=()=>{cfg.ok=cfg.ok===false;save();render()};
// réglages de la voix
const vxView=()=>{const L=Voix.liste(),c=Voix.choix();$('von').checked=voice;$('vsel').innerHTML=(Voix.prete()?`<option value="moi" ${Voix.moi()?'selected':''}>Voix enregistrée</option>`:'')+L.map(v=>`<option value="${esc(v.voiceURI)}" ${!Voix.moi()&&c&&v.voiceURI===c.voiceURI?'selected':''}>${esc(v.name)}${/^fr[-_]CA/i.test(v.lang)?' (Québec)':/^fr[-_]BE/i.test(v.lang)?' (Belgique)':/^fr[-_]CH/i.test(v.lang)?' (Suisse)':''}</option>`).join('')||'<option>Aucune voix française trouvée</option>';$('vrate').value=Voix.rate;$('vfun').checked=Voix.fun;
 $('vkey').hidden=Voix.prete();$('vinfo').textContent=Voix.moi()?'Un prénom ou un texte ajouté après l’enregistrement est lu par la voix de l’appareil.':!L.length?'L’appareil n’a pas donné de voix française.':L.some(Voix.top)?'La plus naturelle est choisie d’office.':'Safari ne propose que les voix d’origine de l’appareil. Celles téléchargées dans les Réglages n’apparaissent pas ici.'};
// clé de la voix enregistrée : reçue par le lien (#voix=…) ou collée, gardée sur l'appareil, jamais sur le site
const cleVoix=async(k,neuf)=>{try{await Voix.charger(k);try{localStorage.setItem('piste-voix',k)}catch(e){}if(neuf){Voix.uri='moi';voice=Voix.on=true;vxSave()}return true}catch(e){return false}};
$('vkgo').onclick=async()=>{const m=/[\w-]{43}/.exec($('vk').value);const ok=m&&await cleVoix(m[0],true);$('vk').value='';vxView();if(ok)essai();else $('vinfo').textContent='Ce lien ne marche pas. Vérifie qu’il est complet.'};
const vxSave=()=>{cfg.vx={uri:Voix.uri,rate:Voix.rate,fun:Voix.fun};save()};
$('voice').onclick=$('vset').onclick=()=>{vxView();$('vd').showModal()};$('vok').onclick=()=>$('vd').close();
const essai=()=>Voix.dire(P.yams(8,'Full',true)+' '+P.case('',' ',25)+' '+P.tour(st?cur():cfg.prof[0]||'Max'),true);
$('von').onchange=e=>{voice=Voix.on=e.target.checked;save();if(st)render();if(voice)essai();else Voix.tais()};
$('vsel').onchange=e=>{Voix.uri=e.target.value;vxSave();essai()};$('vrate').onchange=e=>{Voix.rate=Math.max(.7,Math.min(1.4,+e.target.value||1));vxSave();essai()};$('vfun').onchange=e=>{Voix.fun=e.target.checked;vxSave()};$('vtry').onclick=essai;
try{speechSynthesis.addEventListener('voiceschanged',()=>$('vd').open&&vxView())}catch(e){}
const leave=()=>{const id=st.id;$('qd').close();st=null;hist=[];prop=pend=null;drop(id);save();render();scrollTo(0,0)};
$('quit').onclick=()=>{$('qt').textContent=st.over?'Partie terminée':'Quitter la partie ?';$('qe').textContent='';$('qd').showModal()};
$('qs').onclick=()=>{if(keepGame())leave();else $('qe').textContent='Enregistrement impossible : la mémoire de Safari est pleine ou bloquée.'};$('qn').onclick=leave;$('qc').onclick=()=>$('qd').close();
$('hand').onclick=()=>{if(st.over)return;if(st.tir&&!prop){prop={v:[1],held:[],edit:true};save();render();return}if(prop){const t=st.tir;okRoll();if(!t)fix=true;render();return}if(st.skip||(st.g==='10000'?st.dice:st.roll>=maxR())){$('msg').textContent='Fais d’abord ton choix.';return}pend=null;fix=true;act(()=>{st.roll++;st.note='';st.ev=[];const s=st.sel;setDice(st.dice||Array(want()).fill(1));if(st.g!=='10000')st.sel=s})};
$('vals').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const i=+b.dataset.d;
 if(prop){prop.v[i]=prop.v[i]%6+1;prop.edit=true;save();render();return}
 if(fix){act(()=>{st.dice[i]=st.dice[i]%6+1;if(st.g==='10000')st.sel=s10k(st.dice,st.R).idx});return}
 {const l=last;act(()=>{st.sel=st.sel.includes(i)?st.sel.filter(x=>x!==i):[...st.sel,i]});last=l}if(pend&&st.sel.length===pend.k)newRoll(pend.v,st.sel.map(i=>st.dice[i]))};
$('act').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const [a,x]=b.dataset.a.split(':');if(a==='fix'){fix=!fix;if(!fix)act(fx);render();return}if(a==='notir'){act(()=>{delete st.tir;st.note=st.pl[0]+' commence.'});return}if(a==='okroll'){okRoll();return}if(a==='noroll'){prop=null;save();render();return}if(a==='nop'){pend=null;armed=false;render();return}
 if(a==='again'){newGame(st.pl.slice());return}if(a==='re'){if(Rd.on||Rd.remote&&Lien.pair){reread=true;Rd.hist=[];Rd.say('Je relis…')}else $('hint').textContent='Démarre une caméra ou touche un dé pour le corriger.';return}
 if(a==='less'){act(()=>{st.roll--});return}if(fix){fix=false;act(fx);if(st.over||st.skip){render();return}}A[a](x)};
$('start').onclick=async()=>{if(Rd.on){Rd.stop();setTimeout(link);$('start').textContent='Caméra de cet appareil'}else if(await Rd.start())$('start').textContent='Arrêter la caméra';link()};
$('ph').onchange=e=>{$('start').textContent='Caméra de cet appareil';$('join').hidden=true;Rd.photo(e.target.files[0]);e.target.value=''};
$('tr').onclick=()=>{Rd.setTray(Rd.noTray);$('tr').textContent='Piste : '+(Rd.noTray?'non':'oui')};
$("zm").onclick=()=>{const z=Rd.zoom>=2?1:Rd.zoom+.5;Rd.setZoom(z);$('zm').textContent='Zoom ×'+String(z).replace('.',',')};
// --- iPhone relié ---
let code='';try{code=localStorage.getItem('piste-code')||''}catch(e){}if(!/^[A-Z2-9]{8}$/.test(code)){code=Lien.code();try{localStorage.setItem('piste-code',code)}catch(e){}}
const camUrl=new URL('camera.html',location.href).href.split('#')[0]+'#'+code;
{const q=qrcode(0,'M');q.addData(camUrl);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true,margin:2});$('qcode').textContent=code}
let duo=false;let was=false;const link=()=>{if(Lien.pair&&!was)backup();was=Lien.pair;const on=Lien.pair&&duo;$('ls').textContent=Lien.pair?'iPhone relié':Lien.ok?'iPhone non relié':'Connexion au relais…';$('ls').className=Lien.pair?'on':'';$('play').classList.toggle('duo',on);$('join').hidden=on||Rd.on||!$('still').hidden;if(!Lien.pair&&duo){duo=false;if(Rd.remote)Rd.say('iPhone déconnecté : garde sa page ouverte et l’écran allumé.')}};
Lien.onstate=link;Lien.onmsg=o=>{if(o.t==='r'){const d=o.d;if(d&&typeof d.id==='string'&&valid(d.st)&&!arch.some(a=>a.id===d.id)&&!jete.includes(d.id)&&(!st||st.id!==d.id)){arch=[...arch,{id:d.id,at:+d.at||0,st:d.st,tel:1}].sort((a,b)=>b.at-a.at).slice(0,30);PUT(KEY+'-parties',arch);if(!st)archView();else if(!hist.length)$('msg').textContent='Une partie sauvée sur l’iPhone a été retrouvée : « Quitter », puis « Reprendre ».'}return}
 if(o.t!=='f'||Rd.on)return;if(!duo){duo=true;$('still').hidden=true;Rd.hist=[];link()}if(st)Rd.feed(o)};
const tell=()=>Lien.send({t:'e',ids:[st&&st.id,...arch.map(a=>a.id),...jete].filter(Boolean),who:st&&!st.over?cur():'',msg:st?(st.over||$('msg').textContent):'',go:!!(st&&!st.over&&!st.dice&&!prop)});
setInterval(tell,2000);Lien.open(code,'jeu');link();
const wake=async()=>{try{if(!document.hidden)await navigator.wakeLock.request('screen')}catch(e){}};document.addEventListener('visibilitychange',wake);document.addEventListener('click',wake,{once:true});
{const d=GET(KEY,{});if(d.cfg&&NG[d.cfg.g]&&typeof d.cfg==='object'){cfg={...cfg,...d.cfg};delete cfg.pl;const ps=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.slice(0,14)))]:null;cfg.prof=ps(cfg.prof)||[];cfg.sel=(ps(cfg.sel)||[]).filter(x=>cfg.prof.includes(x)).slice(0,8);if(!cfg.rules||typeof cfg.rules!=='object')cfg.rules={10000:{dbl:cfg.dbl!==false,suite:cfg.s5===false?0:1500}};for(const g in NG)cfg.rules[g]=cleanR(g,cfg.rules[g])}if(d.voice!=null)voice=!!d.voice;Voix.on=voice;if(cfg.vx){Voix.uri=String(cfg.vx.uri||'');Voix.rate=Math.max(.7,Math.min(1.4,+cfg.vx.rate||1));Voix.fun=cfg.vx.fun!==false}
 if(valid(d.st)){d.st.id??=Date.now().toString(36);resume(d.st,d.hist,d.prop);if(!st.over)Rd.say('Partie reprise là où elle en était.')}render();save()}
{const m=/^#voix=([\w-]{43})$/.exec(location.hash);if(m)history.replaceState(null,'',location.pathname+location.search);const k=m?m[1]:GET2('piste-voix');if(k)cleVoix(k,!!m).then(ok=>{if(m)$(st?'msg':'plh').textContent=ok?'Voix enregistrée activée sur cet appareil.':'Le lien de la voix ne marche pas.'})}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
try{navigator.storage?.persist?.()}catch(e){}
}
