// Dades exclusivament locals. No conté noms, comptes ni identificadors d'alumnat.
const KEY='mecanismes:progres:v1';
export const nouProgres=()=>({versio:1,intents:[],quadern:[],temes:[],avaluacions:[]});
const valid=p=>p?.versio===1&&[p.intents,p.quadern,p.temes].every(Array.isArray)&&(p.avaluacions===undefined||Array.isArray(p.avaluacions));
function llegeixEstricte(storage){
 const raw=storage.getItem(KEY);
 if(raw==null)return nouProgres();
 const p=JSON.parse(raw);
 if(!valid(p))throw new Error('Format de progrés incompatible.');
 return {...p,avaluacions:p.avaluacions??[]};
}
export function llegirProgres(storage){try{return llegeixEstricte(storage)}catch{return nouProgres()}}
export function desarProgres(storage,p){
 if(!valid(p))throw new TypeError('Format de progrés no vàlid');
 storage.setItem(KEY,JSON.stringify(p));
}
export function actualitza(storage,fn){
 const p=llegeixEstricte(storage);fn(p);desarProgres(storage,p);return p;
}
export function estatProgres(storage){try{return {ok:true,progres:llegeixEstricte(storage)}}catch{return {ok:false,progres:nouProgres()}}}
export const idNou=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
export const dataAra=()=>new Date().toISOString();
export const FONTS={practica:'Exercicis',autoavaluacio:'Autoavaluació',repte:'Reptes',simulador:'Simuladors'};
export const ESTATS={correcte:'Correcte',incorrecte:'Incorrecte',resolucio:'Resolució consultada',blanc:'Sense resposta'};
export function registraIntent(storage,entrada){
 return actualitza(storage,p=>p.intents.push({...entrada,id:idNou(),data:dataAra()}));
}
export function registraAvaluacio(storage,avaluacio,intents){
 return actualitza(storage,p=>{
   if(p.avaluacions.some(a=>a.id===avaluacio.id))return;
   p.avaluacions.push(avaluacio);p.intents.push(...intents);
 });
}
export function desaNota(storage,nota){
 const titol=String(nota.titol??'').trim(),text=String(nota.text??'').trim();
 if(!titol||!text||titol.length>120||text.length>6000)throw new Error('Escriu un títol i una nota vàlids.');
 return actualitza(storage,p=>{
  const i=p.quadern.findIndex(n=>n.id===nota.id);
  if(nota.id&&i<0)throw new Error('La nota ja no existeix.');
  const n={id:i<0?idNou():p.quadern[i].id,titol,text,tema:nota.tema,data:i<0?dataAra():p.quadern[i].data,modificada:dataAra()};
  if(i<0)p.quadern.push(n);else p.quadern[i]=n;
 });
}
export function eliminaNota(storage,id){return actualitza(storage,p=>{p.quadern=p.quadern.filter(n=>n.id!==id)})}
export function esborraProgres(storage){storage.removeItem(KEY)}
export function filtraIntents(p,{tema='tot',font='tot',estat='tot'}={}){
 return p.intents.filter(i=>i&&typeof i==='object'&&(tema==='tot'||i.tema===tema)&&(font==='tot'||i.font===font)&&(estat==='tot'||i.estat===estat)).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
}
export function resum(intents){
 const puntuables=intents.filter(i=>['correcte','incorrecte','blanc'].includes(i.estat));
 const correctes=puntuables.filter(i=>i.estat==='correcte').length;
 return {total:intents.length,puntuables:puntuables.length,correctes,percent:puntuables.length?Math.round(100*correctes/puntuables.length):null,resolucions:intents.filter(i=>i.estat==='resolucio').length};
}
// El prefix impedeix que un full de càlcul interpreti text de l'alumnat com a fórmula.
const csvCell=v=>{let s=String(v??'');if(/^\s*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
const csv=(heads,rows)=>'\uFEFF'+[heads,...rows].map(r=>r.map(csvCell).join(';')).join('\r\n');
export const csvIntents=intents=>csv(['Data','Activitat','Tema','Nivell','Pregunta','Resposta','Solució','Resultat','Intent','Pista'],intents.map(i=>[i.data,FONTS[i.font]??i.font,i.tema,i.nivell,i.pregunta,i.resposta,i.solucio,ESTATS[i.estat]??i.estat,i.intent,i.pista?'Sí':'No']));
export const csvNotes=notes=>csv(['Data','Modificació','Tema','Títol','Reflexió'],notes.map(n=>[n.data,n.modificada,n.tema,n.titol,n.text]));
