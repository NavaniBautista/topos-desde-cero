// Capítulo 3. El espectro de un anillo: primos como puntos, abiertos de Zariski, fracciones y pegados.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista} from '../dibujo.js';
import {va,vuelve} from '../flechas.js';
import {escena} from '../guion.js';
import {mcd,mod,primos,factores} from './comun.js';

const P=[2,3,5,7,11,13],fact=n=>primos(Math.abs(n)).map(q=>q[0]);
const inv=(a,p)=>veces(p,i=>i).find(i=>mod(a*i,p)===1);
// ---------- 3.1 Un número es una función en los primos ----------
const xp=i=>108+i*88,yv=k=>292-k*17.4;
// Las columnas de residuos: sobre el primo p hay p puntos, del 0 al p−1.
const columnas=(t,val)=>P.map((p,i)=>op(fase(t,i*.09,i*.09+.5),linea([[xp(i),yv(0)],[xp(i),yv(p-1)]],C.linea,2)+veces(p,k=>{const es=val(p)===k;return punto(xp(i),yv(k),es?10:4.4,es?(k?C.X:C.P):C.caja,es?C.lamina:C.suave,es?2.4:1.6)+(es?fuerte(xp(i),yv(k)+4.8,k,k?C.sobre:'#1f1838',13.5):'')}).join(''))).join('');
const piso=(t,{cae=()=>false,hueco=()=>false}={})=>linea([[60,yv(0)+34],[60+544*t,yv(0)+34]],C.tinta,2.4)+P.map((p,i)=>op(fase(t,i*.12,i*.12+.3),punto(xp(i),yv(0)+34,8,hueco(p)?C.lamina:cae(p)?C.P:C.S,hueco(p)?C.Q:C.lamina,hueco(p)?2.6:2)+mat(xp(i),yv(0)+66,`(${p})`,{t:21,color:hueco(p)?C.Qt:C.tinta}))).join('');
export const espectroZ=escena({
 tam:[640,376],
 controles:[barra('n','Número',1,60,1,'X')],
 inicio:{n:12,t:0,c:0,f:0},libre:{t:1,c:1,f:1},ajuste:{n:42,t:1,c:1,f:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{c:1}},{ms:1500,a:{f:1}},{ms:2800,a:{n:35}}],
 dibuja({n,t,c,f}){
  const m=Math.round(n),val=p=>f>.4?mod(m,p):-1,pts=P.map((p,i)=>[xp(i),yv(mod(m,p))]);
  let s=piso(t,{cae:p=>f>.4&&m%p===0})+columnas(c,val);
  s=op(f,linea(pts,C.X,3,'none','opacity=".45"'))+s+op(f,mat(38,yv(mod(m,2))-10,String(m),{t:27,color:C.Xt}));
  // El primo cero está en todos lados.
  s+=op(fase(t,.7,1),mat(622,yv(0)+39,'…',{t:26})+mat(34,yv(0)+42,'(0)',{t:21,color:C.Nt}));
  return [lamina('',s,{w:640,h:376,desc:'Los primos en una recta y, sobre cada uno, sus residuos'})];
 },
 lee({n}){const m=Math.round(n),q=fact(m);return m===1?'El 1 no se anula en ningún primo. Es la función constante 1.':`${m} = ${factores(m)}. Se anula en ${lista(q.map(x=>`(${x})`))}${q.some(x=>x>13)?', aunque no todos caben en el dibujo':''}, y en los demás primos vale su residuo.`},
 meta:({n})=>{const q=fact(Math.round(n));return q.length===2&&q[0]===2&&q[1]===5}
});

