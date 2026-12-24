// Capítulo 7. Jalar una cubierta, raíces en el plano agujerado, módulos que saltan y direcciones tangentes.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,sobre} from '../dibujo.js';
import {va,enGrados} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

// ---------- 7.1 Jalar una cubierta ----------
const HX=x=>78+x*50,HY=y=>268-y*36;
const ondula=(a,w,c)=>x=>c+a*Math.sin(w*x*.6283+.5);
const trozosDe=(h,dentro)=>{const v=[];let a=null;for(let i=0;i<=500;i++){const x=i/50,ok=dentro(h(x));if(ok&&a===null)a=x;if((!ok||i===500)&&a!==null){v.push([a,ok?x:(i-1)/50]);a=null}}return v};
const UA=y=>y<3.5,UB=y=>y>2.5;
export const jalarCubierta=escena({
 tam:[640,366],
 controles:[barra('a','Qué tanto sube y baja',0,2.75,.25,'R',x=>cifra(x)),barra('w','Cuántas ondas',1,3,1,'R'),barra('c','Altura',1.5,4.5,.5,'R',x=>cifra(x))],
 inicio:{a:2,w:1,c:3,t:0,h:0,p:0,q:0},libre:{t:1,h:1,p:1,q:1},ajuste:{a:2,w:1,c:3,t:1,h:1,p:1,q:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1900,a:{h:1}},{ms:1900,a:{p:1}},{ms:1900,a:{q:1}}],
 dibuja({a,w,c:m,t,h,p,q}){
  const f=ondula(a,w,m),W=500;
  let c=op(t,rect(HX(0),HY(3.5),W,HY(0)-HY(3.5),C.Xs,'none',0,0,'opacity=".8"')+rect(HX(0),HY(6),W,HY(2.5)-HY(6),C.Ys,'none',0,0,'opacity=".75"')+linea([[52,HY(0)],[52,HY(3.5)]],C.X,7)+linea([[62,HY(2.5)],[62,HY(6)]],C.Y,7)+mat(28,HY(1.5)+7,'U_1',{t:23,color:C.Xt})+mat(28,HY(4.6)+7,'U_2',{t:23,color:C.Yt}));
  c+=op(t,linea([[HX(0),HY(6)],[HX(0),HY(0)]],C.tinta,2.4)+mat(HX(0)-6,HY(6)-14,'Y',{t:24}))+op(h?1:0,linea([[HX(0),HY(0)],[HX(10),HY(0)]],C.tinta,2.4)+mat(HX(10)+22,HY(0)+7,"Y'",{t:24}));
  const A=trozosDe(f,UA),B=trozosDe(f,UB);
  c+=op(p*.55,A.map(([x,y])=>rect(HX(x),HY(3.5),HX(y)-HX(x),HY(0)-HY(3.5),'none',C.X,1.6,0,'stroke-dasharray="4 5"')).join(''))+op(q*.55,B.map(([x,y])=>rect(HX(x),HY(6),HX(y)-HX(x),HY(0)-HY(6),'none',C.Y,1.6,0,'stroke-dasharray="4 5"')).join(''));
  c+=op(h?1:0,linea(veces(201,i=>[HX(i/20*h),HY(f(i/20*h))]),C.R,4.6)+op(fase(h,.7,1),mat(HX(9.4),HY(f(9.4))-16,'[R:h]',{t:25,halo:true})));
  c+=op(p,A.map(([x,y])=>linea([[HX(x),300],[HX(mezcla(x,y,p)),300]],C.X,8)).join('')+mat(38,307,'h^{*}U_1',{t:20,color:C.Xt}))+op(q,B.map(([x,y])=>linea([[HX(x),330],[HX(mezcla(x,y,q)),330]],C.Y,8)).join('')+mat(38,337,'h^{*}U_2',{t:20,color:C.Yt}));
  return [lamina('',c,{w:640,h:366,desc:'La gráfica de una función y las imágenes inversas de dos abiertos'})];
 },
 lee({a,w,c}){const f=ondula(a,w,c),A=trozosDe(f,UA).length,B=trozosDe(f,UB).length;return `La imagen inversa de ${v('U')}<sub>1</sub> tiene ${plural(A,'pedazo','pedazos')} y la de ${v('U')}<sub>2</sub>, ${plural(B,'pedazo','pedazos')}. Entre las dos <b>siempre cubren</b> a ${v('Y')}′, porque cada punto de ${v('Y')} estaba en alguna.`},
 meta:({a,w,c})=>trozosDe(ondula(a,w,c),UA).length===3
});

