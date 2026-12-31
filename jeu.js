{const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),nf=n=>n.toLocaleString('fr-FR');
const F=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],KEY='piste-des';
const NG={yams:5,421:3,10000:5};let fix=false,st=null,hist=[],cfg={g:'yams',pl:['Joueur 1','Joueur 2'],dbl:true,s5:true},voice=true,armed=true,low=0,prev=null,reread=false,pend=null,prop=null;
const die=(n,i,sel,tag='button')=>`<${tag} class="die${sel?' sel':''}" ${tag==='button'?`data-d="${i}" aria-label="Dé ${i+1} : ${n}. Toucher pour changer"`:''}>${Array.from({length:9},(_,k)=>`<i class="${F[n-1].includes(k)?'p':''}"></i>`).join('')}</${tag}>`;
const speak=t=>{if(!voice)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';speechSynthesis.speak(u)}catch(e){}};
const GET=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},PUT=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let arch=GET(KEY+'-parties',[]);if(!Array.isArray(arch))arch=[];
// après chaque action : partie en cours, lancer à valider, 25 dernières étapes d'« Annuler », et 8 parties récentes
const save=()=>{const ok=PUT(KEY,{st,cfg,voice,prop,hist:hist.slice(-25),at:Date.now()});if(st&&st.id){arch=[{id:st.id,at:Date.now(),st},...arch.filter(a=>a.id!==st.id)].slice(0,8);PUT(KEY+'-parties',arch);backup()}return ok};
let bt=0;const backup=()=>{clearTimeout(bt);bt=setTimeout(()=>{if(st&&st.id)Lien.send({t:'s',d:{id:st.id,at:Date.now(),st}})},400)};
// une partie reçue ou relue n'est reprise que si elle a la bonne forme
const nums=a=>Array.isArray(a)&&a.every(x=>typeof x==='number'),valid=x=>{try{return !!x&&!!NG[x.g]&&Array.isArray(x.pl)&&x.pl.length>0&&x.pl.length<9&&x.pl.every(p=>typeof p==='string'&&p.length<40)&&(x.dice===null||nums(x.dice)&&x.dice.length<=NG[x.g]&&x.dice.every(d=>[1,2,3,4,5,6].includes(d)))&&nums(x.sel||[])&&typeof x.roll==='number'&&Number.isInteger(x.i)&&x.i>=0&&x.i<x.pl.length
 &&(x.g!=='yams'||Array.isArray(x.s)&&x.s.length===x.pl.length&&x.s.every(o=>Object.values(o).every(v=>typeof v==='number')))&&(x.g!=='421'||nums(x.tok)&&x.tok.length===x.pl.length&&nums(x.q)&&typeof x.pot==='number'&&Array.isArray(x.res)&&(!!x.over||Number.isInteger(x.q[x.qi])))&&(x.g!=='10000'||nums(x.tot)&&x.tot.length===x.pl.length&&typeof x.run==='number'&&typeof x.n==='number'&&!!x.o)}catch(e){return false}};
const act=f=>{hist.push(JSON.stringify(st));if(hist.length>80)hist.shift();f();save();render()};
const cur=()=>st.pl[st.q?st.q[st.qi]:st.i];
const maxR=()=>st.g==='yams'?3:st.g==='421'?st.max:1;
const want=()=>st.g==='10000'?st.n:NG[st.g];

function newGame(){const pl=cfg.pl.map((p,i)=>p.trim()||'Joueur '+(i+1)),n=pl.length;st={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),g:cfg.g,pl,i:0,dice:null,roll:0,over:null,note:'',sel:[]};hist=[];
 if(st.g==='yams')st.s=pl.map(()=>({}));
 if(st.g==='421')Object.assign(st,{pot:21,tok:pl.map(()=>0),ph:'charge',q:pl.map((_,i)=>i),qi:0,max:1,res:[],best:null});
 if(st.g==='10000')Object.assign(st,{tot:pl.map(()=>0),run:0,n:5,kept:[],o:{dbl:cfg.dbl,s5:cfg.s5!==false}});
 armed=true;prev=pend=prop=null;fix=false;save();render()}
