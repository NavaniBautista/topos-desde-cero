// Capítulo 20. Componer palabras, y los «existe» que dan uno solo.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,uno,v,lista,juicio} from '../dibujo.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x);

// ---------- 20.2 Componer es sustituir ----------
const PF=['x','y','xy','yx'],PG=['xy','yx','xyx','yxy'],COLOR={x:'X',y:'Y'},PASO=39;
const cuenta=(s,l)=>[...s].filter(c=>c===l).length,pot=(l,n)=>n?l+(n>1?'^'+n:''):'';
const armada=e=>{const f={x:PF[cual(e.p)],y:PF[cual(e.q)]},g=PG[cual(e.g)],w=[...g].map(l=>f[l]);return {f,g,w,todo:w.join('')}};
const cuentaDe=(x,y,l,r=17)=>punto(x,y,r,C[COLOR[l]+'s'],C[COLOR[l]],2.4)+mat(x,y+6.5,l,{t:21,color:C[COLOR[l]+'t']});
// Una matriz chica entre paréntesis. Devuelve el dibujo y su ancho.
const matriz=(x,y,M,color)=>{const w=M[0].length*23+14,h=M.length*25+4,a=x+4,b=x+w-4,u=y-h/2,d=y+h/2;
 return [trazo(`M${a+6} ${u}Q${a-3} ${y} ${a+6} ${d}M${b-6} ${u}Q${b+3} ${y} ${b-6} ${d}`,C.grafito,2)+M.map((r,i)=>r.map((k,j)=>texto(x+18.5+j*23,u+20+i*25,k,color,18,'middle','font-weight="600"')).join('')).join(''),w]};
