// Capítulo 1. Grupos, acciones, órbitas y funciones equivariantes.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,veces,junta,n2,uno,si,no,v,xml,mover,sale,entre} from '../dibujo.js';
import {va,vuelve,ronda,enGrados,bolsa,porCamino} from '../flechas.js';
import {escena} from '../guion.js';
import {mod,plural} from './comun.js';

// ---------- 1.1 Los ocho movimientos del cuadrado ----------
// Una matriz por movimiento: r gira un cuarto de vuelta y s cambia izquierda por derecha.
const por=(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3]];
const GIRO=[0,-1,1,0],ESPEJO=[-1,0,0,1],GIROS=[[1,0,0,1],GIRO,por(GIRO,GIRO),por(GIRO,por(GIRO,GIRO))];
const MOV=[...GIROS,...GIROS.map(g=>por(g,ESPEJO))],NOMBRE=['e','r','r^2','r^3','s','rs','r^2s','r^3s'],HTML=['<i>e</i>','<i>r</i>','<i>r</i>²','<i>r</i>³','<i>s</i>','<i>rs</i>','<i>r</i>²<i>s</i>','<i>r</i>³<i>s</i>'];
const cualMov=m=>MOV.findIndex(q=>q.every((x,i)=>x===m[i])),luego=(g,h)=>cualMov(por(MOV[h],MOV[g]));
// El movimiento a medio camino: un giro gira y un espejo se voltea sobre su eje.
function medio(k,t){
 const m=MOV[k];if(k<4){const a=k*Math.PI/2*t;return [Math.cos(a),-Math.sin(a),Math.sin(a),Math.cos(a)]}
 const e=Math.atan2(m[2],m[0])/2,c=Math.cos(e),s=Math.sin(e),z=Math.cos(Math.PI*t);return [c*c+s*s*z,c*s*(1-z),c*s*(1-z),s*s+c*c*z];
}
const ESQ=[[-1,1,'X'],[1,1,'Y'],[1,-1,'P'],[-1,-1,'S']];
function carton(x,y,m,{l=40,o=1}={}){
 const q=(a,b)=>[x+l*(m[0]*a+m[1]*b),y-l*(m[2]*a+m[3]*b)],p=ESQ.map(([a,b])=>q(a,b));
 return op(o,rect(x-l-13,y-l-13,2*l+26,2*l+26,C.niebla,'none',0,10)+linea(p,C.tinta,3,C.caja)+linea([q(-.42,-.5),q(-.42,.5),q(.42,.5)],C.suave,5)+linea([q(-.42,.05),q(.22,.05)],C.suave,5)+p.map((z,i)=>punto(z[0],z[1],9,C[ESQ[i][2]],C.lamina,2)).join(''));
}
export const cuadrado=escena({
 tam:[640,372],
 controles:[elige('g','Primero',HTML,'X'),elige('h','Después',HTML,'Y')],
 inicio:{g:uno(1,8),h:uno(4,8),t:0,u:0,k:0,d:0},libre:{t:1,u:1,k:1,d:1},ajuste:{g:uno(1,8),h:uno(4,8),t:1,u:1,k:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{u:1}},{ms:1500,a:{k:1}},{ms:2200,a:{d:1}}],
 dibuja({g,h,t,u,k,d}){
  const a=cual(g),b=cual(h),X=[92,320,548],y1=118,y2=284,ab=luego(a,b),ba=luego(b,a),f={ra:62,rb:62,g:3.4,t:24};
  const fila=(y,p,q,Tp,Tq,np,nq,t1,t2)=>carton(X[0],y,MOV[0])+op(fase(t1,0,.15),carton(X[1],y,medio(p,t1)))+op(fase(t2,0,.15),carton(X[2],y,t2>=1?MOV[luego(p,q)]:por(medio(q,t2),MOV[p])))
   +va([X[0],y],[X[1],y],{...f,T:Tp,n:np,u:fase(t1,0,.5)})+va([X[1],y],[X[2],y],{...f,T:Tq,n:nq,u:fase(t2,0,.5)});
  let c=fila(y1,a,b,'X','Y',NOMBRE[a],NOMBRE[b],t,u)+op(entre(d*3),fila(y2,b,a,'Y','X',NOMBRE[b],NOMBRE[a],fase(d,0,.55),fase(d,.4,1)));
  c+=va([X[0]+20,y1-38],[X[2]-20,y1-38],{T:'R',c:46,ra:16,rb:16,g:3.4,u:k,n:NOMBRE[ab],t:25,sep:15});
  const ig=ab===ba;
  c+=op(fase(d,.8,1),rect(602,184,34,34,C[ig?'Ss':'Qs'],'none',0,17)+(ig?mat(619,209,'=',{t:28,color:C.St}):mat(619,209,'≠',{t:28,color:C.Qt})));
  return [lamina('',c,{w:640,h:372,desc:'Un cuadrado de cartón después de uno y de dos movimientos'})];
 },
 lee({g,h}){const a=cual(g),b=cual(h),ab=luego(a,b),ba=luego(b,a);return `Primero ${HTML[a]} y después ${HTML[b]} da <b>${HTML[ab]}</b>. Al revés da <b>${HTML[ba]}</b>. ${ab===ba?'Aquí el orden no importa.':'El orden importa.'}`},
 meta:({g,h})=>{const a=cual(g),b=cual(h);return a>0&&b>0&&a!==b&&luego(a,b)===luego(b,a)}
});

