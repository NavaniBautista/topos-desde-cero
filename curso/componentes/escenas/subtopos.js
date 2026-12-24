// Capítulo 18. Los subtopos de las gráficas, abiertos y cerrados, y mirar sobre un objeto.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio} from '../dibujo.js';
import {va,vuelve,obj,ronda,enGrados} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x);

// ---------- 18.1 Gavillificar una gráfica ----------
// m: cuántas flechas hay de 1 a 1, de 1 a 2, de 2 a 1 y de 2 a 2.
const TOPO=['solo lo máximo','las puntas cubren a E','el vacío cubre a V','todo'];
function dosV(P,m,T,o=1){
 const [a,b]=P,q=k=>({T:T(k),g:3.6});
 return op(o,veces(red(m[0]),i=>vuelve(a,i?135:225,{r:19,R:16,...q(0)})).join('')+veces(red(m[3]),i=>vuelve(b,i?45:-45,{r:19,R:16,...q(3)})).join('')
  +veces(red(m[1]),i=>va(a,b,{ra:18,rb:19,c:18+i*22,...q(1)})).join('')+veces(red(m[2]),i=>va(b,a,{ra:18,rb:19,c:18+i*22,...q(2)})).join('')
  +P.map((p,i)=>punto(...p,16,C.S,C.lamina,2.4)+fuerte(p[0],p[1]+5.5,i+1,C.sobre,15)).join(''));
}
const TM=['X','Y','T','R'];
export const subGraf=escena({
 tam:[680,362],
 controles:[elige('j','Qué cubre',TOPO,'P')],sueltos:['m'],
 inicio:{j:uno(0,4),m:[0,2,0,0],t:0,s:0},libre:{t:1,s:1},ajuste:{j:uno(0,4),m:[1,2,0,0],t:1,s:1},
 pasos:[{ms:1800,a:{t:1,s:1},ventana:{t:[0,.45],s:[.5,1]}},{ms:2000,a:{j:()=>uno(1,4),s:u=>u}},{ms:2000,a:{j:()=>uno(2,4),s:u=>u}},{ms:1700,a:{j:()=>uno(3,4),s:u=>u}}],
 zonas:({m})=>veces(4,k=>({x:92+(k%2)*56,y:236+(k>>1)*52,w:50,h:46,nombre:`Flechas de ${(k>>1)+1} a ${k%2+1}: ${red(m[k])}`,parche:{m:m.map((x,i)=>i===k?(red(x)+1)%3:x)},ms:0})),
 dibuja({j,m,t,s}){
  const J=cual(j),M=m.map(red),n=M.reduce((a,b)=>a+b,0),es=[true,M.every(x=>x===1),false,false][J];let c='';
  c+=op(t,mat(40,40,'F',{t:26})+rect(20,54,270,146,C.niebla,'none',0,18))+dosV([[95,127],[215,127]],m,k=>TM[k],t);
  c+=op(t,mat(66,264,'1',{t:18})+mat(66,316,'2',{t:18})+texto(145,228,'cuántas flechas de cada una a cada una',C.grafito,14.5)+veces(4,k=>rect(92+(k%2)*56,236+(k>>1)*52,50,46,C.caja,C[TM[k]],2,9)+fuerte(117+(k%2)*56,266+(k>>1)*52,M[k],C[TM[k]+'t'],20)).join(''));
  c+=op(s,va([308,127],[366,127],{T:'P',ra:0,rb:0,g:4})+mat(336,108,'j^*',{t:22,color:C.Pt})+rect(384,54,278,146,C.Ps,'none',0,18)+mat(404,40,'j^*F',{t:26,color:C.Pt,ancla:'start'}));
  if(J===0)c+=dosV([[463,127],[583,127]],m,k=>TM[k],s);
  else if(J===1)c+=dosV([[463,127],[583,127]],[1,1,1,1],()=>'P',s);
  else{const L=J===3?1:n,p=[523,127];c+=op(s,veces(Math.min(L,8),i=>vuelve(p,90-i*360/Math.max(L,1),{r:L>4?20:23,R:16,T:J===3?'P':TM[(()=>{let a=i,k=0;while(k<3&&a>=M[k])a-=M[k++];return k})()],g:3.6})).join('')+punto(...p,15,C.S,C.lamina,2.4))}
  c+=op(s,juicio(396,256,es?1:0,'F ya era una gavilla')+texto(396,296,'Los objetos del subtopos son',C.grafito,15.5,'start')+texto(396,319,['todas las gráficas','las de una flecha por pareja','las de un solo vértice','solo el lazo'][J],C.Pt,16.5,'start','font-weight="650"'));
  return [lamina('',c,{w:680,h:362,desc:'Una gráfica y la gavilla que le toca con cada una de las cuatro topologías'})];
 },
 lee({j,m}){const J=cual(j),n=m.reduce((a,b)=>a+red(b),0);return [`Con la topología trivial toda pregavilla es gavilla, y nada cambia.`,`Una flecha queda decidida por sus dos puntas. Sobra lo repetido y se agrega lo que falta: <b>exactamente una</b> por pareja. El topos de estas gavillas es el de los conjuntos, los de vértices.`,`El vacío cubre a ${v('V')}, así que solo queda un vértice. Las ${n} flechas se vuelven lazos. El topos también es el de los conjuntos, ahora los de flechas.`,`Todo está cubierto por nada, y solo queda la gavilla terminal. Es el <b>topos trivial</b>.`][J]},
 meta:({j,m})=>cual(j)===1&&m.every(x=>red(x)===1)
});

