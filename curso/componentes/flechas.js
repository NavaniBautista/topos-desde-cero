// Objetos, flechas y conjuntos: las piezas con las que se dibuja una categoría.
import {C,n2,entre,mezcla,fase,op,punto,rect,trazo,linea,texto,fuerte,mat,curva,lazoDe,sobre,tramo,punta,ficha,veces,medido,anchoMat} from './dibujo.js';

export const enGrados=(x,y,r,g)=>[x+r*Math.cos(g*Math.PI/180),y-r*Math.sin(g*Math.PI/180)];
// n puntos en círculo, empezando arriba y hacia la derecha.
export const ronda=(n,x,y,r,g0=90)=>veces(n,i=>enGrados(x,y,r,g0-360*i/n));

// Pinta una flecha sobre un camino ya medido.
function pinta(P,{T='X',n='',lado=1,u=1,g=2.8,guion=false,mono=false,epi=false,o=1,t=21,sep=14,pos=.5,tenue=0,ficha:v,uf=0,color,colorT,halo=true,brillo=0,cabeza,ligera=0}={}){
 if(o<=.004||(u<=0&&!tenue))return '';
 const col=color||C[T],k=cabeza??(4.6+g*2.7),raya=guion?`stroke-dasharray="${n2(g*2.6)} ${n2(g*2.3)}"`:'';
 const una=(w,q)=>{
  if(w<=0)return '';
  const [x,y,a]=sobre(P,w),atras=k*.62/P.largo,fin=Math.max(0,w-atras*(epi?1.9:1));
  let s=linea(tramo(P,0,fin),q,g,'none',raya)+punta(x,y,a,q,k);
  if(epi){const [X,Y,A]=sobre(P,Math.max(0,w-atras*1.05));s+=punta(X,Y,A,q,k)}
  if(mono){const [X,Y,A]=sobre(P,0),z=(d,h)=>[X+d*Math.cos(A)-h*Math.sin(A),Y+d*Math.sin(A)+h*Math.cos(A)];s+=linea([z(-k*.5,-k*.42),[X,Y],z(-k*.5,k*.42)],q,g)}
  return s;
 };
 let s=(brillo>.01?op(brillo*.3,linea(tramo(P,0,1),col,g+9)):'')+(tenue&&u<1?op(tenue,una(1,col)):'')+una(entre(u),col);
 if(n){
  const [x,y,a]=sobre(P,pos),nx=Math.sin(a)*lado,ny=-Math.cos(a)*lado,c=Math.abs(nx)>.62,q=entre((u-pos*.8)/.2);
  s+=op(tenue&&u<1?Math.max(tenue*1.6,q):q,mat(x+nx*(c?sep*.8:sep*.55),y+ny*(c?sep*.4:sep)+t*(.3+(c?0:ny>0?.22:-.02)),n,{color:colorT||C[T+'t'],t,ancla:c?(nx>0?'start':'end'):'middle',halo}));
 }
 if(v!==undefined&&uf>0&&uf<1){const [x,y]=sobre(P,uf);s+=op(.3,linea(tramo(P,Math.max(0,uf-60/P.largo),uf),col,g+7))+ficha(x,y,v,T,{t:Math.min(16,t*.76),e:Math.min(1,.55+5*uf,.55+5*(1-uf))})}
 return op(o,s);
}
// La flecha n: a → b. c curva la flecha hacia la izquierda de quien camina.
export const va=(a,b,{c=0,ra=20,rb=20,...q}={})=>pinta(curva(a,b,c,ra,rb),q);
// Una flecha que sale de p y regresa a p.
export const vuelve=(p,ang,{r=22,R=20,...q}={})=>pinta(lazoDe(p,ang,r,R),{sep:13,...q});
export const via=(a,b,{c=0,ra=20,rb=20}={})=>curva(a,b,c,ra,rb);
export const viaLazo=(p,ang,{r=22,R=20}={})=>lazoDe(p,ang,r,R);
export const porCamino=(ps,q)=>pinta(medido(ps),q);

