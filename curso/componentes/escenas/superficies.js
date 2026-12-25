// Capítulo 14. Las superficies que salen al pegar los lados de un cuadrado.
import {C,lamina,texto,fuerte,rect,punto,linea,trazo,op,fase,entre,suave,cual,elige,barra,veces,uno,cifra,n2} from '../dibujo.js';
import {escena} from '../guion.js';

const {sin,cos,abs,max,min,PI}=Math,TAU=2*PI;
// Cada superficie es una función del cuadrado al espacio que respeta el pegado: (0,v) con (1,v), o con (1,1−v) si es al revés.
const voltea=(g,[x,y,z])=>{const a=g*PI/180;return [x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]};
const plana=(u,v)=>[1.9*(u-.5),1.9*(v-.5),0];
const cilindro=(u,v)=>{const a=TAU*(u-.5);return [.98*sin(a),1.7*(v-.5),.98*cos(a)]};
const mobius=(u,v)=>{const a=TAU*(u-.5),w=1.15*(v-.5),r=1+w*sin(a/2);return [r*sin(a),w*cos(a/2),r*cos(a)]};
const dona=(u,v)=>{const a=TAU*(u-.5),b=TAU*(v-.5),r=.86+.44*cos(b);return [r*sin(a),.44*sin(b),r*cos(a)]};
// La botella de Klein, con la costura en el asa. Al pasar por la boca se sigue del otro lado, con q al revés.
const botella=(p,q)=>{
 p+=.75;if(p>1){p--;q=1-q}
 const u=PI*p,v=PI/2+TAU*(q-.5),c=cos(u),s=sin(u),d=cos(v);
 const x=-2/15*c*(3*d-30*s+90*c**4*s-60*c**6*s+5*c*d*s);
 const y=-1/15*s*(3*d-3*c*c*d-48*c**4*d+48*c**6*d-60*s+5*c*d*s-5*c**3*d*s-80*c**5*d*s+80*c**7*d*s);
 return voltea(-30,[.62*(.1-x),.62*(2.1-y),.62*2/15*(3+5*c*s)*sin(v)]);
};
// La superficie de Boy, con la fórmula de Bryant y Kusner. El borde del cuadrado se pega con sus puntos opuestos.
const boy=(p,q)=>{
 const X=2*p-1,Y=2*q-1,r=max(abs(X),abs(Y)),t=Math.atan2(Y,X),pot=k=>[r**k*cos(k*t),r**k*sin(k*t)],[z3,z6,z1,z5]=[3,6,1,5].map(pot),R5=Math.sqrt(5);
 const D=[z6[0]+R5*z3[0]-1,z6[1]+R5*z3[1]],n=D[0]**2+D[1]**2,entreD=([a,b])=>[(a*D[0]+b*D[1])/n,(b*D[0]-a*D[1])/n];
 const a=-1.5*entreD([z1[0]-z5[0],z1[1]-z5[1]])[1],b=-1.5*entreD([z1[0]+z5[0],z1[1]+z5[1]])[0],c=entreD([1+z6[0],z6[1]])[1]-.5,m=a*a+b*b+c*c;
 return voltea(270,[.98*a/m,-.98*(c/m+.78),.98*b/m]);
};
const gira=f=>(u,v)=>{const [x,y,z]=f(v,u);return [y,x,z]},refleja=f=>(u,v)=>{const [x,y,z]=f(v,u);return [-x,y,z]};
const FORMA=[[plana,gira(cilindro),gira(mobius)],[cilindro,dona,refleja(botella)],[mobius,botella,boy]];
const NOMBRE=[['un cuadrado','un cilindro','una banda de Möbius'],['un cilindro','una dona','una botella de Klein'],['una banda de Möbius','una botella de Klein','un plano proyectivo']];
const X0=34,Y0=26,L=236,CX=496,CY=196,R=112;
const dos=x=>Math.round(x).toString(16).padStart(2,'0'),tinte=(a,b,k)=>'#'+[1,3,5].map(i=>{const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);return dos(x+(y-x)*k)}).join('');
// Por dónde pasea la bandera: por un lado que voltea, si lo hay. Se desvanece al llegar a la orilla y aparece del otro lado.
const paseo=(H,V,s)=>{
 if(!H&&!V)return {u:.5+.3*s,v:.5,mu:1,mv:1,o:1};
 const alto=H!==2&&(V===2||!H),z=.5+s,w=z>1?z-1:z,m=(alto?V:H)===2&&z>1?-1:1,o=Math.min(z>1?fase(w,0,.1):1,1-(alto?fase(w,.68,.77):fase(w,.8,.88)));
 return alto?{u:.5,v:w,mu:m,mv:1,o:z>1&&w>.45?1:o}:{u:w,v:.5,mu:1,mv:m,o};
};
const media=(a,b,T,o)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/d,y=(b[1]-a[1])/d,f=(s,t)=>`${(m[0]+x*s-y*t).toFixed(1)} ${(m[1]+y*s+x*t).toFixed(1)}`;return op(o,linea([a,b],C[T],5)+trazo(`M${f(12,0)}L${f(-9,12)}L${f(-9,-12)}Z`,C.lamina,2,C[T]))};
export const superficie=escena({
 tam:[684,392],
 controles:[elige('h','Izquierda y derecha',['sueltos','igual','al revés'],'X'),elige('v','Arriba y abajo',['sueltos','igual','al revés'],'Y'),barra('s','Paseo',0,1,.02,'S',x=>Math.round(x*100)+' %'),barra('g','Girar',-180,180,5,'N',x=>cifra(x)+'°')],
 inicio:{h:uno(0,3),v:uno(0,3),s:0,g:-16,t:0},libre:{t:1},ajuste:{h:uno(2,3),v:uno(0,3),s:.4,g:20,t:1},
 pasos:[{ms:2000,a:{t:1}},{ms:3600,a:{h:uno(1,3),g:14,s:u=>suave((u-.5)/.5)},ventana:{h:[0,.45],g:[0,.45]}},{ms:3600,a:{h:uno(2,3),g:24,s:u=>suave((u-.5)/.5)},ventana:{h:[0,.45],g:[0,.45]}},{ms:3600,a:{h:uno(1,3),v:uno(1,3),g:8,s:u=>suave((u-.5)/.5)},ventana:{h:[0,.45],v:[0,.45],g:[0,.45]}}],
 dibuja({h,v,s,g,t}){
  const H=cual(h),V=cual(v),B=paseo(H,V,s),usa=[];h.forEach((a,i)=>v.forEach((b,j)=>{if(a*b>.004)usa.push([a*b,FORMA[i][j]])}));
  const fina=h[2]*v[2]>.004,NU=fina?30:24,NV=fina?30:16;
  const ang=g*PI/180,cg=cos(ang),sg=sin(ang),en=(a,b)=>{let x=0,y=0,z=0;for(const [w,f] of usa){const p=f(a,b);x+=w*p[0];y+=w*p[1];z+=w*p[2]}const X=x*cg+z*sg,Z=z*cg-x*sg;return [CX+R*X,CY-R*(y*.91-Z*.41),R*(y*.41+Z*.91)]};
  const n1=x=>x.toFixed(1),camino=ps=>'M'+ps.map(p=>n1(p[0])+' '+n1(p[1])).join('L'),P=veces(NU+1,i=>veces(NV+1,j=>en(i/NU,j/NV))),cosas=[],hondo=[];
  for(let i=0;i<NU;i++){hondo.push([]);for(let j=0;j<NV;j++){
   const a=P[i][j],b=P[i+1][j],c=P[i+1][j+1],d=P[i][j+1],p=[0,1,2].map(k=>c[k]-a[k]),q=[0,1,2].map(k=>d[k]-b[k]);
   const nx=p[1]*q[2]-p[2]*q[1],ny=p[2]*q[0]-p[0]*q[2],nz=p[0]*q[1]-p[1]*q[0],n=Math.hypot(nx,ny,nz)||1,T=nz<0?'X':'Y',luz=abs(.86*nz+.3*ny+.4*nx)/n,z=(a[2]+b[2]+c[2]+d[2])/4;
   hondo[i][j]=z;const f=tinte(C[T+'s'],C[T],.03+.5*(1-min(1,luz))**1.4);
   cosas.push([z,`<path d="${camino([a,b,c,d])}Z" fill="${f}" stroke="${tinte(f,C[T],.3)}" stroke-width=".8" stroke-linejoin="round"/>`]);
  }}
  // Lo que va pintado sobre la superficie se dibuja justo después del pedazo en el que cae.
  const z0=(...ps)=>max(...ps.flatMap(([a,b])=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>hondo[entre(Math.floor(a*NU+x*.3),0,NU-1)][entre(Math.floor(b*NV+y*.3),0,NV-1)])));
  const hilo=(qs,T,w,mas=.02)=>{const ps=qs.map(q=>en(...q));for(let i=1;i<ps.length;i++){cosas.push([z0(qs[i-1],qs[i])+mas,`<path d="${camino([ps[i-1],ps[i]])}" stroke="${C[T]}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`])}};
  for(const a of [0,1])hilo(veces(NV+1,j=>[a,j/NV]),'X',4);
  for(const b of [0,1])hilo(veces(NU+1,i=>[i/NU,b]),'Y',4);
  // La huella de la bandera, y la bandera.
  const k=max(1,Math.ceil(s*48)),tramos=veces(k+1,i=>paseo(H,V,s*i/k)).reduce((r,p)=>{const a=r.at(-1),q=a.at(-1);if(q&&abs(q.u-p.u)+abs(q.v-p.v)>.5)r.push([p]);else a.push(p);return r},[[]]).map(r=>r.map(p=>[p.u,p.v]));
  if(s>.01)tramos.forEach(r=>hilo(r,'S',3.2,.03));
  const pon=(a,b)=>[B.u+a*B.mu,B.v+b*B.mv],asta=.26,ancho=.17,alta=.13,M=5,tela=(i,j)=>pon(ancho*i/M,asta-alta*(j/M+.5*i/M*(1-2*j/M)));
  if(B.o>.02){
   const z=B.o<1?` opacity="${n2(B.o)}"`:'';
   for(let i=0;i<M;i++)for(let j=0;j<M;j++){const e=[tela(i,j),tela(i+1,j),tela(i+1,j+1),tela(i,j+1)];cosas.push([z0(...e)+.04,`<path d="${camino(e.map(q=>en(...q)))}Z" fill="${C.S}" stroke="${C.S}" stroke-width="1"${z}/>`])}
   for(let j=0;j<6;j++){const a=pon(0,asta*j/6),b=pon(0,asta*(j+1)/6);cosas.push([z0(a,b)+.05,`<path d="${camino([en(...a),en(...b)])}" stroke="${C.S}" stroke-width="4" stroke-linecap="round"${z}/>`])}
  }
  cosas.sort((a,b)=>a[0]-b[0]);
  // El cuadrado, con las flechas que dicen cómo se pega.
  const Q=(a,b)=>[X0+a*L,Y0+(1-b)*L],raya='stroke-dasharray="8 7"',par=(w,a,b,c,d,T)=>op(w[0],linea([a,b],C.suave,2.6,'none',raya)+linea([c,d],C.suave,2.6,'none',raya))+media(a,b,T,1-w[0])+media(c,d,T,w[1])+media(d,c,T,w[2]);
  let c=rect(X0,Y0,L,L,C.Xs,'none',0,0,'opacity=".6"')+par(h,Q(0,0),Q(0,1),Q(1,0),Q(1,1),'X')+par(v,Q(0,0),Q(1,0),Q(0,1),Q(1,1),'Y');
  if(s>.01)c+=tramos.map(r=>linea(r.map(p=>Q(...p)),C.S,3,'none','stroke-dasharray="3 7" stroke-linecap="round"')).join('');
  c+=op(B.o,linea([Q(...pon(0,0)),Q(...pon(0,asta))],C.S,4.6,'none','stroke-linecap="round"')+`<path d="${camino([tela(0,0),tela(M,0),tela(0,M)].map(q=>Q(...q)))}Z" fill="${C.S}"/>`+punto(...Q(B.u,B.v),5.5,C.S,C.lamina,2));
  c=op(t,c)+op(fase(t,.35,1),cosas.map(x=>x[1]).join(''));
  const m=X0+L/2,volt=H===2||V===2,n=!H+!V;
  c+=op(t,fuerte(m,302,NOMBRE[H][V],C.tinta,21)+texto(m,332,n?`con ${n===1?'dos':'cuatro'} lados sueltos`:'sin borde',C.grafito,16)+texto(m,358,n===2?'la bandera no da la vuelta':'la bandera regresa '+(volt?'volteada':'igual'),C.grafito,16));
  return [lamina('',c,{w:684,h:392,desc:'Un cuadrado con sus lados por pegar, y la superficie que resulta, con una bandera que la recorre'})];
 },
 lee({h,v}){const H=cual(h),V=cual(v);return !H&&!V?'Un cuadrado abierto, sin pegar. Es <b>una carta</b>, un objeto del sitio.':`Sale <b>${NOMBRE[H][V]}</b>. ${H&&V?`En cada lado pegado se juntan dos medios pedazos, y las esquinas se juntan ${H===2&&V===2?'de dos en dos':'las cuatro en un punto'}. Ahí también cabe una carta.`:'En el lado pegado cada punto junta dos medios pedazos, y también ahí cabe una carta.'}`},
 meta:({h,v})=>cual(h)>0&&cual(v)>0&&(cual(h)===2||cual(v)===2)
});
