// Reproductor de escenas: explicación por pasos, controles que siempre responden y un reto que se comprueba solo.
import {xml,entre,suave,valorEn,indiceDe,cual,uno,rotula,llana,letras} from './dibujo.js';
import {mezclar,igual} from './guion.js';
import {narrador,RITMO} from './voz.js';

export const quietud=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const espera=ms=>Math.max(1700,900+ms);
// La ventana de cada panel: dónde empieza y cuánto mide.
const medidas=e=>e.tam||[520,340];
const ventana=(e,i)=>e.vista||[0,0,...(Array.isArray(medidas(e)[0])?medidas(e)[i]:medidas(e))];

const mando=(nombre,p,S)=>{
 const id='mando-'+nombre+'-'+p.clave,color=`style="--c:var(--${p.tipo});--ct:var(--${p.tipo}t);--cs:var(--${p.tipo}s)`;
 if(p.clase==='barra'){
  const i=indiceDe(p,S[p.clave]);
  return `<div class="barra" ${color}"><label for="${id}">${rotula(p.nombre)}</label><input id="${id}" data-clave="${p.clave}" type="range" min="0" max="${p.cuenta}" step="1" value="${i}" aria-valuetext="${xml(p.ver(S[p.clave]))}" style="--lleno:${100*i/p.cuenta}%"><output for="${id}">${xml(p.ver(S[p.clave]))}</output></div>`;
 }
 const k=cual(S[p.clave]);
 return `<div class="elige" role="group" aria-label="${xml(llana(p.nombre))}" ${color}"><span>${rotula(p.nombre)}</span><div>${p.opciones.map((o,i)=>`<button type="button" data-clave="${p.clave}" data-i="${i}" aria-pressed="${i===k}">${o}</button>`).join('')}</div></div>`;
};

// HTML inicial: muestra el paso más representativo y todo el relato se puede leer sin JavaScript.
export function panelInicial(nombre,e,{iconos,pregunta,relato,reto,tipos}){
 letras(tipos);const S=e.base,n=relato.length;
 const arte=e.dibuja(S).map((p,i)=>{const [,,w,h]=ventana(e,i);return p.startsWith('<svg')?`<div class="panel"><div class="tinta" style="aspect-ratio:${w}/${h}">${p}</div></div>`:`<div class="panel texto"><div class="tinta libre">${p}</div></div>`}).join('');
 const marcas=relato.map(({titulo},i)=>`<button type="button" class="tramo" aria-label="Paso ${i+1} de ${n}. ${titulo.llano}" title="${titulo.llano}"><i></i></button>`).join('');
 const dicho=relato.map(({titulo,texto,voz,dura})=>`<li data-voz="${xml(voz)}"${dura?` data-dura="${dura}"`:''}><strong>${titulo.html}</strong><span>${texto}</span></li>`).join('');
 const mandos=e.controles.map(p=>mando(nombre,p,S)).join('');
 const accion=e.accion?`<button type="button" class="lanzar">${iconos.play}<span>${xml(e.accion.nombre)}</span></button>`:'';
 return `<div class="lab"><div class="arte ${e.forma}">${arte}</div>
<div class="guion"><div class="mando"><button type="button" class="redondo antes" aria-label="Paso anterior">${iconos.izq}</button><button type="button" class="toca" aria-label="Reproducir la explicación">${iconos.pausa}${iconos.play}${iconos.otra}</button><button type="button" class="redondo despues" aria-label="Paso siguiente">${iconos.der}</button></div>
<div class="relato"><div class="tramos" role="group" aria-label="Pasos de la explicación">${marcas}</div><ol aria-live="polite"><li class="pregunta activo"><strong>${pregunta}</strong><span>Pulsa ▶ para ver y oír la explicación en ${n} pasos, o avanza con las flechas a tu ritmo.</span></li>${dicho}</ol></div></div>
<div class="explora"><h4>Explora</h4><div class="mandos">${mandos}${accion}<p class="lee" aria-live="off">${e.lee(S)}</p></div></div>
<div class="reto"><h4>Reto</h4><p><span class="meta">${reto.texto}</span> <span class="logro" hidden>${iconos.check}${reto.listo}</span></p></div></div>`;
}