// ---------- 1.2 Collares ----------
const bit=(c,i)=>c>>i&1,girado=(c,k)=>veces(4,i=>bit(c,mod(i-k,4))<<i).reduce((a,b)=>a|b,0);
const orbita=c=>[...new Set(veces(4,k=>girado(c,k)))],queda=c=>veces(4,i=>i).filter(k=>girado(c,k)===c);
const GRUPOS=[[1,2,4,8],[3,6,12,9],[7,14,13,11],[5,10],[0],[15]];
const LUGAR=new Map();
GRUPOS.slice(0,3).forEach((g,j)=>g.forEach((c,i)=>LUGAR.set(c,[58+i*72,84+j*100])));LUGAR.set(5,[376,84]);LUGAR.set(10,[376,184]);LUGAR.set(0,[376,284]);LUGAR.set(15,[448,284]);
const SUELTO=veces(16,c=>[58+c%4*96+(c>>3?0:0),70+(c>>2)*76]);
function collar(x,y,c,{r=17,b=7.5,giro=0,o=1}={}){return op(o,punto(x,y,r,'none',C.linea,2.4)+veces(4,i=>{const p=enGrados(x,y,r,90-90*i-giro);return punto(p[0],p[1],b,bit(c,i)?C.Y:C.caja,C.Yt,1.8)}).join(''))}
export const collares=escena({
 tam:[640,372],
 controles:[],sueltos:['s'],
 inicio:{s:1,j:0,b:0,g:0,f:0},libre:{j:1,b:1,g:0,f:1},ajuste:{s:3,j:1,b:1,g:0,f:1},
 pasos:[{ms:900,a:{j:0}},{ms:3000,a:{g:4}},{ms:1900,a:{j:1,b:1},ventana:{j:[0,.7],b:[.5,1]}},{ms:1700,a:{s:()=>5,g:()=>0,f:1},ventana:{f:[.3,1]}}],
 zonas:({j})=>j<.99?[]:veces(16,c=>({x:LUGAR.get(c)[0],y:LUGAR.get(c)[1],r:31,nombre:`Collar ${c+1}, con ${plural([0,1,2,3].filter(i=>bit(c,i)).length,'cuenta turquesa','cuentas turquesa')}`,parche:{s:c},ms:0})),
 dibuja({s,j,b,g,f}){
  const S=Math.round(s),mia=orbita(S),fija=queda(S),en=c=>{const p=SUELTO[c],q=LUGAR.get(c);return [mezcla(p[0],q[0],j),mezcla(p[1],q[1],j)]};
  let c='';
  c+=op(b,GRUPOS.map(z=>{const p=z.map(q=>LUGAR.get(q)),x0=Math.min(...p.map(q=>q[0]))-33,x1=Math.max(...p.map(q=>q[0]))+33,y0=Math.min(...p.map(q=>q[1]))-36,y1=Math.max(...p.map(q=>q[1]))+36,es=z.includes(S);return rect(x0,y0,x1-x0,y1-y0,es?C.Ss:C.niebla,es?C.S:'none',es?2.6:0,20)}).join(''));
  c+=veces(16,q=>{const p=en(q),mio=q===S;return (mio&&b>.5?punto(p[0],p[1],29,'none',C.S,3):'')+collar(p[0],p[1],q,{o:b>.5||mia.includes(girado(S,Math.round(g)))&&false?1:g>.01&&!mia.slice(0,Math.floor(g)+1).includes(q)?.35:1})}).join('');
  const x=562;
  c+=rect(496,36,132,300,C.caja,C.linea,1.6,16)+collar(x,102,S,{r:38,b:14,giro:90*g});
  c+=op(f,texto(x,176,'giros que lo dejan',C.grafito,14.5)+texto(x,194,'igual que estaba',C.grafito,14.5)+veces(4,k=>{const y=222+k*25,ok=fija.includes(k);return mat(x-24,y+6,NOMBRE[k],{t:20,ancla:'middle',color:ok?C.St:C.suave})+(ok?si(x+20,y,9):no(x+20,y,9))}).join(''));
  return [lamina('',c,{w:640,h:372,desc:'Los dieciséis collares de cuatro cuentas y dos colores, separados en órbitas'})];
 },
 lee({s}){const S=Math.round(s),a=orbita(S).length,b=queda(S).length;return `La órbita tiene ${plural(a,'collar','collares')} y ${b===1?'solo un giro lo deja':b+' giros lo dejan'} igual. ${a} × ${b} = <b>4</b>, que es el tamaño del grupo.`},
 meta:({s})=>orbita(Math.round(s)).length===2
});

