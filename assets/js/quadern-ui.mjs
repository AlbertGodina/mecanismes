import {TEMES} from './exercicis.mjs';
import {desaNota,eliminaNota,csvNotes} from './progres.mjs';
import {llegirLocal,formatData,descarrega,el} from './seguiment.mjs';
const $=s=>document.querySelector(s);
const form=$('#nota-form');let editing=null,notes=[];
function reset(){editing=null;form.reset();$('#tema-nota').value='general';$('#desa-nota').textContent='Desa la nota';$('#cancel-edicio').hidden=true;}
function render(){
 const local=llegirLocal();notes=local.progres.quadern;
 const tema=$('#filtre-notes').value;
 const list=notes.filter(n=>tema==='tot'||n.tema===tema).sort((a,b)=>String(b.modificada).localeCompare(String(a.modificada)));
 $('#sense-notes').hidden=list.length>0;$('#exporta-notes').disabled=!notes.length;
 $('#llista-notes').replaceChildren(...list.map(n=>{
  const article=el('article',null,'note-card');article.append(el('h3',n.titol),el('p',(TEMES[n.tema]??'General')+' · '+formatData(n.modificada),'activity-note'),el('p',n.text,'note-text'));
  const actions=el('div',null,'activity-actions'),edit=el('button','Edita','activity-btn'),del=el('button','Elimina','activity-btn');
  edit.addEventListener('click',()=>{editing=n.id;$('#titol-nota').value=n.titol;$('#text-nota').value=n.text;$('#tema-nota').value=n.tema;$('#desa-nota').textContent='Desa els canvis';$('#cancel-edicio').hidden=false;$('#titol-nota').focus();});
  del.addEventListener('click',()=>{if(!confirm('Vols eliminar definitivament aquesta nota?'))return;try{eliminaNota(localStorage,n.id);if(editing===n.id)reset();render();$('#estat-nota').textContent='Nota eliminada.';}catch{$('#estat-nota').textContent='No s’ha pogut eliminar la nota.';}});
  actions.append(edit,del);article.append(actions);return article;
 }));
 if(!local.ok)$('#estat-nota').textContent='No es poden llegir les dades locals. No s’han modificat.';
}
form.addEventListener('submit',e=>{
 e.preventDefault();try{desaNota(localStorage,{id:editing,titol:$('#titol-nota').value,text:$('#text-nota').value,tema:$('#tema-nota').value});reset();render();$('#estat-nota').textContent='Nota desada en aquest dispositiu.';}catch{$('#estat-nota').textContent='No s’ha pogut desar la nota. Comprova que tingui títol i text i que el navegador permeti desar dades.';}
});
$('#cancel-edicio').addEventListener('click',()=>{reset();$('#estat-nota').textContent='Edició cancel·lada.'});
$('#filtre-notes').addEventListener('change',render);
$('#exporta-notes').addEventListener('click',()=>descarrega('mecanismes-quadern.csv',csvNotes(notes),'text/csv;charset=utf-8'));
window.addEventListener('storage',render);render();
const tema=new URLSearchParams(location.search).get('tema');if(Object.hasOwn(TEMES,tema))$('#tema-nota').value=tema;
