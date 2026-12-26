// Lee contenido/ y escribe docs/: la portada, una página por capítulo, los índices, el guion y los datos de la búsqueda. No usa la red ni paquetes.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {empaca} from './empacar.mjs';
import {mates,fmt,esc,voz,ecuacion,alPasar} from './marcado.mjs';
import {ponTipos,leeTipos,paraFigura,contradicciones} from './signos.mjs';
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
 corazon:'<path d="M12 20.3C7.2 16.6 3.6 13.4 3.6 9.3c0-2.7 2-4.7 4.5-4.7 1.7 0 3.1.9 3.9 2.4.8-1.5 2.2-2.4 3.9-2.4 2.5 0 4.5 2 4.5 4.7 0 4.1-3.6 7.3-8.4 11z"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h13"/>',buscar:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 ampliar:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',cerrar:'<path d="M5 5l14 14M5 19 19 5"/>',
 play:'<path d="M7 5v14l12-7z" fill="currentColor"/>',pausa:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',otra:'<path d="M3 4v6h6M3.8 9a9 9 0 1 1 .6 7"/>',
 abajo:'<path d="m5 9 7 7 7-7"/>',izq:'<path d="m14 5-7 7 7 7"/>',der:'<path d="m10 5 7 7-7 7"/>',check:'<path d="m4 12 6 6L20 6"/>',
 enlace:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 con:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',sin:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>',
 libro:'<path d="M12 6.5C10 5 7 4.5 3.5 4.7v13.6c3.5-.2 6.5.3 8.5 1.8 2-1.5 5-2 8.5-1.8V4.7C17 4.5 14 5 12 6.5zm0 0v13.6"/>',
 luna:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>',sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>'};
const icono=(n,clase=n)=>`<svg class="icono ${clase}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${trazos[n]}</svg>`;
const iconos=Object.fromEntries(['play','pausa','otra','izq','der','check'].map(n=>[n,icono(n)]));
const medios=`<button type="button" class="voz" aria-pressed="true" aria-label="Narración en voz alta" title="Silenciar la narración">${icono('con')}${icono('sin')}</button><select class="ritmo" autocomplete="off" aria-label="Velocidad" title="Velocidad de la voz y del dibujo">${RITMOS.map(r=>`<option value="${r}"${r===RITMO?' selected':''}>${r}×</option>`).join('')}</select>`;
const cerrar=`<button class="cierra redondo" type="button" aria-label="Cerrar">${icono('cerrar')}</button>`;
const campos=s=>s.replace(/\s\|$/,'').split(' | ').map(x=>x.trim());
const color=T=>`style="--cap:var(--p${T});--capt:var(--p${T}t);--caps:var(--p${T}s)"`;
const tsv=f=>lee(f).split('\n').filter(l=>l.trim()&&!l.startsWith('//')).map(l=>l.split(/\t+/).map(x=>x.trim()));

// ---------- Glosario y fuentes ----------
const fuentes=tsv('contenido/fuentes.tsv').map(([id,cita,url])=>({id,cita,url}));
const glosario=tsv('contenido/glosario.tsv').map(([lec,ingles,espanol,tambien,de])=>({lec,ingles,espanol,tambien:tambien==='-'?'':tambien,de:de&&de!=='-'?de.split(',').map(x=>x.trim()):[]}));
for(const g of glosario)for(const f of g.de)if(!fuentes.some(x=>x.id===f))throw Error('Fuente desconocida '+f+' en '+g.ingles);
const cita=ids=>ids.map(i=>`<a class="cita" href="#fuente-${i}" aria-label="Fuente ${i}">${i}</a>`).join('');
const citas=s=>s.replace(/\[@([\d,]+)\]/g,(_,v)=>`<span class="citas">${cita(v.split(','))}</span>`);
// [[II.2.1]] cita un enunciado por su número en el libro, por su nombre o por su número en el curso. Se resuelve al final, cuando todos tienen número.
// [[p65]] lleva a esa página del libro.
const remite=s=>s.replace(/\[\[p(\d+)(?:\|([^\]]+))?\]\]/g,(_,n,t)=>`<a class="ver" href="${HOJA}${n}" rel="noopener" title="Página ${n} del libro">${t||'p.&nbsp;'+n}</a>`)
 .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(_,k,t)=>`<a class="ver" data-k="${k}">${t||''}</a>`);
