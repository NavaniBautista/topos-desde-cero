// Capítulo 17. Jalar abiertos, la sombra de una proyección y la categoría coma.
import {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,si,no,v,entre,cifra,lista,juicio} from '../dibujo.js';
import {va,obj} from '../flechas.js';
import {escena} from '../guion.js';
import {plural} from './comun.js';

const red=x=>Math.round(x);

// ---------- 17.1 La imagen inversa de un abierto ----------
const ND=[[0,.12],[.22,.86],[.46,.3],[.74,.95],[1,.06]];
const alt=x=>{let i=0;while(i<3&&x>ND[i+1][0])i++;const [a,b]=[ND[i],ND[i+1]];return mezcla(a[1],b[1],(1-Math.cos(Math.PI*(x-a[0])/(b[0]-a[0])))/2)};
const N=600;
function jalado(a,b){const s=[];let en=false;for(let i=0;i<=N;i++){const x=i/N,d=alt(x)>a&&alt(x)<b;if(d&&!en)s.push([x,x]);if(d)s.at(-1)[1]=x;en=d}return s}
const x0=112,XW=420,y0=262,YH=214,XX=x=>x0+XW*x,YY=y=>y0-YH*y;
export const jalaAbierto=escena({
 tam:[640,392],
 controles:[barra('c','Centro de V',.1,.9,.05,'P',x=>cifra(x)),barra('a','Ancho de V',.1,.6,.05,'P',x=>cifra(x))],
 inicio:{c:.6,a:.3,t:0,p:0,d:0},libre:{t:1,p:1,d:1},ajuste:{c:.6,a:.3,t:1,p:1,d:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1900,a:{p:1}},{ms:1900,a:{d:1}},{ms:2200,a:{c:.35}}],
 dibuja({c:K,a,t,p,d}){
  const lo=Math.max(0,K-a/2),hi=Math.min(1,K+a/2),q=(hi-lo)*.17,m=(lo+hi)/2,A=[lo,m+q],B=[m-q,hi];let c='';
  c+=op(t,linea([[x0,y0],[x0+XW,y0]],C.suave,2)+linea([[x0,y0],[x0,y0-YH]],C.suave,2)+mat(x0+XW+20,y0+7,'X',{t:24})+mat(x0-4,y0-YH-14,'Y',{t:24}));
  c+=op(t,rect(x0,YY(hi),XW,YY(lo)-YY(hi),C.Ps,'none',0,0,`opacity="${n2(.75-.35*d)}"`)+linea([[x0,YY(lo)],[x0,YY(hi)]],C.P,9)+mat(x0-28,YY(m)+8,'V',{t:24,color:C.Pt}));
  if(d>.01)c+=op(d,linea([[x0-10,YY(A[0])],[x0-10,YY(A[1])]],C.X,6)+linea([[x0+10,YY(B[0])],[x0+10,YY(B[1])]],C.Y,6));
  const curva=veces(121,i=>i/120).filter(x=>x<=entre(t*1.3)).map(x=>[XX(x),YY(alt(x))]);
  c+=linea(curva,C.N,3.4)+op(t,mat(XX(.86),YY(.78),'f',{t:25}));
  const S=jalado(lo,hi),tramo=(s,y,T,g)=>s.map(([u,w])=>linea([[XX(u),y],[XX(w),y]],C[T],g)).join('');
  c+=op(p,S.map(([u,w])=>linea(veces(25,i=>{const x=mezcla(u,w,i/24);return [XX(x),YY(alt(x))]}),C.P,6)).join('')+S.flat().map(x=>linea([[XX(x),YY(alt(x))],[XX(x),y0+30]],C.P,1.3,'none','stroke-dasharray="3 5"')).join('')+tramo(S,y0+30,'P',10)+mat(x0-14,y0+38,'f^{-1}(V)',{t:20,ancla:'end',color:C.Pt}));
  c+=op(d,tramo(jalado(...A),y0+64,'X',8)+tramo(jalado(...B),y0+88,'Y',8)+mat(x0-14,y0+71,'f^{-1}(V_1)',{t:18.5,ancla:'end',color:C.Xt})+mat(x0-14,y0+97,'f^{-1}(V_2)',{t:18.5,ancla:'end',color:C.Yt}));
  return [lamina('',c,{w:640,h:392,desc:'La gráfica de una función continua, un abierto del eje vertical y su imagen inversa en el horizontal'})];
 },
 lee({c,a}){const n=jalado(Math.max(0,c-a/2),Math.min(1,c+a/2)).length;return `La imagen inversa tiene ${plural(n,'pedazo','pedazos')}. ${v('V')} está cubierto por ${v('V')}<sub>1</sub> y ${v('V')}<sub>2</sub>, y sus imágenes inversas <b>cubren</b> a la de ${v('V')}.`},
 meta:({c,a})=>jalado(Math.max(0,c-a/2),Math.min(1,c+a/2)).length===2
});

