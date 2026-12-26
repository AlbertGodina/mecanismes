'use strict';
(() => {
 const $=s=>document.querySelector(s),root=document.documentElement;
 const theme=window.matchMedia('(prefers-color-scheme: dark)'),toggle=$('#theme-toggle');
 const dark=()=>root.dataset.theme?root.dataset.theme==='dark':theme.matches;
 const updateTheme=()=>{if(toggle){toggle.querySelector('#theme-label').textContent=dark()?'Mode clar':'Mode fosc';toggle.setAttribute('aria-pressed',String(dark()))}};
 toggle?.addEventListener('click',()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('mecanismes:tema',root.dataset.theme)}catch{}updateTheme()});
 theme.addEventListener?.('change',updateTheme);updateTheme();
 const script=document.currentScript.src,base=new URL('../../',script);
 const status=$('#offline-status'),diag=$('#pwa-estat'),version=$('#pwa-versio'),resources=$('#pwa-recursos'),connection=$('#pwa-connexio');
 const repair=$('#pwa-repara'),update=$('#pwa-actualitza'),check=$('#pwa-comprova'),install=$('#pwa-installa'),persistent=$('#pwa-persistencia'),persistBtn=$('#pwa-demanar-persistencia');
 const footerUpdate=document.createElement('a');footerUpdate.href=new URL('instal-lacio/index.html',base).href;footerUpdate.textContent='Instal·lació i actualitzacions';status?.after(footerUpdate);
 let registration=null,installPrompt=null,requestedUpdate=false,started=false,token=0,lastCheck=0,changed=false;
 const setStatus=s=>{if(status)status.textContent=s;if(diag)diag.textContent=s};
 const showUpdate=()=>{const waiting=!!registration?.waiting;if(update){update.hidden=!waiting&&!changed;update.textContent=waiting?'Aplica l’actualització':'Recarrega la pàgina';}if(waiting&&!changed)setStatus('Nova versió disponible · actualitza quan acabis l’activitat');return waiting;};
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 function installState(){
  if(install){install.hidden=!installPrompt||standalone();}
  const t=$('#pwa-mode');if(t)t.textContent=standalone()?'Aplicació instal·lada (mode independent)':'Web al navegador';
 }
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installState()});
 window.addEventListener('appinstalled',()=>{installPrompt=null;installState()});
 // No interceptem el botó natiu quan el navegador no ofereix l'esdeveniment.
 install?.addEventListener('click',async()=>{if(!installPrompt)return;const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice}catch{}installState()});installState();
 function query(worker,type='CACHE_STATUS',timeout=3500){
  return new Promise(resolve=>{
   if(!worker){resolve(null);return;}
   const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null)},timeout);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
   try{worker.postMessage({type},[channel.port2])}catch{clearTimeout(timer);channel.port1.close();resolve(null)}
  });
 }
 async function refresh(){
  const mine=++token;
  if(connection)connection.textContent=navigator.onLine?'Amb connexió':'Sense connexió';
  if(changed){showUpdate();setStatus('Versió actualitzada · recarrega quan acabis l’activitat');return;}
  const controller=navigator.serviceWorker?.controller;
  if(!controller){setStatus('Preparant la còpia sense connexió…');return;}
  const r=await query(controller);if(mine!==token)return;
  if(version)version.textContent=r?.version??'Versió anterior o desconeguda';
  if(resources)resources.textContent=r?String(r.available)+' / '+r.total:'No verificats';
  if(showUpdate()){if(repair)repair.hidden=true;return;}
  if(repair)repair.hidden=!r||r.complete||!navigator.onLine;
  if(!r?.complete){setStatus(r?'Còpia incompleta · torna a connectar-te i comprova les actualitzacions':'Còpia no verificada · espera l’actualització o tanca les altres pestanyes');return;}
  setStatus(navigator.onLine?'Material disponible sense connexió':'Sense connexió · còpia local completa');
 }
 async function storageState(){
  if(!persistent)return;
  try{const kept=await navigator.storage?.persisted?.();persistent.textContent=kept===true?'Protecció reforçada concedida':kept===false?'Emmagatzematge habitual del navegador':'No disponible';if(persistBtn)persistBtn.hidden=kept===true||typeof navigator.storage?.persist!=='function';}
  catch{persistent.textContent='No s’ha pogut comprovar';}
 }
 persistBtn?.addEventListener('click',async()=>{try{await navigator.storage.persist()}catch{}await storageState()});storageState();
 async function checkUpdate(manual=false){
  if(!registration||!navigator.onLine){await refresh();return;}
  if(!manual&&Date.now()-lastCheck<60000)return;
  lastCheck=Date.now();
  if(manual&&check){check.disabled=true;setStatus('Comprovant si hi ha una versió nova…');}
  try{await registration.update();await refresh()}catch{if(manual){await refresh();if(diag)diag.textContent+=' · No s’ha pogut consultar el servidor.';}}
  finally{if(check)check.disabled=false;}
 }
 check?.addEventListener('click',()=>checkUpdate(true));
 repair?.addEventListener('click',async()=>{
  repair.disabled=true;setStatus('Tornant a preparar la còpia local…');
  try{const r=await query(navigator.serviceWorker.controller,'REPAIR_CACHE',60000);await refresh();if(r?.type!=='CACHE_STATUS'||!r.complete)setStatus('No s’ha pogut reparar la còpia. Comprova les actualitzacions i la connexió.');}
  finally{repair.disabled=false;}
 });
 update?.addEventListener('click',()=>{
  if(!confirm('Recarregarà la pàgina. Desa les notes i finalitza l’autoavaluació abans de continuar. Vols aplicar el canvi?'))return;
  if(registration?.waiting){requestedUpdate=true;registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});setStatus('Aplicant la nova versió…');}
  else if(changed)location.reload();
 });
 if(!('serviceWorker' in navigator)||!window.isSecureContext||location.protocol==='file:'){setStatus('La còpia offline requereix HTTPS o localhost i un navegador compatible.');if(check)check.disabled=true;return;}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(requestedUpdate){location.reload();return;}
  if(started){changed=true;showUpdate();setStatus('Versió actualitzada · recarrega quan acabis l’activitat');}
  else{started=true;refresh();}
 });
 started=!!navigator.serviceWorker.controller;
 if(started)refresh();
 function watch(worker){worker?.addEventListener('statechange',()=>{if(worker.state==='installed'||worker.state==='activated')refresh();if(worker.state==='redundant'&&!navigator.serviceWorker.controller)setStatus('No s’ha pogut preparar la còpia. Connecta’t i recarrega.');});}
 navigator.serviceWorker.register(new URL('sw.js',base),{updateViaCache:'none'}).then(reg=>{
  registration=reg;watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
  refresh();navigator.serviceWorker.ready.then(refresh);
 }).catch(async()=>{if(navigator.serviceWorker.controller){try{registration=await navigator.serviceWorker.getRegistration()}catch{}await refresh();}else{setStatus('No s’ha pogut preparar la còpia sense connexió.');if(check)check.disabled=true;}});
 window.addEventListener('online',()=>{refresh();checkUpdate()});
 window.addEventListener('offline',refresh);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){refresh();checkUpdate();storageState();}});
})();
