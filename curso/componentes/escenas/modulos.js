// Capítulo 8, segunda parte. Un campo que deriva funciones y un módulo repartido en los primos.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,op,fase,cual,elige,barra,veces,uno,v,entre,cifra,lista,no} from '../dibujo.js';
import {va,enGrados} from '../flechas.js';
import {escena} from '../guion.js';
import {primos} from './comun.js';

// ---------- 8.4 Un campo que deriva funciones ----------
const MX=x=>202+x*84,MY=y=>200-y*84,BORDE=2.24;
const CAMPOS=[['∂_x',()=>[1,0]],['−y∂_x + x∂_y',(x,y)=>[-y,x]],['x∂_x + y∂_y',(x,y)=>[x,y]]],LARGO=[.34,.23,.23];
const FUN=[['x',x=>x],['xy',(x,y)=>x*y],['x^2 + y^2',(x,y)=>x*x+y*y]];
const DERIVA=[['1','y','2x'],['−y','x^2 − y^2','0'],['x','2xy','2(x^2 + y^2)']];
const RITMO=[[()=>1,(x,y)=>y,x=>2*x],[(x,y)=>-y,(x,y)=>x*x-y*y,()=>0],[x=>x,(x,y)=>2*x*y,(x,y)=>2*(x*x+y*y)]];
const viaje=[s=>[-1.5+3*s,.7],s=>{const a=(25+300*s)*Math.PI/180;return [1.35*Math.cos(a),1.35*Math.sin(a)]},s=>[.36*Math.exp(1.5*s),.29*Math.exp(1.5*s)]];
const dentro=ps=>ps.filter(([x,y])=>Math.abs(x)<=BORDE&&Math.abs(y)<=BORDE).map(([x,y])=>[MX(x),MY(y)]);
const nivel=[c=>[[[c,-BORDE],[c,BORDE]]],c=>Math.abs(c)<.02?[[[-BORDE,0],[BORDE,0]],[[0,-BORDE],[0,BORDE]]]:[1,-1].map(k=>veces(45,i=>{const x=k*Math.abs(c)/BORDE*Math.pow(BORDE*BORDE/Math.abs(c),i/44);return [x,c/x]})),c=>[veces(73,i=>{const a=i*Math.PI/36,r=Math.sqrt(Math.max(0,c));return [r*Math.cos(a),r*Math.sin(a)]})]];
const CORTES=[[-2,-1.5,-1,-.5,0,.5,1,1.5,2],[-3,-1.8,-.9,-.3,0,.3,.9,1.8,3],[.25,1,2.25,4]];
export const derivada=escena({
 tam:[640,404],
 controles:[elige('k','Campo',['trasladar','girar','estirar'],'X'),elige('h','Función',['x','xy','x² + y²'],'S'),barra('s','Tiempo',0,1,.05,'P',x=>Math.round(x*100)+' %')],
 inicio:{k:uno(2,3),h:uno(2,3),s:0,a:0,b:0},libre:{a:1,b:1},ajuste:{k:uno(2,3),h:uno(2,3),s:.55,a:1,b:1},
 pasos:[{ms:1700,a:{a:1}},{ms:1900,a:{b:1}},{ms:3000,a:{s:1}},{ms:3900,a:{k:uno(1,3),s:u=>u<.2?1-fase(u,0,.2):fase(u,.24,1)},ventana:{k:[0,.2]}}],
 dibuja({k,h,s,a,b}){
  const K=cual(k),H=cual(h),p=viaje[K](s);
  let c=rect(MX(-BORDE),MY(BORDE),2*BORDE*84,2*BORDE*84,C.papel,C.linea,1.6,12);
  c+=op(b,h.map((w,i)=>op(w*.75,CORTES[i].map(z=>nivel[i](z).map(q=>linea(dentro(q),C.S,1.7)).join('')).join(''))).join(''));
  c+=op(b,nivel[H](FUN[H][1](...p)).map(q=>linea(dentro(q),C.S,5)).join(''));
  c+=veces(49,i=>{const x=(i%7-3)*.68,y=(Math.floor(i/7)-3)*.68,d=k.reduce((q,w,j)=>{const r=CAMPOS[j][1](x,y);return [q[0]+w*r[0]*LARGO[j],q[1]+w*r[1]*LARGO[j]]},[0,0]),l=Math.hypot(...d),u=fase(a,i/90,i/90+.45);
   return l<.03?op(u,punto(MX(x),MY(y),2.6,C.X)):op(u,va([MX(x-d[0]/2),MY(y-d[1]/2)],[MX(x+d[0]/2),MY(y+d[1]/2)],{T:'X',ra:0,rb:0,g:2.3,cabeza:7.5}))}).join('');
  c+=op(b,linea(dentro(veces(41,i=>viaje[K](s*i/40))),C.P,2.6,'none','stroke-dasharray="3 6"')+punto(MX(p[0]),MY(p[1]),10,C.P,C.lamina,2.6));
  const caja=(y,T,x,t)=>rect(408,y,222,78,C[T+'s'],'none',0,14)+mat(519,y+30,x,{t:21})+mat(519,y+62,t,{t:22,color:C[T+'t']});
  c+=op(a,caja(40,'X','[X:D] =',CAMPOS[K][0]))+op(b,caja(150,'S','[S:f] =',FUN[H][0])+caja(260,'P','[X:D]([S:f]) =',DERIVA[K][H]));
  return [lamina('',c,{w:640,h:404,desc:'Un campo de vectores, las curvas de nivel de una función y un punto que sigue las flechas'})];
 },
 lee({k,h,s}){const K=cual(k),H=cual(h),p=viaje[K](s),r=RITMO[K][H](...p),q=FUN[H][1](...p);return K===1&&H===2?`El punto gira sin salir de su círculo. ${v('f')} vale siempre ${cifra(q)}, y <b>D(f) = 0</b>.`:`En el punto (${cifra(p[0])}, ${cifra(p[1])}), ${v('f')} vale ${cifra(q)} y cambia a razón de <b>${cifra(r)}</b>. Eso vale ahí ${v('D')}(${v('f')}).`},
 meta:({k,h})=>cual(k)===1&&cual(h)===2
});

