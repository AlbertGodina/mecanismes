import {engranatges,corretges,trenSimple,composta} from './transmissio.mjs';
import {format} from './exercicis.mjs';
const int=(id,label,min,max,step=1,value=20)=>({id,label,min,max,step,value,type:'number'});
const z=(id,label)=>int(id,label,10,60,1,20);
const d=(id,label)=>int(id,label,20,200,5,60);
const mount={id:'muntatge',label:'Muntatge de la corretja',type:'select',options:[['oberta','Oberta'],['creuada','Creuada']],value:'oberta'};
const count={id:'rodes',label:'Nombre de rodes',type:'select',options:[['3','3 rodes'],['4','4 rodes']],value:'4'};
const check=(label,ok)=>({label,ok});
const near=(a,b)=>Math.abs(a-b)<1e-8;
const stage=(tipus,motriu,conduit,creuada=false)=>({tipus,motriu,conduit,creuada});
export const REPTES=[
 {id:'reductor',title:'Un motor per al muntacàrregues',level:1,tema:'engranatges',rpm:1200,target:300,
  intro:'Un motor de taller gira a 1.200 rpm, però volem que l’eix del mecanisme giri a 300 rpm. Dissenya una transmissió reductora amb dos engranatges externs.',
  requirements:['300 rpm de sortida.','Un parell d’engranatges amb 10–60 dents cadascun.'],
  fields:[z('a','Dents de la roda motriu A'),z('b','Dents de la roda conduïda B')],
  calc:v=>engranatges(1200,v.a,v.b),
  criteria:r=>[check('Velocitat final: 300 rpm',near(r.nOut,300))],
  detail:v=>'i = '+v.a+'/'+v.b+'; n₂ = 1.200 · '+v.a+'/'+v.b+'.',
  hint:'Cal que la relació sigui 300/1.200 = 1/4. Com han de ser les dents de les dues rodes?',
  example:'A = 10 dents i B = 40 dents. i = 1/4; n₂ = 300 rpm. Hi ha altres parells vàlids.',
  reflection:'Si la roda conduïda és més gran, com canvia el parell ideal de sortida?',
  sim:'engranatges'},
 {id:'ventilador',title:'Un ventilador més ràpid',level:1,tema:'corretges',rpm:240,target:480,
  intro:'El motor d’un ventilador gira a 240 rpm. Amb dues politges i una corretja, volem fer girar el ventilador a 480 rpm sense invertir-ne el sentit.',
  requirements:['480 rpm de sortida.','Mateix sentit de gir.','Diàmetres entre 20 i 200 mm, en passos de 5 mm.'],
  fields:[d('a','Diàmetre motriu A (mm)'),d('b','Diàmetre conduït B (mm)'),mount],
  calc:v=>corretges(240,v.a,v.b,v.muntatge==='creuada'),
  criteria:r=>[check('Velocitat final: 480 rpm',near(r.nOut,480)),check('Mateix sentit de gir',r.sentit===1)],
  detail:v=>'i = '+v.a+'/'+v.b+'; n₂ = 240 · '+v.a+'/'+v.b+'.',
  hint:'Per multiplicar la velocitat per dos cal i = 2. Quin muntatge manté el sentit de gir?',
  example:'A = 80 mm, B = 40 mm, corretja oberta. i = 2; n₂ = 480 rpm.',
  reflection:'Què canviaria si mantinguessis els diàmetres però creuessis la corretja?',
  sim:'corretges'},
 {id:'roda-boja',title:'Transportador amb roda intermèdia',level:2,tema:'tren',rpm:600,target:300,
  intro:'Un transportador necessita girar a la meitat de la velocitat del motor (600 rpm), però ha de mantenir-ne el sentit. Has de triar un tren simple de tres o quatre engranatges.',
  requirements:['300 rpm de sortida.','Mateix sentit de gir.','Cada roda té 10–60 dents.'],
  fields:[count,z('a','Dents A'),z('b','Dents B'),z('c','Dents C'),{...z('d','Dents D'),conditional:'4'}],
  calc:v=>trenSimple(600,[v.a,v.b,v.c,...(v.rodes==='4'?[v.d]:[])]),
  criteria:r=>[check('Velocitat final: 300 rpm',near(r.nOut,300)),check('Mateix sentit de gir',r.sentit===1)],
  detail:v=>'Tren simple: i = '+v.a+'/'+(v.rodes==='4'?v.d:v.c)+'. Hi ha '+(Number(v.rodes)-1)+' contactes.',
  hint:'La relació només depèn de les rodes dels extrems; el sentit depèn del nombre de contactes.',
  example:'Tres rodes: A = 20, B = 30, C = 40 dents. i = 1/2 i dues inversions.',
  reflection:'Si canvies el nombre de dents de B, què passa amb la seva velocitat i amb la velocitat final?',
  sim:'tren'},
 {id:'reductor-doble',title:'Reductor de dues etapes',level:3,tema:'compostes',rpm:1200,target:100,
  intro:'Un motor de 1.200 rpm ha de moure un eix a només 100 rpm. Utilitza dues etapes d’engranatges externs: A engrana amb B, B i C estan fixades al mateix eix, i C engrana amb D. Cada etapa ha de ser reductora.',
  requirements:['100 rpm de sortida (reducció total 12:1).','Les dues etapes han de ser reductores.','Quatre rodes de 10–60 dents.'],
  fields:[z('a','Dents A (motriu)'),z('b','Dents B (eix comú)'),z('c','Dents C (eix comú)'),z('d','Dents D (sortida)')],
  calc:v=>composta(1200,[stage('engranatges',v.a,v.b),stage('engranatges',v.c,v.d)]),
  criteria:(r,v)=>[check('Velocitat final: 100 rpm',near(r.nOut,100)),check('Primera etapa reductora',v.a<v.b),check('Segona etapa reductora',v.c<v.d)],
  detail:v=>'i₁ = '+v.a+'/'+v.b+'; i₂ = '+v.c+'/'+v.d+'; n_final = 1.200 · i₁ · i₂.',
  hint:'Busca dos factors reductors que, multiplicats, donin 1/12. Per exemple, pensa en 3 × 4.',
  example:'A = 20, B = 60, C = 15, D = 60 dents. i_total = (1/3) · (1/4) = 1/12.',
  reflection:'Per què B i C tenen les mateixes rpm encara que no tinguin el mateix nombre de dents?',
  sim:'composta'},
 {id:'mixta',title:'Transmissió mixta amb inversió',level:3,tema:'compostes',rpm:480,target:480,
  intro:'Dissenya una transmissió per a una màquina que mantingui les 480 rpm d’entrada però inverteixi el sentit. La primera etapa és un engranament extern reductor. La roda conduïda comparteix eix amb la politja motriu de la segona etapa.',
  requirements:['480 rpm de sortida.','Sentit contrari.','Primera etapa reductora.','Dents 10–60 i diàmetres 20–200 mm en passos de 5 mm.'],
  fields:[z('a','Dents de la roda motriu'),z('b','Dents de la roda conduïda'),d('c','Diàmetre de la politja motriu (mm)'),d('d','Diàmetre de la politja conduïda (mm)'),mount],
  calc:v=>composta(480,[stage('engranatges',v.a,v.b),stage('corretges',v.c,v.d,v.muntatge==='creuada')]),
  criteria:(r,v)=>[check('Velocitat final: 480 rpm',near(r.nOut,480)),check('Sentit contrari',r.sentit===-1),check('Primera etapa reductora',v.a<v.b)],
  detail:v=>'i₁ = '+v.a+'/'+v.b+'; i₂ = '+v.c+'/'+v.d+'; n_final = 480 · i₁ · i₂.',
  hint:'Si la primera etapa redueix a la meitat, la segona ha de multiplicar per dos. Quina corretja no afegeix una segona inversió?',
  example:'20 i 40 dents, 100 i 50 mm, corretja oberta. i_total = (1/2) · 2 = 1; sentit contrari.',
  reflection:'Què passaria si substituïssim la corretja oberta per una de creuada?',
  sim:null}
];
export function avaluaRepte(repte,raw){
 const v={};
 for(const f of repte.fields){
   if(f.conditional&&String(raw.rodes)!==f.conditional)continue;
   if(f.type==='select'){
     if(!f.options.some(([value])=>value===String(raw[f.id])))return {valid:false,error:'Selecciona una opció vàlida per a '+f.label+'.'};
     v[f.id]=String(raw[f.id]);
   }else{
     const n=Number(raw[f.id]);
     if(raw[f.id]===''||raw[f.id]===null||raw[f.id]===undefined||!Number.isInteger(n)||n<f.min||n>f.max||(n-f.min)%f.step!==0)return {valid:false,error:f.label+': introdueix un enter entre '+f.min+' i '+f.max+' (pas '+f.step+').'};
     v[f.id]=n;
   }
 }
 const result=repte.calc(v),criteria=repte.criteria(result,v);
 return {valid:true,success:criteria.every(c=>c.ok),result,criteria,calculation:repte.detail(v)+' Resultat: '+format(result.nOut)+' rpm.'};
}