export const sustituye=escena({
 tam:[700,330],
 controles:[elige('p','x va a dar a',PF,'X'),elige('q','y va a dar a',PF,'Y'),elige('g','La palabra g',PG,'N'),elige('c','El orden',['importa','no importa'],'R')],
 inicio:{p:uno(2,4),q:uno(1,4),g:uno(2,4),c:[1,0],t:0,a:0,b:0},libre:{t:1,a:1,b:1},ajuste:{p:uno(2,4),q:uno(1,4),g:uno(0,4),c:[1,0],t:1,a:1,b:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{a:1}},{ms:2300,a:{b:1}},{ms:1900,a:{c:()=>[0,1]}}],
 dibuja(e){
  const {t,a,b,c}=e,{f,g,w,todo}=armada(e),s=fase(c[1],0,1),HUECO=24,total=todo.length*PASO+(w.length-1)*HUECO;let d='',x=64+(410-total)/2;
  const grupos=w.map((p,i)=>{const r={l:g[i],p,x,w:p.length*PASO};x+=r.w+HUECO;return r});
  const orden=[...todo].map((l,i)=>[l,i]).sort((m,n)=>m[0]<n[0]?-1:m[0]>n[0]?1:m[1]-n[1]).map(q=>q[1]),junto=64+(410-todo.length*PASO)/2;
  // Arriba, la flecha f: a dónde va cada letra.
  const FX={x:76,y:286};
  d+=op(t,mat(34,51,'f',{t:25})+['x','y'].map(l=>cuentaDe(FX[l]+17,44,l)+mat(FX[l]+58,51,'↦',{t:22,color:C.suave})+[...f[l]].map((m,j)=>cuentaDe(FX[l]+98+j*PASO,44,m)).join('')).join(''));
  // En medio, g, con cada letra encima de la palabra que le toca.
  d+=op(a,mat(34,139,'g',{t:25}));
  d+=op(b*(1-s),grupos.map(q=>{const m=q.x+q.w/2;return `<path d="M${m-11} 150L${q.x-3} 216H${q.x+q.w+3}L${m+11} 150Z" fill="${C[COLOR[q.l]+'s']}" fill-opacity=".75"/>`+rect(q.x-3,216,q.w+6,50,C[COLOR[q.l]+'s'],'none',0,12)}).join(''));
  d+=op(a,grupos.map(q=>cuentaDe(q.x+q.w/2,132,q.l)).join(''));
  // Abajo, la composición. Cada letra baja desde f, y si el orden no importa, se acomodan por color.
  let n=0;const baja=fase(b,.1,1);
  d+=op(b,mat(34,248,'g∘f',{t:22}));
  d+=op(fase(b,0,.25),grupos.map(q=>[...q.p].map((l,j)=>{const i=n++,k=orden.indexOf(i),X1=mezcla(q.x+PASO*(j+.5),junto+PASO*(k+.5),s);return cuentaDe(mezcla(FX[q.l]+98+j*PASO,X1,baja),mezcla(44,241,baja),l)}).join('')).join(''));
  // A la derecha, lo que quedó escrito.
  const A=cuenta(todo,'x'),B=cuenta(todo,'y');
  d+=op(b*(1-s),rect(506,196,180,90,C.Rs,'none',0,14)+texto(596,222,'la composición',C.Rt,15.5)+mat(596,262,todo,{t:27,color:C.Rt}));
  if(s>0){
   const y=234;let z=489;const parte=(R,col)=>{const [q,an]=matriz(z,y,R,col);z+=an;return q};
   d+=op(s,rect(484,90,206,196,C.Rs,'none',0,14)+texto(587,118,'la composición',C.Rt,15.5)+mat(587,158,pot('x',A)+pot('y',B)||'1',{t:28,color:C.Rt})+texto(587,193,'y con matrices',C.Rt,15.5)
    +parte([[cuenta(g,'x'),cuenta(g,'y')]],C.tinta)+parte([[cuenta(f.x,'x'),cuenta(f.x,'y')],[cuenta(f.y,'x'),cuenta(f.y,'y')]],C.tinta)+mat((z+=9)-1,y+7,'=',{t:21,color:C.grafito})+((z+=7),'')+parte([[A,B]],C.Rt));
  }
  return [lamina('',d,{w:700,h:330,desc:'Dos palabras que forman una flecha, otra palabra, y el resultado de cambiar cada letra de la segunda por la palabra que le toca'})];
 },
 lee(e){const {f,g,todo}=armada(e),s=e.c[1]>.5,A=cuenta(todo,'x'),B=cuenta(todo,'y');return e.a<.5?`${v('f')} manda (${v('x')}, ${v('y')}) en (${v(f.x)}, ${v(f.y)}).`:e.b<.5?`${v('g')} manda (${v('x')}, ${v('y')}) en ${v(g)}.`:s?`Solo importa cuántas hay: ${plural(A,'equis','equis')} y ${plural(B,'ye','yes')}.`:`${v('g')} ∘ ${v('f')} manda (${v('x')}, ${v('y')}) en <b>${v(todo)}</b>.`},
 meta:e=>armada(e).todo==='xyyx'&&e.c[1]<.5
});

