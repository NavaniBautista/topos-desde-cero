// Capítulos 11 a 13. Los huecos de un tetraedro, el producto tensorial de dos grupos cíclicos y un punto fijo que no sube.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,si,no,op,fase,entre,barra,veces,cifra,v} from '../dibujo.js';
import {va,ronda} from '../flechas.js';
import {escena} from '../guion.js';
import {mcd,plural} from './comun.js';

// ---------- 11.4 Los huecos de un tetraedro ----------
const TET=[[0,1,0],...[90,210,330].map(g=>[.943*Math.cos(g*Math.PI/180),-1/3,.943*Math.sin(g*Math.PI/180)])];
const CAR=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]],ARI=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],TCAR=['X','Y','T','R'];
// Gira alrededor del eje vertical y mira un poco desde arriba. El tercer número es la cercanía.
const mira=([x,y,z],g)=>{const a=g*Math.PI/180,X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);return [X,y*.94-Z*.342,y*.342+Z*.94]};
const medio=c=>[0,1,2].map(k=>c.reduce((s,i)=>s+TET[i][k],0)/c.length),frente=(c,g)=>mira(medio(c),g)[2]>0;
const COL=[392,504,616],ren=k=>82+k*30;
export const huecos=escena({
 tam:[676,372],controles:[barra('g','Girar',0,360,5,'N',x=>Math.round(x)+'°')],sueltos:['a'],
 inicio:{a:[0,0,0,0],g:20,t:0,j:0},libre:{t:1,j:1},ajuste:{a:[1,0,0,0],g:45,t:1,j:1},
 pasos:[{ms:2400,a:{t:1,j:1,g:50},ventana:{t:[0,.6],j:[.45,1]}},{ms:2100,a:{a:[0,1,0,0],g:95}},{ms:2600,a:{a:[1,1,1,0],g:165}},{ms:2600,a:{a:[1,1,1,1],g:235}}],
 zonas:({a})=>CAR.map((c,i)=>({x:14+i*78,y:318,w:70,h:42,nombre:`La cara ${c.map(k=>k+1).join('')}, ${a[i]>.5?'rellena':'vacía'}`,puesta:a[i]>.5,parche:{a:a.map((x,k)=>k===i?(x>.5?0:1):x)},ms:420})),
 dibuja({a,g,t,j}){
  const P=TET.map(p=>{const q=mira(p,g);return [168+134*q[0],186-134*q[1]]}),A=a.reduce((s,x)=>s+x,0),w=veces(4,k=>entre(A-k)),n=Math.round(A);
  const cara=(i,o)=>op(a[i]*t,`<polygon points="${CAR[i].map(k=>P[k].map(z=>Math.round(z*100)/100).join(',')).join(' ')}" fill="${C[TCAR[i]]}" opacity="${o}"/>`);
  const lado=([x,y],k,f)=>op(fase(t,k*.08,.45+k*.08),linea([P[x],P[y]],f?C.tinta:C.suave,f?4:2.4,'none',f?'stroke-linecap="round"':'stroke-dasharray="2 7" stroke-linecap="round"'));
  const adelante=ARI.map(e=>CAR.some(c=>e.every(k=>c.includes(k))&&frente(c,g)));
  let c=CAR.map((q,i)=>frente(q,g)?'':cara(i,.42)).join('')+ARI.map((e,k)=>adelante[k]?'':lado(e,k,0)).join('');
  c+=CAR.map((q,i)=>frente(q,g)?cara(i,.58):'').join('')+op(w[3]*.88,punto(168,186,42,C.Ss,C.S,2.6))+ARI.map((e,k)=>adelante[k]?lado(e,k,1):'').join('');
  c+=P.map((p,k)=>op(fase(t,k*.08,.35+k*.08),punto(...p,13,C.tinta,C.lamina,2)+fuerte(p[0],p[1]+5,k+1,C.sobre,14.5))).join('');
  c+=CAR.map((q,i)=>{const on=a[i]>.5,x=14+i*78;return op(t,rect(x,318,70,42,on?C[TCAR[i]+'s']:C.caja,on?C[TCAR[i]]:C.linea,on?2.6:1.7,11)+fuerte(x+35,345,q.map(k=>k+1).join(''),on?C[TCAR[i]+'t']:C.grafito,17))}).join('');
  // Las cuatro, seis y n dimensiones. Lo que una d manda se tacha con lo que recibe la siguiente, y lo verde sobra.
  let b=['ℝ^4','ℝ^6','ℝ^'+n].map((s,i)=>mat(COL[i],36,s,{t:27})+texto(COL[i],58,['vértices','aristas','caras'][i],C.grafito,14.5)).join('');
  b+=[0,1].map(i=>va([COL[i],29],[COL[i+1],29],{T:'X',ra:25,rb:25,g:2.2,cabeza:9})+mat((COL[i]+COL[i+1])/2,20,'d',{t:19,color:C.Xt})).join('');
  const caja=(i,k,o,verde)=>op(o,rect(COL[i]-32,ren(k),64,24,C.Ns,C.N,1.5,7))+op(o*verde,rect(COL[i]-32,ren(k),64,24,C.Ss,C.S,2.6,7));
  const manda=(i,k,o)=>op(o,va([COL[i]+32,ren(k)+12],[COL[i+1]-32,ren(k)+12],{T:'N',ra:3,rb:4,g:1.9,cabeza:8}));
  b+=veces(4,k=>caja(0,k,1,k===3?1:0)).join('')+veces(6,k=>caja(1,k,1,k<3?0:1-w[k-3])).join('')+veces(4,k=>caja(2,k+3,w[k],k===3?1:0)).join('')+veces(3,k=>manda(0,k,1)+manda(1,k+3,w[k])).join('');
  const r=Math.min(n,3);b+=[1,3-r,n-r].map((h,i)=>rect(COL[i]-48,314,96,46,h?C.Ss:C.niebla,h?C.S:'none',2.2,13)+mat(COL[i],344,`H^${i}: ${h}`,{t:22,color:h?C.St:C.grafito})).join('');
  return [lamina('',c+op(j,b),{w:676,h:372,desc:'Un tetraedro con algunas caras rellenas, y al lado las dimensiones de su complejo y de su cohomología'})];
 },
 lee({a}){const n=a.filter(x=>x>.5).length,r=Math.min(n,3),h=3-r,k=n-r;return `4 − 6 + ${n} = ${cifra(n-2)}, y también 1 − ${h} + ${k} = ${cifra(n-2)}. ${h?`${h===1?'Queda':'Quedan'} <b>${plural(h,'vuelta','vueltas')}</b> sin rellenar.`:k?'No queda ninguna vuelta, y hay <b>un hueco</b> encerrado.':'No queda ninguna vuelta ni hay huecos encerrados.'}`},
 meta:({a})=>a.filter(x=>x>.5).length===2
});

