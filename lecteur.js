// Caméra + lecture en continu. Rd.onread(valeurs, dés, photo, valeurs hors piste) quand les dés de la piste sont immobiles.
const Rd={on:false,remote:false,send:null,zoom:1,hist:[],tray:null,noTray:false,max:5,onread:null,onframe:null};
{const $=i=>document.getElementById(i),vid=$('vid'),ov=$('ov'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 const wk=Rd.noWorker?null:new Worker('lecture.js?v=12');
 let still=false,hint=null,n=0,miss=0,lastX=[];const say=Rd.say=t=>$('hint').textContent=t;
 const s=n=>n>1?'s':'',cap=D=>D.length>Rd.max?D.slice().sort((a,b)=>(b.v?1:0)-(a.v?1:0)||b.q-a.q).slice(0,Rd.max):D;
 const near=(o,f)=>f.find(p=>Math.hypot(p.x-o.x,p.y-o.y)<o.side*.3);
 if(wk)wk.onmessage=e=>{const R=e.data;if(!Rd.on&&!still)return;
  // la piste reste calée ; une main qui passe ne la déplace pas
  if(R.fresh!==false){const T=R.tray,O=Rd.tray;if(still||!O)Rd.tray=T;else if(T&&polyA(T.poly)>polyA(O.poly)*.93){Rd.tray=T;miss=0}else if(++miss>3){Rd.tray=T;miss=0}}
  const D=cap(R.in),X=lastX=R.out?R.out.slice(0,Rd.max):lastX;draw(D,X);
  if(Rd.send){Rd.send(D,X);setTimeout(tick,30);return}
  if(still){still=false;const v=D.map(o=>o.v);if(!D.length)say(Rd.tray?'Piste vue, mais aucun dé dedans.':'Aucun dé trouvé. Cadre de plus près.');else if(v.includes(0))say('Dé illisible (« ? »). Reprends la photo bien au-dessus.');else{say('Photo lue.');Rd.onread&&Rd.onread(v,D,true,X.map(o=>o.v))}return}
  live(D,X);setTimeout(tick,30)};
 // D : dés dans la piste, X : dés à côté
 function live(D,X){
  const H=Rd.hist;H.push({D,X});if(H.length>5)H.shift();const dit=Rd.onframe&&Rd.onframe(D);
  const same=H.length===5&&D.length&&H.every(f=>f.D.length===D.length&&D.every(o=>near(o,f.D)));
  if(dit===true);else if(!D.length)say(Rd.tray?'Piste vide : lance.':Rd.noTray?'Lance les dés dans le cadre.':'Piste non repérée : touche son fond dans l’image.');else if(!same)say('Ça bouge…');
  else{const v=D.map(o=>{const c={};for(const f of H){const p=near(o,f.D);if(p.v)c[p.v]=(c[p.v]||0)+1}const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return b&&b[1]>=3?+b[0]:0});
   if(v.includes(0))say('Un dé est illisible (« ? ») : décale-le un peu.');
   else{const c={};for(const f of H){const k=f.X.map(o=>o.v).sort().join('');c[k]=(c[k]||0)+1}const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
    say(D.length+' dé'+s(D.length)+' dans la piste'+(b[0]?', '+b[0].length+' à côté.':'.'));Rd.onread&&Rd.onread(v,D,false,b[1]>=3?[...b[0]].map(Number):[])}}}
 // mesures reçues de l'iPhone
 Rd.feed=o=>{const f=a=>(Array.isArray(a)?a:[]).slice(0,8).map(q=>({x:+q[0]||0,y:+q[1]||0,side:+q[2]||.05,ang:+q[3]||0,v:[1,2,3,4,5,6].includes(q[4])?q[4]:0,q:+q[5]||0}));
  if(Array.isArray(o.p)&&o.p.length>2)Rd.tray={poly:o.p.map(q=>[+q[0]||0,+q[1]||0]),felt:(Array.isArray(o.c)?o.c:[40,95,45]).map(x=>+x|0)};else if(o.p===null)Rd.tray=null;
  Rd.remote=true;const D=cap(f(o.i)),X=f(o.o).slice(0,Rd.max);board(D,X);live(D,X)};
 const polyA=p=>{let a=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});return Math.abs(a)/2};
 // la piste redessinée sur l'iPad
 function board(D,X){const dp=devicePixelRatio||1,k=ov.width=ov.height=Math.round(ov.clientWidth*dp)||640,g=ov.getContext('2d'),T=Rd.tray;
  // recadrer sur la piste et les dés
  const P=(T?T.poly:[[0,0],[1,1]]).concat(X.map(o=>[o.x-o.side,o.y-o.side]),X.map(o=>[o.x+o.side,o.y+o.side])),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0,.2)*1.1,ox=(x0+Math.max(...xs)-w)/2,oy=(y0+Math.max(...ys)-w)/2,m=(x,y)=>[(x-ox)/w*k,(y-oy)/w*k];
  if(T){g.beginPath();T.poly.forEach((p,i)=>g[i?'lineTo':'moveTo'](...m(...p)));g.closePath();g.lineJoin='round';g.lineWidth=k*.05;g.strokeStyle='#2f0610';g.stroke();g.fillStyle='rgb('+T.felt.join()+')';g.fill()}
  const F=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  for(const [L,a] of [[X,.6],[D,1]])for(const o of L){const s=o.side/w*k,[x,y]=m(o.x,o.y);g.save();g.translate(x,y);g.rotate(o.ang*Math.PI/180);g.globalAlpha=a;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.roundRect(-s/2+s*.08,-s/2+s*.1,s,s,s*.2);g.fill();g.fillStyle=o.v?'#fff6e6':'#cbb8a6';g.beginPath();g.roundRect(-s/2,-s/2,s,s,s*.2);g.fill();g.fillStyle='#2a0710';
   if(o.v)for(const i of F[o.v-1]){g.beginPath();g.arc((i%3-1)*s*.27,((i/3|0)-1)*s*.27,s*(o.v===1?.13:.095),0,7);g.fill()}else{g.font='800 '+s*.6+'px Gabarito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',0,0)}g.restore()}}
 function draw(D,X){const dp=devicePixelRatio||1,k=ov.width=ov.height=Math.round(ov.clientWidth*dp)||640,g=ov.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  if(Rd.tray){g.lineWidth=3*dp;g.strokeStyle='#fff6e6';g.setLineDash([10*dp,7*dp]);g.beginPath();Rd.tray.poly.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*k,p[1]*k));g.closePath();g.stroke();g.setLineDash([])}
  for(const [L,col] of [[X,'#fff6e6'],[D,'#ffd23f']])for(const o of L){const r=o.side*k*.6;g.save();g.translate(o.x*k,o.y*k);g.rotate(o.ang*Math.PI/180);g.lineWidth=2.5*dp;g.strokeStyle=o.v?col:'#fff';g.strokeRect(-r,-r,2*r,2*r);g.restore();
   const R=Math.max(12*dp,o.side*k*.34),bx=Math.min(k-R,o.x*k+o.side*k*.7),by=Math.max(R,o.y*k-o.side*k*.7);g.fillStyle=o.v?col:'#fff';g.beginPath();g.arc(bx,by,R,0,7);g.fill();g.fillStyle='#2a0710';g.font='800 '+R*1.3+'px Gabarito,sans-serif';g.fillText(o.v||'?',bx,by+R*.06)}}
 function send(src,w,h){const c=Math.min(w,h)/Rd.zoom,W=Math.min(1080,Math.round(c));if(cv.width!==W)cv.width=cv.height=W;cx.drawImage(src,(w-c)/2,(h-c)/2,c,c,0,0,W,W);const d=cx.getImageData(0,0,W,W).data;
  const fresh=still||!Rd.tray||n++%4===0;wk.postMessage({b:d.buffer,W,o:{noTray:Rd.noTray,hint,lock:fresh||Rd.noTray?null:Rd.tray,outside:still||n%3===1}},[d.buffer])}
 function tick(){if(!Rd.on)return;if(vid.videoWidth&&!document.hidden)send(vid,vid.videoWidth,vid.videoHeight);else setTimeout(tick,300)}
 Rd.reset=()=>{Rd.hist=[];Rd.tray=null;miss=0};
 // toucher l'image : « le fond de la piste, c'est cette couleur »
 $('stage').onclick=e=>{if(Rd.remote||Rd.noWorker||!cv.width||Rd.noTray)return;const b=$('stage').getBoundingClientRect(),W=cv.width,x=Math.max(4,Math.min(W-13,(e.clientX-b.left)/b.width*W|0)),y=Math.max(4,Math.min(W-13,(e.clientY-b.top)/b.height*W|0)),p=cx.getImageData(x-4,y-4,9,9).data,c=[0,1,2].map(k=>{const a=[];for(let i=k;i<p.length;i+=4)a.push(p[i]);return a.sort((m,n)=>m-n)[40]});
  hint=c;Rd.reset();say('Piste recalée sur la couleur touchée.');if(!Rd.on&&!$('still').hidden)Rd.again()};
 Rd.setZoom=z=>{Rd.zoom=z;Rd.reset();vid.style.transform=$('still').style.transform='scale('+z+')'};
 Rd.setTray=on=>{Rd.noTray=!on;hint=null;Rd.reset()};
 Rd.start=async()=>{Rd.remote=false;try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}});vid.srcObject=st;await vid.play();$('still').hidden=true;Rd.on=true;Rd.reset();$('stage').classList.add('live');try{Rd.wake=await navigator.wakeLock.request('screen')}catch(e){}tick();return true}
  catch(e){say(e.name==='NotFoundError'?'Pas de caméra trouvée : utilise « Photo ».':'Caméra refusée ici. Ouvre le lien dans Safari ou Chrome (pas dans l’appli Claude), ou utilise « Photo ».');return false}};
 Rd.stop=()=>{Rd.on=false;vid.srcObject&&vid.srcObject.getTracks().forEach(t=>t.stop());vid.srcObject=null;$('stage').classList.remove('live');ov.width=ov.width};
 Rd.again=()=>{const im=$('still');still=true;send(im,im.naturalWidth,im.naturalHeight)};
 Rd.photo=async f=>{if(!f)return;Rd.stop();Rd.remote=false;const im=$('still');im.src=URL.createObjectURL(f);try{await im.decode()}catch(e){say('Photo illisible.');return}im.hidden=false;im.style.transform='scale('+Rd.zoom+')';say('Lecture…');Rd.again()};
}
