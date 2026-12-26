// Capítulos 19 y 20. Lenguajes, un plano afín, fórmulas, cuantificadores, modelos en gavillas y demostraciones.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,cifra,veces,uno,si,no,v,lista,juicio} from '../dibujo.js';
import {va,vuelve} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x),cambia=(a,i,f)=>a.map((x,j)=>j===i?f(x):x),conjunto=a=>a.length?`{${a.join(', ')}}`:'∅';

// ---------- 19.1 Un símbolo de relación y cuatro axiomas ----------
const P4=[[132,68],[214,154],[132,240],[50,154]],AN4=[90,0,270,180],TX=y=>300+y*37,TY=x=>84+x*37;
const rel=(...ps)=>veces(16,n=>ps.includes((Math.floor(n/4)+1)*10+n%4+1)?1:0); // 12 quiere decir R(1, 2)
const hay=(R,x,y)=>R[4*x+y]>.5,busca=(R,f)=>{for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++){const q=f(x,y,z);if(q)return q}return null};
const AXIO=[
 {n:'reflexiva',s:'⊤ ⊢ R(x, x)',f:R=>busca(R,x=>!hay(R,x,x)&&[x,x])},
 {n:'transitiva',s:'R(x, y) ∧ R(y, z) ⊢ R(x, z)',f:R=>busca(R,(x,y,z)=>hay(R,x,y)&&hay(R,y,z)&&!hay(R,x,z)&&[x,z])},
 {n:'simétrica',s:'R(x, y) ⊢ R(y, x)',f:R=>busca(R,(x,y)=>hay(R,x,y)&&!hay(R,y,x)&&[y,x])},
 {n:'antisimétrica',s:'R(x, y) ∧ R(y, x) ⊢ x = y',f:R=>busca(R,(x,y)=>x<y&&hay(R,x,y)&&hay(R,y,x)&&[x,y])}];
export const idioma=escena({
 tam:[700,336],controles:[],sueltos:['R'],
 inicio:{R:rel(),t:0,j:0},libre:{t:1,j:1},ajuste:{R:rel(12,23,11),t:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{R:rel(12,24,13)}},{ms:1700,a:{j:1}},{ms:1900,a:{R:()=>rel(11,22,33,44,12,13,14,24)}}],
 zonas:({R})=>veces(16,n=>{const x=Math.floor(n/4),y=n%4;return {x:TX(y),y:TY(x),w:33,h:33,nombre:`R(${x+1}, ${y+1}) ${R[n]>.5?'se cumple':'no se cumple'}`,puesta:R[n]>.5,parche:{R:cambia(R,n,q=>q>.5?0:1)},ms:0}}),
 dibuja({R,t,j}){
  const mal=AXIO.map(a=>a.f(R)),T=mal[1];let c='';
  const fl=(x,y,o,q)=>x===y?vuelve(P4[x],AN4[x],{r:17,R:16,g:3.4,o,...q}):va(P4[x],P4[y],{c:R[4*y+x]>.02||(T&&T[0]===x&&T[1]===y&&hay(R,y,x))?15:0,ra:19,rb:20,g:3.4,o,...q});
  c+=veces(16,n=>R[n]>.02?fl(Math.floor(n/4),n%4,R[n]*t,{T:'X'}):'').join('');
  if(T&&T[0]!==T[1])c+=fl(T[0],T[1],j,{T:'Q',guion:true});
  c+=op(t,P4.map((p,i)=>punto(...p,16,C.caja,C.tinta,2.2)+fuerte(p[0],p[1]+6,i+1,C.tinta,17)).join(''));
  c+=op(t,mat(TX(0)+70,34,'R(x, y)',{t:21,color:C.Xt})+veces(4,i=>texto(TX(i)+16.5,76,i+1,C.grafito,15)+texto(286,TY(i)+22,i+1,C.grafito,15)).join('')+mat(TX(3)+44,78,'y',{t:17,color:C.grafito})+mat(286,TY(3)+58,'x',{t:17,color:C.grafito}));
  c+=veces(16,n=>op(t,rect(TX(n%4),TY(Math.floor(n/4)),33,33,R[n]>.5?C.Xs:C.caja,R[n]>.5?C.X:C.linea,R[n]>.5?2.4:1.4,7)+(R[n]>.5?punto(TX(n%4)+16.5,TY(Math.floor(n/4))+16.5,6.5,C.X):''))).join('');
  c+=op(j,AXIO.map((a,i)=>(mal[i]?no:si)(476,30+i*58,10.5)+texto(494,35.5+i*58,a.n,mal[i]?C.grafito:C.tinta,16.5,'start','font-weight="650"')+mat(494,57+i*58,a.s,{t:16.5,ancla:'start',color:mal[i]?C.grafito:C.tinta})).join(''));
  const pil=(x,w,s,ok)=>rect(x,262,w,40,ok?C.Ss:C.niebla,ok?C.S:'none',2,20)+texto(x+w/2,287.5,s,ok?C.St:C.grafito,15.5,'middle',ok?'font-weight="650"':'');
  c+=op(j,pil(466,112,'es un orden',!mal[0]&&!mal[1]&&!mal[3])+pil(586,110,'equivalencia',!mal[0]&&!mal[1]&&!mal[2]));
  return [lamina('',c,{w:700,h:336,desc:'Una relación entre cuatro elementos, dibujada con flechas y con una tabla, y los axiomas que cumple'})];
 },
 lee({R,j}){const m=AXIO.map(a=>a.f(R)),k=AXIO.filter((a,i)=>!m[i]).map(a=>a.n);return R.every(x=>x<.5)?'Nadie está relacionado con nadie. Esa también es una <b>estructura</b>.':j<.5?`Se cumple en ${plural(R.filter(x=>x>.5).length,'caso','casos')} de los 16 posibles.`:m[1]&&m[1][0]!==m[1][1]?`No es transitiva: falta R(${m[1].map(x=>x+1).join(', ')}), la flecha naranja.`:k.length===4?'Cumple los cuatro axiomas. La relación es la <b>igualdad</b>.':!m[0]&&!m[1]&&!m[3]?'Es un <b>modelo</b> de la teoría de los órdenes.':!m[0]&&!m[1]&&!m[2]?'Es un <b>modelo</b> de la teoría de las relaciones de equivalencia.':k.length?`Es ${lista(k)}.`:'No cumple ninguno de los cuatro axiomas.'},
 meta:({R})=>AXIO.every(a=>!a.f(R))
});

