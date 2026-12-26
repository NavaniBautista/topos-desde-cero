// Biblioteca de dibujo. Todo devuelve texto SVG, así la misma función sirve al construir la página y al animarla.
// Regla del curso: el color dice qué clase de cosa es cada signo.
//   K magenta, las categorías     X azul, las flechas     N gris, los objetos     Z rojo, los funtores     T morado, las transformaciones naturales
// Si en un dibujo hay varias flechas: X azul la primera, Y turquesa la segunda, R azul marino la compuesta.
//   S verde, la única que existe     P dorado, lo que se señala     Q naranja, lo que falla

const dia={papel:'#ffffff',lamina:'#fcfbfe',tinta:'#1f1838',grafito:'#4a4460',suave:'#6f6886',linea:'#d9d4e6',niebla:'#f3f1f8',caja:'#ffffff',borde:'#1f1838',sobre:'#ffffff',
 X:'#1257ea',Y:'#0a9fb7',R:'#26358f',T:'#7a2ff2',S:'#0a9d4f',P:'#e8a400',Z:'#e0161f',Q:'#f26a00',N:'#7a7a86',K:'#dd1291',
 Xt:'#1050e0',Yt:'#04687c',Rt:'#1d2a78',Tt:'#6a24e6',St:'#05713a',Pt:'#855a00',Zt:'#ce0f1a',Qt:'#a94600',Nt:'#6a6a77',Kt:'#c40080',
 Xs:'#e0ebff',Ys:'#d6f3f8',Rs:'#e1e5f6',Ts:'#ece2ff',Ss:'#d9f5e4',Ps:'#fff1c7',Zs:'#fde3e1',Qs:'#ffe8d4',Ns:'#eeeef2',Ks:'#ffe0f1',estrella:'#ffbf00',filo:'#a86a00'};
const noche={papel:'#17132a',lamina:'#1c1733',tinta:'#f2effa',grafito:'#c0b9d6',suave:'#9f97ba',linea:'#40395f',niebla:'#262042',caja:'#241e3f',borde:'#ddd7ee',sobre:'#17132a',
 X:'#6aa8ff',Y:'#3fd0e8',R:'#8f9dff',T:'#b794ff',S:'#4fdb8b',P:'#ffc93d',Z:'#ff554d',Q:'#ff9d4d',N:'#a3a3b3',K:'#ff6bc0',
 Xt:'#7fb2ff',Yt:'#74dff1',Rt:'#aeb8ff',Tt:'#b997ff',St:'#7ae6a8',Pt:'#ffd76b',Zt:'#ff5c54',Qt:'#ffb478',Nt:'#a9a9bb',Kt:'#ff6ec3',
 Xs:'#1a305a',Ys:'#123d4c',Rs:'#262f63',Ts:'#35235f',Ss:'#143c30',Ps:'#42361a',Zs:'#421d27',Qs:'#482a18',Ns:'#2b2b3a',Ks:'#4c1c3f',estrella:'#ffd23d',filo:'transparent'};
export const C={...dia};
// La letra que va sobre un fondo dorado, de día y de noche.
export const NEGRO='#201838';
export const pintar=oscuro=>Object.assign(C,oscuro?noche:dia);
// Dibuja con otra paleta y la devuelve. Las cartas de la tabla siempre van impresas sobre papel claro.
export function conPaleta(cambios,f){const antes={...C};Object.assign(C,dia,cambios);try{return f()}finally{Object.assign(C,antes)}}
export const TIPOS=['X','Y','R','T','S','P','Z','Q','N','K'];

