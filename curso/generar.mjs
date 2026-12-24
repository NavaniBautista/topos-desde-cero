// Lee contenido/ y escribe docs/index.html y docs/js/curso.js. No usa la red ni paquetes.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {empaca} from './empacar.mjs';
import {mates,fmt,esc,voz,ecuacion} from './marcado.mjs';
import {diagrama} from './diagrama.mjs';
import {panelInicial} from './componentes/figuras.js';
import {catalogo} from './componentes/catalogo.js';
import {RITMOS,RITMO} from './componentes/voz.js';
import {CAPITULOS,PARTES,campo,dibujaEmblema,dibujaGavilla,hayEmblema} from './componentes/campo.js';
import {marcoJuego} from './componentes/juega.js';
import {RUTAS} from './componentes/mapa.js';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),sitio='../docs',borrador=process.argv.includes('--borrador');
export const DIRECCION='https://navanibautista.github.io/topos-desde-cero/';
const REPO='https://github.com/NavaniBautista/topos-desde-cero';

const trazos={
 menu:'<path d="M3 6h18M3 12h18M3 18h13"/>',buscar:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 ampliar:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',cerrar:'<path d="M5 5l14 14M5 19 19 5"/>',
 play:'<path d="M7 5v14l12-7z" fill="currentColor"/>',pausa:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',otra:'<path d="M3 4v6h6M3.8 9a9 9 0 1 1 .6 7"/>',
 abajo:'<path d="m5 9 7 7 7-7"/>',izq:'<path d="m14 5-7 7 7 7"/>',der:'<path d="m10 5 7 7-7 7"/>',check:'<path d="m4 12 6 6L20 6"/>',
 enlace:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 con:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',sin:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>',
 luna:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>',sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>'};
const icono=(n,clase=n)=>`<svg class="icono ${clase}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${trazos[n]}</svg>`;
const iconos=Object.fromEntries(['play','pausa','otra','izq','der','check'].map(n=>[n,icono(n)]));
const medios=`<button type="button" class="voz" aria-pressed="true" aria-label="Narración en voz alta" title="Silenciar la narración">${icono('con')}${icono('sin')}</button><select class="ritmo" autocomplete="off" aria-label="Velocidad" title="Velocidad de la voz y del dibujo">${RITMOS.map(r=>`<option value="${r}"${r===RITMO?' selected':''}>${r}×</option>`).join('')}</select>`;
const cerrar=`<button class="cierra redondo" type="button" aria-label="Cerrar">${icono('cerrar')}</button>`;
const campos=s=>s.replace(/\s\|$/,'').split(' | ').map(x=>x.trim());
const color=T=>`style="--cap:var(--${T});--capt:var(--${T}t);--caps:var(--${T}s)"`;
const tsv=f=>lee(f).split('\n').filter(l=>l.trim()&&!l.startsWith('//')).map(l=>l.split(/\t+/).map(x=>x.trim()));