function next(){prop=null;st.dice=null;st.roll=0;st.sel=[];armed=false;pend=null}
function setDice(v,held=[]){st.dice=v.concat(held).sort((a,b)=>b-a);if(st.g==='10000')st.sel=s10k(st.dice,st.o).idx;else{const h=held.slice();st.sel=[];st.dice.forEach((x,i)=>{const k=h.indexOf(x);if(k>=0){h.splice(k,1);st.sel.push(i)}})}}
// un lancer lu attend la validation du joueur (réglage « Valider les lancers »)
function gotRoll(v,held=[],before){if(cfg.ok===false){newRoll(v,held,before);return}prop={v:v.slice(),held,before};armed=false;low=0;save();render();speak(v.join(' '))}
const okRoll=()=>{const p=prop;prop=null;newRoll(p.v,p.held,p.before)};
const PRE=b=>{if(b==='pass'){st.note='';pass()}else if(b&&b.k){st.sel=b.k;go10()}};
function newRoll(v,held,before){act(()=>{PRE(before);st.roll++;st.note='';setDice(v,held)});armed=false;low=0;pend=null;announce()}
function announce(){const v=st.dice;if(st.g==='421')speak(h421(v).n.replace(/-/g,' '));else if(st.g==='10000'){const s=s10k(v,st.o);speak(s.p?s.p+' points':'Rien. Perdu.')}
 else{const b=[8,9,10,11,7,6].filter(i=>st.s[st.i][i]==null&&CATS[i][1](v)).sort((a,b)=>CATS[b][1](v)-CATS[a][1](v))[0];speak(v.join(' ')+(b!=null?'. '+CATS[b][0]:''))}}

// --- lecture caméra ---
// a privé des éléments de b, ou null si b n'est pas inclus dans a
const minus=(a,b)=>{a=a.slice();for(const x of b){const k=a.indexOf(x);if(k<0)return null;a.splice(k,1)}return a};
const pl=n=>n+' dé'+(n>1?'s':'');
Rd.onframe=D=>{if(!st||st.over)return;
 // avec une piste : elle doit se vider entre deux lancers ; sans piste : des dés doivent quitter le cadre
 if(Rd.tray?!D.length:D.length<want()){if(++low>=(Rd.tray?3:2)){armed=true;if(prop)okRoll()}}else low=0}; // ramasser les dés vaut validation

Rd.onread=(v,D,photo,out=[])=>{if(!st||st.over)return;const N=NG[st.g],m=v.length;
 if(reread){if(m!==(st.dice&&st.sel.length&&m<N?N-st.sel.length:st.dice?st.dice.length:want())){Rd.say(pl(m)+' dans la piste : le compte n’y est pas pour relire.');return}
  reread=false;prev=D;const h=st.dice&&m<st.dice.length?st.sel.map(i=>st.dice[i]):[];act(()=>{if(!st.dice)st.roll=1;setDice(v,h)});return}
 if(prop){const near=prev&&prev.length===m&&D.every(o=>prev.some(p=>Math.hypot(p.x-o.x,p.y-o.y)<o.side*.5));if(!near&&!photo&&!armed)Rd.say('Lancer à valider sur l’écran.');
  if(near&&!prop.edit&&v.slice().sort().join()!==prop.v.slice().sort().join()){prop.v=v.slice();save();render()}return}
 const same=prev&&D.every(o=>prev.some(p=>Math.hypot(p.x-o.x,p.y-o.y)<o.side*.35))&&!(pend&&m>prev.length);
 if(!photo&&(!armed||same)){if(!pend)Rd.say(st.dice?(st.roll<maxR()||st.g==='10000'?'Lu. Sors les dés gardés, relance les autres.':'Lu. À toi de choisir.'):'Vide la piste, puis lance.');return}
 if(!st.dice){if(m!==want()){Rd.say(pl(m)+' dans la piste, il en faut '+want()+'.'+(out.length?' '+pl(out.length)+' à côté.':''));return}prev=D;gotRoll(v);return}
 if(st.g==='10000'){const L=st.dice.length;
  if(!s10k(st.dice,st.o).p){if(m===N){prev=D;gotRoll(v,[],'pass')}else Rd.say('Tour perdu : au suivant, avec les '+N+' dés.');return}
  const full=st.sel.length===L&&m===N;let k=null;
  if(full)k=st.sel;else if(m<L){const o=out.length===N-m&&minus(out,st.kept),r=o&&o.length===L-m&&minus(st.dice,o);if(r&&s10k(o,st.o).idx.length===o.length){const h=o.slice();k=[];st.dice.forEach((x,i)=>{const q=h.indexOf(x);if(q>=0){h.splice(q,1);k.push(i)}})}else if(st.sel.length===L-m&&selScore().ok)k=st.sel}
  if(!k){Rd.say(pl(m)+' relancé'+(m>1?'s':'')+' : touche d’abord les '+pl(Math.max(1,L-m))+' que tu gardes.');return}
  prev=D;gotRoll(v,[],{k});return}
 if(st.roll>=maxR()){Rd.say('Plus de lancer : fais ton choix.');return}
 const k=N-m;prev=D;
 if(!k){gotRoll(v);return}
 if(out.length===k&&minus(st.dice,out)){gotRoll(v,out);return}
 if(st.sel.length===k){gotRoll(v,st.sel.map(i=>st.dice[i]));return}
 if(new Set(st.dice).size===1){gotRoll(v,st.dice.slice(0,k));return}
 pend={v,k};render();speak('Quels dés as-tu gardés ?')};
