// Capítulos 8 y 9. Parejas compatibles, cribas cerradas, la banda de Möbius, gavillificar en dos vueltas y el funtor canónico.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista} from '../dibujo.js';
import {va,obj,enGrados} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';
import {TODAS,muro,genera,enCriba,cubre,pulsa,lugarDe,parte} from './cribas.js';

// ---------- 8.1 Las parejas que coinciden ----------
// F(b) y F(c) tienen tres elementos cada uno, y F(a) dos. rb y rc dicen a dónde se restringe cada quien.
const RB=[0,0,1],RC=[0,1,1],TA=['P','R'],PAR=junta(3,i=>junta(3,j=>RB[i]===RC[j]?`${i}${j} `:'')).trim().split(' ').map(s=>[+s[0],+s[1]]);
const GX=i=>318+i*78,GY=j=>128+j*78;
const rombo=(o,{X=1}={})=>op(o,va([92,300],[52,204],{T:'N',ra:21,rb:21,g:2.4})+va([92,300],[132,204],{T:'N',ra:21,rb:21,g:2.4})+va([52,204],[92,108],{T:'N',ra:21,rb:21,g:2.4})+va([132,204],[92,108],{T:'N',ra:21,rb:21,g:2.4})+obj([92,300],'a',{r:18})+obj([52,204],'b',{r:18,T:'X'})+obj([132,204],'c',{r:18,T:'Y'})+obj([92,108],'X',{r:18,T:'S'}));
export const parejas=escena({
 tam:[660,372],controles:[],sueltos:['n'],
 inicio:{n:[1,1,1,1],t:0,p:0,s:0},libre:{t:1,p:1,s:1},ajuste:{n:[1,0,2,1],t:1,p:1,s:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{p:1}},{ms:1700,a:{n:()=>[1,1,1,0],s:1}},{ms:1700,a:{n:()=>[1,1,1,2]}}],
 zonas:({n})=>PAR.map(([i,j],k)=>({x:GX(i)-36,y:GY(j)-36,w:72,h:72,nombre:`Pareja ${i+1}, ${j+1}: ${plural(Math.round(n[k]),'sección','secciones')}`,parche:{n:n.map((x,m)=>m===k?(Math.round(x)+1)%3:x)},ms:0})),
 dibuja({n,t,p,s}){
  const N=n.map(Math.round),mal=N.some(x=>x!==1);
  let c=rombo(t)+mat(92,58,'X = b ∪ c',{t:20});
  c+=op(t,mat(GX(1),30,'F(b)',{t:22,color:C.Xt})+mat(200,GY(1)+7,'F(c)',{t:22,color:C.Yt}));
  c+=op(t,veces(3,i=>punto(GX(i),66,18,C.X,C.lamina,2.2)+fuerte(GX(i),72,i+1,C.sobre,16)+punto(GX(i)+16,53,8.5,C[TA[RB[i]]],C.lamina,2)).join('')+veces(3,j=>punto(248,GY(j),18,C.Y,C.lamina,2.2)+fuerte(248,GY(j)+6,j+1,C.sobre,16)+punto(265,GY(j)-13,8.5,C[TA[RC[j]]],C.lamina,2)).join(''));
  c+=op(t,mat(66,346,'F(a) :',{t:20})+TA.map((T,k)=>punto(108+k*26,340,8.5,C[T],C.lamina,2)).join(''));
  c+=junta(3,i=>junta(3,j=>{const k=PAR.findIndex(q=>q[0]===i&&q[1]===j),ok=k>=0,m=ok?N[k]:0,T=ok?TA[RB[i]]:'';const x=GX(i),y=GY(j);
   return op(ok?t:t*(1-.72*p),rect(x-35,y-35,70,70,ok&&p>.5?C[T+'s']:C.caja,ok&&p>.5?C[T]:C.linea,ok&&p>.5?2.6:1.5,10))+(ok?op(s,m===0?no(x,y,13):m===1?punto(x,y,11,C.S,C.lamina,2.2):punto(x-14,y,11,C.S,C.lamina,2.2)+punto(x+14,y,11,C.S,C.lamina,2.2)+linea([[x-4,y],[x+4,y]],C.Q,3)):op(p,linea([[x-9,y-9],[x+9,y+9]],C.linea,3)+linea([[x+9,y-9],[x-9,y+9]],C.linea,3)))}));
  const x=590;
  c+=op(s,rect(x-62,98,124,176,mal?C.Qs:C.Ss,'none',0,14)+mat(x,132,'F(X)',{t:23,color:mal?C.Qt:C.St})+fuerte(x,184,N.reduce((a,b)=>a+b,0),mal?C.Qt:C.St,44)+texto(x,222,N.includes(0)?'le falta':N.includes(2)?'le sobra':'es una',C.grafito,16)+texto(x,244,N.includes(0)&&N.includes(2)?'y le sobra':N.includes(0)||N.includes(2)?'':'gavilla',C.grafito,16));
  return [lamina('',c,{w:660,h:372,desc:'Las parejas de secciones que coinciden y las secciones que hay sobre cada una'})];
 },
 lee({n}){const N=n.map(Math.round),f=N.filter(x=>!x).length,s=N.filter(x=>x>1).length;return f&&s?`A ${plural(f,'pareja','parejas')} le falta amalgama y hay ${plural(s,'pareja','parejas')} con dos. No se cumple ni la existencia ni la unicidad.`:f?`Hay ${plural(f,'pareja compatible','parejas compatibles')} sin amalgama. Falla la <b>existencia</b>.`:s?`Hay ${plural(s,'pareja','parejas')} con dos amalgamas. Falla la <b>unicidad</b>, así que ni siquiera es separada.`:`A cada pareja compatible le toca exactamente una sección de ${v('F')}(${v('X')}). <b>Es una gavilla.</b>`},
 meta:({n})=>n.every(x=>Math.round(x)===1)
});

