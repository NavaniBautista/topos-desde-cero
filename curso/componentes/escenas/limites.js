// Capítulo 5. Adjuntos, límites, la pregavilla armada con sus elementos y las extensiones de Kan.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,sale,juicio} from '../dibujo.js';
import {va,vuelve,obj,elem,hilo,bolsa,enGrados} from '../flechas.js';
import {escena} from '../guion.js';
import {mod,plural} from './comun.js';
import {VER as VERTICES,LAD,TRI} from './yoneda.js';

// ---------- 5.1 Órbitas a un lado, puntos fijos al otro ----------
export const caras=escena({
 tam:[660,372],
 controles:[barra('a','Anillos de 4',0,2,1,'X'),barra('b','Anillos de 2',0,2,1,'X'),barra('c','Puntos quietos',0,3,1,'P')],
 inicio:{a:1,b:1,c:2,t:0,l:0,r:0},libre:{t:1,l:1,r:1},ajuste:{a:1,b:2,c:2,t:1,l:1,r:1},
 pasos:[{ms:1500,a:{t:1}},{ms:2200,a:{l:1}},{ms:1900,a:{r:1}},{ms:1900,a:{a:2,b:0,c:3},ventana:{a:[0,.5],b:[.2,.7],c:[.5,1]}}],
 dibuja({a,b,c:q,t,l,r}){
  const A=Math.round(a),B=Math.round(b),D=Math.round(q),orb=[...veces(A,()=>4),...veces(B,()=>2),...veces(D,()=>1)],n=orb.length,alto=i=>58+(i+.5)*Math.min(66,280/Math.max(1,n)),e=Math.min(1,280/Math.max(1,n)/72);
  let s=bolsa(228,36,204,316,{T:'X',r:36})+mat(330,24,'X',{t:24,color:C.Xt});
  s+=orb.map((m,i)=>{const y=alto(i),o=[330,y],R=(m===4?27:m===2?17:0)*e,ps=m===1?[o]:veces(m,j=>enGrados(...o,R,90-360*j/m));
   const fila=op(t,(R?punto(...o,R,'none',C.X,1.6,'opacity=".45"'):'')+ps.map(p=>punto(p[0],p[1],m===1?8.5:7,m===1?C.P:C.X,C.lamina,2)).join('')+(m===1?vuelve(o,0,{T:'P',r:9,R:11,g:2,cabeza:8}):''));
   // A la izquierda cada órbita se junta en un punto. A la derecha solo pasan los que no se mueven.
   const L=op(l,ps.map(p=>linea([[p[0]-10,p[1]],[mezcla(p[0]-10,112,entre(l)),mezcla(p[1],y,entre(l))]],C.linea,1.8)).join('')+op(fase(l,.6,1),punto(98,y,10,C.Y,C.lamina,2.2)));
   const Rr=m===1?op(r,va([356,y],[mezcla(356,560,entre(r*1.05)),y],{T:'P',ra:6,rb:12,g:2.6,cabeza:10})+op(fase(r,.6,1),punto(562,y,10,C.P,C.lamina,2.2))):'';
   return L+fila+Rr}).join('');
  s+=op(l,bolsa(56,52,84,286,{T:'Y',r:30}).replace(/fill="[^"]*"/,'fill="none"')+mat(98,40,'G\\X',{t:23,color:C.Yt})+rect(36,346,124,24,C.lamina)+texto(98,364,plural(n,'órbita','órbitas'),C.Yt,16,'middle','font-weight="650"'));
  s+=op(r,bolsa(520,52,84,286,{T:'P',r:30}).replace(/fill="[^"]*"/,'fill="none"')+mat(562,40,'X^G',{t:23,color:C.Pt})+rect(488,346,150,24,C.lamina)+texto(562,364,plural(D,'punto fijo','puntos fijos'),C.Pt,16,'middle','font-weight="650"'));
  return [lamina('',s,{w:660,h:372,desc:'Un conjunto con acción, sus órbitas a la izquierda y sus puntos fijos a la derecha'})];
 },
 lee({a,b,c}){const A=Math.round(a),B=Math.round(b),D=Math.round(c),n=A+B+D;return `${v('X')} tiene ${4*A+2*B+D} elementos. Hacia un conjunto de 2 puntos quietos salen 2<sup>${n}</sup> = <b>${2**n}</b> funciones equivariantes, una decisión por órbita. Desde un punto quieto llegan <b>${D}</b>, una por cada punto fijo.`},
 meta:({a,b,c})=>Math.round(a)+Math.round(b)+Math.round(c)===3&&Math.round(c)===1&&4*Math.round(a)+2*Math.round(b)+Math.round(c)===7
});

// ---------- 5.2 Un hilo en el árbol de los residuos ----------
const PISO=[2,4,8,16],nodo=(k,i)=>{ // Piso k, residuo i. Los hijos de i son i e i + 2^k.
 let x=0,w=1;for(let j=0;j<k;j++){w/=2;x+=(i>>j&1?1:0)*w}return [70+(x+w/2)*560,k===0?46:46+k*72]};
export const hilos=escena({
 tam:[640,366],
 controles:[barra('n','Residuo entre 16',0,15,1,'S')],
 inicio:{n:5,t:0,h:0,m:0},libre:{t:1,h:1,m:1},ajuste:{n:5,t:1,h:1,m:1},
 pasos:[{ms:1900,a:{t:1}},{ms:1900,a:{h:1}},{ms:1500,a:{m:1}},{ms:2400,a:{n:()=>15,h:u=>u}}],
 dibuja({n,t,h}){
  const N=Math.round(n);let c='';
  for(let k=1;k<=4;k++)for(let i=0;i<2**k;i++){const p=nodo(k,i),q=nodo(k-1,i%2**(k-1));if(k>1)c+=op(fase(t,(k-1)*.2,(k-1)*.2+.35),va(p,q,{T:'N',color:C.linea,ra:k===4?14:16,rb:17,g:2,cabeza:8}))}
  const en=veces(4,k=>nodo(k+1,N%2**(k+1)));
  c+=veces(3,k=>{const j=3-k;return va(en[j],en[j-1],{T:'S',ra:j===3?14:16,rb:17,g:4.4,cabeza:14,u:fase(h,k*.25,k*.25+.4)})}).join('');
  for(let k=1;k<=4;k++)for(let i=0;i<2**k;i++){const p=nodo(k,i),es=N%2**k===i&&h>(4-k)*.25+.02;c+=op(fase(t,(k-1)*.2,(k-1)*.2+.35),punto(p[0],p[1],k===4?13:15,es?C.S:C.caja,es?C.lamina:C.suave,es?2.4:1.6)+fuerte(p[0],p[1]+5,i,es?C.sobre:C.tinta,k===4?13.5:15))}
  c+=[['ℤ/2',1],['ℤ/4',2],['ℤ/8',3],['ℤ/16',4]].map(([s,k])=>op(fase(t,(k-1)*.2,(k-1)*.2+.35),mat(56,nodo(k,0)[1]+7,s,{t:20,ancla:'end'}))).join('');
  return [lamina('',c,{w:640,h:366,desc:'Los residuos entre 2, 4, 8 y 16 en un árbol, con un hilo marcado'})];
 },
 lee({n}){const N=Math.round(n),r=PISO.map(p=>N%p);return `El hilo pasa por ${lista([...r].reverse().map(String))}. Cada número es el residuo del que tiene abajo.${N===15?' En cada piso falta uno para completar: es el <b>−1</b>.':N===0?' Es el hilo del <b>0</b>.':` Es el hilo del ${N}, y también el de ${cifra(N-16)}, de ${N+16} y de todos los que difieren en múltiplos de 16.`}`},
 meta:({n})=>Math.round(n)===15
});

// ---------- 5.3 Armar la figura con sus piezas ----------
const CEN=[452,190],VER=VERTICES.map(([x,y])=>[CEN[0]+(x-446)*.85,CEN[1]+(y-186)*.85]),QUITA=['nada','el lado compartido','los vértices'];
export const armar=escena({
 tam:[720,380],
 controles:[barra('u','Pegar',0,1,.05,'S',x=>Math.round(x*100)+' %'),elige('q','Olvidar',QUITA,'Q')],
 inicio:{u:0,q:uno(0,3),t:0,f:0},libre:{t:1,f:1},ajuste:{u:.3,q:uno(0,3),t:1,f:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{f:1}},{ms:2600,a:{u:1}},{ms:3000,a:{q:()=>uno(1,3),u:u=>u<.35?1-fase(u,0,.35):fase(u,.35,1)}}],
 dibuja({u,q,t,f}){
  const Q=cual(q),e=1-entre(u),ab=(p,d)=>[p[0]+(p[0]-CEN[0])*d*e,p[1]+(p[1]-CEN[1])*d*e];
  // Cada pieza se aleja del centro según su tamaño. Si falta el lado común, los triángulos no llegan a cerrarse.
  const med=I=>I.reduce((s,i)=>[s[0]+VER[i][0]/I.length,s[1]+VER[i][1]/I.length],[0,0]);
  const des=(I,k)=>{const m=med(I),w=ab(m,k);return i=>[VER[i][0]+w[0]-m[0],VER[i][1]+w[1]-m[1]]};
  const abre=Q===1?entre(u):0;
  const T=TRI.map((I,j)=>{const d=des(I,j?.6:.48),P=I.map(d);return Q===1?{P,cur:j?-1:1}:{P}});
  const VV=VER.map(p=>ab(p,.78)),LL=LAD.map((I,i)=>{const d=des(I,[.78,.1,.78,.86,.9,.5,.5][i]);return I.map(d)});
  let c='';
  // Triángulos. Cuando se olvida el lado común, ese lado se abomba hacia adentro y queda un hueco.
  c+=T.map(({P,cur},j)=>{const [a,b]=j?[P[0],P[2]]:[P[1],P[2]],o=j?P[1]:P[0],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],g=cur?17*abre:0,L=Math.hypot(o[0]-m[0],o[1]-m[1]),k=[m[0]+(o[0]-m[0])/L*g*2,m[1]+(o[1]-m[1])/L*g*2];
   return op(fase(t,j*.12,j*.12+.4),trazo(`M${n2(o[0])} ${n2(o[1])}L${n2(a[0])} ${n2(a[1])}Q${n2(k[0])} ${n2(k[1])} ${n2(b[0])} ${n2(b[1])}Z`,C.S,3,C.Ss))}).join('');
  c+=LL.map(([a,b],i)=>Q===1&&i===1?'':op(fase(t,.25+i*.05,.55+i*.05),va(a,b,{T:'X',ra:Q===2?2:9,rb:Q===2?2:10,g:3.4,cabeza:12}))).join('');
  // Las flechas que dicen quién es orilla de quién.
  c+=op(f*entre(e*2.2),LAD.flatMap((I,i)=>I.map((k,j)=>Q===1&&i===1||Q===2?'':linea([LL[i][j],VV[k]],C.T,1.8,'none','stroke-dasharray="2 5"'))).join('')+TRI.flatMap((I,j)=>[[0,1],[1,2],[0,2]].map(([a,b])=>{const i=LAD.findIndex(l=>l[0]===I[a]&&l[1]===I[b]);if(Q===1&&i===1)return '';const m=(p,r)=>[(p[0]+r[0])/2,(p[1]+r[1])/2];return linea([m(...LL[i]),m(T[j].P[a],T[j].P[b])],C.T,1.8,'none','stroke-dasharray="2 5"')})).join(''));
  c+=Q===2?'':VV.map((p,i)=>op(fase(t,.6+i*.03,.9+i*.03),punto(...p,8,C.P,C.lamina,2.2))).join('');
  // La cuenta de piezas.
  const fila=(y,n,s,T)=>punto(32,y-5,8,C[T],'none',0)+texto(50,y,plural(n,...s),C.tinta,16,'start');
  c+=op(t,rect(12,96,186,132,C.niebla,'none',0,14)+texto(32,122,'elementos de F',C.grafito,15,'start')+fila(150,2,['triángulo','triángulos'],'S')+fila(178,Q===1?6:7,['lado','lados'],'X')+fila(206,Q===2?0:6,['vértice','vértices'],'P'));
  if(Q&&u>.9)c+=op(fase(u,.9,1),rect(12,250,186,58,C.Qs,'none',0,12)+texto(105,275,Q===1?'queda un hueco':'nada sujeta',C.Qt,16,'middle','font-weight="650"')+texto(105,295,Q===1?'entre los triángulos':'las puntas de los lados',C.Qt,14.5));
  return [lamina('',c,{w:720,h:380,desc:'Una figura separada en sus piezas, que se vuelven a pegar'})];
 },
 lee({u,q}){const Q=cual(q);return Q===0?(u>.98?`Pegadas todas, resulta ${v('F')}. Ni sobra ni falta nada.`:'Cada línea punteada dice que una pieza es orilla de otra. Al pegar, se vuelven el mismo lugar.'):Q===1?'Sin el lado compartido, los dos triángulos solo se juntan en dos vértices y <b>queda un hueco</b>. El resultado ya no es '+v('F')+'.':'Sin los vértices, dos lados que deberían tocarse no tienen por qué hacerlo. El resultado no es '+v('F')+'.'},
 meta:({u,q})=>cual(q)===1&&u>.98
});

