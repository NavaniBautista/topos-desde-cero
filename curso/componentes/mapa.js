// Rutas de estudio, avance en el mapa y gavillas en el campo.
export const RUTAS=[
 {id:'todo',nombre:'De principio a fin',texto:'Todo el curso, en orden, de los grupos a los topos clasificantes.',paradas:null},
 {id:'corta',nombre:'Tengo una tarde',texto:'Lo indispensable: qué es una gavilla, qué es un sitio, qué es un topos y qué es uno de sus puntos.',paradas:['pregavillas','pegar','lema-yoneda','cribas','topologias','gavillas-sitio','topos','subobjetos','morfismos','puntos','clasificante']},
 {id:'visual',nombre:'Quiero ver dibujos',texto:'Las figuras que más se disfrutan: collares, tallos, primos, cubrientes y pegados.',paradas:['orbitas','pegar','tallos','primos','esquemas','cubrientes','kan','etale','gavillificar']},
 {id:'geometria',nombre:'Vengo por la geometría',texto:'De los abiertos a los esquemas, y de ahí a los sitios étale, los morfismos y los puntos.',paradas:['abiertos','pregavillas','pegar','tallos','primos','zariski','estructural','esquemas','cribas','topologias','etale','gavillas-sitio','topos','morfismos','puntos']},
 {id:'logica',nombre:'Vengo por la lógica',texto:'Del valor de verdad que cambia con el lugar al topos que clasifica una teoría.',paradas:['pregavillas','lema-yoneda','cribas','topologias','topos','subobjetos','teorias','clasificante']}
];
export function mapa(resuelta){
 const el=document.getElementById('mapa');if(!el)return ()=>{};
 const plano=el.querySelector('.plano'),nota=el.querySelector('.mapa-nota'),base=nota.textContent;
 const paradas=[...plano.querySelectorAll('[data-parada]')],botones=[...el.querySelectorAll('[data-ruta]')];
 for(const b of botones)b.addEventListener('click',()=>{
  const ya=b.getAttribute('aria-pressed')==='true',r=RUTAS.find(x=>x.id===b.dataset.ruta);
  botones.forEach(x=>x.setAttribute('aria-pressed',String(!ya&&x===b)));
  plano.classList.toggle('con-ruta',!ya);
  for(const p of paradas)p.classList.toggle('en-ruta',!ya&&(!r.paradas||r.paradas.includes(p.dataset.leccion)));
  if(ya){nota.textContent=base;return}
  const primera=paradas.find(p=>p.classList.contains('en-ruta')&&!p.classList.contains('hecha'))||paradas.find(p=>p.classList.contains('en-ruta'));
  nota.textContent=r.texto+' ';
  const a=document.createElement('a');a.href=primera.hash;a.textContent=`Ir a ${primera.getAttribute('aria-label')}`;nota.append(a);
 });
 // Una parcela gana su gavilla cuando todas sus lecciones están resueltas.
 return ()=>{
  paradas.forEach(p=>p.classList.toggle('hecha',resuelta(p.dataset.leccion)));
  const listas=new Set([...plano.querySelectorAll('.via')].filter(v=>[...v.querySelectorAll('[data-parada]')].every(p=>p.classList.contains('hecha'))).map(v=>v.dataset.capitulo));
  for(const c of document.querySelectorAll('[data-parcela],[data-cifra],[data-emblema]'))c.classList.toggle('cosechada',listas.has(c.dataset.parcela||c.dataset.cifra||c.dataset.emblema));
  const total=plano.querySelectorAll('.via').length,aviso=document.querySelector('.cuenta-gavillas');
  if(aviso)aviso.textContent=listas.size===0?'Todavía no llevas ninguna.':listas.size<total?`Llevas ${listas.size===1?'una gavilla':listas.size+' gavillas'} de ${total}.`:'Cosechaste el campo completo.';
 };
}