function go10(){const s=selScore();st.run+=s.p;const g=st.sel.map(i=>st.dice[i]),left=st.dice.length-st.sel.length;st.n=left||5;st.kept=left?st.kept.concat(g):[];st.note=left?`Garde ces dés hors de la piste et relance ${pl(left)}.`:'Main pleine ! Relance les 5 dés.';next()}

// --- actions ---
const A={
 cat(i){act(()=>{const p=st.i,s=st.s[p],v=CATS[i][1](st.dice);s[i]=v;st.note=`${st.pl[p]} : ${CATS[i][0]}, ${v} points.`;next();st.i=(p+1)%st.pl.length;
  if(st.s.every(x=>CATS.every((_,k)=>x[k]!=null))){const t=st.s.map(x=>yTot(x).t);end(t,Math.max(...t))}});after()},
 keep(){act(()=>{const h=h421(st.dice),me=st.q[st.qi];st.res.push({i:me,...h,k:st.dice.join('')});if(st.ph==='decharge'&&!st.best&&st.qi===0)st.max=st.roll;st.note=`${st.pl[me]} : ${h.n}.`;next();st.qi++;if(st.qi>=st.q.length)round()});after()},
 cont(){act(go10);after()},
 bank(){act(()=>{const p=st.run+selScore().p;st.tot[st.i]+=p;st.note=`${st.pl[st.i]} encaisse ${nf(p)}.`;pass()});after()},
 lost(){act(()=>{st.note=`${st.pl[st.i]} perd ${nf(st.run)} points.`;pass()});after()}};
const after=()=>{if(st.over)speak(st.over);else speak(st.note+' Au tour de '+cur())};
function end(t,b){const w=st.pl.filter((_,i)=>t[i]===b);st.over=w.length>1?'Égalité : '+w.join(' et ')+' !':w[0]+' gagne !'}
function pass(){next();st.run=0;st.n=5;st.kept=[];st.i=(st.i+1)%st.pl.length;if(st.i===0&&Math.max(...st.tot)>=10000)end(st.tot,Math.max(...st.tot))}
const selScore=()=>{const v=st.sel.map(i=>st.dice[i]),s=s10k(v,st.o);return{p:s.p,ok:v.length>0&&s.idx.length===v.length}};
function round(){const R=st.res,lo=Math.min(...R.map(r=>r.r)),hi=Math.max(...R.map(r=>r.r)),W=R.filter(r=>r.r===lo);
 if(!st.best){const b=R.find(r=>r.r===hi);st.best={t:b.t,n:b.n,i:lo===hi?null:b.i}}
 if(W.length>1){st.note=`Rampo entre ${W.map(r=>st.pl[r.i]).join(' et ')} : un seul lancer.`;st.q=W.map(r=>r.i);st.qi=0;st.max=1;st.res=[];return}
 if(st.best.i==null)st.best.i=R.find(r=>r.r===hi).i;
 const L=W[0].i,B=st.best;let n;
 if(st.ph==='charge'){n=Math.min(B.t,st.pot);st.pot-=n;st.tok[L]+=n;st.note=`${B.n} : ${st.pl[L]} prend ${n} jeton${n>1?'s':''}.`;if(!st.pot){st.ph='decharge';st.note+=' Pot vide, place à la décharge.'}}
 else{n=Math.min(B.t,st.tok[B.i]);st.tok[B.i]-=n;st.tok[L]+=n;st.note=`${B.n} : ${st.pl[B.i]} donne ${n} jeton${n>1?'s':''} à ${st.pl[L]}.`}
 if(st.ph==='decharge'&&st.tok.some(t=>t===21)){st.over=st.pl[st.tok.indexOf(21)]+' a les 21 jetons et perd la partie !';return}
 const N=st.pl.length;st.q=[];for(let k=0;k<N;k++){const j=(L+k)%N;if(st.ph==='charge'||st.tok[j]>0)st.q.push(j)}
 st.qi=0;st.res=[];st.best=null;st.max=st.ph==='charge'?1:3}