const F=s=>remite(citas(fmt(s)));
// Un párrafo que empieza con una marca es una marca mal puesta.
const P=s=>{if(/^[-+#@>%^=~:!?&|]/.test(s))throw Error('Esta línea quedó como párrafo: '+s.slice(0,90));return `<p>${F(s)}</p>`};
// Cada grabación guarda cuánto dura y la huella del texto con que se hizo. Si el texto cambia, hay que volver a grabar.
const grabado=existsSync(sitio+'/voz/indice.json')?JSON.parse(lee(sitio+'/voz/indice.json')):{},sinVoz=[],conVoz=new Set();
const graba=(clave,texto)=>{const [dura,huella]=grabado[clave]||[],ok=huella===createHash('sha1').update(texto).digest('hex').slice(0,10)&&existsSync(`${sitio}/voz/${clave}.mp3`);conVoz.add(clave);if(!ok)sinVoz.push(clave);return ok?dura:0};

// ---------- El libro ----------
const secciones=new Map(tsv('contenido/secciones.tsv').map(([n,titulo,pag])=>[n,{titulo,pag}]));
const libro=new Map(tsv('contenido/libro.tsv').map(([n,tipo,pag])=>[n,{tipo,pag}]));
const HOJA='https://arxiv.org/pdf/2508.21609v1#page=';
const alLibro=(n,texto,dice)=>`<a class="al-libro" href="${HOJA}${n}" rel="noopener" title="${dice}">${texto}</a>`;
const seccionLibro=t=>t.split(/,\s*|\s+y\s+/).map(n=>{const x=secciones.get(n);if(!x)throw Error('Sección desconocida '+n);return alLibro(x.pag,`${n} <i>${x.titulo}</i>`,`Sección ${n} del libro, página ${x.pag}`)}).join('<span class="sep"> · </span>');

// ---------- Enunciados ----------
// @def II.2.1 | Título | texto … @/  Los tipos son def, teo, prop, lema, cor, obs, ej, not y conv. Después van los números del libro, una página (p120) o un nombre propio, separados por comas, o un guion.
const TIPOS={def:'Definición',teo:'Teorema',prop:'Proposición',lema:'Lema',cor:'Corolario',obs:'Observación',ej:'Ejemplo',not:'Notación',conv:'Convención'};
const enunciados=[],citables=new Map();
function cabeza(f){
 const m=f.match(/^@(\w+) (\S+) \| (.*)$/);
 if(m){if(!TIPOS[m[1]])throw Error('Tipo desconocido: '+f);const [titulo,texto]=campos(m[3]);return {tipo:m[1],refs:m[2]==='-'?[]:m[2].split(','),titulo:titulo==='-'?'':titulo,texto}}
 // La forma anterior, @ Teorema (Giraud). | texto, saca el tipo del título.
 const [a,texto]=campos(f.slice(2)),q=a.match(/^(Teorema|Proposición|Corolario|Lema)(?: \((.*?)\)|(?: (.*?)))?\.?$/),limpio=t=>t&&t[0].toUpperCase()+t.slice(1).replace(/\.$/,'');
 return q?{tipo:{T:'teo',P:'prop',C:'cor',L:'lema'}[q[1][0]],refs:[],titulo:limpio(q[2]||q[3]||''),texto}:{tipo:'def',refs:[],titulo:limpio(a),texto};
}

// ---------- Contenido ----------
const capitulos=[],lecciones=[],partesDe=[],ids=new Set(['inicio','contenido','motivacion','mapa','indice','buscar','visor','juego','colores',...fuentes.map(f=>'fuente-'+f.id)]);
const unico=id=>{if(ids.has(id))throw Error('Id repetido '+id);ids.add(id);return id};
const fichasFiguras=[];
// Qué es cada letra depende de la lección, y a veces del enunciado. La demostración que sigue usa lo mismo que su enunciado.
const tiposDe=leeTipos(tsv('contenido/tipos.tsv'));
const choques=[];let lugar='';
let signos;
const en=(...v)=>{const m=signos=tiposDe.de(...v);ponTipos(m);lugar=v.map(x=>x||'').join('/');return m};
// Fuera de los enunciados, las letras del texto de una lección pueden tener su propio renglón, con «:texto».
const aqui=x=>en(cap&&String(cap.numero||cap.id),lec?.id,x||lec&&lec.id+':texto');
alPasar(t=>{for(const c of contradicciones(t))choques.push({lugar,...c})});
let html='',cap=null,lec=null,parte=null,partes=0,pasos=0,figuras=0,ejercicios=0;
const rotulo=t=>esc(voz(t));
const permalink=(id,t)=>`<a class="enlace-seccion" href="#${id}" aria-label="Enlace a ${rotulo(t)}" title="Enlace a esta sección">${icono('enlace')}</a>`;

function figura(filas,donde){
 const [id,nombre,pie,pregunta]=campos(filas[0].slice(2));
 const e=catalogo[id];if(!e)throw Error('Falta la escena '+id);
 const tipos=paraFigura(aqui('fig-'+id));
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
 fichasFiguras.push({id,nombre,lec,num:donde+(lec.nfig?'bcd'[lec.nfig-1]:''),relato:filas.slice(1).map(f=>campos(f.slice(2)).slice(0,2).map(voz).join(' ')).join(' ')});
 const num=donde+(lec.nfig?'bcd'[lec.nfig-1]:'');lec.nfig=(lec.nfig||0)+1;
 const listo=`<figure class="escena" data-lab="${id}" data-numero="${num}" data-letras="${tipos}" id="${unico('fig-'+id)}" aria-label="${rotulo(nombre)}"><figcaption><strong><span>Figura ${num}</span> ${fmt(nombre)}</strong>${fmt(pie)}</figcaption><div class="herramientas">${medios}<button class="ampliar" type="button" aria-label="Ampliar la figura ${num}" aria-haspopup="dialog" title="Ampliar la figura">${icono('ampliar','')}<span>Ampliar</span></button></div>${panelInicial(id,e,{iconos,pregunta:fmt(pregunta),relato,reto,tipos})}</figure>`;
 aqui();return listo;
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
const cierraCap=()=>{cierraLec();if(cap){cap.html=html+'</section>';html='';cap=null}};
const usa=/^(?:-|\+) /;
// En las tablas del final, cada renglón usa las letras del último lugar que cita.
const letrasDe=r=>{
 if(cap?.numero)return;
 const v=[...r.matchAll(/\[\[([^\]]+)\]\]|\]\(#([\w-]+)\)/g)].map(m=>m[1]?citables.get(m[1]):lecciones.find(l=>l.id===m[2])).filter(Boolean).at(-1),l=v?.lec||v;
 if(l)en(String(capitulos.find(c=>c.id===l.cap).numero),l.id,v.lec?v.id:'');else aqui();
};
const tabla=filas=>{const g=filas.map(x=>x.trim().slice(1,-1).split(/\s\|\s?/).map(y=>y.trim()));return `<div class="tabla-datos${g[0][0]==='Página'?' por-pagina':''}"><table><thead><tr>${g[0].map(x=>`<th>${F(x)}</th>`).join('')}</tr></thead><tbody>${g.slice(1).map(r=>{letrasDe(r.join(' '));return `<tr>${r.map(x=>`<td>${F(x)}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`};
for(const archivo of readdirSync('contenido').filter(x=>x.endsWith('.curso')).sort((a,b)=>parseInt(a)-parseInt(b))){
 const filas=lee('contenido/'+archivo).split('\n').map(s=>s.replace(/\s+$/,''));
 for(let i=0;i<filas.length;i++){
  const f=filas[i];if(!f.trim()||f.startsWith('//'))continue;
  const hasta=r=>{const g=[f];while(r.test(filas[i+1]||''))g.push(filas[++i]);return g};
  const s=f.slice(f.indexOf(' ')+1),num=lec?.numero||'';aqui(f.startsWith('> ')&&enunciados.at(-1)?.lec===lec?enunciados.at(-1).id:'');
  if(f.startsWith('=== ')){
   cierraCap();const [titulo,texto]=campos(s);parte={id:unico('parte-'+ ++partes),titulo,texto,n:partes,T:PARTES[partes-1].T};partesDe.push(parte);
   html+=`<header class="parte" id="${parte.id}" ${color(PARTES[partes-1].T)}><div><p class="cual">Parte ${['uno','dos','tres','cuatro','cinco'][partes-1]}</p><h2>${fmt(titulo)}</h2><p>${F(texto)}</p></div><!--fila-${partes}--></header>`;
  }else if(f.startsWith('# ')){
   cierraCap();const [id,n,titulo,corto,T,resumen]=campos(s);
   cap={id:unico(id),numero:n,titulo,corto,T,resumen,parte,lecciones:[],archivo:(n?archivo.replace('.curso',''):archivo.replace(/^\d+-|\.curso$/g,''))+'.html'};parte=null;capitulos.push(cap);
   const k=n?CAPITULOS[n-1]:null;if(k&&(k.titulo!==titulo||k.T!==T))throw Error(`El capítulo ${n} no corresponde al campo de la portada: ${k.titulo}, ${k.T}`);
   if(k&&!hayEmblema(n-1))throw Error('Falta el emblema del capítulo '+n);
   html+=`<section class="capitulo" id="${id}" data-parte="${partes}" ${color(T)}><header${n?'':' class="sin"'}>${n?`<div class="parcelita" data-emblema="${n}">${dibujaEmblema(n-1)}${dibujaGavilla()}</div>`:''}<div><h2 aria-level="1">${n?`<span class="numero">${n}</span> `:''}${fmt(titulo)}${permalink(id,titulo)}</h2>${k?`<p class="verso">${k.refran}</p>`:''}<p>${F(resumen)}</p></div></header><!--sumario-->`;
  }else if(f.startsWith('## ')){
   cierraLec();const [id,titulo,corto,deSeccion,lema]=campos(s);
   lec={id:unico(id),titulo,corto:corto||titulo,cap:cap.id,numero:cap.numero?cap.numero+'.'+(cap.lecciones.length+1):''};cap.lecciones.push(lec);lecciones.push(lec);aqui();
   html+=`<section class="leccion" id="${id}" data-corto="${esc(voz(lec.corto))}"><h3>${lec.numero?`<span class="num">${lec.numero}</span> `:''}${fmt(titulo)}${permalink(id,titulo)}</h3>${lema?`<p class="divisa">${fmt(lema)}</p>`:''}${deSeccion?`<p class="laminas">${icono('libro','')}<span>${seccionLibro(deSeccion)}</span></p>`:''}`;
  }else if(f.startsWith('### '))html+=`<h4>${fmt(s)}</h4>`;
  else if(f.startsWith('~ '))html+=`<p class="entrada">${F(s)}</p>`;
  else if(f.startsWith('* '))html+=`<ul class="puntos">${hasta(/^\* /).map(x=>`<li>${F(x.slice(2))}</li>`).join('')}</ul>`;
  else if(f.startsWith('% ')){cierraCuerpo();html+=figura(hasta(usa),num)+'<div class="cuerpo">';lec.cuerpo=true}
  else if(f.startsWith('? ')){if(!lec.nej)html+=`<!--pal-${lec.id}-->`;cierraCuerpo();html+=ejercicio(s,num)}
  else if(f.startsWith('= '))html+=ecuacion(s);
  else if(f.startsWith('^ '))html+=diagrama(...campos(s),paraFigura(signos));
  else if(f.startsWith('!! ')||f.startsWith('! ')){const [a,b]=campos(s);html+=`<p class="caja${f[1]==='!'?' ojo':''}"><b>${fmt(a)}</b> ${F(b)}</p>`}
  else if(f.startsWith(': ')){const [a,b]=campos(s);html+=`<aside class="al-margen"><b>${fmt(a)}</b> ${F(b)}</aside>`}
  // Para pensar: una pregunta abierta con su respuesta doblada.
  else if(f.startsWith('?? ')){const [a,b]=campos(s);if(!b)throw Error('Falta la respuesta de '+a);html+=`<details class="pensar"><summary><span>Para pensar</span><b>${fmt(a)}</b>${icono('abajo','baja-icono')}</summary><p>${b.split(' // ').map(F).join('</p><p>')}</p></details>`}
  else if(/^@(?:\w+)? /.test(f)){
   const {tipo,refs,titulo,texto}=cabeza(f),n=`${lec.numero}.${lec.nen=(lec.nen||0)+1}`,delLibro=refs.filter(r=>/^\+?[IV]+\./.test(r)),propios=delLibro.filter(r=>r[0]!=='+'),nombre=refs.find(r=>/^[a-z]+(-|[a-z]{3})/.test(r));
   for(const r of delLibro)if(!libro.has(r.replace('+','')))throw Error('El libro no tiene '+r);
   const a=n+' '+titulo,ficha={n,tipo,titulo,texto,lec,id:unico((propios[0]||'').replaceAll('.','-')||nombre||'e-'+n.replaceAll('.','-')),libro:delLibro.map(r=>r.replace('+',''))};aqui(ficha.id);
   enunciados.push(ficha);for(const k of [n,nombre,...propios])if(k){if(citables.has(k))throw Error('Dos enunciados se llaman '+k);citables.set(k,ficha)}
   const chips=refs.map(r=>/^p\d+$/.test(r)?alLibro(r.slice(1),'p. '+r.slice(1),'Página '+r.slice(1)+' del libro'):libro.has(r.replace('+',''))?(x=>alLibro(x.pag,r.replace('+',''),`En el libro, ${x.tipo} ${r.replace('+','')}, página ${x.pag}`))(libro.get(r.replace('+',''))):'').join('');
   html+=`<div class="enunciado ${tipo}" id="${ficha.id}">${propios.slice(1).map(r=>`<span id="${unico(r.replaceAll('.','-'))}"></span>`).join('')}${chips?`<span class="del-libro">${chips}</span>`:''}<b class="tipo"><a href="#${ficha.id}">${TIPOS[tipo]} ${n}${titulo?'':'.'}</a></b>${titulo?` <b class="nombre">${F(titulo)}.</b>`:''} ${texto?`<p>${F(texto)}</p>`:''}`;let renglones=null;
   // Una lista (i), (ii)… va junta y sin rayas. Si los renglones tienen nombre, cada uno lleva la suya.
   const cierra=()=>{if(renglones){html+=`<dl class="ficha${renglones.every(([d])=>/^\([^\s()]{1,6}\)$/.test(d))?' corta':''}">${renglones.map(([d,t])=>`<div><dt>${fmt(d)}</dt><dd>${t.split(' // ').map(x=>x.startsWith('= ')?ecuacion(x.slice(2)):`<p>${F(x)}</p>`).join('')}</dd></div>`).join('')}</dl>`;renglones=null}};
   while(filas[++i]!=='@/'){const g=filas[i];if(g===undefined)throw Error('Falta @/ en '+a);if(!g.trim())continue;
    if(g.startsWith('- ')){const [d,t]=campos(g.slice(2));if(!t)throw Error('Renglón sin texto en '+f+': '+g);(renglones??=[]).push([d,t]);continue}
    cierra();html+=g.startsWith('|')?tabla((()=>{const r=[g];while((filas[i+1]||'').startsWith('|'))r.push(filas[++i]);return r})()):g.startsWith('= ')?ecuacion(g.slice(2)):g.startsWith('^ ')?diagrama(...campos(g.slice(2)),paraFigura(signos)):g.startsWith('* ')?`<ul class="puntos"><li>${F(g.slice(2))}</li></ul>`:P(g)}
   cierra();html=html.replaceAll('</li></ul><ul class="puntos"><li>','</li><li>');html+='</div>';
  }else if(f.startsWith('> ')){
   html+=`<details class="prueba-larga"><summary>${icono('abajo','baja-icono')}<span>${fmt(s)}</span></summary><div class="prueba">`;let abierto=false,pasosDe=0;
   while(filas[++i]!=='>/'){const g=filas[i];if(g===undefined)throw Error('Falta >/ en '+s);if(!g.trim())continue;
    if(g.startsWith('+ ')){html+=(abierto?'</li>':'<ol>')+`<li><b>${F(g.slice(2))}</b> `;abierto=true;pasosDe++}
    else if(g.startsWith('|')){const r=[g];while((filas[i+1]||'').startsWith('|'))r.push(filas[++i]);html+=tabla(r)}
    else html+=g.startsWith('= ')?ecuacion(g.slice(2)):g.startsWith('^ ')?diagrama(...campos(g.slice(2)),paraFigura(signos)):P(g)}
   html+=(abierto?'</li></ol>':'')+'</div></details>';
  }
  else if(f.startsWith('& '))html+=`<p class="referencia">${F(s)}</p>`;
  else if(f==='<glosario>')html+=`<div class="tabla-datos glosario"><table><thead><tr><th>En inglés</th><th>En este curso</th><th>También se dice</th><th>Fuentes</th></tr></thead><tbody>${glosario.filter(g=>lecciones.some(l=>l.id===g.lec)).sort((a,b)=>a.ingles.localeCompare(b.ingles,'en')).map(g=>`<tr><td lang="en">${esc(g.ingles)}</td><td><a href="#${g.lec}">${esc(g.espanol)}</a>${g.tambien?`<small>o ${esc(g.tambien)}</small>`:''}</td><td>${esc(g.tambien)}</td><td><span class="citas">${cita(g.de)}</span></td></tr>`).join('')}</tbody></table></div>`;
  else if(f==='<enunciados>')html+='<!--indice-enunciados-->';
  else if(f==='<fuentes>')html+=`<ol class="fuentes">${fuentes.map(x=>`<li id="fuente-${x.id}" value="${x.id}">${fmt(x.cita)}${x.url?` <a href="${x.url}" rel="noopener">Consultar</a>`:''}</li>`).join('')}</ol>`;
  else if(f.startsWith('|'))html+=tabla(hasta(/^\|/));
  else html+=P(f);
 }
}
cierraCap();alPasar(null);
// --signos enseña todas las dudas. Las que contradicen una declaración como f: X → Y detienen la construcción.
if(process.argv.includes('--signos'))for(const c of choques)console.log(['SIGNO',c.lugar,c.letra,c.es,'→',c.debe,c.donde].join('\t'));
const contrarias=choques.filter(c=>c.mal);
if(contrarias.length&&!borrador)throw Error('contenido/tipos.tsv dice otra cosa que estas fórmulas:\n'+contrarias.map(c=>`  ${c.lugar}: ${c.donde}. Ahí ${c.letra} está como «${c.es}» y tendría que ser «${c.debe}»`).join('\n'));
for(const c of capitulos)c.html=c.html.replaceAll('</li></ul><ul class="puntos"><li>','</li><li>');
const cursadas=lecciones.filter(l=>l.numero),numerados=capitulos.filter(c=>c.numero),deCap=id=>capitulos.find(c=>c.id===id);
if(numerados.length!==CAPITULOS.length)throw Error('Faltan capítulos');
for(const g of glosario)if(!lecciones.some(l=>l.id===g.lec)&&!borrador)throw Error('El glosario pide la lección '+g.lec);
for(const r of RUTAS)for(const n of r.paradas||[])if(!cursadas.some(l=>l.id===n)&&!borrador)throw Error('La ruta '+r.id+' pide la lección '+n);
for(const n of Object.keys(catalogo))if(!ids.has('fig-'+n)&&!borrador)throw Error('La escena '+n+' no aparece en ninguna lección');
if(sinVoz.length&&!borrador)throw Error(`Falta grabar la voz de ${sinVoz.length} pasos (${sinVoz.slice(0,6).join(', ')}${sinVoz.length>6?'…':''}). Ejecuta python3 curso/herramientas/narrar.py`);
for(const [i,l] of lecciones.entries()){
 const a=lecciones[i-1],b=lecciones[i+1],cb=b&&deCap(b.cap),c=deCap(l.cap);
 c.html=c.html.replace(`<!--fin-${l.id}-->`,l.numero?`<nav class="sigue" aria-label="Continuar desde la lección ${l.numero}">${a?`<a href="#${a.id}">${icono('izq')}Anterior ${a.numero}</a>`:`<a href="#mapa">${icono('izq')}Mapa</a>`}${l.figura?`<a href="#fig-${l.figura}">Volver a la figura</a>`:''}${b?`<a href="#${cb.lecciones[0]===b?cb.id:b.id}">Siguiente ${b.numero||rotulo(b.titulo)}${icono('der')}</a>`:''}</nav>`:'');
}
// Emblemas enlazados a su capítulo, en cada parte y en el mapa.
const insignia=c=>`<a href="#${c.id}" class="parcelita" data-emblema="${c.numero}" aria-label="Capítulo ${c.numero}. ${rotulo(c.titulo)}">${dibujaEmblema(c.numero-1)}${dibujaGavilla()}<span>${c.numero}. ${fmt(c.corto)}</span></a>`;
for(const q of partesDe){const desde=capitulos.findIndex(c=>c.parte===q),v=[capitulos[desde]];for(let k=desde+1;capitulos[k]?.numero&&!capitulos[k].parte;k++)v.push(capitulos[k]);q.capitulos=v;v[0].html=v[0].html.replace(`<!--fila-${q.n}-->`,`<div class="fila-parcelas" style="--n:${v.length}">${v.map(insignia).join('')}</div>`)}
// Cada capítulo empieza con sus lecciones y sus teoremas con nombre, y termina con el capítulo que sigue.
for(const c of numerados){
 const suyos=enunciados.filter(e=>e.lec.cap===c.id&&e.tipo==='teo'&&e.titulo);
 c.html=c.html.replace('<!--sumario-->',`<nav class="sumario" aria-label="En este capítulo"><div><h3>Lecciones</h3><ol>${c.lecciones.map(l=>`<li><a href="#${l.id}"><b>${l.numero}</b><span>${fmt(l.titulo)}</span></a></li>`).join('')}</ol></div>${suyos.length?`<div><h3>Teoremas</h3><ol>${suyos.map(e=>`<li><a href="#${e.id}"><b>${e.n}</b><span>${fmt(e.titulo)}</span></a></li>`).join('')}</ol></div>`:''}</nav>`);
 const k=numerados.indexOf(c),a=numerados[k-1],b=numerados[k+1],liga=(x,q,t)=>`<a class="${q}" href="#${x.id}" ${color(x.T)}><span class="parcelita" data-emblema="${x.numero}" aria-hidden="true">${dibujaEmblema(x.numero-1)}${dibujaGavilla()}</span><span><small>${t}</small><b>${x.numero}. ${fmt(x.titulo)}</b></span></a>`;
 c.html=c.html.replace(/<\/section>$/,`<nav class="capitulos-vecinos" aria-label="Otros capítulos">${a?liga(a,'previo','Capítulo anterior'):''}${b?liga(b,'proximo','Capítulo siguiente'):''}</nav></section>`);
}
for(const c of capitulos)c.html=c.html.replace('<!--sumario-->','');

// ---------- Índice de enunciados ----------
const nombrados={def:'definición',teo:'teorema',prop:'proposición',lema:'lema',cor:'corolario',obs:'observación',ej:'ejemplo',not:'notación',conv:'convención'};
const deLibro=new Map();for(const e of enunciados)for(const n of e.libro)deLibro.set(n,[...(deLibro.get(n)||[]),e]);
const faltan=[...libro.keys()].filter(n=>!deLibro.has(n));
const indiceEnunciados=()=>[...secciones].map(([sec,x])=>{
 const filas=[...libro].filter(([n])=>n.startsWith(sec+'.')&&deLibro.has(n));if(!filas.length)return '';
 return `<h4 class="de-seccion"><span>${sec}</span> ${x.titulo}</h4><div class="tabla-datos concordancia"><table><thead><tr><th>Libro</th><th>Enunciado</th><th>Curso</th></tr></thead><tbody>${filas.map(([n,{tipo,pag}])=>{const v=deLibro.get(n);return `<tr><td>${alLibro(pag,n,`En el libro, ${tipo} ${n}, página ${pag}`)}</td><td>${v[0].titulo?fmt(v[0].titulo):TIPOS[v[0].tipo]}</td><td>${v.map(e=>`<a href="#${e.id}">${e.n}</a>`).join(', ')}</td></tr>`}).join('')}</tbody></table></div>`;
}).join('');

// ---------- Páginas ----------
const REMITE=/<a class="ver" data-k="(\+?)([^"]+)">([^<]*)<\/a>/g;
const resuelveCitas=h=>h.replace(REMITE,(_,mayus,k,t)=>{const e=citables.get(k);if(!e){if(borrador)return `<mark>${k}</mark>`;throw Error('Nadie se llama '+k)}const d=`${nombrados[e.tipo]} ${e.n}`;return `<a class="ver${t?'':' unida'}" href="#${e.id}">${t||(mayus?d[0].toUpperCase()+d.slice(1):d)}</a>`});
// La portada y la guía de colores usan las letras de siempre: 𝒞 una categoría, X un objeto, f una flecha y F un funtor.
ponTipos(tiposDe.de('portada'));
const intro=lee('contenido/intro.html').replace('<!--juego-->',()=>marcoJuego()).replace('<!--colores-->',()=>'<div class="guia-colores">'+lee('contenido/colores.html')+'</div>').replace(/\$\$([^$]+)\$\$/g,(_,m)=>mates(m)).replace(/\[@([\d,]+)\]/g,(_,v)=>`<span class="citas">${cita(v.split(','))}</span>`);
// En el mapa del teléfono las palabras largas se cortan entre sílabas.
const silabas=t=>t.split(/(\$[^$]*\$)/).map(x=>x[0]==='$'?x:x.replace(/\p{L}{9,}/gu,w=>w.replace(/([aeiouáéíóú][bcdfgjklmnñpqrstvxyz]*?)(?=(?:[bcfgp][lr]|[dt]r|ch|ll|rr|qu|[bcdfgjklmnñpqrstvxyz])[aeiouáéíóú]\p{L})/giu,(v,_,i)=>i+v.length<3?v:v+'\u00ad'))).join('');
const mapa=`<section class="mapa" id="mapa"><h3>Mapa del curso</h3><p>Son ${cursadas.length} lecciones en ${numerados.length} capítulos, uno por parcela. Si no sabes por dónde entrar, elige una ruta.</p><div class="rutas">${RUTAS.filter(r=>!r.paradas||r.paradas.filter(n=>cursadas.some(l=>l.id===n)).length>1).map(r=>`<button type="button" data-ruta="${r.id}" aria-pressed="false">${r.nombre}</button>`).join('')}</div>
<div class="plano">${numerados.map(c=>`${c.parte?`<a class="tramo-parte" href="#${c.parte.id}">${fmt(c.parte.titulo)}</a>`:''}<div class="via" data-capitulo="${c.numero}" ${color(c.T)}><a class="mini parcelita" href="#${c.id}" data-emblema="${c.numero}" tabindex="-1" aria-hidden="true">${dibujaEmblema(c.numero-1)}${dibujaGavilla()}</a><a href="#${c.id}"><span>${c.numero}</span> ${fmt(c.titulo)}</a><ol class="paradas"${c.lecciones.length>5?` style="--n:${c.lecciones.length}"`:''}>${c.lecciones.map(l=>`<li><a href="#${l.id}" data-parada="${l.numero}" data-leccion="${l.id}" aria-label="${l.numero}. ${rotulo(l.titulo)}"><i>${icono('check','')}</i>${fmt(silabas(l.corto))}</a></li>`).join('')}</ol></div>`).join('')}</div><p class="mapa-nota" role="status">Un círculo lleno marca una lección con sus ejercicios resueltos. Cuando un capítulo se completa, su parcela gana una gavilla.</p></section>`;
mkdirSync(sitio+'/js',{recursive:true});
const guion=empaca();writeFileSync(sitio+'/js/curso.js',guion);
const sello=t=>createHash('sha256').update(t).digest('hex').slice(0,8);
const c0=numerados[0],resumenCurso=`${cursadas.length} lecciones con figuras que se mueven, ${enunciados.length} definiciones y resultados numerados, y sus demostraciones`;
const portada=`<div class="portada">
<div class="cielo"><header class="titulo"><h1>Topos desde cero</h1>
<p class="subtitulo">Sitios y topos de Grothendieck, con figuras que se mueven y demostraciones completas</p>
<div class="entradas"><a class="boton" href="#motivacion">Empezar</a><a class="linea-boton" href="#mapa">Ver el mapa</a></div></header>
<div class="viento"><button class="toca" type="button" aria-label="Que corra el viento">${iconos.pausa}${iconos.play}</button><p class="refran"><strong>${CAPITULOS[0].refran}</strong> <a href="#${c0.id}">1. ${fmt(c0.titulo)}</a></p></div></div>
<nav class="sembrado" aria-label="Los capítulos">${campo(c=>'#'+numerados.find(y=>+y.numero===c.n).id)}</nav>
</div>
<p class="firma">Un curso de <b>NeoCats</b> sobre <a href="#fuente-1"><i>Sites et topos de Grothendieck: une introduction</i></a>, de Olivia Caramello y Laurent Lafforgue. ${faltan.length?`${libro.size-faltan.length} de sus ${libro.size} enunciados numerados`:`Sus ${libro.size} enunciados numerados`} están aquí en español, <a href="#indice-enunciados">cada uno con su número y su página</a>. Las figuras, los ejercicios y la mayoría de los ejemplos se hicieron para el curso. La narración es una voz sintética.</p>`;
const paginas=[{archivo:'index.html',titulo:'Topos desde cero · Curso animado',desc:`Curso animado y con demostraciones sobre sitios y topos de Grothendieck, en español. ${resumenCurso}.`,cuerpo:`${portada}<article id="curso"><section id="motivacion" class="intro">${intro}</section>\n${mapa}</article>`},
 ...capitulos.map(c=>({archivo:c.archivo,cap:c,titulo:`${c.numero?c.numero+'. ':''}${voz(c.titulo)} · Topos desde cero`,desc:voz(c.resumen),cuerpo:`<article id="contenido">${c.html.replace('<!--indice-enunciados-->',indiceEnunciados)}</article>`}))];
const temario=`<nav class="temario" aria-label="Temario"><a href="#inicio">El campo</a><a href="#motivacion">Juega primero</a><a href="#mapa">Mapa del curso</a>
${capitulos.map(c=>`${c.parte?`<a class="nombre-parte" href="#${c.parte.id}">${fmt(c.parte.titulo)}</a>`:''}<div ${color(c.T)}><a class="nombre" href="#${c.id}">${c.numero?c.numero+'. ':''}${fmt(c.titulo)}</a>${c.lecciones.map(l=>`<a data-leccion="${l.id}"${l.nej?` data-ej="${Array.from({length:l.nej},(_,k)=>'ej-'+l.id+(k?'-'+(k+1):'')).join(' ')}"`:''} href="#${l.id}"><span>${l.numero}</span>${fmt(l.titulo)}${icono('check')}</a>`).join('')}</div>`).join('')}
</nav>`;
const arriba=c=>`<div class="capitulos">${numerados.map(x=>`<a href="#${x.id}" ${color(x.T)}${x===c?' aria-current="page"':''} aria-label="${x.numero}. ${rotulo(x.corto)}"><b>${x.numero}</b><span>${fmt(x.corto)}</span></a>`).join('')}</div>`;
const dialogos=`<dialog id="indice" aria-labelledby="t-indice"><div class="dialogo-alto"><h2 id="t-indice">Índice del curso</h2>${cerrar}</div>
<a class="retoma" id="continuar" hidden></a>${temario}<div class="dialogo-pie"><span id="cuenta" data-ejercicios="${ejercicios}" data-retos="${figuras}"></span></div></dialog>
<dialog id="buscar" aria-labelledby="t-buscar"><div class="dialogo-alto"><h2 id="t-buscar">Buscar en el curso</h2>${cerrar}</div>
<div class="campo">${icono('buscar','')}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Un tema, una palabra o un número del libro" aria-label="Tema, palabra o número"></div>
<div class="filtros" role="group" aria-label="Tipo de resultado">${[['todo','Todo'],['lecciones','Lecciones'],['enunciados','Enunciados'],['figuras','Figuras'],['palabras','Palabras']].map(([t,n])=>`<button type="button" aria-pressed="${t==='todo'}" data-filtro="${t}">${n}</button>`).join('')}</div>
<div id="cuantos" role="status"></div><div id="hallazgos"></div></dialog>
<dialog id="colores" aria-labelledby="t-colores"><div class="dialogo-alto"><h2 id="t-colores">Qué significa cada color</h2>${cerrar}</div><div class="guia-colores">${lee('contenido/colores.html').replace(/\$\$([^$]+)\$\$/g,(_,m)=>mates(m))}</div></dialog>
<dialog id="visor" aria-labelledby="t-visor"><div class="dialogo-alto visor-alto"><div><div class="visor-numero"></div><h2 id="t-visor">Figura</h2></div>${medios}<button class="redondo reinicia" type="button" aria-label="Restablecer la figura" title="Restablecer la figura">${icono('otra','')}</button>${cerrar}</div><div class="visor-hueco"></div></dialog>`;

// ---------- Datos de la búsqueda ----------
// Texto llano de un trozo de página, sin dibujos, sin ejercicios y sin la copia de cada fórmula que es para lectores de pantalla.
const llano=h=>h.replace(/<figure class="escena".*?<\/figure>|<form .*?<\/form>|<svg.*?<\/svg>|<span class="katex-mathml">.*?<\/math><\/span>|<nav .*?<\/nav>|<a class="al-libro".*?<\/a>|<span class="citas">.*?<\/span>/gs,' ').replace(/<\/?(?:p|div|li|dt|dd|td|th|tr|h\d|b|summary)\b[^>]*>/g,' ').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const normal=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u200b/g,'').replace(/\s+/g,' ').trim();
const busqueda=[];
const donde=new Map([['inicio','index.html']]);
for(const p of paginas)for(const [,id] of p.cuerpo.matchAll(/ id="([^"]+)"/g))donde.set(id,p.archivo);
const ruta=id=>donde.get(id)+'#'+id;
for(const c of capitulos){
 if(c.numero)busqueda.push({a:ruta(c.id),t:`${c.numero}. ${voz(c.titulo)}`,d:'Capítulo',tipo:'lecciones',x:normal(voz(c.titulo+' '+c.resumen)+' '+CAPITULOS[c.numero-1].refran)});
 for(const l of c.lecciones){
  if(!l.numero)continue;
  const desde=c.html.indexOf(`<section class="leccion" id="${l.id}"`),sig=c.lecciones[c.lecciones.indexOf(l)+1],hasta=sig?c.html.indexOf(`<section class="leccion" id="${sig.id}"`):c.html.length;
  busqueda.push({a:ruta(l.id),t:`${l.numero} ${voz(l.titulo)}`,d:'Lección',tipo:'lecciones',x:normal(voz(l.titulo)+' '+l.corto+' '+llano(c.html.slice(desde,hasta)))});
 }
}
for(const e of enunciados)busqueda.push({a:ruta(e.id),t:`${TIPOS[e.tipo]} ${e.n}${e.titulo?'. '+voz(e.titulo):''}`,d:e.libro.length?'Libro, '+e.libro.join(', '):voz(e.lec.titulo),tipo:'enunciados',x:normal(`${TIPOS[e.tipo]} ${e.n} ${voz(e.titulo)} ${e.libro.join(' ')}`)});
for(const f of fichasFiguras)busqueda.push({a:ruta('fig-'+f.id),t:`Figura ${f.num}. ${voz(f.nombre)}`,d:voz(f.lec.titulo),tipo:'figuras',x:normal(`Figura ${f.num}. ${voz(f.nombre)} ${voz(f.lec.titulo)} ${f.relato}`)});
for(const g of glosario)busqueda.push({a:ruta(g.lec),t:`${g.espanol} (${g.ingles})`,d:'Palabra',tipo:'palabras',x:normal([g.ingles,g.espanol,g.tambien].join(' '))});
const datos='window.BUSQUEDA='+JSON.stringify(busqueda)+';\n';writeFileSync(sitio+'/js/busqueda.js',datos);

const cabezaDe=p=>`<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.titulo)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${esc(p.cap?p.titulo:'Topos desde cero')}">
<meta property="og:description" content="${esc(p.cap?p.desc:`Sitios y topos de Grothendieck en ${resumenCurso}.`)}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:url" content="${DIRECCION}${p.cap?p.archivo:''}">
<meta property="og:image" content="${DIRECCION}assets/portada.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Cinco laderas sembradas, con una parcela por capítulo, y el título Topos desde cero">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${DIRECCION}${p.cap?p.archivo:''}">
<link rel="icon" href="./assets/simbolo.svg" type="image/svg+xml">
<link rel="preload" href="./css/fonts/lmroman12-bold.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="./css/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="./css/katex.min.css">
<link rel="stylesheet" href="./css/curso.css?v=${sello(lee(sitio+'/css/curso.css'))}">
<script>try{const t=localStorage.getItem('topos:tema');if(t==='noche'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.tema='noche'}catch{}</script>
<script defer src="./js/curso.js?v=${sello(guion)}" data-busqueda="./js/busqueda.js?v=${sello(datos)}"></script>
<script type="speculationrules">{"prefetch":[{"source":"document","where":{"href_matches":"/*.html*","relative_to":"document"},"eagerness":"moderate"}]}</script>
<noscript><style>.alta button,.herramientas,.mando,.tramos,.pregunta,.rutas,.mapa-nota,.barra,.elige,.lanzar,.reto,.ejercicio-botones,.juego,.portada .toca{display:none!important}.relato ol{gap:.8rem}.relato li:not(.pregunta){grid-area:auto;visibility:visible;opacity:1}.guion{grid-template-columns:1fr}.porque[hidden]{display:block!important}</style></noscript>
</head>`;
const arma=p=>`${cabezaDe(p)}
<body${p.cap?` class="de-capitulo" ${color(p.cap.T)}`:' id="inicio"'}>
<a class="salta" href="#${p.cap?'contenido':'motivacion'}">Saltar al contenido</a>
<header class="alta"><nav aria-label="Navegación principal">
<button type="button" id="menuBtn" aria-haspopup="dialog" aria-controls="indice">${icono('menu')} Índice</button>
${arriba(p.cap)}
<a href="#inicio" class="nombre-corto">Topos</a>
<div class="fin"><button id="buscarBtn" type="button" aria-label="Buscar en el curso" aria-haspopup="dialog" aria-controls="buscar">${icono('buscar','')}<span>Buscar</span><kbd>/</kbd></button><button id="coloresBtn" type="button" aria-label="Qué significa cada color" aria-haspopup="dialog" aria-controls="colores" title="Qué significa cada color">${icono('corazon')}</button><button id="temaBtn" type="button" aria-label="Modo noche" aria-pressed="false" title="Modo noche">${icono('luna')}${icono('sol')}</button></div>
</nav><div class="avance"></div></header>
<main>
${p.cuerpo}</main>
<footer class="pie"><a href="#inicio">Volver al campo</a><button type="button" data-menu>Índice del curso</button><a href="#indice-enunciados">Índice de enunciados</a><a href="${REPO}" rel="noopener">Código en GitHub</a></footer><div class="cinta-final"></div>
${dialogos}
<noscript><p>Para mover las figuras y jugar, activa JavaScript. El texto y las soluciones se pueden leer sin él.</p></noscript>
</body></html>`;
const sobrantes=tiposDe.sobran();
if(sobrantes.length&&!borrador)throw Error('contenido/tipos.tsv tiene renglones de lugares que no existen: '+sobrantes.join(', '));
// Un enlace a otra página lleva su archivo. Los de la misma página se quedan como están.
const comunes=new Set([...dialogos.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
let peso=0,mayor=0;
for(const p of paginas){
 const texto=resuelveCitas(arma(p)).replace(/href="#([^"]+)"/g,(m,id)=>{const f=donde.get(id);if(f===p.archivo||comunes.has(id)||p.cuerpo.includes(` id="${id}"`))return m;if(!f){if(borrador)return m;throw Error('Falta #'+id+' en '+p.archivo)}return `href="./${f}#${id}"`});
 const cruda=texto.replace(/<(annotation|script)\b.*?<\/\1>/gs,'').match(/>[^<]*\$[^<]*</);if(cruda)throw Error('Una fórmula quedó sin componer en '+p.archivo+': '+cruda[0].slice(0,90));
 writeFileSync(`${sitio}/${p.archivo}`,texto);peso+=texto.length;mayor=Math.max(mayor,texto.length);
}
for(const f of readdirSync(sitio))if(f.endsWith('.html')&&!paginas.some(p=>p.archivo===f))rmSync(`${sitio}/${f}`);
writeFileSync(sitio+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.map(p=>`<url><loc>${DIRECCION}${p.cap?p.archivo:''}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${cursadas.length} lecciones, ${enunciados.length} enunciados, ${figuras} figuras con ${pasos} pasos, ${ejercicios} ejercicios, ${glosario.filter(g=>lecciones.some(l=>l.id===g.lec)).length} palabras y ${fuentes.length} fuentes.`);
console.log(`${paginas.length} páginas, ${Math.round(peso/1024)} KB en total. La mayor pesa ${Math.round(mayor/1024)} KB.`);
console.log(`Del libro están ${libro.size-faltan.length} de ${libro.size} enunciados numerados.${faltan.length&&process.argv.includes('--faltan')?' Faltan '+faltan.join(', '):''}`);