// ---------- 1.3 Funciones equivariantes ----------
const TAM=[1,2,3,6];
export const equivariante=escena({
 tam:[640,372],
 controles:[elige('n','Cuentas de arriba',TAM.map(String),'X'),elige('m','Cuentas de abajo',TAM.map(String),'S'),elige('k','La cuenta 0 va a la',['0','1','2'],'P')],
 inicio:{n:uno(3,4),m:uno(2,4),k:uno(1,3),t:0,g:0,q:0},libre:{t:1,q:1,g:0},ajuste:{n:uno(3,4),m:uno(1,4),k:uno(1,3),t:1,q:1},
 pasos:[{ms:1500,a:{t:.15}},{ms:3000,a:{t:1}},{ms:1500,a:{q:1}},{ms:2200,a:{n:uno(1,4),t:u=>u,q:u=>u}}],
 accion:{nombre:'Girar los dos',clave:'g',ms:4200,de:0,hasta:6},
 dibuja({n,m,k,t,g,q}){
  const A=TAM[cual(n)],B=TAM[cual(m)],K=cual(k)%B,ok=A%B===0,o=[232,96],w=[232,292],RX=150,ry=44;
  // Dos anillos vistos de lado. Un paso del grupo los gira a los dos.
  const en=(c,n,f)=>i=>{const z=(360*(i+g)/n+f)*Math.PI/180;return [c[0]+(n===1?0:RX*Math.sin(z)),c[1]+(n===1?ry:ry*Math.cos(z))]},pa=en(o,A,15),pb=en(w,B,-15);
  const aro=([x,y],T)=>`<ellipse cx="${x}" cy="${y}" rx="${RX}" ry="${ry}" fill="${C[T+'s']}" fill-opacity=".6" stroke="${C[T]}" stroke-width="2"/>`;
  let c=aro(w,'S')+aro(o,'X');
  // Cada cuenta de arriba sigue a la cero. Si al cerrar la vuelta no coincide, sobran flechas.
  const vueltas=ok?A:A*B/((a,b)=>{while(b)[a,b]=[b,a%b];return a})(A,B);
  c+=veces(vueltas,i=>{const malo=i>=A,u=i?fase(t,.16+(i-1)/Math.max(1,vueltas-1)*.66,.34+(i-1)/Math.max(1,vueltas-1)*.66):fase(t,0,.15);return va(pa(i%A),pb((K+i)%B),{T:i===0?'P':malo?'Q':'R',ra:15,rb:16,g:i===0?3.6:2.6,u,guion:malo,cabeza:11})}).join('');
  c+=veces(A,i=>{const p=pa(i);return punto(p[0],p[1],14,C.X,C.lamina,2.4)+fuerte(p[0],p[1]+5.4,i,C.sobre,15)}).join('')+veces(B,i=>{const p=pb(i);return punto(p[0],p[1],14,C.S,C.lamina,2.4)+fuerte(p[0],p[1]+5.4,i,C.sobre,15)}).join('');
  c+=mat(36,102,'G/H',{t:25,color:C.Xt})+mat(36,298,'X',{t:25,color:C.St});
  const x=520;
  c+=op(q,rect(434,92,192,188,ok?C.Ss:C.Qs,'none',0,16)+(ok?fuerte(x+10,166,String(B),C.St,54)+texto(x+10,200,B===1?'función que respeta':'funciones que respetan',C.grafito,15.5)+texto(x+10,220,'el giro',C.grafito,15.5):fuerte(x+10,156,'0',C.Qt,54)+texto(x+10,190,`tras ${A===1?'un giro':A+' giros'} la cuenta 0`,C.grafito,15)+texto(x+10,210,'regresa a su lugar,',C.grafito,15)+texto(x+10,230,'pero su pareja no',C.grafito,15)));
  return [lamina('',c,{w:640,h:372,desc:`Un anillo de ${A} cuentas sobre otro de ${B}`})];
 },
 lee({n,m,k}){const A=TAM[cual(n)],B=TAM[cual(m)],K=cual(k)%B;return A%B===0?`La cuenta 0 va a la ${K} y las demás la siguen: la cuenta ${v('i')} va a la ${B===1?'única que hay':`${v('i')} + ${K}, contando de ${B} en ${B}`}. Hay <b>${B}</b>, una por cada lugar donde poner la 0.`:`Después de ${A===1?'un giro':A+' giros'} la cuenta 0 está otra vez en su lugar, y su pareja también tendría que estarlo. Pero ${B} no divide a ${A}. <b>No hay ninguna.</b>`},
 meta:({n,m})=>TAM[cual(n)]===6&&TAM[cual(m)]===3
});