// --- affichage ---
const RULES={yams:'Trois lancers par tour. Bonus de 35 à partir de 63 points en haut. Brelan, carré et chance : total des 5 dés. Full 25, petite suite (4 dés) 30, grande suite 40, yams 50. Tu peux barrer une case à 0.',
421:'21 jetons. Charge : un seul lancer chacun, le plus faible prend au pot la valeur du meilleur coup. Décharge : trois lancers au plus, les suivants n’en font pas plus que le premier ; le meilleur donne ses jetons au plus faible. 421 = 10 jetons, trois as = 7, deux as = l’autre dé, brelan = sa valeur, suite = 2, le reste = 1. La nénette (2-2-1) est la plus faible. Égalité en bas : rampo. Celui qui finit avec les 21 jetons perd.',
10000:'As 100, cinq 50, brelan = 100 × la valeur, trois as 1 000, suite de 5 dés (1 à 5 ou 2 à 6) = 1 500. Il faut 500 points en un tour pour entrer. Aucun dé qui marque : le tour est perdu. Les 5 dés marquent : main pleine, tu peux relancer les 5. Quand quelqu’un atteint 10 000, on finit le tour de table et le plus haut gagne.'};
function render(){$('setup').hidden=!!st;$('play').hidden=!st;if(!st){setupView();if(Rd.on)Rd.stop();$('start').textContent='Caméra de cet appareil';return}
 Rd.want=want();Rd.max=NG[st.g];const g=st.g,v=st.dice;$('undo').disabled=!hist.length;$('voice').textContent='Voix : '+(voice?'oui':'non');$('voice').setAttribute('aria-pressed',voice);
 const m=maxR(),info=g==='10000'?`Tour : ${nf(st.run)} pts, ${st.n} dé${st.n>1?'s':''}`:g==='421'&&st.ph==='charge'||m===1?(st.best?'Rampo, un lancer':'Charge, un lancer'):`Lancer ${st.roll} sur ${m}`;
 $('who').innerHTML=st.over?`<b>${esc(st.over)}</b>`:`<b>${esc(cur())}</b><span>${info}</span>`;
 $('vals').innerHTML=prop?prop.v.map((n,i)=>die(n,i,0)).join('')+prop.held.map(n=>die(n,0,1,'span')).join(''):v&&!st.over?v.map((n,i)=>die(n,i,!fix&&st.sel.includes(i))).join(''):'';$('ok').setAttribute('aria-pressed',cfg.ok!==false);$('ok').textContent='Valider les lancers : '+(cfg.ok!==false?'oui':'non');
 let h='',msg=st.note;const btn=(a,t,c='',dis)=>`<button data-a="${a}" class="${c}" ${dis?'disabled':''}>${t}</button>`;
 if(st.over)h=btn('again','Rejouer','go');
 else if(v){if(g==='yams'){msg=st.roll<3?'Choisis une case, ou sors les dés gardés et relance les autres.':'Choisis une case.';const o=CATS.map((c,i)=>[i,c[0],c[1](v)]).filter(x=>st.s[st.i][x[0]]==null),b=Math.max(...o.map(x=>x[2]));h='<div class="opts">'+o.map(x=>btn('cat:'+x[0],`${x[1]} <b>${x[2]}</b>`,x[2]&&x[2]===b?'go':'')).join('')+'</div>'}
  if(g==='421'){const k=h421(v);msg=`${k.n}, ${k.t} jeton${k.t>1?'s':''}`;h='<div class="row">'+btn('keep',st.roll<m?'Je garde':'Valider','go')+'</div>'}
  if(g==='10000'){const a=s10k(v,st.o),s=selScore();if(!a.p){msg=st.run?`Rien ne marque : ${nf(st.run)} points perdus.`:'Rien ne marque.';h='<div class="row">'+btn('lost','Joueur suivant','go')+'</div>'}
   else{const t=st.run+s.p,left=v.length-st.sel.length;msg=s.ok?`${nf(s.p)} points gardés, ${nf(t)} dans le tour.`:'Un dé choisi ne marque pas.';const low=!st.tot[st.i]&&t<500;
    h='<div class="row">'+btn('cont',left?`Relancer ${left} dé${left>1?'s':''}`:'Main pleine : relancer 5','',!s.ok)+btn('bank',low?'500 pour entrer':`Encaisser ${nf(t)}`,'go',!s.ok||low)+'</div><p style="color:var(--soft);margin:8px 0 0">Touche un dé pour le garder ou non.</p>'}}
  h+='<div class="row" style="margin-top:8px">'+btn('re','Relire ces dés')+btn('fix',fix?'Fini de corriger':'Corriger un dé')+(g!=='10000'&&st.roll>1?btn('less','Compter un lancer de moins'):'')+'</div>'}
 if(pend&&v){msg=`${pl(pend.v.length)} relancé${pend.v.length>1?'s':''} (${pend.v.join(', ')}). Touche ${pend.k>1?'les '+pend.k+' dés que tu as gardés':'le dé que tu as gardé'}.`;h='<div class="row">'+btn('nop','Ignorer ce lancer')+'</div>'}
 if(fix&&v)msg='Touche un dé pour changer sa valeur.';
 if(prop){msg='Lancer lu. Touche un dé pour le corriger.';h='<div class="row">'+btn('okroll','Valider le lancer','go big')+btn('noroll','Ignorer')+'</div>'}
 $('msg').textContent=msg||(g==='421'||g==='yams'?'Vide la piste et lance les '+NG[g]+' dés.':'À toi de lancer.');$('act').innerHTML=h;$('rules').innerHTML='<p>'+RULES[g]+'</p>';score()}
