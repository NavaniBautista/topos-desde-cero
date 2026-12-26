// Diagramas fijos para las definiciones y las demostraciones, con las mismas flechas y colores de las figuras.
//   ^ qué muestra | a 0 0, b 1 0, v:a×b 0 1 | a>b f X, a>v k S - c24, a>a 1_a P lazo90
// Un objeto es su nombre y su lugar, columna y renglón. Con «id:letrero» se puede repetir un letrero.
// Una flecha es de>a, su letrero (un punto si no lleva) y, si hacen falta, su color y estas señas. Sin color, un funtor va en rojo, una transformación natural en morado y lo demás en azul.
//   -  punteada    c24  curva hacia la izquierda de quien camina    o  letrero del otro lado
//   mono, epi      lazo90  lazo hacia arriba    p.3  letrero al 30 % del camino    mapsto  con barra en la cola
// «esquina v 1 1» pone la marca de un pullback junto a v, hacia la derecha y hacia abajo.
import {C,conPaleta,anchoMat,mat,n2,xml,linea,sobre,queEs,letras} from './componentes/dibujo.js';
import {va,vuelve,via,viaLazo,esquina} from './componentes/flechas.js';

const COL=116,REN=88,LETRA=22,ROTULO=19;
// Las griegas son más anchas que las demás.
const mide=(s,t)=>anchoMat(s,t)+(s.match(/[αφωψ]/g)||[]).length*t*.12;
// Los colores salen de la hoja de estilo, así el diagrama cambia solo con el modo noche.
const TEMA=Object.fromEntries(Object.keys(C).map(k=>[k,`var(--${{caja:'papel',borde:'tinta',sobre:'papel'}[k]||k})`]));

export function diagrama(desc,objetos,flechas,tipos){
 letras(tipos);
 const falla=x=>{throw Error('Revisa el diagrama «'+desc+'»: '+x)};
 const obj={},partes=s=>s.split(/,\s+/).map(x=>x.trim()).filter(Boolean);
 for(const o of partes(objetos)){
  const [n,x,y,T='']=o.split(/\s+/),k=n.indexOf(':');if(isNaN(+x)||isNaN(+y)||T&&!C[T])falla(o);
  const id=k>0?n.slice(0,k):n,s=(k>0?n.slice(k+1):n).replaceAll('~',' ').replace(/F(?=[bhkl])/g,'F\u200a');if(obj[id])falla('se repite '+id);
  obj[id]={p:[+x*COL,+y*REN],s,T,w:Math.max(mide(s,LETRA)/2,6)};
 }
 const caja=[Infinity,Infinity,-Infinity,-Infinity],cabe=(x,y,a=0,b=0)=>{caja[0]=Math.min(caja[0],x-a);caja[1]=Math.min(caja[1],y-b);caja[2]=Math.max(caja[2],x+a);caja[3]=Math.max(caja[3],y+b)};
 // La distancia a la que una flecha deja libre el letrero, según la dirección en la que sale.
 const aire=(o,dx,dy)=>{const L=Math.hypot(dx,dy)||1,u=Math.abs(dx)/L,w=Math.abs(dy)/L;return Math.min((o.w+9)/(u||1e-6),20/(w||1e-6))};
 const cuerpo=conPaleta(TEMA,()=>{
  let s='';
  for(const f of partes(flechas)){
   const v=f.split(/\s+/);
   if(v[0]==='esquina'){const o=obj[v[1]]||falla(f),sx=+(v[2]||1),sy=+(v[3]||1);s+=esquina(o.p[0]+sx*(o.w+5),o.p[1]+sy*17,{s:15,sx,sy,T:'N',g:2});continue}
   const [de,a]=v[0].split('>'),A=obj[de],B=obj[a];if(!A||!B)falla(f);
   const n=v[1]&&v[1]!=='.'?v[1].replaceAll('~',' '):'',q={T:'',g:2.1,cabeza:9.5};let c=0,lazo=null,barra=false,lado=1,pos=.5;
   for(const x of v.slice(2)){
    if(x==='.')continue;if(C[x]&&x.length===1)q.T=x;else if(x==='-')q.guion=true;else if(x==='o')lado=-1;else if(x==='mono'||x==='epi')q[x]=true;else if(x==='mapsto')barra=true;
    else if(/^c-?\d+$/.test(x))c=+x.slice(1);else if(/^lazo-?\d+$/.test(x))lazo=+x.slice(4);else if(/^p\.\d+$/.test(x))pos=+x.slice(1);else falla(f+' ('+x+')');
   }
   if(!q.T){const e=n&&queEs(n);q.T=e==='Z'||e==='T'?e:'X'}
   if(q.T==='N')q.color=C.tinta;
   let P;
   if(lazo!==null){const r={r:15,R:17};s+=vuelve(A.p,lazo,{...r,...q});P=viaLazo(A.p,lazo,r)}
   else{const dx=B.p[0]-A.p[0],dy=B.p[1]-A.p[1],r={c,ra:aire(A,dx,dy),rb:aire(B,dx,dy)};s+=va(A.p,B.p,{...r,...q});P=via(A.p,B.p,r)
    if(barra){const [p0,p1]=P.ps,L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1,nx=-(p1[1]-p0[1])/L*5,ny=(p1[0]-p0[0])/L*5;s+=linea([[p0[0]-nx,p0[1]-ny],[p0[0]+nx,p0[1]+ny]],q.color||C[q.T],q.g)}}
   for(const [x,y] of P.ps)cabe(x,y,5,5);
   if(n){ // El letrero se separa de la flecha lo mismo en cualquier dirección: lo que mide su caja y seis puntos más.
    const [x,y,g]=sobre(P,pos),nx=Math.sin(g)*lado,ny=-Math.cos(g)*lado,w=mide(n,ROTULO)/2,h=7.5,d=6+Math.abs(nx)*w+Math.abs(ny)*h,X=x+nx*d,Y=y+ny*d;
    s+=mat(X,Y+ROTULO*.3,n,{t:ROTULO,color:q.T==='N'?C.tinta:C[q.T+'t']});cabe(X,Y,w+2,h+3)}
  }
  for(const o of Object.values(obj)){s+=mat(o.p[0],o.p[1]+LETRA*.31,o.s,{t:LETRA,color:o.T?C[o.T+'t']:C.tinta});cabe(o.p[0],o.p[1],o.w+3,15)}
  return s;
 });
 const m=6,x=caja[0]-m,y=caja[1]-m,w=caja[2]-caja[0]+2*m,h=caja[3]-caja[1]+2*m;
 return `<svg class="diagrama" role="img" aria-label="${xml(desc)}" viewBox="${[x,y,w,h].map(n2).join(' ')}" width="${Math.round(w)}" height="${Math.round(h)}">${cuerpo}</svg>`;
}