// ---------- 20.4 A lo más una por columna ----------
const FORM=[{l:'inverso',s:'x·y = 1',q:'∃y (x·y = 1)',f:(x,y,n)=>x*y%n===1%n,dem:1},{l:'raíz',s:'y^2 = x',q:'∃y (y^2 = x)',f:(x,y,n)=>y*y%n===x,dem:0},{l:'casi inverso',s:'x^2·y = x  ∧  x·y^2 = y',q:'∃y (x^2·y = x ∧ x·y^2 = y)',f:(x,y,n)=>x*x*y%n===x&&x*y*y%n===y,dem:1}];
const columnas=(k,n)=>veces(n,x=>veces(n,y=>y).filter(y=>FORM[k].f(x,y,n)));
export const unica=escena({
 tam:[700,366],
 controles:[elige('w','La fórmula',FORM.map(f=>f.l),'X'),barra('n','El anillo ℤ/n',2,8,1,'S',x=>'n = '+red(x))],
 inicio:{w:[1,0,0],n:7,t:0,j:0},libre:{t:1,j:1},ajuste:{w:[0,1,0],n:7,t:1,j:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1700,a:{n:6}},{ms:2100,a:{w:[0,1,0],n:7}},{ms:1700,a:{j:1}}],
 dibuja({w,n,t,j}){
  const k=cual(w),N=red(n),L=278/n,X=i=>70+(i+.5)*L,Y=i=>302-(i+.5)*L,S=columnas(k,N),ve=Math.min(1,Math.max(0,1-2*Math.abs(n-N)),Math.max(0,2*w[k]-1)),r=Math.min(12,L*.3),max=Math.max(...S.map(s=>s.length)),F=FORM[k];let c='';
  c+=op(t,rect(70,24,278,278,C.caja,C.linea,1.6,8)+veces(N,i=>S[i].length?op(ve,rect(X(i)-L/2+2,26,L-4,274,C[S[i].length>1?'Qs':'Ss'],'none',0,6)):'').join('')+veces(N-1,i=>linea([[X(i)+L/2,24],[X(i)+L/2,302]],C.linea,1.1)+linea([[70,Y(i)-L/2],[348,Y(i)-L/2]],C.linea,1.1)).join(''));
  c+=op(t,veces(N,i=>texto(X(i),321,i,C.grafito,15)+texto(58,Y(i)+5,i,C.grafito,15)).join('')+mat(364,322,'x',{t:20,ancla:'start',color:C.Xt})+mat(56,20,'y',{t:20,color:C.Yt}));
  c+=S.map((s,x)=>s.map(y=>op(ve*fase(t,.15+.5*x/N,.55+.45*x/N),punto(X(x),Y(y),r,s.length>1?C.Q:C.S,C.lamina,2))).join('')).join('');
  // Lo que escoge la fórmula con «existe» es la sombra sobre el eje.
  c+=op(t,S.map((s,x)=>s.length?op(ve,linea([[X(x)-L*.32,337],[X(x)+L*.32,337]],s.length>1?C.Q:C.S,6)):'').join('')+texto(70,360,'la sombra',C.grafito,15,'start'));
  c+=op(t,rect(392,24,296,70,C.Xs,'none',0,14)+op(Math.max(.15,ve),mat(540,67,F.s,{t:k===2?21:26,color:C.Xt}))+rect(392,106,296,84,C.niebla,'none',0,14)+texto(410,134,'Los que tienen solución',C.grafito,15.5,'start')+op(ve,texto(410,167,S.every(s=>!s.length)?'ninguno':S.map((s,x)=>s.length?x:-1).filter(x=>x>=0).join(', '),C.tinta,19,'start','font-weight="650"')));
  c+=op(t*ve,juicio(402,222,max<2?1:0,'aquí, a lo más una por columna'))+op(j*Math.max(0,2*w[k]-1),juicio(402,258,F.dem,'se demuestra que es única')+texto(422,290,F.dem?'La fórmula con ∃ es cartesiana.':'La fórmula con ∃ no es cartesiana.',C.grafito,15.5,'start'));
  return [lamina('',c,{w:700,h:366,desc:'Las soluciones de una ecuación con dos incógnitas en los restos al dividir entre un número, puestas en columnas'})];
 },
 lee({w,n}){const k=cual(w),N=red(n),S=columnas(k,N),x=S.findIndex(s=>s.length>1);return x>=0?`Para ${v('x')} = ${x} hay ${S[x].length} soluciones: ${lista(S[x])}. No se puede decir «la» solución.`:FORM[k].dem?'En cada columna hay a lo más un punto, y así es en todos los anillos conmutativos.':`En este anillo cada columna tiene a lo más un punto. En otros no.`},
 meta:({w,n})=>cual(w)===1&&columnas(1,red(n)).every(s=>s.length<2)
});