function score(){const g=st.g;if(g==='yams'){const row=(n,f,c='')=>`<tr class="${c}"><td>${n}</td>${st.pl.map((_,i)=>`<td class="${i===st.i&&!st.over?'cur':''}">${f(i)}</td>`).join('')}</tr>`,T=st.s.map(yTot);
  const c=i=>row(CATS[i][0],p=>st.s[p][i]??'·');$('score').innerHTML='<div class="scroll"><table><tr><th></th>'+st.pl.map((p,i)=>`<th class="${i===st.i&&!st.over?'cur':''}">${esc(p)}</th>`).join('')+'</tr>'+row('Total',i=>T[i].t,'t')+[0,1,2,3,4,5].map(c).join('')+row('Bonus (63)',i=>T[i].b||T[i].u+'/63')+[6,7,8,9,10,11,12].map(c).join('')+'</table></div>'}
 else{const a=g==='421'?st.tok:st.tot,mx=g==='421'?21:10000,c=st.q?st.q[st.qi]:st.i;$('score').innerHTML=(g==='421'?`<p style="margin:0 0 8px">${st.ph==='charge'?'Charge, pot : '+st.pot+' jetons':'Décharge'}</p>`:'')+'<div class="tk">'+st.pl.map((p,i)=>`<div class="${i===c&&!st.over?'cur':''}"><span>${esc(p)}</span><u><i style="width:${Math.min(100,a[i]/mx*100)}%"></i></u><b>${nf(a[i])}</b></div>`).join('')+'</div>'
  +(g==='421'&&st.res.length?'<p>'+st.res.map(r=>esc(st.pl[r.i])+' : '+esc(r.n)).join('<br>')+'</p>':'')}}
