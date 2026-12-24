// Capítulo 4. Funtores a los conjuntos, el lema de Yoneda, el monoide recuperado y los cubrientes del círculo.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista} from '../dibujo.js';
import {va,vuelve,obj,elem,hilo,bolsa,enGrados,ronda,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {mod,plural} from './comun.js';

// ---------- 4.1 Cuatro categorías chicas y sus pregavillas ----------
// Cada forma: sus objetos y flechas, los conjuntos de la pregavilla y el dibujo de siempre de esos mismos datos.
const PUN=(p,T='X',r=8)=>punto(p[0],p[1],r,C[T],C.lamina,2);
const FORMAS=[
 {n:'función',dice:'Una pregavilla es <b>una función</b> entre dos conjuntos.',
  cat:()=>va([70,186],[70,96],{T:'N',ra:22,rb:22,g:3,n:'',t:20})+obj([70,186],'V',{r:19})+obj([70,86],'U',{r:19}),
  datos(){const a=[[252,70],[300,70],[348,70],[396,70]],b=[[268,208],[324,208],[380,208]],f=[0,0,1,1];return bolsa(222,42,204,56,{T:'X',r:26})+bolsa(238,180,172,56,{T:'Y',r:26})+a.map((p,i)=>hilo(p,b[f[i]],{T:'N',color:C.suave,ra:12,rb:13})).join('')+a.map(p=>PUN(p)).join('')+b.map(p=>PUN(p,'Y')).join('')+mat(456,78,'F(U)',{t:21,color:C.Xt})+mat(444,216,'F(V)',{t:21,color:C.Yt})},
  dibujo(){return [[540,96],[540,146],[540,196]].map((p,i)=>PUN(p,'Y')+[2,2,0][i]&&veces([2,2,0][i],k=>va([600,p[1]-14+k*28],p,{T:'N',color:C.suave,ra:9,rb:11,g:2.2,cabeza:9})+PUN([600,p[1]-14+k*28],'X',6.5)).join('')+PUN(p,'Y')).join('')}},
 {n:'sistema',dice:'Una pregavilla es <b>un conjunto con una función en sí mismo</b>. Es una acción de ℕ.',
  cat:()=>vuelve([70,150],90,{T:'X',r:22,R:20,g:3,n:'f',t:21})+obj([70,150],'•',{r:19}),
  datos(){const p=[[262,76],[338,60],[412,92],[298,150],[392,170],[262,210]],f=[3,2,4,4,2,5];return bolsa(222,34,228,216,{T:'X',r:40})+p.map((q,i)=>f[i]===i?vuelve(q,180,{r:12,R:11,T:'X',g:2.2,cabeza:9}):hilo(q,p[f[i]],{T:'X',c:i===2||i===4?10:0})).join('')+p.map(q=>PUN(q)).join('')},
  dibujo(){const p=[[520,70],[560,120],[620,96],[520,170],[620,176],[540,222]],f=[1,4,4,1,2,5];return p.map((q,i)=>f[i]===i?vuelve(q,0,{r:11,R:10,T:'X',g:2.2,cabeza:9}):hilo(q,p[f[i]],{T:'X',c:i===2||i===4?12:0})).join('')+p.map(q=>PUN(q,'X',6.5)).join('')}},
 {n:'parejas',dice:'Una pregavilla es <b>un conjunto con una función que se deshace a sí misma</b>. Es una acción del grupo de dos elementos.',
  cat:()=>vuelve([70,150],90,{T:'T',r:22,R:20,g:3,n:'τ',t:22})+obj([70,150],'•',{r:19})+mat(70,216,'τ∘τ = {id}',{t:19}),
  datos(){const p=[[264,84],[326,64],[392,96],[402,170],[288,200],[344,146]],f=[1,0,3,2,4,5];return bolsa(222,34,228,216,{T:'T',r:40})+p.map((q,i)=>f[i]===i?vuelve(q,i===4?200:270,{r:12,R:11,T:'T',g:2.2,cabeza:9}):hilo(q,p[f[i]],{T:'T',c:9})).join('')+p.map(q=>PUN(q,'T')).join('')},
  dibujo(){return linea([[566,40],[566,250]],C.linea,2.4,'none','stroke-dasharray="7 6"')+[[532,80],[600,80],[524,140],[608,140],[566,190],[566,226]].map(q=>PUN(q,'T',7)).join('')+texto(566,276,'como en un espejo',C.grafito,14.5)}},
 {n:'gráfica',dice:'Una pregavilla es <b>una gráfica</b>: un conjunto de aristas, uno de vértices, y dónde empieza y dónde acaba cada arista.',
  cat:()=>va([70,186],[70,96],{T:'X',ra:22,rb:22,g:3,n:'s',c:13,lado:1,t:20})+va([70,186],[70,96],{T:'Y',ra:22,rb:22,g:3,n:'t',c:-13,lado:-1,t:20})+obj([70,186],'V',{r:19})+obj([70,86],'E',{r:19}),
  datos(){const e=[[252,70],[300,70],[348,70],[396,70]],w=[[268,208],[324,208],[380,208]],s=[0,0,1,2],t=[1,2,2,2];return bolsa(222,42,204,56,{T:'P',r:26})+bolsa(238,180,172,56,{T:'N',r:26})+e.map((p,i)=>hilo([p[0]-4,p[1]],[w[s[i]][0]-3,w[s[i]][1]],{T:'X',ra:12,rb:13})+hilo([p[0]+4,p[1]],[w[t[i]][0]+3,w[t[i]][1]],{T:'Y',ra:12,rb:13})).join('')+e.map((p,i)=>punto(...p,10,C.P,C.lamina,2)+fuerte(p[0],p[1]+5,i+1,'#1f1838',13)).join('')+w.map((p,i)=>punto(...p,9.5,C.tinta,C.lamina,2)+fuerte(p[0],p[1]+4.8,'abc'[i],C.lamina,13)).join('')+mat(456,78,'F(E)',{t:21,color:C.Pt})+mat(444,216,'F(V)',{t:21})},
  dibujo(){const w=[[524,96],[616,96],[570,206]],s=[0,0,1,2],t=[1,2,2,2];return s.map((a,i)=>a===t[i]?vuelve(w[a],270,{r:15,R:13,T:'P',g:3,cabeza:11}):va(w[a],w[t[i]],{T:'P',ra:14,rb:15,g:3,cabeza:11})).join('')+[[570,80],[532,156],[608,156],[596,250]].map((p,i)=>fuerte(p[0],p[1]+4,i+1,C.Pt,14.5,'middle',`stroke="${C.lamina}" stroke-width="5" paint-order="stroke"`)).join('')+w.map((p,i)=>punto(...p,11,C.tinta,C.lamina,2)+fuerte(p[0],p[1]+4.8,'abc'[i],C.lamina,13.5)).join('')}}
];
export const chicas=escena({
 tam:[660,300],
 controles:[elige('k','Categoría',['1','2','3','4'],'Z')],
 inicio:{k:uno(0,4),d:0,e:0},libre:{d:1,e:1},ajuste:{k:uno(1,4),d:1,e:1},
 pasos:[{ms:1700,a:{d:1,e:1},ventana:{d:[0,.5],e:[.5,1]}},...[1,2,3].map(i=>({ms:2100,a:{k:()=>uno(i,4),d:u=>fase(u,.1,.55),e:u=>fase(u,.55,1)}}))],
 dibuja({k,d,e}){
  const f=FORMAS[cual(k)];
  let c=rect(12,18,122,252,C.Zs,'none',0,16)+mat(73,44,'𝒞',{t:26,color:C.Zt})+f.cat();
  c+=op(d,va([146,146],[210,146],{T:'Z',ra:4,rb:4,g:3.6,u:d,n:'F',t:23})+f.datos());
  c+=op(e,linea([[484,24],[484,266]],C.linea,1.6)+f.dibujo());
  return [lamina('',c,{w:660,h:300,desc:'Una categoría chica, una pregavilla en ella y el mismo dato dibujado de otra manera'})];
 },
 lee({k}){return FORMAS[cual(k)].dice},
 meta:({k})=>cual(k)===3
});

// ---------- 4.2 y 5.3 Una figura hecha de puntos, segmentos y triángulos ----------
export const VER=[[322,196],[416,96],[540,120],[470,226],[604,214],[368,292]];
export const LAD=[[0,1],[1,3],[0,3],[1,2],[2,3],[2,4],[0,5]];
export const TRI=[[0,1,3],[1,2,3]];
const cara=t=>[[t[0],t[1]],[t[1],t[2]],[t[0],t[2]]].map(([a,b])=>LAD.findIndex(e=>e[0]===a&&e[1]===b));
const TC=['X','Y','R'];
export const meter=escena({
 tam:[660,340],
 controles:[elige('k','Figura suelta',['punto','segmento','triángulo'],'Z')],sueltos:['q'],
 inicio:{k:uno(1,3),q:3,t:0,u:0},libre:{t:1,u:1},ajuste:{k:uno(2,3),q:0,t:1,u:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{u:1}},{ms:2200,a:{k:()=>uno(2,3),q:()=>1,u:u=>fase(u,.3,1)}},{ms:2000,a:{q:()=>0,u:u=>fase(u,.1,1)}}],
 zonas:({k})=>{const K=cual(k);return veces(7,i=>{const L=[VER,LAD,TRI][K];if(i>=L.length)return {x:-90,y:-90,r:1,nombre:'nada',ms:0};const p=K===0?VER[i]:K===1?LAD[i].reduce((s,a)=>[s[0]+VER[a][0]/2,s[1]+VER[a][1]/2],[0,0]):TRI[i].reduce((s,a)=>[s[0]+VER[a][0]/3,s[1]+VER[a][1]/3],[0,0]);return {x:p[0],y:p[1],r:K===2?30:19,nombre:`Mandar ${['el punto al vértice','el segmento al lado','el triángulo al triángulo'][K]} ${i+1}`,parche:{q:i},ms:0}})},
 dibuja({k,q,t,u}){
  const K=cual(k),Q=Math.min(Math.round(q),[6,7,2][K]-1);let c=rect(14,60,150,220,C.Zs,'none',0,16)+mat(89,90,'y(X)',{t:23,color:C.Zt});
  // La gráfica completa, en gris.
  c+=op(t,TRI.map(z=>linea(z.map(i=>VER[i]),'none',0,C.Ns)).join('')+LAD.map(([a,b])=>va(VER[a],VER[b],{T:'N',color:C.raya||C.linea,ra:9,rb:11,g:2.6,cabeza:11})).join('')+VER.map(p=>punto(...p,6.5,C.suave,C.lamina,1.8)).join('')+mat(632,60,'F',{t:28}));
  // La figura suelta y su lugar.
  const S=K===0?[[89,180]]:K===1?[[50,214],[128,146]]:[[44,222],[92,136],[138,214]],D=(K===0?[Q]:K===1?LAD[Q]:TRI[Q]).map(i=>VER[i]);
  const forma=(P,o)=>op(o,(K===2?linea(P,'none',0,C.Ss):'')+(K>0?(K===1?[[0,1]]:[[0,1],[1,2],[0,2]]).map(([a,b],i)=>va(P[a],P[b],{T:TC[i],ra:10,rb:12,g:4,cabeza:13})).join(''):'')+P.map(p=>punto(...p,8.5,C.P,C.lamina,2.2)).join(''));
  c+=forma(S,1);
  const w=u<=0?0:entre(u),P=S.map((p,i)=>[mezcla(p[0],D[i][0],w),mezcla(p[1],D[i][1],w)]);
  c+=u>0?forma(P,entre(u*3)):'';
  return [lamina('',c,{w:660,h:340,desc:'Una figura hecha de puntos, segmentos y triángulos, y una figura suelta que se mete en ella'})];
 },
 lee({k,q}){const K=cual(k),n=[6,7,2][K];return `Hay <b>${n}</b> maneras de meter ${['un punto','un segmento','un triángulo'][K]}, y ${v('F')} tiene ${n} ${['vértices','lados','triángulos'][K]}.${K===2?` Al escoger el triángulo quedaron decididos sus tres lados y sus tres vértices.`:K===1?' Al escoger el lado quedaron decididos sus dos extremos.':''}`},
 meta:({k,q})=>cual(k)===2&&Math.round(q)===1
});

