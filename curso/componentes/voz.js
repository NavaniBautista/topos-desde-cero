// La narración. Cada paso tiene su grabación en voz/<figura>-<paso>.mp3 y toda la página usa un solo reproductor,
// porque los teléfonos solo dejan sonar al que empezó con un toque. Si una grabación no llega, lee la voz del navegador.
// Las velocidades que se pueden elegir y la velocidad con la que empieza la página.
export const RITMOS=[.6,1,1.5,2,3];
export const RITMO=1.5;

export function narrador(){
 const a=typeof Audio==='function'?new Audio():null,previa=a?new Audio():null,sinte=globalThis.speechSynthesis;
 let clave='',puesta='',texto='',estado='nada',reloj=0,ritmo=RITMO,leyendo=false;
 // Al acelerar, la voz va tan rápido como el dibujo. Al frenar se estira menos, porque muy alargada no se entiende.
 const paso=()=>Math.max(ritmo,.85),ruta=k=>'voz/'+k+'.mp3';
 const suelta=()=>{clearTimeout(reloj);if(leyendo){leyendo=false;sinte.cancel()}};
 function lee(){
  clearTimeout(reloj);if(estado!=='va')return;
  const orden=v=>/es[-_]MX/i.test(v.lang)?0:/es[-_](US|419)/i.test(v.lang)?1:2;
  const v=(sinte?.getVoices?.()||[]).filter(x=>/^es/i.test(x.lang)).sort((x,y)=>orden(x)-orden(y))[0];
  if(!v){estado='fin';return}
  const u=new SpeechSynthesisUtterance(texto);u.voice=v;u.lang=v.lang;u.rate=paso();
  u.onend=u.onerror=()=>{if(leyendo){leyendo=false;estado='fin'}};leyendo=true;sinte.cancel();sinte.speak(u);
 }
 function suena(desde){
  // Si la grabación sigue puesta, solo se mueve la aguja. Si no, se espera a que llegue para moverla.
  if(puesta!==clave||a.error){puesta=clave;a.src=ruta(clave);if(desde)a.addEventListener('loadedmetadata',()=>{if(puesta===clave)a.currentTime=desde},{once:true})}
  else if(Math.abs(a.currentTime-desde)>.05)a.currentTime=desde;
  a.playbackRate=a.defaultPlaybackRate=paso();
  const k=clave;a.play().catch(e=>{if(k===clave&&e.name!=='AbortError')lee()});
  reloj=setTimeout(()=>{if(k===clave&&estado==='va'&&a.currentTime<=(desde||0))lee()},6000);
 }
 if(a){
  a.preload=previa.preload='auto';
  a.addEventListener('ended',()=>{clearTimeout(reloj);estado='fin'});
  a.addEventListener('error',()=>{if(estado==='va')lee()});
 }
 return {
  paso,hablando:()=>estado==='va',
  di(k,t){suelta();clave=k;texto=t;estado='va';if(a)suena(0);else lee()},
  calla(){suelta();a?.pause();estado='nada'},
  // Al pausar se recuerda en qué segundo iba, por si mientras tanto suena otra figura.
  pausa(){if(estado!=='va')return null;const m={clave,texto,t:leyendo?0:a?.currentTime||0};suelta();a?.pause();estado='nada';return m},
  sigue(m){if(!m)return;suelta();({clave,texto}=m);estado='va';if(a)suena(m.t);else lee()},
  prepara(k){if(previa)previa.src=ruta(k)},
  ritmo(v){ritmo=v;if(a)a.playbackRate=a.defaultPlaybackRate=paso()}
 };
}