// ---------- 18.3 Abiertos y cerrados ----------
const AR=[[238,54],[126,158],[350,158],[66,268],[186,268],[290,268],[410,268]],PA=[null,0,0,1,1,2,2],baja=(a,b)=>{while(b!==null&&b!==a)b=PA[b];return b===a}; // b está abajo de a
const en7=Y=>veces(7,i=>i).filter(i=>Y[i]>.5);
const abi=Y=>en7(Y).every(a=>veces(7,b=>b).every(b=>!baja(a,b)||Y[b]>.5)),cer=Y=>abi(Y.map(x=>x>.5?0:1)),con=Y=>en7(Y).every(a=>en7(Y).every(b=>!baja(a,b)||veces(7,c=>c).every(c=>!(baja(a,c)&&baja(c,b))||Y[c]>.5)));
export const abreCierra=escena({
 tam:[680,332],controles:[],sueltos:['Y'],
 inicio:{Y:veces(7,()=>0),t:0,j:0},libre:{t:1,j:1},ajuste:{Y:[1,0,0,0,1,0,0],t:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{Y:[0,1,0,1,1,0,0],j:1}},{ms:1600,a:{Y:()=>[1,0,1,0,0,0,0]}},{ms:1600,a:{Y:()=>[1,0,0,1,0,0,0]}}],
 zonas:({Y})=>AR.map((p,i)=>({x:p[0],y:p[1],r:26,nombre:`Objeto ${i+1}, ${Y[i]>.5?'en el subtopos':'fuera'}`,puesta:Y[i]>.5,parche:{Y:Y.map((x,m)=>m===i?(x>.5?0:1):x)},ms:260})),
 dibuja({Y,t,j}){
  const a=abi(Y),b=cer(Y),l=con(Y);let c='';
  c+=PA.map((q,i)=>q===null?'':va(AR[i],AR[q],{ra:24,rb:25,g:Y[i]>.5&&Y[q]>.5?4:2.6,T:Y[i]>.5&&Y[q]>.5?'P':'N',color:Y[i]>.5&&Y[q]>.5?'':C.suave,u:fase(t,.1+i*.07,.4+i*.07)})).join('');
  c+=AR.map((p,i)=>op(fase(t,i*.07,.3+i*.07),punto(...p,21,mezcla(0,1,Y[i])>.5?C.P:C.caja,Y[i]>.5?C.lamina:C.suave,2.4)+fuerte(p[0],p[1]+6,i+1,Y[i]>.5?C.sobre:C.grafito,17))).join('');
  c+=op(j,juicio(462,84,a?1:0,'abierto: baja completo')+juicio(462,126,b?1:0,'cerrado: sube completo')+juicio(462,168,l?1:0,'localmente cerrado')+texto(480,196,'sin huecos en medio',C.grafito,15,'start'));
  return [lamina('',c,{w:680,h:332,desc:'Un orden de siete objetos y los que se escogieron para formar un subtopos'})];
 },
 lee({Y}){const a=abi(Y),b=cer(Y),n=en7(Y).length;return a&&b?(n?'Es todo el topos, que es abierto y cerrado.':'Es el subtopos vacío, el trivial. Es abierto y cerrado.'):a?'Con cada objeto está todo lo que tiene debajo. Es un subtopos <b>abierto</b>, y lo que falta es su complemento cerrado.':b?'Con cada objeto está todo lo que tiene arriba. Es un subtopos <b>cerrado</b>.':con(Y)?'No es abierto ni cerrado, pero es la intersección de uno abierto y uno cerrado.':'Hay un hueco entre dos objetos escogidos. No es ninguna de las tres cosas, y de todos modos es un subtopos.'},
 meta:({Y})=>!abi(Y)&&!cer(Y)&&con(Y)
});