// ---------- 4.3 Una regla para todas las acciones ----------
const ORB=[{n:4,c:[330,120],r:52},{n:2,c:[474,120],r:32},{n:1,c:[580,120],r:0},{n:4,c:[330,268],r:52},{n:2,c:[474,268],r:32}];
export const regla=escena({
 tam:[640,346],
 controles:[elige('m','e va a',['0','1','2','3'],'P'),elige('r','Regla',['la misma siempre','voltear'],'Q')],
 inicio:{m:uno(1,4),r:[1,0],t:0,u:0},libre:{t:1,u:1},ajuste:{m:uno(1,4),r:[1,0],t:1,u:1},
 pasos:[{ms:1500,a:{t:.4}},{ms:1700,a:{t:1}},{ms:1900,a:{u:1}},{ms:2200,a:{r:()=>[0,1],u:u=>u}}],
 dibuja({m,r,t,u}){
  const M=cual(m),malo=cual(r)===1,o=[112,186],R=66,pos=(c,R,n,i)=>n===1?c:enGrados(c[0],c[1],R,90-360*i/n);
  let c=rect(14,58,196,250,C.Ps,'none',0,18)+mat(112,86,'M',{t:25,color:C.Pt});
  const flecha=(cn,R,n,i,j,T,q)=>i===j?(n===1?vuelve(cn,90,{T,r:13,R:12,g:2.8,cabeza:10,u:q}):vuelve(pos(cn,R,n,i),90-360*i/n,{T,r:12,R:12,g:2.8,cabeza:10,u:q})):va(pos(cn,R,n,i),pos(cn,R,n,j),{T,ra:13,rb:14,g:2.8,cabeza:11,c:n===2?9:0,u:q});
  const manda=(n,i)=>malo?mod(-i+M,n):mod(i+M,n);
  c+=punto(...o,R,'none',C.linea,2);
  c+=flecha(o,R,4,0,M%4,'P',fase(t,0,.4))+[1,2,3].map(i=>flecha(o,R,4,i,manda(4,i),malo?'Q':'R',fase(t,.4,1))).join('');
  c+=veces(4,i=>{const p=pos(o,R,4,i);return punto(...p,13,i?C.caja:C.P,i?C.suave:C.lamina,2)+fuerte(p[0],p[1]+5,i,i?C.tinta:'#1f1838',14)}).join('');
  c+=mat(424,40,'X',{t:25,color:C.Xt})+rect(234,52,392,276,C.niebla,'none',0,18);
  c+=ORB.map((q,k)=>(q.r?punto(...q.c,q.r,'none',C.linea,2):'')+veces(q.n,i=>flecha(q.c,q.r,q.n,i,manda(q.n,i),malo?'Q':'R',fase(u,k*.08,k*.08+.6))).join('')+veces(q.n,i=>punto(...pos(q.c,q.r,q.n,i),8.5,C.X,C.lamina,2)).join('')).join('');
  if(malo)c+=op(fase(u,.6,1),rect(496,288,120,32,C.Qs,'none',0,10)+texto(556,309,'no es natural',C.Qt,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:640,h:346,desc:'El monoide que actúa en sí mismo y un conjunto con cinco órbitas'})];
 },
 lee({m,r}){const M=cual(m);return cual(r)?`Voltear cada anillo parece una buena regla, pero depende de dónde se empieza a contar. Al girar un anillo sobre sí mismo la regla cambia, así que <b>no es natural</b>.`:`La regla es ${v('x')} ↦ ${M}·${v('x')}. ${M===0?'Nadie se mueve.':M===2?'En los anillos de 2 nadie se mueve.':'En los anillos de 2 cada quien cambia de lugar.'} Con saber que ${v('e')} va al ${M} se sabe todo.`},
 meta:({m,r})=>cual(r)===0&&cual(m)===2
});

