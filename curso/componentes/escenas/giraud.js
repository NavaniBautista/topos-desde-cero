// Capítulos 13 y 14. El examen de Giraud, repartir en partes iguales, funtores que cuentan y cocientes por un grupo.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,ovalo} from '../dibujo.js';
import {va,obj,enGrados,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {plural,mod} from './comun.js';

// ---------- 13.2 El examen ----------
const PROP=['límites finitos','todos los colímites','las relaciones de equivalencia son efectivas','todo epi es un cociente','los colímites se dejan jalar','una familia separante'];
const CATS=[
 {n:'conjuntos',ok:[1,1,1,1,1,1],arte:(x,y)=>[[-26,-8],[4,-20],[28,4],[-8,18],[-34,20]].map(([a,b],i)=>punto(x+a,y+b,7.5,C['XYTSR'[i]],C.lamina,2)).join('')},
 {n:'gráficas',ok:[1,1,1,1,1,1],arte:(x,y)=>va([x-34,y+18],[x,y-20],{T:'X',ra:9,rb:10,g:3})+va([x,y-20],[x+34,y+18],{T:'Y',ra:9,rb:10,g:3})+va([x-34,y+18],[x+34,y+18],{T:'T',ra:9,rb:10,g:3})+[[-34,18],[0,-20],[34,18]].map(([a,b])=>punto(x+a,y+b,7,C.N,C.lamina,2)).join('')},
 {n:'conjuntos finitos',ok:[1,0,1,1,1,1],arte:(x,y)=>mat(x,y+8,'⦃1, 2, 3⦄',{t:26})},
 {n:'grupos abelianos',ok:[1,1,1,1,0,1],arte:(x,y)=>mat(x,y+8,'ℤ ⊕ ℤ/2',{t:25})},
 {n:'espacios',ok:[1,1,0,0,0,1],arte:(x,y)=>ovalo(x-12,y,34,24,C.Xs,C.X,2.2,'stroke-dasharray="6 5"')+ovalo(x+16,y+3,32,22,C.Ys,C.Y,2.2,'stroke-dasharray="6 5" fill-opacity=".6"')},
 {n:'los abiertos de un espacio',ok:[1,1,1,0,1,1],arte:(x,y)=>mat(x,y+8,'V ⊆ U ⊆ X',{t:23})}
];
const PORQUE=[
 'Los conjuntos pasan todas las pruebas. De ellos salió la lista.','Las gráficas son pregavillas, así que forman un topos.',
 'Solo le falta la suma de una infinidad de conjuntos. Todo lo demás lo cumple.',
 'La suma de dos grupos no se deja jalar, como en la figura 11.2. Es lo único que falla.',
 'Una función continua y suprayectiva puede no ser un cociente, y un cociente deja de serlo al multiplicar por ciertos espacios.',
 'Aquí toda flecha es epi, hasta la inclusión de un abierto en otro más grande. Y esa no es un cociente.'];
export const examen=escena({
 tam:[660,346],
 controles:[elige('k','Categoría',CATS.map(c=>c.n),'Y')],
 inicio:{k:uno(0,6),t:0,p:0},libre:{t:1,p:1},ajuste:{k:uno(4,6),t:1,p:1},
 pasos:[{ms:2200,a:{t:1,p:1},ventana:{t:[0,.3],p:[.3,1]}},{ms:2300,a:{p:u=>u,k:()=>uno(5,6)}},{ms:2300,a:{p:u=>u,k:()=>uno(4,6)}},{ms:2300,a:{p:u=>u,k:()=>uno(1,6)}}],
 dibuja({k,t,p}){
  const K=CATS[cual(k)],bien=K.ok.every(Boolean),pal=K.n.split(' '),cor=pal.length>2?[pal.slice(0,2).join(' '),pal.slice(2).join(' ')]:[K.n];
  let c=op(t,rect(16,26,196,186,C.Ys,'none',0,20)+K.arte(114,94)+cor.map((s,i)=>texto(114,166+i*22-(cor.length-1)*6,s,C.tinta,17,'middle','font-weight="650"')).join(''));
  c+=PROP.map((n,i)=>{const y=48+i*51,u=fase(p,i*.13,i*.13+.22);return op(t,linea([[236,y+25],[648,y+25]],i<5?C.linea:'none',1.3)+texto(278,y+6,n,C.tinta,16.5,'start'))+op(u,(K.ok[i]?si:no)(250,y,13))}).join('');
  c+=op(fase(p,.82,1),rect(16,236,196,66,bien?C.Ss:C.Qs,bien?C.S:C.Q,2.4,14)+fuerte(114,276,bien?'es un topos':'no es un topos',bien?C.St:C.Qt,19));
  return [lamina('',c,{w:660,h:346,desc:`Las seis condiciones de Giraud para la categoría ${K.n}`})];
 },
 lee({k}){return PORQUE[cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 13.3 Repartir en partes iguales ----------
export const dividir=escena({
 tam:[660,340],
 controles:[elige('I','I',['ℤ','ℝ/ℤ'],'Z'),barra('n','n',1,6,1,'X'),barra('y','f(n)',0,12,1,'Y',x=>cifra(x))],
 inicio:{I:[1,0],n:3,y:12,t:0,s:0},libre:{t:1,s:1},ajuste:{I:[1,0],n:5,y:7,t:1,s:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1900,a:{s:1}},{ms:1900,a:{y:7}},{ms:2200,a:{I:()=>[0,1],s:u=>u}}],
 dibuja({I,n,y,t,s}){
  const Z=cual(I)===0,N=Math.round(n),x=y/N,ok=!Z||Math.abs(x-Math.round(x))<1e-6,T=ok?'S':'Q';let c='';
  // La pregunta: extender f de nℤ a todo ℤ.
  const a=[62,96],b=[62,232],i=[196,96];
  c+=op(t,va(a,b,{T:'N',mono:true,g:3,ra:24,rb:22})+va(a,i,{T:'Y',n:'f',g:3.4,ra:32,rb:30,t:23})+va(b,i,{T:ok?'S':'Q',n:'g',guion:true,g:3.4,ra:26,rb:28,lado:-1,t:23,u:s})+mat(a[0],a[1]+8,`${N}ℤ`,{t:26})+mat(b[0],b[1]+8,'ℤ',{t:26})+mat(i[0],i[1]+8,Z?'ℤ':'ℝ/ℤ',{t:26,color:C.Zt}));
  c+=op(s,mat(128,300,`${N} · g(1) = f(${N})`,{t:22,color:C[T+'t']}));
  if(Z){
   const X=q=>284+q*29.5,Y=196;
   c+=op(t,linea([[X(0)-8,Y],[X(12)+8,Y]],C.suave,2)+veces(13,q=>linea([[X(q),Y-7],[X(q),Y+7]],C.suave,2)+(q%2?'':texto(X(q),Y+30,q,C.grafito,15))).join('')+punto(X(y),Y,10,C.Y,C.lamina,2.4));
   const U=entre(s)*N;
   if(y>.05)c+=veces(N,j=>{const u=entre(U-j);if(u<=0)return '';const p=X(x*j),q=X(x*(j+1)),h=Math.min(74,22+(q-p)*.32);return porCamino(veces(21,k=>{const w=k/20;return [mezcla(p,q,w),Y-11-4*h*w*(1-w)]}),{T,g:3.4,u})}).join('');
   c+=op(s,punto(X(x),Y,8.5,C[T],C.lamina,2.2)+texto(X(6),266,y<.05?'el cero siempre se reparte':ok?`cada salto mide ${cifra(x)}`:'los saltos caen entre dos enteros',C[T+'t'],16.5,'middle','font-weight="650"'));
  }else{
   const o=[462,166],R=106,A=q=>90-30*q,P=(q,r=R)=>enGrados(...o,r,A(q));
   c+=punto(...o,R,'none',C.suave,2.4)+veces(12,q=>linea([P(q,R-6),P(q,R+6)],C.suave,2)).join('')+mat(o[0],o[1]-R+27,'0',{t:20})+punto(...P(y),10.5,C.Y,C.lamina,2.4);
   const U=entre(s)*N;
   if(y>.05)c+=veces(N,j=>{const u=entre(U-j);if(u<=0)return '';return porCamino(veces(25,k=>{const w=k/24;return P(x*(j+w),R+11+26*4*w*(1-w)*.55)}),{T:'S',g:3.2,u,cabeza:11})}).join('');
   c+=op(s,punto(...P(x),8.5,C.S,C.lamina,2.2)+texto(o[0],o[1]-2,'un ángulo',C.St,16,'middle','font-weight="650"')+texto(o[0],o[1]+20,'siempre se reparte',C.St,16,'middle','font-weight="650"')+texto(o[0],o[1]+R+50,`y hay ${plural(N,'manera','maneras')} de hacerlo`,C.grafito,15.5));
  }
  return [lamina('',c,{w:660,h:340,desc:'Una función definida en los múltiplos de n que se quiere extender a todos los enteros'})];
 },
 lee({I,n,y}){const N=Math.round(n),Y=Math.round(y);return cual(I)===1?`En el círculo cualquier vuelta se puede partir en ${plural(N,'parte igual','partes iguales')}. ${v('f')} <b>siempre se extiende</b>.`:Y%N===0?`Como ${Y} = ${N} × ${Y/N}, basta con ${v('g')}(1) = ${Y/N}. <b>Se extiende.</b>`:`Haría falta un entero ${v('x')} con ${N}${v('x')} = ${Y}, y no hay. <b>No se extiende.</b>`},
 meta:({I,n,y})=>cual(I)===0&&Math.round(n)===5&&Math.round(y)>0&&Math.round(y)%5===0
});

// ---------- 14.1 Funtores que cuentan ----------
const dosP=(x,y,f)=>f(x-13,y,0)+f(x+13,y,1);
const pto=T=>(x,y)=>punto(x,y,8,T?C[T]:C.caja,T?C.lamina:C.suave,2.2),R3=['X','Y','P'];
const CUENTA=[
 {n:'subconjuntos',uno:2,g1:i=>pto(i?'S':''),g2:v=>(x,y)=>dosP(x,y,(a,b,j)=>pto(v[j]?'S':'')(a,b)),en:(i,j)=>[[i,j]],quien:['lo representa','{no, sí}']},
 {n:'pintar con 3 colores',uno:3,g1:i=>pto(R3[i]),g2:v=>(x,y)=>dosP(x,y,(a,b,j)=>pto(R3[v[j]])(a,b)),en:(i,j)=>[[i,j]],quien:['lo representa el','conjunto de colores']},
 {n:'relaciones de equivalencia',uno:1,g1:()=>pto('N'),g2:v=>(x,y)=>(v?rect(x-26,y-13,52,26,C.Ts,C.T,2.2,13):'')+dosP(x,y,(a,b)=>pto('N')(a,b)),en:()=>[0,1],quien:['nadie lo','representa']},
 {n:'preórdenes',uno:1,g1:()=>pto('N'),g2:v=>(x,y)=>(v&1?va([x-22,y],[x+22,y],{T:'T',ra:9,rb:10,g:2.6,cabeza:10,c:v===3?8:0}):'')+(v&2?va([x+22,y],[x-22,y],{T:'T',ra:9,rb:10,g:2.6,cabeza:10,c:v===3?8:0}):'')+pto('N')(x-22,y)+pto('N')(x+22,y),en:()=>[0,1,2,3],quien:['nadie lo','representa']}
];
export const funtores=escena({
 tam:[660,350],
 controles:[elige('k','F(n) son',CUENTA.map(c=>c.n),'Y')],
 inicio:{k:uno(0,4),t:0,s:0,q:0},libre:{t:1,s:1,q:1},ajuste:{k:uno(1,4),t:1,s:1,q:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2000,a:{s:1}},{ms:1500,a:{q:1}},{ms:2200,a:{k:()=>uno(2,4),s:u=>u}}],
 dibuja({k,t,s,q}){
  const F=CUENTA[cual(k)],m=F.uno,l=[186,104,72][m-1],x0=128,y0=94;let c='';
  c+=op(t,mat(x0+m*l/2,36,'F(1)',{t:22,color:C.Xt})+mat(52,y0+m*l/2+(m===1?-34:8),'F(1)',{t:22,color:C.Yt})+veces(m,i=>F.g1(i)(x0+(i+.5)*l,66)+F.g1(i)(m===1?52:98,y0+(i+.5)*l)).join(''));
  let n=0,mal=false;
  c+=veces(m,i=>veces(m,j=>{const e=F.en(i,j);n+=e.length;const b=e.length===1,x=x0+j*l,y=y0+i*l;if(!b)mal=true;
   return op(t,rect(x+2,y+2,l-4,l-4,s>.6?(b?C.Ss:C.Qs):C.caja,s>.6?(b?C.S:C.Q):C.linea,s>.6?2.2:1.5,10))+e.map((w,a)=>{const u=fase(s,(i*m+j+a)*.05,.5+(i*m+j+a)*.05),cx=x+l/2,cy=y+l/2+(a-(e.length-1)/2)*42;return op(u,F.g2(Array.isArray(w)?[j,i]:w)(cx,cy))}).join('')}).join('')).join('');
  c+=op(t,texto(x0+m*l/2,y0+m*l+34,'cada casilla, una pareja de F(1) × F(1)',C.grafito,15.5));
  const x=530;
  c+=op(s,mat(x,76,'F(2)',{t:23})+fuerte(x-44,126,n,mal?C.Qt:C.St,40)+fuerte(x,122,mal?'≠':'=',C.grafito,28)+fuerte(x+44,126,m*m,C.tinta,40)+texto(x-44,152,'hay',C.grafito,15)+texto(x+44,152,'tocan',C.grafito,15));
  c+=op(q,rect(x-104,184,208,96,mal?C.Qs:C.Ss,'none',0,16)+(mal?no:si)(x,208,13)+F.quien.map((w,i)=>texto(x,244+i*22,w,mal?C.Qt:C.St,16.5,'middle','font-weight="650"')).join(''));
  return [lamina('',c,{w:660,h:350,desc:`Los elementos de F(2) acomodados según sus dos restricciones, cuando F(n) son ${F.n}`})];
 },
 lee({k}){return ['Un subconjunto de un conjunto de dos elementos se conoce mirando cada elemento por separado. Por eso basta con saber cuántos hay en un punto.','Pintar dos puntos es pintar cada uno. Hay 3 × 3 = 9 maneras.','En un punto solo hay una relación de equivalencia. Pero en dos puntos hay <b>dos</b>, y las dos se ven igual en cada punto.','En dos puntos hay cuatro preórdenes: ninguno abajo del otro, uno abajo del otro, al revés, o los dos equivalentes. En cada punto <b>se ven todos iguales</b>.'][cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 14.2 Parejas de la misma órbita ----------
export const orbitaPar=escena({
 tam:[680,350],
 controles:[elige('a','El grupo',['media vuelta','espejo'],'R'),barra('x','Punto x',0,360,15,'X',x=>Math.round(x)+'°')],
 inicio:{a:[1,0],x:45,t:0,q:0,r:0},libre:{t:1,q:1,r:1},ajuste:{a:[0,1],x:75,t:1,q:1,r:1},
 pasos:[{ms:1900,a:{t:1,x:75}},{ms:1900,a:{q:1,x:120}},{ms:2400,a:{r:1,x:240}},{ms:2600,a:{a:()=>[0,1],x:u=>mezcla(60,180,u)}}],
 dibuja({a,x,t,q,r}){
  const E=cual(a)===1,g=E?mod(360-x,360):mod(x+180,360),o=[100,180],R=74,P=(z,O=o,W=R)=>enGrados(...O,W,90-z),fijo=E&&(Math.abs(mod(x,180))<.01||Math.abs(mod(x,180)-180)<.01);let c='';
  c+=op(t,(E?linea([[o[0],o[1]-R-22],[o[0],o[1]+R+22]],C.P,2.4,'none','stroke-dasharray="7 6"'):punto(...o,5,C.P))+punto(...o,R,'none',C.linea,6)+linea([P(x),P(g)],C.suave,2,'none','stroke-dasharray="4 5"')+punto(...P(g),11,C.Y,C.lamina,2.4)+punto(...P(x),fijo?6.5:11,C.X,C.lamina,2.4)+mat(o[0],56,'X',{t:25}));
  const O=[272,180];
  c+=op(q,va([190,180],[218,180],{T:'Z',ra:0,rb:0,g:3.4})+mat(O[0],56,'G\\X',{t:25,color:C.St})+(E?linea([[O[0],O[1]-R],[O[0],O[1]+R]],C.linea,6)+punto(O[0],O[1]-R,7,C.P,C.lamina,2)+punto(O[0],O[1]+R,7,C.P,C.lamina,2)+punto(O[0],O[1]-R*Math.cos(x*Math.PI/180),11,C.S,C.lamina,2.4):punto(...O,R*.56,'none',C.linea,6)+punto(...P(2*x,O,R*.56),11,C.S,C.lamina,2.4)));
  // El cuadrado X × X con las parejas de la misma órbita.
  const l=424,u=72,s=226,X=z=>l+z/360*s,Y=z=>u+s-z/360*s;
  c+=op(r,rect(l,u,s,s,C.caja,C.suave,1.8,4)+mat(l+s/2,56,'X × X',{t:24})+linea([[X(0),Y(0)],[X(360),Y(360)]],C.X,4.2)+(E?linea([[X(0),Y(360)],[X(360),Y(0)]],C.Y,4.2):linea([[X(0),Y(180)],[X(180),Y(360)]],C.Y,4.2)+linea([[X(180),Y(0)],[X(360),Y(180)]],C.Y,4.2)));
  if(E)c+=op(r,[[0,0],[180,180],[360,360],[0,360],[360,0]].map(([i,j])=>punto(X(i),Y(j),i===180||i===j||true?8:0,'none',C.Q,3)).join(''));
  c+=op(r,linea([[X(x),Y(0)],[X(x),Y(360)]],C.suave,1.6,'none','stroke-dasharray="4 5"')+punto(X(x),Y(E?360-x:g),9.5,C.Y,C.lamina,2.2)+punto(X(x),Y(x),fijo?5.5:9.5,C.X,C.lamina,2.2)+mat(X(x),u+s+26,'x',{t:22}));
  return [lamina('',c,{w:680,h:350,desc:'Un círculo con una simetría, su cociente y las parejas de puntos de la misma órbita'})];
 },
 lee({a,x}){const E=cual(a)===1,f=E&&Math.abs(Math.round(x)%180)<.5;return !E?`Cada punto tiene otro en su órbita, siempre distinto. Las parejas forman <b>dos curvas que no se tocan</b>, una por cada elemento del grupo.`:f?`Aquí el espejo no mueve a ${v('x')}. Las dos curvas <b>se cruzan</b>, y una sola pareja viene de dos elementos del grupo.`:`En casi todos los puntos hay dos parejas. Mueve ${v('x')} hasta donde el espejo no lo cambie.`},
 meta:({a,x})=>cual(a)===1&&Math.abs(Math.round(x)%180)<.5
});
