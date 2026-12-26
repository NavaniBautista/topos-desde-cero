// Capítulos 21 y 22. Modelos, topos clasificantes, teorías que se vuelven topologías y el puente.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,uno,si,no,v,cifra,lista} from '../dibujo.js';
import {va,ronda} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x),cambia=(a,i,f)=>a.map((x,j)=>j===i?f(x):x),pon=(n,...ps)=>veces(n,i=>ps.includes(i)?1:0);
// Un renglón que se marca, para los axiomas que se ponen y se quitan.
const casilla=(x,y,w,h,s,on,T='R',t=19)=>rect(x,y,w,h,on?C[T+'s']:C.caja,on?C[T]:C.linea,on?2.4:1.6,11)+rect(x+12,y+h/2-9,18,18,on?C[T]:C.caja,on?C[T]:C.suave,2,5)+(on?trazo(`M${x+16} ${y+h/2}l4 4 7 -8`,C.sobre,2.4):'')+mat(x+46,y+h/2+t*.34,s,{t,ancla:'start',color:on?C[T+'t']:C.tinta});

// ---------- 21.1 Un número, visto desde un espacio ----------
const FN=x=>2+1.25*Math.sin(9*x+.35)*(1-.42*x)+.55*x,XN=x=>66+x*392,YN=y=>238-y*50,MIL=veces(481,i=>i/480);
const tramos=f=>{const r=[];let a=null;MIL.forEach((x,i)=>{const d=f(FN(x));if(d&&a===null)a=x;if(a!==null&&(!d||i===480)){r.push([a,d?x:MIL[i-1]]);a=null}});return r};
const cruces=c=>MIL.slice(1).filter((x,i)=>(FN(x)-c)*(FN(MIL[i])-c)<0||FN(x)===c).length;
export const cortadura=escena({
 tam:[700,350],
 controles:[barra('p','p',.5,3.5,.25,'X'),barra('q','q',.5,3.5,.25,'Y')],
 inicio:{p:1.5,q:2.5,t:0,a:0,b:0},libre:{t:1,a:1,b:1},ajuste:{p:1.25,q:2.75,t:1,a:1,b:1},
 pasos:[{ms:1900,a:{t:1}},{ms:1600,a:{a:1}},{ms:1600,a:{b:1}},{ms:1900,a:{p:2.5,q:1.5}}],
 dibuja({p,q,t,a,b}){
  let c=op(t,veces(5,y=>linea([[XN(0),YN(y)],[XN(1),YN(y)]],C.linea,1.2)+texto(50,YN(y)+5,y,C.grafito,14,'end')).join('')+mat(478,252,'X',{t:23}));
  const ps=MIL.filter((_,i)=>i%4===0&&i/480<=t+.001).map(x=>[XN(x),YN(FN(x))]);
  c+=op(a,linea([[XN(0),YN(p)],[XN(1),YN(p)]],C.X,2.2,'none','stroke-dasharray="8 6"')+mat(472,YN(p)+6,'p',{t:21,ancla:'start',color:C.Xt}))+op(b,linea([[XN(0),YN(q)],[XN(1),YN(q)]],C.Y,2.2,'none','stroke-dasharray="8 6"')+mat(Math.abs(p-q)<.3?490:472,YN(q)+6,'q',{t:21,ancla:'start',color:C.Yt}));
  c+=linea(ps,C.S,4.4)+op(fase(t,.2,.7),mat(XN(.115),YN(3.62),'f',{t:24,color:C.St}));
  const barras=(y,T,f,o,s)=>op(o,linea([[XN(0),y],[XN(1),y]],C.linea,3)+tramos(f).map(([u,w])=>linea([[XN(u)+4,y],[XN(w)-4,y]],C[T],9)).join('')+mat(472,y+6,s,{t:19,ancla:'start',color:C[T+'t']}));
  c+=barras(286,'X',y=>y>p+1e-9,a,'p < x')+barras(318,'Y',y=>y<q-1e-9,b,'x < q');
  const L=p<q-1e-6,pil=(y,on,s1,s2,ok)=>rect(546,y,142,84,on?C.Ss:C.niebla,on?C.S:'none',2.2,14)+mat(617,y+30,s1,{t:19,color:on?C.St:C.grafito})+texto(617,y+58,s2,on?C.St:C.grafito,14.5,'middle',on?'font-weight="650"':'');
  c+=op(b,pil(44,L,'p < q','los dos cubren')+pil(146,!L,'q ≤ p','no se enciman'));
  return [lamina('',c,{w:700,h:350,desc:'Una función continua con valores reales y los abiertos donde es mayor que p y donde es menor que q'})];
 },
 lee({p,q,a,b}){const n=Math.abs(p-q)<1e-6?cruces(p):0;return a<.5?`En cada punto de ${v('X')} hay un número, el valor de ${v('f')}.`:b<.5?`Donde ${v('f')} es mayor que ${v('p')} hay un <b>abierto</b> de ${v('X')}.`:p<q-1e-6?`Como ${v('p')} es menor que ${v('q')}, en cada punto la función es mayor que ${v('p')} o menor que ${v('q')}.`:n?`Los dos abiertos no se enciman, y les ${n===1?'falta':'faltan'} <b>${plural(n,'punto','puntos')}</b>, donde la función vale ${cifra(p)}.`:`Ningún número es mayor que ${v('p')} y menor que ${v('q')} a la vez, así que los abiertos no se enciman.`},
 meta:({p,q})=>Math.abs(p-q)<1e-6&&cruces(p)===2
});

