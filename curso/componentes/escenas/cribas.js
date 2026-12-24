// Capítulo 6. Cribas, imagen inversa, los tres axiomas, qué cubre en cada topología y las topologías de una categoría finita.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,lista,juicio} from '../dibujo.js';
import {va,obj,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

// ---------- El muro ----------
// Un intervalo partido a la mitad una y otra vez. La pieza n tiene por mitades a 2n y 2n+1. Una criba es una lista de 16 ceros y unos.
export const TODAS=veces(15,i=>i+1);
export const piso=n=>Math.floor(Math.log2(n));
export const parte=(n,m)=>{while(n>m)n>>=1;return n===m}; // n está dentro de m
export const genera=v=>veces(16,n=>n&&v.some(m=>parte(n,m))?1:0);
export const enCriba=S=>TODAS.filter(n=>S[n]>.5);
export const maximas=S=>enCriba(S).filter(n=>n===1||!(S[n>>1]>.5));
export const cubre=(S,u)=>S[u]>.5||(u<8&&cubre(S,2*u)&&cubre(S,2*u+1));
export const pulsa=(S,n)=>S[n]>.5?S.map((x,m)=>m&&parte(n,m)?0:x):S.map((x,m)=>m&&parte(m,n)?1:x);
export const lugarDe=(n,[x,y,w,h],raiz=1)=>{const k=piso(n)-piso(raiz),i=n-(raiz<<k),l=w/2**k;return [x+i*l,y+k*h,l,h]};
export const muro=(caja,S,{raiz=1,T='S',o=1,extra=()=>null,t=1,letra=true,sep=3}={})=>op(o,TODAS.filter(n=>parte(n,raiz)).map(n=>{
 const [x,y,w,h]=lugarDe(n,caja,raiz),k=piso(n)-piso(raiz),e=extra(n)||{},on=S[n]>.5,Q=e.T||(on?T:''),a=fase(t,k*.2,k*.2+.4);
 return op(a*(e.o??1),rect(x+sep/2,y+sep/2,w-sep,h-sep,Q?C[Q+'s']:C.caja,Q?C[Q]:C.linea,Q?2.4:1.5,7,e.raya?'stroke-dasharray="6 5"':''))}).join(''));
const zonasMuro=(caja,que,raiz=1)=>TODAS.filter(n=>parte(n,raiz)).map(n=>{const [x,y,w,h]=lugarDe(n,caja,raiz);return {x,y,w,h,...que(n)}});
const NOM=n=>`pieza ${n-2**piso(n)+1} del piso ${piso(n)+1}`;

// ---------- 6.1 Una criba ----------
const M1=[40,58,560,62];
export const criba=escena({
 tam:[640,330],controles:[],sueltos:['S'],
 inicio:{S:genera([]),t:0,m:0},libre:{t:1,m:0},ajuste:{S:genera([5,12]),t:1,m:0},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{S:genera([3])}},{ms:1700,a:{S:genera([5,12])}},{ms:1500,a:{S:genera([1])}}],
 zonas:({S})=>zonasMuro(M1,n=>({nombre:`${NOM(n)}, ${S[n]>.5?'en la criba':'fuera'}`,puesta:S[n]>.5,parche:{S:pulsa(S,n)},ms:0})),
 dibuja({S,t}){
  const g=maximas(S);let c=muro(M1,S,{t});
  c+=mat(M1[0]+M1[2]/2,34,'X',{t:26});
  c+=op(t,g.filter(n=>n>1||S[1]>.5).map(n=>{const [x,y,w,h]=lugarDe(n,M1);return punto(x+w/2,y+h/2,8,C.S,C.lamina,2.2)}).join(''));
  c+=op(t,texto(M1[0]+M1[2]/2,326,g.length?`${plural(enCriba(S).length,'flecha','flechas')}, y con ${g.length===1?'una':g.length} se generan todas`:'la criba vacía',C.grafito,16));
  return [lamina('',c,{w:640,h:330,desc:'Un muro de piezas, cada una partida en dos mitades, con una criba marcada'})];
 },
 lee({S}){const n=enCriba(S).length,g=maximas(S).length;return n===0?'La criba vacía también es una criba. No tiene ninguna flecha y la condición se cumple.':n===15?'Es la criba <b>máxima</b>. La genera la identidad de '+v('X')+'.':`Tiene ${plural(n,'flecha','flechas')}. Al poner una pieza entran todas sus partes, y al quitarla salen todas las que la contienen.`},
 meta:({S})=>enCriba(S).length===5
});