// ---------- 8.2 Cribas cerradas ----------
// Los tramos seguidos de octavos que están en la criba: [[inicio, fin], …].
const corridas=S=>{const v=[];for(let i=0;i<8;i++)if(S[8+i]>.5){if(v.length&&v.at(-1)[1]===i)v.at(-1)[1]=i+1;else v.push([i,i+1])}return v};
const M5=[40,56,560,54];
export const cerradura=escena({
 tam:[640,352],controles:[],sueltos:['S'],
 inicio:{S:genera([2,12,13,14]),t:0,q:0,b:0},libre:{t:1,q:1,b:1},ajuste:{S:genera([4,10,11,14]),t:1,q:1,b:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{q:1}},{ms:1700,a:{b:1}},{ms:1900,a:{S:genera([8,9,10,11,6,14])}}],
 zonas:({S})=>TODAS.map(n=>{const [x,y,w,h]=lugarDe(n,M5);return {x,y,w,h,nombre:`Pieza ${n}, ${S[n]>.5?'en la criba':'fuera'}`,puesta:S[n]>.5,parche:{S:pulsa(S,n)},ms:0}}),
 dibuja({S,t,q,b}){
  const falta=n=>!(S[n]>.5)&&cubre(S,n);
  let c=muro(M5,S,{t,extra:n=>q>.3&&falta(n)?{T:'P',raya:true}:null})+mat(M5[0]+M5[2]/2,34,'X',{t:26});
  // Lo que la criba cubre, visto como una parte del intervalo.
  c+=op(b,linea([[M5[0],300],[M5[0]+M5[2],300]],C.linea,2)+corridas(S).map(([a,z])=>rect(M5[0]+a*70+2,291,(z-a)*70-4,18,C.S,'none',0,4)).join('')+texto(M5[0]+M5[2]/2,336,'el abierto que le toca a la criba',C.grafito,16));
  return [lamina('',c,{w:640,h:352,desc:'Una criba, lo que queda cubierto por ella y el abierto que le corresponde'})];
 },
 lee({S}){const n=enCriba(S).length,e=TODAS.filter(m=>!(S[m]>.5)&&cubre(S,m)).length;return e?`La criba tiene ${plural(n,'pieza','piezas')}. Su cerradura agrega ${e}, las que ya estaban cubiertas.`:n===0?'La criba vacía ya es cerrada. Le toca el abierto vacío.':`Esta criba es <b>cerrada</b>. Todo lo que cubre ya está adentro.`},
 meta:({S})=>cubre(S,1)&&enCriba(S).length===8
});