// ---------- 19.3 Una fórmula escoge una parte ----------
const P6=[[58,96],[158,62],[268,104],[70,236],[196,262],[338,196]],F6=[[0,1],[1,2],[3,4],[4,3],[2,5]],L6=1;
const a6=[...F6,[L6,L6]],flecha6=(x,y)=>a6.some(([p,q])=>p===x&&q===y),seis=[0,1,2,3,4,5];
const PAR=[
 {l:'sale alguna',s:'∃y (x → y)',f:x=>seis.some(y=>flecha6(x,y))},
 {l:'llega alguna',s:'∃y (y → x)',f:x=>seis.some(y=>flecha6(y,x))},
 {l:'tiene lazo',s:'x → x',f:x=>flecha6(x,x)},
 {l:'va y regresa',s:'∃y (x → y ∧ y → x)',f:x=>seis.some(y=>flecha6(x,y)&&flecha6(y,x))}];
const partes=(a,k,b)=>{const A=seis.map(PAR[cual(a)].f),B=seis.map(PAR[cual(b)].f);return [A,B,A.map((x,i)=>cual(k)===0?x&&B[i]:x||B[i])]};
const nums=m=>seis.filter(i=>m[i]).map(i=>i+1);
export const escoge=escena({
 tam:[700,336],
 controles:[elige('a','Primera',PAR.map(p=>p.l),'X'),elige('k','Se unen con',['y','o'],'S'),elige('b','Segunda',PAR.map(p=>p.l),'Y')],
 inicio:{a:uno(0,4),k:[1,0],b:uno(1,4),t:0,p:0,q:0,r:0},libre:{t:1,p:1,q:1,r:1},ajuste:{a:uno(2,4),k:[0,1],b:uno(1,4),t:1,p:1,q:1,r:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{p:1}},{ms:1900,a:{q:1,r:1},ventana:{q:[0,.5],r:[.5,1]}},{ms:1700,a:{k:()=>[0,1]}}],
 dibuja({a,k,b,t,p,q,r}){
  const [A,B,D]=partes(a,k,b);let c='';
  c+=F6.map(([x,y],i)=>va(P6[x],P6[y],{c:x>2&&y>2&&y<5?13:0,ra:33,rb:34,g:3,T:'N',u:fase(t,i*.12,.45+i*.12)})).join('')+op(fase(t,.5,1),vuelve(P6[L6],90,{r:19,R:32,g:3,T:'N'}));
  c+=P6.map((z,i)=>op(fase(t,i*.08,.35+i*.08),(A[i]?op(p,punto(...z,22,'none',C.X,4)):'')+(B[i]?op(q,punto(...z,28,'none',C.Y,4)):'')+punto(...z,16,C.caja,C.tinta,2)+(D[i]?op(r,punto(...z,16,C.S,C.lamina,2.2)):'')+fuerte(z[0],z[1]+6,i+1,D[i]&&r>.5?C.sobre:C.tinta,17))).join('');
  const caja=(y,T,s,m,o)=>op(o,rect(398,y,290,66,C[T+'s'],'none',0,14)+mat(416,y+28,s,{t:20,ancla:'start',color:C[T+'t']})+texto(416,y+53,conjunto(nums(m)),C.tinta,16,'start'));
  c+=op(t,mat(28,34,'M',{t:25}))+caja(18,'X',PAR[cual(a)].s,A,p)+caja(108,'Y',PAR[cual(b)].s,B,q);
  c+=op(r,rect(398,206,290,92,C.Ss,'none',0,14)+texto(416,234,cual(k)===0?'las dos cosas':'al menos una',C.St,16.5,'start','font-weight="650"')+mat(672,235,cual(k)===0?'∧':'∨',{t:24,ancla:'end',color:C.St})+fuerte(416,274,conjunto(nums(D)),C.tinta,22,'start'));
  return [lamina('',c,{w:700,h:336,desc:'Una gráfica y los vértices que cumplen dos fórmulas'})];
 },
 lee({a,k,b,p,r}){const [A,B,D]=partes(a,k,b);return p<.5?`${v('M')} tiene ${P6.length} vértices y ${a6.length} flechas.`:r<.5?`La primera la cumplen ${conjunto(nums(A))}.`:`${cual(k)===0?'La <b>y</b> es la intersección':'La <b>o</b> es la unión'} de ${conjunto(nums(A))} con ${conjunto(nums(B))}. Queda ${conjunto(nums(D))}.`},
 meta:({a,k,b})=>nums(partes(a,k,b)[2]).join()==='2,3,4,5'
});