// ---------- 21.2 Tomar coordenadas ----------
const FICHA=[{s:'a',T:'X'},{s:'b',T:'Y'},{s:'c',T:'T'}],AR3=i=>112+i*124,AB4=j=>66+j*108,pieza=(x,y,k,o=1)=>op(o,rect(x-32,y-26,64,52,C[FICHA[k].T],C.lamina,2.4,13)+mat(x,y+8,FICHA[k].s,{t:25,color:C.sobre}));
export const reindexa=escena({
 tam:[680,336],controles:[],sueltos:['s'],
 inicio:{s:[0,1,2,2],t:0,f:0},libre:{t:1,f:1},ajuste:{s:[0,0,1,2],t:1,f:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1900,a:{f:1}},{ms:1600,a:{s:()=>[1,0,2,2]}},{ms:1600,a:{s:()=>[0,0,0,0]}}],
 zonas:({s})=>s.map((x,j)=>({x:AB4(j)-34,y:236,w:68,h:56,nombre:`En el lugar ${j+1} va la ${red(x)+1}`,parche:{s:cambia(s,j,q=>(red(q)+1)%3)},ms:0})),
 dibuja({s,t,f}){
  const S=s.map(red);let c='';
  c+=op(t,rect(46,34,380,64,C.niebla,'none',0,16)+FICHA.map((_,i)=>pieza(AR3(i),66,i)+texto(AR3(i),120,i+1,C.grafito,15)).join('')+mat(448,76,'X^{3}',{t:26,ancla:'start'}));
  c+=S.map((k,j)=>va([AR3(k),124],[AB4(j),232],{T:FICHA[k].T,ra:6,rb:8,g:3.4,u:fase(f,j*.1,.5+j*.1)})).join('');
  c+=op(f,rect(26,232,436,64,C.niebla,'none',0,16)+mat(482,274,'X^{4}',{t:26,ancla:'start'}))+S.map((k,j)=>pieza(AB4(j),264,k,fase(f,.3+j*.1,.7+j*.1))+op(f,texto(AB4(j),318,j+1,C.grafito,15))).join('');
  c+=op(f,rect(540,120,126,150,C.Rs,'none',0,14)+mat(603,146,'s',{t:22,color:C.Rt})+S.map((k,j)=>mat(603,174+j*25,`${j+1} ↦ ${k+1}`,{t:19,color:C.tinta})).join(''));
  return [lamina('',c,{w:680,h:336,desc:'Una terna y la cuarteta que sale de ella al escoger qué coordenada va en cada lugar'})];
 },
 lee({s,f}){const S=s.map(red),n=new Set(S).size;return f<.5?`Una terna de elementos de ${v('X')}.`:`Sale (${S.map(k=>FICHA[k].s).join(', ')}). ${n===1?'La misma coordenada cuatro veces: es una <b>diagonal</b>.':n<3?`La coordenada ${lista([0,1,2].filter(k=>!S.includes(k)).map(k=>k+1))} se olvidó.`:'Se usan las tres, y una se repite.'}`},
 meta:({s})=>s.map(red).join()==='2,0,0,1'
});

