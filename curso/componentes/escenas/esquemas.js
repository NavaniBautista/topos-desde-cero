// Capítulo 7, segunda parte. La diagonal de dos rectas pegadas, la recta que se enrolla y las topologías de los esquemas.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,op,fase,mezcla,cual,elige,barra,veces,uno,v,entre,cifra,juicio} from '../dibujo.js';
import {va} from '../flechas.js';
import {escena} from '../guion.js';

// ---------- 7.5 La diagonal de dos rectas pegadas ----------
const DX=x=>260+x*78,DY=y=>192-y*78,TOPE=2.25;
const raya=(a,b,f,n=61)=>veces(n,i=>{const x=mezcla(a,b,i/(n-1));return [DX(x),DY(f(x))]});
export const diagonal=escena({
 tam:[520,440],
 controles:[barra('x','Punto x',-2,2,.25,'X'),elige('r','Se pega con',['y = x','y = 1/x'],'R')],
 inicio:{x:1.5,r:uno(0,2),t:0,d:0},libre:{t:1,d:1},ajuste:{x:1.5,r:uno(0,2),t:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{d:1}},{ms:2400,a:{x:0}},{ms:3000,a:{r:()=>uno(1,2),x:u=>.75*u},ventana:{r:[0,.4],x:[.35,1]}}],
 dibuja({x,r,t,d}){
  const [a,b]=r,K=cual(r),y=K?(Math.abs(x)<1e-6?null:1/x):x,ve=y!==null&&Math.abs(y)<=TOPE+.02,hoyo=!K&&Math.abs(x)<1e-6;
  let c=op(t,rect(DX(-TOPE),DY(TOPE),2*TOPE*78,2*TOPE*78,C.papel,C.linea,1.6,10));
  c+=op(t,linea([[DX(-TOPE*t),DY(0)],[DX(TOPE*t),DY(0)]],C.X,3.2)+linea([[DX(0),DY(-TOPE*t)],[DX(0),DY(TOPE*t)]],C.Y,3.2)+mat(DX(TOPE)+16,DY(0)+7,'[X:x]',{t:25})+mat(DX(0)-16,DY(TOPE)+22,'[Y:y]',{t:25}));
  c+=op(d*a,linea(raya(-TOPE,mezcla(-TOPE,TOPE,d),z=>z),C.R,5.4)+punto(DX(0),DY(0),9.5,C.lamina,C.Q,3));
  c+=op(d*b,linea(raya(1/TOPE,TOPE,z=>1/z),C.R,5.4)+linea(raya(-TOPE,-1/TOPE,z=>1/z),C.R,5.4));
  if(ve)c+=op(d,linea([[DX(x),DY(0)],[DX(x),DY(y)],[DX(0),DY(y)]],C.suave,1.8,'none','stroke-dasharray="4 6"')+punto(DX(x),DY(0),7,C.X,C.lamina,2)+punto(DX(0),DY(y),7,C.Y,C.lamina,2)+(hoyo?punto(DX(0),DY(0),16,'none',C.Q,3):'')+punto(DX(x),DY(y),hoyo?6:9.5,hoyo?C.Q:C.R,C.lamina,2.4));
  c+=op(fase(d,.7,1),juicio(DX(0)-(K?92:104),420,K?1:0,K?'la diagonal es cerrada':'la diagonal no es cerrada',{t:18}));
  return [lamina('',c,{w:520,h:440,desc:'El producto de dos rectas, con las parejas que se pegan'})];
 },
 lee({x,r}){const q=cifra(x);return cual(r)?(x===0?`El 0 de la primera recta no está en la segunda. Es su punto del infinito, así que a la diagonal <b>no le falta nada</b>.`:`El punto ${v('x')} = ${q} de la primera recta es el punto ${v('y')} = ${cifra(1/x)} de la segunda. La pareja está en la diagonal.`)
  :x===0?`Los dos ceros son puntos distintos, así que (0, 0) no está en la diagonal. Pero hay parejas de la diagonal tan cerca como se quiera: <b>no es cerrada</b>.`:`El punto ${v('x')} = ${q} de la primera recta es el punto ${v('y')} = ${q} de la segunda. La pareja está en la diagonal.`},
 meta:({x,r})=>cual(r)===0&&x===0
});

// ---------- 7.6 La recta se enrolla ----------
const RO=44.6,TX=t=>354+t*118;
// La altura φ va de −π a π, y x = tan(φ/2). Al enrollar, los dos infinitos llegan al mismo lugar, enfrente.
const lugar=(t,f,u)=>{const e=1+.95*u;if(u<.003)return [TX(t),182-f*RO,0];const r=RO/u,z=r*(1-Math.cos(f*u));return [TX(t)-z*e*.42,182-r*Math.sin(f*u)*e+z*e*.13,(1-Math.cos(f*u))/2]};
// Lo que queda detrás se ve más claro. Lo de enfrente se dibuja encima.
const cinta=(ps,color,g,u)=>{const plano=v=>v.map(p=>[p[0],p[1]]);let s=op(mezcla(1,.4,entre(u*1.6)),linea(plano(ps),color,g)),v=[];
 if(u>.02)for(const p of [...ps,null]){if(p&&p[2]>=.5)v.push(p);else{s+=linea(plano(v),color,g);v=[]}}
 return s};