// ---------- 19.3 La sombra y la columna llena ----------
const QX=c=>78+c*50,QY=r=>90+r*38,seisC=f=>veces(6,f),col=(R,c)=>veces(4,r=>R[6*r+c]>.5),algo=(R,c)=>col(R,c).some(Boolean),lleno=(R,c)=>col(R,c).every(Boolean);
const celdas=(...ps)=>veces(24,n=>ps.includes(n%6*10+Math.floor(n/6))?1:0); // columna y renglón
export const cuantos=escena({
 tam:[700,372],controles:[],sueltos:['R','S'],
 inicio:{R:celdas(),S:seisC(c=>c<4?1:0),t:0,e:0,a:0,s:0},libre:{t:1,e:1,a:1,s:1},ajuste:{R:celdas(0,2,3,10,11,12,13,31,43),S:[1,1,0,1,0,0],t:1,e:1,a:1,s:1},
 pasos:[{ms:1900,a:{t:1,R:celdas(0,2,3,10,11,12,13,31)},ventana:{t:[0,.45],R:[.45,1]}},{ms:1600,a:{e:1}},{ms:1600,a:{a:1}},{ms:1700,a:{s:1}}],
 zonas:({R,S})=>[...veces(24,n=>({x:QX(n%6),y:QY(Math.floor(n/6)),w:46,h:34,nombre:`Casilla ${n%6+1}, ${Math.floor(n/6)+1}`,puesta:R[n]>.5,parche:{R:cambia(R,n,q=>q>.5?0:1)},ms:0})),...seisC(c=>({x:QX(c),y:318,w:46,h:30,nombre:`S en ${c+1}`,puesta:S[c]>.5,parche:{S:cambia(S,c,q=>q>.5?0:1)},ms:0}))],
 dibuja({R,S,t,e,a,s}){
  const E=seisC(c=>algo(R,c)),A=seisC(c=>lleno(R,c)),dS=S.map(x=>x>.5);let c='';
  c+=op(t,mat(62,QY(0)+76,'R',{t:24,ancla:'end',color:C.Xt}));
  c+=op(s,seisC(k=>dS[k]?rect(QX(k)-3,QY(0)-4,52,156,C.Ps,'none',0,9):'').join(''));
  c+=veces(24,n=>op(t,rect(QX(n%6),QY(Math.floor(n/6)),46,34,R[n]>.5?C.X:C.caja,R[n]>.5?'none':C.linea,1.4,7))).join('');
  const fila=(y,T,m,o,x)=>op(o,mat(62,y+22,x,{t:21,ancla:'end',color:C[T+'t']})+seisC(k=>rect(QX(k),y,46,30,m[k]?C[T]:C.caja,m[k]?'none':C.linea,1.4,7)).join(''));
  c+=fila(40,'R',A,a,'∀y R')+fila(262,'S',E,e,'∃y R')+fila(318,'P',dS,s,'S');
  const sub=(m,n)=>m.every((x,i)=>!x||n[i]),en=veces(24,n=>R[n]>.5),pS=veces(24,n=>dS[n%6]);
  const par=(y,T,s1,o1,s2,o2)=>rect(406,y,282,104,C[T+'s'],'none',0,16)+(o1?si:no)(432,y+30,10.5)+mat(452,y+36.5,s1,{t:20,ancla:'start'})+(o2?si:no)(432,y+76,10.5)+mat(452,y+82.5,s2,{t:20,ancla:'start'})+mat(654,y+60,'⇔',{t:28,color:C[T+'t']});
  c+=op(s,par(86,'S','∃y R ⊆ S',sub(E,dS),'R ⊆ p^{-1}(S)',sub(en,pS))+par(208,'R','S ⊆ ∀y R',sub(dS,A),'p^{-1}(S) ⊆ R',sub(pS,en)));
  return [lamina('',c,{w:700,h:372,desc:'Una parte de un producto, la sombra que deja abajo y las columnas que están llenas'})];
 },
 lee({R,e,a}){const E=seisC(c=>algo(R,c)?c+1:0).filter(Boolean),A=seisC(c=>lleno(R,c)?c+1:0).filter(Boolean);return e<.5?`${v('R')} tiene ${plural(R.filter(x=>x>.5).length,'pareja','parejas')}.`:`${v('x')} cumple ∃${v('y')} ${v('R')} si su columna tiene <b>algo</b>: ${conjunto(E)}.${a<.5?'':` Cumple ∀${v('y')} ${v('R')} si está <b>llena</b>: ${conjunto(A)}.`}`},
 meta:({R})=>seisC(c=>algo(R,c)&&!lleno(R,c)).every(Boolean)&&R.filter(x=>x>.5).length===6
});