// ---------- 7.2 Raíces ----------
const TR=['X','Y','T','R'];
const sector=(o,R,g0,g1,r0=0)=>{const n=Math.max(2,Math.ceil(Math.abs(g1-g0)/4)),fuera=veces(n+1,i=>enGrados(o[0],o[1],R,mezcla(g0,g1,i/n))),dentro=veces(n+1,i=>enGrados(o[0],o[1],r0,mezcla(g1,g0,i/n)));return 'M'+[...fuera,...dentro].map(p=>n2(p[0])+' '+n2(p[1])).join('L')+'Z'};
export const raices=escena({
 tam:[660,352],
 controles:[barra('n','Potencia',2,4,1,'N'),barra('a','Abertura',30,360,15,'S',x=>Math.round(x)+'°')],
 inicio:{n:2,a:90,t:0,u:0,g:0},libre:{t:1,u:1,g:0},ajuste:{n:2,a:210,t:1,u:1,g:0},
 pasos:[{ms:1700,a:{t:1,u:1},ventana:{t:[0,.4],u:[.4,1]}},{ms:2100,a:{a:330}},{ms:1700,a:{a:360}},{ms:3800,a:{g:1},parejo:true}],
 accion:{nombre:'Dar una vuelta abajo',clave:'g',ms:4200,de:0,hasta:1},
 dibuja({n,a,t,u,g}){
  const N=Math.round(n),A=[172,172],B=[492,172],R=124,r=15,una=a>359.5,m=u;
  let c=punto(...A,R,'none',C.linea,2)+punto(...B,R,'none',C.linea,2);
  c+=op(t,una?punto(...B,R,C.Ss,C.S,2.6)+punto(...B,r,C.lamina,C.S,2.6):trazo(sector(B,R,-a/2,a/2,r),C.S,2.6,C.Ss));
  c+=op(m,veces(N,k=>{const g0=360*k/N,T=una?'S':TR[k];return trazo(sector(A,R,g0-a/2/N,g0+a/2/N,r),una?'none':C[T],2.6,C[T+'s'])}).join('')+(una?punto(...A,R,C.Ss,C.S,2.6)+punto(...A,r,C.lamina,C.S,2.6):''));
  c+=[A,B].map(o=>punto(...o,5,C.lamina,C.tinta,2)).join('')+va([A[0]+R+6,172],[B[0]-R-6,172],{T:'N',color:C.tinta,ra:4,rb:4,g:3.2,n:N===2?'w^2':`w^${N}`,t:24});
  c+=mat(A[0],330,'w',{t:25})+mat(B[0],330,`z = w^${N}`,{t:25});
  // Un punto de abajo y sus raíces.
  const th=360*g,p=enGrados(...B,88,th);
  c+=op(t,punto(...p,10,C.P,C.lamina,2.6));
  c+=op(m,veces(N,k=>{const q=enGrados(...A,88,(th+360*k)/N);return punto(...q,k?8:10.5,k?C.caja:C.P,k?C.P:C.lamina,2.6)}).join(''));
  if(g>.02){c+=linea(veces(61,i=>enGrados(...B,72,th*i/60)),C.P,2.4,'none','stroke-dasharray="4 5"')+linea(veces(61,i=>enGrados(...A,72,th/N*i/60)),C.P,2.4,'none','stroke-dasharray="4 5"')}
  return [lamina('',c,{w:660,h:352,desc:`El plano sin el origen y, sobre él, las raíces de orden ${N}`})];
 },
 lee({n,a}){const N=Math.round(n),q=['','','cuadrada','cúbica','cuarta'][N];return a>359.5?`Las ${N} copias se juntaron en <b>una sola pieza</b>. En todo el plano sin el origen no hay una raíz ${q} continua.`:`Sobre esta región hay ${N} copias separadas, y cada una es una raíz ${q} de ${v('z')} definida en <b>toda</b> la región.`},
 meta:({n,a})=>Math.round(n)===3&&a>359.5
});

