// Capítulo 12. La exponencial como lista de filas y la lógica de los abiertos.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,si,no,v,entre,cifra,lista} from '../dibujo.js';
import {va,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

// ---------- 12.1 Una tabla es una lista de filas ----------
const TZ=['X','Y','P'],fila=(z,j)=>z.slice(4*j,4*j+4).map(Math.round);
export const tabla=escena({
 tam:[660,330],controles:[],sueltos:['z'],
 inicio:{z:[0,1,1,2,1,1,0,0,2,0,1,0],t:0,s:0,e:0},libre:{t:1,s:1,e:1},ajuste:{z:[0,1,1,2,0,1,0,2,2,0,1,2],t:1,s:1,e:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{s:1}},{ms:1700,a:{e:1}},{ms:1900,a:{z:()=>[0,1,1,2,0,1,1,2,2,0,1,0]}}],
 zonas:({z})=>veces(12,n=>({x:70+(n%4)*50,y:78+Math.floor(n/4)*70,w:46,h:46,nombre:`Casilla de la fila ${Math.floor(n/4)+1}, columna ${n%4+1}: color ${Math.round(z[n])+1}`,parche:{z:z.map((x,m)=>m===n?(Math.round(x)+1)%3:x)},ms:0})),
 dibuja({z,t,s,e}){
  let c=op(t,mat(168,38,'X',{t:24})+mat(22,178,'Y',{t:24})+veces(4,i=>punto(93+i*50,58,5.5,C.suave)).join('')+veces(3,j=>punto(50,101+j*70,5.5,C.suave)).join('')+mat(168,320,'X × Y → Z',{t:22}));
  c+=veces(12,n=>{const k=Math.round(z[n]),x=70+(n%4)*50,y=78+Math.floor(n/4)*70;return op(fase(t,n*.04,.4+n*.04),rect(x,y,46,46,C[TZ[k]],C.lamina,1.5,9))}).join('');
  // A la derecha, las funciones de X en Z que aparecen como filas.
  const fs=[];const de=veces(3,j=>{const f=fila(z,j).join('');let k=fs.indexOf(f);if(k<0){fs.push(f);k=fs.length-1}return k}),py=k=>171+(k-(fs.length-1)/2)*76;
  c+=op(s,rect(424,44,222,254,C.Ys,C.Y,2,34)+mat(535,30,'Z^X',{t:24,color:C.Yt}));
  c+=op(s,fs.map((f,k)=>rect(452,py(k)-27,166,54,C.caja,C.Y,2,12)+[...f].map((q,i)=>rect(463+i*37,py(k)-16,32,32,C[TZ[+q]],'none',0,7)).join('')).join(''));
  c+=op(e,veces(3,j=>va([284,101+j*70],[444,py(de[j])],{T:'S',ra:0,rb:2,g:3.4,u:fase(e,j*.15,.6+j*.15)})).join('')+mat(352,320,'Y → Z^X',{t:22,color:C.St}));
  return [lamina('',c,{w:660,h:330,desc:'Una tabla de tres por cuatro y las funciones que forman sus filas'})];
 },
 lee({z}){const d=new Set(veces(3,j=>fila(z,j).join(''))).size;return `Hay 3<sup>4</sup> = 81 funciones de ${v('X')} en ${v('Z')}, y esta tabla usa ${d===1?'<b>una sola</b>. La función de '+v('Y')+' es constante.':`${d}. `+(d<3?'Dos filas iguales llegan al mismo lugar.':'Cada fila es una distinta.')}`},
 meta:({z})=>new Set(veces(3,j=>fila(z,j).join(''))).size===1&&new Set(fila(z,0)).size>1
});

// ---------- 12.4 ¿Dónde es cierto? ----------
// Una curva hecha de tramos de coseno: sus máximos y mínimos caen exactamente en estos nodos.
const NODO=[[0,.3],[2.1,3],[4.6,1],[7.3,4],[10,-.7]];
const altura=x=>{let i=0;while(i<3&&x>NODO[i+1][0])i++;const [a,b]=[NODO[i],NODO[i+1]],s=(x-a[0])/(b[0]-a[0]);return mezcla(a[1],b[1],(1-Math.cos(Math.PI*s))/2)};
// Los puntos donde f = c, con el signo de f − c a cada lado.
function cortes(c){
 const v=[];
 for(let i=0;i<4;i++){const [a,b]=[NODO[i],NODO[i+1]];if(Math.abs(b[1]-c)<1e-9&&i<3)v.push(b[0]);else if((a[1]-c)*(b[1]-c)<0)v.push(a[0]+(b[0]-a[0])*Math.acos(1-2*(c-a[1])/(b[1]-a[1]))/Math.PI)}
 return v.sort((x,y)=>x-y);
}
const analiza=c=>{const q=cortes(c),b=[0,...q,10],sg=veces(b.length-1,i=>altura((b[i]+b[i+1])/2)>c),mas=[],menos=[];sg.forEach((s,i)=>(s?mas:menos).push([b[i],b[i+1]]));
 return {q,mas,menos,pico:q.filter((_,i)=>!sg[i]&&!sg[i+1]),valle:q.filter((_,i)=>sg[i]&&sg[i+1]),cruce:q.filter((_,i)=>sg[i]!==sg[i+1])}};