// ---------- 21.3 Los órdenes de tres cosas ----------
const S3=[[0,1,2],[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1]],NS3=['1','(12)','(13)','(23)','(123)','(132)'],RO=ronda(6,452,182,128,90);
const actua=(o,g)=>g.map(i=>o[i]),cualO=o=>S3.findIndex(x=>x.join()===o.join()),META3=2;
export const ordenes=escena({
 tam:[680,372],
 controles:[elige('g','Permutación',NS3,'R')],sueltos:['o'],
 inicio:{o:uno(0,6),g:uno(1,6),t:0,r:0,f:0,z:0},libre:{t:1,r:1,f:1},ajuste:{o:uno(4,6),g:uno(0,6),t:1,r:1,f:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1900,a:{r:1}},{ms:1600,a:{f:1}},{ms:1900,a:{z:1}}],
 zonas:({o})=>RO.map((p,i)=>({x:p[0]-42,y:p[1]-22,w:84,h:44,nombre:`Empezar en el orden ${S3[i].map(k=>FICHA[k].s).join(', ')}`,puesta:cual(o)===i,parche:{o:uno(i,6)},ms:0})),
 dibuja({o,g,t,r,f,z}){
  const O=cual(o),G=cual(g),H=cualO(actua(S3[O],S3[G]));let c='';
  const sueltas=[[74,96],[170,74],[128,166]];
  c+=op(t*(1-fase(r,.2,.7)*.0),rect(24,34,204,178,C.niebla,'none',0,30)+mat(44,62,'S',{t:24})+sueltas.map((p,k)=>punto(...p,24,C[FICHA[k].T],C.lamina,2.4)+mat(p[0],p[1]+8,FICHA[k].s,{t:24,color:C.sobre})).join(''));
  const mini=(p,i,u)=>{const on=i===O,fin=i===H&&f>.5;return op(u,rect(p[0]-42,p[1]-21,84,42,on?C.Xs:fin?C.Rs:C.caja,on?C.X:fin?C.R:C.linea,on||fin?3:1.6,21)+S3[i].map((k,j)=>punto(p[0]-24+j*24,p[1],10.5,C[FICHA[k].T])+mat(p[0]-24+j*24,p[1]+5,FICHA[k].s,{t:15,color:C.sobre})).join(''))};
  c+=z>.01?veces(6,k=>k===O?'':va(RO[O],RO[k],{ra:k===(O+3)%6?46:48,rb:48,g:2.8,T:'P',u:fase(z,k*.08,.5+k*.08)})).join(''):'';
  c+=f>.01&&H!==O&&z<.5?va(RO[O],RO[H],{ra:48,rb:48,g:4,T:'R',u:f,o:1-z}):'';
  c+=RO.map((p,i)=>mini(p,i,fase(r,i*.09,.4+i*.09))).join('');
  c+=op(r,texto(452,16,'los órdenes de S',C.grafito,15.5));
  c+=op(f,rect(24,240,204,110,C.Rs,'none',0,18)+texto(40,264,'lo que hace la permutación',C.Rt,14.5,'start')+S3[O].map((k,j)=>punto(66+j*60,290,13,C[FICHA[k].T])+mat(66+j*60,295.5,FICHA[k].s,{t:17,color:C.sobre})).join('')+S3[G].map((i,j)=>linea([[66+i*60,304],[66+j*60,322]],C.R,2.2)).join('')+actua(S3[O],S3[G]).map((k,j)=>punto(66+j*60,334,12,C[FICHA[k].T])+mat(66+j*60,339,FICHA[k].s,{t:16,color:C.sobre})).join(''));
  return [lamina('',c,{w:680,h:372,desc:'Un conjunto de tres cosas, sus seis órdenes y una permutación que lleva de uno a otro'})];
 },
 lee({o,g,r}){if(r<.5)return `Tres cosas, sin ningún orden entre ellas.`;const O=cual(o),H=cualO(actua(S3[O],S3[cual(g)])),s=i=>S3[i].map(k=>FICHA[k].s).join('');return O===H?`Con la identidad el orden ${s(O)} no cambia.`:`La permutación ${NS3[cual(g)]} lleva de ${s(O)} a ${s(H)}. Es la <b>única</b> que lo hace.`},
 meta:({o,g})=>cualO(actua(S3[cual(o)],S3[cual(g)]))===META3&&cual(o)!==META3
});

