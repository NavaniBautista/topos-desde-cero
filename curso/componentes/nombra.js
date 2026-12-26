// Dice qué es cada signo de una fórmula al pasar por encima o al tocarlo. Lo mismo está escrito en la guía de colores.
const DICE={cat:'una categoría',fle:'una flecha',sig:'una flecha',obj:'un objeto',fun:'un funtor',cri:'una criba',tra:'una transformación natural',yon:'el funtor de Yoneda',est:'un objeto cualquiera'};
// En la parte de lógica, los tipos y los símbolos de función llevan el color de lo que serán en una categoría.
const LOGICA={fle:'una flecha, o un símbolo de función',obj:'un objeto, o un tipo'};
const SIGNOS=Object.keys(DICE).map(k=>'.s-'+k).join(',');

export function nombrar(){
 const nota=document.createElement('div');nota.className='nota-signo';nota.hidden=true;nota.setAttribute('aria-hidden','true');document.body.append(nota);
 let visto=null,reloj=0;
 const quita=()=>{clearTimeout(reloj);visto?.classList.remove('visto');visto=null;nota.hidden=true};
 function muestra(s){
  if(s===visto)return;
  quita();visto=s;s.classList.add('visto');
  const k=[...s.classList].find(c=>c.slice(0,2)==='s-').slice(2),parte=s.closest('[data-parte]')?.dataset.parte;
  nota.textContent=parte==='5'&&LOGICA[k]||DICE[k];nota.hidden=false;
  const r=s.getBoundingClientRect(),w=nota.offsetWidth,h=nota.offsetHeight,x=r.left+r.width/2-w/2,arriba=r.top-h-8>64;
  nota.style.left=Math.max(6,Math.min(document.documentElement.clientWidth-w-6,x))+'px';nota.style.top=(arriba?r.top-h-8:r.bottom+8)+'px';
 }
 // Dentro de un enlace o de un botón la fórmula no lleva colores, y ahí tocar sirve para otra cosa.
 const signo=e=>{const s=e.target.closest?.(SIGNOS);return s&&!s.closest('a,button,summary,label')?s:null};
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const s=signo(e);if(s)muestra(s);else if(visto)quita()});
 document.addEventListener('click',e=>{const s=signo(e);if(!s)return quita();muestra(s);clearTimeout(reloj);reloj=setTimeout(quita,2600)});
 addEventListener('scroll',()=>{if(visto)quita()},{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')quita()});
}
