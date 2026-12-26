// Capítulos 15 y 16. El ir y venir de las gavillas, los puntos y los funtores planos.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio,ovalo,punto2} from '../dibujo.js';
import {va,vuelve,obj,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';
import {TODAS,muro,lugarDe,parte,piso} from './cribas.js';

const red=x=>Math.round(x);

// ---------- 15.1 Jalar y empujar ----------
const FX=[2,1,2,3],GY=[2,1,3],TY=['X','Y','T'],PX=i=>64+i*112,PY=j=>92+j*140;
export const vaiven=escena({
 tam:[680,392],
 controles:[elige('m','Operación',['jalar','empujar'],'R')],sueltos:['f'],
 inicio:{m:[1,0],f:[0,1,1,2],t:0,p:0},libre:{t:1,p:1},ajuste:{m:[0,1],f:[0,1,1,2],t:1,p:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1700,a:{p:1}},{ms:1900,a:{m:()=>[0,1],p:u=>fase(u,.3,1)}},{ms:1800,a:{f:()=>[0,1,1,1]}}],
 zonas:({f})=>veces(4,i=>({x:PX(i),y:168,r:26,nombre:`El punto ${i+1} de X va al ${'abc'[red(f[i])]}`,parche:{f:f.map((x,j)=>j===i?(red(x)+1)%3:x)},ms:380})),
 dibuja({m,f,t,p}){
  const J=cual(m)===0,F=f.map(red),xf=x=>{const a=Math.floor(x+1e-6),b=Math.min(2,a+1);return mezcla(PY(a),PY(b),x-a)};let c='';
  c+=op(t,linea([[24,168],[440,168]],C.linea,2)+linea([[24,262],[440,262]],C.linea,2)+mat(464,176,'X',{t:25})+mat(464,270,'Y',{t:25}));
  c+=veces(4,i=>va([PX(i),168],[xf(f[i]),262],{T:'X',ra:13,rb:14,g:3,u:fase(t,.2+i*.1,.6+i*.1)})).join('')+op(t,veces(4,i=>punto(PX(i),168,10,C.N,C.lamina,2.2)).join('')+veces(3,j=>punto(PY(j),262,10,C.N,C.lamina,2.2)).join(''));
  // Fibras de arriba hacia arriba y de abajo hacia abajo.
  const torre=(x,y,n,T,s,o)=>op(o,veces(n,k=>punto(x+(n>4?((k%4)-1.5)*19:0),y+s*(24+(n>4?Math.floor(k/4):k)*20),8.2,C[T],C.lamina,1.8)).join(''));
  if(J){
   c+=veces(3,j=>torre(PY(j),262,GY[j],TY[j],1,t)).join('')+veces(4,i=>torre(PX(i),168,GY[F[i]],TY[F[i]],-1,p)).join('');
   c+=op(t,mat(478,336,'G',{t:25}))+op(p,mat(478,108,'f^*G',{t:25,color:C.Rt}));
  }else{
   const q=veces(3,j=>veces(4,i=>i).filter(i=>F[i]===j)),n=q.map(s=>s.reduce((a,i)=>a*FX[i],1));
   c+=veces(4,i=>torre(PX(i),168,FX[i],'S',-1,t)).join('')+veces(3,j=>torre(PY(j),262,n[j],'R',1,p)+op(p,texto(PY(j),n[j]>4?262+24+Math.ceil(n[j]/4)*20+8:262+24+n[j]*20+8,q[j].length?`${q[j].map(i=>FX[i]).join(' × ')}${q[j].length>1?' = '+n[j]:''}`:'1',C.Rt,15.5,'middle','font-weight="650"'))).join('');
   c+=op(t,mat(478,108,'F',{t:25}))+op(p,mat(478,336,'f_*F',{t:25,color:C.Rt}));
  }
  c+=op(p,rect(512,186,156,58,C.Rs,'none',0,14)+mat(590,222,J?'(f^*G)_x = G_{f(x)}':'(f_*F)_y = ∏ F_x',{t:J?18.5:20,color:C.Rt}));
  return [lamina('',c,{w:680,h:392,desc:J?'Una función entre conjuntos y las fibras de abajo copiadas arriba':'Una función entre conjuntos y las fibras de arriba multiplicadas abajo'})];
 },
 lee({m,f}){const F=f.map(red);if(cual(m)===0)return `Cada punto de ${v('X')} recibe una copia de la fibra de su imagen. Quedan fibras de ${lista(F.map(j=>GY[j]))} elementos.`;const n=veces(3,j=>veces(4,i=>i).filter(i=>F[i]===j).reduce((a,i)=>a*FX[i],1));return `En cada punto de ${v('Y')} se escoge un elemento por cada punto que llega. Quedan fibras de ${lista(n)}. ${[0,1,2].some(j=>!F.includes(j))?'Donde no llega nadie hay <b>un</b> elemento, el producto vacío.':''}`},
 meta:({m,f})=>cual(m)===1&&veces(3,j=>veces(4,i=>i).filter(i=>red(f[i])===j).reduce((a,i)=>a*FX[i],1)).includes(12)
});