const fi=t=>Math.abs(t)<1e-9?Math.PI:2*Math.atan(1/t);
export const infinito=escena({
 tam:[660,430],
 controles:[barra('t','Número t',-2,2,.25,'P'),barra('u','Enrollar',0,1,.05,'Z',x=>Math.round(x*100)+' %')],
 inicio:{t:1.25,u:0,a:0,c:0},libre:{a:1,c:1},ajuste:{t:.5,u:1,a:1,c:1},
 pasos:[{ms:2300,a:{a:1,c:.8},ventana:{a:[0,.35],c:[.35,1]}},{ms:2000,a:{c:1}},{ms:3200,a:{u:1}},{ms:2600,a:{t:0}}],
 dibuja({t,u,a,c}){
  const PI=Math.PI,falta=2-2*c,cerca=Math.abs(t)<1e-6,ya=u>.995;
  // La superficie, en tiras, de atrás hacia adelante.
  let s=op(a,veces(28,i=>{const f=mezcla(-PI,PI,i/28),h=mezcla(-PI,PI,(i+1)/28),p=lugar(-2,f,u),q=lugar(2,f,u),r=lugar(2,h,u),w=lugar(-2,h,u);return {z:(p[2]+w[2])/2,d:linea([p,q,r,w].map(k=>[k[0],k[1]]),'none',0,C.Zs)}}).sort((x,y)=>x.z-y.z).map(x=>op(mezcla(.85,.42+.3*x.z,u),x.d)).join(''));
  const anillo=(z,color,g)=>cinta(veces(61,i=>lugar(z,mezcla(-PI,PI,i/60),u)),color,g,u);
  s+=op(a,[-2,-1,0,1,2].map(z=>anillo(z,C.linea,z%2?1.6:2)).join('')+cinta(veces(2,i=>lugar(i?2:-2,0,u)),C.suave,1.6,u));
  const orilla=f=>linea([lugar(-2,f,u),lugar(2,f,u)].map(k=>[k[0],k[1]]),C.P,3.4,'none',ya?'':'stroke-dasharray="9 7"');
  s+=op(a,orilla(PI)+orilla(-PI));
  const e=lugar(-2,PI,u),h=lugar(-2,-PI,u),o=lugar(2,0,u);
  s+=op(a,mat(e[0]-20,e[1]+7,'[P:∞]',{t:25})+op(1-fase(u,.6,1),mat(h[0]-20,h[1]+7,'[P:∞]',{t:25}))+op(1-fase(u,.1,.5),mat(o[0]+20,o[1]+7,'0',{t:21,color:C.grafito})));
  s+=op(a,anillo(t,C.X,3.4));
  // La curva x = 1/t, de cada lado hasta donde se ha dibujado.
  const rama=k=>cinta(veces(70,i=>{const z=mezcla(2,Math.max(falta,1e-7),(i/69)**.8);return lugar(k*z,k*fi(z),u)}),C.S,5,u);
  s+=op(entre(c*3),rama(1)+rama(-1));
  // La sombra en la recta de las t.
  const Y=404;s+=op(a,linea([[TX(-2)-14,Y],[TX(2)+14,Y]],C.linea,2)+mat(TX(2)+32,Y+7,'[P:t]',{t:24}));
  s+=op(entre(c*3),linea([[TX(-2),Y],[TX(-falta),Y]],C.S,6)+linea([[TX(falta),Y],[TX(2),Y]],C.S,6));
  if(c>.99)s+=punto(TX(0),Y,ya?6.5:7.5,ya?C.S:C.lamina,ya?C.lamina:C.Q,ya?2:3);
  if(Math.abs(t)>=falta-1e-6&&(!cerca||ya)){const p=lugar(t,fi(t),u);s+=op(entre(c*1.4-.1),linea([[p[0],p[1]],[TX(t),Y]],C.suave,1.6,'none','stroke-dasharray="4 6"')+punto(p[0],p[1],10,cerca?C.P:C.S,C.lamina,2.6)+punto(TX(t),Y,7.5,C.P,C.lamina,2.2))}
  else s+=op(a,punto(TX(t),Y,7.5,C.P,C.lamina,2.2));
  return [lamina('',s,{w:660,h:430,desc:'Una franja que se enrolla en un cilindro, con la curva de las soluciones'})];
 },
 lee({t,u}){return t===0?(u>.995?`Con ${v('t')} = 0 la solución es <b>el punto del infinito</b>. Con dos coordenadas, 0·${v('x')} = ${v('y')} tiene la solución [1 : 0].`:`Con ${v('t')} = 0 no hay solución, porque 0·${v('x')} nunca es 1. A la sombra <b>le falta un punto</b>.`):`Con ${v('t')} = ${cifra(t)} la solución es ${v('x')} = ${cifra(1/t)}.${u>.995?' La recta de arriba ya es un círculo.':''}`},
 meta:({t,u})=>t===0&&u>.995
});

