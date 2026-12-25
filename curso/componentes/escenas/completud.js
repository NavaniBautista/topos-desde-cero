// Capítulos 21 y 22. Una lista a la que siempre le falta algo, y las funciones que se quedan quietas a la segunda.
import {C,lamina,texto,fuerte,mat,rect,punto,op,fase,mezcla,elige,veces,juicio,v} from '../dibujo.js';
import {va,ronda} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x);

// ---------- 21.2 La diagonal de Cantor ----------
const K=7,L0=['0110100','1100110','0011010','1001111','1110001','0101110','0010101'].flatMap(s=>[...s].map(Number));
const renglones=m=>veces(K,i=>m.slice(i*K,i*K+K).map(red)),laQueFalta=R=>R.map((r,i)=>1-r[i]);
const alargada=m=>{const R=renglones(m);return [laQueFalta(R),...R.slice(0,K-1)]};
const LX=j=>84+j*36,LY=i=>42+i*36,ABAJO=322;
const cifraEn=(x,y,b,T='',o=1)=>op(o,rect(x-15,y-15,30,30,T?C[T+'s']:C.caja,T?C[T]:C.linea,T?2.2:1.3,7)+fuerte(x,y+6.5,b,T?C[T+'t']:C.tinta,18));
export const falta=escena({
 tam:[700,362],
 controles:[elige('k','La lista',['la primera','con la que le faltaba'],'S')],sueltos:['m'],
 inicio:{m:L0,k:[1,0],t:0,d:0,f:0},libre:{t:1,d:1,f:1},ajuste:{m:L0,k:[1,0],t:1,d:1,f:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1600,a:{d:1}},{ms:2200,a:{f:1}},{ms:2900,a:{k:[0,1]}}],
 zonas:({m,k})=>{const s=k[1]>.5?1:0,R=s?alargada(m):renglones(m);return veces(K-s,i=>veces(K,j=>{const q=i*K+j;return {x:LX(j)-17,y:LY(i+s)-17,w:34,h:34,nombre:`Cifra ${j+1} del renglón ${i+s+1}: ${R[i+s][j]}`,parche:{m:m.map((x,z)=>z===q?1-red(x):x)},ms:0}})).flat()},
 dibuja({m,k,t,d,f}){
  const s=k[1],R=renglones(m),N=alargada(m),A=laQueFalta(R),B=laQueFalta(N),sube=fase(s,0,.6),nace=fase(s,.62,1),diag=s>=.6?1:0;let c='';
  // Los números de renglón, la lista y la diagonal.
  c+=op(t,veces(K,i=>mat(40,LY(i)+6.5,`f(${i+1})`,{t:19,color:C.grafito})).join(''));
  R.forEach((r,i)=>{const y=mezcla(LY(i),LY(i+1),sube);c+=op(fase(t,i*.09,.4+i*.09)*(i===K-1?1-sube:1),r.map((b,j)=>cifraEn(LX(j),y,b,d>.5&&(diag?i+1:i)===j&&(s<.02||s>.6)?'P':'')).join(''))});
  // La que falta: cada cifra de la diagonal baja y se cambia. Luego sube y encabeza la lista.
  const baja=fase(f,0,.55),y=mezcla(ABAJO,LY(0),sube);
  if(f>0)c+=A.map((b,j)=>{const w=fase(f,.5+j*.05,.66+j*.05);return cifraEn(LX(j),mezcla(mezcla(LY(j),ABAJO,baja),y,sube),w>.5?b:1-b,s>.6?(j===0?'P':''):w>.5?'Y':'P',fase(f,0,.12))}).join('');
  if(nace>0)c+=B.map((b,j)=>cifraEn(LX(j),ABAJO,b,'Y',nace)).join('');
  c+=op(f*(s>0?Math.max(1-fase(s,0,.15),nace):1),texto(40,ABAJO+6,'falta',C.Yt,15.5,'middle','font-weight="650"'));
  // Lo que eso dice de la teoría.
  c+=op(f,rect(372,30,312,132,C.niebla,'none',0,14)+juicio(394,62,0,'una lista con todas')+texto(412,96,'Un modelo en los conjuntos sería',C.grafito,15.5,'start')+texto(412,118,'una lista así, y no la hay.',C.grafito,15.5,'start')+texto(412,144,s>.6?'Ahora falta otra.':'La de abajo no está.',C.Yt,15.5,'start','font-weight="650"'));
  c+=op(Math.max(fase(s,.3,.8),f>=1&&d>=1&&s<.01?1:0)*f,rect(372,178,312,132,C.Ss,'none',0,14)+juicio(394,210,1,'una lista finita se puede alargar')+texto(412,244,'Entonces los axiomas no se',C.grafito,15.5,'start')+texto(412,266,'contradicen, y la teoría tiene',C.grafito,15.5,'start')+texto(412,288,'modelos en otros topos.',C.grafito,15.5,'start'));
  return [lamina('',c,{w:700,h:362,desc:'Una lista de sucesiones de ceros y unos, su diagonal, y la sucesión que se obtiene al cambiar cada cifra de la diagonal'})];
 },
 lee({m,k,f}){if(f<.5)return 'Una lista de sucesiones de ceros y unos. ¿Estarán todas?';const R=k[1]>.5?alargada(m):renglones(m),F=laQueFalta(R);return `La sucesión <b>${F.join('')}…</b> no está en la lista: con el renglón ${v('n')} no coincide en la cifra ${v('n')}.`},
 meta:({m,k})=>laQueFalta(k[1]>.5?alargada(m):renglones(m)).every(b=>b===1)
});