// ---------- 5.4 Las dos extensiones de Kan ----------
const SK=[1,3,6,8],KX=x=>76+x*56,KY=y=>322-y*28.4;
export const kan=escena({
 tam:[660,376],
 controles:[barra('x','Mirar en',0,9,.25,'N',z=>cifra(z))],sueltos:['f'],
 inicio:{f:[2,4,5,8],x:4.5,t:0,l:0,r:0,e:0},libre:{t:1,l:1,r:1,e:0},ajuste:{f:[2,3,6,8],x:4.5,t:1,l:1,r:1,e:0},
 pasos:[{ms:1300,a:{t:1}},{ms:1900,a:{l:1}},{ms:1900,a:{r:1}},{ms:1900,a:{e:1}}],
 asas:veces(4,i=>({nombre:`Valor en el ${SK[i]}`,tipo:'P',donde:({f})=>[KX(SK[i]),KY(f[i])],pon:({f},x,y)=>({f:f.map((z,j)=>j===i?entre(Math.round((322-y)/28.4),i?f[i-1]:0,i<3?f[i+1]:10):z)}),tecla:({f},dx,dy)=>({f:f.map((z,j)=>j===i?entre(z+dy,i?f[i-1]:0,i<3?f[i+1]:10):z)})})),
 dibuja({f,x,t,l,r,e}){
  const izq=z=>{const b=SK.map((s,i)=>s<=z+1e-9?f[i]:0);return Math.max(0,...b)},der=z=>{const b=SK.map((s,i)=>s>=z-1e-9?f[i]:10);return Math.min(10,...b)};
  let c=veces(11,y=>linea([[KX(0),KY(y)],[KX(9),KY(y)]],C.linea,1)).join('')+[0,5,10].map(y=>texto(KX(0)-14,KY(y)+5,y,C.suave,14,'end')).join('')+veces(10,z=>texto(KX(z),KY(0)+26,z,SK.includes(z)?C.Pt:C.suave,SK.includes(z)?17:14,'middle',SK.includes(z)?'font-weight="700"':'')).join('');
  // La región donde cabe cualquier extensión que respete el orden.
  const esc=(g,n)=>{const p=[];let a=0;const cortes=[...SK,9];for(const s of cortes){const m=(a+s)/2;p.push([KX(a),KY(g(m))],[KX(s),KY(g(m))]);a=s}return p};
  const PI=esc(izq),PD=esc(der);
  c+=op(Math.min(l,r),linea([...PI,...[...PD].reverse()],'none',0,C.Ss));
  const parcial=(P,u)=>{const X=mezcla(KX(0),KX(9),u);return P.filter(p=>p[0]<=X+1e-6).concat(u<1?[[X,(P.findLast(p=>p[0]<=X+1e-6)||P[0])[1]]]:[])};
  c+=op(l?1:0,linea(parcial(PI,l),C.X,5))+op(r?1:0,linea(parcial(PD,r),C.Y,5));
  // Una extensión cualquiera, en medio.
  c+=op(e,linea(veces(91,i=>{const z=i/10,k=.5+.18*Math.sin(z*1.7),pts=[[0,(0+f[0])/2],...SK.map((s,j)=>[s,f[j]]),[9,(f[3]+10)/2]];let j=0;while(j<pts.length-2&&pts[j+1][0]<z)j++;const [a,b]=[pts[j],pts[j+1]],w=(z-a[0])/(b[0]-a[0]);return [KX(z),KY(mezcla(a[1],b[1],w))]}),C.S,4,'none','stroke-dasharray="9 7"'));
  c+=op(t,SK.map((s,i)=>linea([[KX(s),KY(0)],[KX(s),KY(f[i])]],C.P,2,'none','stroke-dasharray="4 6"')+punto(KX(s),KY(f[i]),10,C.P,C.lamina,2.6)).join(''));
  const a=izq(x),b=der(x);
  c+=op(Math.min(l,r)*(1-e),linea([[KX(x),KY(a)],[KX(x),KY(b)]],C.tinta,2.6)+punto(KX(x),KY(a),6.5,C.X,C.lamina,2)+punto(KX(x),KY(b),6.5,C.Y,C.lamina,2));
  c+=op(l,mat(KX(9)+12,KY(izq(8.5))+7,'ρ_!f',{t:22,ancla:'start',color:C.Xt}))+op(r,mat(KX(9)+12,KY(der(8.9))+7,'ρ_*f',{t:22,ancla:'start',color:C.Yt}));
  return [lamina('',c,{w:660,h:376,desc:'Cuatro datos y las dos escaleras que los extienden'})];
 },
 lee({f,x}){const a=Math.max(0,...SK.map((s,i)=>s<=x+1e-9?f[i]:0)),b=Math.min(10,...SK.map((s,i)=>s>=x-1e-9?f[i]:10));return a===b?`En ${cifra(x)} las dos dicen <b>${a}</b>. Ahí no hay nada que escoger.`:`En ${cifra(x)}, los datos de antes obligan a valer al menos <b>${a}</b>, y los de después, a lo más <b>${b}</b>.`},
 meta:({f})=>f[1]===f[2]&&f[0]<f[1]&&f[2]<f[3]
});