// ---------- 19.4 Qué viaja con un homomorfismo ----------
const PM=[[62,62],[190,106],[62,162],[190,228]],FM=[[0,1],[1,2],[3,2]],PN=[[452,58],[588,128],[486,236]],FN=[[0,1],[1,2],[2,2]],ABC='ABC';
const enM=(x,y)=>FM.some(([p,q])=>p===x&&q===y),enN=(x,y)=>FN.some(([p,q])=>p===x&&q===y);
const VIA=[
 {l:'sale alguna',s:'∃y (x → y)',f:(x,h,n)=>veces(n,y=>h(x,y)).some(Boolean)},
 {l:'llega alguna',s:'∃y (y → x)',f:(x,h,n)=>veces(n,y=>h(y,x)).some(Boolean)},
 {l:'no sale ninguna',s:'¬ ∃y (x → y)',f:(x,h,n)=>!veces(n,y=>h(x,y)).some(Boolean)},
 {l:'no tiene lazo',s:'¬ (x → x)',f:(x,h)=>!h(x,x)}];
export const viaja=escena({
 tam:[680,336],
 controles:[elige('k','La fórmula',VIA.map(q=>q.l),'S')],sueltos:['u'],
 inicio:{k:uno(0,4),u:[0,1,2,1],t:0,f:0},libre:{t:1,f:1},ajuste:{k:uno(3,4),u:[0,1,1,1],t:1,f:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1600,a:{f:1}},{ms:1600,a:{k:()=>uno(1,4),f:u=>u}},{ms:1600,a:{k:()=>uno(3,4),f:u=>u}}],
 zonas:({u})=>PM.map((p,i)=>({x:p[0],y:p[1],r:26,nombre:`El vértice ${i+1} va al ${ABC[red(u[i])]}`,parche:{u:cambia(u,i,q=>(red(q)+1)%3)},ms:0})),
 dibuja({k,u,t,f}){
  const U=u.map(red),K=VIA[cual(k)],A=veces(4,i=>K.f(i,enM,4)),B=veces(3,i=>K.f(i,enN,3)),roto=FM.map(([a,b])=>!enN(U[a],U[b])),mal=veces(4,i=>A[i]&&!B[U[i]]);let c='';
  c+=op(t,rect(14,16,244,262,C.niebla,'none',0,20)+rect(410,16,256,262,C.niebla,'none',0,20)+mat(30,44,'M',{t:24})+mat(650,44,'N',{t:24,ancla:'end'}));
  c+=FM.map(([a,b],i)=>va(PM[a],PM[b],{ra:20,rb:21,g:3.4,T:roto[i]?'Q':'N',guion:roto[i],u:fase(t,.1+i*.1,.5+i*.1)})).join('');
  c+=FN.map(([a,b],i)=>a===b?op(fase(t,.4,.8),vuelve(PN[a],270,{r:18,R:19,g:3.4,T:'N'})):va(PN[a],PN[b],{ra:20,rb:21,g:3.4,T:'N',u:fase(t,.1+i*.1,.5+i*.1)})).join('');
  c+=PM.map((p,i)=>va(p,PN[U[i]],{ra:24,rb:26,g:2.2,c:i===0&&U[i]===2?-38:10,T:f>.5&&A[i]?(mal[i]?'Q':'S'):'N',color:f>.5&&A[i]?'':C.suave,guion:true,u:fase(t,.5,1)})).join('');
  const bola=(p,s,on,T)=>punto(...p,17,on&&f>.5?C[T]:C.caja,on&&f>.5?C.lamina:C.tinta,2.2)+fuerte(p[0],p[1]+6,s,on&&f>.5?C.sobre:C.tinta,17);
  c+=op(t,PM.map((p,i)=>bola(p,i+1,A[i],mal[i]?'Q':'S')).join('')+PN.map((p,i)=>bola(p,ABC[i],B[i],'S')).join(''));
  const es=!roto.some(Boolean),va1=!mal.some(Boolean);
  c+=op(t,juicio(34,308,es?1:0,es?'respeta las flechas':'rompe una flecha'))+op(f,mat(334,40,K.s,{t:18,color:C.St})+juicio(400,308,va1?1:0,va1?'lo que cumple la fórmula la sigue cumpliendo':'alguien deja de cumplirla',{t:15.5}));
  return [lamina('',c,{w:680,h:336,desc:'Dos gráficas, una función entre sus vértices y los que cumplen una fórmula en cada una'})];
 },
 lee({k,u,f}){const U=u.map(red),K=VIA[cual(k)],A=veces(4,i=>K.f(i,enM,4)),B=veces(3,i=>K.f(i,enN,3)),m=veces(4,i=>i).filter(i=>A[i]&&!B[U[i]]);return FM.some(([a,b])=>!enN(U[a],U[b]))?`Una flecha de ${v('M')} no cae en ninguna flecha de ${v('N')}, así que esto no es un homomorfismo.`:f<.5?`Cada flecha de ${v('M')} cae en una flecha de ${v('N')}. Es un <b>homomorfismo</b>.`:m.length?`${m.length===1?'El vértice':'Los vértices'} ${lista(m.map(i=>i+1))} ${m.length===1?'cumple':'cumplen'} la fórmula en ${v('M')}, pero su imagen no la cumple en ${v('N')}. La <b>negación no viaja</b>.`:`Todo el que cumple la fórmula en ${v('M')} llega a alguien que la cumple en ${v('N')}.`},
 meta:({u})=>u.every(x=>red(x)===2)
});

