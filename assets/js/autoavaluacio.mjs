import {TEMES,creaSessio,baralla,corregeix} from './exercicis.mjs';
import {idNou,dataAra} from './progres.mjs';
import {intentPregunta} from './seguiment.mjs';
// Dues preguntes per tema: una conceptual i una numèrica.
export function creaProva(banc,nivell='tot',rng=Math.random){
 return baralla(Object.keys(TEMES).flatMap(tema=>['choice','numeric'].map(tipus=>creaSessio(banc,{tema,nivell,tipus},rng).next())),rng);
}
export function avaluaProva(preguntes,respostes,id=idNou(),data=dataAra()){
 if(preguntes.length!==respostes.length)throw new RangeError('Nombre de respostes incorrecte');
 const intents=preguntes.map((q,i)=>{
  const raw=respostes[i],r=corregeix(q,raw);
  const blanc=raw==null||String(raw).trim()==='';
  if(!blanc&&!r.valid)throw new Error('Hi ha una resposta no vàlida.');
  return {...intentPregunta(q,raw,blanc?'blanc':r.correct?'correcte':'incorrecte',{font:'autoavaluacio',provaId:id,intent:1,pista:false}),id:idNou(),data};
 });
 const correctes=intents.filter(i=>i.estat==='correcte').length;
 return {avaluacio:{id,data,total:preguntes.length,correctes,blancs:intents.filter(i=>i.estat==='blanc').length},intents};
}