// ---------- 8.5 Un módulo repartido en los primos ----------
const PR=[2,3,5,7,11,13],MOD=[12,60,36],cx=i=>76+i*98;
const queda=(m,n)=>primos(m).filter(([p])=>n%p).reduce((q,[p,e])=>q*p**e,1);
export const columnas=escena({
 tam:[640,316],
 controles:[elige('m','Módulo M',MOD.map(x=>'ℤ/'+x),'X'),barra('n','Abierto D(n), n',1,30,1,'Q')],
 inicio:{m:uno(1,3),n:1,q:[0,0,0,0,0,0],t:0},libre:{t:1,q:[0,0,0,0,0,0]},ajuste:{m:uno(1,3),n:2,t:1,q:[0,0,0,0,0,0]},
 pasos:[{ms:1900,a:{t:1}},{ms:1900,a:{q:[1,0,0,0,0,0],n:u=>u<1?1:2}},{ms:1900,a:{q:[1,1,0,0,0,0],n:u=>u<1?1:6}},{ms:2100,a:{q:[0,0,0,1,0,0],n:u=>u<1?1:7}}],
 dibuja({m,n,q,t}){
  const N=Math.round(n),M=MOD[cual(m)],fuera=PR.map((p,i)=>Math.max(q[i],N%p===0?1:0)),nada=queda(M,PR.reduce((r,p,i)=>fuera[i]>.5?r*p:r,1));
  let c=linea([[24,214],[616,214]],C.tinta,2.6);
  c+=PR.map((p,i)=>{const f=fuera[i],u=fase(t,i*.07,i*.07+.5),x=cx(i),e=primos(M).find(z=>z[0]===p)?.[1]||0;
   return op(u*(1-.86*f),veces(e,j=>rect(x-34,162-j*50+f*14,68,44,C.Xs,C.X,2.6,9)).join('')+(e?mat(x,162-e*50+34+f*14,'[X:ℤ/'+p**e+']',{t:23}):''))+punto(x,214,8.5,f>.5?C.lamina:C.S,f>.5?C.Q:C.lamina,f>.5?2.8:2.2)+op(f,linea([[x-15,229],[x+15,199]],C.Q,3.4))+mat(x,248,`(${p})`,{t:21,color:f>.5?C.Qt:C.tinta})}).join('');
  c+=op(t,mat(320,38,`M = ℤ/${M}`,{t:27}))+op(t,rect(176,264,288,44,nada>1?C.Ss:C.Ns,'none',0,13)+mat(320,294,`D(${fuera.some((f,i)=>f>.5&&N%PR[i])?PR.reduce((r,p,i)=>fuera[i]>.5?r*p:r,1):N}) ↦ ${nada>1?'[S:ℤ/'+nada+']':'0'}`,{t:25}));
  return [lamina('',c,{w:640,h:316,desc:'Un módulo finito sobre los enteros, repartido en columnas encima de los primos'})];
 },
 lee({m,n}){const N=Math.round(n),M=MOD[cual(m)],k=queda(M,N),f=primos(M).filter(([p])=>N%p===0).map(([p])=>p);return N===1?`${v('D')}(1) es todo. Ve el módulo completo, con sus ${M} elementos.`:f.length?`En ${v('D')}(${N}) ya se puede dividir entre ${lista(f.map(String))}. ${k>1?`Queda <b>ℤ/${k}</b>`:'No queda <b>nada</b>'}.`:`En ${v('D')}(${N}) no se perdió nada, porque ${N} no comparte primos con ${M}. Queda <b>ℤ/${k}</b>.`},
 meta:({m,n})=>cual(m)===1&&queda(60,Math.round(n))===4
});