// ---------- 20.1 Escoger la regla que sigue ----------
const LINEA=['y','y · 1','y · (x · z)','(y · x) · z','1 · z','z'],REGLA=[{s:'a · 1 = a ,   1 · a = a',T:'X'},{s:'a · (b · c) = (a · b) · c',T:'R'},{s:'y · x = 1',T:'T'},{s:'x · z = 1',T:'Y'}],SIGUE=[0,3,1,2,0],LY=i=>42+i*50;
export const deduce=escena({
 tam:[680,336],controles:[],sueltos:['n','e'],
 inicio:{n:0,e:0,t:0},libre:{t:1},ajuste:{n:0,e:0,t:1},
 pasos:[{ms:1500,a:{t:1}},{ms:2000,a:{n:2}},{ms:1500,a:{n:3}},{ms:2000,a:{n:5}}],
 zonas:({n})=>REGLA.map((r,i)=>({x:394,y:60+i*62,w:272,h:50,nombre:`Usar ${r.s}`,parche:n>=4.5?{n:0,e:0}:SIGUE[red(n)]===i?{n:red(n)+1,e:0}:{e:i+1},ms:n>=4.5?0:420})),
 dibuja({n,e,t}){
  let c=op(t,texto(394,38,'Lo que se puede usar',C.grafito,15.5,'start'));
  c+=LINEA.map((s,i)=>{const o=i?fase(n,i-.75,i):t,fin=i===5;return op(o,(i?mat(44,LY(i)+7,'=',{t:23,color:C.grafito}):'')+rect(66,LY(i)-19,170,38,fin?C.Ss:i?C.niebla:C.Xs,'none',0,11)+mat(151,LY(i)+7.5,s,{t:21,color:fin?C.St:C.tinta}))}).join('');
  c+=SIGUE.map((k,i)=>op(fase(n,i+.4,i+1),trazo(`M242 ${LY(i)+4}q14 21 0 42`,C[REGLA[k].T],2.6)+punto(264,LY(i)+25,6.5,C[REGLA[k].T]))).join('');
  c+=op(t,REGLA.map((r,i)=>{const mal=red(e)===i+1,y=60+i*62;return rect(394,y,272,50,mal?C.Qs:C[r.T+'s'],mal?C.Q:C[r.T],2.2,13)+mat(530,y+32,r.s,{t:i?21:18.5,color:mal?C.Qt:C[r.T+'t']})}).join(''));
  return [lamina('',c,{w:680,h:336,desc:'Una demostración escrita renglón por renglón y las reglas que se pueden usar'})];
 },
 lee({n,e}){const k=red(n);return red(e)?`Esa regla no sirve para cambiar ${v('y')} en ${v('z')} desde el último renglón. Prueba con otra.`:k>=5?`Se llegó de ${v('y')} a ${v('z')}. Quedó <b>demostrado</b> que ${v('y')}·${v('x')} = 1 ∧ ${v('x')}·${v('z')} = 1 ⊢ ${v('y')} = ${v('z')}.`:k?`Van ${plural(k,'paso','pasos')}. Cada uno usa un axioma o una de las dos hipótesis.`:`Hay que llegar de ${v('y')} a ${v('z')}.`},
 meta:({n,e})=>red(n)>=5&&!red(e)
});

