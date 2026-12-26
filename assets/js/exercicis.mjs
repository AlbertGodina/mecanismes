import {engranatges,corretges,trenSimple,composta} from './transmissio.mjs';

export const TEMES={magnituds:'Magnituds i relació',engranatges:'Engranatges',tren:'Trens d’engranatges',corretges:'Politges i corretges',compostes:'Transmissions compostes'};
export const NIVELLS={1:'Inicial',2:'Intermedi',3:'Avançat'};
export const format=(n,d=2)=>Number(n).toLocaleString('ca-ES',{maximumFractionDigits:d,useGrouping:false});
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)];
const multiples=(start,end,step)=>Array.from({length:Math.floor((end-start)/step)+1},(_,i)=>start+i*step);
const teeth=[12,15,16,18,20,24,25,30,32,36,40,45,48,50,60];
const dia=multiples(30,180,10), speeds=multiples(120,1200,60);
const tmpl=(id,tema,nivell,make)=>({id,tema,nivell,make});
const num=(question,answer,unit,hint,steps,integer=false)=>({question,answer,unit,hint,steps,type:'numeric',integer});
const gear=(r)=>{const a=pick(teeth,r),b=pick(teeth,r),n=pick(speeds,r);return {a,b,n,out:engranatges(n,a,b).nOut}};
const belt=(r)=>{const a=pick(dia,r),b=pick(dia,r),n=pick(speeds,r);return {a,b,n,out:corretges(n,a,b).nOut}};
const pretty=(n,u='')=>format(n)+(u?' '+u:'');
const gearData=(a,b,n)=>'La roda motriu té '+a+' dents i la conduïda '+b+' dents. L’entrada gira a '+n+' rpm.';
const beltData=(a,b,n)=>'La politja motriu té un diàmetre de '+a+' mm, la conduïda de '+b+' mm i l’entrada gira a '+n+' rpm.';
export const PLANTILLES=[
 tmpl('mag-rpm','magnituds',1,r=>{const v=pick([20,30,40,50,60,90,120],r),t=pick([10,15,20,30,60],r);return num('Un eix fa '+v+' voltes en '+t+' segons. A quina velocitat gira?',v*60/t,'rpm','Divideix les voltes pel temps en minuts.',['Converteix '+t+' s en minuts: '+t+'/60 min.','n = '+v+' · 60 / '+t+' = '+pretty(v*60/t,'rpm')+'.']);}),
 tmpl('mag-voltes','magnituds',1,r=>{const n=pick(speeds,r),t=pick([5,10,15,20,30],r);return num('El motor gira a '+n+' rpm durant '+t+' s. Quantes voltes fa?',n*t/60,'voltes','Calcula les revolucions en un segon.',['n/60 = '+pretty(n/60,'voltes/s')+'.','Multiplica per '+t+' s: '+pretty(n*t/60,'voltes')+'.']);}),
 tmpl('mag-relacio','magnituds',2,r=>{const a=pick(speeds,r),b=pick([.25,.5,.75,1,1.5,2,3],r),n=a*b;return num('Una màquina rep '+a+' rpm i lliura '+format(n)+' rpm. Quina relació de transmissió té?',b,'','Aplica i = n₂/n₁.',['i = '+format(n)+' / '+a+' = '+format(b)+'.','La relació no té unitats.']);}),
 tmpl('mag-parell','magnituds',3,r=>{const i=pick([.25,.5,.75,1.5,2,3],r),m=pick([2,4,6,8,12,16],r);return num('En un model ideal sense pèrdues, el parell d’entrada és de '+m+' N·m i i = '+format(i)+'. Quin parell obtindrem?',m/i,'N·m','Si no hi ha pèrdues, M₂ = M₁/i.',['M₂ = '+m+' / '+format(i)+' = '+pretty(m/i,'N·m')+'.','A la realitat el parell útil pot ser inferior.']);}),
 tmpl('eng-sortida','engranatges',1,r=>{const a=pick([15,20,24,30],r),b=pick([a,a*2,a/2].filter(Number.isInteger),r),n=pick(speeds,r);return num('Un petit motor mou una caixa de canvis. '+gearData(a,b,n)+' Calcula n₂.',n*a/b,'rpm','Multiplica les rpm d’entrada per Z₁/Z₂.',['i = '+a+'/'+b+' = '+format(a/b)+'.','n₂ = '+n+' · '+a+'/'+b+' = '+pretty(n*a/b,'rpm')+'.']);}),
 tmpl('eng-relacio','engranatges',1,r=>{const a=pick(teeth,r),b=pick(teeth,r);return num('La motriu té '+a+' dents i la conduïda '+b+' dents. Calcula la relació de transmissió.',a/b,'','Divideix dents de la motriu entre dents de la conduïda.',['i = Z₁/Z₂ = '+a+'/'+b+' = '+format(a/b)+'.']);}),
 tmpl('eng-dents','engranatges',2,r=>{const {a,b,n,out}=gear(r);const k=pick([2,3,4],r), aa=pick([12,15,20],r),bb=aa*k;return num('Un motor de '+n+' rpm ha de moure una roda a '+format(n/k)+' rpm exactament. El pinyó motriu té '+aa+' dents. Quantes dents ha de tenir la conduïda?',bb,'dents','Aïlla Z₂ de n₁ · Z₁ = n₂ · Z₂.',['Z₂ = n₁ · Z₁/n₂.','La reducció de velocitat és '+k+':1, per tant Z₂ = '+aa+' · '+k+' = '+bb+' dents.'],true);}),
 tmpl('eng-entrada','engranatges',2,r=>{const a=pick([15,20,24,30],r),b=pick([30,40,48,60],r),n2=pick([120,240,360,480,600],r);return num('Un mecanisme té una motriu de '+a+' dents i una conduïda de '+b+' dents. La sortida gira a '+n2+' rpm. Quina velocitat d’entrada necessita?',n2*b/a,'rpm','Aïlla n₁.',['n₁ · Z₁ = n₂ · Z₂.','n₁ = '+n2+' · '+b+' / '+a+' = '+pretty(n2*b/a,'rpm')+'.']);}),
 tmpl('eng-parell','engranatges',3,r=>{const a=pick(teeth,r),b=pick(teeth,r),m=pick([4,6,8,10,12],r);return num('Un motor lliura '+m+' N·m. La roda motriu té '+a+' dents i la conduïda '+b+' dents. Quin parell ideal de sortida s’obté, sense pèrdues?',m*b/a,'N·m','Primer calcula i = Z₁/Z₂; després M₂ = M₁/i.',['i = '+a+'/'+b+' = '+format(a/b)+'.','M₂ = '+m+' · '+b+'/'+a+' = '+pretty(m*b/a,'N·m')+'.']);}),
 tmpl('eng-fraccio','engranatges',3,r=>{const {a,b,n,out}=gear(r);return num('En un mecanisme de rellotgeria, '+gearData(a,b,n)+' Quantes voltes fa l’eix conduït en 45 s?',out*.75,'voltes','Calcula les rpm de la sortida i després multiplica pel temps en minuts.',['n₂ = '+n+' · '+a+'/'+b+' = '+pretty(out,'rpm')+'.','45 s = 0,75 min.','Voltes = n₂ · 0,75 = '+pretty(out*.75,'voltes')+'.']);}),
 tmpl('tren-sortida','tren',1,r=>{const a=pick([15,20,24,30],r),b=pick(teeth,r),c=a*2,n=pick(speeds,r);return num('Tres rodes en fila: A de '+a+' dents, B de '+b+' dents i C de '+c+' dents. A gira a '+n+' rpm. Quina velocitat té C?',trenSimple(n,[a,b,c]).nOut,'rpm','En un tren simple només les dents dels extrems determinen la relació total.',['i = ('+a+'/'+b+') · ('+b+'/'+c+') = '+a+'/'+c+'.','nC = '+n+' · '+a+'/'+c+' = '+pretty(n*a/c,'rpm')+'.']);}),
 tmpl('tren-intermedia','tren',2,r=>{const a=pick(teeth,r),b=pick(teeth,r),c=pick(teeth,r),n=pick(speeds,r);return num('En un tren de tres rodes, A = '+a+', B = '+b+' i C = '+c+' dents. A gira a '+n+' rpm. Quina velocitat té la roda intermèdia B?',n*a/b,'rpm','Aplica la relació només al primer contacte, no al tren complet.',['nB = nA · ZA/ZB.','nB = '+n+' · '+a+'/'+b+' = '+pretty(n*a/b,'rpm')+'.']);}),
 tmpl('tren-quatre','tren',2,r=>{const a=pick(teeth,r),b=pick(teeth,r),c=pick(teeth,r),d=pick(teeth,r),n=pick(speeds,r);return num('Quatre rodes externes en fila tenen '+a+', '+b+', '+c+' i '+d+' dents, en aquest ordre. Si A gira a '+n+' rpm, quina velocitat té D (valor absolut)?',trenSimple(n,[a,b,c,d]).nOut,'rpm','Les dents de B i C es cancel·len.',['i = ('+a+'/'+b+') · ('+b+'/'+c+') · ('+c+'/'+d+') = '+a+'/'+d+'.','nD = '+n+' · '+a+'/'+d+' = '+pretty(n*a/d,'rpm')+'.','Hi ha tres contactes: D gira en sentit contrari.']);}),
 tmpl('tren-disseny','tren',3,r=>{const a=pick([12,15,20],r),b=pick(teeth,r),c=pick(teeth,r),k=pick([2,3],r),n=pick([360,600,720,900,1200],r);return num('Un tren simple de quatre rodes té A = '+a+', B = '+b+' i C = '+c+' dents. A gira a '+n+' rpm i volem reduir la velocitat '+k+' vegades. Quantes dents ha de tenir D?',a*k,'dents','La relació global és ZA/ZD. Les rodes B i C no modifiquen el valor global.',['i = 1/'+k+'; ZA/ZD = 1/'+k+'.','ZD = '+a+' · '+k+' = '+a*k+' dents.','Tres contactes: sentit final contrari.'],true);}),
 tmpl('cor-sortida','corretges',1,r=>{const a=pick([40,50,60,80],r),b=pick([a,a*2,a/2],r),n=pick(speeds,r);return num('Una màquina funciona amb una corretja oberta. '+beltData(a,b,n)+' Calcula la velocitat de sortida.',n*a/b,'rpm','La relació és D₁/D₂, si no hi ha lliscament.',['i = '+a+'/'+b+' = '+format(a/b)+'.','n₂ = '+n+' · '+a+'/'+b+' = '+pretty(n*a/b,'rpm')+'.']);}),
 tmpl('cor-relacio','corretges',1,r=>{const a=pick(dia,r),b=pick(dia,r);return num('Una corretja creuada connecta politges de '+a+' mm (entrada) i '+b+' mm (sortida). Quina és la relació de transmissió?',a/b,'','La corretja creuada només afecta el sentit de gir.',['i = D₁/D₂ = '+a+'/'+b+' = '+format(a/b)+'.','El sentit és contrari.']);}),
 tmpl('cor-disseny','corretges',2,r=>{const a=pick([30,40,50,60],r),k=pick([2,3,4],r),n=pick([360,600,720,960,1200],r);return num('Una màquina té una entrada de '+n+' rpm i una politja motriu de '+a+' mm. Volem que la sortida giri '+k+' vegades més lentament. Quin diàmetre ha de tenir la politja conduïda?',a*k,'mm','Aïlla D₂ de n₁ · D₁ = n₂ · D₂.',['i = 1/'+k+'.','D₂ = D₁/i = '+a+' · '+k+' = '+a*k+' mm.']);}),
 tmpl('cor-entrada','corretges',2,r=>{const a=pick(dia,r),b=pick(dia,r),n2=pick(speeds,r);return num('La politja motriu de '+a+' mm mou una de '+b+' mm. La conduïda gira a '+n2+' rpm. Calcula les rpm de la motriu.',n2*b/a,'rpm','Fes servir els productes n · D.',['n₁ = n₂ · D₂/D₁.','n₁ = '+n2+' · '+b+'/'+a+' = '+pretty(n2*b/a,'rpm')+'.']);}),
 tmpl('cor-unitats','corretges',3,r=>{const a=pick([4,5,6,8,10,12],r),b=pick(dia,r),n=pick(speeds,r);return num('Una politja motriu de '+a+' cm gira a '+n+' rpm. Mou una politja conduïda de '+b+' mm amb corretja creuada. Quines rpm té la sortida (valor absolut)?',n*a*10/b,'rpm','Expressa els dos diàmetres en mm abans de calcular.',['D₁ = '+a+' cm = '+(a*10)+' mm.','n₂ = '+n+' · '+(a*10)+'/'+b+' = '+pretty(n*a*10/b,'rpm')+'.','El sentit és contrari.']);}),
 tmpl('cor-voltes','corretges',3,r=>{const {a,b,n,out}=belt(r),t=pick([15,30,45],r);return num(beltData(a,b,n)+' Quantes voltes fa la sortida en '+t+' segons?',out*t/60,'voltes','Calcula la velocitat de sortida i converteix el temps a minuts.',['n₂ = '+n+' · '+a+'/'+b+' = '+pretty(out,'rpm')+'.','Voltes = n₂ · '+t+'/60 = '+pretty(out*t/60,'voltes')+'.']);}),
 tmpl('comp-relacio','compostes',1,r=>{const a=pick([.25,.5,1,2],r),b=pick([.5,1,2,4],r);return num('Una transmissió en dues etapes té i₁ = '+format(a)+' i i₂ = '+format(b)+'. Quina relació total té?',a*b,'','Multiplica les dues relacions.',['i_total = i₁ · i₂ = '+format(a)+' · '+format(b)+' = '+format(a*b)+'.']);}),
 tmpl('comp-sortida','compostes',2,r=>{const a=pick([12,15,20],r),b=2*a,c=pick([15,20,24],r),d=pick([2,3],r)*c,n=pick(speeds,r);const out=composta(n,[{tipus:'engranatges',motriu:a,conduit:b},{tipus:'engranatges',motriu:c,conduit:d}]).nOut;return num('A ('+a+' dents) engrana amb B ('+b+' dents). B i C ('+c+' dents) són solidàries; C engrana amb D ('+d+' dents). A gira a '+n+' rpm. Quina velocitat té D?',out,'rpm','Calcula les dues relacions i multiplica-les.',['i₁ = '+a+'/'+b+'; i₂ = '+c+'/'+d+'.','B i C tenen la mateixa velocitat: '+pretty(n*a/b,'rpm')+'.','nD = '+n+' · '+a+'/'+b+' · '+c+'/'+d+' = '+pretty(out,'rpm')+'.']);}),
 tmpl('comp-mixta','compostes',3,r=>{const a=pick(teeth,r),b=pick(teeth,r),c=pick(dia,r),d=pick(dia,r),n=pick(speeds,r),out=composta(n,[{tipus:'engranatges',motriu:a,conduit:b},{tipus:'corretges',motriu:c,conduit:d,creuada:true}]).nOut;return num('Un engranatge de '+a+' dents mou un de '+b+'. La seva roda conduïda comparteix eix amb una politja de '+c+' mm, que mou una altra de '+d+' mm amb corretja creuada. Si l’entrada gira a '+n+' rpm, quina és la velocitat final?',out,'rpm','Combina Z₁/Z₂ amb D₁/D₂.',['i₁ = '+a+'/'+b+'; i₂ = '+c+'/'+d+'.','n_final = '+n+' · '+a+'/'+b+' · '+c+'/'+d+' = '+pretty(out,'rpm')+'.','Dues inversions: sentit final igual.']);}),
 tmpl('comp-inversa','compostes',3,r=>{const a=pick([12,15,20],r),b=a*2,c=pick([12,15,20],r),k=pick([2,3,4],r),d=c*k;return num('En una transmissió composta A→B→C→D, A = '+a+' dents, B = '+b+' dents, C = '+c+' dents i B i C són solidàries. Volem una reducció total de '+(2*k)+':1. Quantes dents ha de tenir D?',d,'dents','Primer aïlla la relació de la segona etapa: i₂ = i_total/i₁.',['i₁ = 1/2; i_total = 1/'+(2*k)+'.','i₂ = (1/'+(2*k)+') / (1/2) = 1/'+k+'.','ZD = ZC · '+k+' = '+d+' dents.'],true);})
];

