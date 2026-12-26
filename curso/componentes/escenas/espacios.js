// Capítulo 2. Abiertos, pregavillas, gavillas y tallos.
import {C,lamina,texto,fuerte,rotulo,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,juicio,curva,sobre,ejes} from '../dibujo.js';
import {va,vuelve,enGrados,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

// ---------- 2.1 Escoger abiertos ----------
// Las ocho partes de {a,b,c} como números de tres bits.
const L3=['a','b','c'],T3=['X','Y','T'],PARTE=veces(8,i=>i),nombra=s=>s===0?'∅':s===7?'X':'{'+L3.filter((_,i)=>s>>i&1).join(', ')+'}';
const SITIO={0:[190,336],1:[76,246],2:[190,246],4:[304,246],3:[76,146],5:[190,146],6:[304,146],7:[190,56]};
const abiertos=w=>PARTE.filter(i=>w[i]>.5);
function falta(w){
 const A=abiertos(w);
 for(const p of A)for(const q of A){if(!A.includes(p&q))return {f:p&q,p,q,k:'∩'};if(!A.includes(p|q))return {f:p|q,p,q,k:'∪'}}
 return null;
}
const cajon=(x,y,s,{T='',o=1,g=1.6,raya=false}={})=>op(o,rect(x-41,y-20,82,40,T?C[T+'s']:C.caja,T?C[T]:C.linea,g,12,raya?'stroke-dasharray="6 5"':'')+veces(3,i=>punto(x-22+22*i,y,7.4,s>>i&1?C[T3[i]]:'none',s>>i&1?C[T3[i]]:C.linea,1.8)).join(''));
export const topologia=escena({
 tam:[640,372],
 controles:[],sueltos:['w'],
 inicio:{w:[1,0,0,0,0,0,0,1],q:0,o:0},libre:{q:1,o:1},ajuste:{w:[1,0,1,1,0,0,1,1],q:1,o:1},
 pasos:[{ms:900,a:{q:0}},{ms:1500,a:{w:[1,0,0,1,0,0,1,1],q:1},ventana:{q:[.6,1]}},{ms:1300,a:{w:[1,0,1,1,0,0,1,1]}},{ms:1700,a:{o:1}}],
 zonas:({w})=>PARTE.map(s=>({x:SITIO[s][0]-41,y:SITIO[s][1]-20,w:82,h:40,nombre:`${s===0?'El vacío':s===7?'Todo':nombra(s)}, ${w[s]>.5?'abierto':'no es abierto'}`,puesta:w[s]>.5,parche:{w:s===0||s===7?w:w.map((x,i)=>i===s?(x>.5?0:1):x)},ms:0})),
 dibuja({w,q,o}){
  const m=falta(w),A=abiertos(w);let c='';
  for(const s of PARTE)for(const i of [1,2,4])if(!(s&i))c+=linea([[SITIO[s][0],SITIO[s][1]-20],[SITIO[s|i][0],SITIO[s|i][1]+20]],C.linea,1.8);
  c+=PARTE.map(s=>cajon(...SITIO[s],s,{T:w[s]>.5?(m&&q>.5&&(s===m.p||s===m.q)?'P':'S'):m&&q>.5&&s===m.f?'Q':'',g:w[s]>.5?2.6:m&&q>.5&&s===m.f?2.6:1.6,raya:Boolean(m)&&q>.5&&s===m.f&&!(w[s]>.5)})).join('');
  // A la derecha, el veredicto y el orden de los puntos.
  const x=404;
  c+=op(q,rect(x-22,36,248,86,m?C.Qs:C.Ss,'none',0,14)+(m?fuerte(x,68,'todavía no',C.Qt,18,'start')+mat(x,102,`${nombra(m.p)} ${m.k} ${nombra(m.q)} = ${nombra(m.f)}`.replaceAll('{','⦃').replaceAll('}','⦄'),{t:19,ancla:'start'}):fuerte(x,68,'es una topología',C.St,18,'start')+texto(x,100,`con ${plural(A.length,'abierto','abiertos')}`,C.grafito,16,'start')));
  if(!m){
   const chico=i=>A.filter(s=>s>>i&1).reduce((a,b)=>a&b,7),P=[[x+16,316],[x+102,196],[x+188,316]];let f='';
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j&&chico(i)>>j&1){const doble=chico(j)>>i&1;f+=va(P[i],P[j],{T:'R',ra:20,rb:21,g:3.2,c:doble?9:0})}
   f+=P.map((p,i)=>punto(...p,16,C[T3[i]],C.lamina,2.5)+mat(p[0],p[1]+6,L3[i],{t:20,color:T3[i]==='P'?'#1f1838':C.sobre})).join('');
   c+=op(o,texto(x+102,158,'hay flecha de un punto a otro',C.grafito,15)+f+texto(x+102,358,'si todo abierto del primero tiene al segundo',C.grafito,15));
  }
  return [lamina('',c,{w:640,h:372,desc:'Las ocho partes de un conjunto de tres puntos'})];
 },
 lee({w}){const m=falta(w),A=abiertos(w);return m?`Falta <b>${nombra(m.f)}</b>. ${m.k==='∩'?'La intersección':'La unión'} de ${nombra(m.p)} con ${nombra(m.q)} también tiene que ser abierta.`:`Se cumplen las reglas. Hay ${plural(A.length,'abierto','abiertos')}: ${A.map(nombra).join(', ')}.`},
 meta:({w})=>!falta(w)&&abiertos(w).length===5&&w[1]>.5
});