export function montar(catalogo,almacen,{alEmpezar=()=>{}}={}){
 const visor=document.getElementById('visor'),hueco=visor.querySelector('.visor-hueco');
 const jugadores=[];
 let activo=null,abierto=null,ritmo=RITMO,habla=almacen.voz;
 const narra=narrador();
 const calma=()=>Boolean(quietud?.matches);
 // Con la voz callada hay que leer, y para eso la pausa solo se acorta arriba de la velocidad inicial.
 const lectura=()=>ritmo>1?Math.max(1,ritmo/RITMO):ritmo;

 function jugador(el){
  const nombre=el.dataset.lab,e=catalogo[nombre],{estados,pasos,controles,abierto:vista,accion,asas,zonas,meta}=e;
  const lab=el.querySelector('.lab'),n=pasos.length;
  const tintas=[...lab.querySelectorAll('.tinta')],paneles=[...lab.querySelectorAll('.panel')];
  const marcas=[...lab.querySelectorAll('.tramo')],dicho=[...lab.querySelectorAll('.relato li')];
  const boton=lab.querySelector('.toca'),antes=lab.querySelector('.antes'),despues=lab.querySelector('.despues');
  const lee=lab.querySelector('.lee'),lanza=lab.querySelector('.lanzar'),reto=lab.querySelector('.reto');
  const barras=controles.filter(p=>p.clase==='barra').map(p=>{const caja=lab.querySelector('input[data-clave="'+p.clave+'"]');return {p,caja,sale:caja.nextElementSibling,visto:null}});
  const eligen=controles.filter(p=>p.clase==='elige').map(p=>({p,botones:[...lab.querySelectorAll('button[data-clave="'+p.clave+'"]')],visto:null}));
  const final=i=>calma()?e.quieto(i):estados[i];
  let S={...e.base},k=-1,modo='reposo',tarea=null,cuadro=0,pendiente=0,seguido=false,dicha=null;

  // Puntos que se arrastran y zonas que se pulsan: botones encima del dibujo.
  const agarres=asas.map(h=>{
   const b=document.createElement('button');b.type='button';b.className='asa';b.style.setProperty('--c',`var(--${h.tipo||'N'})`);
   b.setAttribute('aria-label',h.nombre+'. Arrástralo o usa las flechas del teclado');
   paneles[h.panel||0].append(b);
   const [X,Y,W,H]=ventana(e,h.panel||0);let tomado=false;
   const lleva=ev=>{const r=paneles[h.panel||0].querySelector('.tinta').getBoundingClientRect();explorar(ajusta(h.pon(S,X+(ev.clientX-r.left)/r.width*W,Y+(ev.clientY-r.top)/r.height*H)))};
   b.addEventListener('pointerdown',ev=>{if(ev.button)return;tomado=true;b.setPointerCapture?.(ev.pointerId);b.classList.add('tomada');lleva(ev);ev.preventDefault();b.focus({preventScroll:true})});
   b.addEventListener('pointermove',ev=>{if(tomado)lleva(ev)});
   for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{tomado=false;b.classList.remove('tomada')});
   b.addEventListener('keydown',ev=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key];
    if(!d||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    ev.preventDefault();ev.stopPropagation();explorar(ajusta(h.tecla(S,...d)));
   });
   return {h,b};
  });
  const puestas=(zonas?zonas(S):[]).map((z,i)=>{
   const b=document.createElement('button');b.type='button';b.className='zona'+(z.w?' recta':'');
   b.addEventListener('click',()=>{const q=zonas(S)[i];if(q.parche)explorar(q.parche,q.ms??480)});
   paneles[z.panel||0].append(b);return b;
  });
  const ajusta=p=>{const s={...p};for(const {p:q} of barras)if(q.clave in s)s[q.clave]=valorEn(q,indiceDe(q,s[q.clave]));return s};

  function pinta(listo=false){
   if(!listo){letras(el.dataset.letras);const a=e.dibuja(S);tintas.forEach((x,i)=>{x.innerHTML=a[i]});lee.innerHTML=e.lee(S)}
   for(const b of barras){
    const i=indiceDe(b.p,S[b.p.clave]),x=(S[b.p.clave]-b.p.min)/b.p.paso;
    if(b.visto!==x){
     b.visto=x;if(Number(b.caja.value)!==i)b.caja.value=String(i);
     b.caja.style.setProperty('--lleno',100*entre(x/b.p.cuenta)+'%');
     const t=b.p.ver(valorEn(b.p,i));b.sale.value=t;b.caja.setAttribute('aria-valuetext',t);
    }
   }
   for(const q of eligen){const i=cual(S[q.p.clave]);if(q.visto!==i){q.visto=i;q.botones.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}}
   for(const {h,b} of agarres){
    const p=h.donde(S),[X,Y,W,H]=ventana(e,h.panel||0);b.hidden=!p;
    if(p){b.style.left=(p[0]-X)/W*100+'%';b.style.top=(p[1]-Y)/H*100+'%'}
   }
   if(zonas)zonas(S).forEach((z,i)=>{
    const b=puestas[i],[X,Y,W,H]=ventana(e,z.panel||0),t=b.style;
    t.left=(z.x-X)/W*100+'%';t.top=(z.y-Y)/H*100+'%';
    if(z.w){t.width=z.w/W*100+'%';t.height=z.h/H*100+'%'}else t.width=2*z.r/W*100+'%';
    if(b.getAttribute('aria-label')!==z.nombre)b.setAttribute('aria-label',z.nombre);
    if('puesta' in z)b.setAttribute('aria-pressed',String(Boolean(z.puesta)));
   });
  }

  // Una tarea es una lista de tramos con duración. Solo hay una a la vez.
  function late(ahora){
   cuadro=0;if(!tarea)return;
   tarea.t+=Math.min(60,ahora-(tarea.ult??ahora));tarea.ult=ahora;
   while(tarea){
    const p=tarea.lista[tarea.i],dura=typeof p.ms==='function'?p.ms():p.ms;
    // Si la velocidad cambia a medio tramo, se conserva la parte recorrida y el dibujo no brinca.
    if(p.duraba&&p.duraba!==dura)tarea.t*=dura/p.duraba;p.duraba=dura;
    if(p.aguarda&&p.aguarda())tarea.t=Math.min(tarea.t,dura-1);
    const u=dura<=0?1:entre(tarea.t/dura);
    p.paso?.(u);
    if(u<1)break;
    tarea.t-=Math.max(0,dura);tarea.i++;
    if(tarea.i>=tarea.lista.length){const f=tarea.fin;tarea=null;f?.();break}
   }
   if(tarea&&!cuadro)cuadro=requestAnimationFrame(late);
  }
  const corre=(lista,fin)=>{cancelAnimationFrame(cuadro);tarea={lista,i:0,t:0,fin};cuadro=requestAnimationFrame(late)};
  const alto=()=>{cancelAnimationFrame(cuadro);cuadro=0;tarea=null;lanza?.classList.remove('activo')};
  function hacia(fin,claves,ms){
   const de=Object.fromEntries(claves.map(q=>[q,S[q]]));
   return {ms:calma()?0:ms,paso(u){const v=suave(u);for(const q of claves)S[q]=mezclar(de[q],fin[q],v);S={...S};pinta()}};
  }
  const difieren=(fin,claves=Object.keys(fin))=>claves.filter(q=>!igual(S[q],fin[q]));

  function muestra(i){
   dicho.forEach((x,j)=>x.classList.toggle('activo',j===i+1));
   marcas.forEach((x,j)=>{x.classList.toggle('hecho',j<i);if(j!==i)x.style.setProperty('--u',0);if(j===i)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
   antes.setAttribute('aria-disabled',String(i<=0));despues.setAttribute('aria-disabled',String(i===n-1));
  }
  const llena=(i,u)=>marcas[i].style.setProperty('--u',u);
  function luz(estado){
   boton.classList.toggle('fin',estado==='fin');boton.classList.toggle('tocando',estado==='si');lab.classList.toggle('andando',estado==='si');
   boton.setAttribute('aria-label',estado==='si'?'Pausar la explicación':estado==='fin'?'Repetir la explicación':'Reproducir la explicación');
  }
  function entra(i,solo){
   reclama();alto();modo='guion';k=i;seguido=solo;dicha=null;lab.classList.add('en-guion');lab.classList.remove('libre');
   lee.setAttribute('aria-live','off');muestra(i);luz(solo?'si':'no');
   const b=pasos[i],falta=difieren(e.en(i,0)),li=dicho[i+1],dura=habla?1000*(li.dataset.dura||0):0,lista=[];
   // Con narración, el movimiento se estira hasta donde alcanza la frase y el paso termina cuando la voz termina.
   const voz=()=>dura/narra.paso(),ms=()=>{const m=calma()?0:b.ms/ritmo;return dura?Math.min(m*1.9,Math.max(m,voz()*.6)):m};
   const pausa=()=>dura?Math.max(0,voz()-ms())+500/ritmo:espera(li.textContent.length*42)/lectura();
   // Se habla desde el propio toque, porque los teléfonos no dejan empezar el sonido después.
   if(habla){narra.di(nombre+'-'+(i+1),li.dataset.voz);if(i<n-1)narra.prepara(nombre+'-'+(i+2))}else narra.calla();
   if(falta.length)lista.push(hacia(e.en(i,0),falta,360));
   lista.push({ms,paso(u){S={...(u<1?e.en(i,u):final(i))};pinta();llena(i,solo?u*ms()/(ms()+pausa()):u)}});
   const aguarda=()=>habla&&narra.hablando();
   if(solo)lista.push({ms:pausa,aguarda,paso:u=>llena(i,(ms()+u*pausa())/(ms()+pausa()))});
   else if(habla)lista.push({ms:300,aguarda}); // La figura sigue activa mientras se le oye, y se calla si se sale de la pantalla.
   corre(lista,()=>{llena(i,1);if(solo&&i<n-1)entra(i+1,true);else{luz(i===n-1?'fin':'no');if(activo===yo)activo=null}});
  }
  function pausa(){dicha=narra.pausa()||dicha;if(!tarea)return;tarea.quieta=true;cancelAnimationFrame(cuadro);cuadro=0;luz('no')}
  function alterna(){
   if(modo==='guion'&&tarea&&!tarea.quieta){
    if(lab.classList.contains('andando'))pausa();
    else entra(k<n-1&&!difieren(final(k)).length?k+1:k,true);
    return;
   }
   if(modo==='guion'&&tarea?.quieta){const m=dicha;reclama();dicha=null;tarea.quieta=false;tarea.ult=undefined;luz('si');if(habla)narra.sigue(m);cuadro=requestAnimationFrame(late);return}
   entra(modo==='guion'&&k<n-1?k+1:modo==='libre'&&k>0&&k<n-1?k:0,true);
  }
  // Avanzar durante un movimiento lo completa. Otra pulsación pasa al paso siguiente.
  function paso(d){
   if(modo==='libre'){entra(Math.max(k,0),false);return}
   if(d>0&&k>=0&&tarea&&difieren(final(k)).length){alto();S={...final(k)};pinta();llena(k,1);luz(k===n-1?'fin':'no');return}
   const a=k+d;if(a>=0&&a<n)entra(a,false);
  }
  function suelta(){
   reclama();narra.calla();dicha=null;
   if(modo==='libre')return;
   modo='libre';lab.classList.add('libre');lab.classList.remove('en-guion');lee.setAttribute('aria-live','polite');luz('no');
   if(k>=0)llena(k,1);
  }
  const acaba=()=>{if(activo===yo)activo=null};
  function explorar(parche,ms=0){
   suelta();clearTimeout(pendiente);pendiente=setTimeout(juzga,ms+460);
   if(!ms&&tarea?.asienta){S={...S,...parche};pinta();return}
   alto();
   if(ms&&!calma()){const f={...vista,...parche};corre([hacia(f,difieren(f),ms)],acaba);return}
   S={...S,...parche};pinta();
   const ocultas=difieren(vista).filter(q=>!(q in parche));
   if(ocultas.length){corre([hacia(vista,ocultas,420)],acaba);tarea.asienta=true}else acaba();
  }
  function juzga(){if(modo!=='libre'||reto.classList.contains('logrado')||!meta(S))return;logra();almacen.reto(nombre)}
  function logra(){reto.classList.add('logrado');reto.querySelector('.logro').hidden=false}
  function lanzar(){
   suelta();alto();
   const {clave,ms,de=0,hasta=1}=accion,resto=difieren(vista).filter(q=>q!==clave),lista=[];
   if(resto.length)lista.push(hacia(vista,resto,260));
   lista.push({ms:calma()?0:()=>ms/ritmo,paso(u){S={...S,[clave]:de+(hasta-de)*u};pinta()}});
   lanza.classList.add('activo');corre(lista,()=>{lanza.classList.remove('activo');acaba();juzga()});
  }
  function reinicia(){alto();narra.calla();dicha=null;S={...e.base};k=-1;modo='reposo';lab.classList.remove('libre','en-guion');muestra(-1);marcas.forEach(x=>x.style.setProperty('--u',0));luz('no');pinta()}
  function reclama(){if(activo&&activo!==yo)activo.pausa();alEmpezar();activo=yo}

  boton.addEventListener('click',alterna);
  antes.addEventListener('click',()=>paso(-1));despues.addEventListener('click',()=>paso(1));
  marcas.forEach((x,i)=>{
   x.addEventListener('click',()=>entra(i,false));
   x.addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const a={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:n-1}[ev.key];
    if(typeof a==='number'&&a>=0&&a<n){ev.preventDefault();ev.stopPropagation();entra(a,false);marcas[a].focus({preventScroll:true})}
   });
  });
  for(const b of barras){
   b.caja.addEventListener('input',()=>explorar({[b.p.clave]:valorEn(b.p,Number(b.caja.value))}));
   if(accion?.sola)b.caja.addEventListener('change',()=>{if(!calma())lanzar()});
  }
  for(const q of eligen)q.botones.forEach((b,i)=>b.addEventListener('click',()=>{
   if(accion?.sola&&!calma()){explorar({[q.p.clave]:uno(i,q.p.opciones.length)});lanzar()}
   else explorar({[q.p.clave]:uno(i,q.p.opciones.length)},620);
  }));
  lanza?.addEventListener('click',lanzar);
  const yo={el,nombre,lab,pausa,alterna,paso,reinicia,pinta,logra,estado:()=>S,explorar,repite(){if(modo==='guion'&&k>=0&&!tarea?.quieta)entra(k,seguido&&Boolean(tarea))}};
  muestra(-1);pinta(true);
  return yo;
 }

 const mira=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{
  for(const x of es)if(!visor.open&&!x.isIntersecting&&activo?.el===x.target)activo.pausa();
 }):null;
 for(const el of document.querySelectorAll('[data-lab]')){
  if(!catalogo[el.dataset.lab])continue;
  const j=jugador(el);jugadores.push(j);mira?.observe(el);
  if(almacen.retos.has(j.nombre))j.logra();
  el.querySelector('.ampliar').addEventListener('click',()=>abrir(j));
 }
 const listas=document.querySelectorAll('.ritmo');
 for(const b of listas)b.addEventListener('change',()=>{ritmo=Number(b.value);narra.ritmo(ritmo);for(const x of listas)x.value=b.value});
 const vozes=document.querySelectorAll('.voz'),muestraVoz=()=>{for(const x of vozes){x.setAttribute('aria-pressed',String(habla));x.title=habla?'Silenciar la narración':'Activar la narración'}};
 for(const b of vozes)b.addEventListener('click',()=>{habla=!habla;almacen.guardaVoz(habla);muestraVoz();if(habla)activo?.repite();else narra.calla()});
 muestraVoz();

 // El visor traslada la figura completa y la devuelve a su lugar.
 function abrir(j){
  if(visor.open)return;
  const vacio=document.createElement('div');vacio.className='vacio';vacio.style.height=j.lab.offsetHeight+'px';
  j.lab.replaceWith(vacio);hueco.replaceChildren(j.lab);
  visor.style.setProperty('--cap',getComputedStyle(j.el).getPropertyValue('--cap'));
  visor.querySelector('h2').textContent=j.el.getAttribute('aria-label');
  visor.querySelector('.visor-numero').textContent='Figura '+j.el.dataset.numero;
  abierto={j,vacio};visor.showModal();hueco.scrollTop=0;
 }
 function cerrar(){if(!abierto)return;const {j,vacio}=abierto;abierto=null;j.pausa();vacio.replaceWith(j.lab);hueco.replaceChildren()}
 visor.addEventListener('close',cerrar);
 visor.querySelector('.reinicia').addEventListener('click',()=>abierto?.j.reinicia());
 visor.addEventListener('keydown',ev=>{
  if(!abierto||ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,textarea,select,a'))return;
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();abierto.j.paso(ev.key==='ArrowLeft'?-1:1)}
  if(ev.key===' '&&!ev.target.matches('button')){ev.preventDefault();abierto.j.alterna()}
 });
 const pausarTodo=()=>activo?.pausa();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pausarTodo()});
 window.addEventListener('beforeprint',()=>{pausarTodo();if(visor.open)visor.close()});
 quietud?.addEventListener('change',pausarTodo);
 return {pausarTodo,repinta:()=>jugadores.forEach(j=>j.pinta()),jugadores};
}