// ---------- 22.1 Cada axioma quita modelos ----------
const CUB=[[172,322],[78,234],[172,234],[266,234],[78,132],[172,132],[266,132],[172,44]],VAL=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]],LAD=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,6],[3,5],[3,6],[4,7],[5,7],[6,7]];
const AX3=[{s:'p ⊢ q',f:(p,q)=>!p||q},{s:'q ⊢ r',f:(p,q,r)=>!q||r},{s:'⊤ ⊢ p ∨ r',f:(p,q,r)=>p||r},{s:'p ∧ q ⊢ ⊥',f:(p,q)=>!(p&&q)},{s:'r ⊢ p ∨ q',f:(p,q,r)=>!r||p||q}];
const vivos=a=>VAL.map(m=>AX3.every((x,i)=>!(a[i]>.5)||x.f(...m)));
const menor=(a,b)=>VAL[a].every((x,i)=>x<=VAL[b][i]),altas=w=>{const Y=veces(8,i=>i).filter(i=>w[i]);let n=0;for(let m=0;m<1<<Y.length;m++){const U=Y.filter((_,k)=>m>>k&1);if(U.every(a=>Y.every(b=>!menor(a,b)||U.includes(b))))n++}return n};
export const cubo=escena({
 tam:[700,372],controles:[],sueltos:['a'],
 inicio:{a:pon(5),t:0,j:0},libre:{t:1,j:1},ajuste:{a:pon(5,2),t:1,j:1},
 pasos:[{ms:1900,a:{t:1,j:1},ventana:{t:[0,.7],j:[.6,1]}},{ms:1600,a:{a:pon(5,0)}},{ms:1600,a:{a:pon(5,0,1)}},{ms:1600,a:{a:pon(5,0,1,2)}}],
 zonas:({a})=>AX3.map((x,i)=>({x:396,y:22+i*46,w:286,h:38,nombre:`Axioma ${x.s}, ${a[i]>.5?'puesto':'sin poner'}`,puesta:a[i]>.5,parche:{a:cambia(a,i,q=>q>.5?0:1)},ms:480})),
 dibuja({a,t,j}){
  const o=VAL.map(m=>AX3.reduce((w,x,i)=>x.f(...m)?w:Math.min(w,1-a[i]),1)),w=vivos(a);let c='';
  c+=LAD.map(([x,y],i)=>va(CUB[x],CUB[y],{ra:27,rb:28,g:2.4,T:'N',color:o[x]>.5&&o[y]>.5?'':C.linea,u:fase(t,i*.04,.4+i*.04)})).join('');
  c+=CUB.map((p,i)=>{const s=VAL[i].map((x,k)=>x?'pqr'[k]:'').join(''),on=o[i]>.5;return op(fase(t,i*.06,.35+i*.06),punto(...p,23,on?C.S:C.caja,on?C.lamina:C.linea,2.2)+(s?mat(p[0],p[1]+6.5,s,{t:s.length>2?18:20,color:on?C.sobre:C.suave}):texto(p[0],p[1]+5,'nada',on?C.sobre:C.suave,14))+(on?'':no(p[0]+18,p[1]+17,8)))}).join('');
  c+=op(j,AX3.map((x,i)=>casilla(396,22+i*46,286,38,x.s,a[i]>.5)).join(''));
  const n=w.filter(Boolean).length,m=altas(w);
  c+=op(j,rect(396,266,138,84,C.Ss,'none',0,14)+fuerte(465,306,n,C.St,30)+texto(465,334,n===1?'modelo':'modelos',C.St,15)+rect(544,266,138,84,C.Xs,'none',0,14)+fuerte(613,306,m,C.Xt,30)+texto(613,334,m===1?'fórmula':'fórmulas',C.Xt,15));
  return [lamina('',c,{w:700,h:372,desc:'Los ocho modelos posibles con tres afirmaciones y los que sobreviven a los axiomas'})];
 },
 lee({a}){const n=vivos(a).filter(Boolean).length,k=a.filter(x=>x>.5).length;return k?n===1?'Sobrevive un solo modelo. Toda fórmula es verdadera o falsa, y la teoría es <b>completa</b>.':n?`Con ${plural(k,'axioma','axiomas')} ${n===1?'queda':'quedan'} ${plural(n,'modelo','modelos')}. Es una parte del topos de la teoría sin axiomas.`:'Los axiomas se contradicen y no queda nadie. Es el topos trivial.':'Sin axiomas, cualquier parte de {p, q, r} es un modelo.'},
 meta:({a})=>vivos(a).filter(Boolean).length===1
});

