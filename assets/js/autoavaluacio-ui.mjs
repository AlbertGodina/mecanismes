import {creaProva,avaluaProva} from './autoavaluacio.mjs';
import {TEMES,NIVELLS,corregeix} from './exercicis.mjs';
import {registraAvaluacio,ESTATS} from './progres.mjs';
import {el} from './seguiment.mjs';
const $=s=>document.querySelector(s);
let bank=[],questions=[],answers=[],index=0,running=false,final=null;
const status=$('#estat-prova'),start=$('#inicia-prova'),panel=$('#prova-panel'),result=$('#resultat-prova');
function render(){
 const q=questions[index];
 $('#posicio').textContent='Pregunta '+(index+1)+' de '+questions.length;
 $('#comptador').textContent=answers.filter(x=>x!=null&&String(x).trim()).length+' de '+questions.length+' respostes';
 $('#progres-prova').value=answers.filter(x=>x!=null&&String(x).trim()).length;
 $('#tema-prova').textContent=TEMES[q.tema]+' · '+NIVELLS[q.nivell];
 $('#enunciat-prova').textContent=q.question;
 const box=$('#camps-prova');box.replaceChildren();
 if(q.type==='numeric'){
  const l=el('label','Resposta '+(q.unit?'('+q.unit+')':'(sense unitats)'),'answer-label');l.htmlFor='numero-prova';
  const input=el('input');input.type='text';input.id='numero-prova';input.inputMode='decimal';input.name='resposta';input.autocomplete='off';input.value=answers[index]??'';box.append(l,input,el('p',q.integer?'Introdueix un enter.':'Admet coma, punt o fracció. Arrodoneix a dues xifres decimals.','activity-note'));
 }else{
  const fs=el('fieldset',null,'answer-options');fs.append(el('legend','Tria una resposta.'));
  q.options.forEach((v,i)=>{const label=el('label',null,'choice-option'),input=el('input');input.type='radio';input.name='resposta';input.value=i;input.checked=answers[index]===String(i);label.append(input,el('span',v));fs.append(label)});box.append(fs);
 }
 $('#anterior-prova').disabled=index===0;$('#seguent-prova').disabled=index===questions.length-1;
 $('#esborra-resposta').disabled=answers[index]==null;status.textContent='';
}
function save(){
 const raw=new FormData($('#prova-form')).get('resposta');
 if(raw!=null&&String(raw).trim()&&!corregeix(questions[index],raw).valid){status.textContent='Introdueix un valor numèric vàlid o deixa la resposta en blanc.';return false;}
 answers[index]=raw==null||!String(raw).trim()?null:String(raw).trim();return true;
}
start.addEventListener('click',()=>{
 if(running&&!confirm('Vols abandonar l’autoavaluació actual i començar de nou? No es desarà.'))return;
 questions=creaProva(bank,$('#nivell-prova').value);answers=Array(questions.length).fill(null);index=0;running=true;final=null;result.hidden=true;panel.hidden=false;$('#nivell-prova').disabled=true;start.textContent='Comença una altra prova';render();$('#enunciat-prova').focus();
});
$('#prova-form').addEventListener('submit',e=>{e.preventDefault();if(save())render()});
$('#anterior-prova').addEventListener('click',()=>{if(save()&&index>0){index--;render();$('#enunciat-prova').focus();}});
$('#seguent-prova').addEventListener('click',()=>{if(save()&&index<questions.length-1){index++;render();$('#enunciat-prova').focus();}});
$('#esborra-resposta').addEventListener('click',()=>{answers[index]=null;render()});
$('#camps-prova').addEventListener('input',()=>{$('#esborra-resposta').disabled=false});
function persist(){
 try{registraAvaluacio(localStorage,final.avaluacio,final.intents);$('#estat-resultat').textContent='Resultat desat a l’historial d’aquest dispositiu.';$('#repeteix-desat').hidden=true;}
 catch{$('#estat-resultat').textContent='No s’ha pogut desar el resultat. Pots consultar-lo encara en aquesta pàgina.';$('#repeteix-desat').hidden=false;}
}
$('#repeteix-desat').addEventListener('click',persist);
$('#finalitza-prova').addEventListener('click',()=>{
 if(!running||!save())return;
 const blancs=answers.filter(x=>x===null).length;
 if(blancs&&!confirm('Hi ha '+blancs+' preguntes sense resposta. Vols finalitzar igualment?'))return;
 final=avaluaProva(questions,answers);running=false;panel.hidden=true;result.hidden=false;$('#nivell-prova').disabled=false;
 const a=final.avaluacio;$('#nota-prova').textContent=a.correctes+' / '+a.total;$('#percent-prova').textContent=Math.round(100*a.correctes/a.total)+' %';$('#blancs-prova').textContent=a.blancs;
 const themes=$('#temes-prova');themes.replaceChildren(...Object.entries(TEMES).map(([k,label])=>{
  const group=final.intents.filter(i=>i.tema===k),n=group.filter(i=>i.estat==='correcte').length;
  const row=el('div',null,'topic-result');row.append(el('strong',label),el('span',n+' / '+group.length));const link=el('a','Practica aquest tema');link.href='../exercicis/index.html?tema='+k;row.append(link);return row;
 }));
 const review=$('#revisio-prova');review.replaceChildren(...final.intents.map((i,j)=>{
  const d=el('details',null,'review-item'),s=el('summary',(j+1)+'. '+ESTATS[i.estat]+' · '+i.pregunta,i.estat==='correcte'?'correct':'');d.append(s,el('p','La teva resposta: '+(i.resposta||'Sense resposta')),el('p','Solució: '+i.solucio,'solution-answer'));
  const ol=el('ol');for(const step of questions[j].steps)ol.append(el('li',step));d.append(ol);return d;
 }));
 persist();$('#nota-heading').focus();
});
window.addEventListener('beforeunload',e=>{if(running){e.preventDefault();e.returnValue='';}});
try{
 const r=await fetch(new URL('../../data/preguntes.json',import.meta.url));if(!r.ok)throw Error();bank=await r.json();start.disabled=false;
}catch{$('#estat-inici-prova').textContent='No s’ha pogut carregar el banc. Comprova la connexió i recarrega.';}
