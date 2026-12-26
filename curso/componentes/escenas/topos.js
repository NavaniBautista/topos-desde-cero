// Capítulos 10 y 11. Un sitio más chico, relaciones de equivalencia, sumas que se jalan y el ángulo que no cierra.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio,ovalo} from '../dibujo.js';
import {va,obj,enGrados} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

// ---------- 10.2 ¿Con cuáles basta? ----------
const CX=i=>16+i*160,ALC=q=>q[1]>.5||q[2]>.5||q[3]>.5;
const bolitas=(x,y,n,f,{d=17,r=6}={})=>veces(n,i=>f(x+(i-(n-1)/2)*d,y,i,r)).join('');
export const basta=escena({
 tam:[656,360],controles:[],sueltos:['q'],
 inicio:{q:[1,1,1,1],t:0,p:0},libre:{t:1,p:1},ajuste:{q:[1,1,0,0],t:1,p:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1900,a:{q:()=>[0,1,0,0],p:1}},{ms:1900,a:{q:()=>[0,0,1,0]}},{ms:1700,a:{q:()=>[1,0,0,0]}}],
 zonas:({q})=>veces(4,i=>({x:CX(i),y:34,w:146,h:74,nombre:`El conjunto de ${plural(i,'elemento','elementos')}, ${q[i]>.5?'se conserva':'borrado'}`,puesta:q[i]>.5,parche:{q:q.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({q,t,p}){
  const ok=ALC(q);let c='';
  c+=veces(4,i=>{const on=q[i]>.5,x=CX(i),T=on?'S':'N',a=fase(t,i*.1,.4+i*.1);
   return op(a,rect(x,34,146,74,on?C.Ss:C.caja,on?C.S:C.linea,on?2.8:1.8,14,on?'':'stroke-dasharray="7 6"')+(i?bolitas(x+73,71,i,(X,Y)=>punto(X,Y,8,on?C.S:C.caja,on?C.lamina:C.suave,2),{d:26}):mat(x+73,79,'∅',{t:25,color:on?C.St:C.suave})));
  }).join('');
  c+=op(t,texto(8,22,'los objetos del sitio',C.grafito,15.5,'start')+texto(8,146,'lo que vale la gavilla',C.grafito,15.5,'start'));
  // Los valores: las maneras de pintar n puntos con dos colores.
  c+=veces(4,i=>{const x=CX(i),se=q[i]>.5||i===0||ok,a=fase(t,.35+i*.1,.65+i*.1),n=2**i,cols=i===3?2:1,filas=Math.ceil(n/cols);
   return op(a,rect(x,158,146,152,se?C.Ys:C.niebla,se?C.Y:C.linea,se?2:1.6,16)+(se?veces(n,k=>{const cx=x+73+(k%cols-(cols-1)/2)*70,cy=234+(Math.floor(k/cols)-(filas-1)/2)*32;return i?bolitas(cx,cy,i,(X,Y,j)=>punto(X,Y,7,C[(k>>j)&1?'Y':'X'],C.lamina,1.6),{d:18}):punto(cx,cy,9,C.S,C.lamina,2)}).join(''):fuerte(x+73,244,'?',C.suave,34))
    +mat(x+73,338,['F(0) = 1','F(1) = S','F(2) = S^2','F(3) = S^3'][i],{t:20,color:se?C.tinta:C.suave}))}).join('');
  // Quién reconstruye a quién.
  if(p>.01&&ok){const m=q[1]>.5?1:q[2]>.5?2:3;c+=op(p,veces(4,i=>i===m||q[i]>.5||i===0?'':va([CX(m)+73+(i>m?20:-20),110],[CX(i)+73,156],{T:'S',ra:2,rb:4,g:2.8,c:i>m?10:-10})).join(''))}
  return [lamina('',c,{w:656,h:360,desc:'Los conjuntos de cero a tres elementos y lo que vale en cada uno una gavilla'})];
 },
 lee({q}){const k=veces(4,i=>i).filter(i=>q[i]>.5);return !ALC(q)?`Con ${k.length?'el vacío':'nada'} no se cubre a nadie más. <b>No alcanza</b>: no hay manera de saber quién es ${v('F')}(1).`:q[1]>.5?`Cada conjunto está cubierto por sus puntos. ${v('F')}(${v('n')}) son las maneras de escoger un elemento de ${v('S')} en cada punto. <b>Alcanza.</b>`:`Un conjunto con más de un punto también cubre al punto. ${v('F')}(1) son las secciones que no distinguen entre sus elementos. <b>Alcanza.</b>`},
 meta:({q})=>!(q[1]>.5)&&ALC(q)
});

// ---------- 11.1 Relaciones de equivalencia ----------
const en4=(r,i,j)=>r[4*i+j]>.5,I4=[0,1,2,3];
const refl=r=>I4.every(i=>en4(r,i,i)),sime=r=>I4.every(i=>I4.every(j=>en4(r,i,j)===en4(r,j,i))),tran=r=>I4.every(i=>I4.every(j=>I4.every(k=>!(en4(r,i,j)&&en4(r,j,k))||en4(r,i,k))));
const clases=r=>{const q=[];for(const i of I4){const k=q.findIndex(c=>en4(r,c[0],i));if(k>=0)q[k].push(i);else q.push([i])}return q};
const deClases=(...cs)=>veces(16,n=>cs.some(c=>c.includes(n>>2)&&c.includes(n&3))?1:0),T4=['X','Y','T','R'];
const pares=v=>veces(16,n=>v.some(([i,j])=>4*i+j===n)?1:0);
export const relacion=escena({
 tam:[660,350],controles:[],sueltos:['r'],
 inicio:{r:pares([]),t:0,j:0,q:0},libre:{t:1,j:1,q:1},ajuste:{r:pares([[0,0],[1,1],[2,2],[3,3],[0,1],[1,2]]),t:1,j:1,q:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{r:deClases([0,1],[2,3])}},{ms:1900,a:{j:1,q:1}},{ms:1700,a:{r:()=>deClases([0,1],[2,3]).map((x,n)=>n===6?1:x)}}],
 zonas:({r})=>veces(16,n=>({x:74+(n&3)*58,y:62+(n>>2)*58,w:54,h:54,nombre:`La pareja ${(n>>2)+1}, ${(n&3)+1}, ${r[n]>.5?'en R':'fuera de R'}`,puesta:r[n]>.5,parche:{r:r.map((x,m)=>m===n?(x>.5?0:1):x)},ms:0})),
 dibuja({r,t,j,q}){
  const a=refl(r),b=sime(r),d=tran(r),ok=a&&b&&d,cs=ok?clases(r):[],de=i=>ok?T4[cs.findIndex(c=>c.includes(i))]:'N';
  const bola=(x,y,i,T=de(i))=>punto(x,y,14,C[T],C.lamina,2.2)+fuerte(x,y+5.5,i+1,C.sobre,15.5);
  let c=op(t,I4.map(i=>bola(101+i*58,40,i)+bola(46,89+i*58,i)).join('')+mat(46,46,'X',{t:23}));
  c+=I4.map(i=>I4.map(k=>{const on=r[4*i+k]>.5,T=on?(ok?de(i):'S'):'N';return op(fase(t,(i+k)*.07,.4+(i+k)*.07),rect(74+k*58,62+i*58,54,54,on?C[T+'s']:C.caja,on?C[T]:C.linea,on?2.6:1.5,9)+(on?punto(101+k*58,89+i*58,8,C[T],C.lamina,2):''))}).join('')).join('');
  c+=op(t,mat(190,326,'R ⊆ X × X',{t:22,color:C.St}));
  c+=op(j,juicio(350,48,a?1:0,'reflexiva: toda la diagonal')+juicio(350,80,b?1:0,'simétrica: igual de los dos lados')+juicio(350,112,d?1:0,'transitiva: sin atajos que falten'));
  // El cociente: las cuatro bolas arriba y sus clases abajo.
  const x4=i=>366+i*78;
  c+=op(q,I4.map(i=>bola(x4(i),176,i)).join('')+rect(340,262,290,62,ok?C.Ss:C.niebla,ok?C.S:C.linea,2,24,ok?'':'stroke-dasharray="7 6"')+mat(322,300,'Q',{t:24,ancla:'end',color:ok?C.St:C.suave}));
  if(ok){const px=k=>485+(k-(cs.length-1)/2)*68;c+=op(q,cs.map((s,k)=>s.map(i=>va([x4(i),176],[px(k),293],{T:de(i),ra:17,rb:19,g:3,u:fase(q,.3,1)})).join('')+punto(px(k),293,15,C[T4[k]],C.lamina,2.6)).join(''))}
  else c+=op(q,texto(485,299,'todavía no hay cociente',C.grafito,16));
  return [lamina('',c,{w:660,h:350,desc:'Una relación en un conjunto de cuatro elementos y su cociente'})];
 },
 lee({r}){const a=refl(r),b=sime(r),d=tran(r);if(a&&b&&d){const s=clases(r);return `Es una relación de equivalencia con ${plural(s.length,'clase','clases')}: ${lista(s.map(c=>`{${c.map(i=>i+1).join(', ')}}`))}. ${v('R')} se recupera del cociente: son las parejas que caen en el mismo punto.`}
  const f=[];if(!a)f.push(`le falta la pareja ${I4.filter(i=>!en4(r,i,i)).map(i=>`(${i+1}, ${i+1})`)[0]}`);if(!b){const [i,j]=I4.flatMap(i=>I4.map(j=>[i,j])).find(([i,j])=>en4(r,i,j)&&!en4(r,j,i));f.push(`está (${i+1}, ${j+1}) y no (${j+1}, ${i+1})`)}if(!d){const [i,j,k]=I4.flatMap(i=>I4.flatMap(j=>I4.map(k=>[i,j,k]))).find(([i,j,k])=>en4(r,i,j)&&en4(r,j,k)&&!en4(r,i,k));f.push(`están (${i+1}, ${j+1}) y (${j+1}, ${k+1}), pero no (${i+1}, ${k+1})`)}return `No es de equivalencia, porque ${lista(f)}.`},
 meta:({r})=>refl(r)&&sime(r)&&tran(r)&&clases(r).map(c=>c.length).sort().join()==='1,3'
});

// ---------- 11.2 Jalar una suma ----------
const PF=[[70,96],[112,140],[66,190],[118,236],[196,94],[238,138],[192,186],[240,232]];
export const sumaLinea=escena({
 tam:[660,340],
 controles:[elige('m','En',['conjuntos','espacios vectoriales'],'K'),barra('k','Mover D',0,6,1,'S')],
 inicio:{m:[1,0],k:3,t:0,d:0,e:0},libre:{t:1,d:1,e:1},ajuste:{m:[0,1],k:2,t:1,d:1,e:1},
 pasos:[{ms:1600,a:{t:1}},{ms:1900,a:{d:1,e:1}},{ms:1900,a:{m:()=>[0,1],k:()=>3}},{ms:1900,a:{k:0}}],
 dibuja({m,k,t,d,e}){
  const V=cual(m)===1,o=[156,170];let c='',izq,der;
  if(!V){
   const cx=mezcla(66,244,k/6),w=62,dentro=p=>Math.abs(p[0]-cx)<w;
   c+=op(t,rect(34,58,120,224,C.Xs,C.X,2.2,34)+rect(162,58,116,224,C.Ys,C.Y,2.2,34)+mat(94,44,'A',{t:24,color:C.Xt})+mat(220,44,'B',{t:24,color:C.Yt}));
   c+=op(d,rect(cx-w,74,2*w,192,'none',C.S,3.4,26)+mat(cx,308,'D',{t:24,color:C.St}));
   c+=op(t,PF.map((p,i)=>(d>.5&&dentro(p)?punto(...p,15,C.S):'')+punto(...p,10,C[i<4?'X':'Y'],C.lamina,2)).join(''));
   const a=PF.slice(0,4).filter(dentro).length,b=PF.slice(4).filter(dentro).length;izq=a+b;der=[a,b];
  }else{
   const g=k*15*Math.PI/180,L=118,en=k<.02||k>5.98;
   c+=op(t,rect(26,40,260,260,C.niebla,'none',0,18)+linea([[o[0]-L,o[1]],[o[0]+L,o[1]]],C.X,4.4)+linea([[o[0],o[1]+L],[o[0],o[1]-L]],C.Y,4.4)+mat(o[0]+L-4,o[1]+28,'A',{t:23,color:C.Xt})+mat(o[0]+18,o[1]-L+16,'B',{t:23,color:C.Yt}));
   const x=Math.cos(g),y=Math.sin(g);
   c+=op(d,linea([[o[0]-x*L,o[1]+y*L],[o[0]+x*L,o[1]-y*L]],C.S,4.4,'none',en?'stroke-dasharray="12 9"':'')+mat(o[0]-x*(L-8)-(k>4?20:0),o[1]+y*(L-8)+(k>4?0:-12),'D',{t:23,color:C.St,halo:true})+punto(...o,8,C.P,C.lamina,2.2));
   izq=1;der=k<.02?[1,0]:k>5.98?[0,1]:[0,0];
  }
  const ok=izq===der[0]+der[1],caja=(y,T,f,n)=>rect(316,y,330,84,C[T+'s'],'none',0,16)+mat(334,y+50,f,{t:22,ancla:'start'})+fuerte(606,y+46,n,C[T+'t'],34);
  c+=op(e,caja(52,'S','D ∩ (A + B)',izq)+caja(204,ok?'S':'Q','(D ∩ A) + (D ∩ B)',der[0]+der[1])+fuerte(481,182,ok?'=':'≠',ok?C.St:C.Qt,34)+texto(606,124,V?'dimensión':izq===1?'punto':'puntos',C.grafito,14.5)+texto(606,276,`${der[0]} + ${der[1]}`,C.grafito,15));
  return [lamina('',c,{w:660,h:340,desc:V?'Dos ejes que suman el plano y una recta que gira':'Dos conjuntos ajenos y una parte que toma puntos de los dos'})];
 },
 lee({m,k}){return cual(m)===0?`Los puntos de ${v('D')} que están en la suma son los que están en ${v('A')} más los que están en ${v('B')}. <b>Siempre es igual</b>, muevas lo que muevas.`:k<.02||k>5.98?`Solo cuando ${v('D')} es uno de los dos ejes sale igual.`:`${v('A')} + ${v('B')} es todo el plano y tiene adentro a ${v('D')}. Pero ${v('D')} solo toca a cada eje en el cero. <b>La suma no se deja jalar</b>.`},
 meta:({m,k})=>cual(m)===1&&(k<.02||k>5.98)
});

// ---------- 11.3 El ángulo que no cierra ----------
const RIZO=x=>.16*Math.sin(2*Math.PI*x);
export const angulo=escena({
 tam:[680,360],
 controles:[barra('n','Vueltas de g',-2,3,1,'Y')],
 inicio:{n:1,t:0,s:0,u:0},libre:{t:1,s:1,u:1},ajuste:{n:1,t:1,s:1,u:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1900,a:{s:1,u:.3}},{ms:2600,a:{u:1},parejo:true},{ms:2200,a:{n:0}}],
 dibuja({n,t,s,u}){
  const o=[166,176],R=104,M=16,g=x=>n*x+RIZO(x);let c='';
  c+=op(t,punto(...o,R,'none',C.linea,3)+mat(o[0],o[1]+2,'S^1',{t:25,color:C.grafito})+texto(o[0],o[1]+26,'en cada punto,',C.grafito,14.5)+texto(o[0],o[1]+44,'una manecilla',C.grafito,14.5));
  c+=veces(M,i=>{const x=i/M,p=enGrados(...o,R,90-360*x),a=90-360*g(x),q=enGrados(...p,15,a),on=s>.5&&x<=u+.001,T=on?'S':'Y';return op(fase(t,.1+i*.035,.4+i*.035),punto(...p,19,C[T+'s'],C[T],2)+linea([p,q],C[T],3.8)+punto(...p,3.2,C[T]))}).join('');
  // El ángulo f, desenrollado de 0 a 1.
  const l=356,r=640,arr=Math.max(1,n),aba=Math.min(0,n),e=Math.min(74,236/(arr-aba+.7)),mid=184+e*(arr+aba)/2,X=x=>l+(r-l)*x,Y=y=>mid-e*y;
  c+=op(s,veces(Math.ceil(arr)-Math.floor(aba)+1,i=>{const y=Math.floor(aba)+i;return linea([[l,Y(y)],[r,Y(y)]],C.linea,1.6,'none','stroke-dasharray="4 6"')+texto(l-12,Y(y)+5,cifra(y),C.grafito,15,'end')}).join('')+linea([[l,Y(arr)-16],[l,Y(aba)+16]],C.suave,1.8)+linea([[r,Y(arr)-16],[r,Y(aba)+16]],C.suave,1.8)+texto((l+r)/2,Math.min(350,Y(aba)+44),'una vuelta al círculo',C.grafito,15)+mat(l+20,Y(arr)-24,'f',{t:24,color:C.St}));
  const N=80,ps=veces(N+1,i=>i/N).filter(x=>x<=u+1e-6).map(x=>[X(x),Y(g(x))]);
  c+=op(s,linea(ps,C.S,4.8)+(ps.length?punto(...ps[0],8,C.S,C.lamina,2.2)+punto(...ps.at(-1),8,C.S,C.lamina,2.2):''));
  if(u>.98){const y0=Y(0),y1=Y(n),d=Math.abs(y1-y0);c+=op(s*fase(u,.98,1),d>16?va([r+20,y0],[r+20,y1],{T:'Q',ra:0,rb:0,g:3.4})+fuerte(r+20,(y0+y1)/2+5,'',C.Qt,16):'')+op(s*fase(u,.98,1),d>16?no(r+20,(y0+y1)/2,12):si(r+18,y0,12))}
  return [lamina('',c,{w:680,h:360,desc:'Una función del círculo al círculo, dibujada con manecillas, y su ángulo desenrollado'})];
 },
 lee({n}){const k=Math.round(n);return k===0?`Al dar la vuelta el ángulo regresa a donde empezó. Hay una ${v('f')} continua en todo el círculo con ${v('g')} = e<sup>2πi${v('f')}</sup>.`:`Al dar la vuelta el ángulo termina ${plural(Math.abs(k),'unidad','unidades')} ${k>0?'más arriba':'más abajo'}. Cerca de cada punto hay ángulo, pero <b>en todo el círculo no</b>. Lo que falta es el entero ${cifra(k)}.`},
 meta:({n})=>Math.round(n)===-2
});