// ---------- 22.2 Demostrar es cubrir ----------
const AXA=[{s:'p ⊢ q ∨ r',de:'p',a:['q','r']},{s:'q ⊢ s',de:'q',a:['s']},{s:'r ⊢ s ∨ t',de:'r',a:['s','t']},{s:'t ⊢ s',de:'t',a:['s']},{s:'t ⊢ ⊥',de:'t',a:[]},{s:'q ⊢ r',de:'q',a:['r']}];
const crecer=(a,s,x0,x1,n,ruta='')=>{const k=s==='s'?-1:AXA.findIndex((x,i)=>x.de===s&&a[i]>.02),p=[(x0+x1)/2,40+n*70],yo={s,p,n,k,o:k<0?1:a[k],ruta};if(k<0)return {...yo,h:[],abre:s!=='s'};const m=AXA[k].a.length,h=AXA[k].a.map((q,i)=>crecer(a,q,mezcla(x0,x1,i/m),mezcla(x0,x1,(i+1)/m),n+1,ruta+i));return {...yo,h,abre:h.some(q=>q.abre)}};
const planta=(N,padre=null,o=1)=>[{...N,padre,o},...N.h.flatMap(q=>planta(q,N,o*N.o))],arbolDe=a=>crecer(a,'p',24,350,0);
export const arbolPrueba=escena({
 tam:[700,372],controles:[],sueltos:['a'],
 inicio:{a:pon(6),t:0,j:0},libre:{t:1,j:1},ajuste:{a:pon(6,0,2),t:1,j:1},
 pasos:[{ms:1700,a:{t:1,j:1}},{ms:1600,a:{a:pon(6,0)}},{ms:1700,a:{a:pon(6,0,1,2)}},{ms:1600,a:{a:pon(6,0,1,2,3)}}],
 zonas:({a})=>AXA.map((x,i)=>({x:396,y:20+i*44,w:286,h:37,nombre:`Axioma ${x.s}, ${a[i]>.5?'puesto':'sin poner'}`,puesta:a[i]>.5,parche:{a:cambia(a,i,q=>q>.5?0:1)},ms:480})),
 dibuja({a,t,j}){
  const A=arbolDe(a),L=planta(A),ok=!A.abre&&a.every(x=>x<.02||x>.98);let c='';
  c+=L.map(q=>q.padre?op(q.o*t,linea([[q.padre.p[0],q.padre.p[1]+22],[q.p[0],q.p[1]-22]],C.suave,2.8)):'').join('');
  c+=L.map(q=>{const fin=q.s==='s',vac=q.k>=0&&!AXA[q.k].a.length,ab=!fin&&q.k<0;return op(q.o*t,punto(...q.p,20,fin?C.S:ab?C.Qs:C.Xs,fin?C.lamina:ab?C.Q:C.X,2.4,ab?'stroke-dasharray="5 4"':'')+mat(q.p[0],q.p[1]+7.5,q.s,{t:23,color:fin?C.sobre:ab?C.Qt:C.Xt})+(vac?op(q.k>=0?a[q.k]:1,linea([[q.p[0],q.p[1]+22],[q.p[0],q.p[1]+36]],C.suave,2.8)+mat(q.p[0],q.p[1]+58,'⊥',{t:23,color:C.St})):''))}).join('');
  c+=op(j,AXA.map((x,i)=>casilla(396,20+i*44,286,37,x.s,a[i]>.5)).join(''));
  c+=op(j,rect(396,296,286,54,ok?C.Ss:C.niebla,ok?C.S:'none',2.4,16)+(ok?si:no)(424,323,11)+mat(446,330,'p ⊢ s',{t:22,ancla:'start',color:ok?C.St:C.grafito})+texto(516,329,ok?'está demostrado':'todavía no',ok?C.St:C.grafito,16,'start',ok?'font-weight="650"':''));
  return [lamina('',c,{w:700,h:372,desc:'Un árbol en el que cada axioma parte una afirmación en casos, hasta llegar a la que se quiere demostrar'})];
 },
 lee({a}){const A=arbolDe(a.map(x=>x>.5?1:0)),f=[...new Set(planta(A).filter(q=>q.k<0&&q.s!=='s').map(q=>v(q.s)))];return A.abre?`Falta llegar a ${v('s')} desde ${lista(f)}.`:`Todas las ramas terminan en ${v('s')}${planta(A).some(q=>q.k===4)?' o en una contradicción':''}. Los casos <b>cubren</b> a ${v('p')}, y eso es una demostración.`},
 meta:({a})=>!arbolDe(a).abre&&a[1]<.5
});

