import {registra} from './seguiment.mjs';
import {engranatges,corretges,trenSimple,composta} from './transmissio.mjs';
import {camiDents,radiPrimitiu,fasesTren,centresTren,camiCorretja,faseVeina} from './geometria.mjs';

const $=s=>document.querySelector(s);
const svg=$('#mecanisme'), form=$('#parametres'), rec=$('#resultats'), feedback=$('#feedback');
const kind=document.body.dataset.simulador;
const format=(n,dec=2)=>Number(n).toLocaleString('ca-ES',{maximumFractionDigits:dec});
const deg=a=>a*180/Math.PI;
const colors=['#dce9f8','#f4e7d2','#e1e9ef','#f4e7d2'];
const ink='#24364d', blue='#285890';
const ns='http://www.w3.org/2000/svg';
function el(tag,attrs={},parent=svg){
  const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  parent.append(node);return node;
}
function label(x,y,t){const node=el('text',{x,y,'text-anchor':'middle',fill:ink,'font-size':18,'font-weight':650});node.textContent=t;return node;}
function value(id){return Number(form.elements[id].value)}
function params(){
 const rpm=value('rpm');
 if(kind==='engranatges')return {rpm,z:[value('z1'),value('z2')]};
 if(kind==='corretges')return {rpm,d:[value('d1'),value('d2')],cross:form.elements.muntatge.value==='creuada'};
 if(kind==='tren')return {rpm,z:[value('z1'),value('z2'),value('z3'),...(value('rodes')===4?[value('z4')]:[])]};
 return {rpm,z:[value('z1'),value('z2'),value('z3'),value('z4')]};
}
function model(p){
 if(kind==='engranatges')return {result:engranatges(p.rpm,...p.z),vel:[p.rpm,-p.rpm*p.z[0]/p.z[1]]};
 if(kind==='corretges'){const result=corretges(p.rpm,...p.d,p.cross);return {result,vel:[p.rpm,result.nOut*result.sentit]}}
 if(kind==='tren')return {result:trenSimple(p.rpm,p.z),vel:p.z.map((z,j)=>p.rpm*p.z[0]/z*(-1)**j)};
 const [a,b,c,d]=p.z;
 const result=composta(p.rpm,[{tipus:'engranatges',motriu:a,conduit:b},{tipus:'engranatges',motriu:c,conduit:d}]);
 return {result,vel:[p.rpm,-p.rpm*a/b,-p.rpm*a/b,result.nOut]};
}
let p, m, rotors=[], belt=null, elapsed=0, running=false, last=null, raf=0;
function gear(x,y,z,mod,phase,color){
 const r=radiPrimitiu(z,mod);
 const base=el('g',{transform:'translate('+x+' '+y+')'});
 const rotor=el('g',{},base);
 el('path',{d:camiDents(z,mod),fill:color,stroke:ink,'stroke-width':1.2,'stroke-linejoin':'round'},rotor);
 el('line',{x1:0,y1:0,x2:r*.76,y2:0,stroke:blue,'stroke-width':2.8,'stroke-linecap':'round'},rotor);
 el('circle',{cx:r*.76,cy:0,r:3.5,fill:blue},rotor);
 el('circle',{r,fill:'none',stroke:blue,'stroke-width':1.6,'stroke-dasharray':'5 4'},base);
 el('circle',{r:5,fill:'#fff',stroke:ink,'stroke-width':1.5},base);
 rotors.push({node:rotor,phase});
}
function pulley(x,y,r,color){
 const base=el('g',{transform:'translate('+x+' '+y+')'});
 el('circle',{r,fill:color,stroke:ink,'stroke-width':1.5},base);
 const rotor=el('g',{},base);
 el('line',{x1:0,y1:0,x2:r*.8,y2:0,stroke:blue,'stroke-width':3,'stroke-linecap':'round'},rotor);
 el('circle',{cx:r*.8,cy:0,r:4,fill:blue},rotor);
 el('circle',{r:5,fill:'#fff',stroke:ink,'stroke-width':1.5},base);
 rotors.push({node:rotor,phase:0});
}
function draw(){
 svg.replaceChildren();rotors=[];belt=null;
 const height=kind==='composta'?420:290;
 svg.setAttribute('viewBox','0 0 640 '+height);
 svg.setAttribute('aria-label',kind==='corretges'?'Dues politges amb una corretja '+(p.cross?'creuada':'oberta'):kind==='composta'?'Dues etapes; B i C comparteixen eix':'Engranatges externs amb circumferències primitives tangents');
 el('rect',{width:640,height,rx:10,fill:'#f3f5f8'});
 if(kind==='corretges'){
   const scale=Math.min(1.1,100/Math.max(...p.d)*2),r=p.d.map(d=>d*scale/2);
   const x1=160,x2=480,y=140, path=camiCorretja(x1,x2,y,...r,p.cross);
   el('path',{d:path,stroke:'#45566b','stroke-width':5,fill:'none'});
   pulley(x1,y,r[0],colors[0]);pulley(x2,y,r[1],colors[1]);
   belt=el('path',{d:path,fill:'none',stroke:'#9db6dd','stroke-width':2,'stroke-dasharray':'9 13','stroke-linecap':'round'});
   belt.dataset.r=r[0];label(x1,24,'A');label(x2,24,'B');
 }else if(kind==='composta'){
   const z=p.z;
   const mod=Math.min(160/(Math.max(...z)+2),550/(z[0]+z[3]+(z[1]+z[2])/2+2));
   const r=z.map(n=>radiPrimitiu(n,mod));
   const left=r[1]+2*r[0]+mod,right=r[2]+2*r[3]+mod;
   const bx=(640+left-right)/2,ax=bx-r[0]-r[1],dx=bx+r[2]+r[3];
   const y1=109,y2=309;
   const ab=fasesTren(z.slice(0,2)),cd=fasesTren(z.slice(2));
   el('path',{d:'M '+bx+' '+y1+' V '+y2,stroke:blue,'stroke-width':3.5,'stroke-dasharray':'8 5'});
   gear(ax,y1,z[0],mod,ab[0],colors[0]);gear(bx,y1,z[1],mod,ab[1],colors[1]);
   gear(bx,y2,z[2],mod,cd[0],colors[1]);gear(dx,y2,z[3],mod,cd[1],colors[0]);
   label(ax,20,'A');label(bx,20,'B');label(bx,412,'C');label(dx,412,'D');
 }else{
   const z=p.z,mod=Math.min(190/(Math.max(...z)+2),550/(z.reduce((a,b)=>a+b,0)+2));
   const r=z.map(n=>radiPrimitiu(n,mod)),width=mod*z.reduce((a,b)=>a+b,0)+2*mod;
   const xs=centresTren(z,mod,(640-width)/2+mod+r[0]),phases=fasesTren(z);
   z.forEach((n,j)=>{gear(xs[j],140,n,mod,phases[j],colors[j]);label(xs[j],24,String.fromCharCode(65+j));});
 }
 paint();
}
function paint(){
 const factor=Math.min(1,30/Math.max(...m.vel.map(Math.abs)));
 rotors.forEach((r,j)=>r.node.setAttribute('transform','rotate('+(deg(r.phase)+elapsed*m.vel[j]*6*factor)%360+')'));
 if(belt)belt.setAttribute('stroke-dashoffset',-elapsed*m.vel[0]*2*Math.PI*Number(belt.dataset.r)/60*factor);
}
function tick(t){
 if(!running)return;
 if(last!==null)elapsed+=Math.min(.1,(t-last)/1000);
 last=t;paint();raf=requestAnimationFrame(tick);
}
function stop(){running=false;last=null;cancelAnimationFrame(raf);$('#play').textContent='Engega';$('#play').setAttribute('aria-pressed','false')}
function start(){if(running)return;running=true;last=null;$('#play').textContent='Pausa';$('#play').setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick)}
let intentsPrediccio=0,solucioVista=false;
function resetPrediction(){
 intentsPrediccio=0;solucioVista=false;
 rec.hidden=true;feedback.textContent='';feedback.className='prediction-feedback';
 $('#pred-rpm').value='';$('#pred-dir').value='';
}
function refresh(){
 stop();elapsed=0;
 if(kind==='tren')$('#quarta').hidden=value('rodes')!==4;
 for(const input of form.querySelectorAll('input[type=range]'))$('#out-'+input.name).textContent=input.value;
 p=params();m=model(p);draw();resetPrediction();
}
function showResult(){
 const r=m.result;
 $('#ratio').textContent=format(r.i,3);$('#sortida').textContent=format(r.nOut)+' rpm';
 $('#tipus').textContent=r.tipus[0].toUpperCase()+r.tipus.slice(1);
 $('#sentit').textContent=r.sentit===1?'Igual':'Contrari';
 const z=p.z||p.d;
 let calc='';
 if(kind==='composta')calc='i = ('+z[0]+' / '+z[1]+') · ('+z[2]+' / '+z[3]+') = '+format(r.i,3)+'. B i C giren a '+format(Math.abs(m.vel[1]))+' rpm.';
 else if(kind==='tren')calc='i = '+z[0]+' / '+z.at(-1)+' = '+format(r.i,3)+'. Hi ha '+(z.length-1)+' contactes.';
 else calc='i = '+z[0]+' / '+z[1]+' = '+format(r.i,3)+'.';
 $('#calcul').textContent=calc+' n₂ = '+format(p.rpm)+' · i = '+format(r.nOut)+' rpm.';
 $('#velocitats').replaceChildren(...m.vel.map((v,j)=>{const li=document.createElement('li');li.textContent=String.fromCharCode(65+j)+': '+format(Math.abs(v))+' rpm · '+(v>0?'horari':'antihorari');return li;}));
 rec.hidden=false;
}
form.addEventListener('input',refresh);
$('#play').addEventListener('click',()=>running?stop():start());
$('#step').addEventListener('click',()=>{stop();elapsed+=.2;paint()});
$('#reset').addEventListener('click',()=>{form.reset();refresh()});
$('#prediction').addEventListener('submit',e=>{
 e.preventDefault();const n=$('#pred-rpm').valueAsNumber,dir=$('#pred-dir').value;
 if(!Number.isFinite(n)||n<0||!dir){feedback.textContent='Introdueix les rpm i selecciona el sentit.';return;}
 const okN=Math.abs(n-m.result.nOut)<=Math.max(.05,m.result.nOut*.01),okDir=Number(dir)===m.result.sentit;
 const dades=p.z?'Dents: '+p.z.join(', '):'Diàmetres (mm): '+p.d.join(', ')+' · corretja '+(p.cross?'creuada':'oberta');
 registra({font:'simulador',preguntaId:kind,tema:kind==='composta'?'compostes':kind,nivell:null,pregunta:'Predicció amb '+p.rpm+' rpm. '+dades,resposta:n+' rpm · '+(Number(dir)===1?'Igual':'Contrari'),solucio:format(m.result.nOut)+' rpm · '+(m.result.sentit===1?'Igual':'Contrari'),estat:okN&&okDir?'correcte':'incorrecte',intent:++intentsPrediccio,pista:solucioVista});
 feedback.textContent=(okN&&okDir?'Correcte! ': 'Revisa la predicció. ')+(okN?'Velocitat correcta. ':'La velocitat no coincideix. ')+(okDir?'Sentit correcte.':'El sentit de gir no coincideix.');
 feedback.className='prediction-feedback '+(okN&&okDir?'correct':'review');showResult();
});
$('#reveal').addEventListener('click',()=>{solucioVista=true;feedback.textContent='Resultat del model ideal.';feedback.className='prediction-feedback';showResult()});
refresh();
