// Contracte per a fases futures. Sense enviaments ni identificadors d'alumnat.
const KEY='mecanismes:progres:v1';
export const nouProgres=()=>({versio:1,intents:[],quadern:[],temes:[]});
export function llegirProgres(storage) {
  try {
    const p=JSON.parse(storage.getItem(KEY));
    if(p?.versio===1 && [p.intents,p.quadern,p.temes].every(Array.isArray)) return p;
  }catch{}
  return nouProgres();
}
export function desarProgres(storage,progres) {
  if(progres?.versio!==1||![progres.intents,progres.quadern,progres.temes].every(Array.isArray)) throw new TypeError('Format de progrés no vàlid');
  storage.setItem(KEY,JSON.stringify(progres));
}
