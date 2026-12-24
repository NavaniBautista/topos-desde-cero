// Cuentas y dibujos que comparten varias escenas.
import {C,mat,punto,op,entre,fase,veces} from '../dibujo.js';
import {va} from '../flechas.js';

export const mcd=(a,b)=>b?mcd(b,a%b):a;
export const mcm=(a,b)=>a*b/mcd(a,b);
export const divisores=n=>veces(n,i=>i+1).filter(d=>n%d===0);
// Primos de n con su exponente: 12 → [[2,2],[3,1]].
export function primos(n){const v=[];for(let p=2;p*p<=n;p++){let e=0;while(n%p===0){n/=p;e++}if(e)v.push([p,e])}if(n>1)v.push([n,1]);return v}
const SUBE=['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
export const factores=n=>n===1?'1':primos(n).map(([p,e])=>p+(e>1?SUBE[e]:'')).join('·');
// Un color por primo: en el dibujo, cada primo es una dirección.
export const TPRIMO=p=>({2:'X',3:'Y',5:'T',7:'S',11:'R',13:'Z'})[p]||'P';
const RUMBO=[[1,-.28],[-.62,-.5],[0,-1.15]];
// El dibujo de los divisores de n dentro de una caja: [{d,p:[x,y]}], y las flechas inmediatas [i,j,primo].
export function reticula(n,[x,y,w,h],{lmax=98,rumbo=RUMBO}={}){
 const ps=primos(n),ds=divisores(n),k=ps.length;
 const R=k===1?[[0,-1]]:k===2?[[-.85,-.75],[.85,-.75]]:rumbo;
 const crudo=ds.map(d=>{let u=[0,0];ps.forEach(([p],i)=>{let e=0,q=d;while(q%p===0){q/=p;e++}u=[u[0]+e*R[i][0],u[1]+e*R[i][1]]});return u});
 const xs=crudo.map(c=>c[0]),ys=crudo.map(c=>c[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 const l=Math.min(lmax,b>a?w/(b-a):1e9,d>c?h/(d-c):1e9),cx=x+w/2-l*(a+b)/2,cy=y+h/2-l*(c+d)/2;
 const nodos=ds.map((q,i)=>({d:q,p:[cx+l*crudo[i][0],cy+l*crudo[i][1]]})),flechas=[];
 ds.forEach((q,i)=>ps.forEach(([p])=>{const j=ds.indexOf(q*p);if(j>=0)flechas.push([i,j,p])}));
 return {nodos,flechas,primos:ps};
}
export const bolita=(p,s,{T='',o=1,r=17,t=17,brillo=0,color}={})=>op(o,(brillo>.01?op(brillo*.45,punto(p[0],p[1],r+7,T?C[T]:C.suave)):'')+punto(p[0],p[1],r,T?C[T+'s']:C.caja,T?C[T]:C.suave,T?2.4:1.7)+mat(p[0],p[1]+t*.34,s,{t,color:color||(T?C[T+'t']:C.tinta)}));
// Dibuja una retícula de divisores. t la hace aparecer de abajo hacia arriba.
export function pintaReticula(R,{t=1,r=17,g=2.6,T=()=>'',o=()=>1,of=()=>1,brillo=()=>0,tam=17}={}){
 const n=R.nodos.length,sale=i=>fase(t,i/n*.75,i/n*.75+.25);
 return R.flechas.map(([i,j,p])=>{const u=Math.min(sale(i),fase(t,j/n*.75,j/n*.75+.25));return va(R.nodos[i].p,R.nodos[j].p,{T:TPRIMO(p),ra:r+3,rb:r+4,g,u:u||0,o:of(i,j)})}).join('')
  +R.nodos.map((q,i)=>bolita(q.p,String(q.d),{o:sale(i)*o(i),r,t:tam,T:T(i),brillo:brillo(i)})).join('');
}
// Un corazón, para decir que a alguien le gusta algo.
export const corazon=(x,y,s,color,o=1)=>op(o,`<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-13 0-11-10-5-10C-2-10 0-8 0-6C0-8 2-10 5-10C11-10 13 0 0 9z" fill="${color}"/>`);
export const mod=(a,n)=>((a%n)+n)%n;
export const plural=(n,uno,varios)=>n===1?'1 '+uno:n+' '+varios;