// ---------- 22.3 Una fórmula es una gráfica chica ----------
const VX=[[84,232],[196,232],[140,136]],XYZ='xyz',AT=[[0,1],[1,2],[2,0],[0,2]],NAT=['x → y','y → z','z → x','x → z'];
const PV=[[436,88],[560,88],[498,184],[616,206],[616,318]],FV=[[0,1],[1,2],[2,0],[2,3],[3,4]],enV=(x,y)=>FV.some(([p,q])=>p===x&&q===y);
const TODASV=veces(125,n=>[Math.floor(n/25),Math.floor(n/5)%5,n%5]),sol=a=>TODASV.filter(w=>AT.every(([i,j],k)=>!(a[k]>.5)||enV(w[i],w[j])));
export const patron=escena({
 tam:[700,372],controles:[],sueltos:['a','i'],
 inicio:{a:pon(4,0,1),i:0,t:0,n:0,s:0},libre:{t:1,n:1,s:1},ajuste:{a:pon(4,0),i:0,t:1,n:1,s:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2000,a:{n:1,s:1},ventana:{n:[0,.5],s:[.5,1]}},{ms:1500,a:{i:()=>2}},{ms:1700,a:{a:()=>pon(4,0,1,2),i:()=>0}}],
 zonas:({a,i})=>{const n=sol(a).length;return [...NAT.map((s,k)=>({x:24+(k%2)*118,y:20+(k>>1)*42,w:110,h:36,nombre:`${s}, ${a[k]>.5?'puesta':'sin poner'}`,puesta:a[k]>.5,parche:{a:cambia(a,k,q=>q>.5?0:1),i:0},ms:0})),{x:24,y:312,w:228,h:44,nombre:'Ver otra solución',parche:{i:n?(red(i)+1)%n:0},ms:0}]},
 dibuja({a,i,t,n,s}){
  const S=sol(a),W=S.length?S[red(i)%S.length]:null,TV=['X','Y','T'];let c='';
  c+=op(t,NAT.map((q,k)=>casilla(24+(k%2)*118,20+(k>>1)*42,110,36,q,a[k]>.5,'R',18)).join(''));
  c+=op(t,rect(24,106,228,162,C.niebla,'none',0,18)+mat(40,258,'M_φ',{t:21,ancla:'start'}));
  c+=AT.map(([p,q],k)=>op(a[k]*t,va(VX[p],VX[q],{ra:20,rb:21,g:3.6,T:'N',c:(k===2&&a[3]>.02)||(k===3&&a[2]>.02)?13:0}))).join('');
  c+=op(t,VX.map((p,k)=>punto(...p,17,C[TV[k]],C.lamina,2.4)+mat(p[0],p[1]+7,XYZ[k],{t:21,color:C.sobre})).join(''));
  c+=op(n,rect(384,30,296,322,C.niebla,'none',0,22)+mat(660,60,'N',{t:24,ancla:'end'})+FV.map(([p,q])=>{const us=W&&s>.5&&AT.some(([g,h],k)=>a[k]>.5&&W[g]===p&&W[h]===q);return va(PV[p],PV[q],{ra:25,rb:26,g:us?5:3,T:us?'S':'N',color:us?'':C.suave})}).join(''));
  c+=op(n,PV.map((p,k)=>{const q=W?veces(3,j=>j).filter(j=>W[j]===k):[];return punto(...p,20,C.caja,C.tinta,2)+(q.length&&s>.5?op(s,q.length===1?punto(...p,20,C[TV[q[0]]],C.lamina,2.4)+mat(p[0],p[1]+7,XYZ[q[0]],{t:21,color:C.sobre}):punto(...p,20,C.R,C.lamina,2.4)+mat(p[0],p[1]+6,q.map(j=>XYZ[j]).join(''),{t:17,color:C.sobre})):fuerte(p[0],p[1]+6,'ABCDE'[k],C.grafito,16))}).join(''));
  c+=op(s,(W?va([262,188],[374,188],{T:'S',ra:0,rb:0,g:4}):'')+rect(24,312,228,44,W?C.Ss:C.niebla,W?C.S:'none',2,14)+texto(138,340,W?S.length>1?`solución ${red(i)%S.length+1} de ${S.length}, ver otra`:'la única solución':'no hay soluciones',W?C.St:C.grafito,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:700,h:372,desc:'Una fórmula dibujada como gráfica de tres vértices y una de sus soluciones dentro de otra gráfica'})];
 },
 lee({a,n:N}){const n=sol(a).length,k=NAT.filter((_,i)=>a[i]>.5).map(s=>s.replace(/[xyz]/g,z=>v(z)));return N<.5?`Cada variable es un vértice y cada condición, una flecha. ${v('M')}<sub>${v('φ')}</sub> tiene tres vértices y ${plural(k.length,'flecha','flechas')}.`:`La fórmula ${k.length?k.join(' ∧ '):'⊤'} tiene <b>${plural(n,'solución','soluciones')}</b> en ${v('N')}. Son los homomorfismos de ${v('M')}<sub>${v('φ')}</sub> a ${v('N')}.`},
 meta:({a})=>sol(a).length===0
});

