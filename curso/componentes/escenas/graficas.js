// Las gráficas dirigidas son las pregavillas más fáciles de dibujar. Aparecen en los capítulos 10, 12 y 13.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio,punto2} from '../dibujo.js';
import {va,vuelve,obj} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x);

// ---------- 10.1 Una gráfica es una pregavilla ----------
const P3=[[532,78],[452,262],[612,262]],RUMBO=[90,212,-32];
// Un vértice a medio camino entre dos, para que la punta de una flecha se deslice.
const entreV=x=>{const a=Math.floor(x+1e-6),b=Math.min(2,a+1);return punto2(P3[a],P3[b],x-a)};
const ciclo3=(o,d)=>{const s=[];for(let i=0;i<3;i++)s[red(o[i])]=red(d[i]);return [0,1,2].every(k=>s[k]!==undefined&&s[k]!==k)&&s[s[s[0]]]===0};
const NF=['a','b','c'],TF=['X','Y','T'];
export const graficas=escena({
 tam:[668,340],controles:[],sueltos:['o','d'],
 inicio:{o:[0,1,1],d:[1,2,2],t:0,p:0,g:0},libre:{t:1,p:1,g:1},ajuste:{o:[0,1,1],d:[1,2,1],t:1,p:1,g:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1800,a:{p:1}},{ms:1900,a:{g:1}},{ms:1900,a:{d:()=>[1,2,1]}}],
 zonas:({o,d})=>veces(3,i=>[['o',o,'origen'],['d',d,'destino']].map(([k,w,n],j)=>({x:246+j*66,y:98+i*62,w:56,h:52,nombre:`${n} de ${NF[i]}: vértice ${red(w[i])+1}`,parche:{[k]:w.map((x,m)=>m===i?(red(x)+1)%3:x)},ms:0}))).flat(),
 dibuja({o,d,t,p,g}){
  // El sitio: dos objetos y dos flechas.
  let c=rect(14,30,178,130,C.Zs,'none',0,16)+mat(166,56,'𝒞',{t:23,color:C.Zt});
  c+=va([48,96],[152,96],{T:'N',c:17,n:'o',u:t,ra:21,rb:21,g:3,t:21})+va([48,96],[152,96],{T:'N',c:-17,n:'d',u:t,ra:21,rb:21,g:3,lado:-1,t:21})+obj([48,96],'V',{o:t})+obj([152,96],'E',{o:t});
  // Los dos conjuntos.
  c+=op(p,mat(26,206,'F(V) =',{t:20,ancla:'start'})+veces(3,i=>punto(112+i*30,199,11.5,C.S,C.lamina,2)+fuerte(112+i*30,204,i+1,C.sobre,14)).join('')+mat(26,252,'F(E) =',{t:20,ancla:'start'})+veces(3,i=>rect(101+i*30,234,23,23,C[TF[i]],C.lamina,1.5,6)+mat(112.5+i*30,251,NF[i],{t:18,color:C.sobre})).join(''));
  // La tabla con las dos restricciones.
  c+=op(p,texto(274,78,'origen',C.grafito,16)+texto(340,78,'destino',C.grafito,16)+veces(3,i=>rect(210,110+i*62,28,28,C[TF[i]],'none',0,7)+mat(224,131+i*62,NF[i],{t:21,color:C.sobre})+[o,d].map((w,j)=>rect(246+j*66,98+i*62,56,52,C.caja,C.linea,1.6,9)+punto(274+j*66,124+i*62,14,C.S)+fuerte(274+j*66,130+i*62,red(w[i])+1,C.sobre,17)).join('')).join(''));
  // El dibujo.
  const veo={};
  c+=op(g,veces(3,i=>{const a=o[i],b=d[i],A=entreV(a),B=entreV(b),fijo=Math.abs(a-red(a))<.01&&Math.abs(b-red(b))<.01,q={T:TF[i],g:3.6,n:NF[i],t:21,u:fase(g,i*.15,i*.15+.6)};
   if(fijo&&red(a)===red(b)){const k='l'+red(a),m=veo[k]=(veo[k]||0)+1;return vuelve(A,RUMBO[red(a)]+[0,62,-62][m-1],{r:22,R:19,...q})}
   if(Math.hypot(A[0]-B[0],A[1]-B[1])<44)return '';
   const k=[red(a),red(b)].sort().join(''),m=veo[k]=(veo[k]||0)+1,sg=red(a)<red(b)?1:-1;
   return va(A,B,{ra:20,rb:21,c:fijo?sg*[14,-14,42][m-1]:0,lado:fijo?([1,-1,1][m-1]*sg>0?1:-1):1,...q})}).join('')+P3.map((q,i)=>punto(...q,17,C.S,C.lamina,2.4)+fuerte(q[0],q[1]+6,i+1,C.sobre,17)).join(''));
  return [lamina('',c,{w:668,h:340,desc:'Un sitio con dos objetos, una pregavilla en él y la gráfica que dibuja'})];
 },
 lee({o,d}){const O=o.map(red),D=d.map(red),l=O.filter((x,i)=>x===D[i]).length,sueltos=[0,1,2].filter(k=>!O.includes(k)&&!D.includes(k)).length;return ciclo3(o,d)?'Cada vértice es origen de una flecha y destino de otra. <b>Es un ciclo.</b>':`Cada flecha del dibujo tiene un origen y un destino, y eso es todo lo que hay que saber. ${l?`Hay ${plural(l,'lazo','lazos')}. `:''}${sueltos?`Hay ${plural(sueltos,'vértice suelto','vértices sueltos')}.`:''}`},
 meta:({o,d})=>ciclo3(o,d)
});

