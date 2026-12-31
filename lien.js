// Liaison iPhone <-> iPad par deux relais MQTT publics en parallèle : si l'un tombe, l'autre continue.
// Seuls circulent les valeurs et positions des dés, sous un code tiré au hasard. Jamais d'image.
const Lien={ok:false,pair:false,onmsg:null,onstate:null};
{const URLS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],sid=Math.random().toString(36).slice(2,8);let cl=[],n=0,seen={},last=0,me='',to='';
 const st=()=>{const ok=cl.some(c=>c.connected),pair=ok&&Date.now()-last<7000;if(ok!==Lien.ok||pair!==Lien.pair){Lien.ok=ok;Lien.pair=pair;Lien.onstate&&Lien.onstate()}};
 Lien.send=o=>{const m=JSON.stringify({...o,s:sid,n:++n});for(const c of cl)if(c.connected)c.publish(to,m,{qos:0})};
 Lien.open=(code,role)=>{for(const c of cl)c.end(true);last=0;const T='piste-des-v1/'+code+'/';to=T+role;me=T+(role==='cam'?'jeu':'cam');
  cl=URLS.map(u=>{const c=mqtt.connect(u,{reconnectPeriod:2500,connectTimeout:9000,keepalive:20,clean:true});c.on('connect',()=>{c.subscribe(me);st()});c.on('close',st);c.on('error',()=>{});
   c.on('message',(t,b)=>{if(t!==me)return;let o;try{o=JSON.parse(b.toString())}catch(e){return}if(!o||typeof o.n!=='number'||o.n<=(seen[o.s]||0))return;seen[o.s]=o.n;last=Date.now();st();Lien.onmsg&&Lien.onmsg(o)});return c})};
 setInterval(st,1000);
 Lien.code=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return Array.from(r,x=>A[x%A.length]).join('')};
}