// ---------- 17.2 Sombras ----------
const LS=150,SX=u=>70+u*42;
export const sombra=escena({
 tam:[660,352],
 controles:[barra('u','Mover U',0,8,1,'X'),barra('w','Mover W',0,8,1,'Y'),elige('h','W está en',['la misma hoja','la otra hoja'],'Y')],
 inicio:{u:1,w:6,h:[0,1],t:0,s:0,k:0},libre:{t:1,s:1,k:1},ajuste:{u:0,w:3,h:[1,0],t:1,s:1,k:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{s:1}},{ms:1900,a:{k:1}},{ms:1900,a:{w:3}}],
 dibuja({u,w,h,t,s,k}){
  const H=h[1],yA=86,yB=mezcla(86,176,H),Y=296,U=[SX(u),SX(u)+LS],W=[SX(w),SX(w)+LS],com=[Math.max(U[0],W[0]),Math.min(U[1],W[1])],hay=com[1]>com[0]+1,mw=(W[0]+W[1])/2,cerca=U.find(x=>Math.abs(mw-x)<24),lw=cerca===undefined?mw:cerca+24;let c='';
  c+=op(t,linea([[40,86],[600,86]],C.linea,3)+linea([[40,176],[600,176]],C.linea,3)+linea([[40,Y],[600,Y]],C.suave,3)+mat(626,140,'X',{t:24})+mat(626,Y+8,'Y',{t:24})+va([626,164],[626,Y-20],{T:'Z',ra:0,rb:0,g:3,n:'f',t:21}));
  c+=op(t,linea([[U[0],yA-(H<.5&&hay?6:0)],[U[1],yA-(H<.5&&hay?6:0)]],C.X,11)+mat((U[0]+U[1])/2,yA-22,'U',{t:23,color:C.Xt})+linea([[W[0],yB+(H<.5&&hay?6:0)],[W[1],yB+(H<.5&&hay?6:0)]],C.Y,11)+mat(lw,yB+(H<.5?36:-20),'W',{t:23,color:C.Yt}));
  c+=op(s,[[U,yA,'X',-7],[W,yB,'Y',7]].map(([q,y,T,d])=>q.map(x=>linea([[x,y+8],[x,Y+d]],C[T],1.3,'none','stroke-dasharray="3 5"')).join('')+linea([[q[0],Y+d],[q[1],Y+d]],C[T],9)).join('')+(hay?rect(com[0],Y-17,com[1]-com[0],34,'none',C.R,3,8)+texto((com[0]+com[1])/2,Y+40,'las sombras se enciman',C.Rt,15.5,'middle','font-weight="650"'):texto(320,Y+40,'las sombras no se tocan',C.grafito,15.5)));
  // Una cubierta de la sombra de U, y cómo sube.
  const m=(U[0]+U[1])/2,P=[[U[0],m+16],[m-16,U[1]]];
  c+=op(k,P.map(([a,b],i)=>[yA-(H<.5&&hay?6:0)+13+i*7,Y-20-i*7].map(y=>linea([[a+2,y],[b-2,y]],C[i?'T':'S'],4)).join('')).join(''));
  return [lamina('',c,{w:660,h:352,desc:'Dos hojas sobre una recta, dos abiertos en ellas y sus sombras'})];
 },
 lee({u,w,h}){const m=cual(h)===0,hay=Math.abs(red(u)-red(w))*42<LS;return `Lo que cubre a la sombra de ${v('U')} sube y cubre a ${v('U')}. ${hay?m?`${v('U')} y ${v('W')} se enciman igual que sus sombras.`:`Pero las sombras se enciman y ${v('U')} y ${v('W')} no. <b>${v('f')} no conserva intersecciones.</b>`:'Las sombras no se tocan.'}`},
 meta:({u,w,h})=>cual(h)===1&&Math.abs(red(u)-red(w))*42<LS
});