// ---------- 22.4 El puente ----------
const TOP=[
 {n:'los conjuntos',a:'un punto',b:'sin símbolos ni axiomas',p:'1',s:'2',q:'sí'},
 {n:'las funciones',a:'el orden 0 → 1',b:'una afirmación p',p:'2',s:'4',q:'no'},
 {n:'los S₃-conjuntos',a:'el grupo S₃',b:'conjuntos de 3 elementos',p:'1',s:'2',q:'sí'},
 {n:'el Cantor',a:'pedazos y mitades',b:'sucesiones de 0 y 1',p:'∞',s:'∞',q:'no'}];
const INV=[{l:'sus puntos',a:'funtores planos que respetan cubiertas',b:'modelos en los conjuntos',k:'p'},{l:'sus partes',a:'topologías más finas',b:'agregar axiomas',k:'s'},{l:'si siempre p ∨ ¬p',a:'cada criba cerrada tiene complemento',b:'cada fórmula tiene negación',k:'q'}];
export const puente=escena({
 tam:[700,348],
 controles:[elige('k','El topos',TOP.map(x=>x.n),'K'),elige('m','Se pregunta por',INV.map(x=>x.l),'P')],
 inicio:{k:uno(2,4),m:uno(0,3),a:0,t:0,b:0,j:0},libre:{a:1,t:1,b:1,j:1},ajuste:{k:uno(0,4),m:uno(0,3),a:1,t:1,b:1,j:1},
 pasos:[{ms:1500,a:{a:1}},{ms:1700,a:{t:1}},{ms:1500,a:{b:1}},{ms:2000,a:{j:1}}],
 dibuja({k,m,a,t,b,j}){
  const K=TOP[cual(k)],I=INV[cual(m)];let c='';
  c+=op(a,rect(0,206,176,142,C.Ps,'none',0,0)+linea([[0,206],[176,206]],C.P,3)+texto(88,232,'un sitio',C.Pt,15,'middle','font-weight="650"')+texto(88,186,K.a,C.tinta,17,'middle','font-weight="600"'));
  c+=op(b,rect(524,206,176,142,C.Rs,'none',0,0)+linea([[524,206],[700,206]],C.R,3)+texto(612,232,'una teoría',C.Rt,15,'middle','font-weight="650"')+texto(612,186,K.b,C.tinta,K.b.length>18?15:17,'middle','font-weight="600"'));
  const arco=veces(41,i=>{const u=i/40;return [176+348*u,206-104*4*u*(1-u)]}).slice(0,Math.max(2,Math.round(41*t)));
  c+=t>.02?linea(arco,C.K,9)+op(fase(t,.6,1),veces(7,i=>{const u=(i+1)/8,y=206-104*4*u*(1-u);return linea([[176+348*u,y+5],[176+348*u,206]],C.K,2.4)}).join('')+linea([[176,206],[524,206]],C.K,3.4)+texto(350,34,'el topos de',C.grafito,15)+fuerte(350,64,K.n,C.Kt,23)):'';
  const parte=(x,s)=>{const q=s.split(' '),L=[''];q.forEach(w=>{const z=L.at(-1);if((z+' '+w).trim().length>20)L.push(w);else L[L.length-1]=(z+' '+w).trim()});return L.map((z,i)=>texto(x,262+i*21,z,C.tinta,15)).join('')};
  c+=op(fase(j,0,.4),parte(88,I.a))+op(fase(j,.5,.9),parte(612,I.b));
  const u=fase(j,.2,.9),x=mezcla(176,524,.5+.0*u),val=K[I.k];
  c+=op(fase(j,.3,.8),rect(262,232,176,92,C.Ss,C.S,2.4,18)+texto(350,258,I.l,C.St,15,'middle','font-weight="650"')+fuerte(350,304,val,C.St,32));
  c+=op(j>.02&&j<.98?1:0,punto(mezcla(176,524,u),206-104*4*u*(1-u)-12,9,C.S,C.lamina,2.4));
  return [lamina('',c,{w:700,h:348,desc:'Un puente entre un sitio y una teoría, con el topos en medio y una pregunta que se contesta desde los dos lados'})];
 },
 lee({k,m,t,b,j}){const K=TOP[cual(k)],I=cual(m);if(j<.5)return b>.5?'Del otro lado hay una teoría, y este topos la clasifica.':t>.5?'Las gavillas en ese sitio forman un topos.':'De un lado hay un sitio.';return [K.p==='∞'?'Hay un punto por cada sucesión infinita de ceros y unos. Son los modelos de la teoría.':`${K.p==='1'?'Tiene un solo punto':'Tiene dos puntos'}, así que la teoría tiene ${K.p==='1'?'un solo modelo':'dos modelos'} en los conjuntos, salvo isomorfismo.`,K.s==='2'?'Solo tiene dos partes, el topos completo y el trivial. A la teoría no se le puede agregar nada sin que se contradiga.':K.s==='4'?'Tiene cuatro partes, y la teoría tiene cuatro maneras de recibir más axiomas.':'Tiene una infinidad de partes, y hay una infinidad de maneras de agregar axiomas.',K.q==='sí'?'Toda parte de un objeto tiene complemento, y la lógica de adentro es clásica.':'Hay partes sin complemento, y la lógica de adentro no es clásica.'][I]},
 meta:({k,m})=>TOP[cual(k)].p==='2'&&cual(m)===0
});