const LAB={yams:'Yams',421:'421',10000:'10 000'};
function archView(){const L=arch.filter(a=>a&&valid(a.st));$('arch').hidden=!L.length;$('archl').innerHTML=L.map(a=>`<div class="sv"><div><b>${LAB[a.st.g]}</b> ${a.st.pl.map(esc).join(', ')}<br><small>${new Date(a.at).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${a.st.over?', terminée':''}${a.tel?', copie de l’iPhone':''}</small></div><button data-r="${esc(a.id)}">${a.st.over?'Revoir':'Reprendre'}</button></div>`).join('')}
function resume(x,h,p){st=x;st.sel??=[];st.kept??=[];hist=Array.isArray(h)?h.filter(t=>typeof t==='string'):[];prop=p&&nums(p.v)&&nums(p.held||[])?p:null;pend=null;fix=false;prev=null;
 armed=!st.dice&&!prop&&!hist.length&&!st.roll} // des dés déjà sur la piste ne comptent pas : il faut d'abord la vider
$('archl').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const a=arch.find(a=>String(a.id)===b.dataset.r);if(!a)return;resume(JSON.parse(JSON.stringify(a.st)));armed=false;save();render()};
function setupView(){archView();document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===cfg.g));$('opt10').hidden=cfg.g!=='10000';$('dbl').checked=cfg.dbl;$('s5').checked=cfg.s5!==false;
 $('pls').innerHTML=cfg.pl.map((p,i)=>`<div class="pl"><input type="text" id="p${i}" maxlength="14" value="${esc(p)}" aria-label="Nom du joueur ${i+1}">${cfg.pl.length>(cfg.g==='421'?2:1)?`<button data-x="${i}" aria-label="Retirer ${esc(p)}">Retirer</button>`:''}</div>`).join('');$('addp').hidden=cfg.pl.length>7}

// --- événements ---
$('games').onclick=e=>{const b=e.target.closest('[data-g]');if(b){cfg.g=b.dataset.g;if(cfg.g==='421'&&cfg.pl.length<2)cfg.pl.push('Joueur 2');save();setupView()}};
$('pls').oninput=e=>{cfg.pl[+e.target.id.slice(1)]=e.target.value;save()};$('pls').onclick=e=>{const b=e.target.closest('[data-x]');if(b){cfg.pl.splice(+b.dataset.x,1);save();setupView()}};
$('addp').onclick=()=>{cfg.pl.push('Joueur '+(cfg.pl.length+1));save();setupView()};$('dbl').onchange=e=>{cfg.dbl=e.target.checked;save()};$('s5').onchange=e=>{cfg.s5=e.target.checked;save()};
$('go').onclick=()=>{newGame();speak('C’est parti. '+cur()+' commence.')};
$('undo').onclick=()=>{if(hist.length){st=JSON.parse(hist.pop());armed=false;pend=prop=null;fix=false;save();render()}};
$('ok').onclick=()=>{cfg.ok=cfg.ok===false;save();render()};
$('voice').onclick=()=>{voice=!voice;save();render()};
let sure=0;$('quit').onclick=()=>{if(st.over||Date.now()-sure<4000){st=null;hist=[];prop=pend=null;$('quit').textContent='Nouvelle partie';save();render()}else{sure=Date.now();$('quit').textContent='Toucher encore (partie gardée)';setTimeout(()=>$('quit').textContent='Nouvelle partie',4000)}};
$('hand').onclick=()=>{if(st.over)return;if(prop){okRoll();fix=true;render();return}if(st.g==='10000'?st.dice:st.roll>=maxR()){$('msg').textContent='Fais d’abord ton choix.';return}pend=null;fix=true;act(()=>{st.roll++;st.note='';const s=st.sel;setDice(st.dice||Array(want()).fill(1));if(st.g!=='10000')st.sel=s})};
$('vals').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const i=+b.dataset.d;
 if(prop){prop.v[i]=prop.v[i]%6+1;prop.edit=true;save();render();return}
 if(fix){act(()=>{st.dice[i]=st.dice[i]%6+1;if(st.g==='10000')st.sel=s10k(st.dice,st.o).idx});return}
 act(()=>{st.sel=st.sel.includes(i)?st.sel.filter(x=>x!==i):[...st.sel,i]});if(pend&&st.sel.length===pend.k)newRoll(pend.v,st.sel.map(i=>st.dice[i]))};
