// El campo de la portada: cinco laderas, una por parte, y una parcela por capítulo.
// Las palabras de los topos vienen de ahí: germen, tallo, gavilla y criba. También los emblemas de cada capítulo.
import {C,conPaleta,n2,xml,punto,linea,trazo,rect,ovalo,op,mover,fase,pulso,mezcla,veces,junta,mat,fuerte,entre,sobre,curva} from './dibujo.js';
import {va,vuelve,enGrados,ronda,doble,esquina} from './flechas.js';

// Cada capítulo con su parte, su título, su nombre corto y su refrán. Los refranes son originales del curso.
export const PARTES=[
 {T:'S',titulo:'Antes de los topos'},{T:'P',titulo:'Sitios'},{T:'Y',titulo:'Topos'},{T:'R',titulo:'La geometría de los topos'},{T:'X',titulo:'La lógica de los topos'}
];
export const CAPITULOS=[
 [0,'Grupos que actúan','Por lo que hace se conoce al grupo.'],
 [0,'Espacios y gavillas','Un tallo no es cosecha. Muchos, bien amarrados, sí.'],
 [0,'El espectro de un anillo','Cada primo es un punto, y desde ahí se mira a todos los números.'],
 [0,'Categorías y Yoneda','Dime quién te llega y te diré quién eres.'],
 [0,'Adjuntos, límites y Kan','Con pocos datos, el mejor de abajo y el mejor de arriba.'],
 [1,'Cribas y topologías','Lo que pasó por la criba sigue pasando aunque lo partas.'],
 [1,'Los sitios de la geometría','Para ver mejor no siempre hay que cortar más chico. A veces hay que cubrir de otro modo.'],
 [1,'Gavillas en un sitio','Si las piezas coinciden, la figura existe y es una sola.'],
 [1,'Gavillificar','Se hace dos veces, y a la tercera ya no cambia nada.'],
 [2,'Qué es un topos','Muchos sitios llevan al mismo lugar.'],
 [2,'Cocientes y sumas','Juntar lo parecido sin perder la cuenta.'],
 [2,'Exponenciales y verdad','Aquí no se pregunta si es cierto, sino hasta dónde.'],
 [2,'El teorema de Giraud','No preguntes de dónde viene. Mira cómo se porta.'],
 [2,'Cuándo un funtor es un objeto','Si se pega bien, ya es de la casa.'],
 [3,'Morfismos y puntos','Un punto es una manera de mirarlo todo.'],
 [3,'Funtores planos','Para llegar al topos basta saber qué hacer en el sitio.'],
 [3,'De un sitio a otro','El mismo puente se cruza en los dos sentidos.'],
 [3,'Subtopos y localización','Con criba más fina queda menos, pero mejor escogido.'],
 [4,'Teorías y modelos','La misma receta, en distintas cocinas.'],
 [4,'Demostrar','De lo que ya se tiene, un paso a la vez.'],
 [4,'Topos clasificantes','Hay un modelo del que todos los demás son copia.'],
 [4,'Subtopos y teorías','Quien agrega axiomas escoge terreno.']
].map(([parte,titulo,refran],i)=>({n:i+1,parte,titulo,refran,T:PARTES[parte].T}));

