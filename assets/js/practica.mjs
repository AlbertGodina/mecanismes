import {registra,intentPregunta} from './seguiment.mjs';
import {TEMES,NIVELLS,creaSessio,filtra,corregeix,resposta} from './exercicis.mjs';
const $=s=>document.querySelector(s);
const filters=$('#filtres'), form=$('#resposta-form'), panel=$('#pregunta-panel'), status=$('#estat-practica');
let banc=[],sessio,q,attempts=0,done=false,worked=0,first=0,pistaUsada=false;
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function filterValues(){return Object.fromEntries(new FormData(filters))}
function stats(){$('#treballades').textContent=worked;$('#encerts').textContent=first;}
function clearFeedback(){$('#feedback-practica').textContent='';$('#feedback-practica').className='activity-feedback';$('#pista-text').hidden=true;$('#solucio').hidden=true;}
function render(){
 q=sessio.next();attempts=0;done=false;pistaUsada=false;clearFeedback();
 $('#tema-pregunta').textContent=TEMES[q.tema];
 $('#nivell-pregunta').textContent=NIVELLS[q.nivell];
 $('#tipus-pregunta').textContent=q.type==='numeric'?'Càlcul':'Conceptes';
 $('#enunciat').textContent=q.question;
 const mount=$('#resposta-camps');mount.replaceChildren();
 if(q.type==='numeric'){
  const label=node('label','Resposta'+(q.unit?' ('+q.unit+')': ' (sense unitats)'),'answer-label');
  label.htmlFor='numero-resposta';
  const input=node('input');input.type='text';input.inputMode='decimal';input.id='numero-resposta';input.name='resposta';input.autocomplete='off';input.placeholder='Escriu el resultat';input.required=true;
  const help=node('p','Admet coma, punt o fracció (ex. 1/3). Arrodoneix a dues xifres decimals quan calgui.','activity-note');help.id='number-help';input.setAttribute('aria-describedby',help.id);
  if(q.integer)help.textContent='Introdueix un nombre enter.';
  mount.append(label,input,help);
 }else{
   const fs=node('fieldset',null,'answer-options');fs.append(node('legend','Tria una resposta.'));
   q.options.forEach((text,i)=>{
    const label=node('label',null,'choice-option'),input=node('input');input.type='radio';input.name='resposta';input.value=String(i);input.required=true;label.append(input,node('span',text));fs.append(label);
   });mount.append(fs);
 }
 $('#comprova').disabled=false;$('#mostra-solucio').disabled=false;$('#pista').disabled=false;
 $('#seguent').textContent='Salta la pregunta';panel.hidden=false;
}
function start(f){
 try{sessio=creaSessio(banc,f);worked=0;first=0;stats();status.textContent=sessio.size+' tipus de pregunta disponibles amb els filtres seleccionats.';render();}
 catch(e){status.textContent='No hi ha preguntes amb aquests filtres. Prova una altra combinació.';panel.hidden=true;}
}
function feedback(text,cls=''){$('#feedback-practica').textContent=text;$('#feedback-practica').className='activity-feedback '+cls;}
function showSolution(){
 const list=$('#passos');list.replaceChildren(...q.steps.map(s=>node('li',s)));$('#resposta-correcta').textContent=resposta(q);$('#solucio').hidden=false;
 $('#seguent').textContent='Següent exercici';$('#comprova').disabled=true;$('#mostra-solucio').disabled=true;$('#pista').disabled=true;
 for(const input of $('#resposta-camps').querySelectorAll('input'))input.disabled=true;
 if(q.type==='choice'){
   const labels=$('#resposta-camps').querySelectorAll('.choice-option');labels[q.answer]?.classList.add('choice-correct');
 }
 done=true;
}
form.addEventListener('submit',e=>{
 e.preventDefault();if(!q||done)return;
 const raw=new FormData(form).get('resposta'),r=corregeix(q,raw);
 if(!r.valid){feedback(q.type==='numeric'?'Introdueix un valor numèric vàlid i no negatiu.':'Tria una opció.','review');return;}
 if(attempts===0){worked++;if(r.correct)first++;stats();}
 attempts++;registra(intentPregunta(q,raw,r.correct?'correcte':'incorrecte',{intent:attempts,pista:pistaUsada}));
 if(r.correct){feedback('Correcte! Ara comprova el procediment.','correct');showSolution();}
 else {feedback('Encara no. Revisa les dades i la fórmula, o consulta la pista. Pots tornar-ho a provar.','review');}
});
$('#pista').addEventListener('click',()=>{pistaUsada=true;$('#pista-text').textContent=q.hint;$('#pista-text').hidden=false;});
$('#mostra-solucio').addEventListener('click',()=>{if(done)return;if(!attempts){worked++;stats();}registra(intentPregunta(q,null,'resolucio',{intent:attempts+1,pista:pistaUsada}));feedback('Resolució guiada. Prova de reproduir els passos al teu quadern.');showSolution();});
$('#seguent').addEventListener('click',()=>{render();$('#enunciat').focus({preventScroll:true});});
filters.addEventListener('submit',e=>{e.preventDefault();start(filterValues());});
filters.addEventListener('change',()=>{const n=filtra(banc,filterValues()).length;status.textContent=n+' tipus de pregunta amb els filtres triats. Prem "Comença una sèrie" per aplicar-los.';});
try{
 const tema=new URLSearchParams(location.search).get('tema');
 if(Object.hasOwn(TEMES,tema))filters.elements.tema.value=tema;
 const response=await fetch(new URL('../../data/preguntes.json',import.meta.url));
 if(!response.ok)throw new Error('Dades no disponibles');
 banc=await response.json();$('#inicia-practica').disabled=false;start(filterValues());
}catch{status.textContent='No s’ha pogut carregar el banc de preguntes. Obre el web amb connexió almenys una vegada perquè es prepari la còpia offline.';}