// ---------- 8.3 Pegar tiras ----------
const cinta=(m,g,s)=>{const f=m*g/2*Math.PI/180,A=(g-90)*Math.PI/180,r=172+s*46*Math.sin(f),z=s*46*Math.cos(f);return [310+r*Math.cos(A),170+r*Math.sin(A)*.4-z*.95,Math.sin(A)]};
export const banda=escena({
 tam:[620,372],
 controles:[elige('m','Banda',['cilindro','Möbius'],'R')],sueltos:['e'],
 inicio:{m:[1,0],e:[1,1,1,1],t:0,a:0,d:0},libre:{t:1,a:1,d:1},ajuste:{m:[0,1],e:[1,-1,1,-1],t:1,a:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{a:1,d:1}},{ms:1700,a:{e:[1,1,-1,1]}},{ms:2600,a:{m:[0,1],e:[1,1,1,1]}}],
 zonas:({m,e})=>veces(4,i=>{const p=cinta(m[1]>.5?1:0,45+90*i,0);return {x:p[0],y:p[1],r:30,nombre:`Voltear la tira ${i+1}`,parche:{e:e.map((x,j)=>j===i?(x>0?-1:1):x)},ms:380}}),
 dibuja({m,e,t,a,d}){
  const M=m[1],TT=['X','Y','T','S'],cs=[];
  for(let i=0;i<4;i++)for(let j=0;j<20;j++){const g0=90*i+4.5*j,g1=g0+4.5,q=[cinta(M,g0,-1),cinta(M,g0,1),cinta(M,g1,1),cinta(M,g1,-1)],z=q.reduce((s,p)=>s+p[2],0);cs.push({z,i,q})}
  cs.sort((x,y)=>x.z-y.z);
  // Primero la mitad de atrás con sus orillas y luego la de adelante: así ninguna orilla queda tapada a pedazos.
  const o=i=>fase(t,i*.12,i*.12+.5),tela=({q,i})=>op(o(i),`<path d="M${q.map(p=>n2(p[0])+' '+n2(p[1])).join('L')}Z" fill="${C[TT[i]+'s']}" stroke="${C[TT[i]+'s']}" stroke-width="1.2"/>`),filo=({q,i})=>op(o(i),linea([q[0],q[3]],C[TT[i]],3)+linea([q[1],q[2]],C[TT[i]],3));
  let c=[x=>x.z<0,x=>x.z>=0].map(f=>{const v=cs.filter(f);return v.map(tela).join('')+v.map(filo).join('')}).join('');
  // En cada tira, una flecha dice cuál lado se llamó «arriba».
  const atras=i=>cinta(M,45+90*i,0)[2]<0;
  c+=op(a,[0,1,2,3].sort((x,y)=>atras(y)-atras(x)).map(i=>{const p=cinta(M,45+90*i,-.72*e[i]),q=cinta(M,45+90*i,.72*e[i]);return Math.hypot(p[0]-q[0],p[1]-q[1])<6?punto(p[0],p[1],7,C[TT[i]+'t']):va(p,q,{T:TT[i],color:C[TT[i]+'t'],ra:0,rb:0,g:4.6,cabeza:16})}).join(''));
  const g=veces(4,i=>{const k=(i+1)%4,s=e[i]*e[k]*(i===3?1-2*M:1);return s>0?1:-1});
  c+=op(d,veces(4,i=>{const p=cinta(M,90*(i+1),0),f=p[2]>=-.1,y=p[1]+(f?70:-70),x=p[0]+(i===0?62:i===2?-62:0);return linea([[p[0]+(i===0?16:i===2?-16:0),p[1]+(Math.abs(p[2])<.5?0:f?30:-30)],[x,Math.abs(p[2])<.5?p[1]:y]],C.suave,1.8,'none','stroke-dasharray="3 4"')+punto(x,Math.abs(p[2])<.5?p[1]:y,15,g[i]>0?C.Ss:C.Qs,g[i]>0?C.S:C.Q,2.4)+fuerte(x,(Math.abs(p[2])<.5?p[1]:y)+6.5,g[i]>0?'+':'−',g[i]>0?C.St:C.Qt,20)}).join(''));
  const n=g.filter(x=>x<0).length;
  c+=op(d,rect(180,336,260,30,n%2?C.Qs:C.Ss,'none',0,10)+texto(310,356,`el producto de los signos es ${n%2?'−':'+'}`,n%2?C.Qt:C.St,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:620,h:372,desc:'Una banda hecha de cuatro tiras pegadas en redondo'})];
 },
 lee({m,e}){const M=cual(m),n=veces(4,i=>e[i]*e[(i+1)%4]*(i===3&&M?-1:1)).filter(x=>x<0).length;return M?`Hay ${plural(n,'desacuerdo','desacuerdos')}. En la de Möbius siempre es un número impar, así que <b>nunca se quitan todos</b>.`:n?`Hay ${n} desacuerdos. Al voltear una tira cambian los dos signos de sus orillas, y con eso se pueden quitar.`:`Todas las tiras están de acuerdo en qué lado es arriba. La banda es la <b>trivial</b>.`},
 meta:({m,e})=>cual(m)===1&&veces(4,i=>e[i]*e[(i+1)%4]*(i===3?-1:1)).filter(x=>x<0).length===1
});

