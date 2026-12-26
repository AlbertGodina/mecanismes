// Geometria original per a esquemes didàctics, no apta per a fabricar engranatges.
// Perfil d'evolvent de 20°, joc lateral i alleujament aproximat a l'arrel.
export const TAU = Math.PI * 2;
const ALPHA = Math.PI / 9;
const inv = a => Math.tan(a) - a;
const polar = (r,a) => [r*Math.cos(a),r*Math.sin(a)];
export const radiPrimitiu = (z,m=1) => z*m/2;
export function perfilDents(z,m=1) {
  if(!Number.isInteger(z)||z<10||z>100||!Number.isFinite(m)||m<=0) throw new RangeError('Dents o mòdul no vàlids');
  const r=radiPrimitiu(z,m), rb=r*Math.cos(ALPHA), rf=r-1.25*m, ra=r+m;
  const pitch=TAU/z, start=Math.max(rb,rf);
  const half=radius=>Math.PI/(2*z) - .09*m/r + inv(ALPHA)-inv(Math.acos(Math.min(1,rb/radius)));
  const baseHalf=half(start);
  // A les rodes petites, l'arrel necessita espai per a la punta de la roda veïna.
  const rootHalf=rf<rb ? baseHalf*(z<18?.42:.72) : baseHalf;
  const pts=[];
  for(let n=0;n<z;n++){
    const c=pitch*n;
    pts.push(polar(rf,c-rootHalf));
    for(let k=0;k<=8;k++){const radius=start+(ra-start)*k/8;pts.push(polar(radius,c-half(radius)));}
    const tipHalf=half(ra);
    for(let k=1;k<=4;k++)pts.push(polar(ra,c-tipHalf+2*tipHalf*k/4));
    for(let k=7;k>=0;k--){const radius=start+(ra-start)*k/8;pts.push(polar(radius,c+half(radius)));}
    pts.push(polar(rf,c+rootHalf));
    for(let k=1;k<=4;k++)pts.push(polar(rf,c+rootHalf+(pitch-2*rootHalf)*k/5));
  }
  return pts;
}
export function camiDents(z,m=1) {
  return perfilDents(z,m).map(([x,y],j)=>(j?'L':'M')+x.toFixed(3)+' '+y.toFixed(3)).join(' ')+' Z';
}
// Amb eixos alineats, una dent del primer correspon a un buit del segon.
// La fase es propaga de roda en roda mantenint el contacte a la primitiva.
export function faseVeina(z1,z2,fase1=0) {
  return Math.PI - Math.PI/z2 - fase1*z1/z2;
}
export function fasesTren(dents,angle=0) {
  const phases=[angle];
  for(let i=1;i<dents.length;i++)phases.push(faseVeina(dents[i-1],dents[i],phases[i-1]));
  return phases;
}
export function centresTren(dents,m,centreInicial=0) {
  const centres=[centreInicial];
  for(let j=1;j<dents.length;j++)centres.push(centres[j-1]+radiPrimitiu(dents[j-1]+dents[j],m));
  return centres;
}
// Traçat complet de la corretja, amb segments tangents i arcs de contacte.
export function camiCorretja(x1,x2,y,r1,r2,creuada=false) {
  const d=x2-x1;
  if(!(d>r1+r2 && r1>0 && r2>0))throw new RangeError('Les politges han de quedar separades');
  const k=(creuada?r1+r2:r1-r2)/d, h=Math.sqrt(1-k*k), sign=creuada?-1:1;
  const a=[x1+r1*k,y-r1*h], b=[x2+sign*r2*k,y-sign*r2*h];
  const c=[x2+sign*r2*k,y+sign*r2*h], e=[x1+r1*k,y+r1*h];
  const pt=p=>p.map(x=>x.toFixed(3)).join(' ');
  const arc=(cx,r,p,q,sweep)=>{
    const a=Math.atan2(p[1]-y,p[0]-cx), b=Math.atan2(q[1]-y,q[0]-cx);
    const delta=((sweep?b-a:a-b)%TAU+TAU)%TAU;
    return 'A '+r+' '+r+' 0 '+(delta>Math.PI?1:0)+' '+sweep+' '+pt(q);
  };
  return 'M '+pt(a)+' L '+pt(b)+' '+arc(x2,r2,b,c,creuada?0:1)+' L '+pt(e)+' '+arc(x1,r1,e,a,1)+' Z';
}