// ---------- 10.3 El producto ----------
const GR=[{n:'flecha',v:2,e:[[0,1]]},{n:'lazo',v:1,e:[[0,0]]},{n:'ciclo de 2',v:2,e:[[0,1],[1,0]]},{n:'ciclo de 3',v:3,e:[[0,1],[1,2],[2,0]]},{n:'camino',v:3,e:[[0,1],[1,2]]}];
const producto=(A,B)=>({v:A.v*B.v,e:A.e.flatMap(([i,j])=>B.e.map(([k,l])=>[i*B.v+k,j*B.v+l]))});
const pedazos=G=>{const r=veces(G.v,i=>i),f=x=>r[x]===x?x:f(r[x]);for(const [i,j] of G.e)r[f(i)]=f(j);const q=[...new Set(r.map((_,i)=>f(i)))];return r.map((_,i)=>q.indexOf(f(i)))};
export const productoGraf=escena({
 tam:[640,372],
 controles:[elige('a','A',GR.map(g=>g.n),'X'),elige('b','B',GR.map(g=>g.n),'Y')],
 inicio:{a:uno(0,5),b:uno(0,5),t:0,p:0},libre:{t:1,p:1},ajuste:{a:uno(2,5),b:uno(0,5),t:1,p:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{p:1}},{ms:1700,a:{a:uno(4,5),b:uno(1,5)}},{ms:1900,a:{a:uno(2,5),b:uno(2,5)}}],
 dibuja({a,b,t,p}){
  const A=GR[cual(a)],B=GR[cual(b)],px=i=>390+(i-(A.v-1)/2)*(A.v>2?118:150),py=j=>232+(j-(B.v-1)/2)*(B.v>2?88:118),G=producto(A,B),k=pedazos(G),TT=['S','T','R','Z','P','Q','X','Y','N'];
  let c='';
  const doble=(e,i,j)=>e.some(([p,q])=>p===j&&q===i);
  // Los factores: A arriba y B a la izquierda.
  c+=op(t,mat(136,70,'A',{t:25,color:C.Xt})+mat(86,112,'B',{t:25,color:C.Yt})+linea([[178,98],[620,98]],C.linea,1.5)+linea([[178,98],[178,362]],C.linea,1.5));
  c+=A.e.map(([i,j])=>i===j?vuelve([px(i),62],90,{r:15,R:13,T:'X',g:3,u:t}):va([px(i),62],[px(j),62],{T:'X',ra:13,rb:14,g:3,u:t,c:Math.abs(i-j)>1?(j<i?-22:22):doble(A.e,i,j)?11:0})).join('')+veces(A.v,i=>op(t,punto(px(i),62,9,C.X,C.lamina,2))).join('');
  c+=B.e.map(([i,j])=>i===j?vuelve([130,py(i)],180,{r:15,R:13,T:'Y',g:3,u:t}):va([130,py(i)],[130,py(j)],{T:'Y',ra:13,rb:14,g:3,u:t,c:Math.abs(i-j)>1?-22:doble(B.e,i,j)?11:0})).join('')+veces(B.v,i=>op(t,punto(130,py(i),9,C.Y,C.lamina,2))).join('');
  const pos=n=>[px(Math.floor(n/B.v)),py(n%B.v)];
  c+=op(p,G.e.map(([m,n],i)=>{const u=fase(p,.25+.4*i/G.e.length,.65+.35*i/G.e.length),M=pos(m),N=pos(n),T=TT[k[m]];if(m===n)return vuelve(M,45,{r:17,R:14,T,g:3.4,u});
   const di=Math.abs(Math.floor(m/B.v)-Math.floor(n/B.v)),dj=Math.abs(m%B.v-n%B.v),pasa=(di===2&&(dj===2||dj===0))||(dj===2&&di===0);return va(M,N,{T,ra:15,rb:16,g:3.4,u,c:pasa?30:G.e.some(([x,y])=>x===n&&y===m)?12:0})}).join('')+veces(G.v,n=>{const q=pos(n);return punto(...q,11.5,C[TT[k[n]]],C.lamina,2.4)}).join(''));
  return [lamina('',c,{w:640,h:372,desc:`El producto de dos gráficas, ${A.n} por ${B.n}`})];
 },
 lee({a,b}){const A=GR[cual(a)],B=GR[cual(b)],G=producto(A,B),n=new Set(pedazos(G)).size;return `Vértices: ${A.v} × ${B.v} = <b>${G.v}</b>. Flechas: ${A.e.length} × ${B.e.length} = <b>${G.e.length}</b>. ${cual(a)===1||cual(b)===1?'Multiplicar por el lazo no cambia nada. El lazo es el objeto terminal.':n===1?'Queda en un solo pedazo.':`Queda en ${n} pedazos.`}`},
 meta:({a,b})=>{const G=producto(GR[cual(a)],GR[cual(b)]);return G.v===6&&G.e.length===6&&new Set(pedazos(G)).size===1}
});

