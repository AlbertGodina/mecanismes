import {test} from 'node:test';
import assert from 'node:assert/strict';
// Exercici de la lògica del DOM i dels esdeveniments sense dependències.
// No substitueix la prova d'integració real de navegador.py.
class Element {
 constructor(value=''){this.value=String(value);this.children=[];this.attrs={};this.dataset={};this.handlers={};this.hidden=false;this.textContent='';}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.children=n}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(name,fn){this.handlers[name]=fn}
 fire(name){this.handlers[name]?.({preventDefault(){}})}
 get valueAsNumber(){return this.value===''?NaN:Number(this.value)}
}
async function fixture(kind,values){
 const nodes=new Map();
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
 const form=get('#parametres');
 form.elements=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Object.assign(new Element(v),{name:k})]));
 form.querySelectorAll=()=>Object.values(form.elements).filter(e=>e.name!=='rodes'&&e.name!=='muntatge');
 form.reset=()=>Object.entries(values).forEach(([k,v])=>form.elements[k].value=String(v));
 globalThis.document={body:{dataset:{simulador:kind}},querySelector:get,createElementNS:()=>new Element(),createElement:()=>new Element()};
 globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
 await import('../assets/js/simulador.mjs?test='+kind);
 const result=(rpm,dir)=>{
   get('#pred-rpm').value=String(rpm);get('#pred-dir').value=String(dir);get('#prediction').fire('submit');
   return [get('#feedback').textContent,get('#sortida').textContent,get('#sentit').textContent];
 };
 return {get,form,result};
}
test('Els quatre simuladors: predicció, solució i reconfiguració',async()=>{
 const configurations=[
  ['engranatges',{rpm:120,z1:20,z2:40},60,-1],
  ['tren',{rpm:120,z1:20,z2:30,z3:40,z4:20,rodes:3},60,1],
  ['corretges',{rpm:120,d1:60,d2:120,muntatge:'oberta'},60,1],
  ['composta',{rpm:120,z1:12,z2:24,z3:10,z4:30},20,1]
 ];
 for(const [kind,v,rpm,dir] of configurations){
  const {get,form,result}=await fixture(kind,v);
  assert.equal(get('#resultats').hidden,true);
  assert.ok(get('#mecanisme').children.length>=3);
  assert.ok(result(rpm,dir)[0].startsWith('Correcte!'));
  assert.equal(get('#resultats').hidden,false);
  assert.ok(result(rpm*2,-dir)[0].startsWith('Revisa'));
  get('#play').fire('click');assert.equal(get('#play').textContent,'Pausa');
  get('#step').fire('click');assert.equal(get('#play').textContent,'Engega');
  form.elements.rpm.value='240';form.fire('input');
  assert.equal(get('#resultats').hidden,true);
  assert.ok(result(rpm*2,dir)[0].startsWith('Correcte!'));
  if(kind==='tren'){form.elements.rodes.value='4';form.fire('input');assert.equal(get('#quarta').hidden,false);assert.ok(result(240,-1)[0].startsWith('Correcte!'));}
  if(kind==='corretges'){form.elements.muntatge.value='creuada';form.fire('input');assert.ok(result(120,-1)[0].startsWith('Correcte!'));}
  get('#reset').fire('click');assert.equal(get('#resultats').hidden,true);
  assert.equal(form.elements.rpm.value,'120');
  get('#reveal').fire('click');assert.equal(get('#resultats').hidden,false);
 }
});