$('act').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const [a,x]=b.dataset.a.split(':');if(a==='fix'){fix=!fix;render();return}if(a==='okroll'){okRoll();return}if(a==='noroll'){prop=null;save();render();return}if(a==='nop'){pend=null;armed=false;render();return}
 if(a==='again'){newGame();return}if(a==='re'){if(Rd.on||Rd.remote&&Lien.pair){reread=true;Rd.hist=[];Rd.say('Je relis…')}else $('hint').textContent='Démarre une caméra ou touche un dé pour le corriger.';return}
 if(a==='less'){act(()=>{st.roll--});return}fix=false;A[a](+x)};
$('start').onclick=async()=>{if(Rd.on){Rd.stop();setTimeout(link);$('start').textContent='Caméra de cet appareil'}else if(await Rd.start())$('start').textContent='Arrêter la caméra';link()};
$('ph').onchange=e=>{$('start').textContent='Caméra de cet appareil';$('join').hidden=true;Rd.photo(e.target.files[0]);e.target.value=''};
$('tr').onclick=()=>{Rd.setTray(Rd.noTray);$('tr').textContent='Piste : '+(Rd.noTray?'non':'oui')};
$("zm").onclick=()=>{const z=Rd.zoom>=2?1:Rd.zoom+.5;Rd.setZoom(z);$('zm').textContent='Zoom ×'+String(z).replace('.',',')};
// --- iPhone relié ---
let code='';try{code=localStorage.getItem('piste-code')||''}catch(e){}if(!/^[A-Z2-9]{8}$/.test(code)){code=Lien.code();try{localStorage.setItem('piste-code',code)}catch(e){}}
const camUrl=new URL('camera.html',location.href).href.split('#')[0]+'#'+code;
{const q=qrcode(0,'M');q.addData(camUrl);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true,margin:2});$('qcode').textContent=code}
let duo=false;let was=false;const link=()=>{if(Lien.pair&&!was)backup();was=Lien.pair;const on=Lien.pair&&duo;$('ls').textContent=Lien.pair?'iPhone relié':Lien.ok?'iPhone non relié':'Connexion au relais…';$('ls').className=Lien.pair?'on':'';$('play').classList.toggle('duo',on);$('join').hidden=on||Rd.on||!$('still').hidden;if(!Lien.pair&&duo){duo=false;if(Rd.remote)Rd.say('iPhone déconnecté : garde sa page ouverte et l’écran allumé.')}};
Lien.onstate=link;Lien.onmsg=o=>{if(o.t==='r'){const d=o.d;if(d&&typeof d.id==='string'&&valid(d.st)&&!arch.some(a=>a.id===d.id)){arch=[...arch,{id:d.id,at:+d.at||0,st:d.st,tel:1}].sort((a,b)=>b.at-a.at).slice(0,8);PUT(KEY+'-parties',arch);if(!st)archView();else if(!hist.length)$('msg').textContent='Une partie sauvée sur l’iPhone a été retrouvée : « Nouvelle partie », puis « Reprendre ».'}return}
 if(o.t!=='f'||Rd.on)return;if(!duo){duo=true;$('still').hidden=true;Rd.hist=[];link()}if(st)Rd.feed(o)};
const tell=()=>Lien.send({t:'e',ids:arch.map(a=>a.id),who:st&&!st.over?cur():'',msg:st?(st.over||$('msg').textContent):'',go:!!(st&&!st.over&&!st.dice&&!prop)});
setInterval(tell,2000);Lien.open(code,'jeu');link();
const wake=async()=>{try{if(!document.hidden)await navigator.wakeLock.request('screen')}catch(e){}};document.addEventListener('visibilitychange',wake);document.addEventListener('click',wake,{once:true});
{const d=GET(KEY,{});if(d.cfg&&NG[d.cfg.g]&&Array.isArray(d.cfg.pl))cfg=d.cfg;if(d.voice!=null)voice=d.voice;
 if(valid(d.st)&&!(d.st.g==='10000'&&!('s5' in d.st.o))){d.st.id??=Date.now().toString(36);resume(d.st,d.hist,d.prop);if(!st.over)Rd.say('Partie reprise là où elle en était.')}render();save()}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
try{navigator.storage?.persist?.()}catch(e){}
}