// ---------- 12.5 El producto tensorial de dos grupos cíclicos ----------
const tono=(k,d)=>k===0?0:d<3?.62:.2+.62*(k-1)/(d-2);
export const tensor=escena({
 tam:[676,372],
 controles:[barra('m','m',1,9,1,'X'),barra('n','n',1,9,1,'Y')],
 inicio:{m:4,n:6,t:0,s:0},libre:{t:1,s:1},ajuste:{m:4,n:8,t:1,s:1},
 pasos:[{ms:2200,a:{t:1}},{ms:2200,a:{s:1}},{ms:2200,a:{m:6,n:6}},{ms:2200,a:{m:3,n:5}}],
 dibuja({m,n,t,s}){
  const M=Math.round(m),N=Math.round(n),d=mcd(M,N),l=Math.min(42,276/Math.max(M,N)),x0=186-M*l/2,y0=190-N*l/2,ficha=(x,y,r,k,o=1)=>op(o,punto(x,y,r,C.caja,C.S,2.2)+op(tono(k,d),punto(x,y,r-1,C.S))+fuerte(x,y+r*.36,k,tono(k,d)>.45?C.sobre:C.St,r*1.05));
  let c=veces(M*N,q=>{const i=q%M,j=Math.floor(q/M),k=i*j%d,u=fase(t,(i+j)/(M+N)*.6,(i+j)/(M+N)*.6+.4),x=x0+i*l,y=y0+j*l;return op(u,rect(x+1.5,y+1.5,l-3,l-3,C.caja,C.linea,1.4,5)+op(tono(k,d),rect(x+1.5,y+1.5,l-3,l-3,C.S,'none',0,5))+fuerte(x+l/2,y+l*.65,k,tono(k,d)>.45?C.sobre:k?C.St:C.suave,l*.44))}).join('');
  c+=op(t,veces(M,i=>fuerte(x0+(i+.5)*l,y0-9,i,C.Xt,Math.min(16,l*.5))).join('')+veces(N,j=>fuerte(x0-13,y0+(j+.65)*l,j,C.Yt,Math.min(16,l*.5))).join('')+mat(x0+M*l/2,y0-30,'a',{t:21,color:C.Xt})+mat(x0-36,y0+N*l/2+6,'b',{t:21,color:C.Yt}));
  c+=op(t,mat(508,42,`[X:ℤ/${M}] ⊗ [Y:ℤ/${N}] ≅ [S:${d>1?'ℤ/'+d:'0'}]`,{t:27}));
  c+=op(t,d>1?punto(508,140,60,'none',C.linea,2)+ronda(d,508,140,60).map((p,k)=>ficha(...p,d>6?14:17,k)).join(''):ficha(508,140,20,0));
  // Los números que cuentan como cero: los múltiplos de m y de n, y con ellos los de d.
  const X=i=>364+i*24;
  let b=linea([[X(0)-8,300],[X(12)+8,300]],C.linea,2)+veces(13,i=>i%d===0?punto(X(i),300,8.5,C.S,C.lamina,2):punto(X(i),300,4.5,C.linea)).join('')+veces(13,i=>texto(X(i),326,i,i%d===0?C.St:C.suave,13.5)).join('');
  b+=va([X(0),291],[X(M),291],{T:'X',ra:3,rb:4,c:14+M*3.4,g:2.6,cabeza:9})+va([X(0),291],[X(N),291],{T:'Y',ra:3,rb:4,c:M===N?6+N*1.4:14+N*3.4,g:2.6,cabeza:9})+texto(508,356,'en verde, lo que cuenta como cero',C.grafito,15);
  c+=op(s,b);
  return [lamina('',c,{w:676,h:372,desc:'La tabla de los productos a por b, vistos módulo el máximo común divisor'})];
 },
 lee({m,n}){const M=Math.round(m),N=Math.round(n),d=mcd(M,N);return d===1?`El máximo común divisor de ${M} y ${N} es 1. Todos los productos cuentan como cero, y <b>ℤ/${M} ⊗ ℤ/${N} = 0</b>.`:`${v('a')} ⊗ ${v('b')} es ${v('ab')}, y solo se sabe módulo <b>${d}</b>, el máximo común divisor de ${M} y ${N}. Quedan ${plural(d,'elemento','elementos')}.`},
 meta:({m,n})=>{const M=Math.round(m),N=Math.round(n);return M>3&&N>3&&mcd(M,N)===3}
});