// ---------- Números y tiempo ----------
export const n2=x=>Math.round(x*100)/100;
export const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const mezcla=(a,b,t)=>a+(b-a)*t;
export const punto2=(p,q,t)=>[mezcla(p[0],q[0],t),mezcla(p[1],q[1],t)];
export const suave=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-((2-2*t)**3)/2;
export const sale=t=>t<=0?0:t>=1?1:1-(1-t)**3;
export const fase=(t,a,b)=>suave((t-a)/(b-a));
// Un pulso: sube al llegar a a, se queda y baja al llegar a b.
export const pulso=(t,a,b,k=.22)=>Math.min(fase(t,a,a+k),1-fase(t,b-k,b));
export const cifra=(v,n=2)=>{const r=Math.round(v*10**n)/10**n;return String(Object.is(r,-0)?0:r).replace('-','−')};
export const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const junta=(n,f)=>veces(n,f).join('');
export const uno=(k,n)=>veces(n,i=>i===k?1:0);
export const cual=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
export const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// ---------- Qué es cada letra ----------
// Cada lección dice qué es cada una de sus letras, con la tabla de contenido/tipos.tsv: «K@C @D|ZF G f*|NX Y|Xf g». El asterisco es para f^* y f_*.
// Los letreros de una figura usan esa lista, así una letra se ve igual en el dibujo y en las fórmulas.
const listas=new Map();
let ES,memoMat;
export function letras(t=''){
 if(!listas.has(t))listas.set(t,[new Map(t.split('|').flatMap(g=>g.slice(1).split(' ').filter(Boolean).map(k=>[k,g[0]]))),new Map()]);
 [ES,memoMat]=listas.get(t);
}
letras();
const claveDe=c=>CAL[c]?'@'+CAL[c]:c,esDe=(c,sigue='')=>c==='♡'?'Z':/[→↪↣↠⇉]/.test(c)?'X':/^[_^]\{?[*!]/.test(sigue)&&ES.get(claveDe(c)+'*')||sigue[0]==='_'&&ES.get(claveDe(c)+'_')||ES.get(claveDe(c))||'';
// Qué nombra un letrero: lo que diga su primera letra.
export const queEs=s=>{const a=[...s];return esDe(a[0],a.slice(1,4).join('').replace(/^['′\u0302]+/,''))};
const CLASE={K:'cat',X:'fle',N:'obj',Z:'fun',T:'tra'};
// Letras matemáticas dentro de los textos que se leen junto a la figura.
export const v=s=>{const e=esDe(s),q=e?' s-'+CLASE[e]:'';return CAL[s]||PIZ[s]?`<i class="${CAL[s]?'cal':'piz'}${q}">${CAL[s]||PIZ[s]}</i>`:q?`<i class="${q.trim()}">${s}</i>`:`<i>${s}</i>`};
// Las letras de categoría escritas en un nombre o en una frase, con su tipo de letra.
// El mismo letrero sin adornos, para lectores de pantalla.
export const llana=s=>String(s).replace(/<[^>]+>/g,'').replaceAll('\u0302','').replace(ESPECIAL,c=>CAL[c]||PIZ[c]);
export const rotula=s=>String(s).replaceAll('\u0302','').replace(ESPECIAL,c=>`<i class="${CAL[c]?'cal':'piz'}">${CAL[c]||PIZ[c]}</i>`);
export const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(/^i|^hi/i.test(a.at(-1))?' e ':' y ')+a.at(-1);

// ---------- Texto ----------
// La letra chica crece en pantallas angostas: --l y --m valen 1, y en el teléfono un poco más.
const talla=t=>t<18?`style="font-size:calc(${n2(t)}px*var(--${t<=15?'l':'m'},1))"`:`font-size="${n2(t)}"`;
export const texto=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>`<text x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
export const fuerte=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>texto(x,y,s,color,t,ancla,'font-weight="650"'+(extra?' '+extra:''));
// Encima de una línea: con borde del color del papel.
export const rotulo=(x,y,s,color=C.tinta,t=15,ancla='middle')=>texto(x,y,s,color,t,ancla,`font-weight="600" stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
export const romana=(x,y,s,color=C.tinta,t=20,ancla='middle',extra='')=>`<text class="rm" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
export const codigo=(x,y,s,color=C.tinta,t=15,ancla='middle',extra='')=>`<text class="mt" xml:space="preserve" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;

// Fórmulas cortas dentro del dibujo, con la notación del curso.
//   [Y:g]∘[X:f]   un tramo con el color de una letra      a_x, a_{xy}, C^{op}   subíndices y exponentes
//   𝒞 𝒟 ℬ         categorías, en la letra de \mathscr        𝕀 ℕ ℤ                  letras de pizarrón
//   <Conj>        nombres en negritas (con un espacio después, < es menor que)      {abc}  letra derecha      ⦃a, b⦄      llaves de conjunto
//   ♡ ★           el funtor de Yoneda y un objeto cualquiera
//   𝒞̂                                                       un acento circunflejo combinado pone el gorro de \widehat
const alfabeto=(a,b)=>Object.fromEntries([...a].map((c,i)=>[c,b[i]]));
const CAL=alfabeto('𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵','ABCDEFGHIJKLMNOPQRSTUVWXYZ'),PIZ=alfabeto('𝔸𝔹ℂ𝔽𝔾𝕀𝕁ℕℙℚℝ𝕋ℤ','ABCFGIJNPQRTZ');
const ESPECIAL=new RegExp('['+Object.keys({...CAL,...PIZ}).join('')+']','gu');
// Ancho y vuelo de esas letras, en medidas de su tipo: el vuelo es lo que se inclina sobre la letra que sigue.
const ANCHO={A:.803,B:.908,C:.666,D:.774,E:.562,F:.895,G:.61,H:.969,I:.809,J:1.052,K:.914,L:.874,M:1.08,N:.902,O:.738,P:1.013,Q:.883,R:.85,S:.868,T:.747,U:.8,V:.622,W:.805,X:.944,Y:.71,Z:.821};
const VUELO={A:.229,B:.041,C:.169,D:.094,E:.186,F:.136,G:.173,H:.297,I:.192,J:.192,K:.313,L:.192,M:.16,N:.353,O:.081,P:.081,Q:.033,R:.063,S:.192,T:.291,U:.258,V:.275,W:.275,X:.26,Y:.294,Z:.24};
function tramos(s){
 let v=memoMat.get(s);if(v)return v;
 v=[];const a=[...s];let i=0,color='',base='';
 // es: qué es esa letra. Los números y los índices de una letra se ven como ella.
 const pone=(t,cl,niv=0,es='')=>{const u=v.at(-1);if(u&&u.cl===cl&&u.niv===niv&&u.color===color&&u.es===es&&!u.gorro)u.t+=t;else v.push({t,cl,niv,color,es})};
 const gorro=()=>{const u=v.at(-1),c=u.t.at(-1);v.push({t:'ˆ',cl:'mr',niv:u.niv,color:u.color,es:u.es,gorro:u.cl==='mc'?ANCHO[c]:u.cl==='mb'?.68:/[A-Z]/.test(c)?.7:.5})};
 const letra=(c,niv,sigue='')=>{
  if(c==='\u0302')return gorro();
  const es=niv&&/[0-9ijklmnrdN*!'+−]/.test(c)?base:c==="'"?base:esDe(c,sigue);if(!niv&&c!=="'")base=es;
  const pon=(t,cl,niv=0)=>pone(t,cl,niv,es);
  if(c==='♡'||c==='★')return pon(c,'sg',niv);
  if(CAL[c])pon(CAL[c],'mc',niv);else if(PIZ[c])pon(PIZ[c],'mb',niv);
  else if(/[A-Za-zÀ-ÿα-ωΔΓΛΣΦΨΩ]/.test(c)&&!/[ΔΓΛΣΦΨΩ]/.test(c))pon(c,'mi',niv);
  else if(c==="'")pon(niv?'’':'′','mr',niv||1);
  else if(c==='⦃'||c==='⦄')pon(c==='⦃'?'{':'}','mr',niv);
  else pon(c,'mr',niv);
 };
 while(i<a.length){
  const c=a[i];
  if(c==='['&&a[i+2]===':'){color=a[i+1];i+=3;continue}
  if(c===']'&&color){color='';i++;continue}
  if(c==='<'&&/[A-Za-z]/.test(a[i+1])){let t='';i++;while(a[i]!=='>'){t+=a[i++]}i++;base='';pone(t,'mn');continue}
  if(c==='{'){let t='';i++;while(a[i]!=='}'){t+=a[i++]}i++;base='';pone(t,'mr');continue}
  if(c==='_'||c==='^'){const niv=c==='_'?-1:1;i++;if(a[i]==='{'){let t='';i++;while(a[i]!=='}')t+=a[i++];i++;if(t==='op')pone(t,'mr',niv,base);else for(const l of t)letra(l,niv)}else letra(a[i++],niv);continue}
  letra(c,0,a.slice(i+1,i+4).join('').replace(/^['′\u0302]+/,''));i++;
 }
 if(memoMat.size>1500)memoMat.clear();
 memoMat.set(s,v);return v;
}
export function mat(x,y,s,{color=C.tinta,t=22,ancla='middle',halo=false,extra=''}={}){
 let niv=0;
 // Una letra conocida lleva su color, salvo sobre un fondo lleno. La de una flecha se pinta como la flecha que nombra.
 const lleno=color===C.sobre||color===NEGRO,propio=![C.tinta,C.grafito,C.suave,C.N,C.Nt].includes(color);
 const tono=p=>p.color?C[p.color+'t']:lleno?'':p.t==='★'?C.estrella:!p.es||p.es==='X'&&propio?'':C[p.es+'t'];
 const viste=(p,sombra)=>{const k=sombra?'':tono(p);return k?` fill="${k}"${p.t==='★'?` stroke="${C.filo}" stroke-width=".05em" paint-order="stroke"`:''}`:''};
 const cuerpo=q=>{niv=0;let vuela=0,resta=0;return tramos(s).map(p=>{
  if(p.gorro){const e=p.niv?.7:1,k=(p.gorro/2+.35-.1)*t*e,d=`<tspan class="mr" font-size="${p.niv?.98:1.4}em" dx="${n2(resta-k)}"${viste(p,q)}>ˆ</tspan>`;resta=(p.gorro/2-.35-.1)*t*e;return d}
  const dx=(vuela&&p.niv>=0?vuela*t:0)+resta;resta=0;vuela=p.cl==='mc'?VUELO[p.t.at(-1)]*(p.niv?.7:1):0;
  const dy=(p.niv===niv?0:(p.niv===-1?.2:p.niv===1?-.36:0)-(niv===-1?.2:niv===1?-.36:0))*t;niv=p.niv;
  return `<tspan class="${p.cl}"${p.niv?' font-size=".7em"':''}${dx?` dx="${n2(dx)}"`:''}${dy?` dy="${n2(dy)}"`:''}${viste(p,q)}>${xml(p.t)}</tspan>`}).join('')};
 const at=`x="${n2(x)}" y="${n2(y)}" text-anchor="${ancla}" ${talla(t)}`;
 return (halo?`<text ${at} aria-hidden="true" fill="${C.lamina}" stroke="${C.lamina}" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${cuerpo(true)}</text>`:'')+`<text ${at} fill="${color}"${halo?' paint-order="stroke"':''}${extra?' '+extra:''}>${cuerpo(false)}</text>`;
}
// Ancho aproximado de una fórmula, para acomodar fondos.
export const anchoMat=(s,t=22)=>tramos(s).reduce((w,p)=>w+(p.gorro?0:1)*[...p.t].reduce((q,c)=>q+(p.cl==='mc'?ANCHO[c]+VUELO[c]:p.cl==='sg'?.79:/[ilj.,()'′:|!]/.test(c)?.32:/[mwMW]/.test(c)?.85:/[A-Z−+=→×∘]/.test(c)?.7:/\s/.test(c)?.25:.53),0)*(p.niv?.7:1),0)*t;

// ---------- Formas ----------
export const rect=(x,y,w,h,f=C.papel,s='none',g=1,r=0,extra='')=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
export const punto=(x,y,r=5,f=C.tinta,s='none',g=1.5,extra='')=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${n2(g)}"${extra?' '+extra:''}/>`;
export const ovalo=(x,y,a,b,f=C.papel,s='none',g=1.5,extra='')=>a<=0||b<=0?'':`<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(a)}" ry="${n2(b)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
export const trazo=(d,s=C.tinta,g=1.6,f='none',extra='')=>`<path d="${d}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round" stroke-linecap="round" fill="${f}"${extra?' '+extra:''}/>`;
export const linea=(ps,s=C.tinta,g=1.6,f='none',extra='')=>ps.length<2?'':trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+(f==='none'?'':'Z'),s,g,f,extra);
export const op=(o,b)=>o<=.004||!b?'':o>=.996?b:`<g opacity="${n2(o)}">${b}</g>`;
export const mover=(x,y,b,e=1,g=0)=>`<g transform="translate(${n2(x)} ${n2(y)})${e===1?'':` scale(${Math.round(e*1000)/1000})`}${g?` rotate(${n2(g)})`:''}">${b}</g>`;
export const crece=(x,y,b,e)=>e===1?b:`<g transform="translate(${n2(x)} ${n2(y)}) scale(${Math.round(e*1000)/1000}) translate(${n2(-x)} ${n2(-y)})">${b}</g>`;

// ---------- Caminos medidos ----------
export function medido(ps){
 const l=[0];for(let i=1;i<ps.length;i++)l[i]=l[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);
 return {ps,l,largo:l.at(-1)||1e-6};
}
const memo=new Map();
const guarda=(k,f)=>{let v=memo.get(k);if(v)return v;v=f();if(memo.size>1200)memo.clear();memo.set(k,v);return v};
// Quebrada con esquinas redondas.
export const camino=(ps,r=14)=>guarda('q'+r+'|'+ps.join(';'),()=>{
 const out=[ps[0]];
 for(let i=1;i<ps.length-1;i++){
  const a=ps[i-1],b=ps[i],c=ps[i+1],u=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=Math.hypot(c[0]-b[0],c[1]-b[1])||1,q=Math.min(r,u/2,w/2);
  const p=[b[0]+(a[0]-b[0])*q/u,b[1]+(a[1]-b[1])*q/u],z=[b[0]+(c[0]-b[0])*q/w,b[1]+(c[1]-b[1])*q/w];
  for(let j=0;j<=7;j++){const t=j/7,s=1-t;out.push([s*s*p[0]+2*s*t*b[0]+t*t*z[0],s*s*p[1]+2*s*t*b[1]+t*t*z[1]])}
 }
 out.push(ps.at(-1));return medido(out);
});
// Recorta los extremos de una curva para que no toque los letreros de sus puntas.
function recorta(ps,a,b,ra,rb){
 const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),corte=(p,q,o,r)=>{let u=0,v=1;for(let i=0;i<14;i++){const m=(u+v)/2;if(d(punto2(p,q,m),o)<r)u=m;else v=m}return punto2(p,q,v)};
 let i=0,j=ps.length-1;
 while(i<ps.length-1&&d(ps[i],a)<ra)i++;
 while(j>0&&d(ps[j],b)<rb)j--;
 if(i>j)return [ps[Math.floor(ps.length/2)],ps[Math.floor(ps.length/2)]];
 return [...(i?[corte(ps[i-1],ps[i],a,ra)]:[]),...ps.slice(i,j+1),...(j<ps.length-1?[corte(ps[j+1],ps[j],b,rb)]:[])];
}
// De a hacia b. c es la panza de la curva: positiva hacia la izquierda de quien camina.
export const curva=(a,b,c=0,ra=0,rb=0)=>guarda('c'+[a,b,c,ra,rb].join('|'),()=>{
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,q=[(a[0]+b[0])/2+dy/L*2*c,(a[1]+b[1])/2-dx/L*2*c],n=c?40:2;
 return medido(recorta(veces(n+1,i=>{const t=i/n,s=1-t;return [s*s*a[0]+2*s*t*q[0]+t*t*b[0],s*s*a[1]+2*s*t*q[1]+t*t*b[1]]}),a,b,ra,rb));
});
// Un lazo que sale de p en la dirección ang (grados, el cero a la derecha) y regresa.
export const lazoDe=(p,ang,r=24,R=19)=>guarda('l'+[p,ang,r,R].join('|'),()=>{
 const A=ang*Math.PI/180,o=[p[0]+(R+r*.62)*Math.cos(A),p[1]-(R+r*.62)*Math.sin(A)];
 return medido(recorta(veces(49,i=>{const t=A+Math.PI-(i/48)*2*Math.PI;return [o[0]+r*Math.cos(t),o[1]-r*Math.sin(t)]}).filter((q,i)=>i===0||i===48||Math.hypot(q[0]-p[0],q[1]-p[1])>=R*.2),p,p,R,R));
});
export function sobre(c,u){
 const g=entre(u)*c.largo;let i=1;while(i<c.ps.length-1&&c.l[i]<g)i++;
 const d=c.l[i]-c.l[i-1],t=d?(g-c.l[i-1])/d:0,a=c.ps[i-1],b=c.ps[i];
 return [mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])];
}
export function tramo(c,u,v){
 if(v<=u)return [];
 const a=u*c.largo,b=v*c.largo,p=sobre(c,u),q=sobre(c,v);
 return [[p[0],p[1]],...c.ps.filter((_,i)=>c.l[i]>a&&c.l[i]<b),[q[0],q[1]]];
}
// Punta de flecha con la forma de TikZ (Stealth).
export function punta(x,y,a,color,k=12){
 const p=(d,h)=>[x+d*Math.cos(a)-h*Math.sin(a),y+d*Math.sin(a)+h*Math.cos(a)];
 return linea([[x,y],p(-k,k*.42),p(-k*.7,0),p(-k,-k*.42)],color,.6,color);
}

// ---------- Fichas: valores que viajan ----------
export const ancho=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[ilj.,()'′:|!]/.test(c)?.3:/[mwMW]/.test(c)?.86:/[A-ZÑ−+=$→]/.test(c)?.68:.56),0)*t;
const clara=T=>T==='P'?NEGRO:C.sobre;
export function ficha(x,y,s,T,{t=16,e=1,sombra=true}={}){
 const w=Math.max(t*1.75,ancho(s,t)+t*1.05),h=t*1.7;
 return mover(x,y,(sombra?rect(-w/2-t*.42,-h/2-t*.42,w+t*.84,h+t*.84,C[T],'none',0,h/2+t*.42,'opacity=".18"'):'')+rect(-w/2,-h/2,w,h,C[T],C.lamina,2,h/2)+fuerte(0,t*.35,s,clara(T),t),e);
}
// Etiqueta quieta.
export function valor(x,y,s,T,{t=15,o=1}={}){
 const w=ancho(s,t)+t*.95,h=t*1.55;
 return op(o,rect(x-w/2,y-h/2,w,h,C[T+'s'],C[T],1.3,h/2)+fuerte(x,y+t*.35,s,C[T+'t'],t));
}
export const marco=(x,y,w,h,{o=1,color=C.suave,r=12,g=1.7}={})=>op(o,rect(x,y,w,h,'none',color,g,r,'stroke-dasharray="6 5"'));

// ---------- Señales ----------
export const si=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.S,C.lamina,2)+trazo(`M${n2(x-r*.44)} ${n2(y+r*.02)}l${n2(r*.33)} ${n2(r*.36)} ${n2(r*.56)} ${n2(-r*.7)}`,C.sobre,r*.21));
export const no=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.Q,C.lamina,2)+trazo(`M${n2(x-r*.36)} ${n2(y-r*.36)}l${n2(r*.72)} ${n2(r*.72)}m0 ${n2(-r*.72)}l${n2(-r*.72)} ${n2(r*.72)}`,C.sobre,r*.21));
// Una propiedad que se cumple o no. ok va de 0 a 1.
export const juicio=(x,y,ok,s,{t=16,r=10}={})=>si(x,y,r,ok)+no(x,y,r,1-ok)+texto(x+r+8,y+t*.35,s,ok>.5?C.tinta:C.grafito,t,'start',ok>.5?'font-weight="600"':'');
export const llave=(x,X,y,h=7,color=C.suave)=>trazo(`M${n2(x)} ${n2(y)}v${h}H${n2((x+X)/2)}v${h}v${-h}H${n2(X)}v${-h}`,color,1.5);

// ---------- Láminas ----------
export const lamina=(titulo,cuerpo,{pie='',w=560,h=340,desc=''}={})=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(titulo+(desc?'. '+desc:pie?'. '+pie:''))}" viewBox="0 0 ${w} ${h}">${titulo?fuerte(w/2,24,titulo,C.tinta,18):''}${cuerpo}${pie?texto(w/2,h-10,pie,C.grafito,16):''}</svg>`;
export function ejes({x0=0,x1=1,y0=0,y1=1,xs=[],ys=[],m=[56,48,470,280],nx='',ny='',fx=cifra,fy=cifra,rejilla=true}={}){
 const [l,u,r,b]=m,x=v=>l+(v-x0)*(r-l)/(x1-x0),y=v=>b-(v-y0)*(b-u)/(y1-y0);
 let a='';
 for(const t of ys)a+=(rejilla?linea([[l,y(t)],[r,y(t)]],C.linea,1):'')+texto(l-10,y(t)+5,fy(t),C.suave,14,'end');
 for(const t of xs)a+=linea([[x(t),b],[x(t),b+5]],C.suave,1)+texto(x(t),b+21,fx(t),C.suave,14);
 a+=linea([[l,b],[r,b]],C.suave,1.3)+linea([[l,u],[l,b]],C.suave,1.3);
 if(nx)a+=texto((l+r)/2,b+42,nx,C.grafito,15);
 if(ny)a+=texto(l-44,u-14,ny,C.grafito,15,'start');
 return {x,y,arte:a,l,u,r,b};
}

// ---------- Controles de una escena ----------
export const barra=(clave,nombre,min,max,paso,tipo='N',ver=v=>cifra(v))=>({clase:'barra',clave,nombre,min,max,paso,tipo,ver,cuenta:Math.round((max-min)/paso)});
export const elige=(clave,nombre,opciones,tipo='N')=>({clase:'elige',clave,nombre,opciones,tipo});
export const valorEn=(p,i)=>Math.round((p.min+i*p.paso)*1e9)/1e9;
export const indiceDe=(p,v)=>entre(Math.round((v-p.min)/p.paso),0,p.cuenta);
