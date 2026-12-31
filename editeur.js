// Écran « Règles » : réglages du jeu et règles « si… alors… ». Travaille sur une copie, rendue par onok.
const Editeur={};
{const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),NOM={yams:'Yams',421:'421',10000:'10 000'};
 const IDEES={yams:[{name:'Petit',c:'le',a:10,e:'case',n:20},{name:'Double paire',c:'pairs',a:2,e:'case',n:20},{c:'k',a:3,b:1,first:true,e:'msg',txt:'Trois as : distribue un gage'}],
  421:[{name:'Six-six-cinq',c:'x',l:[6,6,5],e:'fig',n:4,f:'mid'},{c:'k',a:2,b:3,e:'tok',n:1},{c:'x',l:[4,2,1],first:true,e:'msg',txt:'421 d’entrée : tout le monde applaudit'}],
  10000:[{name:'Petite suite',c:'run',a:4,e:'combo',n:750},{name:'Cinq as',c:'k',a:5,b:1,e:'win'},{c:'k',a:3,b:2,e:'skip'}]};
 let g,R,opt,ed=null;const V={c:'k',a:3,b:0,l:[],e:'msg',n:10,txt:'',name:'',f:'mid',first:false};let D={...V};
 const num=(id,v,a,b,s,l)=>`<span class="stp"><button type="button" data-st="${id}" data-d="${-s}" aria-label="Moins : ${esc(l)}">−</button><input id="${id}" type="number" inputmode="numeric" value="${v}" min="${a}" max="${b}" step="any" aria-label="${esc(l)}"><button type="button" data-st="${id}" data-d="${s}" aria-label="Plus : ${esc(l)}">+</button></span>`;
 const sel=(id,o,v,l)=>`<select id="${id}" aria-label="${esc(l)}">${Object.entries(o).map(([k,t])=>`<option value="${k}" ${String(v)===k?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
 function form(){const n=DES[g],c=D.c,e=D.e,P=[];
  if(c==='k')P.push(num('fa',D.a,1,n,1,'Nombre de dés'),'dés',sel('fb',{0:'identiques',1:'1',2:'2',3:'3',4:'4',5:'5',6:'6'},D.b,'Valeur des dés'));
  else if(c==='x')P.push(`<span class="row" id="fl">${D.l.map((x,i)=>`<button type="button" class="mini" data-rm="${i}" aria-label="Retirer le ${x}">${x}</button>`).join('')||'<span class="soft">Ajoute les dés :</span>'}</span>`,D.l.length<n?`<span class="row">${[1,2,3,4,5,6].map(x=>`<button type="button" class="mini alt" data-ad="${x}" aria-label="Ajouter un ${x}">+${x}</button>`).join('')}</span>`:'');
  else if(c==='run'||c==='pairs')P.push(num('fa',D.a,c==='run'?2:1,c==='run'?n:n>>1,1,c==='run'?'Longueur de la suite':'Nombre de paires'));
  else if(c!=='even'&&c!=='odd')P.push(num('fa',D.a,1,n*6,1,'Total'));
  const E=[];if(NEEDN[e])E.push(num('fn',D.n,-20000,20000,g==='10000'?50:e==='case'||e==='pts'?5:1,'Valeur'));if(e==='case')E.push('<span class="soft">0 = total des dés</span>');if(e==='pts'||e==='tok')E.push('<span class="soft">négatif pour retirer</span>');if(e==='fig')E.push(sel('ff',FORCE,D.f,'Force'));
  if(e==='msg')E.push(`<input type="text" id="ft" maxlength="80" placeholder="Ex. : distribue un gage" value="${esc(D.txt)}" aria-label="Message">`);
  $('ef').innerHTML=`<div class="fl"><b>Si</b>${sel('fc',CONDS,c,'Condition')}${P.join(' ')}</div><label class="ck"><input type="checkbox" id="f1" ${D.first?'checked':''}>Seulement au premier lancer du tour</label><div class="fl"><b>Alors</b>${sel('fe',EFFS[g],e,'Effet')}${E.join(' ')}</div>
  <div class="fl"><b>Nom</b><input type="text" id="fm" maxlength="30" placeholder="Facultatif" value="${esc(D.name)}" aria-label="Nom de la règle"></div><p id="prev" class="soft"></p><div class="row"><button type="button" class="go" id="fok">${ed?'Enregistrer la règle':'Ajouter la règle'}</button>${ed?'<button type="button" id="fno">Annuler la modification</button>':''}</div>`;prev()}
 // fréquence sur tous les lancers possibles
 const freq=r=>{const n=DES[g],T=6**n;let k=0;for(let i=0;i<T;i++){const v=[];for(let j=0,x=i;j<n;j++){v.push(x%6+1);x=x/6|0}if(match(r,v))k++}return k/T};
 const prev=()=>{const r=cleanRule(g,D);$('prev').textContent=r&&(D.e!=='msg'||D.txt.trim())?phrase(r)+rare(r):D.c==='x'&&!D.l.length?'Choisis au moins un dé.':'Écris le message à afficher.';$('fok').disabled=!r||D.e==='msg'&&!D.txt.trim()};
 const rare=r=>{const f=freq(r);return f===0?' Impossible avec '+DES[g]+' dés.':(f>.5&&['skip','win','lose'].includes(r.e)?' Attention : elle se déclenche à presque chaque lancer et gâche la partie.':'')+(f>.95?' À presque chaque lancer.':f>=.4?` Environ ${Math.round(f*10)} lancers sur 10.`:` Environ 1 lancer sur ${Math.round(1/f).toLocaleString('fr-FR')}.`)};
 function list(){$('el').innerHTML=R.add.length?R.add.map((r,i)=>`<div class="sv"><label class="ck"><input type="checkbox" data-on="${i}" id="on${i}" ${r.on?'checked':''}><span>${r.name?'<b>'+esc(r.name)+'.</b> ':''}${esc(phrase(r))}</span></label><span class="row"><button type="button" data-ed="${i}">Modifier</button><button type="button" data-del="${i}">Supprimer</button></span></div>`).join(''):'<p class="soft">Aucune pour l’instant.</p>'}
 function all(){$('et').textContent='Règles du '+NOM[g];$('ei').textContent=opt.jeu?'Les changements valent à partir de maintenant. Les points déjà notés ne bougent pas.':'Elles serviront pour cette partie et les suivantes.';
  $('ep').innerHTML=PAR[g].map(([k,l,d,a,b,s,x])=>x&&opt.jeu?'':typeof d==='boolean'?`<label class="ck"><input type="checkbox" id="p_${k}" data-p="${k}" ${R[k]?'checked':''}>${esc(l)}</label>`:`<div class="pr"><span>${esc(l)}${R[k]!==d?` <small class="soft">(classique : ${d.toLocaleString('fr-FR')})</small>`:''}</span>${num('p_'+k,R[k],a,b,s,l)}</div>`).join('');
  $('ex').innerHTML=IDEES[g].map((r,i)=>`<button type="button" class="idee" data-id="${i}">${esc((r.name?r.name+' : ':'')+phrase(cleanRule(g,r)))}</button>`).join('');$('ek').hidden=!opt.jeu;list();form()}
 Editeur.open=(jeu,regles,o)=>{g=jeu;R=cleanR(g,JSON.parse(JSON.stringify(regles||{})));opt=o;ed=null;D={...V,a:Math.min(3,DES[g]),e:Object.keys(EFFS[g])[0],n:g==='421'?2:g==='yams'?20:500};document.body.classList.add('ed');$('keep').checked=true;all();scrollTo(0,0)};
 const close=()=>{document.body.classList.remove('ed');scrollTo(0,0)};
 $('eok').onclick=()=>{close();opt.onok(R,!opt.jeu||$('keep').checked)};$('eno').onclick=close;
 $('ecl').onclick=()=>{const a=R.add;R=cleanR(g,{add:a});all()};
 const setP=(k,v)=>{const p=PAR[g].find(p=>p[0]===k);R[k]=clamp(v,p[3],p[4])};
 $('edr').addEventListener('input',e=>{const t=e.target,i=t.id;if(i==='fn'||i==='fa'){D[i[1]]=+t.value||0;prev()}if(i==='ft'){D.txt=t.value;prev()}if(i==='fm')D.name=t.value});
 $('edr').addEventListener('change',e=>{const t=e.target,i=t.id;if(t.dataset.p){R[t.dataset.p]=t.checked;return}if(i.startsWith('p_')){setP(i.slice(2),t.value);all();return}if(t.dataset.on){R.add[+t.dataset.on].on=t.checked;return}
  if(i==='f1'){D.first=t.checked;prev()}if(i==='fc'){D.c=t.value;D.a=t.value==='ge'?DES[g]*4:t.value==='le'?DES[g]*2:t.value==='eq'?7:t.value==='pairs'?1:3;form()}if(i==='fe'){D.e=t.value;if(['tok','roll'].includes(D.e))D.n=1;form()}if(i==='fb'){D.b=+t.value;prev()}if(i==='ff'){D.f=t.value;prev()}});
 $('edr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.st){const n=$(d.st),v=clamp((+n.value||0)+ +d.d,+n.min,+n.max);n.value=v;if(d.st.startsWith('p_')){setP(d.st.slice(2),v)}else{D[d.st[1]]=v;prev()}return}
  if(d.ad){D.l=[...D.l,+d.ad];form()}else if(d.rm){D.l=D.l.filter((_,i)=>i!==+d.rm);form()}else if(d.del){R.add.splice(+d.del,1);ed=null;list();form()}else if(d.ed){const r=R.add[+d.ed];ed=r.id;D={...V,...r,l:r.l||[]};form();$('ef').scrollIntoView({block:'center'})}
  else if(d.id){D={...V,...IDEES[g][+d.id],l:IDEES[g][+d.id].l||[]};ed=null;form();$('ef').scrollIntoView({block:'center'})}else if(b.id==='fno'){ed=null;D={...V,e:Object.keys(EFFS[g])[0]};form()}
  else if(b.id==='fok'){const r=cleanRule(g,{...D,id:ed||undefined});if(!r)return;if(ed)R.add=R.add.map(x=>x.id===ed?{...r,on:x.on}:x);else R.add.push(r);ed=null;D={...V,e:Object.keys(EFFS[g])[0],n:g==='421'?2:g==='yams'?20:500};list();form();$('el').scrollIntoView({block:'center'})}});
}
