import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../sw.js',import.meta.url),'utf8'),scope='https://example.test/mecanismes/';
function harness({fail=null}={}){
 const events=new Map(),storage=new Map(),networkCalls=[];
 let online=true,skips=0,claims=0;
 const env={URL,Request,Response,Set,Promise,console,
  self:{registration:{scope},clients:{claim:async()=>claims++},skipWaiting:async()=>skips++,addEventListener:(key,handler)=>events.set(key,handler)},
  caches:{open:async name=>{
   if(!storage.has(name))storage.set(name,new Map());const map=storage.get(name);
   return {addAll:async requests=>{const entries=[];for(const req of requests){const path=req.url.slice(scope.length);if(!online||path===fail||!existsSync(new URL('../'+path,import.meta.url)))throw Error('offline/HTTP error');entries.push([req.url,new Response(path,{status:200})]);}for(const [url,res] of entries)map.set(url,res)},
    match:async key=>map.get(typeof key==='string'?key:key.url)?.clone()};
  },keys:async()=>[...storage.keys()],delete:async key=>storage.delete(key)},
  fetch:async req=>{networkCalls.push(req.url??String(req));if(!online)throw Error('Offline');if(String(req).endsWith('sw.js'))return new Response(source);return new Response('network',{status:404})}
 };
 vm.runInNewContext(source,env);
 function event(name,data={}){let promise;events.get(name)({...data,waitUntil:p=>{promise=p},respondWith:p=>{promise=p}});return promise}
 const request=(path,mode='navigate',method='GET')=>event('fetch',{request:{url:new URL(path,scope).href,method,mode}});
 async function message(type){let result;await event('message',{data:{type},ports:[{postMessage:r=>{result=r}}]});return result}
 return {storage,networkCalls,event,request,message,offline:()=>online=false,online:()=>online=true,skips:()=>skips,claims:()=>claims};
}
test('Precàrrega completa i verificació de tots els recursos, sense activació forçada',async()=>{
 const h=harness();await h.event('install');const r=await h.message('CACHE_STATUS');assert.ok(r.complete);assert.equal(r.version,'1.4.0');assert.equal(r.available,r.total);assert.ok(r.total>=45);assert.equal(h.skips(),0);
});
test('Una instal·lació parcial no sobreescriu la còpia anterior',async()=>{
 const h=harness({fail:'data/preguntes.json'});h.storage.set('mecanismes-v1.3.0',new Map([['old','saved']]));await assert.rejects(h.event('install'));assert.equal(h.storage.get('mecanismes-v1.3.0').get('old'),'saved');assert.equal(h.storage.get('mecanismes-v1.4.0').size,0);
});
test('Actualització explícita i neteja limitada a les versions del projecte',async()=>{
 const h=harness();h.storage.set('mecanismes-v1.3.0',new Map());h.storage.set('ms-v1',new Map());await h.event('install');assert.equal(h.skips(),0);await h.message('ACTIVATE_UPDATE');assert.equal(h.skips(),1);await h.event('activate');assert.ok(!h.storage.has('mecanismes-v1.3.0'));assert.ok(h.storage.has('ms-v1'));assert.equal(h.claims(),1);
});
test('Navegació coherent fins i tot si hi ha connexió, rutes amb paràmetres i àlies offline',async()=>{
 const h=harness();await h.event('install');assert.equal(await (await h.request('index.html')).text(),'index.html');assert.equal(h.networkCalls.length,0);h.offline();
 for(const path of ['','simuladors/','autoavaluacio/','historial/','quadern/','exercicis/index.html?tema=tren','instal-lacio/','teoria/engranatges.html']){
  const r=await h.request(path);assert.equal(r.status,200,path);
 }
 const redirect=await h.request('reptes?tema=tren');assert.equal(redirect.status,302);assert.equal(redirect.headers.get('location'),scope+'reptes/?tema=tren');
 assert.equal(await (await h.request('data/preguntes.json','cors')).text(),'data/preguntes.json');
});
test('Fallada de xarxa: pàgina offline correcta, errors HTTP reals i peticions externes intactes',async()=>{
 const h=harness();await h.event('install');assert.equal((await h.request('inexistent.html')).status,404);h.offline();const r=await h.request('teoria/inexistent.html');assert.equal(r.status,302);assert.equal(r.headers.get('location'),scope+'offline.html');assert.equal(await (await h.request('offline.html')).text(),'offline.html');
 assert.equal(h.request('https://example.test/ms/index.html'),undefined);assert.equal(h.request('data/preguntes.json','cors','POST'),undefined);assert.equal((await h.request('missing.js','cors')).type,'error');
 h.storage.clear();assert.equal((await h.request('index.html')).status,503);
});
test('Detecta una memòria cau incompleta i la repara només amb connexió i versió coincident',async()=>{
 const h=harness();await h.event('install');h.storage.get('mecanismes-v1.4.0').delete(scope+'data/preguntes.json');assert.equal((await h.message('CACHE_STATUS')).complete,false);h.offline();assert.equal((await h.message('REPAIR_CACHE')).type,'REPAIR_FAILED');h.online();assert.equal((await h.message('REPAIR_CACHE')).complete,true);
});
