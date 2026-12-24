// Una escena es una función pura del estado: ningún cuadro depende del anterior.
// Los pasos dicen a qué estado se llega; el reproductor interpola. Así cada instante se puede imprimir y probar.
import {mezcla,entre,suave} from './dibujo.js';

export const mezclar=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mezcla(x,b[i],t)):mezcla(a,b,t);
export const igual=(a,b)=>Array.isArray(a)?a.every((x,i)=>Math.abs(x-b[i])<1e-6):Math.abs(a-b)<1e-6;

export function escena(def){
 const {inicio,pasos,cartel=pasos.length-1,ajuste={},libre={},controles=[],sueltos=[]}=def;
 const estados=[];let ultimo=inicio;
 for(const [i,p] of pasos.entries()){
  const sig={...ultimo};
  for(const [k,v] of Object.entries(p.a)){
   if(!(k in inicio))throw Error('Estado desconocido '+k+' en el paso '+i);
   sig[k]=typeof v==='function'?v(1):v;
  }
  estados.push(sig);ultimo=sig;
 }
 for(const k of [...Object.keys(ajuste),...Object.keys(libre),...controles.map(c=>c.clave),...sueltos])if(!(k in inicio))throw Error('Falta el valor inicial de '+k);
 const antes=i=>i>0?estados[i-1]:inicio;
 // Estado en la fracción u del paso i. Cada variable puede ocupar solo una ventana del paso.
 function en(i,u){
  if(u>=1)return estados[i];
  const {a,ventana={},parejo}=pasos[i],de=antes(i),s={...de};
  for(const [k,v] of Object.entries(a)){
   const [p,q]=ventana[k]||[0,1],t=entre((u-p)/(q-p));
   s[k]=typeof v==='function'?v(t):mezclar(de[k],v,parejo||k==='t'?t:suave(t));
  }
  return s;
 }
 const quieto=i=>pasos[i].quieto===undefined?estados[i]:en(i,pasos[i].quieto);
 const tocadas=new Set([...controles.map(c=>c.clave),...sueltos]);
 const base={...estados[cartel],...ajuste};
 // Al explorar, lo que no depende de un control pasa a la vista completa.
 const abierto={};
 for(const k of Object.keys(inicio))if(!tocadas.has(k))abierto[k]=k in libre?libre[k]:base[k];
 return {controles,sueltos,asas:[],forma:'una',...def,estados,antes,en,quieto,base,abierto};
}
