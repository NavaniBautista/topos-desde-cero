import {pintar} from './dibujo.js';
import {catalogo} from './catalogo.js';
import {montar} from './figuras.js';
import {soplar} from './campo.js';
import {jugar} from './juega.js';
import {mapa} from './mapa.js';

const id=x=>document.getElementById(x),todos=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='topos:';
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
const lista=k=>{try{const v=JSON.parse(lee(k));return Array.isArray(v)?v:[]}catch{return []}};

const indice=id('indice'),buscar=id('buscar'),campo=id('q'),hallazgos=id('hallazgos');
const formas=todos('form.ejercicio'),temario=todos('.temario a'),arriba=todos('.capitulos a'),metas=temario.map(a=>id(a.hash.slice(1)));
const resueltas=new Set(),retos=new Set(lista('retos'));
let marca=lee('leccion')||'',ultimo='',pedido=0;

// ---------- Avance ----------
const deLeccion=new Map();for(const f of formas){const l=f.closest('.leccion').id;deLeccion.set(l,[...(deLeccion.get(l)||[]),f.id])}
const resuelta=l=>(deLeccion.get(l)||['']).every(e=>resueltas.has(e));
let pintaMapa=null;
function avance(){
 id('cuenta').textContent=`${resueltas.size} de ${formas.length} ejercicios y ${retos.size} de ${todos('.reto').length} retos`;
 pintaMapa?.();
}
const almacen={retos,reto(n){retos.add(n);guarda('retos',JSON.stringify([...retos]));avance()},voz:lee('voz')!=='no',guardaVoz(v){guarda('voz',v?null:'no')}};
function anota(f,graba){
 resueltas.add(f.id);f.classList.add('resuelto');
 const l=f.closest('.leccion').id;if(resuelta(l))indice.querySelector(`[data-leccion="${l}"]`)?.classList.add('resuelto');
 if(graba)guarda('ejercicios',JSON.stringify([...resueltas]));
 avance();
}
function ejercicios(){
 const antes=lista('ejercicios');
 for(const f of formas){
  const dice=f.querySelector('small'),bp=f.querySelector('.pide-pista'),bs=f.querySelector('.pide-solucion'),pista=f.querySelector('.pista'),por=f.querySelector('.porque');
  const verPista=v=>{pista.hidden=!v;bp.setAttribute('aria-expanded',String(v));bp.textContent=v?'Ocultar pista':'Pista'};
  const verSol=v=>{por.hidden=!v;bs.setAttribute('aria-expanded',String(v));bs.textContent=v?'Ocultar solución':'Ver solución';if(v)verPista(false)};
  const limpia=()=>{dice.textContent='';todos('.opciones label',f).forEach(x=>x.classList.remove('bien','mal'))};
  bp.addEventListener('click',()=>{if(pista.hidden)verSol(false);verPista(pista.hidden)});
  bs.addEventListener('click',()=>verSol(por.hidden));
  f.addEventListener('change',()=>{limpia();verSol(false)});
  f.addEventListener('submit',e=>{
   e.preventDefault();limpia();
   const x=f.querySelector('input:checked');
   if(!x){dice.textContent='Elige una opción antes de comprobar.';f.querySelector('input').focus();return}
   const bien=x.value===f.dataset.respuesta;
   x.closest('label').classList.add(bien?'bien':'mal');dice.textContent=bien?'Correcto.':'Todavía no. Vuelve a intentar.';
   if(bien){anota(f,true);verSol(true)}
  });
  if(antes.includes(f.id))anota(f,false);
 }
}
// ---------- Lugar en la página ----------
function lugar(){
 pedido=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.avance').style.setProperty('--v',Math.min(1,Math.max(0,scrollY/Math.max(1,max))).toFixed(4));
 const corte=Math.min(innerHeight*.3,220);let k=0;
 for(let j=1;j<metas.length;j++){if(metas[j].getBoundingClientRect().top>corte)break;k=j}
 if(max>0&&scrollY>=max-4)k=metas.length-1;
 const a=metas[k];if(ultimo===a.id)return;ultimo=a.id;
 if(a.matches('.leccion')&&marca!==ultimo){marca=ultimo;guarda('leccion',marca)}
 const cap=a.closest('.capitulo')?.id;
 for(const e of [...temario,...arriba]){
  if(e.hash.slice(1)===(e.closest('.temario')?ultimo:cap))e.setAttribute('aria-current','location');else e.removeAttribute('aria-current');
 }
}
const pide=()=>{if(!pedido)pedido=requestAnimationFrame(lugar)};
function lleva(hash=location.hash,foco=false){
 if(!hash||hash.length>90)return;
 const n=id(decodeURIComponent(hash.slice(1)));if(!n||n.closest('dialog'))return;
 for(let p=n;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 if(foco){const h=n.matches('section')?n.querySelector('h2,h3,h4')||n:n;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
 if(n.id==='inicio')scrollTo(0,0);
 else lleva.fija(n,8)
 pide();
}
// Las lecciones que no se han visto tienen una altura calculada, y al acercarse toman la suya. Se corrige hasta que el lugar deja de moverse.
lleva.fija=(n,k)=>{
 n.scrollIntoView({block:'start',behavior:'instant'});const y=n.getBoundingClientRect().top;
 if(k)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(Math.abs(n.getBoundingClientRect().top-y)>1||k>6)lleva.fija(n,k-1)}));
};
// ---------- Búsqueda ----------
let fichas=null,filtro='todo';
const llano=n=>{const c=n.cloneNode(true);todos('.katex-mathml,svg,.enlace-seccion,.laminas,.arte,.mandos,.guion,.reto,noscript,.ejercicio,.sigue,.herramientas,.citas,.verso',c).forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
function junta(){
 const r=[];
 for(const n of todos('.leccion,.capitulo>header,[data-lab]')){
  const lec=n.closest('.leccion'),en=lec?llano(lec.querySelector('h3')):'';
  if(n.matches('[data-lab]')){const t='Figura '+n.dataset.numero+'. '+n.getAttribute('aria-label');r.push({a:'fig-'+n.dataset.lab,t,d:en,tipo:'figuras',x:normal(t+' '+en+' '+todos('.relato li',n).map(q=>q.textContent).join(' '))});continue}
  if(n.matches('header')){const t=llano(n.querySelector('h2'));r.push({a:n.parentElement.id,t,d:'Capítulo',tipo:'lecciones',x:normal(n.textContent)});continue}
  r.push({a:n.id,t:en,d:'Lección',tipo:'lecciones',x:normal(llano(n)+' '+n.dataset.corto)});
 }
 for(const f of todos('.glosario tbody tr')){const c=[...f.cells].map(x=>x.textContent.trim()),a=f.querySelector('td a');r.push({a:a.hash.slice(1),t:`${a.textContent} (${c[0]})`,d:'Palabra',tipo:'palabras',x:normal(c.slice(0,3).join(' '))})}
 return r;
}
function halla(){
 fichas??=junta();
 const t=normal(campo.value),ps=t.split(' '),v=fichas.filter(x=>(filtro==='todo'||filtro===x.tipo)&&ps.every(p=>x.x.includes(p)));
 if(t)v.sort((a,b)=>normal(b.t).includes(t)-normal(a.t).includes(t));
 id('cuantos').textContent=v.length===1?'1 resultado':v.length+' resultados';
 const f=document.createDocumentFragment();
 for(const x of v){const a=document.createElement('a'),s=document.createElement('small'),b=document.createElement('span');a.href='#'+x.a;s.textContent=x.d;b.textContent=x.t;a.append(s,b);f.append(a)}
 if(!v.length){const p=document.createElement('p');p.textContent='Nada con esas palabras. Prueba con «criba», «tallo» o «Yoneda».';f.append(p)}
 hallazgos.replaceChildren(f);hallazgos.scrollTop=0;
}
const filtra=t=>{filtro=t;for(const b of todos('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===t));halla()};
function abreBuscar(){figuras.pausarTodo();if(indice.open)indice.close();if(!buscar.open)buscar.showModal();campo.focus();campo.select();filtra(filtro)}
function abreIndice(){
 figuras.pausarTodo();
 const r=id('continuar'),n=metas.find(x=>x.id===marca&&x.matches('.leccion'));r.hidden=!n;
 if(n){r.href='#'+n.id;r.textContent='Seguir en la lección '+llano(n.querySelector('h3'))}
 indice.showModal();
 const c=indice.querySelector('[aria-current]');
 if(c){const l=indice.querySelector('.temario'),a=c.getBoundingClientRect(),b=l.getBoundingClientRect();l.scrollTop+=a.top-b.top-(b.height-a.height)/2}
}
function navegacion(){
 id('menuBtn').addEventListener('click',abreIndice);document.querySelector('[data-menu]').addEventListener('click',abreIndice);
 id('buscarBtn').addEventListener('click',abreBuscar);
 for(const d of todos('dialog')){
  d.querySelector('.cierra').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 }
 campo.addEventListener('input',halla);
 campo.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();hallazgos.querySelector('a')?.click()}
  // En un campo de búsqueda, Escape solo borra lo escrito. Aquí cierra a la primera.
  if(e.key==='Escape'){e.preventDefault();buscar.close()}
  if(e.key==='ArrowDown'){e.preventDefault();hallazgos.querySelector('a')?.focus()}
 });
 hallazgos.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||campo).focus()}
 });
 for(const b of todos('[data-filtro]'))b.addEventListener('click',()=>filtra(b.dataset.filtro));
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,[contenteditable=true]')&&!id('visor').open){e.preventDefault();abreBuscar()}});
 document.addEventListener('click',e=>{
  // Las parcelas de la portada son enlaces de SVG, que no tienen la propiedad hash.
  const a=e.target.closest('a[href^="#"]'),h=a?.getAttribute('href');
  if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button||!id(h.slice(1)))return;
  e.preventDefault();const d=a.closest('dialog');if(d)d.close();
  if(location.hash!==h){try{history.pushState(null,'',h)}catch{location.hash=h}}
  lleva(h,Boolean(d)||e.detail===0);
 });
 addEventListener('hashchange',()=>lleva());addEventListener('popstate',()=>lleva());
 addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);
 if('ResizeObserver' in window)new ResizeObserver(pide).observe(document.body);
}
// ---------- Modo noche ----------
function tema(){
 const b=id('temaBtn'),raiz=document.documentElement;
 const aplica=primera=>{
  const n=raiz.dataset.tema==='noche';pintar(n);b.setAttribute('aria-pressed',String(n));b.title=n?'Modo claro':'Modo noche';
  if(!primera||n){figuras.repinta();repintaJuego()}
 };
 b.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');aplica()});
 aplica(true);
 // En papel todo va en claro y con los pliegues abiertos. Al terminar, cada cosa vuelve a como estaba.
 let papel=false,pliegues=[];
 addEventListener('beforeprint',()=>{
  pliegues=todos('article details:not([open])');pliegues.forEach(d=>{d.open=true});
  if(raiz.dataset.tema==='noche'){papel=true;delete raiz.dataset.tema;aplica()}
 });
 addEventListener('afterprint',()=>{
  pliegues.forEach(d=>{d.open=false});pliegues=[];
  if(papel){papel=false;raiz.dataset.tema='noche';aplica()}
 });
}
for(const r of [...retos])if(!(r in catalogo))retos.delete(r);
const repintaJuego=jugar();
const figuras=montar(catalogo,almacen);
pintaMapa=mapa(resuelta);
soplar();
tema();navegacion();ejercicios();avance();
const llegada=location.hash;lleva();pide();
document.fonts.ready.then(()=>{pide();if(llegada&&location.hash===llegada&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')lleva()});
// Con la página ya abierta llegan las letras de los símbolos que salen más abajo. Así ninguna fórmula aparece a medias al bajar.
addEventListener('load',()=>setTimeout(()=>{for(const f of ['1em KaTeX_Size1','1em KaTeX_Size2','1em KaTeX_Size3','1em KaTeX_Caligraphic','italic 1em KaTeX_Main'])document.fonts.load(f).catch(()=>{})},1200));
