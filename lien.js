// Liaison iPhone <-> iPad : directe (WebRTC, via PeerJS pour se trouver), plus trois relais MQTT publics en secours.
// Tout part sur chaque voie ouverte ; les doublons sont écartés par numéro.
// Seuls circulent les valeurs et positions des dés, sous un code tiré au hasard. Jamais d'image.
const Lien={ok:false,pair:false,onmsg:null,onstate:null};
{const URLS=['wss://mqtt.eclipseprojects.io:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],sid=Math.random().toString(36).slice(2,8);let cl=[],n=0,seen={},last=0,me='',to='',peer=null,cons=[],tm=0;
 const st=()=>{const ok=cl.some(c=>c.connected)||!!(peer&&peer.open)||cons.some(c=>c.open),pair=ok&&Date.now()-last<7000;if(ok!==Lien.ok||pair!==Lien.pair){Lien.ok=ok;Lien.pair=pair;Lien.onstate&&Lien.onstate()}};
 const got=o=>{if(!o||typeof o!=='object'||typeof o.n!=='number'||o.n<=(seen[o.s]||0))return;seen[o.s]=o.n;last=Date.now();st();Lien.onmsg&&Lien.onmsg(o)};
 Lien.send=o=>{const m=JSON.stringify({...o,s:sid,n:++n});for(const c of cl)if(c.connected)c.publish(to,m,{qos:0});for(const c of cons)if(c.open)try{c.send(m)}catch(e){}};
 const parse=(t)=>{try{got(JSON.parse(t))}catch(e){}};
 const hold=c=>{cons.push(c);c.on('data',d=>typeof d==='string'&&parse(d));c.on('open',st);const off=()=>{cons=cons.filter(x=>x!==c);st()};c.on('close',off);c.on('error',off)};
 // liaison directe : l'iPad attend sous un nom dérivé du code, l'iPhone l'appelle
 const direct=(code,role)=>{if(typeof Peer==='undefined')return;const id='piste-des-'+code.toLowerCase();let P;const boot=()=>{P=peer=role==='jeu'?new Peer(id):new Peer();P.on('open',st);P.on('connection',hold);P.on('error',e=>{if(peer===P&&e.type!=='peer-unavailable'&&P.destroyed!==false){peer=null}st()})};boot();
  clearInterval(tm);let t=0;tm=setInterval(()=>{t++;if(!peer||P.destroyed){boot();return}if(P.disconnected){try{P.reconnect()}catch(e){peer=null}return}if(role==='cam'&&P.open&&!cons.some(c=>c.open)&&t%5===1){cons.forEach(c=>c.close());cons=[];hold(P.connect(id,{reliable:true,serialization:'raw'}))}},2500)};
 Lien.open=(code,role)=>{for(const c of cl)c.end(true);cons.forEach(c=>c.close());cons=[];if(peer)peer.destroy();peer=null;last=0;direct(code,role);const T='piste-des-v1/'+code+'/';to=T+role;me=T+(role==='cam'?'jeu':'cam');
  cl=URLS.map(u=>{const c=mqtt.connect(u,{reconnectPeriod:2500,connectTimeout:9000,keepalive:20,clean:true});c.on('connect',()=>{c.subscribe(me);st()});c.on('close',st);c.on('error',()=>{});
   c.on('message',(t,b)=>{if(t!==me)return;parse(b.toString())});return c})};
 Lien.voies=()=>({direct:cons.filter(c=>c.open).length,annuaire:!!(peer&&peer.open),relais:cl.filter(c=>c.connected).length});
 // affiché en bas de page pour comprendre une panne
 Lien.diag=()=>{const v=Lien.voies();return 'Liaison directe : '+(v.direct?'oui':v.annuaire?'prête':'non')+' · relais : '+v.relais+' sur '+URLS.length};
 setInterval(()=>{st();const d=document.getElementById('diag');if(d)d.textContent=Lien.diag()},1000);
 Lien.code=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return Array.from(r,x=>A[x%A.length]).join('')};
}