// ---------- 20.2 Las fórmulas con p y q ----------
const AXPQ=[{s:'p ⊢ q',f:(p,q)=>!p||q},{s:'q ⊢ p',f:(p,q)=>!q||p},{s:'⊤ ⊢ p ∨ q',f:(p,q)=>p||q},{s:'p ∧ q ⊢ ⊥',f:(p,q)=>!(p&&q)}],MOD=[[0,0],[1,0],[0,1],[1,1]];
const FPQ=[{s:'⊤',p:[176,36],f:()=>1},{s:'p ∨ q',p:[176,102],f:(p,q)=>p||q},{s:'p',p:[88,172],f:p=>p},{s:'q',p:[264,172],f:(p,q)=>q},{s:'p ∧ q',p:[176,242],f:(p,q)=>p&&q},{s:'⊥',p:[176,308],f:()=>0}],ORD=[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]];
const quedan=a=>MOD.filter(m=>AXPQ.every((x,i)=>!(a[i]>.5)||x.f(...m)));
const clases=a=>{const M=quedan(a),h=FPQ.map(F=>M.map(m=>F.f(...m)?1:0).join('')+'|'),k=[...new Set(h)];return k.map(q=>FPQ.map((_,i)=>i).filter(i=>h[i]===q))};
const donde6=a=>{const w=[];clases(a).forEach(g=>{const x=g.reduce((s,i)=>s+FPQ[i].p[0],0)/g.length,y=g.reduce((s,i)=>s+FPQ[i].p[1],0)/g.length;g.forEach(i=>w[i]=[x,y])});return w};
export const formulasPQ=escena({
 tam:[680,344],controles:[],sueltos:['a'],
 inicio:{a:[0,0,0,0],t:0,m:0},libre:{t:1,m:1},ajuste:{a:[1,0,0,0],t:1,m:1},
 pasos:[{ms:1900,a:{t:1,m:1},ventana:{t:[0,.6],m:[.5,1]}},{ms:1700,a:{a:[1,0,0,0]}},{ms:1900,a:{a:()=>[0,0,1,1]}},{ms:1900,a:{a:()=>[1,1,1,1]}}],
 zonas:({a})=>AXPQ.map((x,i)=>({x:392,y:26+i*46,w:274,h:38,nombre:`Axioma ${x.s}, ${a[i]>.5?'puesto':'sin poner'}`,puesta:a[i]>.5,parche:{a:cambia(a,i,q=>q>.5?0:1)},ms:620})),
 dibuja({a,t,m}){
  const lo=a.map(x=>x>.98?1:0),hi=a.map(x=>x>.02?1:0),f=Math.max(0,...a.map(x=>x%1)),A=donde6(lo),B=donde6(hi),P=FPQ.map((_,i)=>[mezcla(A[i][0],B[i][0],f),mezcla(A[i][1],B[i][1],f)]);let c='';
  c+=op(t,ORD.map(([i,j])=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])>24?linea([P[i],P[j]],C.suave,2.6):'').join(''));
  const quieto=f<.02||f>.98,g=quieto?clases(f>.98?hi:lo):FPQ.map((_,i)=>[i]);
  c+=g.map(k=>{const s=k.map(i=>FPQ[i].s).join(' = '),[x,y]=P[k[0]],w=Math.max(46,s.length*9.6+24);return op(t,rect(x-w/2,y-19,w,38,k.length>1?C.Ps:C.Xs,k.length>1?C.P:C.X,2.2,19)+mat(x,y+7,s,{t:20,color:k.length>1?C.Pt:C.Xt}))}).join('');
  c+=op(t,AXPQ.map((x,i)=>{const on=a[i]>.5,y=26+i*46;return rect(392,y,274,38,on?C.Rs:C.caja,on?C.R:C.linea,on?2.4:1.6,11)+rect(406,y+10,18,18,on?C.R:C.caja,on?C.R:C.suave,2,5)+(on?trazo(`M410 ${y+19}l4 4 7 -8`,C.sobre,2.4):'')+mat(442,y+26,x.s,{t:20,ancla:'start',color:on?C.Rt:C.tinta})}).join('')+texto(392,244,'Modelos que quedan',C.grafito,15.5,'start'));
  const M=quedan(a);
  c+=op(m,MOD.map((q,i)=>{const on=M.includes(q),x=392+i*69,s=q[0]&&q[1]?'p, q':q[0]?'p':q[1]?'q':'nada';return rect(x,256,62,46,on?C.Ss:C.niebla,on?C.S:'none',2.2,10)+(s==='nada'?texto(x+31,285,s,on?C.St:C.suave,15.5):mat(x+31,286,s,{t:20,color:on?C.St:C.suave}))+(on?'':no(x+55,297,8))}).join(''));
  return [lamina('',c,{w:680,h:344,desc:'Las fórmulas que se escriben con p y q, ordenadas por implicación, y los axiomas que las identifican'})];
 },
 lee({a}){const n=clases(a).length,m=quedan(a).length;return m?`Quedan ${plural(n,'fórmula distinta','fórmulas distintas')} y ${plural(m,'modelo','modelos')}. ${n===2?'Cada fórmula es verdadera o falsa.':'Las que se demuestran equivalentes son la misma.'}`:'No queda ningún modelo. La teoría es <b>contradictoria</b>: demuestra que ⊤ ⊢ ⊥, y todas las fórmulas son la misma.'},
 meta:({a})=>clases(a).length===2
});

// ---------- 19.2 El plano afín con nueve puntos ----------
const AX=x=>82+x*112,AY=y=>272-y*104,m3=x=>((x%3)+3)%3,cx=i=>red(i)%3,cy=i=>Math.floor(red(i)/3);
// Una recta es una dirección (0, 1 y −1 son pendientes, y 9 es la vertical) y el lugar donde corta al eje.
const rectaDe=(p,q)=>{const a=m3(cx(q)-cx(p)),b=m3(cy(q)-cy(p));if(!a&&!b)return null;const d=!a?9:!b?0:a===b?1:-1;return [d,d===9?cx(p):m3(cy(p)-d*cx(p))]};
const porDonde=(d,i)=>[d,d===9?cx(i):m3(cy(i)-d*cx(i))],puntosDe=([d,b])=>veces(9,i=>i).filter(i=>d===9?cx(i)===b:cy(i)===m3(d*cx(i)+b));
// La recta da la vuelta por el borde: se dibujan los pedazos que caen en el cuadro.
const pedazosDe=([d,b])=>{
 if(d===9)return [[[b,-.5],[b,2.5]]];if(!d)return [[[-.5,b],[2.5,b]]];
 return [-3,0,3,6].flatMap(k=>{const c=b+k,a=d>0?Math.max(-.5,-.5-c):Math.max(-.5,c-2.5),z=d>0?Math.min(2.5,2.5-c):Math.min(2.5,c+.5);return z-a>.01?[[[a,d*a+c],[z,d*z+c]]]:[]})};