// ---------- 9.1 Dos vueltas ----------
const COL=['X','Y','T'];
const OBJ4=[['X',[330,86]],['b',[168,196]],['c',[492,196]],['∅',[330,306]]];
export const vueltas=escena({
 tam:[660,372],
 controles:[elige('k','Vueltas',['F','F⁺','F⁺⁺','F⁺⁺⁺'],'P'),barra('s','Elementos de S',1,3,1,'X')],
 inicio:{k:uno(0,4),s:2,t:0},libre:{t:1},ajuste:{k:uno(1,4),s:2,t:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2100,a:{k:uno(1,4)}},{ms:2300,a:{k:uno(2,4)}},{ms:1500,a:{k:uno(3,4)}}],
 dibuja({k,s,t}){
  const K=cual(k),S=Math.round(s),vac=1-entre(k[0]*1.0),lleno=entre(k[2]+k[3]);
  let c=[['b','X'],['c','X'],['∅','b'],['∅','c']].map(([p,q])=>{const A=OBJ4.find(o=>o[0]===p)[1],B=OBJ4.find(o=>o[0]===q)[1];return va(A,B,{T:'N',color:C.linea,ra:62,rb:62,g:3})}).join('');
  const bolsita=(o,w,n)=>rect(o[0]-w/2,o[1]-33,w,66,C.caja,C.suave,1.8,22)+mat(o[0]-w/2-12,o[1]+8,n,{t:23,ancla:'end'});
  const [X,b,z,V]=OBJ4.map(o=>o[1]);
  c+=op(t,bolsita(X,196,'X')+bolsita(b,124,'b')+bolsita(z,124,'c')+bolsita(V,124,'∅'));
  const bol=(x,y,T,r=11)=>punto(x,y,r,C[T],C.lamina,2),pos=(o,i,n,d=34)=>[o[0]+(i-(n-1)/2)*d,o[1]];
  c+=op(t,[b,z].map(o=>veces(S,i=>bol(...pos(o,i,S),COL[i])).join('')).join(''));
  // El vacío: al principio tiene a todo S; después de una vuelta, un solo punto.
  c+=op(t,veces(S,i=>{const p=pos(V,i,S);return op(1-vac,bol(p[0],p[1],COL[i]))}).join('')+op(vac,punto(...V,11,C.S,C.lamina,2)));
  // Sobre X: parejas. Las iguales siempre están; las mezcladas aparecen en la segunda vuelta.
  const ps=[];for(let i=0;i<S;i++)for(let j=0;j<S;j++)ps.push([i,j]);
  const iguales=veces(S,i=>i),media=(x,y,i,j,r=11)=>`<path d="M${n2(x)} ${n2(y-r)}a${r} ${r} 0 0 0 0 ${2*r}z" fill="${C[COL[i]]}"/><path d="M${n2(x)} ${n2(y-r)}a${r} ${r} 0 0 1 0 ${2*r}z" fill="${C[COL[j]]}"/>`+punto(x,y,r,'none',C.lamina,2);
  const col=S===3?5:S===2?4:1,filas=Math.ceil(ps.length/col);
  c+=op(t,ps.map(([i,j],m)=>{const f=Math.floor(m/col),n=Math.min(col,ps.length-f*col),q=[X[0]+(m%col-(n-1)/2)*(S===3?36:42),X[1]+(f-(filas-1)/2)*28];const en=i===j?[mezcla(pos(X,i,S)[0],q[0],lleno),mezcla(X[1],q[1],lleno)]:q;return op(i===j?1:lleno,media(en[0],en[1],i,j,S===3?10.5:11))}).join(''));
  const n=K<2?S:S*S;
  c+=op(t,fuerte(X[0]+116,X[1]+8,String(n),K<2?C.grafito:C.St,28,'start'));
  c+=op(t,texto(330,24,['F(∅) tiene a todo S, y ahí se comparan las secciones','ahora sobre el vacío hay un solo punto','sobre X ya caben todas las parejas','nada cambió'][K],C.grafito,16));
  return [lamina('',c,{w:660,h:372,desc:'Una pregavilla constante en un espacio de dos pedazos, y lo que resulta en cada vuelta'})];
 },
 lee({k,s}){const K=cual(k),S=Math.round(s);return [`La pregavilla constante vale ${v('S')} en todos lados, también en el vacío. Sobre ${v('X')} hay ${S}.`,`La criba vacía cubre al vacío, así que ahí solo queda <b>un punto</b>. Sobre ${v('X')} siguen siendo ${S}, porque se comparó en el vacío viejo.`,`Ahora comparar en el vacío ya no pide nada, y sobre ${v('X')} caben las ${S} × ${S} = <b>${S*S}</b> parejas. Ya es una gavilla.`,`Una gavilla no cambia al repetir. Siguen siendo ${S*S}.`][K]},
 meta:({k,s})=>cual(k)>1&&Math.round(s)===3
});