// ---------- 15.2 ¿Es un punto? ----------
// Cuánto da cada funtor en la flecha A, en A × A, y en el lazo que sale de pegar las puntas de A (contra lo que da pegar los resultados).
const FUN=[{n:'los vértices',a:2,p:4,l:1,c:1},{n:'las flechas',a:1,p:1,l:1,c:1},{n:'los lazos',a:0,p:0,l:1,c:0},{n:'los pedazos',a:1,p:3,l:1,c:1}];
export const esPunto=escena({
 tam:[680,352],
 controles:[elige('k','El funtor cuenta',FUN.map(f=>f.n),'T')],
 inicio:{k:uno(0,4),t:0,p:0},libre:{t:1,p:1},ajuste:{k:uno(2,4),t:1,p:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1900,a:{p:1}},{ms:1700,a:{k:()=>uno(1,4)}},{ms:1900,a:{k:()=>uno(2,4)}}],
 dibuja({k,t,p}){
  const K=cual(k),F=FUN[K],ve=K===0,ar=K===1,la=K===2,pe=K===3,TP=['S','R','T'];
  const bo=(q,T,on=ve||pe)=>(on?punto(...q,14,C[T+'s'],C[T],1.8):'')+punto(...q,8,on?C[T]:C.suave,C.lamina,2),fl=(a,b,T,o={})=>va(a,b,{T:ar||pe?T:'N',color:ar||pe?'':C.suave,ra:12,rb:13,g:ar?4.4:3,...o});
  const A=(x,y,T='X')=>fl([x,y-32],[x,y+32],T)+bo([x,y-32],T)+bo([x,y+32],T);
  let c=op(t,rect(14,22,420,140,C.niebla,'none',0,16)+texto(30,46,'Multiplicar',C.grafito,15.5,'start','font-weight="650"'));
  c+=op(t,A(66,102)+mat(104,110,'×',{t:24})+A(142,102,'Y')+va([176,102],[214,102],{T:'N',color:C.tinta,ra:0,rb:0,g:3.2}));
  const q=[[270,70],[366,70],[270,134],[366,134]];
  c+=op(t,fl(q[0],q[3],TP[0])+bo(q[0],TP[0])+bo(q[3],TP[0])+bo(q[1],pe?TP[1]:TP[0])+bo(q[2],pe?TP[2]:TP[0]));
  c+=op(p,rect(14,182,420,150,C.niebla,'none',0,16)+texto(30,206,'Pegar',C.grafito,15.5,'start','font-weight="650"')+A(66,266)+trazo('M82 236Q112 266 82 296',C.P,2.6,'none','stroke-dasharray="5 5"')+texto(148,240,'se pegan',C.Pt,15,'middle')+va([186,266],[224,266],{T:'N',color:C.tinta,ra:0,rb:0,g:3.2})+vuelve([318,290],90,{r:27,R:14,T:ar||la||pe?'S':'N',color:ar||la||pe?'':C.suave,g:ar||la?4.4:3})+(la?'':'')+bo([318,290],'S'));
  // Las dos cuentas.
  const cuenta=(y,a,b,ok,o,s1,s2)=>op(o,rect(446,y,222,ok?140:140,ok?C.Ss:C.Qs,'none',0,16)+fuerte(502,y+68,a,ok?C.St:C.Qt,36)+fuerte(557,y+64,ok?'=':'≠',C.grafito,26)+fuerte(612,y+68,b,C.tinta,36)+texto(502,y+94,s1,C.grafito,14)+texto(612,y+94,s2,C.grafito,14)+(ok?si:no)(557,y+118,10));
  c+=cuenta(22,F.p,F.a*F.a,F.p===F.a*F.a,t,'en A × A',`${F.a} × ${F.a}`)+cuenta(187,F.l,F.c,F.l===F.c,p,'en el lazo','al pegar');
  return [lamina('',c,{w:680,h:352,desc:'Una flecha multiplicada por otra y una flecha con sus puntas pegadas, para probar un funtor'})];
 },
 lee({k}){return [`Contar vértices respeta los productos y los pegados. Es un <b>punto</b> del topos de las gráficas, el que solo ve vértices.`,`Contar flechas también respeta las dos cosas. Es el <b>otro punto</b>, el que solo ve flechas.`,`Al pegar las puntas de una flecha <b>aparece un lazo</b> que no venía de ningún lado. Los lazos no son un punto.`,`El producto de dos gráficas de un pedazo puede tener tres. Los pedazos <b>no respetan productos</b>, así que no son un punto.`][cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 15.3 Los puntos de un espacio ----------
// p: los puntos del espacio. s: los cerrados irreducibles, cada uno con los puntos de los que es la cerradura.
const ESP=[
 {n:'separado',p:['a','b','c'],s:[{t:'⦃a⦄',de:[0]},{t:'⦃b⦄',de:[1]},{t:'⦃c⦄',de:[2]}],d:'Tres puntos separados. Cada cerrado irreducible es un solo punto.'},
 {n:'Sierpiński',p:['a','b'],s:[{t:'⦃a⦄',de:[0]},{t:'⦃a, b⦄',de:[1]}],d:'El punto a está pegado a b, pero b no a a. La cerradura de b es todo el espacio.'},
 {n:'cofinito',p:['1','2','3'],mas:1,s:[{t:'⦃1⦄',de:[0]},{t:'⦃2⦄',de:[1]},{t:'⦃3⦄',de:[2]},{t:'X',de:[]}],d:'Una infinidad de puntos donde los cerrados son los conjuntos finitos y el total. El total es irreducible y no es la cerradura de nadie.'},
 {n:'dos indistinguibles',p:['a','b'],s:[{t:'⦃a, b⦄',de:[0,1]}],d:'Ningún abierto separa a los dos puntos. Sus cerraduras son la misma.'}];
export const sobrio=escena({
 tam:[660,352],
 controles:[elige('k','El espacio X',ESP.map(e=>e.n),'X')],
 inicio:{k:uno(0,4),t:0,q:0},libre:{t:1,q:1},ajuste:{k:uno(1,4),t:1,q:1},
 pasos:[{ms:1500,a:{t:1}},{ms:2000,a:{q:1}},{ms:2000,a:{k:()=>uno(1,4),q:u=>u}},{ms:2200,a:{k:()=>uno(2,4),q:u=>u}}],
 dibuja({k,t,q}){
  const E=ESP[cual(k)],n=E.p.length+(E.mas||0),m=E.s.length+(E.mas||0),Y=(i,N)=>158+(i-(N-1)/2)*(N>4?49:56),falta=E.s.some(s=>!s.de.length),doble=E.s.some(s=>s.de.length>1);let c='';
  c+=op(t,rect(40,30,170,256,C.Xs,C.X,2.2,40)+mat(125,20,'X',{t:24,color:C.Xt})+E.p.map((s,i)=>punto(125,Y(i,n),15,C.X,C.lamina,2.4)+mat(125,Y(i,n)+6,s,{t:19,color:C.sobre})).join('')+(E.mas?texto(125,Y(n-1,n)+4,'…',C.Xt,30):''));
  c+=op(q,rect(440,30,180,256,C.Rs,C.R,2.2,40)+texto(530,18,'los puntos del topos',C.Rt,15.5,'middle','font-weight="650"'));
  let y=0;const L=[];E.s.forEach((s,i)=>{if(E.mas&&!s.de.length)y++;L.push([s,Y(y,m)]);y++});
  c+=op(q,L.map(([s,z])=>{const nuevo=!s.de.length;return punto(530,z,20,nuevo?C.P:C.caja,nuevo?C.lamina:C.R,2.4)+mat(530,z+(s.t.length>5?6:6.5),s.t,{t:s.t.length>5?15.5:18,color:nuevo?C.sobre:C.tinta})}).join('')+(E.mas?texto(530,Y(m-2,m)+4,'…',C.Rt,30):''));
  c+=L.map(([s,z])=>s.de.map(i=>va([125,Y(i,n)],[530,z],{T:'S',ra:20,rb:25,g:3.2,u:fase(q,.25+i*.12,.65+i*.12)})).join('')).join('');
  c+=op(q,juicio(60,322,doble?0:1,'puntos distintos siguen distintos',{t:15.5})+juicio(372,322,falta?0:1,'todos vienen del espacio',{t:15.5}));
  return [lamina('',c,{w:660,h:352,desc:'Los puntos de un espacio y los cerrados irreducibles que les corresponden'})];
 },
 lee({k}){return ESP[cual(k)].d+[' <b>Es sobrio.</b>',' <b>Es sobrio.</b>',' El topos le <b>agrega un punto</b>.',' El topos <b>los confunde</b>.'][cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 15.4 Cierto en cada punto, falso en total ----------
const ALT=[0,.5,1,2],QX=i=>74+i*78,QY=h=>250-h*84;
export const localNoGlobal=escena({
 tam:[680,336],controles:[],sueltos:['h'],
 inicio:{h:[1,3,1,2],t:0,p:0,g:0},libre:{t:1,p:1,g:1},ajuste:{h:[1,3,2,1],t:1,p:1,g:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{p:1}},{ms:1500,a:{g:1}},{ms:1500,a:{h:()=>[1,3,1,0]}}],
 zonas:({h})=>veces(4,i=>({x:QX(i)-34,y:60,w:68,h:216,nombre:`f vale ${cifra(ALT[red(h[i])])} en el punto ${i+1}`,parche:{h:h.map((x,j)=>j===i?(red(x)+1)%4:x)},ms:380})),
 dibuja({h,t,p,g}){
  const a=h.map(x=>{const i=Math.floor(x+1e-6),j=Math.min(3,i+1);return mezcla(ALT[i],ALT[j],x-i)}),cero=a.some(x=>x<.02),un=a.some(x=>Math.abs(x-1)<.02);let c='';
  c+=op(t,[0,1,2].map(y=>linea([[34,QY(y)],[352,QY(y)]],y===1?C.Y:y?C.linea:C.X,y<2?2.4:1.4,'none',y===1?'stroke-dasharray="7 6"':'')+texto(22,QY(y)+5,y,y===1?C.Yt:y?C.grafito:C.Xt,16,'end')).join('')+mat(192,316,'X = ⦃1, 2, 3, 4⦄',{t:20}));
  c+=a.map((y,i)=>op(fase(t,i*.12,.5+i*.12),linea([[QX(i),QY(0)],[QX(i),QY(y)]],C.S,6)+punto(QX(i),QY(y),11,C.S,C.lamina,2.4))+op(p,(y>.02?punto(QX(i)-11,284,8,C.X,C.lamina,1.8):punto(QX(i)-11,284,6.5,'none',C.linea,2))+(Math.abs(y-1)>.02?punto(QX(i)+11,284,8,C.Y,C.lamina,1.8):punto(QX(i)+11,284,6.5,'none',C.linea,2)))).join('');
  c+=op(p,rect(390,34,276,84,C.Ss,'none',0,16)+si(414,62,11)+texto(434,67,'en cada punto',C.St,16.5,'start','font-weight="650"')+punto(414,96,7.5,C.X,C.lamina,1.6)+texto(428,101,'f ≠ 0',C.tinta,15.5,'start')+texto(488,101,'o',C.grafito,15.5)+punto(510,96,7.5,C.Y,C.lamina,1.6)+texto(524,101,'f ≠ 1',C.tinta,15.5,'start'));
  const fila=(y,T,ok,s)=>rect(390,y,276,48,ok?C[T+'s']:C.niebla,'none',0,13)+(ok?si:no)(414,y+24,11)+texto(434,y+29.5,s,ok?C[T+'t']:C.grafito,16,'start','font-weight="600"');
  c+=op(g,texto(390,152,'en todo X a la vez',C.grafito,15.5,'start')+fila(164,'X',!cero,'f es invertible')+fila(220,'Y',!un,'1 − f es invertible'));
  return [lamina('',c,{w:680,h:336,desc:'Una función en cuatro puntos, comparada con el cero y con el uno'})];
 },
 lee({h}){const a=h.map(x=>ALT[red(x)]),c=a.includes(0),u=a.includes(1);return c&&u?`${v('f')} se anula en un punto y vale 1 en otro. En cada punto ${v('f')} o 1 − ${v('f')} es invertible, pero <b>en total no lo es ninguna</b>.`:`En cada punto ${v('f')} o 1 − ${v('f')} es invertible, porque no puede valer 0 y 1 a la vez. ${!c&&!u?'Y aquí las dos lo son en total.':`Y en total todavía lo es ${c?`1 − ${v('f')}`:v('f')}.`}`},
 meta:({h})=>{const a=h.map(x=>ALT[red(x)]);return a.includes(0)&&a.includes(1)}
});

// ---------- 16.1 Un filtro en el muro ----------
const M6=[36,42,568,52],lista16=ps=>veces(16,n=>ps.includes(n)?1:0),enF=F=>TODAS.filter(n=>F[n]>.5);
const sube=F=>enF(F).every(n=>n===1||F[n>>1]>.5),comun=F=>enF(F).every(a=>enF(F).every(b=>enF(F).some(x=>parte(x,a)&&parte(x,b))));
export const filtro=escena({
 tam:[640,352],controles:[],sueltos:['F'],
 inicio:{F:lista16([]),t:0,j:0},libre:{t:1,j:1},ajuste:{F:lista16([1,2,3]),t:1,j:1},
 pasos:[{ms:1700,a:{t:1,F:lista16([1])},ventana:{t:[0,.6],F:[.6,.61]}},{ms:1600,a:{F:()=>lista16([1,2,5]),j:1}},{ms:1600,a:{F:()=>lista16([1,2,3])}},{ms:1600,a:{F:()=>lista16([1,10])}}],
 zonas:({F})=>TODAS.map(n=>{const [x,y,w,h]=lugarDe(n,M6);return {x,y,w,h,nombre:`Pieza ${n}, ${F[n]>.5?'escogida':'libre'}`,puesta:F[n]>.5,parche:{F:F.map((x,m)=>m===n?(x>.5?0:1):x)},ms:0}}),
 dibuja({F,t,j}){
  const s=enF(F),a=s.length>0,b=sube(F),d=comun(F),ok=a&&b&&d,mal=ok?0:!b?1:2,hueco=n=>!b&&!(F[n]>.5)&&s.some(m=>parte(m,n));
  let c=muro(M6,F,{t,T:ok?'S':'T',extra:n=>j>.5&&hueco(n)?{T:'Q',raya:true}:null})+mat(M6[0]+M6[2]/2,28,'X',{t:24});
  if(ok&&s.length){const n=Math.max(...s),[x,y,w,h]=lugarDe(n,M6);c+=op(t,va([x+w/2,y+h+30],[x+w/2,y+h+2],{T:'S',ra:0,rb:0,g:4})+(piso(n)<3?'':''))}
  c+=op(j,juicio(48,290,a?1:0,'no es vacío')+juicio(190,290,b?1:0,'si está una, están las que la contienen')+juicio(48,326,d?1:0,'cada dos tienen adentro una en común'));
  return [lamina('',c,{w:640,h:352,desc:'Un muro de piezas con algunas escogidas y las tres condiciones de un filtro'})];
 },
 lee({F}){const s=enF(F),b=sube(F),d=comun(F);return !s.length?'No hay ninguna pieza escogida.':b&&d?`Es un <b>filtro</b> de ${plural(s.length,'pieza','piezas')}. Cada una está dentro de la anterior, y se van acercando a un lugar.`:!b?'Falta una pieza que contiene a otra que sí está. Las marcadas en naranja tendrían que entrar.':'Hay dos piezas escogidas que no tienen adentro ninguna en común. No se acercan al mismo lugar.'},
 meta:({F})=>sube(F)&&comun(F)&&enF(F).length===4
});

// ---------- 16.2 Dar un morfismo es dar una tabla ----------
const AY=r=>44+r*52,AX=c=>232+c*62;
const tablaA=v=>veces(24,n=>v[n%6]===Math.floor(n/6)||(Array.isArray(v[n%6])&&v[n%6].includes(Math.floor(n/6)))?1:0);
const cuentaC=(s,c)=>veces(4,r=>s[6*r+c]>.5?1:0).reduce((a,b)=>a+b,0);
export const asigna=escena({
 tam:[640,346],controles:[],sueltos:['s'],
 inicio:{s:veces(24,()=>0),t:0,j:0},libre:{t:1,j:1},ajuste:{s:tablaA([0,0,[1,2],null,1,0]),t:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{s:tablaA([1,1,0,2,2,1])}},{ms:1600,a:{j:1}},{ms:1700,a:{s:()=>tablaA([1,[1,3],0,2,null,1])}}],
 zonas:({s})=>veces(24,n=>({x:AX(n%6),y:AY(Math.floor(n/6)),w:56,h:46,nombre:`El punto ${n%6+1} ${s[n]>.5?'está':'no está'} sobre la pieza ${Math.floor(n/6)+1}`,puesta:s[n]>.5,parche:{s:s.map((x,m)=>m===n?(x>.5?0:1):x)},ms:0})),
 dibuja({s,t,j}){
  const n=veces(6,c=>cuentaC(s,c)),pl=n.every(x=>x<2),cu=n.every(x=>x>0);let c='';
  c+=op(t,rect(20,AY(0),52,202,C.Ns,C.N,2.2,8)+mat(46,AY(0)+108,'X',{t:24})+veces(2,i=>rect(76,AY(2*i),52,98,C.Ns,C.N,2.2,8)).join('')+veces(4,r=>rect(132,AY(r),52,46,C.Ns,C.N,2.2,8)).join(''));
  c+=op(t,veces(6,k=>mat(AX(k)+28,30,`y_${k+1}`,{t:20,color:j>.5&&n[k]!==1?C.Qt:C.tinta})).join('')+veces(4,r=>linea([[186,AY(r)+23],[226,AY(r)+23]],C.linea,2,'none','stroke-dasharray="4 5"')).join(''));
  c+=veces(24,m=>{const k=m%6,on=s[m]>.5,T=j>.5&&n[k]>1?'Q':'S';return op(fase(t,.2+k*.05,.6+k*.05),rect(AX(k),AY(Math.floor(m/6)),56,46,on?C[T+'s']:C.caja,on?C[T]:C.linea,on?2.6:1.5,9)+(on?punto(AX(k)+28,AY(Math.floor(m/6))+23,9,C[T],C.lamina,2):''))}).join('');
  c+=op(j,juicio(40,284,pl?1:0,'plano: nadie está en dos piezas ajenas')+juicio(40,320,cu?1:0,'cubre: todos están en alguna')+(pl&&cu?fuerte(520,306,'es una función Y → X',C.St,16.5):''));
  return [lamina('',c,{w:640,h:346,desc:'Una tabla que dice qué puntos de Y quedan sobre cada pieza de X'})];
 },
 lee({s}){const n=veces(6,c=>cuentaC(s,c)),d=n.filter(x=>x>1).length,z=n.filter(x=>!x).length,u=veces(4,r=>s.slice(6*r,6*r+6).some(x=>x>.5)).filter(Boolean).length;return d||z?`${d?`${plural(d,'punto está','puntos están')} en dos piezas que no se tocan. `:''}${z?`${plural(z,'punto no está','puntos no están')} en ninguna. `:''}Todavía no define un morfismo.`:`Cada ${v('y')} está en una sola pieza. Esta tabla <b>define un morfismo</b>, y llega a ${plural(u,'pieza','piezas')}.`},
 meta:({s})=>veces(6,c=>cuentaC(s,c)).every(x=>x===1)&&veces(4,r=>s.slice(6*r,6*r+6).some(x=>x>.5)).every(Boolean)
});

// ---------- 16.3 Bajar por mitades ----------
const BX=40,BW=560,BY=k=>34+k*50;
export const bajar=escena({
 tam:[640,366],
 controles:[elige('j','Topología',['trivial','las mitades cubren'],'P'),elige('i','El camino',['se detiene','sigue siempre'],'S')],sueltos:['c'],
 inicio:{j:[1,0],i:[1,0],c:5,t:0,q:0},libre:{t:1,q:1},ajuste:{j:[0,1],i:[1,0],c:3,t:1,q:1},
 pasos:[{ms:2200,a:{t:1}},{ms:1500,a:{q:1,c:()=>12}},{ms:1700,a:{j:()=>[0,1]}},{ms:1900,a:{i:()=>[0,1]}}],
 zonas:({c})=>veces(4,k=>veces(2<<k,m=>({x:BX+m*BW/(2<<k),y:BY(k+1),w:BW/(2<<k),h:44,nombre:`Pieza ${m+1} de ${2<<k}`,puesta:red(c)>>(3-k)===m,parche:{c:(m<<(3-k))|(red(c)&((1<<(3-k))-1))},ms:0}))).flat(),
 dibuja({j,i,c:K,t,q}){
  const c0=red(K),J=cual(j),S=cual(i),ok=J===0||S===1;let c='';
  c+=veces(5,k=>veces(1<<k,m=>{const on=c0>>(4-k)===m,w=BW/(1<<k),a=fase(t,k*.12,.3+k*.12);return op(on?a:a*.9,rect(BX+m*w+1.5,BY(k)+1,w-3,42,on?(ok?C.Ss:C.Qs):C.caja,on?(ok?C.S:C.Q):C.linea,on?2.6:1.3,k>3?5:8)+(k&&on&&w>60?texto(BX+m*w+w/2,BY(k)+28,m%2?'1':'0',ok?C.St:C.Qt,17,'middle','font-weight="650"'):''))}).join('')).join('');
  const x=BX+(c0+.5)*BW/16;
  c+=op(fase(t,.8,1),S?veces(3,m=>punto(x,BY(5)+4+m*11,2.8,C[ok?'S':'Q'])).join(''):linea([[x-12,BY(5)+3],[x+12,BY(5)+3]],C[ok?'S':'Q'],4.5));
  c+=op(t,linea([[BX,326],[BX+BW,326]],C.suave,2)+[[0,'0'],[.5,'1/2'],[2/3,'2/3'],[1,'1']].map(([u,s])=>linea([[BX+BW*u,320],[BX+BW*u,332]],u>.6&&u<.7?C.P:C.suave,u>.6&&u<.7?4:2)+texto(BX+BW*u,354,s,u>.6&&u<.7?C.Pt:C.grafito,15.5)).join(''));
  if(S&&ok)c+=op(q,punto(x,326,8,C.S,C.lamina,2.2));
  return [lamina('',c,{w:640,h:366,desc:'Un camino que en cada paso escoge una de las dos mitades de un intervalo'})];
 },
 lee({j,i,c}){const J=cual(j),S=cual(i),b=[3,2,1,0].map(k=>(red(c)>>k)&1).join('');return J===0?`El camino es 0.${b}${S?'…':''}. Con la topología trivial <b>todo camino es un punto</b>, se detenga o no.`:S?`El camino es 0.${b}… y nunca se detiene. Siempre hay una mitad más, así que <b>es un punto</b>.`:`El camino se detiene en una pieza. Como sus mitades la cubren, tendría que estar alguna de las dos. <b>No es un punto</b>.`},
 meta:({j,i,c})=>cual(j)===1&&cual(i)===1&&red(c)===10
});