const trazaRecta=(R,T,g,extra='')=>pedazosDe(R).map(q=>linea(q.map(([x,y])=>[AX(x),AY(y)]),C[T],g,'none',extra)).join('');
const DORADOS=[6,1,5],nomP=i=>`(${cx(i)}, ${cy(i)})`,ecuR=([d,b])=>d===9?`x = ${b}`:`y = ${d===0?b:(d===1?'x':'−x')+(b?' + '+b:'')}`;
const planoDe=w=>{const L=rectaDe(w[0],w[1]);if(!L)return null;const M=porDonde(L[0],w[2]),o=[0,1,2].filter(b=>b!==L[1]&&b!==M[1]);return {L,M,N:[L[0],o[0]],misma:L[1]===M[1]}};
export const planoAfin=escena({
 tam:[690,346],controles:[],sueltos:['w'],
 inicio:{w:[3,1,5],t:0,a:0,b:0,g:0,o:0},libre:{t:1,a:1,b:1,g:1,o:1},ajuste:{w:[0,3,2],t:1,a:1,b:1,g:1,o:1},
 pasos:[{ms:1600,a:{t:1}},{ms:1800,a:{a:1}},{ms:1800,a:{b:1}},{ms:1800,a:{g:1}}],
 zonas:({w})=>veces(9,i=>({x:AX(cx(i)),y:AY(cy(i)),r:30,nombre:`Punto ${nomP(i)}${red(w[2])===i?', el último que escogiste':''}`,puesta:w.some(x=>red(x)===i),parche:{w:red(w[2])===i?w.map(red):[red(w[1]),red(w[2]),i]},ms:0})),
 dibuja({w,t,a,b,g,o}){
  const Q=planoDe(w);let c=op(t,rect(AX(-.5),AY(2.5),AX(2.5)-AX(-.5),AY(-.5)-AY(2.5),C.caja,C.linea,1.6,10));
  if(Q)c+=(Q.misma?'':op(g,trazaRecta(Q.N,'N',3,'stroke-dasharray="3 9"'))+op(b,trazaRecta(Q.M,'S',5.5)))+op(a,trazaRecta(Q.L,'X',5.5));
  c+=veces(9,i=>{const p=[AX(cx(i)),AY(cy(i))],L=Q&&puntosDe(Q.L).includes(i)&&a>.5,M=Q&&puntosDe(Q.M).includes(i)&&b>.5;return op(fase(t,i*.06,.45+i*.06),(DORADOS.includes(i)?op(o,punto(...p,20,'none',C.P,3.4,'stroke-dasharray="7 5"')):'')+punto(...p,13,L?C.X:M?C.S:C.caja,L||M?C.lamina:C.tinta,2.4))}).join('');
  c+=op(t,[0,1,2].map(i=>texto(AX(i),AY(-.5)+20,i,C.grafito,15)+texto(AX(-.5)-13,AY(i)+5,i,C.grafito,15)).join(''));
  if(Q){
   const caja=(y,T,s,R,q)=>op(q,rect(398,y,276,58,C[T+'s'],'none',0,14)+texto(414,y+24,s,C[T+'t'],16,'start','font-weight="650"')+texto(660,y+24,ecuR(R),C[T+'t'],16,'end')+texto(414,y+46,puntosDe(R).map(nomP).join(', '),C.tinta,15.5,'start'));
   c+=caja(26,'X','La recta',Q.L,a)+(Q.misma?op(b,rect(398,94,276,58,C.niebla,'none',0,14)+texto(414,128,'el tercer punto está en la recta',C.grafito,16,'start')):caja(94,'S','Su paralela',Q.M,b));
   c+=op(b,juicio(412,186,1,'por dos puntos pasa una recta')+juicio(412,218,1,'por un punto pasa una paralela'));
   c+=op(g,rect(398,246,276,58,C.niebla,'none',0,14)+texto(536,270,'9 puntos y 12 rectas,',C.tinta,16)+texto(536,291,'en 4 direcciones',C.tinta,16));
  }
  return [lamina('',c,{w:690,h:346,desc:'Nueve puntos en tres renglones y tres columnas, una recta que pasa por tres de ellos y su paralela'})];
 },
 lee({w,a,b}){const Q=planoDe(w);return a<.5?'Las coordenadas son restos al dividir entre 3.':!Q?'Escoge dos puntos distintos.':b<.5?`La recta tiene tres puntos: ${lista(puntosDe(Q.L).map(nomP))}.`:Q.misma?'El tercer punto está en la recta, así que la paralela que pasa por él es la misma recta.':`Las dos rectas no se tocan. Quedan libres ${lista(puntosDe(Q.N).map(nomP))}, que también forman una recta.`},
 meta:({w})=>{const Q=planoDe(w);return !!Q&&!Q.misma&&puntosDe(Q.N).every(i=>DORADOS.includes(i))}
});