// ---------- 17.2 Funtores continuos: engordar un abierto ----------
const EX=u=>98+u*51.6;
// Los pedazos de la cubierta. Con dos pedazos separados, el de en medio desaparece.
const PEDAZOS=m=>[[1.2,mezcla(3.6,3.9,m),'X'],[3.1,6,'T'],[mezcla(5.5,5.5,m),8.2,'Y']];
export const engorda=escena({
 tam:[684,384],
 controles:[barra('e','Cuánto engorda',0,1.4,.05,'S',x=>'ε = '+cifra(x)),barra('y','El punto y',.3,9.1,.1,'P',x=>cifra(x,1)),elige('m','La cubierta',['tres pedazos que se enciman','dos pedazos separados'],'Z')],
 inicio:{e:0,y:4.5,m:[1,0],t:0,g:0,c:0},libre:{t:1,g:1,c:1},ajuste:{e:1.15,y:4.55,m:[1,0],t:1,g:1,c:1},
 pasos:[{ms:1900,a:{t:1}},{ms:2200,a:{g:1,e:.6},ventana:{e:[.35,1],g:[0,.4]}},{ms:2400,a:{e:1.15,y:4.55,c:1},ventana:{e:[0,.6],y:[0,.6],c:[.6,1]}},{ms:2600,a:{m:[0,1],y:4.7}}],
 dibuja({e,y,m,t,g,c}){
  const M=m[1],P=PEDAZOS(M),vive=[1,1-fase(M,0,.7),1],nom=['U_1','U_2',M>.5?'U_2':'U_3'],alto=[56,84,112],bajo=[210,238,266];let s='';
  const den=P.map(([a,b],i)=>vive[i]>.5&&y>a-e&&y<b+e),en=(a,b)=>y>a-e&&y<b+e;
  // Arriba, la cubierta. Las partes que se enciman van en morado.
  s+=op(t,linea([[EX(0),140],[EX(10),140]],C.suave,2.4)+P.map(([a,b,T],i)=>op(vive[i],linea([[EX(a),alto[i]],[EX(b),alto[i]]],C[T],13)+mat(EX(a)-20,alto[i]+7,nom[i],{t:20,color:C[T+'t']}))).join(''));
  s+=op(t*vive[1],[[0,1],[1,2]].map(([i,j])=>{const a=EX(P[j][0]),b=EX(P[i][1]);return rect(a,alto[i]-10,b-a,alto[j]-alto[i]+20,C.Rs,C.R,1.6,5,'fill-opacity=".45"')}).join('')+P.map(([a,b,T],i)=>linea([[EX(a),alto[i]],[EX(b),alto[i]]],C[T],13)).join(''));
  // Abajo, los pedazos gordos: lo claro es lo que se agrega.
  s+=op(g,va([656,104],[656,238],{T:'Z',ra:0,rb:0,g:3})+mat(636,178,'ρ',{t:24,color:C.Zt}));
  s+=op(g*fase(c,0,.5),linea([[EX(y),190],[EX(y),294]],C.Pt,2,'none','stroke-dasharray="3 5"'));
  s+=op(g,linea([[EX(0),294],[EX(10),294]],C.suave,2.4)+P.map(([a,b,T],i)=>op(vive[i],rect(EX(a-e),bajo[i]-6.5,EX(b+e)-EX(a-e),13,C[T+'s'],C[T],1.6,3)+linea([[EX(a),bajo[i]],[EX(b),bajo[i]]],C[T],13)+mat(EX(a-e)-32,bajo[i]+7,'ρ('+nom[i]+')',{t:18,color:C[T+'t'],halo:true}))).join('')+op(fase(e,.25,.5),mat(EX(P[0][1]+e/2),bajo[0]-13,'ε',{t:18,color:C.Xt,halo:true})));
  // El punto y, y la cadena que une los pedazos en los que está.
  const k=[0,1,2].filter(i=>den[i]),cad=vive[1]>.5&&k.length>1&&k.slice(1).every((j,n)=>j-k[n]===1),rota=k.length>1&&!cad;
  s+=op(g*fase(c,0,.5),punto(EX(y),294,6.5,C.P,C.lamina,2)+mat(EX(y),318,'y',{t:21,color:C.Pt}));
  if(k.length>1)s+=op(g*fase(c,.3,1),linea([[EX(y),bajo[k[0]]],[EX(y),bajo[k.at(-1)]]],rota?C.Q:C.S,5,'none',rota?'stroke-dasharray="7 7"':''));
  s+=op(g*fase(c,.2,.8),k.map(i=>punto(EX(y),bajo[i],8,C.lamina,rota?C.Q:C.S,3.4)).join(''));
  const hueco=P[2][0]-P[0][1],bien=vive[1]>.5||2*e<=hueco+1e-6;
  s+=op(g,juicio(56,356,1,'los gordos cubren',{t:17})+op(fase(c,0,.6),juicio(330,356,bien?1:0,bien?'todo encuentro tiene su cadena':'hay encuentros sin cadena',{t:17})));
  return [lamina('',s,{w:684,h:384,desc:'Una cubierta de un intervalo, y la misma cubierta después de engordar cada pedazo'})];
 },
 lee({e,y,m}){
  const M=cual(m),P=PEDAZOS(M),n=[1,2,M?2:3],k=[0,1,2].filter(i=>(i!==1||!M)&&y>P[i][0]-e&&y<P[i][1]+e),N=k.map(i=>`${v('ρ')}(${v('U')}<sub>${n[i]}</sub>)`);
  if(!k.length)return `${v('y')} no está en ninguno de los pedazos gordos.`;
  if(k.length===1)return `${v('y')} solo está en ${N[0]}.`;
  return `${v('y')} está en ${lista(N)}. ${M?'Ningún pedazo de la cubierta los une: <b>es un encuentro sin cadena</b>.':'Una cadena de pedazos que se enciman une a cualesquiera dos.'}`},
 meta:({e,m})=>cual(m)===1&&e>.68&&e<=.8+1e-6
});