// ---------- La gráfica de los capítulos 12 y 13 ----------
const PG=[[62,92],[196,60],[214,214],[70,250],[318,86],[322,238]],EG=[[0,1],[1,2],[0,3],[3,2],[4,5],[5,5]];
// a guarda 6 vértices y 6 flechas. Una flecha solo puede estar si están sus dos puntas.
const conV=(a,i)=>a[i]>.5?a.map((x,m)=>m===i||(m>=6&&EG[m-6].includes(i))?0:x):a.map((x,m)=>m===i?1:x);
const conE=(a,k)=>a[6+k]>.5?a.map((x,m)=>m===6+k?0:x):a.map((x,m)=>m===6+k||EG[k].includes(m)?1:x);
const niega=a=>{const w=a.slice(0,6).map(x=>x>.5?0:1);return [...w,...EG.map(([i,j])=>w[i]&&w[j]?1:0)]};
const son=(a,b)=>a.every((x,i)=>(x>.5)===(b[i]>.5));
const zonasG=(a,dx=0,clave='a')=>[...PG.map((q,i)=>({x:q[0]+dx,y:q[1],r:22,nombre:`Vértice ${i+1}, ${a[i]>.5?'dentro':'fuera'}`,puesta:a[i]>.5,parche:{[clave]:conV(a,i)},ms:260})),
 ...EG.map(([i,j],k)=>{const m=i===j?[PG[i][0]+dx+20,PG[i][1]+44]:[(PG[i][0]+PG[j][0])/2+dx,(PG[i][1]+PG[j][1])/2];return {x:m[0],y:m[1],r:24,nombre:`Flecha de ${i+1} a ${j+1}, ${a[6+k]>.5?'dentro':'fuera'}`,puesta:a[6+k]>.5,parche:{[clave]:conE(a,k)},ms:260}})];
