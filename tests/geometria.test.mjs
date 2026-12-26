import {test} from 'node:test';
import assert from 'node:assert/strict';
import {perfilDents,radiPrimitiu,faseVeina,fasesTren,centresTren,camiCorretja} from '../assets/js/geometria.mjs';
function move(points,a,x){const s=Math.sin(a),c=Math.cos(a);return points.map(([u,v])=>[x+u*c-v*s,u*s+v*c]);}
function edges(p){return p.map((a,i)=>[a,p[(i+1)%p.length]])}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const inter=(a,b,c,d)=>cross(a,b,c)*cross(a,b,d)<-1e-10&&cross(c,d,a)*cross(c,d,b)<-1e-10;
function overlaps(z1,z2){
 const a=perfilDents(z1),b=perfilDents(z2),r=z1/2,x=(z1+z2)/2;
 for(let i=0;i<32;i++){
   const t=2*Math.PI/z1*i/32;
   const ea=edges(move(a,t,0)).filter(([a,b])=>Math.max(a[0],b[0])>r-1.1);
   const eb=edges(move(b,faseVeina(z1,z2,t),x)).filter(([a,b])=>Math.min(a[0],b[0])<r+1.1);
   if(ea.some(([a,b])=>eb.some(([c,d])=>inter(a,b,c,d))))return true;
 }
 return false;
}
test('Els cercles primitius són tangents i el mòdul és comú',()=>{
 const z=[20,30,40,25],m=4,centres=centresTren(z,m,100);
 for(let i=1;i<z.length;i++)assert.equal(centres[i]-centres[i-1],radiPrimitiu(z[i-1],m)+radiPrimitiu(z[i],m));
});
test('Els contorns de les figures fixes no es tallen en 32 fases d’una dent',()=>{
 for(const [a,b] of [[10,30],[12,24],[20,40],[20,30],[30,40]])assert.equal(overlaps(a,b),false,a+' / '+b);
});
test('49 combinacions dels controls no presenten encreuaments de contorns',()=>{
 const z=[10,12,16,20,30,40,60];let n=0;
 for(const a of z)for(const b of z){assert.equal(overlaps(a,b),false,a+' / '+b);n++;}
 assert.equal(n,49);
});
test('En un tren, l’angle de cada roda manté la relació de velocitats',()=>{
 const z=[20,30,40,50],a=fasesTren(z,0),b=fasesTren(z,.25);
 z.forEach((v,j)=>assert.ok(Math.abs((b[j]-a[j])-.25*z[0]/v*(-1)**j)<1e-10));
});
test('Corretges tancades, tangents i amb geometria finita',()=>{
 for(const [a,b] of [[10,10],[10,100],[100,10],[100,100]])for(const c of [false,true]){
   const p=camiCorretja(160,480,140,a,b,c);
   assert.ok(p.startsWith('M ')&&p.endsWith(' Z'));
   assert.equal((p.match(/ A /g)||[]).length,2);
   assert.ok(!/NaN|Infinity/.test(p));
 }
 assert.throws(()=>camiCorretja(0,10,0,10,10));
});