export function baralla(xs,rng=Math.random){
 const a=[...xs];for(let j=a.length-1;j>0;j--){const i=Math.floor(rng()*(j+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function adaptaPregunta(q,rng=Math.random){
 const options=baralla(q.options.map((text,index)=>({text,correct:index===q.correct})),rng);
 return {...q,type:'choice',options:options.map(o=>o.text),answer:options.findIndex(o=>o.correct),steps:[q.explanation],key:q.id};
}
export function genera(t,rng=Math.random){
 const q=t.make(rng);
 return {...q,id:t.id,tema:t.tema,nivell:t.nivell,key:t.id+':'+q.question};
}
export function filtra(banc,f={}){
 const match=x=>(!f.tema||f.tema==='tot'||x.tema===f.tema)&&(!f.nivell||f.nivell==='tot'||x.nivell===Number(f.nivell));
 return [
  ...(!f.tipus||f.tipus==='tot'||f.tipus==='numeric'?PLANTILLES.filter(match).map(t=>({type:'numeric',item:t})):[]),
  ...(!f.tipus||f.tipus==='tot'||f.tipus==='choice'?banc.filter(match).map(q=>({type:'choice',item:q})):[])
 ];
}
// Cada tipus de pregunta apareix una vegada per cicle. Les dades numèriques canvien entre cicles.
export function creaSessio(banc,f={},rng=Math.random){
 const pool=filtra(banc,f);if(!pool.length)throw new RangeError('No hi ha preguntes amb aquests filtres');
 let queue=[],last=null,seen=new Set();
 return {size:pool.length,next(){
   if(!queue.length){queue=baralla(pool,rng);if(queue.length>1&&queue[0].item.id===last)[queue[0],queue[1]]=[queue[1],queue[0]];}
   const source=queue.shift();last=source.item.id;
   let q=source.type==='choice'?adaptaPregunta(source.item,rng):genera(source.item,rng);
   if(q.type==='numeric'){for(let i=0;i<20&&seen.has(q.key);i++)q=genera(source.item,rng);seen.add(q.key);if(seen.size>500)seen=new Set([q.key]);}
   return q;
 }};
}
export function llegeixNombre(raw){
 const s=String(raw).trim(); const normal=x=>Number(x.replace(',','.'));
 const dec='[+-]?(?:\\d+(?:[.,]\\d+)?|[.,]\\d+)';
 if(new RegExp('^'+dec+'$').test(s)){const n=normal(s);return Number.isFinite(n)?n:null;}
 const f=s.match(new RegExp('^('+dec+')\\s*/\\s*('+dec+')$'));
 if(f){const a=normal(f[1]),b=normal(f[2]);return b!==0&&Number.isFinite(a/b)?a/b:null;}
 return null;
}
export function corregeix(q,raw){
 if(q.type==='choice'){
   if(raw===null||raw===undefined||raw===''||!Number.isInteger(Number(raw))||Number(raw)<0||Number(raw)>=q.options.length)return {valid:false,correct:false};
   return {valid:true,correct:Number(raw)===q.answer};
 }
 const n=llegeixNombre(raw);
 if(n===null||n<0)return {valid:false,correct:false};
 if(q.integer&&!Number.isInteger(n))return {valid:true,correct:false};
 return {valid:true,correct:Math.abs(n-q.answer)<=(q.integer?1e-9:.005000001)};
}
export const resposta=q=>q.type==='choice'?q.options[q.answer]:pretty(q.answer,q.unit);
