import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nouProgres,llegirProgres,registraIntent,registraAvaluacio,desaNota,eliminaNota,esborraProgres,filtraIntents,resum,csvIntents,csvNotes,estatProgres} from '../assets/js/progres.mjs';
import {creaProva,avaluaProva} from '../assets/js/autoavaluacio.mjs';
import {TEMES,format} from '../assets/js/exercicis.mjs';
const bank=JSON.parse(readFileSync(new URL('../data/preguntes.json',import.meta.url)));
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('Autoavaluacions equilibrades i nivells',()=>{
 for(const level of ['tot','1','2','3']){
  const q=creaProva(bank,level);assert.equal(q.length,10);assert.equal(new Set(q.map(x=>x.id)).size,10);
  for(const tema of Object.keys(TEMES)){const group=q.filter(x=>x.tema===tema);assert.equal(group.length,2);assert.equal(group.filter(x=>x.type==='choice').length,1);if(level!=='tot')assert.ok(group.every(x=>x.nivell===Number(level)));}
 }
});
test('Correcció final, blancs i respostes incorrectes',()=>{
 const q=creaProva(bank),a=q.map(x=>x.type==='choice'?String(x.answer):format(x.answer));
 const r=avaluaProva(q,a);assert.equal(r.avaluacio.correctes,10);assert.equal(r.avaluacio.blancs,0);
 a[0]=null;a[1]=q[1].type==='choice'?String((q[1].answer+1)%4):'0';
 const b=avaluaProva(q,a);assert.equal(b.avaluacio.correctes,8);assert.equal(b.avaluacio.blancs,1);assert.equal(b.intents[0].estat,'blanc');assert.equal(b.intents[1].estat,'incorrecte');
 a[1]='x';assert.throws(()=>avaluaProva(q,a));
});
test('Prova desada de forma atòmica i sense duplicats',()=>{
 const s=storage(),q=creaProva(bank),r=avaluaProva(q,Array(10).fill(null));
 registraAvaluacio(s,r.avaluacio,r.intents);registraAvaluacio(s,r.avaluacio,r.intents);
 const p=llegirProgres(s);assert.equal(p.avaluacions.length,1);assert.equal(p.intents.length,10);assert.equal(resum(p.intents).percent,0);
});
test('Historial de fonts diferents i resolucions no puntuables',()=>{
 const s=storage();registraIntent(s,{font:'practica',tema:'engranatges',estat:'incorrecte'});registraIntent(s,{font:'practica',tema:'engranatges',estat:'correcte'});registraIntent(s,{font:'practica',tema:'engranatges',estat:'resolucio'});registraIntent(s,{font:'repte',tema:'corretges',estat:'correcte'});
 const p=llegirProgres(s);assert.equal(filtraIntents(p,{tema:'engranatges'}).length,3);assert.equal(resum(filtraIntents(p,{font:'practica'})).percent,50);assert.equal(resum(p.intents).resolucions,1);assert.equal(resum([]).percent,null);
});
test('Quadern: crear, editar i eliminar; conserva la resta de dades',()=>{
 const s=storage();registraIntent(s,{font:'repte',estat:'correcte'});desaNota(s,{titol:'Dents',text:'Reflexió',tema:'engranatges'});
 const n=llegirProgres(s).quadern[0];desaNota(s,{...n,text:'Nova reflexió'});const p=llegirProgres(s);assert.equal(p.quadern.length,1);assert.equal(p.quadern[0].text,'Nova reflexió');assert.equal(p.quadern[0].data,n.data);eliminaNota(s,n.id);assert.equal(llegirProgres(s).quadern.length,0);assert.equal(llegirProgres(s).intents.length,1);assert.throws(()=>desaNota(s,{titol:' ',text:'text'}));
 esborraProgres(s);assert.deepEqual(llegirProgres(s),nouProgres());
});
test('Compatibilitat amb el contracte previ i protecció de dades corruptes',()=>{
 const s=storage();s.setItem('mecanismes:progres:v1',JSON.stringify({versio:1,intents:[],quadern:[],temes:['tren']}));assert.deepEqual(llegirProgres(s).avaluacions,[]);registraIntent(s,{estat:'correcte'});assert.deepEqual(llegirProgres(s).temes,['tren']);
 s.setItem('mecanismes:progres:v1','{');assert.equal(estatProgres(s).ok,false);assert.throws(()=>registraIntent(s,{estat:'correcte'}));assert.equal(s.getItem('mecanismes:progres:v1'),'{');
});
test('CSV protegeix text amb fórmules i caràcters especials',()=>{
 assert.ok(csvNotes([{titol:'=1+2',text:'a;"b"\nsegona línia'}]).includes('"\'=1+2"'));assert.ok(csvNotes([{text:'a;"b"\nX'}]).includes('"a;""b""\nX"'));assert.ok(csvIntents([{font:'practica',estat:'correcte'}]).includes('Exercicis'));
});
