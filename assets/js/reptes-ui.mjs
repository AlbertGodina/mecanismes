import {registra} from './seguiment.mjs';
import {REPTES,avaluaRepte} from './reptes.mjs';
import {NIVELLS,format} from './exercicis.mjs';
const $=s=>document.querySelector(s);
let current=REPTES[0],attempts=0,pistaUsada=false;
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
const form=$('#disseny-form');
function resetResult(){
 $('#resultat-repte').hidden=true;$('#missatge-repte').textContent='';$('#pista-repte').hidden=true;
 $('#exemple-repte').open=false;
}
function conditional(){
 const row=form.querySelector('[data-conditional]');
 if(row){const show=form.elements.rodes.value===row.dataset.conditional;row.hidden=!show;row.querySelector('input').disabled=!show;}
}
function render(){
 const id=$('#tria-repte').value;current=REPTES.find(x=>x.id===id)||REPTES[0];resetResult();attempts=0;pistaUsada=false;
 $('#titol-repte').textContent=current.title;$('#nivell-repte').textContent=NIVELLS[current.level];$('#enunciat-repte').textContent=current.intro;
 $('#condicions').replaceChildren(...current.requirements.map(x=>el('li',x)));
 $('#camps-disseny').replaceChildren(...current.fields.map(f=>{
  const label=el('label',f.label,'design-field');label.htmlFor='design-'+f.id;
  let input;
  if(f.type==='select'){input=el('select');for(const [v,t] of f.options){const o=el('option',t);o.value=v;input.append(o);}}
  else {input=el('input');input.type='number';input.inputMode='numeric';input.min=f.min;input.max=f.max;input.step=f.step;input.required=true;}
  input.id='design-'+f.id;input.name=f.id;input.value=f.value;label.append(input);
  if(f.type==='number')label.append(el('small',f.min+'–'+f.max+(f.step>1?' · pas '+f.step:'') ,'activity-note'));
  if(f.conditional)label.dataset.conditional=f.conditional;
  return label;
 }));
 conditional();
 $('#pista-repte').textContent=current.hint;$('#exemple-text').textContent=current.example;$('#reflexio-repte').textContent=current.reflection;
 const sim=$('#link-simulador');sim.hidden=!current.sim;if(current.sim)sim.href='../simuladors/'+current.sim+'.html';
}
for(const r of REPTES){const o=el('option',r.title+' · '+NIVELLS[r.level]);o.value=r.id;$('#tria-repte').append(o);}
$('#tria-repte').addEventListener('change',render);
form.addEventListener('input',()=>{conditional();$('#resultat-repte').hidden=true;$('#missatge-repte').textContent='';});
form.addEventListener('submit',e=>{
 e.preventDefault();const raw=Object.fromEntries(new FormData(form));const result=avaluaRepte(current,raw);
 if(!result.valid){$('#missatge-repte').textContent=result.error;return;}
 const r=result.result;
 registra({font:'repte',preguntaId:current.id,tema:current.tema,nivell:current.level,pregunta:current.title,resposta:current.fields.filter(f=>raw[f.id]!==undefined).map(f=>f.label+': '+raw[f.id]).join('; '),solucio:current.example,estat:result.success?'correcte':'incorrecte',intent:++attempts,pista:pistaUsada||$('#exemple-repte').open});
 $('#missatge-repte').textContent=result.success?'Disseny vàlid! Compleixes totes les condicions.':'Encara no compleixes totes les condicions. Revisa el resultat i modifica el disseny.';
 $('#missatge-repte').className='activity-feedback '+(result.success?'correct':'review');
 $('#repte-rpm').textContent=format(r.nOut)+' rpm';$('#repte-relacio').textContent=format(r.i,3);$('#repte-sentit').textContent=r.sentit===1?'Igual':'Contrari';
 $('#criteris').replaceChildren(...result.criteria.map(c=>{const li=el('li',(c.ok?'Compleix: ':'Pendent: ')+c.label,c.ok?'correct':'review');return li;}));
 $('#calcul-repte').textContent=result.calculation;$('#resultat-repte').hidden=false;
});
$('#pista-boto').addEventListener('click',()=>{pistaUsada=true;$('#pista-repte').hidden=false;});
$('#reinicia-repte').addEventListener('click',render);
render();
