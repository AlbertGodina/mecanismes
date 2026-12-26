import {TEMES,NIVELLS} from './exercicis.mjs';
import {FONTS,ESTATS,filtraIntents,resum,csvIntents,esborraProgres} from './progres.mjs';
import {llegirLocal,formatData,descarrega,el} from './seguiment.mjs';
const $=s=>document.querySelector(s);
let p,filtered=[],limit=20;
const selects=$('#filtres-historial');
function render(){
 const local=llegirLocal();p=local.progres;$('#estat-historial').textContent=local.ok?'Dades guardades només en aquest navegador.':'No es poden llegir les dades locals. No s’han modificat.';
 filtered=filtraIntents(p,Object.fromEntries(new FormData(selects)));
 const r=resum(filtered);$('#total-historial').textContent=r.puntuables;$('#encerts-historial').textContent=r.correctes;$('#percent-historial').textContent=r.percent==null?'—':r.percent+' %';$('#resolucions-historial').textContent=r.resolucions;
 $('#resum-temes').replaceChildren(...Object.entries(TEMES).map(([k,label])=>{
  const rr=resum(filtered.filter(i=>i.tema===k)),row=el('div',null,'topic-result'),progress=el('progress');progress.max=100;progress.value=rr.percent??0;progress.setAttribute('aria-label',label);
  row.append(el('strong',label),el('span',rr.percent==null?'Sense intents':rr.correctes+'/'+rr.puntuables+' · '+rr.percent+' %'),progress);const a=el('a','Practica');a.href='../exercicis/index.html?tema='+k;row.append(a);return row;
 }));
 $('#llista-proves').replaceChildren(...p.avaluacions.slice().reverse().map(a=>el('li',formatData(a.data)+' · '+a.correctes+'/'+a.total+' encerts · '+a.blancs+' en blanc')));
 $('#sense-proves').hidden=p.avaluacions.length>0;
 $('#sense-intents').hidden=filtered.length>0;$('#llista-intents').replaceChildren(...filtered.slice(0,limit).map(i=>{
  const d=el('details',null,'review-item'),s=el('summary',ESTATS[i.estat]+' · '+i.pregunta,i.estat==='correcte'?'correct':'');d.append(s,el('p',formatData(i.data)+' · '+(FONTS[i.font]??i.font)+' · '+(TEMES[i.tema]??i.tema)+(i.nivell?' · '+NIVELLS[i.nivell]:'')+(i.intent?' · Intent '+i.intent:'')+(i.pista?' · Amb ajuda':''),'activity-note'),el('p','Resposta: '+(i.resposta||'—')),el('p','Solució: '+(i.solucio||'—')));return d;
 }));
 $('#mostra-mes').hidden=filtered.length<=limit;$('#num-intents').textContent=Math.min(limit,filtered.length)+' de '+filtered.length+' registres';$('#exporta-csv').disabled=!filtered.length;$('#exporta-json').disabled=!local.ok;
}
selects.addEventListener('change',()=>{limit=20;render()});
$('#mostra-mes').addEventListener('click',()=>{limit+=20;render()});
$('#exporta-csv').addEventListener('click',()=>descarrega('mecanismes-historial.csv',csvIntents(filtered),'text/csv;charset=utf-8'));
$('#exporta-json').addEventListener('click',()=>descarrega('mecanismes-progres.json',JSON.stringify(p,null,2),'application/json'));
$('#esborra-dades').addEventListener('click',()=>{
 if(!confirm('S’eliminaran definitivament els intents, les autoavaluacions i totes les notes del quadern d’aquest navegador. Vols continuar?'))return;
 try{esborraProgres(localStorage);limit=20;render();$('#estat-historial').textContent='S’han esborrat totes les dades locals del projecte.';}catch{$('#estat-historial').textContent='No s’han pogut esborrar les dades.';}
});
window.addEventListener('storage',render);render();