export const donde=escena({
 tam:[680,388],
 controles:[barra('c','Nivel',-1,4.5,.5,'P')],
 inicio:{c:2,t:0,a:0,b:0,d:0},libre:{t:1,a:1,b:1,d:1},ajuste:{c:2,t:1,a:1,b:1,d:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1500,a:{a:1}},{ms:1600,a:{b:1}},{ms:2000,a:{c:1,d:1}}],
 dibuja({c:K,t,a,b,d}){
  const k=Math.round(K*2)/2,A=analiza(Math.abs(K-k)<.01?k:K),X=x=>136+x*52,Y=y=>172-y*30;let c='';
  c+=op(t,linea([[X(0),Y(K)],[X(10),Y(K)]],C.P,2.6,'none','stroke-dasharray="8 6"')+texto(X(0)-10,Y(K)+5,cifra(K,1),C.Pt,15.5,'end'));
  const tr=(p,q)=>linea(veces(41,i=>{const x=mezcla(p,q,i/40);return [X(x),Y(altura(x))]}),C[altura((p+q)/2)>K?'S':'T'],4.4);
  c+=op(t,[...A.mas,...A.menos].map(([p,q])=>tr(p,Math.min(q,mezcla(0,10,t)))).join('')+mat(X(10)+13,Y(-.7)+7,'f',{t:24}));
  // Las barras de abajo: dónde vale cada afirmación. Los círculos huecos son puntos que no entran.
  const barraDe=(y,T,tramos,huecos,rel)=>tramos.map(([p,q])=>linea([[X(p),y],[X(q),y]],C[T],9)).join('')+rel.map(x=>punto(X(x),y,7,C[T],C.lamina,2)).join('')+huecos.map(x=>punto(X(x),y,6.4,C.lamina,C[T],2.8)).join('');
  const fila=(y,n,T,u,x)=>op(u,linea([[X(0),y],[X(10),y]],C.linea,2)+mat(X(0)-14,y+7,n,{t:21,ancla:'end',color:C[T+'t']})+x);
  const bordes=v=>[...new Set(v.flat())].filter(x=>x>1e-9&&x<10-1e-9);
  c+=fila(246,'P','S',t,barraDe(246,'S',A.mas,bordes(A.mas),[]));
  c+=fila(284,'¬P','T',a,barraDe(284,'T',A.menos,bordes(A.menos).filter(x=>!A.pico.includes(x)),A.pico));
  const f=[...A.cruce,...A.valle];
  c+=fila(322,'P ∨ ¬P',f.length?'Q':'S',b,barraDe(322,f.length?'N':'S',[[0,10]],f,[])+f.map(x=>punto(X(x),322,6.4,C.lamina,C.Q,3.2)).join(''));
  c+=fila(360,'¬¬P','S',d,barraDe(360,'S',A.mas,bordes(A.mas).filter(x=>!A.valle.includes(x)),A.valle));
  return [lamina('',c,{w:680,h:388,desc:'Una curva con un nivel, y los lugares donde es cierta cada afirmación'})];
 },
 lee({c}){const A=analiza(Math.round(c*2)/2),f=[...A.cruce,...A.valle].length;return `${v('P')} dice «${v('f')} es mayor que ${cifra(c,1)}». ${!f?`En todos los puntos es cierta ${v('P')} o su negación.`:`Hay ${plural(f,'punto','puntos')} donde no vale ni ${v('P')} ni ¬${v('P')}, porque tan cerca como quieras pasan las dos cosas${A.valle.length?', o porque es un punto solo':''}.`}${A.valle.length?` ¬¬${v('P')} <b>recupera un punto</b> que ${v('P')} no tiene.`:''}`},
 meta:({c})=>{const A=analiza(Math.round(c*2)/2);return A.cruce.length+A.valle.length===0}
});
