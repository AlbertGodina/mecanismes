import {registraIntent,estatProgres} from './progres.mjs';
import {resposta} from './exercicis.mjs';
export const textResposta=(q,raw)=>raw==null||String(raw).trim()===''?'':q.type==='choice'?(q.options[Number(raw)]??''):String(raw).trim().slice(0,200);
export function intentPregunta(q,raw,estat,extra={}){
 return {font:'practica',preguntaId:q.id,tema:q.tema,nivell:q.nivell,pregunta:q.question,resposta:textResposta(q,raw),solucio:resposta(q),estat,...extra};
}
export function registra(entrada){
 try{registraIntent(window.localStorage,entrada);return true;}
 catch{const status=document.querySelector('#estat-seguiment');if(status)status.textContent='No s’ha pogut desar l’activitat al dispositiu. Pots continuar practicant.';return false;}
}
export function llegirLocal(){
 try{return estatProgres(window.localStorage)}catch{return {ok:false,progres:{intents:[],quadern:[],avaluacions:[],temes:[],versio:1}}}
}
export const formatData=d=>{const t=new Date(d);return Number.isNaN(t.getTime())?'Data desconeguda':t.toLocaleString('ca-ES',{dateStyle:'short',timeStyle:'short'})};
export function descarrega(nom,text,tipus){
 const url=URL.createObjectURL(new Blob([text],{type:tipus})),a=document.createElement('a');a.href=url;a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=text;if(cls)n.className=cls;return n;}