// ---------- 17.4 La categoría coma ----------
const GXC=c=>150+c*62,GYD=d=>300-d*46;
const ajusta=(r,c,d)=>r.map((x,i)=>i===c?d:i>c?Math.max(red(x),d):Math.min(red(x),d));
export const escalonada=escena({
 tam:[640,392],controles:[],sueltos:['r'],
 inicio:{r:[0,2,2,3,5,5],t:0,p:0,i:0},libre:{t:1,p:1,i:1},ajuste:{r:[1,1,2,2,3,4],t:1,p:1,i:1},
 pasos:[{ms:1900,a:{t:1}},{ms:1900,a:{p:1}},{ms:1700,a:{i:1}},{ms:1900,a:{r:()=>[0,0,1,3,3,4]}}],
 zonas:({r})=>veces(36,n=>{const c=n%6,d=Math.floor(n/6);return {x:GXC(c)-29,y:GYD(d)-21,w:58,h:42,nombre:`Mandar ${c} a ${d}`,puesta:red(r[c])===d,parche:{r:ajusta(r,c,d)},ms:380}}),
 dibuja({r,t,p,i}){
  const tot=r[5]>4.5;let c='';
  c+=op(t,mat(506,342,'𝒞',{t:25,color:C.Xt})+mat(100,36,'𝒟',{t:25,color:C.Yt})+veces(6,k=>fuerte(GXC(k),340,k,C.Xt,17)+fuerte(100,GYD(k)+6,k,C.Yt,17)).join(''));
  c+=veces(36,n=>{const k=n%6,d=Math.floor(n/6),on=entre(r[k]-d+1),tope=1-entre(Math.abs(r[k]-d)*2),a=fase(t,.15+(k+d)*.05,.45+(k+d)*.05),m=mezcla(0,1,p*on);
   return op(a,rect(GXC(k)-29,GYD(d)-21,58,42,m>.5?C.Rs:C.caja,m>.5?C.R:C.linea,m>.5?2:1.3,8)+(tope>.3?op(tope,punto(GXC(k),GYD(d),10,C.S,C.lamina,2.4)):m>.5?punto(GXC(k),GYD(d),4,C.R):''))}).join('');
  c+=op(t,mat(552,100,'ρ',{t:25,color:C.St})+punto(552,126,9,C.S,C.lamina,2.2));
  c+=op(p,rect(536,150,32,24,C.Rs,C.R,2,6)+mat(552,200,'d ≤ ρ(c)',{t:20,color:C.Rt}));
  c+=op(i,va([GXC(2),GYD(red(r[2]))+22],[GXC(2),322],{T:'X',ra:4,rb:2,g:3.4})+mat(GXC(2)+24,316,'',{t:18})+va([GXC(4)-20,GYD(1)],[116,GYD(1)],{T:'Y',ra:12,rb:2,g:3.4})+mat(552,250,'π_𝒞',{t:22,color:C.Xt})+va([526,262],[578,262],{T:'X',ra:0,rb:0,g:3})+mat(552,298,'π_𝒟',{t:22,color:C.Yt})+va([526,310],[578,310],{T:'Y',ra:0,rb:0,g:3}));
  c+=op(p,(tot?si:no)(64,378,11)+texto(84,383,tot?'cada renglón tiene una casilla: ρ es plano':'hay renglones sin casillas: ρ no es plano',tot?C.St:C.grafito,15.5,'start','font-weight="600"'));
  return [lamina('',c,{w:640,h:392,desc:'Una función creciente entre dos órdenes y las parejas que quedan debajo de ella'})];
 },
 lee({r}){const n=r.reduce((a,x)=>a+red(x)+1,0);return `La categoría coma tiene ${plural(n,'objeto','objetos')}, las casillas moradas. Los puntos verdes son los de la forma (${v('c')}, ρ(${v('c')})).`},
 meta:({r})=>red(r[5])===5&&r.slice(0,5).every(x=>red(x)===0)
});