// Pinta la gráfica. color(m) dice de qué color va el vértice o la flecha m, y raya(m), si va punteada.
function pintaG(color,{t=1,raya=()=>false,o=()=>1,dx=0,brillo=()=>0,letra=true}={}){
 const p=PG.map(q=>[q[0]+dx,q[1]]);
 return EG.map(([i,j],k)=>{const m=6+k,T=color(m),q={T,g:raya(m)?2.6:4.2,guion:raya(m),u:fase(t,.3+k*.06,.7+k*.06),o:o(m),brillo:brillo(m)};return i===j?vuelve(p[i],-66,{r:19,R:20,...q}):va(p[i],p[j],{ra:20,rb:21,...q})}).join('')
  +p.map((q,i)=>op(fase(t,i*.06,.3+i*.06)*o(i),(brillo(i)>.01?op(brillo(i)*.4,punto(...q,24,C[color(i)])):'')+punto(...q,15.5,raya(i)?C.caja:C[color(i)],raya(i)?C[color(i)]:C.lamina,2.4)+(letra?fuerte(q[0],q[1]+5.5,i+1,raya(i)?C[color(i)+'t']:C.sobre,15):''))).join('');
}

// ---------- 12.2 Subgráficas y su negación ----------
export const subgrafica=escena({
 tam:[660,330],controles:[],sueltos:['a'],
 inicio:{a:veces(12,()=>0),t:0,n:0,r:0,j:0},libre:{t:1,n:1,r:1,j:1},ajuste:{a:[1,1,0,0,0,0,1,0,0,0,0,0],t:1,n:1,r:1,j:1},
 pasos:[{ms:1900,a:{t:1,a:[1,1,0,0,0,0,1,0,0,0,0,0]},ventana:{t:[0,.6],a:[.6,.9]}},{ms:1500,a:{n:1}},{ms:1500,a:{r:1,j:1}},{ms:1700,a:{a:()=>[1,1,0,0,0,0,0,0,0,0,0,0]}}],
 zonas:({a})=>zonasG(a),
 dibuja({a,t,n,r,j}){
  const N=niega(a),NN=niega(N),en=m=>a[m]>.5?'S':N[m]>.5&&n>.5?'T':'N',fuera=m=>!(a[m]>.5)&&!(N[m]>.5),todo=!veces(12,m=>m).some(fuera),dn=son(a,NN);
  let c=pintaG(en,{t,raya:m=>a[m]<=.5&&!(N[m]>.5&&n>.5),brillo:m=>fuera(m)&&m>5?r*.8:0});
  c+=op(t,rect(424,38,214,40,C.Ss,'none',0,10)+mat(446,65,'A',{t:23,color:C.St})+texto(474,63,'lo que escogiste',C.tinta,15.5,'start'));
  c+=op(n,rect(424,88,214,40,C.Ts,'none',0,10)+mat(446,115,'¬A',{t:23,color:C.Tt})+texto(474,113,'lo más grande sin A',C.tinta,15.5,'start'));
  c+=op(r,rect(424,138,214,40,C.niebla,'none',0,10)+linea([[434,158],[458,158]],C.suave,2.6,'none','stroke-dasharray="6 5"')+texto(474,163,todo?'nada quedó fuera':'ni en A ni en ¬A',C.grafito,15.5,'start'));
  c+=op(j,(todo?si(442,216,12):no(442,216,12))+mat(464,223,'A ∨ ¬A = G',{t:22,ancla:'start'})+(dn?si(442,262,12):no(442,262,12))+mat(464,269,'¬¬A = A',{t:22,ancla:'start'}));
  return [lamina('',c,{w:660,h:330,desc:'Una gráfica con una subgráfica A, su negación y lo que no está en ninguna de las dos'})];
 },
 lee({a}){const N=niega(a),f=veces(6,k=>k).filter(k=>!(a[6+k]>.5)&&!(N[6+k]>.5)),d=f.filter(k=>EG[k].every(i=>a[i]>.5)).length,m=f.length-d;return !f.length?(a.some(x=>x>.5)&&N.some(x=>x>.5)?`${v('A')} es una parte completa de la gráfica, sin flechas que la unan con lo demás. Con ¬${v('A')} <b>se arma todo</b>.`:`Ninguna flecha queda fuera. Pero ${a.some(x=>x>.5)?`${v('A')} es toda la gráfica`:`${v('A')} es vacía`}.`):`${m?`${plural(m,'flecha une','flechas unen')} a ${v('A')} con ¬${v('A')} y no ${m===1?'está':'están'} en ninguna. `:''}${d?`${plural(d,'flecha tiene','flechas tienen')} las dos puntas en ${v('A')} sin ser de ${v('A')}. Por eso ¬¬${v('A')} es más grande.`:''}`},
 meta:({a})=>{const N=niega(a);return a.some(x=>x>.5)&&N.some(x=>x>.5)&&veces(12,m=>m).every(m=>a[m]>.5||N[m]>.5)}
});