// ---------- 2.2 Restringir ----------
const FUN=[x=>1.9+1.15*Math.sin(x*.95+.4)+.45*Math.sin(x*2.1),x=>2+1.35*Math.sin(x*1.9),x=>x<3?1:x<6.5?2.6:1.6];
const RX=x=>66+x*52;
export const restringe=escena({
 tam:[720,372],
 controles:[elige('f','Sección',['temperatura','ola','escalones'],'X'),barra('c','Centro de W',2.5,8.5,.25,'Y',x=>cifra(x)),barra('r','Mitad del ancho de W',.5,2.5,.25,'Y',x=>cifra(x))],
 inicio:{f:uno(0,3),c:5.5,r:1.5,t:0,a:0,b:0,d:0},libre:{t:1,a:1,b:1,d:1},ajuste:{f:uno(0,3),c:5.5,r:1.5,t:1,a:1,b:1,d:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1500,a:{a:1}},{ms:1500,a:{b:1}},{ms:1400,a:{d:1}}],
 dibuja({f,c:m,r,t,a,b,d}){
  const g=FUN[cual(f)],V=[1.5,9.5],W=[Math.max(V[0],m-r),Math.min(V[1],m+r)],U=[.3,10];
  const fila=(y,[p,q],T,n,u,o)=>{const Y=z=>y-z*22,ps=veces(121,i=>{const x=mezcla(p,q,i/120*u);return [RX(x),Y(g(x))]});
   return op(o,rect(RX(p),y-84,RX(q)-RX(p),84,C[T+'s'],'none',0,10)+linea([[RX(0),y],[RX(10.4),y]],C.linea,1.6)+linea([[RX(p),y],[RX(q),y]],C[T],5)+linea(ps,C[T],3.6)+mat(38,y-32,n,{t:26,color:C[T+'t']}))};
  let c=fila(112,U,'X','U',t,1);
  c+=op(a,`<g opacity=".5">${linea([[RX(V[0]),116],[RX(V[0]),142]],C.suave,1.4,'none','stroke-dasharray="4 4"')+linea([[RX(V[1]),116],[RX(V[1]),142]],C.suave,1.4,'none','stroke-dasharray="4 4"')}</g>`)+fila(230,V,'R','V',a,entre(a*3));
  c+=op(b,`<g opacity=".5">${W.map(x=>linea([[RX(x),234],[RX(x),260]],C.suave,1.4,'none','stroke-dasharray="4 4"')).join('')}</g>`)+fila(348,W,'Y','W',b,entre(b*3));
  // Las restricciones bajan. La directa hace lo mismo que las otras dos.
  const F=[72,192,312].map(y=>[636,y]);
  c+=['U','V','W'].map((n,i)=>op([t,a,b][i],mat(F[i][0],F[i][1]+7,`F(${n})`,{t:23,color:C['XRY'[i]+'t']}))).join('')+va(F[0],F[1],{T:'X',ra:22,rb:22,g:3.4,u:a})+va(F[1],F[2],{T:'Y',ra:22,rb:22,g:3.4,u:b})+op(d,va([658,72],[658,312],{T:'R',c:40,ra:8,rb:8,g:3.4,u:d}));
  return [lamina('',c,{w:720,h:372,desc:'Una función sobre un abierto y sus restricciones a dos abiertos más chicos'})];
 },
 lee({f,c,r}){const g=FUN[cual(f)],W=[Math.max(1.5,c-r),Math.min(9.5,c+r)],z=veces(101,i=>g(mezcla(W[0],W[1],i/100))),sube=z.every((x,i)=>!i||x>=z[i-1]-1e-9),baja=z.every((x,i)=>!i||x<=z[i-1]+1e-9),cte=sube&&baja;return `En ${v('W')} = (${cifra(W[0])}, ${cifra(W[1])}) la sección ${cte?'es <b>constante</b>':sube?'es <b>creciente</b>':baja?'es <b>decreciente</b>':'sube y baja'}. En ${v('U')} sube y baja. Al restringir se pierde información.`},
 meta:({f,c,r})=>{const g=FUN[cual(f)],W=[Math.max(1.5,c-r),Math.min(9.5,c+r)],z=veces(101,i=>g(mezcla(W[0],W[1],i/100)));return cual(f)===0&&W[1]-W[0]>=1.99&&z.every((x,i)=>!i||x>=z[i-1]-1e-9)}
});