// ---------- 9.2 La gavilla constante ----------
export const pintar4=escena({
 tam:[640,312],
 controles:[elige('n','Colores',['2','3'],'X')],sueltos:['c','k'],
 inicio:{n:[1,0],c:[0,0,0],k:[0,0,0,0],t:0},libre:{t:1},ajuste:{n:[1,0],c:[0,1,0],k:[0,0,1,1],t:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1600,a:{c:[0,1,0]}},{ms:1500,a:{k:[0,0,1,1]}},{ms:1900,a:{c:[1,1,1],k:[0,1,0,1]}}],
 zonas:({c,k,n})=>[...veces(3,i=>({x:180+i*140,y:120,r:20,nombre:`${c[i]>.5?'Unir':'Cortar'} entre los pedazos ${i+1} y ${i+2}`,puesta:c[i]>.5,parche:{c:c.map((x,j)=>j===i?(x>.5?0:1):x),k:c[i]>.5?une(k,c,i):k},ms:300})),...veces(4,i=>({x:58+i*140,y:96,w:104,h:48,nombre:`Cambiar de color el pedazo ${i+1}`,parche:{k:pintaPieza(k,c,i,cual(n)+2)},ms:0}))],
 dibuja({c,k,t}){
  const K=k.map(Math.round);let s='';
  s+=veces(4,i=>{const x0=40+i*140+(i&&c[i-1]>.5?14*c[i-1]:0),x1=180+i*140-(i<3?14*c[i]:0);return op(t,linea([[x0,120],[x1,120]],C[COL[K[i]]],18))}).join('');
  s+=op(t,veces(3,i=>{const x=180+i*140,on=c[i]>.5;return punto(x,120,14,on?C.lamina:C.caja,C.suave,1.8)+trazo(on?`M${x-5} 114l10 12m0-12l-10 12`:`M${x-6} 120h12`,C.tinta,2.6)}).join(''));
  s+=op(t,texto(320,68,'el espacio, y una función localmente constante en él',C.grafito,16));
  return [lamina('',s+tablero(c,K,t),{w:640,h:312,desc:'Una recta que se puede cortar en pedazos, cada uno de un color'})];
 },
 lee({c,n,k}){const p=1+c.filter(x=>x>.5).length,m=cual(n)+2,igual=new Set(k.map(Math.round)).size===1;return `Hay ${plural(p,'pedazo','pedazos')} y ${m} colores. La gavilla tiene ${m}<sup>${p}</sup> = <b>${m**p}</b> secciones, y la pregavilla constante solo tiene ${m}. Esta ${igual?'<b>sí</b> viene de la pregavilla':'<b>no</b> viene de la pregavilla'}.`},
 meta:({c,n})=>(cual(n)+2)**(1+c.filter(x=>x>.5).length)===8
});
function pieza(c,i){let a=i,b=i;while(a>0&&!(c[a-1]>.5))a--;while(b<3&&!(c[b]>.5))b++;return [a,b]}
function pintaPieza(k,c,i,m){const [a,b]=pieza(c,i),x=(Math.round(k[i])+1)%m;return k.map((q,j)=>j>=a&&j<=b?x:q)}
function une(k,c,i){const [,b]=pieza(c,i+1);return k.map((q,j)=>j>i&&j<=b?k[i]:q)}
function tablero(c,K,t){const p=1+c.filter(x=>x>.5).length,igual=new Set(K).size===1;return op(t,rect(120,190,180,84,C.niebla,'none',0,14)+rect(340,190,180,84,C.Ss,'none',0,14)+texto(210,214,'pregavilla constante',C.grafito,15)+texto(430,214,'gavilla constante',C.St,15,'middle','font-weight="650"')+(igual?si(210,244,15):no(210,244,15))+si(430,244,15))}

