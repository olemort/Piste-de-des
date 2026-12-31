// Voix : choisit la meilleure voix française de l'appareil et parle comme quelqu'un autour de la table.
const Voix={on:true,uri:'',rate:1,fun:true};
{const S=typeof speechSynthesis==='undefined'?null:speechSynthesis;
 // voix fantaisie ou très robotiques d'Apple, gardées en fin de liste
 const BOF=/\b(eddy|flo|grandma|grandpa|mamie|papi|reed|rocko|sandy|shelley|jacques)\b/i;
 const note=v=>(/premium/i.test(v.name+v.voiceURI)?50:0)+(/enhanced|améliorée|amelioree|natural|neural/i.test(v.name+v.voiceURI)?40:0)+(/siri/i.test(v.name+v.voiceURI)?35:0)+(/google/i.test(v.name)?15:0)+(/audrey|aurélie|aurelie|thomas|marie|amélie|amelie/i.test(v.name)?5:0)+(/^fr[-_]FR/i.test(v.lang)?10:0)-(BOF.test(v.name)?60:0)-(/compact/i.test(v.voiceURI)?3:0);
 Voix.liste=()=>S?S.getVoices().filter(v=>/^fr/i.test(v.lang)).filter((v,i,L)=>L.findIndex(w=>w.name===v.name&&w.lang===v.lang)===i).sort((a,b)=>note(b)-note(a)):[];
 Voix.choix=()=>{const L=Voix.liste();return L.find(v=>v.voiceURI===Voix.uri)||L[0]||null};
 Voix.top=v=>note(v)>=40;
 // un prénom sans voyelle s'épelle ; « 1 000 » se lit mille ; les tirets deviennent des pauses
 const net=t=>String(t).replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g,'$1').replace(/(\d)-(?=\d)/g,'$1, ').replace(/ : /g,', ').replace(/[«»]/g,'').replace(/\b[B-DF-HJ-NP-TV-XZ][b-df-hj-np-tv-xz]{1,3}\b/g,m=>m.toUpperCase().split('').join(' ')).replace(/\s+/g,' ').trim();
 let tm=0;Voix.dire=(t,force)=>{if(!S||!Voix.on&&!force||!t)return;try{const busy=S.speaking||S.pending;S.cancel();clearTimeout(tm);const go=()=>{const v=Voix.choix();
   // phrase par phrase : le ton monte et retombe à chaque fois
   for(const p of net(t).match(/[^.!?]+[.!?]*/g)||[]){const x=p.trim();if(!x)continue;const u=new SpeechSynthesisUtterance(x);u.lang=v?v.lang.replace('_','-'):'fr-FR';if(v)u.voice=v;const vif=/!$/.test(x),q=/\?$/.test(x);u.rate=Voix.rate*(vif?1.06:1);u.pitch=vif?1.12:q?1.06:1;S.speak(u)}};
  if(busy)tm=setTimeout(go,90);else go()}catch(e){}};
 // Safari n'autorise la voix qu'après un premier toucher
 addEventListener('pointerdown',()=>{try{if(S&&!S.speaking){const u=new SpeechSynthesisUtterance(' ');u.volume=0;S.speak(u)}}catch(e){}},{once:true});
 // --- phrases ---
 const vu={};const au=(k,L)=>{if(!Voix.fun)return L[0];let i;do i=Math.random()*L.length|0;while(L.length>1&&i===vu[k]);vu[k]=i;return L[i]};
 const MOT=['','un','deux','trois','quatre','cinq','six'],et=L=>L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0]||'';
 const des=v=>{const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const K=Object.keys(c).map(Number).sort((a,b)=>c[b]-c[a]||b-a);return c[K[0]]===1?et(K.sort((a,b)=>a-b)):et(K.map(x=>MOT[c[x]]+' '+(x===1?'as':x)))};
 const P=Voix.phrases={
  lu:v=>v.length===1?`${v[0]}.`:des(v)+'.',relu:v=>au('relu',['Relu, ','Je corrige, ','Ah, plutôt '])+des(v)+'.',
  tour:n=>au('tour',[`À toi, ${n}.`,`${n}, c'est à toi.`,`Au tour de ${n}.`,`Allez ${n}, à toi de jouer.`]),
  debut:(n,tir)=>tir?au('deb',[`Qui commence ? ${n}, lance un seul dé.`,`On tire au sort. ${n}, un seul dé.`]):au('deb2',[`C'est parti ! ${n} commence.`,`Allez, on y va ! À toi, ${n}.`]),
  yams:(k,nom,reste)=>k===11?au('y',['Yams ! Bravo !','Oh, un yams ! Incroyable !','Yams ! Mais quel lancer !']):k===10?au('gs',['Grande suite ! Bien joué.','Et une grande suite ! Magnifique.','Grande suite ! Joli.']):k===8?au('f',['Full ! Joli.','Un beau full !','Et ça fait un full !']):k===7?au('c',['Un carré ! Pas mal du tout.','Carré ! Bien joué.','Oh, un carré !']):k===9?au('ps',['Petite suite.','Une petite suite, c’est déjà ça.','Petite suite ! On tente la grande ?']):k===6?au('b',['Un brelan.','Brelan, c’est un bon début.','Un petit brelan.']):nom?`${nom} !`:reste?au('r',['Rien pour l’instant.','Bon, tu relances ?','Pas terrible. On relance ?','Il y a mieux à faire. Relance !']):au('r0',['Il faut choisir une case.','Bon, il va falloir en choisir une.','C’était le dernier. Choisis une case.']),
  q421:(h)=>h.n==='421'?au('q',['421 ! Magnifique !','Oh là là, 421 !','421 ! Rien à dire.']):h.nen?au('n',['Nénette ! Aïe.','Oh non, la nénette !','Nénette. Désolé.']):h.n==='Trois as'?au('ta',['Trois as ! Superbe.','Trois as ! Joli coup.']):h.t>=4?h.n+au('h',[' ! Pas mal.',' ! Bien joué.',' !']):h.t===1?au('un',['Un petit jeton.','Pas terrible.','Bof, rien de spécial.']):h.n+'.',
  d10:(p,run)=>p>=1000?au('g',[`${p} points ! Énorme !`,`${p} points d'un coup ! Bravo !`,`Oh, ${p} points !`]):p?au('p',[`${p} points.`,`${p} points. Tu continues ?`,`Et ${p} points.`,`${p} points de plus.`]):run?au('x',[`Aïe, perdu ! ${run} points envolés.`,`Oh non, rien du tout ! ${run} points perdus.`,`Perdu ! Fallait s'arrêter.`]):au('z',['Rien du tout. Dommage.','Raté !','Rien ne marque. Dommage.']),
  case:(n,c,p)=>p?au('ca',[`${p} points pour ${n}.`,`${c}, ${p} points pour ${n}.`,`Et ${p} points pour ${n}.`]):au('ba',[`${n} barre ${c}. Dommage !`,`Zéro en ${c}. Ça arrive !`,`Allez, on barre ${c}.`]),
  banque:(n,p)=>au('bk',[`${n} encaisse ${p} points.`,`${p} points pour ${n}. Sage décision.`,`${n} prend ses ${p} points.`]),
  fin:t=>/ gagne !/.test(t)?t+' '+au('w',['Félicitations !','Bravo, bien joué !','Quelle partie !']):t};
}