// ---------- 2.3 Pegar tres secciones ----------
const GL=[1.5,3,2.5,1,1.5,3,3.5,2.5],PX=i=>74+i*70,PY=z=>218-z*46;
export const pegado=escena({
 tam:[640,372],
 controles:[],sueltos:['p'],
 inicio:{p:[1,2.5,3,1.5],t:0,k:0,j:0},libre:{t:1,k:1,j:1},ajuste:{p:[1.5,2.5,3,1.5],t:1,k:1,j:1},cartel:2,
 pasos:[{ms:1700,a:{t:1}},{ms:1400,a:{k:1}},{ms:1900,a:{p:[2.5,1,1.5,3]}},{ms:1700,a:{j:1}}],
 asas:veces(4,i=>({nombre:`Altura del segundo pedazo en el punto ${i+3}`,tipo:'Y',donde:({p})=>[PX(i+2),PY(p[i])],pon:({p},x,y)=>({p:p.map((z,j)=>j===i?entre(Math.round((218-y)/46*2)/2,0,4):z)}),tecla:({p},dx,dy)=>({p:p.map((z,j)=>j===i?entre(z+dy*.5,0,4):z)})})),
 dibuja({p,t,k,j}){
  const S1=[0,1,2,3].map(i=>[PX(i),PY(GL[i])]),S2=[2,3,4,5].map((i,q)=>[PX(i),PY(p[q])]),S3=[4,5,6,7].map(i=>[PX(i),PY(GL[i])]);
  const bien=[[0,1],[2,3]].map(([a,b],m)=>Math.abs(p[a]-GL[2+2*m])<.01&&Math.abs(p[b]-GL[3+2*m])<.01),todo=bien[0]&&bien[1];
  let c=[2,4].map((i,m)=>op(k,rect(PX(i)-12,26,94,200,C[bien[m]?'Ss':'Qs'],'none',0,12))).join('');
  c+=linea([[PX(0)-16,PY(0)+14],[PX(7)+16,PY(0)+14]],C.linea,1.6);
  c+=[[S1,'X','s_1',0],[S3,'T','s_3',.4],[S2,'Y','s_2',.2]].map(([z,T,n,a])=>op(fase(t,a,a+.5),linea(z,C.lamina,9)+linea(z,C[T],5)+z.map(q=>punto(...q,6.4,C[T],C.lamina,2)).join(''))).join('');
  c+=op(t,mat(PX(0)-4,PY(GL[0])+30,'[X:s_1]',{t:22})+mat(PX(7)+4,PY(GL[7])+32,'[T:s_3]',{t:22})+mat((S2[1][0]+S2[2][0])/2,(S2[1][1]+S2[2][1])/2-14,'[Y:s_2]',{t:22,halo:true}));
  c+=[2,4].map((i,m)=>op(k,bien[m]?si(PX(i)+35,40,11):no(PX(i)+35,40,11))).join('');
  // La sección completa, si existe.
  const G=GL.map((z,i)=>[PX(i),350-z*24]);
  c+=linea([[PX(0)-16,356],[PX(7)+16,356]],C.linea,1.6)+op(j*(todo?1:0),linea(G,C.S,5.5)+G.map(q=>punto(...q,5.6,C.S,C.lamina,2)).join('')+mat(PX(0)-34,322,'[S:s]',{t:26}));
  c+=op(todo?0:k,texto(PX(3.5),318,'mientras no coincidan no hay nada que pegar',C.grafito,16));
  return [lamina('',c,{w:640,h:372,desc:'Tres funciones sobre intervalos que se traslapan'})];
 },
 lee({p}){const b=[Math.abs(p[0]-2.5)<.01&&Math.abs(p[1]-1)<.01,Math.abs(p[2]-1.5)<.01&&Math.abs(p[3]-3)<.01];return b[0]&&b[1]?`Las tres coinciden en los traslapes. Hay <b>una sola</b> sección ${v('s')} que se restringe a cada una.`:b[0]||b[1]?'Ya coincide un traslape. Falta el otro.':`Arrastra los puntos turquesa para que ${v('s')}<sub>2</sub> coincida con sus vecinas.`},
 meta:({p})=>[2.5,1,1.5,3].every((z,i)=>Math.abs(p[i]-z)<.01)
});