// ---------- 6.2 Imagen inversa ----------
const M2=[24,58,300,54],M3=[372,58,250,54],SEP=genera([4,5,13]);
export const jalar=escena({
 tam:[650,330],controles:[],sueltos:['u'],
 inicio:{u:6,t:0,h:0,q:0},libre:{t:1,h:1,q:1},ajuste:{u:6,t:1,h:1,q:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1500,a:{h:1}},{ms:1500,a:{q:1}},{ms:1900,a:{u:()=>4,h:u=>fase(u,.1,.6),q:u=>fase(u,.5,1)}}],
 zonas:({u})=>zonasMuro(M2,n=>({nombre:`Tomar U como la ${NOM(n)}`,puesta:Math.round(u)===n,parche:{u:n},ms:0})),
 dibuja({u,t,h,q}){
  const U=Math.round(u),[x,y,w,H]=lugarDe(U,M2),hojas=3-piso(U);
  let c=muro(M2,SEP,{t})+mat(M2[0]+M2[2]/2,36,'X',{t:25})+op(t,mat(M2[0]+M2[2]/2,304,'S',{t:24,color:C.St}));
  c+=op(h,rect(x-1,y-1,w+2,H*(4-piso(U))+2,'none',C.X,3.4,9)+va([M3[0]-6,M3[1]+27],[Math.max(x+w,M2[0]+M2[2]*.0)+4,y+27],{T:'X',ra:2,rb:4,g:3.4,n:'h',t:23,u:h,c:piso(U)?-10*piso(U):0}));
  const alto=M3[3],caja=[M3[0],M3[1],M3[2],alto];
  c+=op(h,muro(caja,q>.5?SEP:veces(16,()=>0),{raiz:U})+rect(M3[0]-3,M3[1]-3,M3[2]+6,alto*(hojas+1)+6,'none',C.X,3.4,11)+mat(M3[0]+M3[2]/2,36,'U',{t:25,color:C.Xt}));
  const m=SEP[U]>.5,z=cubre(SEP,U),nada=!TODAS.some(n=>parte(n,U)&&SEP[n]>.5);
  c+=op(q,mat(M3[0]+M3[2]/2,304,'h^{*}S',{t:24,color:C.St})+texto(M3[0]+M3[2]/2,M3[1]+alto*(hojas+1)+26,m?'es toda':nada?'es vacía':z?'no es toda, pero cubre':'no alcanza a cubrir',m||z?C.St:C.Qt,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:650,h:330,desc:'Una criba sobre X y lo que le toca a una de sus piezas'})];
 },
 lee({u}){const U=Math.round(u),m=SEP[U]>.5,nada=!TODAS.some(n=>parte(n,U)&&SEP[n]>.5),z=cubre(SEP,U);return m?`${v('U')} está en ${v('S')}, así que todas sus partes también. ${v('h')}*${v('S')} es <b>la máxima</b>.`:nada?`Ninguna parte de ${v('U')} está en ${v('S')}. ${v('h')}*${v('S')} es <b>la vacía</b>.`:z?`${v('U')} no está en ${v('S')}, pero sus dos mitades sí. Entre los pedazos de ${v('S')} <b>alcanzan a cubrirlo</b>.`:`En ${v('U')} hay partes que están en ${v('S')} y partes que no.`},
 meta:({u})=>{const U=Math.round(u);return !(SEP[U]>.5)&&cubre(SEP,U)}
});

// ---------- 6.3 Los axiomas ----------
const M4=[40,56,560,56];
export const axiomas=escena({
 tam:[640,352],controles:[],sueltos:['S'],
 inicio:{S:genera([1]),k:0,t:0},libre:{t:1,k:2},ajuste:{S:genera([2,6]),t:1,k:2},
 pasos:[{ms:1400,a:{t:1}},{ms:1700,a:{S:genera([2,3]),k:1}},{ms:1900,a:{S:genera([2,6,14,15]),k:2}},{ms:1900,a:{S:genera([4,5,12,13,7])}}],
 zonas:({S})=>zonasMuro(M4,n=>({nombre:`${NOM(n)}, ${S[n]>.5?'en la criba':'fuera'}`,puesta:S[n]>.5,parche:{S:pulsa(S,n)},ms:0})),
 dibuja({S,k,t}){
  const todo=cubre(S,1),g=maximas(S);
  let c=muro(M4,S,{t,extra:n=>!(S[n]>.5)&&cubre(S,n)?{T:'P',raya:true}:null})+mat(M4[0]+M4[2]/2,34,'X',{t:26});
  c+=op(t,g.map(n=>{const [x,y,w,h]=lugarDe(n,M4);return punto(x+w/2,y+h/2,7.5,C.S,C.lamina,2)}).join(''));
  // Quién queda cubierto en cada mitad.
  const cs=k<.5?1:entre(k);
  c+=op(entre(k-1)*t,[2,3].map(n=>{const [x,,w]=lugarDe(n,M4),ok=cubre(S,n);return (ok?si(x+w/2-52,306,10):no(x+w/2-52,306,10))+texto(x+w/2-36,311,ok?'esta mitad sí':'esta mitad no',ok?C.tinta:C.grafito,15.5,'start')}).join(''));
  c+=op(t,rect(M4[0]+170,324,220,28,todo?C.Ss:C.Qs,'none',0,9)+texto(M4[0]+280,343,todo?'cubre a X':'no cubre a X',todo?C.St:C.Qt,16.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:640,h:356,desc:'Una criba y lo que queda cubierto por ella'})];
 },
 lee({S}){const g=maximas(S),t=cubre(S,1),d=enCriba(S);return t?`Cubre, con ${plural(g.length,'pieza','piezas')} que no se enciman. En dorado, lo que no está en la criba pero queda cubierto por ella.`:d.length?'Todavía queda un hueco. Mira cuál mitad no está cubierta.':'La criba vacía no cubre nada.'},
 meta:({S})=>cubre(S,1)&&maximas(S).length===3
});