// ---------- 7.3 Fibras que saltan ----------
const PZ=[2,3,5,7,11,13],xz=i=>128+i*82;
export const saltos=escena({
 tam:[640,340],
 controles:[barra('r','Copias de ℤ',0,3,1,'X'),barra('m','Torsión, ℤ/m',1,30,1,'Q')],
 inicio:{r:2,m:1,t:0},libre:{t:1},ajuste:{r:1,m:6,t:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{m:6}},{ms:1900,a:{m:15}},{ms:1900,a:{m:1,r:3},ventana:{m:[0,.4],r:[.4,1]}}],
 dibuja({r,m,t}){
  const Rr=Math.round(r),Mm=Math.round(m),caja=(x,k,T,o)=>op(o,rect(x-21,226-k*46,42,40,C[T+'s'],C[T],2.4,8));
  let c=linea([[60,286],[604,286]],C.tinta,2.4)+mat(34,293,'(0)',{t:21,color:C.Nt});
  c+=PZ.map((p,i)=>{const x=xz(i),salta=Mm%p===0,u=fase(t,i*.08,i*.08+.5);
   return op(u,veces(3,k=>caja(x,k,'X',entre(r-k))).join('')+(salta?caja(x,Rr,'Q',1):''))+punto(x,286,8,salta?C.Q:C.S,C.lamina,2)+mat(x,320,`(${p})`,{t:21,color:salta?C.Qt:C.tinta})}).join('');
  c+=op(t,veces(3,k=>op(entre(r-k),rect(34-16,226-k*46,32,40,C.Xs,C.X,2.4,8))).join(''));
  c+=mat(320,36,`M = ${Rr===0?(Mm===1?'0':''):Rr===1?'ℤ':`ℤ^${Rr}`}${Mm>1?`${Rr?' ⊕ ':''}[Q:ℤ/${Mm}]`:''}`,{t:27});
  return [lamina('',c,{w:640,h:340,desc:'La dimensión de un módulo sobre los enteros en cada primo'})];
 },
 lee({r,m}){const R=Math.round(r),M=Math.round(m),q=[2,3,5,7,11,13,17,19,23,29].filter(p=>M%p===0);return M===1?`La fibra tiene dimensión ${R} en todos los puntos. ${v('M')} es <b>plano</b>.`:`La dimensión es ${R}, pero salta a ${R+1} en ${lista(q.map(p=>`(${p})`))}${q.some(p=>p>13)?', aunque no todos caben en el dibujo':''}. ${v('M')} <b>no es plano</b>.`},
 meta:({m})=>{const M=Math.round(m),q=[2,3,5,7,11,13,17,19,23,29].filter(p=>M%p===0);return q.length===2&&q[0]===2&&q[1]===5}
});

