import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEMES,NIVELLS,PLANTILLES,genera,filtra,creaSessio,adaptaPregunta,corregeix,llegeixNombre,format} from '../assets/js/exercicis.mjs';
import {REPTES,avaluaRepte} from '../assets/js/reptes.mjs';
const bank=JSON.parse(readFileSync(new URL('../data/preguntes.json',import.meta.url)));
function rng(seed=42){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);}
test('Banc de 30 conceptes i cobertura dels nivells i temes',()=>{
 assert.equal(bank.length,30);
 assert.equal(PLANTILLES.length,24);
 const ids=[...bank,...PLANTILLES].map(q=>q.id);
 assert.equal(new Set(ids).size,54);
 for(const tema of Object.keys(TEMES))for(const nivell of Object.keys(NIVELLS)){
  assert.equal(filtra(bank,{tema,nivell,tipus:'choice'}).length,2);
  assert.ok(filtra(bank,{tema,nivell,tipus:'numeric'}).length>=1);
 }
 for(const q of bank){
  assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
  assert.ok(q.hint&&q.explanation);
  for(let i=0;i<20;i++){const a=adaptaPregunta(q,rng(i));assert.equal(a.options[a.answer],q.options[q.correct]);assert.ok(corregeix(a,String(a.answer)).correct);assert.equal(corregeix(a,String((a.answer+1)%4)).correct,false);}
 }
});
test('2.400 variants numèriques amb resultat finit, correcció i arrodoniment',()=>{
 const r=rng();
 for(const t of PLANTILLES)for(let i=0;i<100;i++){
  const q=genera(t,r);
  assert.ok(q.question&&q.hint&&q.steps.length);
  assert.ok(Number.isFinite(q.answer)&&q.answer>0,t.id);
  if(q.integer)assert.ok(Number.isInteger(q.answer));
  assert.ok(corregeix(q,format(q.answer)).correct,t.id+' '+q.answer);
  assert.ok(corregeix(q,String(q.answer)).correct,t.id);
  assert.equal(corregeix(q,String(q.answer+1)).correct,false);
 }
});
test('Comprovació independent de fórmules conegudes',()=>{
 const q=id=>genera(PLANTILLES.find(x=>x.id===id),()=>0);
 for(const [id,answer] of Object.entries({'mag-rpm':120,'mag-voltes':10,'mag-relacio':.25,'mag-parell':8,'eng-sortida':120,'eng-relacio':1,'eng-dents':24,'eng-entrada':240,'eng-parell':4,'eng-fraccio':90,'tren-sortida':60,'tren-intermedia':120,'tren-quatre':120,'tren-disseny':24,'cor-sortida':120,'cor-relacio':1,'cor-disseny':60,'cor-entrada':120,'cor-unitats':160,'cor-voltes':30,'comp-relacio':.125,'comp-sortida':30,'comp-mixta':120,'comp-inversa':24}))
 assert.ok(Math.abs(q(id).answer-answer)<1e-8,id+' '+q(id).answer);
});
test('Entrada numèrica i tolerància',()=>{
 for(const [s,n] of [['1,25',1.25],['.5',.5],['1 / 4',.25],[' 2.5 ',2.5],['3/2',1.5]])assert.equal(llegeixNombre(s),n);
 for(const s of ['1,2,3','NaN','Infinity','1/0','2 rpm','','1e3','1/2/3'])assert.equal(llegeixNombre(s),null);
 assert.ok(corregeix({type:'numeric',answer:1/3},'0,33').correct);
 assert.ok(corregeix({type:'numeric',answer:1/3},'1/3').correct);
 assert.equal(corregeix({type:'numeric',answer:5,integer:true},'5,001').correct,false);
 assert.equal(corregeix({type:'numeric',answer:5},'-5').valid,false);
 assert.equal(corregeix({type:'choice',options:['a','b'],answer:0},'2').valid,false);
});
test('Sèries sense repetició del tipus en un cicle',()=>{
 const s=creaSessio(bank,{},rng());
 assert.equal(s.size,54);
 const first=Array.from({length:s.size},()=>s.next());
 assert.equal(new Set(first.map(q=>q.id)).size,s.size);
 const second=Array.from({length:s.size},()=>s.next());
 assert.notEqual(first.at(-1).id,second[0].id);
 assert.equal(new Set(second.map(q=>q.id)).size,s.size);
 assert.ok(second.some(q=>q.type==='numeric'&&q.key!==first.find(p=>p.id===q.id).key));
 const filtered=creaSessio(bank,{tema:'tren',nivell:3,tipus:'numeric'},rng());assert.equal(filtered.size,1);assert.equal(filtered.next().id,'tren-disseny');
});
test('Cinc reptes amb diferents solucions vàlides i controls de condicions',()=>{
 const cases=[
 ['reductor',{a:10,b:40},{a:15,b:60},{a:20,b:40}],
 ['ventilador',{a:80,b:40,muntatge:'oberta'},{a:100,b:50,muntatge:'oberta'},{a:80,b:40,muntatge:'creuada'}],
 ['roda-boja',{rodes:'3',a:20,b:30,c:40},{rodes:'3',a:15,b:59,c:30},{rodes:'4',a:20,b:30,c:20,d:40}],
 ['reductor-doble',{a:20,b:60,c:15,d:60},{a:10,b:40,c:20,d:60},{a:20,b:40,c:20,d:60}],
 ['mixta',{a:20,b:40,c:100,d:50,muntatge:'oberta'},{a:15,b:45,c:120,d:40,muntatge:'oberta'},{a:20,b:40,c:100,d:50,muntatge:'creuada'}]
 ];
 for(const [id,a,b,c] of cases){
  const repte=REPTES.find(x=>x.id===id);
  for(const v of [a,b]){const r=avaluaRepte(repte,v);assert.ok(r.valid&&r.success,id);assert.ok(r.criteria.every(q=>q.ok));assert.ok(Math.abs(r.result.nOut-repte.target)<1e-8);}
  const r=avaluaRepte(repte,c);assert.ok(r.valid&&!r.success,id);assert.ok(r.criteria.some(q=>!q.ok));
  assert.equal(avaluaRepte(repte,{...a,a:9.5}).valid,false);
 }
});
