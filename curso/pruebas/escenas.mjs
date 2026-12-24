// Revisa las figuras sin navegador: que cada cuadro se pueda dibujar y que cada reto tenga solución.
//   node pruebas/escenas.mjs
import {catalogo} from '../componentes/catalogo.js';
import {valorEn} from '../componentes/dibujo.js';
const malo=/NaN|undefined|Infinity|\[object/,fallas=[];let cuadros=0,retos=0;
const azar=(s=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296})(20261223);
for(const [n,e] of Object.entries(catalogo)){
 const mira=(S,donde)=>{
  cuadros++;let t;try{t=e.dibuja(S).join('')+e.lee(S)}catch(x){fallas.push(`${n}, ${donde}: ${x.message}`);return}
  const m=malo.exec(t);if(m)fallas.push(`${n}, ${donde}: aparece ${m[0]} cerca de «${t.slice(Math.max(0,m.index-60),m.index+30)}»`);
 };
 mira(e.base,'cartel');
 for(const i of e.pasos.keys())for(let k=0;k<=12;k++)mira(e.en(i,k/12),`paso ${i+1} al ${Math.round(k/.12)} %`);
 // Estados que se alcanzan con los controles, con lo que se pulsa y con lo que se arrastra en el dibujo.
 const libre={...e.base,...e.abierto},uno=(k,m)=>Array.from({length:m},(_,i)=>i===k?1:0);
 const cambia=S=>{
  const pulsables=e.zonas?e.zonas(S).map(z=>z.parche):[],c=e.controles[Math.floor(azar()*e.controles.length)];
  if(e.asas.length&&(!c&&!pulsables.length||azar()<.4)){const h=e.asas[Math.floor(azar()*e.asas.length)],k=Math.floor(azar()*4),T={...S};for(let i=Math.floor(azar()*6);i>=0;i--)Object.assign(T,h.tecla(T,[1,-1,0,0][k],[0,0,1,-1][k]));return T}
  if(pulsables.length&&(!c||azar()<.5))return {...S,...pulsables[Math.floor(azar()*pulsables.length)]};
  if(!c)return S;
  return {...S,[c.clave]:c.clase==='barra'?valorEn(c,Math.floor(azar()*(c.cuenta+1))):uno(Math.floor(azar()*c.opciones.length),c.opciones.length)};
 };
 let S=libre;for(let k=0;k<40;k++){S=cambia(S);mira(S,'con los controles')}
 if(!e.meta){fallas.push(n+': no tiene reto');continue}
 retos++;
 if(e.meta(libre))fallas.push(n+': el reto ya está resuelto al empezar');
 // Primero todas las combinaciones de controles, si son pocas. Después, al azar.
 let sale=false;const cs=e.controles,total=cs.reduce((a,c)=>a*(c.clase==='barra'?c.cuenta+1:c.opciones.length),1);
 if(total<=60000&&!e.zonas&&!e.sueltos.length)for(let i=0;i<total&&!sale;i++){let r=i;const T={...libre};for(const c of cs){const m=c.clase==='barra'?c.cuenta+1:c.opciones.length;T[c.clave]=c.clase==='barra'?valorEn(c,r%m):uno(r%m,m);r=Math.floor(r/m)}sale=e.meta(T)}
 for(let v=0;v<400&&!sale;v++){S=libre;for(let k=0;k<400&&!sale;k++){S=cambia(S);sale=e.meta(S)}}
 if(!sale)fallas.push(n+': no encontré cómo resolver el reto'+(e.sueltos.length?' (tiene puntos que se arrastran: '+e.sueltos.join(', ')+')':''));
}
if(fallas.length){console.error(fallas.join('\n'));process.exit(1)}
console.log(`${Object.keys(catalogo).length} figuras, ${cuadros} cuadros y ${retos} retos con solución.`);