// ---------- 2.4 Propiedades que no se pegan ----------
const PROP=['constante','acotada','continua','localmente constante'];
export const propiedades=escena({
 tam:[640,372],
 controles:[elige('p','Las funciones que son',PROP,'X')],
 inicio:{p:uno(0,4),t:0,g:0},libre:{t:1,g:1},ajuste:{p:uno(0,4),t:1,g:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1600,a:{g:1}},{ms:2400,a:{p:()=>uno(1,4),t:u=>fase(u,0,.5),g:u=>fase(u,.5,1)}},{ms:2400,a:{p:()=>uno(3,4),t:u=>fase(u,0,.5),g:u=>fase(u,.5,1)}}],
 dibuja({p,t,g}){
  const P=cual(p),x=z=>58+z*52.4,dos=P===0||P===3,y=(b,z)=>b-z*25;
  // Tres pedazos: sobre dos piezas separadas, o sobre la recta completa.
  const cub=dos?[[.2,4.2,'X'],[5.8,9.8,'Y']]:[[2.9,7.1,'X'],[1.2,8.8,'Y'],[-.4,10.4,'T']];
  const f=P===1?z=>.55+.31*z:P===2?z=>1.9+1.1*Math.sin(z*.9)+.3*Math.sin(z*2.3):z=>z<5?1:3;
  const marca=(a,b,yy,T)=>linea([[x(a),yy],[x(b),yy]],C[T],5)+punto(x(a),yy,5,C.lamina,C[T],2.4)+punto(x(b),yy,5,C.lamina,C[T],2.4);
  let c='',B=152;
  c+=dos?linea([[x(0),B],[x(4.4),B]],C.linea,1.6)+linea([[x(5.6),B],[x(10),B]],C.linea,1.6):linea([[x(-.5),B],[x(10.5),B]],C.linea,1.6);
  c+=cub.map(([a,b,T],i)=>{const u=fase(t,i*.22,i*.22+.5),zs=veces(61,k=>mezcla(a,b,k/60)),h=[Math.min(...zs.map(f)),Math.max(...zs.map(f))];
   return op(u,(P===1?rect(x(a),y(B,h[1])-6-i*2,x(b)-x(a),y(B,h[0])-y(B,h[1])+12+i*4,'none',C[T],2,4,'stroke-dasharray="6 5"'):'')+linea(zs.map(k=>[x(k),y(B,f(k))]),C[T],P===1?7-i*1.8:5)+marca(a,b,B+(dos?0:i*11),T))}).join('');
  // Lo que resulta de pegarlos.
  const B2=338,bien=P>=2;
  c+=op(g,(dos?linea([[x(0),B2],[x(4.4),B2]],C.linea,1.6)+linea([[x(5.6),B2],[x(10),B2]],C.linea,1.6):linea([[x(-.5),B2],[x(10.5),B2]],C.linea,1.6))
   +(dos?[[.2,4.2],[5.8,9.8]]:[[-.5,10.5]]).map(([a,b])=>linea(veces(121,k=>{const z=mezcla(a,b,k/120);return [x(z),y(B2,f(z))]}),C[bien?'S':'Q'],5.5)).join('')
   +(P===1?va([x(9.7),y(B2,f(9.7))],[x(11.2),y(B2,f(11.2))],{T:'Q',ra:0,rb:0,g:4.6})+texto(x(3.3),B2-104,'ninguna caja sirve para todos los pedazos',C.Qt,15.5):'')
   +(bien?si(616,B2-72,13):no(616,P===1?B2-40:B2-72,13)));
  c+=texto(x(5),24,dos?'dos pedazos que no se tocan':P===1?'cada pedazo, con su propia cota':'tres pedazos que coinciden',C.grafito,16)+op(g,P===1?'':texto(x(5),B2-116,P===0?'ya no es constante: vale 1 de un lado y 3 del otro':P===3?'en cada lugar hay alrededor donde no cambia':'sigue siendo continua',bien?C.St:C.Qt,16));
  return [lamina('',c,{w:640,h:372,desc:'Pedazos con una propiedad y lo que resulta al pegarlos'})];
 },
 lee({p}){const P=cual(p);return ['Cada pedazo es constante y coinciden en el traslape, que es vacío. Pegados no son una constante. <b>No es una gavilla.</b>','La función '+v('x')+' es acotada en cada intervalo, pero no en toda la recta. <b>No es una gavilla.</b>','Para saber si una función es continua en un punto basta mirar alrededor de ese punto. <b>Sí es una gavilla.</b>','Ser constante alrededor de cada punto se revisa punto por punto. <b>Sí es una gavilla.</b>'][P]},
 meta:({p})=>cual(p)===3
});