// ---------- 7.7 ¿Desde qué topología cubre? ----------
const ZX=z=>40+(z+.6)*84,FAM=['dos abiertos','raíces de z','raíces de z − 1','vecindad y resto','punto y resto'],NIV=['fpqc','fppf','étale','Zariski'];
const nido=i=>[388+i*22,22+i*54,292-44*i,306-68*i];
const SITIO=[[590,252],[606,158],[628,104],[650,50],[556,366]];
const tira=(y,color,hoyos)=>{const ps=[-.6,...hoyos,3.1];return veces(ps.length-1,i=>linea([[ZX(ps[i]),y],[ZX(ps[i+1]),y]],color,5)).join('')+hoyos.map(z=>punto(ZX(z),y,6.5,C.lamina,color,2.6)).join('')};
const hoja=(f,k)=>{const de=(a,b)=>veces(41,i=>{const z=mezcla(a,b,i/40);return [ZX(z),165-k*f(z)]});return linea(de(-.6,0),C.S,5)+linea(de(0,3.1),C.S,5)+punto(ZX(0),165-k*f(0),6.5,C.lamina,C.S,2.6)};
export const escalera=escena({
 tam:[700,396],
 controles:[elige('f','Familia',FAM,'S')],
 inicio:{f:uno(0,5),t:0,n:0},libre:{t:1,n:1},ajuste:{f:uno(1,5),t:1,n:1},
 pasos:[{ms:2300,a:{t:1,n:1},ventana:{t:[0,.5],n:[.45,1]}},{ms:2200,a:{f:uno(1,5)}},{ms:2200,a:{f:uno(2,5)}},{ms:2200,a:{f:uno(3,5)}}],
 dibuja({f,t,n}){
  const K=cual(f),nivel=3-K;
  let c=op(t,linea([[ZX(-.6),330],[ZX(3.1),330]],C.tinta,4)+punto(ZX(0),330,6.5,C.lamina,C.tinta,2.6)+[0,1,2,3].map(z=>texto(ZX(z),358,String(z),C.grafito,17)).join('')+mat(ZX(3.1)+4,316,'z',{t:23})+va([ZX(1.25),238],[ZX(1.25),306],{T:'N',color:C.suave,ra:0,rb:4,g:2.8,cabeza:12}));
  c+=op(t*f[0],tira(126,C.X,[0,1])+tira(192,C.Y,[0,2]));
  c+=op(t*f[1],hoja(()=>36,1)+hoja(()=>36,-1));
  c+=op(t*f[2],hoja(z=>50*Math.sqrt(Math.abs(z-1)),1)+hoja(z=>50*Math.sqrt(Math.abs(z-1)),-1)+punto(ZX(1),165,9,C.Q,C.lamina,2.4));
  c+=op(t*f[3],tira(192,C.Y,[0,1])+veces(13,i=>{const q=(i-6)/6;return punto(ZX(1+q*.3),118,6.6*(1-Math.abs(q))**.7+.8,C.T)}).join(''));
  c+=op(t*f[4],tira(192,C.Y,[0,1])+punto(ZX(1),118,8.5,C.Q,C.lamina,2.4));
  c+=op(n,NIV.map((s,i)=>{const [x,y,w,h]=nido(i),si=i<=nivel;return rect(x,y,w,h,si?C.Ss:C.papel,si?C.S:C.suave,si?3:1.8,16)+fuerte(x+18,y+33,s,si?C.St:C.grafito,19,'start')}).join('')+rect(388,344,292,42,K===4?C.Qs:C.papel,K===4?C.Q:C.suave,K===4?3:1.8,14)+fuerte(406,371,'no cubre',K===4?C.Qt:C.grafito,18,'start'));
  const p=f.reduce((q,w,k)=>[q[0]+w*SITIO[k][0],q[1]+w*SITIO[k][1]],[0,0]);
  c+=op(n,punto(p[0],p[1],15,C.Ps,C.P,2)+punto(p[0],p[1],7.5,C.P));
  return [lamina('',c,{w:700,h:396,desc:'Una familia de morfismos sobre la recta sin el cero y las topologías que la aceptan'})];
 },
 lee({f}){return ['Dos inmersiones abiertas que juntas llegan a todos los puntos. Cubren en <b>las cuatro</b>.',`${v('w')}² = ${v('z')}. Siempre hay dos raíces y la derivada 2${v('w')} nunca es 0. Cubre en la <b>étale</b> y en las más finas.`,`${v('w')}² = ${v('z')} − 1. En ${v('z')} = 1 la derivada se anula, y no es étale. Es plana y de presentación finita: cubre en la <b>fppf</b>.`,`El anillo de los gérmenes en ${v('z')} = 1 y el abierto ${v('z')} ≠ 1. Es plana, pero no de presentación finita. Solo cubre en la <b>fpqc</b>.`,`El punto ${v('z')} = 1 y el abierto ${v('z')} ≠ 1. Llegan a todos los puntos, pero el punto solo <b>no es plano</b>.`][cual(f)]},
 meta:({f})=>cual(f)===4
});
