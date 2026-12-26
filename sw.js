'use strict';
const CACHE='mecanismes-v1.3.0';
const FILES=['./','./exercicis/','./reptes/','./simuladors/','./index.html','./teoria/introduccio.html','./teoria/magnituds.html','./teoria/engranatges.html','./teoria/corretges.html','./teoria/compostes.html','./formulari.html','./assets/css/styles.css','./assets/css/laboratori.css','./assets/js/app.js','./assets/js/transmissio.mjs','./assets/js/progres.mjs','./data/preguntes.json','./assets/img/engranatges.svg','./assets/img/corretges.svg','./assets/img/tren.svg','./assets/img/composta.svg','./assets/img/icon-192.png','./assets/img/icon-512.png','./manifest.webmanifest','./assets/js/geometria.mjs','./assets/js/simulador.mjs','./simuladors/index.html','./simuladors/engranatges.html','./simuladors/tren.html','./simuladors/corretges.html','./simuladors/composta.html','./exercicis/index.html','./reptes/index.html','./assets/css/activitats.css','./assets/js/exercicis.mjs','./assets/js/practica.mjs','./assets/js/reptes.mjs','./assets/js/reptes-ui.mjs','./autoavaluacio/','./historial/','./quadern/','./autoavaluacio/index.html','./historial/index.html','./quadern/index.html','./assets/css/seguiment.css','./assets/js/seguiment.mjs','./assets/js/autoavaluacio.mjs','./assets/js/autoavaluacio-ui.mjs','./assets/js/historial-ui.mjs','./assets/js/quadern-ui.mjs'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mecanismes-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    if(request.mode==='navigate'){
      try{const response=await fetch(request,{cache:'no-cache'});if(response.ok){await cache.put(request,response.clone());return response;}}catch{}
    }
    const hit=await cache.match(request,{ignoreSearch:true});
    if(hit) return hit;
    try{return await fetch(request)}catch{if(request.mode==='navigate') return await cache.match('./index.html');return Response.error()}
  }));
});