// ---------- 12.3 El clasificador ----------
// Las cinco respuestas de una flecha: 0 las dos puntas fuera, 1 entra, 2 sale, 3 las dos puntas dentro pero ella no, 4 dentro.
const caso=(a,k)=>{const [i,j]=EG[k].map(x=>a[x]>.5);return a[6+k]>.5?4:i&&j?3:i?2:j?1:0};
const NO=[472,178],SI=[602,178],TC=['N','X','Y','T','S'];
export const omegaGraf=escena({
 tam:[690,356],controles:[],sueltos:['a'],
 inicio:{a:[1,1,0,0,0,1,1,0,0,0,0,1],t:0,w:0,f:0,h:0},libre:{t:1,w:1,f:1,h:1},ajuste:{a:[1,1,1,0,0,0,1,1,0,0,0,0],t:1,w:1,f:1,h:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{w:1}},{ms:2000,a:{f:1}},{ms:1500,a:{h:1}}],
 zonas:({a})=>zonasG(a),
 dibuja({a,t,w,f,h}){
  const n=veces(5,i=>EG.filter((_,k)=>caso(a,k)===i).length),nv=[veces(6,i=>i).filter(i=>a[i]<=.5).length];nv.push(6-nv[0]);
  const de=m=>m<6?(a[m]>.5?'S':'N'):f>.5?TC[caso(a,m-6)]:(a[m]>.5?'S':'N');
  let c=pintaG(de,{t,raya:m=>m<6?a[m]<=.5:f>.5?false:a[m]<=.5});
  c+=op(w,rect(388,24,290,322,C.niebla,'none',0,20)+mat(416,58,'Ω',{t:29})+va([352,178],[384,178],{T:'Z',ra:0,rb:0,g:3.6})+mat(368,164,'χ',{t:22,color:C.Zt}));
  const e=(i,s,x,y)=>s+(f>.5?op(f,punto(x,y,12,n[i]?C[TC[i]]:C.caja,n[i]?C.lamina:C.suave,2)+fuerte(x,y+5.5,n[i],n[i]?C.sobre:C.suave,15)):'');
  const q=i=>({T:TC[i],g:3.8,u:f,o:n[i]?1:.34});
  c+=op(f,e(0,vuelve(NO,180,{r:22,R:21,...q(0)}),406,178)+e(1,va(NO,SI,{c:26,ra:23,rb:23,...q(1)}),537,146)+e(2,va(SI,NO,{c:26,ra:23,rb:23,...q(2)}),537,210)+e(3,vuelve(SI,-90,{r:23,R:21,...q(3)}),602,266)+e(4,vuelve(SI,90,{r:23,R:21,...q(4)}),602,90));
  c+=op(w,punto(...NO,20,C.caja,C.suave,2.4,'stroke-dasharray="6 5"')+texto(NO[0],NO[1]+6,'no',C.grafito,16,'middle','font-weight="650"')+punto(...SI,20,C.S,C.lamina,2.4)+texto(SI[0],SI[1]+6,'sí',C.sobre,16,'middle','font-weight="650"'));
  c+=op(h,mat(632,94,'⊤',{t:24,color:C.St})+texto(533,324,'A es lo que cae en ⊤',C.St,16,'middle','font-weight="650"'));
  return [lamina('',c,{w:690,h:356,desc:'Una gráfica con una parte marcada y la gráfica de las respuestas, con dos vértices y cinco flechas'})];
 },
 lee({a}){const n=veces(5,i=>EG.filter((_,k)=>caso(a,k)===i).length),d=n.filter(x=>x).length,q=['las dos puntas fuera','una que entra','una que sale','las dos puntas dentro y ella no','dentro'].filter((_,i)=>!n[i]);return d===5?`Las cinco respuestas aparecen. Entre «sí» y «no» caben <b>tres maneras de estar a medias</b>.`:`Aparecen ${d} de las 5 respuestas posibles para una flecha. Falta: ${lista(q)}.`},
 meta:({a})=>veces(5,i=>EG.some((_,k)=>caso(a,k)===i)).every(Boolean)
});

