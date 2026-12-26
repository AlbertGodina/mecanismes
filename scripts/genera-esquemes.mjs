import {writeFileSync} from 'node:fs';
import {camiDents, radiPrimitiu, fasesTren, centresTren, camiCorretja} from '../assets/js/geometria.mjs';
const ink='#24364d', blue='#285890', fills=['#e3edf8','#f4e7d2','#e8edf0','#f4e7d2'];
const text=(x,y,s,size=17,weight=400)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'">'+s+'</text>';
const svg=(w,h,title,desc,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-labelledby="t d"><title id="t">'+title+'</title><desc id="d">'+desc+'</desc><rect width="'+w+'" height="'+h+'" rx="12" fill="#f3f5f8"/><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0 L6 3 L0 6Z" fill="'+blue+'"/></marker></defs><g font-family="system-ui,sans-serif" fill="'+ink+'">'+body+'</g></svg>';
function gear(z,m,x,y,phase,fill,dir){
 const r=radiPrimitiu(z,m), ar=Math.max(11,r*.48);
 return '<g transform="translate('+x+' '+y+')"><path d="'+camiDents(z,m)+'" transform="rotate('+(phase*180/Math.PI)+')" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.25" stroke-linejoin="round"/><circle r="'+r+'" fill="none" stroke="'+blue+'" stroke-width="1.7" stroke-dasharray="6 5"/><circle r="5" fill="#fff" stroke="'+ink+'" stroke-width="1.7"/><path d="M '+(dir>0?-ar:ar)+' 0 A '+ar+' '+ar+' 0 0 '+(dir>0?1:0)+' 0 '+(-ar)+'" fill="none" stroke="'+blue+'" stroke-width="2.6" marker-end="url(#arrow)"/></g>';
}
function train(z,m,x,y,phases,colors){
 const xs=centresTren(z,m,x);
 return {xs,body:z.map((n,j)=>gear(n,m,xs[j],y,phases[j],colors[j],j%2?-1:1)).join('')};
}
const save=(name,data)=>writeFileSync(new URL('../assets/img/'+name+'.svg',import.meta.url),data);
{
 const t=train([20,40],6.1,178,180,fasesTren([20,40]),fills);
 save('engranatges',svg(600,365,'Parell d’engranatges amb evolvent','20 dents mouen 40 dents; els cercles primitius són tangents i el gir és contrari.',t.body+text(t.xs[0],28,'Motriu',19,650)+text(t.xs[1],28,'Conduït',19,650)+text(t.xs[0],333,'20 dents · 120 rpm',16)+text(t.xs[1],333,'40 dents · 60 rpm',16)+text(300,355,'Gir contrari · sistema reductor',15,650)));
}
{
 const t=train([20,30,40],5.5,126,150,fasesTren([20,30,40]),[fills[0],fills[2],fills[1]]);
 save('tren',svg(640,320,'Tren simple de tres engranatges','Tres engranatges externs de 20, 30 i 40 dents; A i C giren igual.',t.body+text(t.xs[0],24,'A · Entrada',17,650)+text(t.xs[1],24,'B · Roda boja',17,650)+text(t.xs[2],24,'C · Sortida',17,650)+text(t.xs[0],282,'20 dents',17)+text(t.xs[1],282,'30 dents',17)+text(t.xs[2],282,'40 dents',17)+text(320,307,'Dos contactes · A i C giren igual',16,650)));
}
{
 const m=5.6,bx=245,top=137,bottom=354,ax=bx-radiPrimitiu(36,m),dx=bx+radiPrimitiu(40,m);
 const ab=fasesTren([12,24]),cd=fasesTren([10,30]);
 let body='<path d="M '+bx+' '+top+' V '+bottom+'" stroke="'+blue+'" stroke-width="3.5" stroke-dasharray="8 5"/>';
 body+=gear(12,m,ax,top,ab[0],fills[0],1)+gear(24,m,bx,top,ab[1],fills[1],-1)+gear(10,m,bx,bottom,cd[0],fills[1],-1)+gear(30,m,dx,bottom,cd[1],fills[0],1);
 body+=text(ax,34,'A · 12 dents',16,650)+text(bx,34,'B · 24 dents',16,650)+text(bx,466,'C · 10 dents',16,650)+text(dx,466,'D · 30 dents',16,650);
 body+='<path d="M '+(bx+6)+' 235 H 339" fill="none" stroke="'+blue+'" stroke-width="1.5"/><rect x="340" y="214" width="270" height="50" rx="6" fill="#e1e9f2"/>'+text(475,235,'B i C: mateix eix',17,650)+text(475,254,'Mateixa velocitat i sentit',14);
 body+=text(516,89,'Etapa 1',15,650)+text(516,375,'Etapa 2',15,650);
 save('composta',svg(640,488,'Transmissió composta en dues etapes','A engrana amb B; l’eix comú transmet la rotació de B a C. C engrana amb D. Etiquetes separades del dibuix.',body));
}
{
 let body='';
 for(const [y,cross] of [[113,false],[315,true]]){
   const x1=172,x2=455,r1=38,r2=68;
   body+=text(320,y-84,cross?'Corretja creuada':'Corretja oberta',18,650);
   body+='<path d="'+camiCorretja(x1,x2,y,r1,r2,cross)+'" fill="none" stroke="#45566b" stroke-width="5"/>';
   for(const [x,r,dir,fill] of [[x1,r1,1,fills[0]],[x2,r2,cross?-1:1,fills[1]]]){
    let a=r*.55;
    body+='<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.5"/><circle r="'+r+'" fill="none" stroke="#45566b" stroke-width="2"/><circle r="5" fill="#fff" stroke="'+ink+'"/><path d="M '+(dir>0?-a:a)+' 0 A '+a+' '+a+' 0 0 '+(dir>0?1:0)+' 0 '+(-a)+'" fill="none" stroke="'+blue+'" stroke-width="2.5" marker-end="url(#arrow)"/></g>';
   }
   body+=text(x1,y+87,'Motriu',15)+text(x2,y+87,'Conduïda',15)+text(320,y+72,cross?'Sentit contrari':'Mateix sentit',16,650);
 }
 save('corretges',svg(640,425,'Corretges oberta i creuada','Corretges contínues amb trajectòries tangents a les politges.',body));
}