// ---------- 5.5 Una cúbica y sus niveles ----------
const CUB=x=>x**3-3*x,XM=2.5;
const ceros=c=>{
 if(Math.abs(c)<=2){const a=Math.acos(c/2)/3;return veces(3,k=>2*Math.cos(a-2*Math.PI*k/3)).sort((p,q)=>p-q)}
 let a=-3,b=3;for(let i=0;i<40;i++){const m=(a+b)/2;if(CUB(m)<c)a=m;else b=m}return [(a+b)/2];
};
export const transversal=escena({
 tam:[600,462],
 controles:[barra('c','Nivel c',-3,3,.25,'Y')],
 inicio:{c:.5,t:0,l:0,k:0,s:0},libre:{t:1,l:1,k:1,s:1},ajuste:{c:.5,t:1,l:1,k:1,s:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2600,a:{l:1,k:1},ventana:{l:[0,.35],k:[.35,1]}},{ms:2600,a:{c:-2}},{ms:1600,a:{s:1}}],
 dibuja({c,t,l,k,s}){
  const X=z=>52+(z+2.35)*100,U=y=>100-y*19,W=y=>312-y*43,r=ceros(c),d=Math.abs(Math.abs(c)-2)<1e-6,p=c>0?-1:1;
  const graf=veces(161,i=>mezcla(-2.35,XM,i/160)).filter(z=>Math.abs(CUB(z))<=4.05).map(z=>[X(z),U(CUB(z))]);
  // Donde f queda arriba del nivel hay dos valores de y. Las orillas son las raíces.
  const pedazos=r.length===3?[[r[0],r[1],0],[r[2],XM,1]]:[[r[0],XM,1]];
  const orilla=([a,b,libre])=>veces(91,i=>{const q=i/90;return libre?a+(b-a)*q*q:a+(b-a)*Math.sin(q*Math.PI/2)**2});
  const alto=z=>Math.sqrt(Math.max(0,CUB(z)-c));
  let a=linea([[X(-2.35),W(0)],[X(XM),W(0)]],C.linea,1.7);
  a+=op(k,pedazos.map(q=>{const v=orilla(q).filter(z=>CUB(z)<=4.05);return v.length>1?linea([...v.map(z=>[X(z),U(CUB(z))]),[X(v.at(-1)),U(c)],[X(v[0]),U(c)]],'none',0,C.Xs):''}).join('')+r.map(z=>linea([[X(z),U(c)],[X(z),W(0)]],C.suave,1.5,'none','stroke-dasharray="4 6"')).join(''));
  a+=linea(graf.slice(0,Math.max(2,Math.round(graf.length*t))),C.X,4)+op(fase(t,.8,1),mat(X(-2.19)-10,U(CUB(-2.19))+3,'[X:f]',{t:25,ancla:'end'}));
  a+=op(l,linea([[X(-2.35),U(c)],[X(-2.35)+(X(XM)-X(-2.35))*l,U(c)]],C.Y,3)+mat(X(XM)+16,U(c)+7,'[Y:c]',{t:25}));
  const rama=q=>{const v=orilla(q).filter(z=>alto(z)<=2.24),n=Math.max(2,Math.round(v.length*(q[2]?k:1)));return linea(v.slice(0,n).map(z=>[X(z),W(alto(z))]),C.S,4.6)+linea(v.slice(0,n).map(z=>[X(z),W(-alto(z))]),C.S,4.6)};
  a+=op(fase(k,0,.4),pedazos.map(rama).join('')+(r.length===3&&r[1]-r[0]<1e-6?punto(X(r[0]),W(0),5.5,C.S):''))+op(fase(k,.7,1),mat(X(XM)+18,W(0)+7,'[S:x]',{t:23})+mat(X(-2.35)-8,W(1.65),'[S:y]',{t:23}));
  // Donde el nivel roza a la gráfica, las dos derivadas son cero.
  if(d)a+=op(s,linea([[X(p)-46,U(c)],[X(p)+46,U(c)]],C.Q,5)+punto(X(p),U(c),7.5,C.Q,C.lamina,2.2)+punto(X(p),W(0),15,'none',C.Q,3.2));
  a+=op(fase(k,.7,1),juicio(X(.08)-(d?100:70),438,d?0:1,d?'aquí no es una variedad':'es una variedad',{t:17}));
  return [lamina('',a,{w:600,h:462,desc:'Arriba, la gráfica de una cúbica cortada a cierta altura. Abajo, la curva de las parejas que coinciden'})];
 },
 lee({c}){const u=`Con ${v('c')} = ${cifra(c)}`;return c===-2?`${u}, la curva se cruza a sí misma en (1, 0). Ahí las dos derivadas son 0 y <b>el diagrama no es transversal</b>.`:c===2?`${u} queda un punto suelto, (−1, 0), aparte de la rama. Ahí tampoco <b>es transversal</b>.`:Math.abs(c)<2?`${u} salen un óvalo y una rama. Cerca de cada punto parece una recta, así que es una variedad de dimensión 1.`:`${u} sale una sola curva, sin cruces. Es una variedad de dimensión 1.`},
 meta:({c})=>c===2
});