// ---------- 7.4 Direcciones tangentes ----------
const CUR=[
 {n:'círculo',f:'x^2 + y^2 − 1',p:t=>[Math.cos(Math.PI*t),Math.sin(Math.PI*t)],d:([x,y])=>[2*x,2*y],r:[-1,1],e:104,o:[0,0]},
 {n:'cúspide',f:'y^2 − x^3',p:t=>[1.5*t*t,1.837*t*t*t],d:([x,y])=>[-3*x*x,2*y],r:[-1,1],e:92,o:[.75,0]},
 {n:'nodo',f:'y^2 − x^2(x + 1)',p:t=>[(1.5*t)**2-1,1.5*t*((1.5*t)**2-1)],d:([x,y])=>[-3*x*x-2*x,2*y],r:[-1,1],e:92,o:[0,0]}
];
export const tangente=escena({
 tam:[660,366],
 controles:[elige('k','Curva',CUR.map(q=>q.n),'X'),barra('t','Punto',-1,1,.1,'P',x=>cifra(x)),barra('g','Dirección',0,174,6,'Y',x=>Math.round(x)+'°')],
 inicio:{k:uno(0,3),t:.3,g:12,u:0,w:0},libre:{u:1,w:1},ajuste:{k:uno(0,3),t:.2,g:60,u:1,w:1},
 pasos:[{ms:1700,a:{u:1}},{ms:1600,a:{w:1}},{ms:2200,a:{g:144}},{ms:2600,a:{k:()=>uno(1,3),t:()=>0,g:u=>144-80*u}}],
 dibuja({k,t,g,u,w}){
  const q=CUR[cual(k)],o=[214,184],E=q.e,en=([x,y])=>[o[0]+(x-q.o[0])*E,o[1]-(y-q.o[1])*E],p=q.p(t),P=en(p),ps=veces(161,i=>en(q.p(mezcla(-1,mezcla(-1,1,u),i/160)))).filter(z=>z[1]>14&&z[1]<354&&z[0]<430);
  let c=rect(14,14,400,338,C.niebla,'none',0,16)+linea(ps,C.X,4.6);
  const dir=[Math.cos(g*Math.PI/180),Math.sin(g*Math.PI/180)],[gx,gy]=q.d(p),val=gx*dir[0]+gy*dir[1],sing=Math.hypot(gx,gy)<1e-6,ok=Math.abs(val)<.06,L=96;
  c+=op(w,linea([[P[0]-dir[0]*L*.55,P[1]+dir[1]*L*.55],P],C[ok?'S':'Y'],2.4,'none','stroke-dasharray="4 6"')+va(P,[P[0]+dir[0]*L,P[1]-dir[1]*L],{T:ok?'S':'Y',ra:9,rb:0,g:4,n:'v',t:24}))+op(u,punto(...P,9.5,C.P,C.lamina,2.6)+mat(P[0]-16,P[1]+26,'[P:p]',{t:23,halo:true}));
  const X=537;
  c+=mat(X,58,'f',{t:23})+mat(X,86,q.f,{t:21});
  const vv=ok&&Math.abs(val)<.005?0:Math.round(val*100)/100;
  c+=op(w,mat(X,146,'f(p + ε v)',{t:23})+mat(X,176,'=',{t:22})+rect(X-104,190,208,54,ok?C.Ss:C.Qs,'none',0,12)+mat(X,225,vv===0?'0':`${cifra(vv)} ε`,{t:28,color:ok?C.St:C.Qt}));
  // La aguja: qué tanto se sale de la curva.
  const Z=entre(val/3.2,-1,1);
  c+=op(w,linea([[X-94,286],[X+94,286]],C.linea,5)+linea([[X,276],[X,296]],C.S,3)+punto(X+94*Z,286,9,ok?C.S:C.Q,C.lamina,2.4)+texto(X,322,sing?'cualquier dirección sirve':ok?'no se sale':'se sale de la curva',ok?C.St:C.Qt,16,'middle','font-weight="650"'));
  return [lamina('',c,{w:660,h:366,desc:`Una curva, el ${q.n}, con un punto y una dirección`})];
 },
 lee({k,t,g}){const q=CUR[cual(k)],p=q.p(t),[gx,gy]=q.d(p),a=g*Math.PI/180,val=gx*Math.cos(a)+gy*Math.sin(a);return Math.hypot(gx,gy)<1e-6?`Aquí las dos derivadas parciales valen 0. <b>Todas</b> las direcciones cumplen la ecuación. Es un punto singular.`:Math.abs(val)<.06?`En esta dirección la ecuación se sigue cumpliendo, porque ε² = 0. ${v('v')} es <b>tangente</b>.`:`Al moverse en la dirección ${v('v')} la ecuación deja de cumplirse. ${v('v')} no es tangente.`},
 meta:({k,t})=>{const q=CUR[cual(k)],[gx,gy]=q.d(q.p(t));return cual(k)>0&&Math.hypot(gx,gy)<1e-6}
});