// ---------- 13.1 Con qué se prueba ----------
const TS=['punto','flecha','lazo'];
export const pruebas=escena({
 tam:[660,350],
 controles:[elige('k','f y g difieren',['en una flecha','en un vértice suelto'],'T')],sueltos:['q'],
 inicio:{k:[1,0],q:[0,0,0],t:0,m:0},libre:{t:1,m:1},ajuste:{k:[1,0],q:[0,0,1],t:1,m:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{q:[1,0,0],m:1}},{ms:1600,a:{q:()=>[0,1,0]}},{ms:1700,a:{k:()=>[0,1]}}],
 zonas:({q})=>TS.map((n,i)=>({x:46+i*196,y:232,w:176,h:104,nombre:`Probar con ${n==='flecha'?'una flecha':'un '+n}`,puesta:q[i]>.5,parche:{q:q.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({k,q,t,m}){
  const K=cual(k),A=[[76,64],[76,170],[158,118]],B=[[470,64],[470,170],[560,92],[560,150]],ve=[K===1,K===0,false],s={g:3.4,ra:14,rb:15};
  const v0=(p,T='N',r=10)=>punto(...p,r,C[T],C.lamina,2.2);
  let c=op(t,rect(34,26,166,178,C.niebla,'none',0,18)+rect(424,26,182,178,C.niebla,'none',0,18)+mat(56,54,'',{t:22}));
  c+=op(t,mat(214,54,'A',{t:25,ancla:'start'})+mat(410,54,'B',{t:25,ancla:'end'}));
  c+=va([216,94],[410,94],{T:'X',n:'f',ra:0,rb:0,g:3.6,u:t,t:24})+va([216,142],[410,142],{T:'Y',n:'g',ra:0,rb:0,g:3.6,u:t,t:24,lado:-1});
  c+=va(A[0],A[1],{T:K?'N':'P',u:t,...s,g:K?3:4.6})+op(t,v0(A[0])+v0(A[1])+v0(A[2],K?'P':'N',K?12:10));
  c+=va(B[0],B[1],{T:K?'N':'X',u:t,...s,c:16,g:K?3:4.6})+va(B[0],B[1],{T:K?'N':'Y',u:t,...s,c:-16,g:K?3:4.6})+op(t,v0(B[0])+v0(B[1])+v0(B[2],K?'X':'N',K?12:10)+v0(B[3],K?'Y':'N',K?12:10));
  c+=TS.map((n,i)=>{const x=46+i*196,on=q[i]>.5,o=[x+44,284];return op(t,rect(x,232,176,104,on?(ve[i]?C.Ss:C.Qs):C.caja,on?(ve[i]?C.S:C.Q):C.linea,on?2.6:1.6,14)
   +(i===0?v0(o,'N',11):i===1?va([o[0],o[1]-24],[o[0],o[1]+24],{T:'N',...s,ra:12,rb:13})+v0([o[0],o[1]-24])+v0([o[0],o[1]+24]):vuelve([o[0],o[1]+16],90,{r:17,R:13,T:'N',g:3.4})+v0([o[0],o[1]+16]))
   +texto(x+124,262,n,C.tinta,16.5,'middle','font-weight="650"')+(on?op(m,(ve[i]?si:no)(x+124,284,11)+texto(x+124,318,ve[i]?'lo nota':'no lo nota',ve[i]?C.St:C.Qt,15.5)):texto(x+124,296,'sin usar',C.suave,15)))}).join('');
  return [lamina('',c,{w:660,h:350,desc:'Dos morfismos de gráficas que solo difieren en un lugar, y tres gráficas chicas para probarlos'})];
 },
 lee({k,q}){const K=cual(k),u=q.map(x=>x>.5),ok=K?u[0]:u[1];return !u.some(Boolean)?'Escoge con qué gráficas chicas vas a probar.':ok?`Con esta prueba sí se nota que ${v('f')} ≠ ${v('g')}. Cambia el lugar donde difieren y mira si todavía alcanza.`:`${v('f')} y ${v('g')} son distintas, pero con estas pruebas <b>parecen iguales</b>.`},
 meta:({q})=>q[0]>.5&&q[1]>.5&&!(q[2]>.5)
});

// ---------- 18.2 Operadores de cerradura ----------
const OPE=['ninguno','¬¬','con todos los vértices','todo'];
const cierraG=(J,a)=>J===0?a.map(x=>x>.5?1:0):J===1?niega(niega(a)):J===2?a.map((x,m)=>m<6||x>.5?1:0):veces(12,()=>1);
export const cierra=escena({
 tam:[680,330],
 controles:[elige('j','El operador',OPE,'P')],sueltos:['a'],
 inicio:{j:uno(1,4),a:[1,1,1,0,0,0,1,0,0,0,0,0],t:0,q:0,r:0},libre:{t:1,q:1,r:1},ajuste:{j:uno(1,4),a:[1,1,0,1,0,0,1,0,0,0,0,0],t:1,q:1,r:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1700,a:{q:1}},{ms:1500,a:{r:1}},{ms:1900,a:{j:()=>uno(2,4)}}],
 zonas:({a})=>zonasG(a),
 dibuja({j,a,t,q,r}){
  const J=cual(j),b=cierraG(J,a),nuevo=m=>b[m]&&!(a[m]>.5)&&q>.4,cerr=son(a,b),den=b.every(Boolean);
  let c=pintaG(m=>a[m]>.5?'S':nuevo(m)?'P':'N',{t,raya:m=>!(a[m]>.5),o:m=>a[m]>.5||nuevo(m)?1:.6});
  c+=op(t,rect(424,34,234,40,C.Ss,'none',0,10)+mat(446,61,'A',{t:23,color:C.St})+texto(474,59,'lo que escogiste',C.tinta,15.5,'start'));
  c+=op(q,rect(424,84,234,40,C.Ps,'none',0,10)+mat(446,113,'A',{t:23,color:C.Pt})+linea([[438,93.5],[455,93.5]],C.Pt,1.9)+texto(474,109,'lo que agrega la cerradura',C.tinta,15.5,'start'));
  c+=op(r,juicio(438,162,1,'A está dentro de su cerradura',{t:15.5})+juicio(438,194,1,'cerrar dos veces es cerrar una',{t:15.5})+juicio(438,226,1,'respeta las intersecciones',{t:15.5})+rect(424,254,234,44,den?C.Ps:cerr?C.Ss:C.niebla,'none',0,12)+texto(541,282,den&&cerr?'es todo':den?'A es densa':cerr?'A es cerrada':'ni cerrada ni densa',den?C.Pt:cerr?C.St:C.grafito,16.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:680,h:330,desc:'Una parte de una gráfica y lo que le agrega un operador de cerradura'})];
 },
 lee({j,a}){const J=cual(j),b=cierraG(J,a),n=b.filter((x,m)=>x&&!(a[m]>.5)).length;return ['Este operador no agrega nada. Le toca el topos completo.','Agrega las flechas que tienen las dos puntas en '+v('A')+'. Le toca el subtopos donde una flecha se conoce por sus puntas.','Agrega todos los vértices y ninguna flecha. Le toca el subtopos de las gráficas de un solo vértice.','Agrega todo. Le toca el subtopos trivial.'][J]+(n?` Aquí agregó ${plural(n,'pieza','piezas')}.`:'')},
 meta:({j,a})=>cual(j)===1&&!a.every(x=>x>.5)&&cierraG(1,a).every(Boolean)
});

// ---------- 18.6 El objeto de los subtopos ----------
const NT=[478,184],ST=[618,184],suelta=(a,m)=>a.map((x,i)=>i===m?(x>.5?0:1):x);
// A dónde va la flecha k: si se quedan su origen, su destino y ella.
const aTheta=(a,k)=>{const [i,j]=EG[k];return [a[i],a[j],a[6+k]].map(x=>x>.5?1:0)};
const cuantas=(a,q)=>EG.filter((_,k)=>aTheta(a,k).every((x,i)=>x===q[i])).length;
const OCHO=[[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]];
export const theta=escena({
 tam:[704,366],controles:[],sueltos:['a'],
 inicio:{a:[1,1,0,0,1,0,1,1,0,0,0,1],t:0,w:0,f:0,j:0},libre:{t:1,w:1,f:1,j:1},ajuste:{a:[1,1,0,1,0,0,1,1,0,0,0,0],t:1,w:1,f:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{w:1}},{ms:1900,a:{f:1,j:1}},{ms:1800,a:{a:[1,1,0,1,0,1,1,0,1,0,0,1]}}],
 zonas:({a})=>[...PG.map((q,i)=>({x:q[0],y:q[1],r:22,nombre:`Vértice ${i+1}, ${a[i]>.5?'se queda':'se va'}`,puesta:a[i]>.5,parche:{a:suelta(a,i)},ms:260})),
  ...EG.map(([i,j],k)=>({x:i===j?PG[i][0]+20:(PG[i][0]+PG[j][0])/2,y:i===j?PG[i][1]+44:(PG[i][1]+PG[j][1])/2,r:24,nombre:`Flecha de ${i+1} a ${j+1}, ${a[6+k]>.5?'se queda':'se va'}`,puesta:a[6+k]>.5,parche:{a:suelta(a,6+k)},ms:260}))],
 dibuja({a,t,w,f,j}){
  const ab=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return !z||(x&&y)}),ce=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return z||(!x&&!y)});
  let c=pintaG(m=>a[m]>.5?'S':'N',{t,raya:m=>!(a[m]>.5)});
  c+=op(w,rect(398,14,298,340,C.niebla,'none',0,20)+mat(426,48,'Θ',{t:29})+va([362,184],[394,184],{T:'Z',ra:0,rb:0,g:3.6}));
  const donde=([x,y,z])=>x===y?[(x?ST[0]+53:NT[0]-53),184+(z?-34:34)]:[548,x?184+(z?28:66):184-(z?28:66)];
  c+=op(w,OCHO.map(q=>{const [x,y,z]=q,n=cuantas(a,q),e={T:z?'S':'N',g:z?4:2.8,guion:!z,u:w,o:f>.5&&!n?.36:1},P=x?ST:NT,Q=y?ST:NT;return x===y?vuelve(P,x?(z?33:-33):(z?147:213),{r:20,R:18,...e}):va(P,Q,{c:z?22:60,ra:21,rb:22,...e})}).join('')
   +punto(...NT,20,C.caja,C.suave,2.4,'stroke-dasharray="6 5"')+texto(NT[0],NT[1]+6,'no',C.grafito,16,'middle','font-weight="650"')+punto(...ST,20,C.S,C.lamina,2.4)+texto(ST[0],ST[1]+6,'sí',C.sobre,16,'middle','font-weight="650"'));
  c+=op(f,OCHO.map(q=>{const n=cuantas(a,q),[x,y]=donde(q);return punto(x,y,12,n?(q[2]?C.S:C.N):C.caja,n?C.lamina:C.linea,2)+fuerte(x,y+5.5,n,n?C.sobre:C.suave,15)}).join(''));
  c+=op(j,juicio(446,322,ab?1:0,'abierto')+juicio(574,322,ce?1:0,'cerrado'));
  return [lamina('',c,{w:704,h:366,desc:'Una gráfica con unas piezas escogidas, y la gráfica de las respuestas, con dos vértices y ocho flechas'})];
 },
 lee({a,f}){const n=OCHO.filter(q=>cuantas(a,q)).length,ab=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return !z||(x&&y)}),ce=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return z||(!x&&!y)});
  return f<.5?`Se quedan ${a.slice(0,6).filter(x=>x>.5).length} vértices y ${plural(a.slice(6).filter(x=>x>.5).length,'flecha','flechas')}.`:(n===6?'Las seis flechas dan <b>seis respuestas distintas</b>. ':`Las seis flechas usan ${plural(n,'flecha','flechas')} de ${v('Θ')}. `)+(ab&&ce?'El subtopos es abierto y cerrado.':ab?'El subtopos es abierto: con cada flecha están sus dos puntas.':ce?'El subtopos es cerrado: con cada vértice están las flechas que lo tocan.':'El subtopos no es abierto ni cerrado.')},
 meta:({a})=>OCHO.filter(q=>cuantas(a,q)).length===6
});