// Un objeto: su letra dentro de un círculo. T lo enciende con el color de un papel.
export function obj(p,n,{T='',o=1,t=22,r=17,brillo=0,color,sub,e=1,fondo=true}={}){
 const [x,y]=p,w=Math.max(r,anchoMat(n,t)/2+7);
 const forma=(q,f,s,g)=>w>r+2?rect(x-w-q,y-r-q,2*(w+q),2*(r+q),f,s,g,r+q):punto(x,y,r+q,f,s,g);
 return op(o,(brillo>.01?op(brillo*.55,forma(6,T?C[T]:C.suave,'none',0)):'')+(fondo?forma(0,T?C[T+'s']:C.caja,T?C[T]:C.linea,T?2.2:1.6):'')+mat(x,y+t*.33,n,{color:color||(T?C[T+'t']:C.tinta),t})+(sub?texto(x,y+r+17,sub,C.grafito,14):''));
}
// Una 2-celda: flecha doble de p a q.
export function doble(p,q,{T='T',n='',u=1,g=2.4,lado=1,t=21,sep=16,o=1,ancho:w=5.5}={}){
 if(u<=0||o<=.004)return '';
 const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,f=L*entre(u),k=13,h=w/2,col=C[T];
 const z=(d,s)=>[p[0]+ux*d-uy*s,p[1]+uy*d+ux*s],fin=Math.max(0,f-k*.55);
 const m=z(L/2,-lado*sep),c=Math.abs(uy)>.6;
 return op(o,linea([z(0,-h),z(fin,-h)],col,g)+linea([z(0,h),z(fin,h)],col,g)+linea([z(f-k,-k*.62),z(f,0),z(f-k,k*.62)],col,g)
  +(n?op(entre((u-.4)/.3),mat(m[0]+(c?0:0),m[1]+t*.33,n,{color:C[T+'t'],t,ancla:c?((-lado*-uy)*1>0?'start':'end'):'middle',halo:true})):''));
}
// La esquina de un cuadrado cartesiano. sx, sy dicen hacia dónde abre.
export const esquina=(x,y,{s=18,sx=1,sy=1,T='N',o=1,g=2.4}={})=>op(o,linea([[x+sx*s,y],[x+sx*s,y+sy*s],[x,y+sy*s]],C[T],g));

// Un conjunto: una bolsa con su nombre arriba.
export function bolsa(x,y,w,h,{n='',T='N',o=1,t=22,r,brillo=0,guion=false}={}){
 const q=r??Math.min(w,h)*.34;
 return op(o,(brillo>.01?op(brillo*.35,rect(x-6,y-6,w+12,h+12,C[T],'none',0,q+6)):'')+rect(x,y,w,h,C[T+'s'],C[T],2,q,guion?'stroke-dasharray="7 6"':'')+(n?mat(x+w/2,y-10,n,{color:C[T+'t'],t}):''));
}
// Un elemento: punto con letrero. pos: i, d, a (arriba), b (abajo) o c (dentro de una ficha).
export function elem(p,n='',{T='N',r=7,o=1,pos='d',t=17,brillo=0,texto:llano=false,color}={}){
 const [x,y]=p,col=color||C[T];
 if(pos==='c')return op(o,(brillo>.01?op(brillo*.3,punto(x,y,r+7,col)):'')+punto(x,y,r,C.caja,col,2.2)+(llano?fuerte(x,y+t*.35,n,C[T+'t'],t):mat(x,y+t*.33,n,{t,color:C[T+'t']})));
 const d=r+8,[X,Y,a]=pos==='i'?[x-d,y+t*.34,'end']:pos==='a'?[x,y-d,'middle']:pos==='b'?[x,y+d+t*.62,'middle']:[x+d,y+t*.34,'start'];
 return op(o,(brillo>.01?op(brillo*.3,punto(x,y,r+7,col)):'')+punto(x,y,r,col,C.lamina,1.5)+(n===''?'':llano?texto(X,Y,n,C.tinta,t,a):mat(X,Y,n,{t,ancla:a})));
}
// A dónde manda una función a un elemento.
export const hilo=(a,b,{T='X',ra=11,rb=12,g=2.2,c=0,...q}={})=>va(a,b,{T,ra,rb,g,c,cabeza:9.5,...q});

// Una tabla de cuadros de color. f(i,j) da {T, n} o un color directo.
export function cuadros(x,y,l,n,m,f,{sep=3,r=6,t=17}={}){
 let s='';
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const c=f(i,j);if(!c)continue;const X=x+j*l,Y=y+i*l;
  s+=op(c.o??1,rect(X+sep/2,Y+sep/2,l-sep,l-sep,c.f||C[(c.T||'N')+'s'],c.s||C[c.T||'N'],c.g??1.4,r)+(c.n!==undefined?(c.mat?mat(X+l/2,Y+l/2+t*.33,c.n,{t,color:c.color||C[(c.T||'N')+'t']}):fuerte(X+l/2,Y+l/2+t*.35,c.n,c.color||C[(c.T||'N')+'t'],t)):''))}
 return s;
}
// Una figura humana sencilla.
export const persona=(x,y,{color=C.tinta,e=1,o=1}={})=>op(o,`<g transform="translate(${n2(x)} ${n2(y)}) scale(${e})">${punto(0,-13,8.5,color)}${trazo('M-15 16v-4a12 12 0 0 1 12-12h6a12 12 0 0 1 12 12v4z',color,1,color)}</g>`);