// ---------- La ladera ----------
const ANCHO=1000,ALTO=600,sen=(b,...o)=>x=>o.reduce((s,[a,f,g])=>s+a*Math.sin(x*f+g),b);
// El borde de arriba de cada ladera, de la más lejana a la más cercana.
const BORDE=[sen(118,[52,.0058,.5],[22,.0141,2]),sen(212,[34,.0064,2.5],[11,.0172,0]),sen(300,[30,.0057,4.4],[9,.0151,1]),sen(396,[20,.0066,2.2],[8,.0143,3]),sen(478,[21,.0056,3],[6,.0162,.5]),()=>ALTO+12];
// De atrás hacia adelante: la lógica queda en el horizonte y los preliminares, a tus pies.
const FILA=[4,3,2,1,0];
const TONO={S:['#16964e','#0f7f40','#23a95d'],P:['#f7ae0c','#ea9a00','#ffc233'],Y:['#e52c7b','#cc1a68','#f04d92'],R:['#7b3df0','#6a2cd9','#9160f8'],X:['#1f74ea','#175fc9','#4a90f5']};
const TINTA={S:'#fff',P:'#241d3d',Y:'#fff',R:'#fff',X:'#fff'};
const parcelas=()=>{
 const v=[];
 for(const [k,p] of FILA.entries()){
  const suyos=CAPITULOS.filter(c=>c.parte===p),n=suyos.length,corte=i=>i<=0?-20:i>=n?ANCHO+20:ANCHO*i/n+[14,-18,20,-12][(i+k)%4];
  suyos.forEach((c,i)=>{
   const a=BORDE[k],b=BORDE[k+1],x0=corte(i),x1=corte(i+1),giro=x=>ANCHO/2+(x-ANCHO/2)*1.09;
   v.push({c,k,i,a,b,x0,x1,b0:i?giro(x0):x0,b1:i<n-1?giro(x1):x1});
  });
 }
 return v;
};
const N=9,R0=Math.round,R1=x=>Math.round(x*10)/10;
// Un punto dentro de la parcela: u va de izquierda a derecha y w, de arriba hacia abajo. Baja de más para que la siguiente ladera la tape.
const lugar=(q,u,w)=>{const x=mezcla(mezcla(q.x0,q.x1,u),mezcla(q.b0,q.b1,u),w);return [x,mezcla(q.a(x),q.b(x)+(q.k<4?16:0),w)]};
const M=ps=>ps.map((p,i)=>i?`l${R0(p[0])-R0(ps[i-1][0])} ${R0(p[1])-R0(ps[i-1][1])}`:`M${R0(p[0])} ${R0(p[1])}`).join('').replace(/ -/g,'-');
export function campo(liga){
 const ps=parcelas();
 const cuerpo=ps.map(q=>{
  const {c,k,i}=q,tono=TONO[c.T],orilla=[...veces(N+1,j=>lugar(q,j/N,0)),...veces(N+1,j=>lugar(q,1-j/N,1))],g=1+k*.32,tipo=(i+2*k)%3;
  const claro=c.T==='P'?'#fff4c9':'#fff',osc=c.T==='P'?'#a85d00':'#150c33';
  const surcos=(v,w,color,o,raya,cap='butt')=>`<g stroke="${color}" stroke-opacity="${o}" stroke-width="${R1(w)}" stroke-dasharray="${raya}" stroke-linecap="${cap}">${v.map(d=>`<path d="${d}"/>`).join('')}</g>`;
  const filas=(n,a,b)=>veces(n,j=>M(veces(N+1,m=>lugar(q,m/N,a+j*b))));
  const s=tipo===0?surcos(filas(4,.2,.235),9.4*g,claro,.34,`${R1(1.6*g)} ${R1(5.4*g)}`):tipo===1?surcos(filas(4,.17,.24),4.8*g,osc,.26,`0 ${R1(9.5*g)}`,'round'):surcos(veces(13,j=>M([0,.5,1].map(w=>lugar(q,(j+.5)/13,w)))),2.1*g,claro,.36,`${R1(7*g)} ${R1(2.4*g)}`);
  const h=liga(c),nombre=`Capítulo ${c.n}. ${c.titulo}${h?'':'. En preparación'}`;
  const dentro=`<title>${xml(nombre)}</title><use href="#pf${c.n}" class="suelo" fill="${tono[i%2?1:(i%4?2:0)]}"/><g class="surcos" clip-path="url(#pc${c.n})" fill="none">${s}</g><use href="#pf${c.n}" class="vereda" fill="none"/>`;
  return {id:`<clipPath id="pc${c.n}"><path id="pf${c.n}" d="${M(orilla)}z"/></clipPath>`,g:h?`<a href="${h}" class="parcela" data-parcela="${c.n}" aria-label="${xml(nombre)}">${dentro}</a>`:`<g class="parcela falta" data-parcela="${c.n}">${dentro}</g>`};
 });
 const letreros=ps.map(q=>{const [x,y]=lugar(q,.5,q.k<4?.44:.42);return `<span class="cifra ladera-${q.k}" data-cifra="${q.c.n}" style="left:${R1(x/ANCHO*100)}%;top:${R1(y/ALTO*100)}%;color:${TINTA[q.c.T]}">${q.c.n}${dibujaGavilla()}</span>`}).join('');
 return `<svg viewBox="0 0 ${ANCHO} ${ALTO}" preserveAspectRatio="none" role="group" aria-label="Cinco laderas con ${CAPITULOS.length} parcelas, una por capítulo"><defs><g id="g">${gavilla(0,0)}</g><clipPath id="ep"><path d="${FORMA}"/></clipPath>${cuerpo.map(x=>x.id).join('')}</defs>${cuerpo.map(x=>x.g).join('')}</svg><div class="cifras" aria-hidden="true">${letreros}</div>`;
}
// Una gavilla amarrada. Es la marca de un capítulo terminado y el símbolo del curso.
export const gavilla=(x,y,e=1,{tallo='#f7ae0c',espiga='#ffd35a',lazo='#cc1a68',tinta='#241d3d'}={})=>mover(x,y,[-3,-2,-1,0,1,2,3].map(i=>trazo(`M${i*3.4} 24Q${i*.6} 6 ${i*1.3} 0Q${i*2.6} -12 ${i*7} -24`,tinta,4.6)).join('')+[-3,-2,-1,0,1,2,3].map(i=>trazo(`M${i*3.4} 24Q${i*.6} 6 ${i*1.3} 0Q${i*2.6} -12 ${i*7} -24`,tallo,2.4)+`<ellipse cx="${n2(i*7.6)}" cy="-28" rx="3.3" ry="6.4" transform="rotate(${i*13} ${n2(i*7.6)} -28)" fill="${espiga}" stroke="${tinta}" stroke-width="1.5"/>`).join('')+rect(-8.5,-2.6,17,8,lazo,tinta,1.6,3.4),e);
// El dibujo va una sola vez en la página, dentro del campo, y los demás lo citan.
export const dibujaGavilla=(clase='gavilla')=>`<svg class="${clase}" viewBox="-30 -40 60 70" aria-hidden="true"><use href="#g"/></svg>`;