// ---------- 13.4 Un punto fijo que no sube ----------
const RX=n=>338+n*38,ENTEROS=veces(17,i=>i-8);
export const espejo=escena({
 tam:[676,372],
 controles:[barra('m','m',2,9,1,'X')],
 inicio:{m:6,t:0,w:0,f:0,s:0},libre:{t:1,w:1,f:1,s:1},ajuste:{m:4,t:1,w:1,f:1,s:1},
 pasos:[{ms:2200,a:{t:1}},{ms:2400,a:{w:1}},{ms:2000,a:{f:1}},{ms:2200,a:{s:1}}],
 dibuja({m,t,w,f,s}){
  const M=Math.round(m),h=M%2?0:M/2,mitad=n=>h>0&&((n%M)+M)%M===h,cero=n=>n%M===0,r=M>7?15:17;
  const arco=(n,c,g)=>trazo(`M${RX(-n)} 58A${n*38} ${7+n*3.6} 0 0 1 ${RX(n)} 58`,c,g);
  const bola=(x,y,n,R,T)=>punto(x,y,R,C.caja,C.suave,1.8)+T.map(([q,o])=>op(o,punto(x,y,R,C[q],C.lamina,2))).join('')+fuerte(x,y+R*.34,n,T.some(([,o])=>o>.5)?C.sobre:C.tinta,R*.98);
  let c=op(t,linea([[14,76],[662,76]],C.linea,2)+veces(8,i=>arco(i+1,C.linea,1.7)).join('')+linea([[338,8],[338,108]],C.P,2.4,'none','stroke-dasharray="7 6"'));
  c+=op(s,ENTEROS.filter(n=>n>0&&mitad(n)).map(n=>arco(n,C.T,3)).join(''));
  c+=ENTEROS.map(n=>op(fase(t,Math.abs(n)*.06,Math.abs(n)*.06+.4),bola(RX(n),76,String(n).replace('-','−'),15.5,[['S',n===0?1:cero(n)?w*.42:0],['T',mitad(n)?f*(s>.5?1:.6):0]]))).join('');
  const P=ronda(M,172,240,86);
  c+=op(w,punto(172,240,86,'none',C.linea,2)+veces(M,a=>a>0&&a<M-a?linea([P[a],P[M-a]],C.linea,2):'').join('')+linea([[172,126],[172,358]],C.P,2.4,'none','stroke-dasharray="7 6"')+P.map((p,a)=>bola(...p,a,r,[['S',a===0?1:0],['T',a===h&&h?f:0]])).join(''));
  const fila=(y,T,s1,x,o)=>op(o,rect(344,y,308,60,C[T+'s'],'none',0,14)+texto(362,y+36,s1,C.tinta,16.5,'start')+mat(632,y+39,x,{t:25,ancla:'end',color:C[T+'t']}));
  c+=fila(130,'S','no se mueven en la recta','{0}',t)+fila(200,h?'T':'S','no se mueven en la rueda',h?`{0, ${h}}`:'{0}',f);
  c+=op(s,rect(344,270,308,60,h?C.Qs:C.Ss,h?C.Q:C.S,2.4,14)+(h?no:si)(376,300,12)+fuerte(402,306,h?`el ${h} de la rueda no sube`:'todos suben',h?C.Qt:C.St,17.5,'start'));
  return [lamina('',c,{w:676,h:372,desc:'Los enteros en una recta y enrollados en una rueda, con un espejo que cambia cada número por su negativo'})];
 },
 lee({m}){const M=Math.round(m);return M%2?`Módulo ${M}, el único punto de la rueda que no se mueve es el 0, y viene del 0 de la recta. <b>Todos suben.</b>`:`En la rueda no se mueven el 0 y el ${M/2}. El ${M/2} viene de ${M/2}, de −${M/2} y de otros, y el espejo los cambia de dos en dos. <b>No sube.</b>`},
 meta:({m})=>Math.round(m)%2===1
});