// ---------- 22.4 Una función que a la segunda ya no mueve nada ----------
const P6=ronda(6,178,186,122,90),LETRA=['a','b','c','d','e','f'];
const quietos=e=>LETRA.map((_,i)=>i).filter(i=>red(e[i])===i),mal=e=>LETRA.map((_,i)=>i).filter(i=>red(e[red(e[i])])!==red(e[i]));
export const idempotente=escena({
 tam:[700,372],controles:[],sueltos:['e'],
 inicio:{e:[1,2,2,4,5,5],t:0,j:0,r:0},libre:{t:1,j:1,r:1},ajuste:{e:[2,2,2,5,5,5],t:1,j:1,r:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1700,a:{j:1}},{ms:1900,a:{e:[2,2,2,5,5,5]}},{ms:2200,a:{r:1}}],
 zonas:({e})=>P6.map((p,i)=>({x:p[0],y:p[1],r:27,nombre:`${LETRA[i]} va a dar a ${LETRA[red(e[i])]}`,parche:{e:e.map((x,q)=>q===i?(red(x)+1)%6:x)},ms:260})),
 dibuja({e,t,j,r}){
  const Q=quietos(e),M=mal(e),bien=!M.length;let c='';
  // La función. Cada flecha apunta al lugar por el que va pasando su valor.
  const hacia=x=>{const a=Math.floor(x+1e-9),b=Math.min(5,a+1),u=x-a;return [mezcla(P6[a][0],P6[b][0],u),mezcla(P6[a][1],P6[b][1],u)]};
  c+=P6.map((p,i)=>{const q=hacia(e[i]),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<48)return '';const mala=j>.5&&M.includes(i);return va(p,q,{T:mala?'Q':'X',g:mala?3.2:2.6,ra:24,rb:26,c:16,u:fase(t,.1+i*.08,.55+i*.08)})}).join('');
  c+=P6.map((p,i)=>{const fijo=Math.abs(e[i]-i)<.05;return op(fase(t,i*.05,.3+i*.05),(fijo?op(fase(t,.6,1),punto(...p,27,'none',C.S,2.2,'stroke-dasharray="5 4"')):'')+punto(...p,21,fijo?C.S:C.caja,fijo?C.lamina:C.X,2.4)+mat(p[0],p[1]+7,LETRA[i],{t:21,color:fijo?C.sobre:C.tinta}))}).join('');
  c+=op(t,mat(36,44,'X',{t:26}));
  // ¿Qué pasa la segunda vez?
  const x=M[0];
  c+=op(j,rect(372,22,312,bien?74:104,bien?C.Ss:C.Qs,'none',0,14)+juicio(394,52,bien?1:0,'aplicarla otra vez no cambia nada')+(bien?mat(412,84,'e∘e = e',{t:21,ancla:'start',color:C.St}):x===undefined?'':mat(412,84,`${LETRA[x]} ↦ ${LETRA[red(e[x])]} ↦ ${LETRA[red(e[red(e[x])])]}`,{t:21,ancla:'start',color:C.Qt})+texto(412,110,'La segunda vez se vuelve a mover.',C.Qt,15,'start')));
  // El retracto son los puntos fijos.
  if(bien||r>0){const o=bien?r:0,n=Q.length,gx=i=>528+(i-(n-1)/2)*50;
   c+=op(o,rect(372,120,312,150,C.niebla,'none',0,14)+texto(392,148,'El retracto: los que no se mueven',C.grafito,15.5,'start')+mat(394,214,'R',{t:26})+Q.map((q,i)=>{const p=[mezcla(P6[q][0],gx(i),fase(r,0,.8)),mezcla(P6[q][1],207,fase(r,0,.8))];return punto(...p,21,C.S,C.lamina,2.4)+mat(p[0],p[1]+7,LETRA[q],{t:21,color:C.sobre})}).join('')+texto(392,254,`Tiene ${plural(n,'elemento','elementos')}.`,C.St,15.5,'start','font-weight="650"')
    +rect(372,286,312,66,C.Xs,'none',0,14)+mat(528,314,'R → X → R  {no mueve nada}',{t:18,color:C.Xt})+mat(528,339,'X → R → X  {es}  e',{t:18,color:C.Xt}));}
  return [lamina('',c,{w:700,h:372,desc:'Una función de seis puntos en sí mismos, dibujada con flechas, y sus puntos fijos'})];
 },
 lee({e}){const Q=quietos(e),M=mal(e),x=M[0];return M.length?`${v(LETRA[x])} va a dar a ${v(LETRA[red(e[x])])}, y ${v(LETRA[red(e[x])])} va a dar a ${v(LETRA[red(e[red(e[x])])])}. No es idempotente.`:`Es <b>idempotente</b>: cada flecha llega a uno que no se mueve. El retracto tiene ${plural(Q.length,'elemento','elementos')}.`},
 meta:({e})=>!mal(e).length&&quietos(e).length===3
});