// ---------- Emblemas ----------
// Un dibujo por capítulo sobre su parcela. Cada uno es una función de t entre 0 y 1.
const O=[52,52],B='#ffffff';
const bola=(p,r=6,f=B)=>punto(p[0],p[1],r,f);
const F={color:B,g:3.6,cabeza:13,ra:10,rb:11};
const ARTE=[
 {pose:.3,arte(t){ // Un cuadrado que gira y sus cuatro esquinas.
  const g=360*(Math.floor(t*4)+fase((t*4)%1,.15,.75))/4,p=veces(4,i=>enGrados(...O,30,135+90*i-g));
  return linea([...p,p[0]],B,4,'none')+p.map((q,i)=>punto(q[0],q[1],i?7:9.5,i?B:'#ffd35a',i?B:'#fff',2)).join('')+trazo('M52 8A44 44 0 0 1 90 30',B,3.4)+linea([[93,19],[91,32],[79,27]],B,3.4)}},
 {pose:1,arte(t){ // Tres trozos que se acomodan hasta coincidir.
  const s=1-fase(t,.1,.75),y=x=>52-20*Math.sin(x/104*5.2-.6)+x*.08;
  const z=(a,b,d,o)=>linea(veces(15,i=>{const x=mezcla(a,b,i/14);return [x,y(x)+d*s]}),B,7,'none',`opacity="${o}"`);
  return z(8,44,-20,.95)+z(32,74,22,.62)+z(62,97,-16,.95)+linea([[8,92],[96,92]],B,3)+[8,32,44,62,74,96].map(x=>linea([[x,87],[x,97]],B,3)).join('')}},
 {pose:.7,arte(t){ // La recta de los primos: un número se anula en algunos.
  const x=[18,36,54,72,90],k=Math.floor(t*3)%3,cero=[[0,1],[1,3],[0,2,4]][k];
  return linea([[8,72],[98,72]],B,3.6)+x.map((q,i)=>{const h=cero.includes(i)?0:[30,18,38,24,33][(i+k*2)%5];return linea([[q,72],[q,72-h]],B,3,'none','stroke-dasharray="3 4"')+punto(q,72-h,h?5.4:7.5,h?B:'#ffd35a',h?B:'#fff',2)}).join('')+ovalo(52,88,42,6,'none',B,2.6)}},
 {pose:.5,arte(t){ // Todos miran al mismo objeto.
  const p=ronda(6,...O,39,60);return p.map((q,i)=>va(q,O,{...F,ra:8,rb:17,u:fase(t,i*.07,.35+i*.07)||.001,tenue:.4})).join('')+p.map(q=>bola(q,5.6)).join('')+punto(...O,12,'#ffd35a',B,3.4)}},
 {pose:1,arte(t){ // La mejor escalera por abajo y la mejor por arriba.
  const u=fase(t,.1,.8),X=[20,48,78],Y=[76,50,24],d=trazo(`M20 76H48V50H78V24H98`,B,4),a=trazo(`M6 76H20V50H48V24H78`,B,4,'none','stroke-dasharray="7 6"');
  return op(u,d)+op(u,a)+X.map((x,i)=>punto(x,Y[i],7.5,'#ffd35a',B,2.6)).join('')}},
 {pose:.8,arte(t){ // Una criba: el aro, la malla y los granos que pasan.
  const [x,y,a,b]=[52,36,37,15],malla=veces(7,i=>{const u=-27+9*i,h=b*Math.sqrt(1-(u/a)**2);return linea([[x+u,y-h],[x+u,y+h]],B,2)}).join('')+[-7.5,0,7.5].map(v=>{const w=a*Math.sqrt(1-(v/b)**2);return linea([[x-w,y+v],[x+w,y+v]],B,2)}).join('');
  return [[30,0],[41,.45],[52,.2],[63,.7],[74,.35],[36,.62],[58,.9],[68,.08]].map(([q,d])=>{const u=(t+d)%1;return op(1-u**4,punto(q,58+u*42,4.2,'#241d3d'))}).join('')+trazo(`M${x-a} ${y}v10a${a} ${b} 0 0 0 ${2*a} 0v-10`,B,4.6,TONO.P[0])+malla+ovalo(x,y,a,b,'none',B,4.6)+[[38,28],[60,34]].map(([q,z])=>punto(q,z,7,'#241d3d',B,2.4)).join('')}},
 {pose:.7,arte(t){ // Dos hojas que se juntan en un punto, sobre una recta.
  const u=mezcla(-34,34,fase(t,.05,.95)),y=x=>13*Math.sqrt(Math.abs(x+36)/8);
  const h=s=>linea(veces(21,i=>{const x=-36+72*i/20;return [52+x,42-s*y(x)*.95]}),B,4.6);
  return h(1)+h(-1)+linea([[14,90],[92,90]],B,4)+linea([[52+u,90],[52+u,42-y(u)*.95]],B,2,'none','stroke-dasharray="3 5"')+[42-y(u)*.95,42+y(u)*.95].map(q=>punto(52+u,q,6,'#241d3d',B,2)).join('')+punto(52+u,90,6.5,'#241d3d',B,2)}},
 {pose:1,arte(t){ // Dos piezas de rompecabezas que embonan.
  const s=22*(1-fase(t,.1,.75)),A='M14 28H50V42a8 8 0 1 1 0 18V76H14Z',Z='M50 28H90V76H50V60a8 8 0 1 0 0-18Z';
  return `<g transform="translate(${n2(-s*.5)} 0)">${trazo(A,B,3,B)}</g><g transform="translate(${n2(s*.8)} 0)">${trazo(Z,B,3.4,'rgba(36,29,61,.82)')}</g>`}},
 {pose:.8,arte(t){ // F con uno y luego dos signos más.
  const a=fase(t,.05,.3),b=fase(t,.45,.7);return `<text class="mi" x="38" y="74" font-size="66" text-anchor="middle" fill="${B}" style="font-family:KaTeX_Math">F</text>`+[[70,34,a],[88,34,b]].map(([x,y,o])=>op(Math.max(o,t===0?1:0),linea([[x-7,y],[x+7,y]],B,5)+linea([[x,y-7],[x,y+7]],B,5))).join('')}}
];
const FORMA='M12 4L93 8Q100 9 99 17L101 90Q101 98 93 99L14 101Q5 101 5 92L3 13Q3 5 12 4Z';
const pose=i=>ARTE[i]?.pose??.6;
export const hayEmblema=i=>Boolean(ARTE[i]);
export function emblema(i,t=pose(i)){
 const c=CAPITULOS[i],tono=TONO[c.T],s=veces(8,j=>`M-6 ${8+j*14}Q30 ${2+j*14} 56 ${9+j*14}T110 ${6+j*14}`).join('');
 return `<path d="${FORMA}" fill="${tono[0]}"/><path d="${s}" fill="none" stroke="${tono[1]}" stroke-width="5" stroke-dasharray="3 7" clip-path="url(#ep)"/><g class="arte-emblema">${dibujaArte(i,t)}</g>`;
}
export const dibujaArte=(i,t)=>ARTE[i]?conPaleta({lamina:TONO[CAPITULOS[i].T][0],papel:'#ffffff'},()=>ARTE[i].arte(t)):'';
export const dibujaEmblema=(i,{t,clase=''}={})=>`<svg class="emblema ${clase}" viewBox="0 0 104 104" aria-hidden="true">${emblema(i,t)}</svg>`;