// ---------- 18.4 Una gráfica sobre otra ----------
const HX=ronda(6,180,178,112,90),G3=ronda(3,520,150,74,90),T3=['X','Y','T'];
const vale=(k,i)=>(red(k[i])+1)%3===red(k[(i+1)%6]);
export const sobreG=escena({
 tam:[680,352],controles:[],sueltos:['k'],
 inicio:{k:[0,1,2,0,1,2],t:0,g:0,c:0},libre:{t:1,g:1,c:1},ajuste:{k:[0,1,1,0,2,2],t:1,g:1,c:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{g:1}},{ms:1700,a:{c:1}},{ms:1700,a:{k:()=>[0,1,2,1,1,2]}}],
 zonas:({k})=>HX.map((p,i)=>({x:p[0],y:p[1],r:24,nombre:`Vértice ${i+1}, va al ${red(k[i])+1}`,parche:{k:k.map((x,j)=>j===i?(red(x)+1)%3:x)},ms:0})),
 dibuja({k,t,g,c:K}){
  let c=op(t,mat(38,42,'H',{t:26})+mat(180,186,'',{t:20}));
  c+=HX.map((p,i)=>{const ok=vale(k,i);return va(p,HX[(i+1)%6],{T:K>.5?(ok?T3[red(k[i])]:'Q'):'N',ra:19,rb:20,g:4,guion:K>.5&&!ok,u:fase(t,i*.08,.4+i*.08)})}).join('');
  c+=HX.map((p,i)=>op(fase(t,i*.08,.3+i*.08),punto(...p,17,K>.5?C[T3[red(k[i])]]:C.N,C.lamina,2.4)+(K>.5?fuerte(p[0],p[1]+6,red(k[i])+1,C.sobre,16):''))).join('');
  c+=op(g,mat(620,42,'G',{t:26})+va([330,178],[402,178],{T:'Z',ra:0,rb:0,g:4})+G3.map((p,i)=>va(p,G3[(i+1)%3],{T:T3[i],ra:21,rb:22,g:4.4})).join('')+G3.map((p,i)=>punto(...p,18,C[T3[i]],C.lamina,2.4)+fuerte(p[0],p[1]+6.5,i+1,C.sobre,17)).join(''));
  const n=veces(6,i=>vale(k,i)).filter(Boolean).length,f=veces(3,j=>k.filter(x=>red(x)===j).length);
  c+=op(K,veces(3,j=>rect(414+j*76,266,68,44,C[T3[j]+'s'],'none',0,11)+fuerte(448+j*76,295,f[j],C[T3[j]+'t'],20)).join('')+texto(526,334,'vértices sobre cada uno',C.grafito,15));
  c+=op(K,texto(180,184,n===6?'es una flecha':`${6-n} mal`,n===6?C.St:C.Qt,17,'middle','font-weight="650"'));
  return [lamina('',c,{w:680,h:352,desc:'Un ciclo de seis vértices que se manda a un ciclo de tres'})];
 },
 lee({k}){const n=veces(6,i=>vale(k,i)).filter(Boolean).length;return n===6?`Cada flecha de ${v('H')} va a una flecha de ${v('G')}. Esto es un <b>objeto del topos sobre ${v('G')}</b>, una gráfica pintada con las piezas de ${v('G')}.`:`Hay ${plural(6-n,'flecha','flechas')} de ${v('H')} que no caen en ninguna flecha de ${v('G')}. De cada color solo se puede pasar al siguiente.`},
 meta:({k})=>veces(6,i=>vale(k,i)).every(Boolean)
});