// ---------- 2.5 Gérmenes ----------
const GF=x=>1.5+.42*Math.sin(x*1.15)+.1*x,GG=x=>GF(x)+(x>8?-.6*Math.tanh(2.8*(x-8)):x>4?.105*(x-4)**2*(8-x):0);
export const germen=escena({
 tam:[660,372],
 controles:[barra('x','Punto',.5,9.5,.25,'P',z=>cifra(z)),barra('e','Radio de la lupa',.2,1.6,.1,'N',z=>cifra(z))],
 inicio:{x:2,e:1.6,t:0,l:0},libre:{t:1,l:1},ajuste:{x:6,e:.8,t:1,l:1},
 pasos:[{ms:1800,a:{t:1}},{ms:2200,a:{l:1,e:.4},ventana:{l:[0,.35],e:[.35,1]}},{ms:2000,a:{x:6}},{ms:2400,a:{x:4,e:.2}}],
 dibuja({x,e,t,l}){
  const X=z=>34+z*36.5,Y=z=>318-z*54,trozo=(f,a,b,n=81)=>veces(n,i=>{const z=mezcla(a,b,i/(n-1));return [X(z),Y(f(z))]});
  let c=linea([[X(0),Y(0)],[X(10.2),Y(0)]],C.linea,1.8);
  c+=linea(trozo(GF,0,10*Math.max(t,.02)),C.X,7)+linea(trozo(GG,0,10*Math.max(t,.02)),C.Y,3.6)+op(t,mat(X(10)+15,Y(GF(10))+5,'[X:s]',{t:23})+mat(X(10)+15,Y(GG(10))+10,'[Y:t]',{t:23}));
  const px=[X(x),Y(GF(x))],qx=[X(x),Y(GG(x))];
  c+=op(l,linea([[X(x),Y(0)],[X(x),34]],C.P,2.4,'none','stroke-dasharray="5 6"')+rect(X(x-e),Y(0)-5,X(x+e)-X(x-e),10,C.P,'none',0,5)+punto(X(x),Y(0),7,C.P,C.lamina,2)+mat(X(x),Y(0)+30,'[P:x]',{t:23}));
  // La lupa: el mismo dibujo, ampliado alrededor del punto.
  const o=[540,166],R=94,k=R/e,m=(GF(x)+GG(x))/2,cerca=f=>veces(61,i=>{const z=mezcla(x-e,x+e,i/60);return [o[0]+(z-x)*k,o[1]-(f(z)-m)*k]}).filter(p=>Math.hypot(p[0]-o[0],p[1]-o[1])<R-1);
  const igual=x<4-1e-9,vale=Math.abs(GF(x)-GG(x))<1e-9,A=cerca(GF),B=cerca(GG),en=[x-e<0?0:x-e,x+e];
  c+=op(l,linea([px,[o[0]-R*.72,o[1]-R*.7]],C.linea,1.4)+linea([px,[o[0]-R*.72,o[1]+R*.7]],C.linea,1.4)+punto(...o,R,C.caja,C.P,3.4)+linea(A,C.X,9)+linea(B,C.Y,4.4)+punto(o[0],o[1]-(GF(x)-m)*k,Math.abs(GF(x)-m)*k<R-6?6.5:0,C.X,C.lamina,2)+(vale?'':punto(o[0],o[1]-(GG(x)-m)*k,Math.abs(GG(x)-m)*k<R-6?6.5:0,C.Y,C.lamina,2)));
  c+=op(l,rect(432,284,216,62,C[igual?'Ss':'Qs'],'none',0,14)+fuerte(540,309,igual?'el mismo germen':'gérmenes distintos',igual?C.St:C.Qt,18)+texto(540,332,vale?'valen lo mismo en x':'valen distinto en x',C.grafito,15));
  return [lamina('',c,{w:660,h:372,desc:'Dos funciones que coinciden hasta cierto punto, y una lupa'})];
 },
 lee({x,e}){return x<4-1e-9?`${x+e<=4?'Dentro de la lupa las dos coinciden':'En esta lupa todavía se ve la separación, pero con una más chica ya no'}. En ${v('x')} = ${cifra(x)} tienen <b>el mismo germen</b>.`:x===4?`En el 4 valen lo mismo, pero en cualquier lupa, por chica que sea, se separan a la derecha. <b>No tienen el mismo germen.</b>`:`En ${v('x')} = ${cifra(x)} ${Math.abs(GF(x)-GG(x))<1e-9?'valen lo mismo':'ni siquiera valen lo mismo'}. Sus gérmenes son <b>distintos</b>.`},
 meta:({x})=>x>=4-1e-9&&Math.abs(GF(x)-GG(x))<1e-9
});
