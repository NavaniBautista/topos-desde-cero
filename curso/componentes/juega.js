// Juega primero: subir y bajar pedazos hasta que coincidan donde se enciman.
// En una fila siempre se puede. En redondo no, y el desacuerdo solo cambia de lugar: es la primera cohomología del círculo.
import {C,linea,trazo,texto,fuerte,punto,veces,junta,mezcla,n2,op,ovalo,suave} from './dibujo.js';
const TP=['X','Y','T','R'],PASO=[24,54];
const RONDAS=[
 {corte:[[34,196],[150,312],[266,428],[382,526]],empieza:[2,-1,3,0],dice:'<p>Un paisaje se partió en cuatro pedazos y cada uno quedó a su propia altura. Súbelos y bájalos hasta que <strong>coincidan donde se enciman</strong>.</p>'},
 {corte:[[-16,106],[74,196],[164,286],[254,376]],empieza:[0,1,0,1],dice:'<p>Ahora el camino da la vuelta completa, así que el último pedazo también se encima con el primero. ¿Puedes hacer que los <strong>cuatro</strong> traslapes coincidan?</p>'}
];
const cerro=x=>205-46*Math.sin(x*.0155-.9)-20*Math.sin(x*.041+.4);
// En redondo, el camino es una rampa que sube un escalón por vuelta.
const giro=(g,z)=>{const a=(g-90)*Math.PI/180;return [280+190*Math.cos(a),206+70*Math.sin(a)-z*PASO[1]]};
export const desacuerdos=(r,d)=>r?veces(4,i=>i<3?d[i+1]-d[i]:d[0]-d[3]-1):veces(3,i=>d[i+1]-d[i]);
export function paisaje(r,d,listo=0){
 const {corte}=RONDAS[r],mal=desacuerdos(r,d);let s='';
 if(!r){
  s+=mal.map((m,i)=>{const a=corte[i+1][0],b=corte[i][1];return `<rect x="${a}" y="24" width="${b-a}" height="252" rx="8" fill="${C[m?'Qs':'Ss']}"/>`}).join('');
  s+=corte.map(([a,b],i)=>linea([[a,286+i%2*9],[b,286+i%2*9]],C[TP[i]],4)).join('');
  s+=corte.map(([a,b],i)=>{const p=veces(33,j=>{const x=mezcla(a,b,j/32);return [x,cerro(x)-d[i]*PASO[0]]});return linea(p,C.lamina,13)+linea(p,C[TP[i]],7.5)+punto(...p[0],5.5,C[TP[i]],C.lamina,2)+punto(...p[32],5.5,C[TP[i]],C.lamina,2)}).join('');
  if(listo)s+=op(listo,linea(veces(101,j=>{const x=mezcla(34,526,j/100);return [x,cerro(x)-d[0]*PASO[0]]}),C.S,9));
 }else{
  s+=ovalo(280,266,190,70,C.niebla,C.linea,2);
  const alto=(i,g)=>d[i]+g/360-.5,tira=(i,a,b)=>veces(25,j=>giro(mezcla(a,b,j/24),alto(i,mezcla(a,b,j/24))));
  // De atrás hacia adelante, para que los pedazos de enfrente tapen a los del fondo.
  const trozos=corte.flatMap(([a,b],i)=>veces(8,j=>{const u=mezcla(a,b,j/8),v=mezcla(a,b,(j+1)/8);return {i,p:tira(i,u,v),z:Math.sin(((u+v)/2-90)*Math.PI/180),u,v}})).sort((x,y)=>x.z-y.z);
  s+=mal.map((m,i)=>{const g=i<3?(corte[i][1]+corte[i+1][0])/2:0,A=giro(g,alto(i,i<3?g:360)),B=giro(g,alto((i+1)%4,g));return m?linea([A,B],C.Q,3,'none','stroke-dasharray="3 7"'):''}).join('');
  s+=trozos.map(t=>linea([...t.p,...t.p.map(([x,y])=>[x,y+13]).reverse()],C.lamina,1.5,C[TP[t.i]])).join('');
  s+=mal.map((m,i)=>{const g=i<3?(corte[i][1]+corte[i+1][0])/2:0,A=giro(g,alto(i,i<3?g:360)),B=giro(g,alto((i+1)%4,g)),p=[(A[0]+B[0])/2,(A[1]+B[1])/2+6];return punto(...p,12,C[m?'Q':'S'],C.lamina,2.5)+(m?trazo(`M${n2(p[0]-4.4)} ${n2(p[1]-4.4)}l8.8 8.8m0-8.8l-8.8 8.8`,C.sobre,2.6):trazo(`M${n2(p[0]-5)} ${n2(p[1]+.4)}l3.8 4 6.4-8`,C.sobre,2.6))}).join('');
 }
 return `<svg viewBox="0 0 560 ${r?346:306}" role="img" aria-label="${r?'Cuatro tramos de una rampa en redondo':'Cuatro pedazos de un cerro'}">${s}</svg>`;
}
const flecha=u=>`<svg class="icono" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${u?'m5 15 7-7 7 7':'m5 9 7 7 7-7'}"/></svg>`;
export const marcoJuego=()=>`<div class="juego" id="juego"><div class="tapete">${paisaje(0,RONDAS[0].empieza)}</div><div class="platica"><h3>Arma el paisaje</h3><div class="dicho" role="status">${RONDAS[0].dice}</div><div class="perillas">${TP.map((T,i)=>`<div class="perilla" role="group" aria-label="Pedazo ${i+1}" style="--c:var(--${T});--cs:var(--${T}s);--ct:var(--${T}t)"><button type="button" data-pieza="${i}" data-va="1" aria-label="Subir el pedazo ${i+1}">${flecha(1)}</button><b>${i+1}</b><button type="button" data-pieza="${i}" data-va="-1" aria-label="Bajar el pedazo ${i+1}">${flecha(0)}</button></div>`).join('')}</div><div class="entradas"><button type="button" class="boton" data-sigue hidden></button><button type="button" class="linea-boton" data-otra>Otra vez</button></div></div></div>`;
export function jugar(){
 const el=document.getElementById('juego');if(!el)return ()=>{};
 const tapete=el.querySelector('.tapete'),dicho=el.querySelector('.dicho'),sigue=el.querySelector('[data-sigue]'),botones=[...el.querySelectorAll('[data-pieza]')];
 const quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let r=0,d=[...RONDAS[0].empieza],ve=[...d],toques=0,solos=0,acabo=false,listo=0,req=0;
 const pinta=()=>{tapete.innerHTML=paisaje(r,ve,listo)};
 const anima=()=>{cancelAnimationFrame(req);const de=[...ve],a=performance.now(),paso=t=>{const u=quieto?1:Math.min(1,(t-a)/240);ve=de.map((x,i)=>u>=1?d[i]:mezcla(x,d[i],suave(u)));pinta();if(u<1)req=requestAnimationFrame(paso);else if(acabo&&!r&&listo<1){listo=quieto?1:Math.min(1,listo+.08);req=requestAnimationFrame(paso)}};req=requestAnimationFrame(paso)};
 const boton=(t)=>{sigue.hidden=!t;if(t)sigue.textContent=t};
 function empieza(k){r=k;d=[...RONDAS[k].empieza];ve=[...d];toques=solos=0;acabo=false;listo=0;dicho.innerHTML=RONDAS[k].dice;boton('');botones.forEach(b=>{b.disabled=false});pinta()}
 function rinde(){
  acabo=true;boton('');
  dicho.innerHTML='<p><strong>No se puede.</strong> Al dar la vuelta completa el camino sube un escalón. Suma los cuatro desacuerdos, con su signo, y siempre sale lo mismo, por más que muevas los pedazos.</p><p>Cada pedazo está bien y cada traslape se arregla. Lo que falla no está en ningún lugar, está en <strong>el conjunto</strong>. Los topos se inventaron para medir ese tipo de estorbo.</p>';
 }
 function mueve(i,v){
  if(acabo||Math.abs(d[i]+v)>(r?2:4))return;
  d[i]+=v;toques++;const mal=desacuerdos(r,d).filter(x=>x).length;
  if(!mal){acabo=true;botones.forEach(b=>{b.disabled=true});boton('Ahora en redondo');dicho.innerHTML='<p><strong>Pegó.</strong> Los pedazos coinciden en cada traslape, y con eso basta para que haya un solo paisaje completo.</p><p>Coincidir de dos en dos es una condición local. El paisaje es global. Pasar de una cosa a la otra es de lo que trata este curso.</p>'}
  else if(!r)dicho.innerHTML=`<p>${mal===1?'Falta que coincida un traslape.':'Faltan '+mal+' traslapes.'} La franja se pone verde cuando los dos pedazos van a la misma altura.</p>`;
  else{
   if(mal===1)solos++;
   dicho.innerHTML=solos<2?`<p>${mal===1?'Solo queda un desacuerdo. A ver si lo arreglas.':'Hay '+mal+' desacuerdos.'}</p>`:`<p>${mal===1?'Otra vez queda uno.':'Hay '+mal+' desacuerdos.'} Cuando lo arreglas aquí, aparece en otro lado.</p>`;
   if(toques>=6||solos>=2)boton('¿Sí se puede?');
  }
  anima();
 }
 botones.forEach(b=>b.addEventListener('click',()=>mueve(+b.dataset.pieza,+b.dataset.va)));
 sigue.addEventListener('click',()=>{if(!r)empieza(1);else rinde()});
 el.querySelector('[data-otra]').addEventListener('click',()=>empieza(r));
 pinta();
 return pinta;
}