// ---------- 9.4 ¿Baja la función? ----------
const AR=[158,112],AB=[158,314],CU=[468,192],POT=['','','²','³','⁴','⁵'];
export const desciende=escena({
 tam:[640,398],
 controles:[barra('g','Vuelta de z',0,360,15,'P',x=>Math.round(x)+'°'),barra('n','Potencia n',1,5,1,'X')],
 inicio:{g:30,n:1,t:0,d:0},libre:{t:1,d:1},ajuste:{g:75,n:1,t:1,d:1},
 pasos:[{ms:2900,a:{t:1,g:135},ventana:{t:[0,.35],g:[.4,1]}},{ms:2000,a:{d:1}},{ms:2400,a:{n:2}},{ms:4200,a:{g:u=>(135+360*u)%360},parejo:true}],
 dibuja({g,n,t,d}){
  const a=g/2,w=enGrados(...AR,86,a),m=enGrados(...AR,86,a+180),z=enGrados(...AB,58,g),par=Math.abs(n-2*Math.round(n/2))<.02,R=122;
  let c=op(t,punto(...AR,86,'none',C.suave,2.6)+punto(...AB,58,'none',C.suave,2.6)+linea([m,w],C.linea,1.8,'none','stroke-dasharray="4 6"')+va([158,206],[158,248],{T:'N',color:C.tinta,ra:0,rb:2,g:3,n:'z = w^2',t:22,lado:-1})+punto(...z,10.5,C.P,C.lamina,2.6)+punto(...w,10.5,C.X,C.lamina,2.6)+punto(...m,10.5,C.Y,C.lamina,2.6));
  const fuera=(o,r,k)=>enGrados(o[0],o[1],r,k),pon=(p,s)=>mat(p[0],p[1]+7,s,{t:24});
  c+=op(t,pon(fuera(AR,60,a-19),'[X:w]')+pon(fuera(AR,56,a+159),'[Y:−w]')+pon(fuera(AB,35,g),'[P:z]'));
  const u=enGrados(...CU,R,a*n),v2=enGrados(...CU,R,(a+180)*n),mano=(p,T)=>va(CU,p,{T,ra:0,rb:7,g:5.4,cabeza:17});
  c+=op(d,punto(...CU,R,C.papel,C.linea,2)+punto(...CU,5,C.tinta)+(par?mano(u,'S')+punto(...u,9.5,C.X,C.lamina,2.4)+punto(u[0],u[1],4.4,C.Y):mano(v2,'Y')+mano(u,'X')));
  const N=Math.round(n),e=N>1?`^${N}`:'';
  c+=op(d,mat(CU[0],36,N>1?`[X:w${e}]   y   [Y:(−w)${e}]`:'[X:w]   y   [Y:−w]',{t:25})+rect(CU[0]-96,344,192,42,par?C.Ss:C.Qs,'none',0,14)+fuerte(CU[0],371,par?'sí baja':'no baja',par?C.St:C.Qt,20));
  return [lamina('',c,{w:640,h:398,desc:'Un círculo que cubre dos veces a otro, y los valores de una potencia en los dos puntos de arriba'})];
 },
 lee({n}){const N=Math.round(n);return N%2?`${v('w')}${POT[N]} vale lo contrario en ${v('w')} y en −${v('w')}. No hay un valor para ponerle a ${v('z')}: <b>no baja</b>.`:`${v('w')}${POT[N]} vale lo mismo en ${v('w')} y en −${v('w')}. Viene de abajo: es <b>${v('z')}${POT[N/2]}</b>.`},
 meta:({n})=>Math.round(n)===4
});