// ---------- 3.2 Cubrir el espectro ----------
const OA=[6,4,9],OB=[10,14,5],OC=[15,21,8];
export const cubrir=escena({
 tam:[640,372],
 controles:[elige('a','a',OA.map(String),'X'),elige('b','b',OB.map(String),'Y'),elige('c','c',OC.map(String),'T')],
 inicio:{a:uno(0,3),b:uno(0,3),c:uno(0,3),k:0,q:0},libre:{k:3,q:1},ajuste:{a:uno(1,3),b:uno(0,3),c:uno(2,3),k:3,q:1},
 pasos:[{ms:1400,a:{k:1}},{ms:1500,a:{k:2}},{ms:1500,a:{k:3}},{ms:1500,a:{q:1}}],
 dibuja({a,b,c,k,q}){
  const V=[OA[cual(a)],OB[cual(b)],OC[cual(c)]],T=['X','Y','T'],x=i=>132+i*66,nK=Math.max(1,Math.ceil(k-.001));let s='';
  s+=V.map((f,j)=>{const y=60+j*66,u=entre(k-j);return op(entre(u*3),mat(56,y+8,`D(${f})`,{t:24,color:C[T[j]+'t']})+linea([[98,y],[98+u*400,y]],C[T[j]],6)+P.map((p,i)=>x(i)<98+u*400?(f%p?punto(x(i),y,9,C[T[j]],C.lamina,2):punto(x(i),y,9.5,C.lamina,C[T[j]],2.8)):'').join(''))}).join('');
  const d=V.slice(0,nK).reduce(mcd),Y=276;
  s+=linea([[98,Y],[498,Y]],C.linea,7)+P.map((p,i)=>{const cub=V.slice(0,nK).some((f,j)=>f%p&&k>=j+.6),nada=V.slice(0,nK).every(f=>f%p===0);return punto(x(i),Y,11,cub?C.S:nada?C.Q:C.caja,cub||nada?C.lamina:C.linea,2.2)+mat(x(i),Y+36,`(${p})`,{t:20,color:nada?C.Qt:C.tinta})}).join('')+mat(56,Y+8,'{unión}',{t:19});
  const ok=d===1;
  s+=op(q,rect(516,40,112,190,ok?C.Ss:C.Qs,'none',0,14)+texto(572,72,'mcd',C.grafito,16)+fuerte(572,126,String(d),ok?C.St:C.Qt,46)+texto(572,164,ok?'cubren':'dejan',C.grafito,16)+texto(572,186,ok?'todo':lista(fact(d).map(z=>`(${z})`)),ok?C.grafito:C.Qt,16));
  // Una combinación que da el mcd.
  if(q>0){let r=null;for(let u=-9;u<=9&&!r;u++)for(let w=-9;w<=9&&!r;w++)for(let z=-9;z<=9&&!r;z++)if(u*V[0]+w*V[1]+z*V[2]===d&&Math.abs(u)+Math.abs(w)+Math.abs(z)<=(r?0:7))r=[u,w,z];
   let R=null,m=99;for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++)for(let z=-9;z<=9;z++)if(u*V[0]+w*V[1]+z*V[2]===d){const g=Math.abs(u)+Math.abs(w)+Math.abs(z);if(g<m){m=g;R=[u,w,z]}}
   const ter=R.map((u,i)=>[u,V[i],T[i]]).filter(z=>z[0]),t=ter.map(([u,f,Q],i)=>`${u<0?(i?' − ':'−'):i?' + ':''}${Math.abs(u)===1?'':Math.abs(u)+'·'}[${Q}:${f}]`).join('');
   s+=op(q,mat(298,354,`${d} = ${t}`,{t:25}))}
  return [lamina('',s,{w:640,h:372,desc:'Tres abiertos del espectro de los enteros y lo que cubren juntos'})];
 },
 lee({a,b,c}){const V=[OA[cual(a)],OB[cual(b)],OC[cual(c)]],d=V.reduce(mcd),W=[mcd(V[0],V[1]),mcd(V[0],V[2]),mcd(V[1],V[2])];return d>1?`${lista(V.map(String))} se anulan juntos en ${lista(fact(d).map(z=>`(${z})`))}. Nadie cubre ahí.`:W.every(z=>z>1)?`Entre los tres cubren todo, y ninguna pareja alcanza. A cada pareja le falta un punto.`:`Los tres cubren todo, aunque ya bastaba con dos.`},
 meta:({a,b,c})=>{const V=[OA[cual(a)],OB[cual(b)],OC[cual(c)]];return V.reduce(mcd)===1&&mcd(V[0],V[1])>1&&mcd(V[0],V[2])>1&&mcd(V[1],V[2])>1}
});