// ---------- 6.4 Qué cubre en cada topología ----------
// Cuatro cribas sobre el intervalo [0,1), y lo que opina de ellas cada topología.
const CR=[{n:'todo',p:[[0,1]],j:[1,1,1]},{n:'dos mitades',p:[[0,.5],[.5,1]],j:[0,1,1]},{n:'sin el 0',p:null,j:[0,0,1]},{n:'media',p:[[.5,1]],j:[0,0,0]}],TOPO=['trivial','de siempre','densa'];
export const juzga=escena({
 tam:[640,366],
 controles:[elige('s','Criba',CR.map(c=>c.n),'S'),elige('j','Topología',TOPO,'P')],
 inicio:{s:uno(0,4),j:uno(1,3),t:0,m:0},libre:{t:1,m:1},ajuste:{s:uno(1,4),j:uno(1,3),t:1,m:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1700,a:{s:()=>uno(1,4),t:u=>u,m:1},ventana:{m:[.6,1]}},{ms:2200,a:{s:()=>uno(2,4),t:u=>u}},{ms:1900,a:{j:()=>uno(2,3)}}],
 dibuja({s,j,t,m}){
  const S=CR[cual(s)],J=cual(j),x=z=>50+z*540,ps=S.p||veces(7,i=>[2**-(i+1),2**-i]);
  let c=linea([[x(0),150],[x(1),150]],C.tinta,3)+texto(x(0),178,'0',C.grafito,16)+texto(x(1),178,'1',C.grafito,16)+punto(x(0),150,6.5,C.tinta)+punto(x(1),150,6.5,C.lamina,C.tinta,2.6);
  c+=ps.map(([a,b],i)=>{const u=fase(t,i/ps.length*.6,i/ps.length*.6+.4),w=x(b)-x(a);return op(u,rect(x(a)+1.2,84-(1-u)*30,Math.max(1.5,w-2.4),52,C.Ss,C.S,2.4,Math.min(8,w/3)))}).join('');
  if(!S.p)c+=op(fase(t,.7,1),texto(x(.5),64,'mitades cada vez más chicas, y ninguna tiene al 0',C.grafito,16));
  // La tabla de opiniones.
  const cx=i=>302+i*116,fy=i=>236+i*31;
  c+=op(m,TOPO.map((n,i)=>rect(cx(i)-54,208,108,152,i===J?C.Ps:'none','none',0,10)+texto(cx(i),224,n,i===J?C.Pt:C.grafito,15.5,'middle',i===J?'font-weight="700"':'')).join('')
   +CR.map((r,i)=>texto(232,fy(i)+15,r.n,i===cual(s)?C.St:C.grafito,15.5,'end',i===cual(s)?'font-weight="700"':'')+r.j.map((q,k)=>q?si(cx(k),fy(i)+10,i===cual(s)&&k===J?12:8.5,i===cual(s)||k===J?1:.45):no(cx(k),fy(i)+10,i===cual(s)&&k===J?12:8.5,i===cual(s)||k===J?1:.45)).join('')).join(''));
  return [lamina('',c,{w:640,h:366,desc:'Cuatro cribas sobre un intervalo y qué topologías las aceptan'})];
 },
 lee({s,j}){const S=cual(s),J=cual(j),ok=CR[S].j[J];return [[`La criba máxima cubre en todas las topologías. Lo pide el primer axioma.`],[ok?'Entre las dos mitades está todo el intervalo.':'En la trivial solo cubre la criba máxima, y esta no tiene a la identidad.'],[J===2?'Cualquier pedacito del intervalo, por chico que sea, tiene adentro una pieza de la criba. <b>Es densa, y eso basta aquí.</b>':J===1?'La unión no tiene al 0, así que no es todo el intervalo.':'En la trivial solo cubre la máxima.'],['Cerca del 0 no hay ninguna pieza. No cubre en ninguna de las tres.']][S][0]},
 meta:({s,j})=>cual(s)===2&&cual(j)===2
});