// ---------- 9.3 Cuándo se confunden dos flechas ----------
const FAM=['solo id','f','g','f y g'];
export const identifica=escena({
 tam:[660,340],
 controles:[elige('j','Cubre a U',FAM,'P')],
 inicio:{j:uno(0,4),t:0,r:0},libre:{t:1,r:1},ajuste:{j:uno(3,4),t:1,r:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{r:1}},{ms:1900,a:{j:uno(1,4)}},{ms:1900,a:{j:uno(3,4)}}],
 dibuja({j,t,r}){
  const J=cual(j),ig=entre(j[1]),V=[54,92],W=[54,232],U=[178,162],X=[322,162],cf=J===1||J===3,cg=J===2||J===3,q={ra:23,rb:24,g:3.4,t:23};
  let c=rect(14,34,344,262,C.Zs,'none',0,18)+mat(334,64,'𝒞',{t:26,color:C.Zt});
  c+=va(V,U,{...q,T:'X',n:'f',u:t,brillo:cf?1:0})+va(W,U,{...q,T:'Y',n:'g',u:t,lado:-1,brillo:cg?1:0})+va(U,X,{...q,T:'R',n:'a',c:22,u:t})+va(U,X,{...q,T:'T',n:'b',c:-22,u:t,lado:-1});
  c+=op(t,obj(V,'V')+obj(W,'W')+obj(U,'U',{T:cf||cg?'P':''})+obj(X,'X'));
  c+=op(t,mat(186,284,'a∘f = b∘f ,  a∘g ≠ b∘g',{t:20}));
  // A la derecha, las mismas flechas en el topos.
  const U2=[438,162],X2=[610,162];
  c+=op(r,rect(388,34,268,262,C.Ys,'none',0,18)+mat(522,64,'𝒞̂_J',{t:26,color:C.Yt})+va([362,162],[386,162],{T:'Z',ra:0,rb:0,g:3.6})
   +va(U2,X2,{...q,ra:32,rb:32,T:ig>.5?'S':'R',c:22*(1-ig),n:ig>.5?'ℓ(a) = ℓ(b)':'ℓ(a)',t:ig>.5?19:23,sep:ig>.5?22:14})+(ig<.97?op(1-ig,va(U2,X2,{...q,ra:32,rb:32,T:'T',c:-22*(1-ig),n:'ℓ(b)',lado:-1})):'')
   +obj(U2,'ℓ(U)',{r:19,t:20})+obj(X2,'ℓ(X)',{r:19,t:20})+texto(522,284,J===1?'se volvieron la misma':'siguen siendo dos',J===1?C.St:C.grafito,16,'middle','font-weight="650"'));
  return [lamina('',c,{w:660,h:340,desc:'Dos flechas paralelas en una categoría y sus imágenes en el topos'})];
 },
 lee({j}){const J=cual(j);return [`Con la topología trivial no se confunde nada. ${v('ℓ')} es el encaje de Yoneda.`,`${v('a')} y ${v('b')} coinciden después de ${v('f')}, y ${v('f')} cubre a ${v('U')}. En el topos <b>son la misma</b>.`,`Si cubre ${v('g')}, justo ahí ${v('a')} y ${v('b')} se distinguen. Siguen siendo dos.`,`Entre ${v('f')} y ${v('g')} cubren, pero ${v('a')} y ${v('b')} solo coinciden en ${v('f')}. No basta.`][J]},
 meta:({j})=>cual(j)===1
});