// ---------- Glosario y fuentes ----------
const fuentes=tsv('contenido/fuentes.tsv').map(([id,cita,url])=>({id,cita,url}));
const glosario=tsv('contenido/glosario.tsv').map(([lec,ingles,espanol,tambien,de])=>({lec,ingles,espanol,tambien:tambien==='-'?'':tambien,de:de&&de!=='-'?de.split(',').map(x=>x.trim()):[]}));
for(const g of glosario)for(const f of g.de)if(!fuentes.some(x=>x.id===f))throw Error('Fuente desconocida '+f+' en '+g.ingles);
const cita=ids=>ids.map(i=>`<a class="cita" href="#fuente-${i}" aria-label="Fuente ${i}">${i}</a>`).join('');
const citas=s=>s.replace(/\[@([\d,]+)\]/g,(_,v)=>`<span class="citas">${cita(v.split(','))}</span>`);
const F=s=>citas(fmt(s));
// Un párrafo que empieza con una marca es una marca mal puesta.
const P=s=>{if(/^[-+#@>%^=~:!?&|]/.test(s))throw Error('Esta línea quedó como párrafo: '+s.slice(0,90));return `<p>${F(s)}</p>`};
// Cada grabación guarda cuánto dura y la huella del texto con que se hizo. Si el texto cambia, hay que volver a grabar.
const grabado=existsSync(sitio+'/voz/indice.json')?JSON.parse(lee(sitio+'/voz/indice.json')):{},sinVoz=[],conVoz=new Set();
const graba=(clave,texto)=>{const [dura,huella]=grabado[clave]||[],ok=huella===createHash('sha1').update(texto).digest('hex').slice(0,10)&&existsSync(`${sitio}/voz/${clave}.mp3`);conVoz.add(clave);if(!ok)sinVoz.push(clave);return ok?dura:0};

// ---------- Contenido ----------
const capitulos=[],lecciones=[],ids=new Set(['inicio','motivacion','mapa','indice','buscar','visor','juego',...fuentes.map(f=>'fuente-'+f.id)]);
const unico=id=>{if(ids.has(id))throw Error('Id repetido '+id);ids.add(id);return id};
let html='',cap=null,lec=null,parte=null,partes=0,pasos=0,figuras=0,ejercicios=0;
const rotulo=t=>esc(voz(t));
const permalink=(id,t)=>`<a class="enlace-seccion" href="#${id}" aria-label="Enlace a ${rotulo(t)}" title="Enlace a esta sección">${icono('enlace')}</a>`;

function figura(filas,donde){
 const [id,nombre,pie,pregunta]=campos(filas[0].slice(2));
 const e=catalogo[id];if(!e)throw Error('Falta la escena '+id);
 const relato=[];let reto=null;
 for(const f of filas.slice(1)){
  // Un paso lleva título, texto y lo que dice la voz, escrito con palabras: ni cifras ni símbolos.
  const [a,b,x,y]=campos(f.slice(2));if(!b||y!==undefined||(x===undefined)===(f[0]==='-'))throw Error('Revisa el relato de '+id+': '+f);
  if(x&&(/[^a-záéíóúüñ\s.,¿?¡!]/i.test(x)||!/[.?!]$/.test(x)))throw Error(`La voz de ${id} solo lleva palabras y termina en punto: `+x);
  if(f[0]==='-')relato.push({titulo:{html:fmt(a),llano:esc(voz(a))},texto:fmt(b),voz:x,dura:graba(id+'-'+(relato.length+1),x)});
  else reto={texto:fmt(a),listo:fmt(b)};
 }
 if(!reto||relato.length!==e.pasos.length)throw Error(`El relato de ${id} tiene ${relato.length} pasos y la escena ${e.pasos.length}`);
 if(!pregunta)throw Error('Falta la pregunta de '+id);
 pasos+=relato.length;figuras++;lec.figura??=id;
 const num=donde+(lec.nfig?'bcd'[lec.nfig-1]:'');lec.nfig=(lec.nfig||0)+1;
 return `<figure class="escena" data-lab="${id}" data-numero="${num}" id="${unico('fig-'+id)}" aria-label="${rotulo(nombre)}"><figcaption><strong><span>Figura ${num}</span> ${fmt(nombre)}</strong>${fmt(pie)}</figcaption><div class="herramientas">${medios}<button class="ampliar" type="button" aria-label="Ampliar la figura ${num}" aria-haspopup="dialog" title="Ampliar la figura">${icono('ampliar','')}<span>Ampliar</span></button></div>${panelInicial(id,e,{iconos,pregunta:fmt(pregunta),relato,reto})}</figure>`;
}
function ejercicio(s,num){
 const [q,a,b,c,r,por,pista,x]=campos(s);
 if(!pista||x!==undefined||!'012'.includes(r))throw Error('Ejercicio incompleto en '+num+': '+s);
 const k=lec.nej=(lec.nej||0)+1,id=unico('ej-'+lec.id+(k>1?'-'+k:''));ejercicios++;
 return `<form class="ejercicio" id="${id}" data-respuesta="${r}"><fieldset><legend><span class="ejercicio-titulo">Ejercicio ${num}${k>1?'bcd'[k-2]:''}${icono('check')}</span>${F(q)}</legend><div class="opciones">${[a,b,c].map((t,i)=>`<label><input type="radio" value="${i}" name="op"><span>${fmt(t)}</span></label>`).join('')}</div><div class="ejercicio-botones"><button type="submit" class="boton">Comprobar</button><button class="texto-boton pide-pista" type="button" aria-expanded="false" aria-controls="p-${id}">Pista</button><button class="texto-boton pide-solucion" type="button" aria-expanded="false" aria-controls="s-${id}">Ver solución</button><small role="status"></small></div><div class="pista" id="p-${id}" hidden><b>Pista.</b> ${fmt(pista)}</div><div class="porque" id="s-${id}" hidden><b>Solución.</b> ${fmt(por)}</div></fieldset></form>`;
}
// Las palabras nuevas de una lección, con las fuentes mexicanas de donde sale cada traducción.
const palabras=id=>{const v=glosario.filter(g=>g.lec===id);return v.length?`<dl class="palabras" aria-label="Palabras de esta lección">${v.map(g=>`<div><dt lang="en">${esc(g.ingles)}</dt><dd>${esc(g.espanol)}${g.tambien?` <small>o ${esc(g.tambien)}</small>`:''}${g.de.length?`<span class="citas">${cita(g.de)}</span>`:''}</dd></div>`).join('')}</dl>`:''};
// Lo que va entre la figura y el ejercicio se guarda en un cuerpo sin botones, para que el navegador lo acomode hasta que se acerca.
const cierraCuerpo=()=>{if(lec?.cuerpo){html+='</div>';lec.cuerpo=false}};
const cierraLec=()=>{cierraCuerpo();if(lec){html=html.replace(`<!--pal-${lec.id}-->`,palabras(lec.id));html+=`<!--fin-${lec.id}--></section>`;lec=null}};
const cierraCap=()=>{cierraLec();if(cap){html+='</section>';cap=null}};
const usa=/^(?:-|\+) /;
for(const archivo of readdirSync('contenido').filter(x=>x.endsWith('.curso')).sort((a,b)=>parseInt(a)-parseInt(b))){
 const filas=lee('contenido/'+archivo).split('\n').map(s=>s.replace(/\s+$/,''));
 for(let i=0;i<filas.length;i++){
  const f=filas[i];if(!f.trim()||f.startsWith('//'))continue;
  const hasta=r=>{const g=[f];while(r.test(filas[i+1]||''))g.push(filas[++i]);return g};
  const s=f.slice(f.indexOf(' ')+1),num=lec?.numero||'';
  if(f.startsWith('=== ')){
   cierraCap();const [titulo,texto]=campos(s);parte={id:unico('parte-'+ ++partes),titulo,n:partes};
   html+=`<header class="parte" id="${parte.id}" ${color(PARTES[partes-1].T)}><div><p class="cual">Parte ${['uno','dos','tres','cuatro','cinco'][partes-1]}</p><h2>${fmt(titulo)}</h2><p>${F(texto)}</p></div><!--fila-${partes}--></header>`;
  }else if(f.startsWith('# ')){
   cierraCap();const [id,n,titulo,corto,T,resumen]=campos(s);
   cap={id:unico(id),numero:n,titulo,corto,T,parte,lecciones:[]};parte=null;capitulos.push(cap);
   const k=n?CAPITULOS[n-1]:null;if(k&&(k.titulo!==titulo||k.T!==T))throw Error(`El capítulo ${n} no corresponde al campo de la portada: ${k.titulo}, ${k.T}`);
   if(k&&!hayEmblema(n-1))throw Error('Falta el emblema del capítulo '+n);
   html+=`<section class="capitulo" id="${id}" ${color(T)}><header${n?'':' class="sin"'}>${n?`<div class="parcelita" data-emblema="${n}">${dibujaEmblema(n-1)}${dibujaGavilla()}</div>`:''}<div><h2>${n?`<span class="numero">${n}</span> `:''}${fmt(titulo)}${permalink(id,titulo)}</h2>${k?`<p class="verso">${k.refran}</p>`:''}<p>${F(resumen)}</p></div></header>`;
  }else if(f.startsWith('## ')){
   cierraLec();const [id,titulo,corto,libro]=campos(s);
   lec={id:unico(id),titulo,corto:corto||titulo,cap:cap.id,numero:cap.numero?cap.numero+'.'+(cap.lecciones.length+1):''};cap.lecciones.push(lec);lecciones.push(lec);
   html+=`<section class="leccion" id="${id}" data-corto="${esc(voz(lec.corto))}"><h3>${lec.numero?`<span class="num">${lec.numero}</span> `:''}${fmt(titulo)}${permalink(id,titulo)}</h3>${libro?`<p class="laminas">En el libro, ${/[,y]/.test(libro)?'secciones':'sección'} ${esc(libro)}<span class="citas">${cita(['1'])}</span></p>`:''}`;
  }else if(f.startsWith('### '))html+=`<h4>${fmt(s)}</h4>`;
  else if(f.startsWith('~ '))html+=`<p class="entrada">${F(s)}</p>`;
  else if(f.startsWith('* '))html+=`<ul class="puntos">${hasta(/^\* /).map(x=>`<li>${F(x.slice(2))}</li>`).join('')}</ul>`;
  else if(f.startsWith('% ')){cierraCuerpo();html+=figura(hasta(usa),num)+'<div class="cuerpo">';lec.cuerpo=true}
  else if(f.startsWith('? ')){if(!lec.nej)html+=`<!--pal-${lec.id}-->`;cierraCuerpo();html+=ejercicio(s,num)}
  else if(f.startsWith('= '))html+=ecuacion(s);
  else if(f.startsWith('^ '))html+=diagrama(...campos(s));
  else if(f.startsWith('!! ')||f.startsWith('! ')){const [a,b]=campos(s);html+=`<p class="caja${f[1]==='!'?' ojo':''}"><b>${fmt(a)}</b> ${F(b)}</p>`}
  else if(f.startsWith(': ')){const [a,b]=campos(s);html+=`<aside class="al-margen"><b>${fmt(a)}</b> ${F(b)}</aside>`}
  // Para pensar: una pregunta abierta con su respuesta doblada.
  else if(f.startsWith('?? ')){const [a,b]=campos(s);if(!b)throw Error('Falta la respuesta de '+a);html+=`<details class="pensar"><summary><span>Para pensar</span><b>${fmt(a)}</b>${icono('abajo','baja-icono')}</summary><p>${b.split(' // ').map(F).join('</p><p>')}</p></details>`}
  else if(f.startsWith('@ ')){
   const [a,b]=campos(s);html+=`<div class="definicion"><b>${F(a)}</b> ${b?`<p>${F(b)}</p>`:''}`;let tabla=false;
   const cierra=()=>{if(tabla){html+='</dl>';tabla=false}};
   while(filas[++i]!=='@/'){const g=filas[i];if(g===undefined)throw Error('Falta @/ en '+a);if(!g.trim())continue;
    if(g.startsWith('- ')){const [d,t]=campos(g.slice(2));html+=(tabla?'':'<dl class="ficha">')+`<div><dt>${fmt(d)}</dt><dd>${t.split(' // ').map(x=>x.startsWith('= ')?ecuacion(x.slice(2)):`<p>${F(x)}</p>`).join('')}</dd></div>`;tabla=true;continue}
    cierra();html+=g.startsWith('= ')?ecuacion(g.slice(2)):g.startsWith('^ ')?diagrama(...campos(g.slice(2))):g.startsWith('* ')?`<ul class="puntos"><li>${F(g.slice(2))}</li></ul>`:P(g)}
   cierra();html=html.replaceAll('</li></ul><ul class="puntos"><li>','</li><li>');html+='</div>';
  }else if(f.startsWith('> ')){
   html+=`<details class="prueba-larga"><summary>${icono('abajo','baja-icono')}<span>${fmt(s)}</span></summary><ol>`;let abierto=false;
   while(filas[++i]!=='>/'){const g=filas[i];if(g===undefined)throw Error('Falta >/ en '+s);if(!g.trim())continue;
    if(g.startsWith('+ ')){html+=(abierto?'</li>':'')+`<li><b>${fmt(g.slice(2))}</b>`;abierto=true}
    else html+=g.startsWith('= ')?ecuacion(g.slice(2)):g.startsWith('^ ')?diagrama(...campos(g.slice(2))):P(g)}
   html+=(abierto?'</li>':'')+'</ol></details>';
  }
  else if(f.startsWith('& '))html+=`<p class="referencia">${F(s)}</p>`;
  else if(f==='<glosario>')html+=`<div class="tabla-datos glosario"><table><thead><tr><th>En inglés</th><th>En este curso</th><th>También se dice</th><th>Fuentes</th></tr></thead><tbody>${glosario.filter(g=>lecciones.some(l=>l.id===g.lec)).sort((a,b)=>a.ingles.localeCompare(b.ingles,'en')).map(g=>`<tr><td lang="en">${esc(g.ingles)}</td><td><a href="#${g.lec}">${esc(g.espanol)}</a>${g.tambien?`<small>o ${esc(g.tambien)}</small>`:''}</td><td>${esc(g.tambien)}</td><td><span class="citas">${cita(g.de)}</span></td></tr>`).join('')}</tbody></table></div>`;
  else if(f==='<fuentes>')html+=`<ol class="fuentes">${fuentes.map(x=>`<li id="fuente-${x.id}" value="${x.id}">${fmt(x.cita)}${x.url?` <a href="${x.url}" rel="noopener">Consultar</a>`:''}</li>`).join('')}</ol>`;
  else if(f.startsWith('|')){const g=hasta(/^\|/).map(x=>x.trim().slice(1,-1).split(/\s\|\s?/).map(y=>y.trim()));html+=`<div class="tabla-datos"><table><thead><tr>${g[0].map(x=>`<th>${F(x)}</th>`).join('')}</tr></thead><tbody>${g.slice(1).map(r=>`<tr>${r.map(x=>`<td>${F(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
  else html+=P(f);
 }
}
cierraCap();
html=html.replaceAll('</li></ul><ul class="puntos"><li>','</li><li>');
const cursadas=lecciones.filter(l=>l.numero),numerados=capitulos.filter(c=>c.numero);
const enObra=numerados.length<CAPITULOS.length;
for(const g of glosario)if(!lecciones.some(l=>l.id===g.lec)&&!borrador&&!enObra)throw Error('El glosario pide la lección '+g.lec);
for(const [i,l] of lecciones.entries()){
 const a=lecciones[i-1],b=lecciones[i+1],cb=b&&capitulos.find(c=>c.id===b.cap);
 html=html.replace(`<!--fin-${l.id}-->`,l.numero?`<nav class="sigue" aria-label="Continuar desde la lección ${l.numero}">${a?`<a href="#${a.id}">${icono('izq')}Anterior ${a.numero}</a>`:`<a href="#mapa">${icono('izq')}Mapa</a>`}${l.figura?`<a href="#fig-${l.figura}">Volver a la figura</a>`:''}${b?`<a href="#${cb.lecciones[0]===b?cb.id:b.id}">Siguiente ${b.numero||rotulo(b.titulo)}${icono('der')}</a>`:''}</nav>`:'');
}
// Emblemas enlazados a su capítulo, en cada parte y en el mapa.
const insignia=c=>`<a href="#${c.id}" class="parcelita" data-emblema="${c.numero}" aria-label="Capítulo ${c.numero}. ${rotulo(c.titulo)}">${dibujaEmblema(c.numero-1)}${dibujaGavilla()}<span>${c.numero}. ${fmt(c.corto)}</span></a>`;
for(let p=1;p<=partes;p++){const suyos=[];let ya=false;for(const c of capitulos){if(c.parte)ya=c.parte.n===p;if(ya&&c.numero)suyos.push(c)}html=html.replace(`<!--fila-${p}-->`,suyos.length?`<div class="fila-parcelas">${suyos.map(insignia).join('')}</div>`:'')}
let intro=lee('contenido/intro.html').replace('<!--juego-->',marcoJuego()).replace(/\$\$([^$]+)\$\$/g,(_,m)=>mates(m)).replace(/\[@([\d,]+)\]/g,(_,v)=>`<span class="citas">${cita(v.split(','))}</span>`);
// Mientras el curso está en obra, un enlace a una lección que todavía no existe se queda en texto.
const luego=s=>enObra?s.replace(/<a href="#([^"]+)">([^<]*)<\/a>/g,(m,id,t)=>ids.has(id)?m:`<span class="luego">${t}</span>`):s;
html=luego(html);intro=luego(intro);
for(const [,id] of (html+intro).matchAll(/<a [^>]*?href="#([^"]+)"/g))if(!ids.has(id)&&!borrador)throw Error('Falta #'+id);
for(const r of RUTAS)for(const n of r.paradas||[])if(!cursadas.some(l=>l.id===n)&&!borrador&&!enObra)throw Error('La ruta '+r.id+' pide la lección '+n);
for(const n of Object.keys(catalogo))if(!ids.has('fig-'+n)&&!borrador&&!enObra)throw Error('La escena '+n+' no aparece en ninguna lección');
if(sinVoz.length&&!borrador)throw Error(`Falta grabar la voz de ${sinVoz.length} pasos (${sinVoz.slice(0,6).join(', ')}${sinVoz.length>6?'…':''}). Ejecuta python3 curso/herramientas/narrar.py`);

// ---------- Página ----------
const mapa=`<section class="mapa" id="mapa"><h3>Mapa del curso</h3><p>${enObra?`Van ${cursadas.length} lecciones en ${numerados.length} capítulos, y el curso tendrá ${CAPITULOS.length}.`:`Son ${cursadas.length} lecciones en ${numerados.length} capítulos, uno por parcela.`} Si no sabes por dónde entrar, elige una ruta.</p><div class="rutas">${RUTAS.filter(r=>!r.paradas||r.paradas.filter(n=>cursadas.some(l=>l.id===n)).length>1).map(r=>`<button type="button" data-ruta="${r.id}" aria-pressed="false">${r.nombre}</button>`).join('')}</div>
<div class="plano">${numerados.map(c=>`${c.parte?`<a class="tramo-parte" href="#${c.parte.id}">${fmt(c.parte.titulo)}</a>`:''}<div class="via" data-capitulo="${c.numero}" ${color(c.T)}><a class="mini parcelita" href="#${c.id}" data-emblema="${c.numero}" tabindex="-1" aria-hidden="true">${dibujaEmblema(c.numero-1)}${dibujaGavilla()}</a><a href="#${c.id}"><span>${c.numero}</span> ${fmt(c.titulo)}</a><ol class="paradas">${c.lecciones.map(l=>`<li><a href="#${l.id}" data-parada="${l.numero}" data-leccion="${l.id}" aria-label="${l.numero}. ${rotulo(l.titulo)}"><i>${icono('check','')}</i>${fmt(l.corto)}</a></li>`).join('')}</ol></div>`).join('')}</div><p class="mapa-nota" role="status">Un círculo lleno marca una lección con sus ejercicios resueltos. Cuando un capítulo se completa, su parcela gana una gavilla.</p></section>`;
mkdirSync(sitio+'/js',{recursive:true});
const guion=empaca();writeFileSync(sitio+'/js/curso.js',guion);
const sello=t=>createHash('sha256').update(t).digest('hex').slice(0,8);
const c0=numerados[0];
const pagina=`<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Topos desde cero · Curso animado</title>
<meta name="description" content="Curso animado y con demostraciones sobre sitios y topos de Grothendieck, en español. ${cursadas.length} lecciones con figuras que se mueven, retos y ejercicios.">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="Topos desde cero">
<meta property="og:description" content="Sitios y topos de Grothendieck en ${cursadas.length} lecciones con figuras animadas y demostraciones.">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:url" content="${DIRECCION}">
<meta property="og:image" content="${DIRECCION}assets/portada.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Cinco laderas sembradas, con una parcela por capítulo, y el título Topos desde cero">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${DIRECCION}">
<link rel="icon" href="./assets/simbolo.svg" type="image/svg+xml">
<link rel="preload" href="./css/fonts/lmroman12-bold.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="./css/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="./css/katex.min.css">
<link rel="stylesheet" href="./css/curso.css?v=${sello(lee(sitio+'/css/curso.css'))}">
<script>try{const t=localStorage.getItem('topos:tema');if(t==='noche'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.tema='noche'}catch{}</script>
<script defer src="./js/curso.js?v=${sello(guion)}"></script>
<noscript><style>.alta button,.herramientas,.mando,.tramos,.pregunta,.rutas,.mapa-nota,.barra,.elige,.lanzar,.reto,.ejercicio-botones,.juego,.portada .toca{display:none!important}.relato ol{gap:.8rem}.relato li:not(.pregunta){grid-area:auto;visibility:visible;opacity:1}.guion{grid-template-columns:1fr}.porque[hidden]{display:block!important}</style></noscript>
</head>
<body id="inicio">
<a class="salta" href="#motivacion">Saltar al contenido</a>
<header class="alta"><nav aria-label="Navegación principal">
<button type="button" id="menuBtn" aria-haspopup="dialog" aria-controls="indice">${icono('menu')} Índice</button>
<div class="capitulos">${numerados.map(c=>`<a href="#${c.id}" ${color(c.T)} aria-label="${c.numero}. ${rotulo(c.corto)}"><b>${c.numero}</b><span>${fmt(c.corto)}</span></a>`).join('')}</div>
<a href="#inicio" class="nombre-corto">Topos</a>
<div class="fin"><button id="buscarBtn" type="button" aria-label="Buscar en el curso" aria-haspopup="dialog" aria-controls="buscar">${icono('buscar','')}<span>Buscar</span><kbd>/</kbd></button><button id="temaBtn" type="button" aria-label="Modo noche" aria-pressed="false" title="Modo noche">${icono('luna')}${icono('sol')}</button></div>
</nav><div class="avance"></div></header>
<main>
<div class="portada">
<div class="cielo"><header class="titulo"><h1>Topos desde cero</h1>
<p class="subtitulo">Sitios y topos de Grothendieck, con figuras que se mueven y demostraciones completas</p>
<div class="entradas"><a class="boton" href="#motivacion">Empezar</a><a class="linea-boton" href="#mapa">Ver el mapa</a></div></header>
<div class="viento"><button class="toca" type="button" aria-label="Que corra el viento">${iconos.pausa}${iconos.play}</button><p class="refran"><strong>${CAPITULOS[0].refran}</strong> <a href="#${c0.id}">1. ${fmt(c0.titulo)}</a></p></div></div>
<nav class="sembrado" aria-label="Los capítulos">${campo(c=>{const x=numerados.find(y=>+y.numero===c.n);return x?'#'+x.id:null})}</nav>
</div>
<p class="firma">Un curso de <b>NeoCats</b>. Sigue el orden de <a href="#fuente-1"><i>Sites et topos de Grothendieck: une introduction</i></a>, de Olivia Caramello y Laurent Lafforgue, con explicaciones, ejemplos, dibujos y ejercicios propios. La narración es una voz sintética.</p>
<article id="curso"><section id="motivacion" class="intro">${intro}</section>
${mapa}
${html}</article></main>
<footer class="pie"><a href="#inicio">Volver al campo</a><button type="button" data-menu>Índice del curso</button><a href="${REPO}" rel="noopener">Código en GitHub</a></footer><div class="cinta-final"></div>
<dialog id="indice" aria-labelledby="t-indice"><div class="dialogo-alto"><h2 id="t-indice">Índice del curso</h2>${cerrar}</div>
<a class="retoma" id="continuar" hidden></a><nav class="temario" aria-label="Temario"><a href="#inicio">El campo</a><a href="#motivacion">Juega primero</a><a href="#mapa">Mapa del curso</a>
${capitulos.map(c=>`${c.parte?`<a class="nombre-parte" href="#${c.parte.id}">${fmt(c.parte.titulo)}</a>`:''}<div ${color(c.T)}><a class="nombre" href="#${c.id}">${c.numero?c.numero+'. ':''}${fmt(c.titulo)}</a>${c.lecciones.map(l=>`<a data-leccion="${l.id}" href="#${l.id}"><span>${l.numero}</span>${fmt(l.titulo)}${icono('check')}</a>`).join('')}</div>`).join('')}
</nav><div class="dialogo-pie"><span id="cuenta"></span></div></dialog>
<dialog id="buscar" aria-labelledby="t-buscar"><div class="dialogo-alto"><h2 id="t-buscar">Buscar en el curso</h2>${cerrar}</div>
<div class="campo">${icono('buscar','')}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Un tema o una palabra, en español o en inglés" aria-label="Tema o palabra"></div>
<div class="filtros" role="group" aria-label="Tipo de resultado">${[['todo','Todo'],['lecciones','Lecciones'],['figuras','Figuras'],['palabras','Palabras']].map(([t,n])=>`<button type="button" aria-pressed="${t==='todo'}" data-filtro="${t}">${n}</button>`).join('')}</div>
<div id="cuantos" role="status"></div><div id="hallazgos"></div></dialog>
<dialog id="visor" aria-labelledby="t-visor"><div class="dialogo-alto visor-alto"><div><div class="visor-numero"></div><h2 id="t-visor">Figura</h2></div>${medios}<button class="redondo reinicia" type="button" aria-label="Restablecer la figura" title="Restablecer la figura">${icono('otra','')}</button>${cerrar}</div><div class="visor-hueco"></div></dialog>
<noscript><p>Para mover las figuras y jugar, activa JavaScript. El texto y las soluciones se pueden leer sin él.</p></noscript>
</body></html>`;
writeFileSync(sitio+'/index.html',pagina);
console.log(`${cursadas.length} lecciones, ${figuras} figuras con ${pasos} pasos, ${ejercicios} ejercicios, ${glosario.filter(g=>lecciones.some(l=>l.id===g.lec)).length} palabras y ${fuentes.length} fuentes. index.html pesa ${Math.round(pagina.length/1024)} KB.`);