// ---------- 3.3 Fracciones: funciones con polos ----------
export const fraccion=escena({
 tam:[640,376],
 controles:[barra('n','Arriba',1,24,1,'X'),barra('d','Abajo',1,24,1,'Q')],
 inicio:{n:7,d:6,t:0,c:0},libre:{t:1,c:1},ajuste:{n:7,d:10,t:1,c:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1700,a:{c:1}},{ms:2200,a:{n:()=>10,d:()=>4,c:u=>fase(u,.2,1)}},{ms:2200,a:{n:()=>12,d:()=>4,c:u=>fase(u,.2,1)}}],
 dibuja({n,d,t,c}){
  const N=Math.round(n),D=Math.round(d),g=mcd(N,D),a=N/g,b=D/g,polo=p=>b%p===0,val=p=>polo(p)||c<.4?-1:mod(a*inv(b,p),p);
  let s='';
  const vivos=P.map((p,i)=>polo(p)?null:[xp(i),yv(val(p)<0?0:val(p))]).filter(Boolean);
  s+=op(c,linea(vivos,C.X,3,'none','opacity=".45"'))+P.map((p,i)=>polo(p)?op(fase(t,i*.12,i*.12+.3),rect(xp(i)-19,60,38,yv(0)-52,C.Qs,'none',0,12)+linea([[xp(i),yv(0)-4],[xp(i),78]],C.Q,3,'none','stroke-dasharray="4 7"')+linea([[xp(i)-7,86],[xp(i),74],[xp(i)+7,86]],C.Q,3)):'').join('');
  s+=piso(1,{cae:p=>c>.4&&!polo(p)&&a%p===0,hueco:polo})+op(c,P.map((p,i)=>polo(p)?'':linea([[xp(i),yv(0)],[xp(i),yv(p-1)]],C.linea,2)+veces(p,k=>{const es=val(p)===k;return punto(xp(i),yv(k),es?10:4.4,es?(k?C.X:C.P):C.caja,es?C.lamina:C.suave,es?2.4:1.6)+(es?fuerte(xp(i),yv(k)+4.8,k,k?C.sobre:'#1f1838',13.5):'')}).join('')).join(''));
  // La fracción, a la izquierda.
  const frac=(x,y,p,q,Tq)=>mat(x,y-9,String(p),{t:26,color:C.Xt})+linea([[x-17,y],[x+17,y]],C.tinta,2)+mat(x,y+25,String(q),{t:26,color:C[Tq+'t']});
  s+=frac(38,150,N,D,b>1?'Q':'N')+(g>1?mat(38,206,'=',{t:22})+(b===1?mat(38,240,String(a),{t:27,color:C.St}):frac(38,240,a,b,'Q')):'');
  return [lamina('',s,{w:640,h:376,desc:`La fracción ${N} entre ${D} como función en los primos`})];
 },
 lee({n,d}){const N=Math.round(n),D=Math.round(d),g=mcd(N,D),a=N/g,b=D/g,q=fact(b),z=fact(a);return b===1?`Es el entero ${a}. Está definida en <b>todo</b> el espectro.`:`Está definida en ${v('D')}(${b}), es decir, en todos lados menos en ${lista(q.map(x=>`(${x})`))}.${z.length?` Se anula en ${lista(z.map(x=>`(${x})`))}.`:' No se anula en ningún lado.'}`},
 meta:({n,d})=>{const N=Math.round(n),D=Math.round(d),g=mcd(N,D),a=N/g,b=D/g;return b>1&&b%2>0&&b%3>0&&a%5===0}
});

