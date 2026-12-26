'use strict';
const VERSION='1.4.0';
const CACHE='mecanismes-v'+VERSION;
const FILES=['./index.html','./teoria/introduccio.html','./teoria/magnituds.html','./teoria/engranatges.html','./teoria/corretges.html','./teoria/compostes.html','./formulari.html','./assets/css/styles.css','./assets/css/laboratori.css','./assets/js/app.js','./assets/js/transmissio.mjs','./assets/js/progres.mjs','./data/preguntes.json','./assets/img/engranatges.svg','./assets/img/corretges.svg','./assets/img/tren.svg','./assets/img/composta.svg','./assets/img/icon-192.png','./assets/img/icon-512.png','./manifest.webmanifest','./assets/js/geometria.mjs','./assets/js/simulador.mjs','./simuladors/index.html','./simuladors/engranatges.html','./simuladors/tren.html','./simuladors/corretges.html','./simuladors/composta.html','./exercicis/index.html','./reptes/index.html','./assets/css/activitats.css','./assets/js/exercicis.mjs','./assets/js/practica.mjs','./assets/js/reptes.mjs','./assets/js/reptes-ui.mjs','./autoavaluacio/index.html','./historial/index.html','./quadern/index.html','./assets/css/seguiment.css','./assets/js/seguiment.mjs','./assets/js/autoavaluacio.mjs','./assets/js/autoavaluacio-ui.mjs','./assets/js/historial-ui.mjs','./assets/js/quadern-ui.mjs','./instal-lacio/index.html','./offline.html','./assets/js/pwa.js','./assets/css/pwa.css'];
// Només es gestiona l'àmbit del projecte. Cada versió és una instantània completa.
const scope=self.registration.scope;
const known=new Set(FILES.map(path=>new URL(path,scope).href));
const home=new URL('index.html',scope).href;
const unavailable=new URL('offline.html',scope).href;
function canonical(url){
 const u=new URL(url);if(!u.href.startsWith(scope))return null;
 u.search='';u.hash='';
 if(u.pathname.endsWith('/'))u.pathname+='index.html';
 return known.has(u.href)?u.href:null;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // addAll és una operació atòmica: una descàrrega fallida no substitueix la versió activa.
 await populate();
 // Si ja existeix una versió activa, esperem el consentiment o el tancament de les pestanyes.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^mecanismes-v\d/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
async function populate(){const cache=await caches.open(CACHE);await cache.addAll(FILES.map(path=>new Request(new URL(path,scope),{cache:'reload'})));}
async function health(){
 const cache=await caches.open(CACHE);
 const matches=await Promise.all([...known].map(path=>cache.match(path)));
 return {type:'CACHE_STATUS',version:VERSION,total:known.size,available:matches.filter(Boolean).length,complete:matches.every(Boolean)};
}
self.addEventListener('message',event=>{
 if(event.data?.type==='CACHE_STATUS'){
  event.waitUntil(health().then(status=>event.ports[0]?.postMessage(status)).catch(()=>event.ports[0]?.postMessage({type:'CACHE_STATUS',version:VERSION,total:known.size,available:0,complete:false})));
 }
 if(event.data?.type==='REPAIR_CACHE'){
  event.waitUntil((async()=>{
   try{
    // Evitem tornar a desar recursos d'una versió diferent sota el nom de l'antiga.
    const response=await fetch(new URL('sw.js',scope),{cache:'no-store'});
    if(!response.ok||!(await response.text()).includes("const VERSION='"+VERSION+"';"))throw new Error('Versió diferent o servidor no disponible');
    await populate();event.ports[0]?.postMessage(await health());
   }catch{event.ports[0]?.postMessage({type:'REPAIR_FAILED'});}
  })());
 }
 if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 event.respondWith((async()=>{
  const url=new URL(request.url);
  // Rutes sense barra final: manté la base correcta dels enllaços relatius.
  if(request.mode==='navigate'&&!url.pathname.endsWith('/')){
   const slash=new URL(url.href);slash.pathname+='/';
   if(canonical(slash.href))return Response.redirect(slash.href,302);
  }
  const key=canonical(request.url);
  if(key){
   const cache=await caches.open(CACHE),hit=await cache.match(key);
   if(hit)return hit;
  }
  // Errors HTTP reals es mantenen. No desem respostes dinàmiques ni barregem versions.
  try{return await fetch(request)}catch{
   if(request.mode==='navigate'){
    const cache=await caches.open(CACHE);
    if(await cache.match(unavailable))return Response.redirect(unavailable,302);
    if(await cache.match(home))return Response.redirect(home,302);
    // No redirigir indefinidament quan s'ha perdut tota la memòria cau.
    return new Response('No hi ha connexió ni còpia local. Torna a connectar-te i obre Mecanismes.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
   return Response.error();
  }
 })());
});