// ---------- 19.6 El anillo de las funciones continuas ----------
const TT=t=>60+t*58,VV=y=>156-y*47,PEND=.42,valorX=(t,h,w)=>h+Math.max(0,Math.abs(t-5)-w)*PEND;
// Los lugares donde x vale k: nada, unos puntos, un intervalo o todo.
const dondeVale=(k,h,w)=>{const d=(k-h)/PEND;if(d<-1e-9)return {pts:[],int:null};if(Math.abs(d)<1e-9)return w>=5?{pts:[],int:[0,10]}:w>0?{pts:[],int:[5-w,5+w]}:{pts:[5],int:null};const u=w+d;return u<5?{pts:[5-u,5+u],int:null}:{pts:[],int:null}};
const quita=Z=>{const c=Z.int?Z.int:null,q=[];let a=0;const cortes=c?[c]:Z.pts.map(p=>[p,p]);for(const [m,n] of cortes){if(m>a)q.push([a,m]);a=n}if(a<10)q.push([a,10]);return q}; // lo que queda al quitarlo
const faltan=(h,w)=>{const Z=dondeVale(0,h,w);return Z.int?(Z.int[0]<=0?[]:Z.int):Z.pts};
export const esCampo=escena({
 tam:[690,392],
 controles:[barra('h','Subir o bajar x',-.8,.8,.1,'X',x=>cifra(x,1)),barra('w','Lo plano',0,5,.5,'N',x=>cifra(x,1))],
 inicio:{h:0,w:.9,t:0,a:0,b:0,d:0},libre:{t:1,a:1,b:1,d:1},ajuste:{h:-.5,w:.5,t:1,a:1,b:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{a:1}},{ms:1900,a:{b:1}},{ms:1700,a:{d:1}}],
 dibuja({h,w,t,a,b,d}){
  const H=Math.abs(h)<.03?0:h,W=w>4.93?5:w,Z=dondeVale(0,H,W),U=dondeVale(1,H,W),F=faltan(H,W),n=80;let c='';
  c+=op(t,linea([[TT(0),VV(0)],[TT(10),VV(0)]],C.suave,1.6)+linea([[TT(0),VV(1)],[TT(10),VV(1)]],C.linea,1.4,'none','stroke-dasharray="4 6"')+texto(TT(0)-12,VV(0)+5,0,C.grafito,15,'end')+texto(TT(0)-12,VV(1)+5,1,C.grafito,15,'end'));
  c+=linea(veces(Math.max(2,Math.round(n*Math.min(1,t))+1),i=>{const u=10*i/n;return [TT(u),Math.max(12,VV(valorX(u,H,W)))]}),C.X,4)+op(fase(t,.6,1),mat(TT(10)+18,Math.max(26,VV(valorX(10,H,W))+20),'x',{t:23,color:C.Xt}));
  const franja=(y,T,s,q,o)=>op(o,linea([[TT(0),y],[TT(10),y]],C.linea,1.4)+q.map(([m,k])=>rect(TT(m),y-6,TT(k)-TT(m),12,C[T],'none',0,0)+(m>0?punto(TT(m),y,6.5,C.lamina,C[T],2.6):'')+(k<10?punto(TT(k),y,6.5,C.lamina,C[T],2.6):'')).join('')+mat(TT(0)-10,y+6,s,{t:17,color:C[T+'t'],ancla:'end'}));
  c+=franja(232,'X','x≠0',quita(Z),a)+franja(262,'Y','x≠1',quita(U),a*(1-.55*b))+franja(292,'S','x=0',Z.int?[Z.int]:[],b);
  c+=op(b,F.map(u=>linea([[TT(u),VV(0)],[TT(u),304]],C.Q,1.8,'none','stroke-dasharray="3 5"')+punto(TT(u),VV(0),7,C.Q,C.lamina,2)).join(''));
  c+=op(a,juicio(74,340,1,'x o 1 − x es invertible'))+op(b,juicio(376,340,F.length?0:1,'x es cero o invertible'))+op(d,juicio(376,372,1,'lo es, salvo en unos puntos'));
  return [lamina('',c,{w:690,h:392,desc:'La gráfica de una función continua, y abajo los lugares donde no vale cero, donde no vale uno y donde es la función cero'})];
 },
 lee({h,w,b}){const H=Math.abs(h)<.03?0:h,W=w>4.93?5:w,F=faltan(H,W);return b<.5?'Donde '+v('x')+' no vale 0 tiene inverso, y donde no vale 1, lo tiene 1 − '+v('x')+'.':!F.length?(H===0?v('x')+' es la función cero. <b>Cumple el axioma.</b>':v('x')+' nunca vale cero. <b>Cumple el axioma.</b>'):`En ${F.length===1?'un punto':'dos puntos'} ${v('x')} vale cero, pero en ninguna vecindad es la función cero. Ahí no se cumple.`},
 meta:({h,w})=>!faltan(Math.abs(h)<.03?0:h,w>4.93?5:w).length
});