// ---------- 3.4 Pegar dos rectas ----------
const RC=68,arcoDe=x=>2*Math.atan(x);
export const dosRectas=escena({
 tam:[640,372],
 controles:[elige('k','Pegado',['y = x','y = 1/x'],'R'),barra('x','x',-4,4,.25,'X',z=>cifra(z))],
 inicio:{k:[1,0],x:.5,t:0,u:0},libre:{t:1,u:1},ajuste:{k:[0,1],x:.5,t:1,u:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1600,a:{u:1}},{ms:2600,a:{k:[0,1],u:u=>u<.35?1-fase(u,0,.35):fase(u,.35,1)}},{ms:3600,a:{x:0},parejo:true}],
 dibuja({k,x,t,u}){
  const inversa=cual(k)===1,cx=320,L=RC*Math.PI,s2=z=>cx+RC*arcoDe(z),y1=54,y2=128,cero=Math.abs(x)<1e-6,Y=inversa?(cero?null:1/x):x;
  const recta=(y,T,n,p)=>linea([[cx-L*t,y],[cx+L*t,y]],C[T],4)+op(fase(t,.5,1),[-4,-2,-1,-.5,0,.5,1,2,4].map(z=>linea([[s2(z),y-6],[s2(z),y+6]],C[T],2)+(Math.abs(z)===.5||Math.abs(z)===4&&0?'':texto(s2(z),y+(T==='X'?-13:25),cifra(z),C.suave,14))).join('')+mat(cx-L-26,y+7,n,{t:25,color:C[T+'t']})+mat(cx+L+22,y+7,'∞',{t:20,color:C.suave}));
  let c=recta(y1,'X','x')+recta(y2,'Y','y');
  const pt=(p,T,r=8.5)=>punto(p[0],p[1],r,C[T],C.lamina,2.4);
  c+=op(fase(t,.6,1),pt([s2(x),y1],'X')+'')+op(fase(u,0,.3),Y===null?'':linea([[s2(x),y1+11],[s2(Y),y2-11]],C.R,2.6,'none','stroke-dasharray="5 6"')+pt([s2(Y),y2],'Y'));
  // El resultado. Con y = 1/x la recta se dobla y sus dos puntas llegan al 0 de la otra.
  const base=inversa?348:276,kap=inversa?u/RC:0,en=z=>{const s=RC*arcoDe(z);return kap<1e-4?[cx+s,base]:[cx+Math.sin(kap*s)/kap,base-(1-Math.cos(kap*s))/kap]},ang=veces(121,i=>Math.tan(mezcla(-Math.PI/2+.004,Math.PI/2-.004,i/120)));
  c+=op(inversa?entre(u*4):u,linea(ang.map(en),C.R,6));
  if(inversa)c+=op(fase(u,.75,1),pt([cx,base-2*RC],'Y',9)+mat(cx+34,base-2*RC-4,'[Y:y] = 0',{t:20,ancla:'start'}))+op(entre(u*4),pt([cx,base],'X',9)+mat(cx+30,base+17,'[X:x] = 0',{t:20,ancla:'start'}));
  else c+=op(u,rect(cx-8,base-7,16,14,C.lamina)+pt([cx,base-11],'X',9)+pt([cx,base+11],'Y',9)+mat(cx,base-30,'[X:x] = 0',{t:20})+mat(cx,base+46,'[Y:y] = 0',{t:20}));
  if(!(cero&&!inversa)){const p=en(x);c+=op(fase(u,.8,1),punto(p[0],p[1],10,C.P,C.lamina,2.6))}
  c+=op(u,fuerte(inversa?146:cx,inversa?base-RC+6:base+80,inversa?'la recta proyectiva':'una recta con dos orígenes',inversa?C.St:C.Qt,17));
  return [lamina('',c,{w:640,h:372,desc:inversa?'Dos rectas que se pegan en un círculo':'Dos rectas pegadas en todo menos en el origen'})];
 },
 lee({k,x}){const i=cual(k)===1,z=Math.abs(x)<1e-6;return i?(z?'El 0 de la primera recta no tiene pareja. En la segunda sería <b>infinito</b>.':`El punto ${v('x')} = ${cifra(x)} de la primera es el punto ${v('y')} = ${cifra(1/x)} de la segunda.`):z?'Los dos orígenes no se pegaron. Son <b>dos puntos distintos</b> que no se pueden separar.':`El punto ${v('x')} = ${cifra(x)} de la primera es el mismo ${cifra(x)} de la segunda.`},
 meta:({k,x})=>cual(k)===1&&Math.abs(x-4)<1e-6
});
