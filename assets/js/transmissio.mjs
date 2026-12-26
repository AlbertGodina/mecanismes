// Motor de càlcul pur, compartit pels futurs simuladors i exercicis.
// Convenció única: i = velocitat de sortida / velocitat d'entrada, sempre positiva.
function positive(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(name + ' ha de ser un nombre positiu finit');
  return value;
}
function stage(nIn, motriu, conduit, sentit) {
  positive(nIn,'Velocitat'); positive(motriu,'Element motriu'); positive(conduit,'Element conduït');
  const i = motriu/conduit;
  const nOut = nIn*i;
  positive(i,'Relació'); positive(nOut,'Velocitat de sortida');
  return {i,nOut,sentit,tipus:i===1?'directe':i>1?'multiplicador':'reductor'};
}
export function engranatges(nIn,z1,z2) {
  if (![z1,z2].every(Number.isInteger)) throw new RangeError('El nombre de dents ha de ser enter');
  return stage(nIn,z1,z2,-1);
}
export function corretges(nIn,d1,d2,creuada=false) {
  if(typeof creuada!=='boolean') throw new TypeError('Creuada ha de ser booleà');
  return stage(nIn,d1,d2,creuada?-1:1);
}
export function trenSimple(nIn,dents) {
  if (!Array.isArray(dents)||dents.length<2||!dents.every(z=>Number.isInteger(z)&&z>0)) throw new RangeError('Calen almenys dos nombres enters positius de dents');
  return stage(nIn,dents[0],dents.at(-1),(-1)**(dents.length-1));
}
export function composta(nIn,etapes) {
  positive(nIn,'Velocitat');
  if(!Array.isArray(etapes)||!etapes.length) throw new RangeError('Cal almenys una etapa');
  let i=1,nOut=nIn,sentit=1;
  for(const etapa of etapes) {
    const r=etapa.tipus==='engranatges'?engranatges(nOut,etapa.motriu,etapa.conduit):etapa.tipus==='corretges'?corretges(nOut,etapa.motriu,etapa.conduit,etapa.creuada??false):null;
    if(!r) throw new TypeError('Tipus d’etapa desconegut');
    i*=r.i; nOut=r.nOut; sentit*=r.sentit;
    positive(i,'Relació total');
  }
  return {i,nOut,sentit,tipus:Math.abs(i-1)<1e-12?'directe':i>1?'multiplicador':'reductor'};
}
