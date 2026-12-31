// Voix : choisit la meilleure voix française de l'appareil et parle comme quelqu'un autour de la table.
const Voix={on:true,uri:'',rate:1,fun:true};
{const S=typeof speechSynthesis==='undefined'?null:speechSynthesis;
 // voix fantaisie ou très robotiques d'Apple, gardées en fin de liste
 const BOF=/\b(eddy|flo|grandma|grandpa|mamie|papi|reed|rocko|sandy|shelley|jacques)\b/i;
 const note=v=>(/premium/i.test(v.name+v.voiceURI)?50:0)+(/enhanced|améliorée|amelioree|natural|neural/i.test(v.name+v.voiceURI)?40:0)+(/siri/i.test(v.name+v.voiceURI)?35:0)+(/google/i.test(v.name)?15:0)+(/audrey|aurélie|aurelie|thomas|marie|amélie|amelie/i.test(v.name)?5:0)+(/^fr[-_]FR/i.test(v.lang)?10:0)-(BOF.test(v.name)?60:0)-(/compact/i.test(v.voiceURI)?3:0);
 Voix.liste=()=>S?S.getVoices().filter(v=>/^fr/i.test(v.lang)).filter((v,i,L)=>L.findIndex(w=>w.name===v.name&&w.lang===v.lang)===i).sort((a,b)=>note(b)-note(a)):[];
 Voix.choix=()=>{const L=Voix.liste();return L.find(v=>v.voiceURI===Voix.uri)||L[0]||null};
 Voix.top=v=>note(v)>=40;
 // --- voix enregistrée : extraits réels, chiffrés sur le site, lus seulement avec la clé
 let ctx=null,clips=null,dic=null,jeu=[],fin=0;Voix.moi=()=>Voix.uri==='moi'&&!!clips;Voix.prete=()=>!!clips;
 const cle=t=>String(t).toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
 Voix.charger=async(k,url)=>{if(!/^[\w-]{43}$/.test(k))throw Error('clé');const b64=k.replace(/-/g,'+').replace(/_/g,'/')+'=',raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),R=await fetch(url||'voix.bin?v=1');if(!R.ok)throw Error('fichier');const f=new Uint8Array(await R.arrayBuffer()),K=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),d=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:f.slice(0,12)},K,f.slice(12)));
  const n=new DataView(d.buffer).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(d.subarray(4,4+n))),o=4+n,T=new Float32Array(256);for(let i=0;i<256;i++){const m=i/127.5-1;T[i]=Math.sign(m)*(Math.pow(256,Math.abs(m))-1)/255}
  dic={};for(const c in J.c)dic[cle(c)]=J.c[c];clips={sr:J.sr,d:d.subarray(o),T};return Object.keys(dic).length};
 const ouvre=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume();return ctx};
 const tampon=k=>{const [o,n]=dic[k],b=ctx.createBuffer(1,n,clips.sr),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=clips.T[clips.d[o+i]];return b};
 // une phrase -> suite d'extraits (les plus longs d'abord), ou null s'il en manque un
 Voix.plan=p=>{const w=cle(p).split(' ').filter(Boolean),L=[];let i=0;while(i<w.length){let j=Math.min(w.length,i+9),ok=false;for(;j>i;j--){const k=w.slice(i,j).join(' ');if(dic[k]){L.push(k);i=j;ok=true;break}}if(ok)continue;
   if(/^\d+$/.test(w[i])&&/^points?$/.test(w[i+1]||'')){const n=+w[i],m=Math.floor(n/1000)*1000,s=n%1000;if(dic[n+' points']){L.push(n+' points')}else if(m&&dic[m]&&(!s||dic[s+' points']))L.push(String(m),s?s+' points':'points');else return null;i+=2;continue}return null}return L};
 const stop=()=>{for(const n of jeu)try{n.stop()}catch(e){}jeu=[];fin=0};
 Voix.suite=t=>{const F=net0(t).match(/[^.!?]+[.!?]*/g)||[];
  // phrases entières d'abord : « Full ! Joli » est un seul extrait
  let i=0;const suite=[];while(i<F.length){let j=Math.min(F.length,i+3),L=null;for(;j>i;j--){const x=F.slice(i,j).join(' '),k=cle(x);if(dic[k]){L=[k];break}if(j===i+1){L=Voix.plan(x);break}}if(j===i)j=i+1;suite.push(L&&L.length?L:F.slice(i,j).join(' '));i=j}return suite};
 const joue=t=>{const suite=Voix.suite(t);ouvre();stop();let q=ctx.currentTime+.05;
  const suis=n=>{for(;n<suite.length;n++){const L=suite[n];if(typeof L==='string'){if(!cle(L))continue;const d=Math.max(0,(q-ctx.currentTime)*1000);tm=setTimeout(()=>synth(L,()=>{q=ctx.currentTime+.05;suis(n+1)}),d);return}
    L.forEach((k,z)=>{const s=ctx.createBufferSource();s.buffer=tampon(k);s.connect(ctx.destination);s.start(q);jeu.push(s);q+=s.buffer.duration+(z<L.length-1?-.03:.13)})}};suis(0);fin=q};
 const net0=t=>String(t).replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g,'$1').replace(/ : /g,', ');
 // un prénom sans voyelle s'épelle ; « 1 000 » se lit mille ; les tirets deviennent des pauses
 const net=t=>String(t).replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g,'$1').replace(/(\d)-(?=\d)/g,'$1, ').replace(/ : /g,', ').replace(/[«»]/g,'').replace(/\b[B-DF-HJ-NP-TV-XZ][b-df-hj-np-tv-xz]{1,3}\b/g,m=>m.toUpperCase().split('').join(' ')).replace(/\s+/g,' ').trim();
 let tm=0;const synth=(t,apres)=>{if(!S){apres&&apres();return}const v=Voix.liste()[0],u=new SpeechSynthesisUtterance(net(t));u.lang='fr-FR';if(v)u.voice=v;u.rate=Voix.rate;u.onend=u.onerror=()=>{u.onend=u.onerror=null;apres&&apres()};S.speak(u)};
 Voix.tais=()=>{clearTimeout(tm);try{stop();S&&S.cancel()}catch(e){}};
 Voix.dire=(t,force)=>{if(!Voix.on&&!force||!t)return;clearTimeout(tm);if(Voix.moi()){try{S&&S.cancel();joue(t)}catch(e){}return}if(!S)return;try{stop();const busy=S.speaking||S.pending;S.cancel();clearTimeout(tm);const go=()=>{const v=Voix.choix();
   // phrase par phrase : le ton monte et retombe à chaque fois
   for(const p of net(t).match(/[^.!?]+[.!?]*/g)||[]){const x=p.trim();if(!x)continue;const u=new SpeechSynthesisUtterance(x);u.lang=v?v.lang.replace('_','-'):'fr-FR';if(v)u.voice=v;const vif=/!$/.test(x),q=/\?$/.test(x);u.rate=Voix.rate*(vif?1.06:1);u.pitch=vif?1.12:q?1.06:1;S.speak(u)}};
  if(busy)tm=setTimeout(go,90);else go()}catch(e){}};
 // Safari n'autorise la voix qu'après un premier toucher
 addEventListener('pointerdown',()=>{if(clips)try{ouvre()}catch(e){}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})});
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
 // mêmes annonces, écrites avec ce qui a été enregistré
 const un=v=>{const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const K=Object.keys(c).map(Number).sort((a,b)=>c[b]-c[a]||b-a).map(x=>MOT[c[x]]+' '+(x===1?'as':x));return et(K)+'.'};
 const M={lu:un,relu:v=>'Relu. Je corrige. '+un(v),
  tour:n=>au('mt',[`À toi, ${n}.`,`À toi, ${n}.`,`${n} ! Allez, à toi de jouer.`]),
  debut:(n,tir)=>tir?`Qui commence ? À toi, ${n}. Lance un seul dé.`:`C'est parti ! À toi, ${n}.`,
  yams:(k,nom,reste)=>k===11?au('my',['Oh, un yams ! Incroyable !','Yams ! Mais quel lancer !']):k===10?'Grande suite ! Magnifique.':k===8?'Full ! Joli.':k===7?'Un carré ! Pas mal du tout.':k===9?au('mp',reste?['Petite suite. On tente la grande ?','Suite ! Pas mal !']:['Suite ! Pas mal !','Suite ! Bien joué !']):k===6?au('mb',['Un petit brelan.','Brelan ! Pas mal !']):nom?au('mn',['Bien joué !','Pas mal !']):reste?au('mr',['Rien pour l’instant.','Pas terrible. On relance ?']):'C’était le dernier. Choisis une case.',
  q421:h=>h.n==='421'?'421 ! Magnifique !':h.nen?'Nénette ! Aïe.':h.n==='Trois as'?'Trois as ! Superbe.':/^Suite/.test(h.n)?'Suite !':/^Brelan/.test(h.n)?au('mz',['Brelan ! Bien joué !','Brelan ! Pas mal !']):h.t>=4?au('mh',['Bien joué !','Pas mal !','Oh là là !']):h.t===1?au('mu',['Bof, rien de spécial.','Raté !']):'Pas mal !',
  d10:(p,run)=>p>=1000?au('mg',[`Énorme ! ${p} points.`,`Oh là là ! ${p} points.`]):p?au('md',[`${p} points.`,`${p} points. Tu continues ?`]):run?au('mx',['Aïe, perdu !','Aïe, perdu ! Fallait s’arrêter.']):au('m0',['Rien du tout. Dommage.','Raté !']),
  case:(n,c,p)=>p?`${p} points.`+(p>=40?' Bravo, bien joué !':''):'Allez, on barre. Dommage !',
  banque:(n,p)=>au('mk',[`${p} points. Sage décision.`,`${p} points.`]),
  prend:(n,k)=>`${n} prend ${k} jeton${k>1?'s':''}.`,vide:()=>' Pot vide, place à la décharge !',rampo:()=>'Rampo. Un seul lancer.',
  tire:t=>{const w=/(\S+) commence !$/.exec(t);return w?`${w[1]} commence !`:/Égalité/.test(t)?'Égalité ! Vous relancez.':''},
  garde:()=>'Garde tes dés, relance les autres.',quels:()=>'Quels dés tu as gardés ?',pleine:()=>'Main pleine ! Relance les 5 dés.',
  fin:t=>{let m;if(m=/^(\S+) gagne !/.exec(t))return `${m[1]} gagne ! Et c'est gagné ! Félicitations ! `+au('mw',['Quelle partie !','On remet ça ?']);if(m=/^(\S+) .*perd la partie/.exec(t))return `${m[1]} ! Et c'est perdu ! On remet ça ?`;return t}};
 Object.assign(P,{prend:(n,k)=>`${n} prend ${k} jeton${k>1?'s':''}.`,vide:()=>' Pot vide, place à la décharge.',rampo:()=>'Rampo ! Un seul lancer.',tire:t=>t,garde:t=>t,quels:()=>'Quels dés as-tu gardés ?',pleine:t=>t});
 for(const k in P){const a=P[k];P[k]=(...x)=>(Voix.moi()&&M[k]?M[k]:a)(...x)}
}