// ---------- El viento ----------
// Pasa por las parcelas en orden, dice el nombre del capítulo y su refrán. Se detiene con el botón o al salir de la vista.
export function soplar(){
 const el=document.querySelector('.portada');if(!el)return;
 const ps=[...el.querySelectorAll('[data-parcela]')].sort((a,b)=>a.dataset.parcela-b.dataset.parcela),cifras=[...el.querySelectorAll('[data-cifra]')].sort((a,b)=>a.dataset.cifra-b.dataset.cifra);
 const dice=el.querySelector('.refran'),toca=el.querySelector('.toca'),quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let anda=false,visible=true,reloj=0,i=0;
 const nombra=k=>{
  i=k;ps.forEach((p,j)=>p.classList.toggle('soplo',j===k));cifras.forEach((p,j)=>p.classList.toggle('soplo',j===k));
  const c=CAPITULOS[k],a=dice.querySelector('a'),h=ps[k].getAttribute('href');
  dice.querySelector('strong').textContent=c.refran;a.textContent=`${c.n}. ${c.titulo}`;if(h)a.setAttribute('href',h);else a.removeAttribute('href');
 };
 const sigue=()=>{clearTimeout(reloj);if(!anda||!visible)return;reloj=setTimeout(()=>{nombra((i+1)%ps.length);sigue()},4200)};
 const luz=()=>{toca.classList.toggle('tocando',anda);toca.setAttribute('aria-label',anda?'Detener el viento':'Que corra el viento')};
 toca.addEventListener('click',()=>{anda=!anda;luz();if(anda){nombra((i+1)%ps.length);sigue()}else clearTimeout(reloj)});
 ps.forEach((p,k)=>{const f=()=>{nombra(k);sigue()};p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')f()});p.addEventListener('focus',f)});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;el.classList.toggle('lejos',!visible);sigue()}).observe(el);
 nombra(0);if(!quieto){anda=true;luz();sigue()}
}