// ---------- 4.4 Cubrientes del círculo ----------
const NC=5,TCOMP=['X','Y','S','T','R'];
const sigma=w=>{let p=veces(NC,i=>i);for(let i=0;i<NC-1;i++)if(w[i]>.5)p=p.map(x=>x===i?i+1:x===i+1?i:x);return p};
function ciclos(w){const s=sigma(w),visto=new Set(),v=[];for(let i=0;i<NC;i++)if(!visto.has(i)){const c=[];let j=i;while(!visto.has(j)){visto.add(j);c.push(j);j=s[j]}v.push(c)}return v}
export const cubriente=escena({
 tam:[640,392],
 controles:[],sueltos:['w'],
 inicio:{w:[0,0,0,0],t:0,g:0},libre:{t:1,g:0},ajuste:{w:[1,0,0,0],t:1,g:0},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{w:[1,0,0,0]}},{ms:2600,a:{g:1},parejo:true},{ms:2600,a:{g:2},parejo:true}],
 accion:{nombre:'Dar las vueltas',clave:'g',ms:9000,de:0,hasta:6},
 zonas:({w})=>veces(NC-1,i=>({x:226,y:82+(NC-2-i)*47,r:17,nombre:`Cruzar las hojas ${i+1} y ${i+2}`,puesta:w[i]>.5,parche:{w:w.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({w,t,g}){
  const o=[226,0],RX=172,RY=30,alto=i=>262-i*47,s=sigma(w),cs=ciclos(w),de=i=>cs.findIndex(c=>c.includes(i));
  // Las hojas cambian de altura al frente. a corre de −180 a 180, con el frente en 0.
  const cruce=a=>fase(a,-34,34),ap=(a,z)=>[o[0]+RX*Math.sin(a*Math.PI/180),z+RY*Math.cos(a*Math.PI/180)];
  const hoja=i=>veces(73,k=>{const a=-180+5*k;return ap(a,mezcla(alto(i),alto(s[i]),cruce(a)))});
  let c='',atras='',frente='';
  const base=veces(73,k=>ap(-180+5*k,346));
  c+=linea(base,C.tinta,4)+mat(o[0]+RX+26,352,'S^1',{t:22});
  for(let i=0;i<NC;i++){const P=hoja(i),T=TCOMP[de(i)],q=fase(t,i*.1,i*.1+.5);
   atras+=op(q,linea(P.slice(0,19),C[T],4.4)+linea(P.slice(54),C[T],4.4));
   frente+=op(q,linea(P.slice(18,55),C.lamina,10)+linea(P.slice(18,55),C[T],4.6))}
  c+=atras+frente;
  // El punto de abajo da vueltas y el de arriba lo sigue por su hoja.
  // Empieza a la izquierda, pasa por el frente, donde se cruzan las hojas, y regresa por atrás.
  let h=0;for(let k=0;k<Math.floor(g+1e-9);k++)h=s[h];
  const vuelta=-90+(g-Math.floor(g+1e-9))*360,A=vuelta>180?vuelta-360:vuelta,z=vuelta>180?alto(s[h]):mezcla(alto(h),alto(s[h]),cruce(A)),pa=ap(A,z),pb=ap(A,346);
  c+=op(fase(t,.6,1),linea([pa,pb],C.P,2,'none','stroke-dasharray="4 6"')+punto(...pb,8.5,C.P,C.lamina,2.4)+punto(...pa,10.5,C.P,C.lamina,2.6));
  c+=op(fase(t,.5,1),veces(NC-1,i=>{const p=[226,82+(NC-2-i)*47],on=w[i];return punto(...p,15,mezcla(0,1,on)>.5?C.Ns:C.caja,C.suave,1.8)+trazo(on>.5?`M${p[0]-6} ${p[1]-6}l12 12m0-12l-12 12`:`M${p[0]-6} ${p[1]-4.5}h12m0 9h-12`,C.tinta,2.6)}).join(''));
  // La permutación y sus ciclos.
  c+=texto(538,44,'al dar una vuelta',C.grafito,16);
  const Y=i=>250-i*44;
  c+=veces(NC,i=>va([486,Y(i)],[590,Y(s[i])],{T:TCOMP[de(i)],ra:14,rb:15,g:3,cabeza:11})).join('')+veces(NC,i=>[486,590].map(x=>punto(x,Y(i),12,C[TCOMP[de(i)]],C.lamina,2)+fuerte(x,Y(i)+5,i+1,C.sobre,14)).join('')).join('');
  c+=rect(452,282,172,62,C.niebla,'none',0,12)+fuerte(538,308,plural(cs.length,'pieza','piezas'),C.tinta,18)+texto(538,331,'de '+lista(cs.map(q=>String(q.length)).sort((x,y)=>y-x))+' hojas',C.grafito,15.5);
  return [lamina('',c,{w:640,h:392,desc:'Cinco hojas sobre un círculo que se cruzan al frente'})];
 },
 lee({w}){const cs=ciclos(w),n=cs.map(q=>q.length).sort((a,b)=>b-a);return `${cs.length===1?'El cubriente es de <b>una sola pieza</b>. La acción es transitiva.':`El cubriente tiene <b>${cs.length} piezas</b>, una por cada órbita de la acción.`} Sus tamaños son ${lista(n.map(String))}.`},
 meta:({w})=>{const n=ciclos(w).map(q=>q.length).sort((a,b)=>a-b);return n.length===2&&n[0]===2&&n[1]===3}
});
