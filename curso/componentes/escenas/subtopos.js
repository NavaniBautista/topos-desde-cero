// Capítulo 18. Los subtopos de las gráficas, los de una recta, abiertos y cerrados, y mirar sobre un objeto.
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
  c+=op(t,mat(66,264,'1',{t:18})+mat(66,316,'2',{t:18})+texto(145,228,'flechas de uno a otro',C.grafito,14.5)+veces(4,k=>rect(92+(k%2)*56,236+(k>>1)*52,50,46,C.caja,C[TM[k]],2,9)+fuerte(117+(k%2)*56,266+(k>>1)*52,M[k],C[TM[k]+'t'],20)).join(''));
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

// ---------- 18.3 Cuentas con las partes de una recta ----------
// La recta se corta en 5 puntos y 6 pedazos. De cada pedazo una parte guarda nada (0), solo el polvo de la topología densa (1) o todo (2).
const CORTE=[204,256,308,412,516],BORDE=[114,...CORTE,634];
const PARTE=[{n:'un cerrado',c:[0,2,2,2,0,0],p:[1,1,1,1,0]},{n:'un abierto',c:[0,0,0,2,2,0],p:[0,0,0,1,0]},{n:'dos puntos',c:[0,0,0,0,0,0],p:[0,1,0,1,0]},{n:'la parte densa',c:[1,1,1,1,1,1],p:[0,0,0,0,0]},{n:'toda la recta',c:[2,2,2,2,2,2],p:[1,1,1,1,1]}];
const CUENTA=[{n:'unir',s:'∨',c:Math.max,p:(x,y)=>x|y},{n:'intersectar',s:'∧',c:Math.min,p:(x,y)=>x&y},{n:'quitar',s:'∖',c:(x,y)=>x===1&&y===1?0:y===2?0:x,p:(x,y)=>x&(1-y)}];
const opera=(k,A,B)=>({c:A.c.map((x,i)=>CUENTA[k].c(x,B.c[i])),p:A.p.map((x,i)=>CUENTA[k].p(x,B.p[i]))});
const conPuntos=Q=>Q.p.some(Boolean)||Q.c.includes(2),hay=Q=>conPuntos(Q)||Q.c.includes(1);
// Varias partes a la vez, cada una con su peso: así una se convierte en otra.
function pintaParte(y,W,T,o=1){
 const s=i=>W.reduce((q,[w,P])=>q+(P.c[i]===2?w:0),0),d=i=>W.reduce((q,[w,P])=>q+(P.c[i]===1?w:0),0),z=i=>W.reduce((q,[w,P])=>q+(P.p[i]&&!(P.c[i]===2&&P.c[i+1]===2)?w:0),0),h=i=>W.reduce((q,[w,P])=>q+(!P.p[i]&&(P.c[i]===2||P.c[i+1]===2)?w:0),0);
 return op(o,linea([[102,y],[646,y]],C.suave,1.7)+trazo(`M108 ${y-6}l-8 6l8 6M640 ${y-6}l8 6l-8 6`,C.suave,1.7)
  +veces(6,i=>op(d(i),veces(Math.round((BORDE[i+1]-BORDE[i])/13),k=>{const x=BORDE[i]+6.5+k*13;return punto(x,y+[-7,5,-2,8,-5,2][k%6],2.1,C[T])+(x+6<BORDE[6]?punto(x+6,y+[3,-6,7,-3,6,-8][k%6],1.6,C[T]):'')}).join(''))).join('')
  +veces(6,i=>op(s(i),rect(BORDE[i]-.5,y-5,BORDE[i+1]-BORDE[i]+1,10,C[T]))).join('')
  +CORTE.map((x,i)=>op(h(i),punto(x,y,7.5,C.lamina,C[T],3))+op(z(i),punto(x,y,8.5,C[T],C.lamina,2))).join(''));
}
export const partes=escena({
 tam:[680,330],
 controles:[elige('a','A',PARTE.map(q=>q.n),'X'),elige('b','B',PARTE.map(q=>q.n),'Y'),elige('o','La cuenta',CUENTA.map(q=>q.n),'S')],
 inicio:{a:uno(0,5),b:uno(1,5),o:uno(0,3),t:0,r:0,j:0},libre:{t:1,r:1,j:1},ajuste:{a:uno(0,5),b:uno(1,5),o:uno(2,3),t:1,r:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{r:1,j:1}},{ms:1900,a:{a:()=>uno(0,5),b:uno(3,5),o:uno(1,3)},ventana:{b:[0,.6],o:[.4,1]}},{ms:1900,a:{a:uno(4,5),o:uno(2,3)}}],
 dibuja({a,b,o,t,r,j}){
  const Wa=a.map((w,i)=>[w,PARTE[i]]).filter(q=>q[0]>.01),Wb=b.map((w,i)=>[w,PARTE[i]]).filter(q=>q[0]>.01),k=cual(o);
  const Wr=o.flatMap((w,m)=>w>.01?Wa.flatMap(([x,P])=>Wb.map(([y,Q])=>[w*x*y,opera(m,P,Q)])):[]),R=opera(k,PARTE[cual(a)],PARTE[cual(b)]);
  let c=op(fase(t,0,.4),mat(56,63,'A',{t:27,color:C.Xt}))+pintaParte(54,Wa,'X',fase(t,.1,.6))+op(fase(t,.4,.8),mat(56,131,'B',{t:27,color:C.Yt}))+pintaParte(122,Wb,'Y',fase(t,.5,1));
  c+=op(r,rect(14,164,652,96,C.Ss,'none',0,18)+CUENTA.map((q,m)=>op(o[m],mat(56,220,`A ${q.s} B`,{t:22,color:C.St}))).join('')+pintaParte(212,Wr,'S'));
  c+=op(j,juicio(120,294,conPuntos(R)?1:0,'tiene puntos')+juicio(300,294,hay(R)?1:0,'no es la parte vacía'));
  return [lamina('',c,{w:680,h:330,desc:'Tres rectas: en las dos primeras están las partes A y B, y en la tercera el resultado de la cuenta'})];
 },
 lee({a,b,o,r}){const A=PARTE[cual(a)],B=PARTE[cual(b)],k=cual(o),R=opera(k,A,B),polvo=R.c.includes(1);
  return r<.5?`${v('A')} es ${A.n} y ${v('B')} es ${B.n}.`:!hay(R)?'No queda nada. Es el subtopos trivial.':!conPuntos(R)?(k===1&&cual(a)!==cual(b)?`${v('A')} y ${v('B')} <b>se intersectan, y no tienen ningún punto en común</b>.`:'Lo que queda no tiene ningún punto, y no es vacío.'):k===2&&A.c.every((x,i)=>x===R.c[i])&&A.p.every((x,i)=>x===R.p[i])&&B.c.includes(1)?`A ${v('A')} se le quitó algo y <b>no cambió nada</b>.`:polvo?'Donde se ve el polvo no hay puntos, pero hay algo.':'Sale lo mismo que con los conjuntos de puntos.'},
 meta:({a,b,o})=>{const R=opera(1,PARTE[cual(a)],PARTE[cual(b)]);return cual(o)===1&&cual(a)!==cual(b)&&hay(R)&&!conPuntos(R)}
});

// ---------- 18.5 Abiertos y cerrados ----------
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