// ---------- 6.5 Las topologías de un orden finito ----------
const QP={X:[150,64],b:[70,186],c:[230,186],a:[150,308]},QN=['a','b','c','X'],BAJO={a:['a'],b:['a','b'],c:['a','c'],X:['a','b','c','X']};
export const indivisibles=escena({
 tam:[640,366],controles:[],sueltos:['w'],
 inicio:{w:[1,1,1,1],t:0,r:0},libre:{t:1,r:1},ajuste:{w:[0,1,1,1],t:1,r:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1500,a:{r:1}},{ms:1700,a:{w:[1,1,1,0]}},{ms:1700,a:{w:[0,1,1,0]}}],
 zonas:({w})=>QN.map((n,i)=>({x:QP[n][0],y:QP[n][1],r:26,nombre:`El objeto ${n}, ${w[i]>.5?'indivisible':'divisible'}`,puesta:w[i]>.5,parche:{w:w.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({w,t,r}){
  const O=QN.filter((n,i)=>w[i]>.5);
  let c=[['a','b'],['a','c'],['b','X'],['c','X']].map(([p,q])=>va(QP[p],QP[q],{T:'N',ra:25,rb:26,g:2.8,u:t})).join('');
  c+=QN.map((n,i)=>{const p=QP[n],on=w[i]>.5;return punto(...p,23,on?C.S:C.caja,on?C.lamina:C.S,on?2:2.4,on?'':'stroke-dasharray="6 5"')+mat(p[0],p[1]+8,n,{t:25,color:on?C.sobre:C.St})}).join('');
  // A la derecha, la criba más chica que cubre a cada objeto.
  c+=op(r,texto(470,46,'la criba más chica que cubre a cada uno',C.grafito,15.5)+['X','b','c','a'].map((n,i)=>{const y=84+i*56,g=BAJO[n].filter(m=>O.includes(m)),max=O.includes(n);
   return rect(322,y-26,300,48,max?C.niebla:C.Ps,'none',0,11)+mat(348,y+6,n,{t:24})+mat(382,y+5,':',{t:22})+(g.length?mat(400,y+6,`⦃${g.length===BAJO[n].length||max?BAJO[n].join(', '):[...new Set(g.flatMap(m=>BAJO[m]))].sort().join(', ')}⦄`,{t:21,ancla:'start'}):mat(400,y+6,'∅',{t:23,ancla:'start'}))+texto(608,y+4,max?'solo la máxima':g.length?'le basta con menos':'no necesita nada',max?C.suave:C.Pt,14.5,'end')}).join(''));
  const F=n=>O.includes(n)?`F(${n})`:n==='a'?'1':n==='X'?null:`F(${n})`;
  return [lamina('',c,{w:640,h:366,desc:'Un orden de cuatro objetos en el que se escoge cuáles son indivisibles'})];
 },
 lee({w}){const [a,b,c,X]=w.map(z=>z>.5);return X?(a&&b&&c?'Todos son indivisibles, y solo cubre la criba máxima. Es la topología <b>trivial</b>.':`${v('X')} es indivisible, así que nada más chico lo cubre.`):b&&c&&a?`${v('X')} queda cubierto por ${v('b')} y ${v('c')}, que se enciman en ${v('a')}. Una gavilla cumple ${v('F')}(${v('X')}) = ${v('F')}(${v('b')}) ×<sub>${v('F')}(${v('a')})</sub> ${v('F')}(${v('c')}).`:b&&c?`${v('b')} y ${v('c')} cubren a ${v('X')}, y ${v('a')} queda cubierto por la criba vacía. Es como el <b>conjunto vacío</b>: ${v('F')}(${v('a')}) es un punto.`:!a&&!b&&!c?'Nadie es indivisible y la criba vacía cubre a todos. La única gavilla es la que vale un punto en cada objeto.':`Las piezas indivisibles son ${lista(QN.filter((n,i)=>w[i]>.5).map(n=>v(n)))}. Con ellas se arma lo demás.`},
 meta:({w})=>w[0]>.5&&w[1]>.5&&w[2]>.5&&!(w[3]>.5)
});
