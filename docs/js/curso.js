'use strict';
(()=>{
const m_dibujo_js=(()=>{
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
 X:'#6aa8ff',Y:'#3fd0e8',R:'#8f9dff',T:'#b794ff',S:'#4fdb8b',P:'#ffc93d',Z:'#ff6a66',Q:'#ff9d4d',N:'#a3a3b3',K:'#ff6bc0',
 Xt:'#7fb2ff',Yt:'#74dff1',Rt:'#aeb8ff',Tt:'#b997ff',St:'#7ae6a8',Pt:'#ffd76b',Zt:'#ff6e68',Qt:'#ffb478',Nt:'#a9a9bb',Kt:'#ff6ec3',
 Xs:'#1a305a',Ys:'#123d4c',Rs:'#262f63',Ts:'#35235f',Ss:'#143c30',Ps:'#42361a',Zs:'#48212b',Qs:'#482a18',Ns:'#2b2b3a',Ks:'#4c1c3f',estrella:'#ffd23d',filo:'transparent'};
const C={...dia};
// La letra que va sobre un fondo dorado, de día y de noche.
const NEGRO='#201838';
const pintar=oscuro=>Object.assign(C,oscuro?noche:dia);
// Dibuja con otra paleta y la devuelve. Las cartas de la tabla siempre van impresas sobre papel claro.
function conPaleta(cambios,f){const antes={...C};Object.assign(C,dia,cambios);try{return f()}finally{Object.assign(C,antes)}}
const TIPOS=['X','Y','R','T','S','P','Z','Q','N','K'];

// ---------- Números y tiempo ----------
const n2=x=>Math.round(x*100)/100;
const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mezcla=(a,b,t)=>a+(b-a)*t;
const punto2=(p,q,t)=>[mezcla(p[0],q[0],t),mezcla(p[1],q[1],t)];
const suave=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-((2-2*t)**3)/2;
const sale=t=>t<=0?0:t>=1?1:1-(1-t)**3;
const fase=(t,a,b)=>suave((t-a)/(b-a));
// Un pulso: sube al llegar a a, se queda y baja al llegar a b.
const pulso=(t,a,b,k=.22)=>Math.min(fase(t,a,a+k),1-fase(t,b-k,b));
const cifra=(v,n=2)=>{const r=Math.round(v*10**n)/10**n;return String(Object.is(r,-0)?0:r).replace('-','−')};
const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const junta=(n,f)=>veces(n,f).join('');
const uno=(k,n)=>veces(n,i=>i===k?1:0);
const cual=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// ---------- Qué es cada letra ----------
// Cada lección dice qué es cada una de sus letras, con la tabla de contenido/tipos.tsv: «K@C @D|ZF G f*|NX Y|Xf g». El asterisco es para f^* y f_*.
// Los letreros de una figura usan esa lista, así una letra se ve igual en el dibujo y en las fórmulas.
const listas=new Map();
let ES,memoMat;
function letras(t=''){
 if(!listas.has(t))listas.set(t,[new Map(t.split('|').flatMap(g=>g.slice(1).split(' ').filter(Boolean).map(k=>[k,g[0]]))),new Map()]);
 [ES,memoMat]=listas.get(t);
}
letras();
const claveDe=c=>CAL[c]?'@'+CAL[c]:c,esDe=(c,sigue='')=>c==='♡'?'Z':/[→↪↣↠⇉]/.test(c)?'X':/^[_^]\{?[*!]/.test(sigue)&&ES.get(claveDe(c)+'*')||sigue[0]==='_'&&ES.get(claveDe(c)+'_')||ES.get(claveDe(c))||'';
// Qué nombra un letrero: lo que diga su primera letra.
const queEs=s=>{const a=[...s];return esDe(a[0],a.slice(1,4).join('').replace(/^['′\u0302]+/,''))};
const CLASE={K:'cat',X:'fle',N:'obj',Z:'fun',T:'tra'};
// Letras matemáticas dentro de los textos que se leen junto a la figura.
const v=s=>{const e=esDe(s),q=e?' s-'+CLASE[e]:'';return CAL[s]||PIZ[s]?`<i class="${CAL[s]?'cal':'piz'}${q}">${CAL[s]||PIZ[s]}</i>`:q?`<i class="${q.trim()}">${s}</i>`:`<i>${s}</i>`};
// Las letras de categoría escritas en un nombre o en una frase, con su tipo de letra.
// El mismo letrero sin adornos, para lectores de pantalla.
const llana=s=>String(s).replace(/<[^>]+>/g,'').replaceAll('\u0302','').replace(ESPECIAL,c=>CAL[c]||PIZ[c]);
const rotula=s=>String(s).replaceAll('\u0302','').replace(ESPECIAL,c=>`<i class="${CAL[c]?'cal':'piz'}">${CAL[c]||PIZ[c]}</i>`);
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(/^i|^hi/i.test(a.at(-1))?' e ':' y ')+a.at(-1);

// ---------- Texto ----------
// La letra chica crece en pantallas angostas: --l y --m valen 1, y en el teléfono un poco más.
const talla=t=>t<18?`style="font-size:calc(${n2(t)}px*var(--${t<=15?'l':'m'},1))"`:`font-size="${n2(t)}"`;
const texto=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>`<text x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
const fuerte=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>texto(x,y,s,color,t,ancla,'font-weight="650"'+(extra?' '+extra:''));
// Encima de una línea: con borde del color del papel.
const rotulo=(x,y,s,color=C.tinta,t=15,ancla='middle')=>texto(x,y,s,color,t,ancla,`font-weight="600" stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
const romana=(x,y,s,color=C.tinta,t=20,ancla='middle',extra='')=>`<text class="rm" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
const codigo=(x,y,s,color=C.tinta,t=15,ancla='middle',extra='')=>`<text class="mt" xml:space="preserve" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;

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
function mat(x,y,s,{color=C.tinta,t=22,ancla='middle',halo=false,extra=''}={}){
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
const anchoMat=(s,t=22)=>tramos(s).reduce((w,p)=>w+(p.gorro?0:1)*[...p.t].reduce((q,c)=>q+(p.cl==='mc'?ANCHO[c]+VUELO[c]:p.cl==='sg'?.79:/[ilj.,()'′:|!]/.test(c)?.32:/[mwMW]/.test(c)?.85:/[A-Z−+=→×∘]/.test(c)?.7:/\s/.test(c)?.25:.53),0)*(p.niv?.7:1),0)*t;

// ---------- Formas ----------
const rect=(x,y,w,h,f=C.papel,s='none',g=1,r=0,extra='')=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
const punto=(x,y,r=5,f=C.tinta,s='none',g=1.5,extra='')=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${n2(g)}"${extra?' '+extra:''}/>`;
const ovalo=(x,y,a,b,f=C.papel,s='none',g=1.5,extra='')=>a<=0||b<=0?'':`<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(a)}" ry="${n2(b)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
const trazo=(d,s=C.tinta,g=1.6,f='none',extra='')=>`<path d="${d}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round" stroke-linecap="round" fill="${f}"${extra?' '+extra:''}/>`;
const linea=(ps,s=C.tinta,g=1.6,f='none',extra='')=>ps.length<2?'':trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+(f==='none'?'':'Z'),s,g,f,extra);
const op=(o,b)=>o<=.004||!b?'':o>=.996?b:`<g opacity="${n2(o)}">${b}</g>`;
const mover=(x,y,b,e=1,g=0)=>`<g transform="translate(${n2(x)} ${n2(y)})${e===1?'':` scale(${Math.round(e*1000)/1000})`}${g?` rotate(${n2(g)})`:''}">${b}</g>`;
const crece=(x,y,b,e)=>e===1?b:`<g transform="translate(${n2(x)} ${n2(y)}) scale(${Math.round(e*1000)/1000}) translate(${n2(-x)} ${n2(-y)})">${b}</g>`;

// ---------- Caminos medidos ----------
function medido(ps){
 const l=[0];for(let i=1;i<ps.length;i++)l[i]=l[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);
 return {ps,l,largo:l.at(-1)||1e-6};
}
const memo=new Map();
const guarda=(k,f)=>{let v=memo.get(k);if(v)return v;v=f();if(memo.size>1200)memo.clear();memo.set(k,v);return v};
// Quebrada con esquinas redondas.
const camino=(ps,r=14)=>guarda('q'+r+'|'+ps.join(';'),()=>{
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
const curva=(a,b,c=0,ra=0,rb=0)=>guarda('c'+[a,b,c,ra,rb].join('|'),()=>{
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,q=[(a[0]+b[0])/2+dy/L*2*c,(a[1]+b[1])/2-dx/L*2*c],n=c?40:2;
 return medido(recorta(veces(n+1,i=>{const t=i/n,s=1-t;return [s*s*a[0]+2*s*t*q[0]+t*t*b[0],s*s*a[1]+2*s*t*q[1]+t*t*b[1]]}),a,b,ra,rb));
});
// Un lazo que sale de p en la dirección ang (grados, el cero a la derecha) y regresa.
const lazoDe=(p,ang,r=24,R=19)=>guarda('l'+[p,ang,r,R].join('|'),()=>{
 const A=ang*Math.PI/180,o=[p[0]+(R+r*.62)*Math.cos(A),p[1]-(R+r*.62)*Math.sin(A)];
 return medido(recorta(veces(49,i=>{const t=A+Math.PI-(i/48)*2*Math.PI;return [o[0]+r*Math.cos(t),o[1]-r*Math.sin(t)]}).filter((q,i)=>i===0||i===48||Math.hypot(q[0]-p[0],q[1]-p[1])>=R*.2),p,p,R,R));
});
function sobre(c,u){
 const g=entre(u)*c.largo;let i=1;while(i<c.ps.length-1&&c.l[i]<g)i++;
 const d=c.l[i]-c.l[i-1],t=d?(g-c.l[i-1])/d:0,a=c.ps[i-1],b=c.ps[i];
 return [mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])];
}
function tramo(c,u,v){
 if(v<=u)return [];
 const a=u*c.largo,b=v*c.largo,p=sobre(c,u),q=sobre(c,v);
 return [[p[0],p[1]],...c.ps.filter((_,i)=>c.l[i]>a&&c.l[i]<b),[q[0],q[1]]];
}
// Punta de flecha con la forma de TikZ (Stealth).
function punta(x,y,a,color,k=12){
 const p=(d,h)=>[x+d*Math.cos(a)-h*Math.sin(a),y+d*Math.sin(a)+h*Math.cos(a)];
 return linea([[x,y],p(-k,k*.42),p(-k*.7,0),p(-k,-k*.42)],color,.6,color);
}

// ---------- Fichas: valores que viajan ----------
const ancho=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[ilj.,()'′:|!]/.test(c)?.3:/[mwMW]/.test(c)?.86:/[A-ZÑ−+=$→]/.test(c)?.68:.56),0)*t;
const clara=T=>T==='P'?NEGRO:C.sobre;
function ficha(x,y,s,T,{t=16,e=1,sombra=true}={}){
 const w=Math.max(t*1.75,ancho(s,t)+t*1.05),h=t*1.7;
 return mover(x,y,(sombra?rect(-w/2-t*.42,-h/2-t*.42,w+t*.84,h+t*.84,C[T],'none',0,h/2+t*.42,'opacity=".18"'):'')+rect(-w/2,-h/2,w,h,C[T],C.lamina,2,h/2)+fuerte(0,t*.35,s,clara(T),t),e);
}
// Etiqueta quieta.
function valor(x,y,s,T,{t=15,o=1}={}){
 const w=ancho(s,t)+t*.95,h=t*1.55;
 return op(o,rect(x-w/2,y-h/2,w,h,C[T+'s'],C[T],1.3,h/2)+fuerte(x,y+t*.35,s,C[T+'t'],t));
}
const marco=(x,y,w,h,{o=1,color=C.suave,r=12,g=1.7}={})=>op(o,rect(x,y,w,h,'none',color,g,r,'stroke-dasharray="6 5"'));

// ---------- Señales ----------
const si=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.S,C.lamina,2)+trazo(`M${n2(x-r*.44)} ${n2(y+r*.02)}l${n2(r*.33)} ${n2(r*.36)} ${n2(r*.56)} ${n2(-r*.7)}`,C.sobre,r*.21));
const no=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.Q,C.lamina,2)+trazo(`M${n2(x-r*.36)} ${n2(y-r*.36)}l${n2(r*.72)} ${n2(r*.72)}m0 ${n2(-r*.72)}l${n2(-r*.72)} ${n2(r*.72)}`,C.sobre,r*.21));
// Una propiedad que se cumple o no. ok va de 0 a 1.
const juicio=(x,y,ok,s,{t=16,r=10}={})=>si(x,y,r,ok)+no(x,y,r,1-ok)+texto(x+r+8,y+t*.35,s,ok>.5?C.tinta:C.grafito,t,'start',ok>.5?'font-weight="600"':'');
const llave=(x,X,y,h=7,color=C.suave)=>trazo(`M${n2(x)} ${n2(y)}v${h}H${n2((x+X)/2)}v${h}v${-h}H${n2(X)}v${-h}`,color,1.5);

// ---------- Láminas ----------
const lamina=(titulo,cuerpo,{pie='',w=560,h=340,desc=''}={})=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(titulo+(desc?'. '+desc:pie?'. '+pie:''))}" viewBox="0 0 ${w} ${h}">${titulo?fuerte(w/2,24,titulo,C.tinta,18):''}${cuerpo}${pie?texto(w/2,h-10,pie,C.grafito,16):''}</svg>`;
function ejes({x0=0,x1=1,y0=0,y1=1,xs=[],ys=[],m=[56,48,470,280],nx='',ny='',fx=cifra,fy=cifra,rejilla=true}={}){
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
const barra=(clave,nombre,min,max,paso,tipo='N',ver=v=>cifra(v))=>({clase:'barra',clave,nombre,min,max,paso,tipo,ver,cuenta:Math.round((max-min)/paso)});
const elige=(clave,nombre,opciones,tipo='N')=>({clase:'elige',clave,nombre,opciones,tipo});
const valorEn=(p,i)=>Math.round((p.min+i*p.paso)*1e9)/1e9;
const indiceDe=(p,v)=>entre(Math.round((v-p.min)/p.paso),0,p.cuenta);

return {C,NEGRO,pintar,conPaleta,TIPOS,n2,entre,mezcla,punto2,suave,sale,fase,pulso,cifra,veces,junta,uno,cual,xml,letras,queEs,v,llana,rotula,lista,texto,fuerte,rotulo,romana,codigo,mat,anchoMat,rect,punto,ovalo,trazo,linea,op,mover,crece,medido,camino,curva,lazoDe,sobre,tramo,punta,ancho,ficha,valor,marco,si,no,juicio,llave,lamina,ejes,barra,elige,valorEn,indiceDe};
})();
const m_recortes_js=(()=>{
// La parte del lienzo que usa cada figura, [x, y, ancho, alto]. Lo escribe curso/herramientas/medir.py.
const recortes={
 cuadrado:[30,0,615,353],
 collares:[14,26,625,320],
 equivariante:[0,29,635,331],
 topologia:[24,25,666,346],
 restringe:[16,19,697,341],
 pegado:[24,0,565,366],
 propiedades:[20,0,635,348],
 germen:[1,23,656,339],
 espectroZ:[11,62,635,310],
 cubrir:[15,31,622,339],
 fraccion:[11,51,604,323],
 dosRectas:[55,15,519,364],
 chicas:[3,9,647,281],
 meter:[5,30,649,280],
 regla:[4,12,631,350],
 cubriente:[33,17,600,378],
 caras:[27,0,620,379],
 hilos:[4,92,631,265],
 armar:[3,35,707,333],
 kan:[32,17,601,344],
 transversal:[29,12,542,446],
 criba:[31,6,578,334],
 jalar:[12,8,624,310],
 axiomas:[31,6,578,355],
 juzga:[34,37,573,332],
 indivisibles:[36,20,599,321],
 jalarCubierta:[7,0,612,355],
 raices:[37,37,589,308],
 saltos:[7,0,607,334],
 tangente:[5,0,645,363],
 diagonal:[62,3,416,437],
 infinito:[1,8,635,417],
 escalera:[28,11,662,385],
 parejas:[23,1,638,360],
 cerradura:[30,6,580,344],
 banda:[50,6,519,369],
 derivada:[0,0,639,402],
 columnas:[13,4,613,313],
 vueltas:[55,0,528,349],
 pintar4:[22,41,596,242],
 identifica:[5,21,660,284],
 desciende:[51,2,559,393],
 graficas:[5,0,683,354],
 productoGraf:[67,14,563,358],
 subgrafica:[36,29,611,274],
 omegaGraf:[36,15,651,340],
 pruebas:[25,17,600,330],
 basta:[0,0,653,353],
 relacion:[21,15,619,326],
 sumaLinea:[0,17,656,305],
 angulo:[33,38,649,299],
 huecos:[3,0,671,371],
 tabla:[6,0,650,335],
 donde:[47,16,639,366],
 tensor:[0,0,672,370],
 examen:[5,17,652,320],
 dividir:[38,24,620,311],
 espejo:[4,0,668,369],
 funtores:[21,6,622,351],
 orbitaPar:[4,24,665,314],
 superficie:[12,4,671,372],
 vaiven:[11,74,666,313],
 esPunto:[5,13,672,328],
 sobrio:[29,0,601,342],
 localNoGlobal:[1,24,674,306],
 filtro:[27,2,586,344],
 asigna:[9,6,609,334],
 bajar:[25,24,589,343],
 jalaAbierto:[37,7,535,368],
 engorda:[25,36,645,340],
 sombra:[29,38,629,311],
 escalonada:[43,8,554,391],
 subGraf:[11,5,660,339],
 cierra:[36,25,665,282],
 partes:[5,34,670,280],
 sobreG:[18,14,625,333],
 abreCierra:[34,22,648,277],
 theta:[36,5,669,358],
 idioma:[0,5,717,307],
 planoAfin:[0,0,688,358],
 escoge:[6,0,691,307],
 cuantos:[9,30,688,328],
 viaja:[5,7,776,321],
 esCampo:[5,8,668,384],
 deduce:[26,12,651,308],
 sustituye:[8,16,691,279],
 formulasPQ:[14,6,662,331],
 unica:[42,0,655,374],
 cortadura:[30,18,668,320],
 falta:[13,16,680,331],
 reindexa:[17,24,658,307],
 ordenes:[15,0,601,359],
 cubo:[44,10,648,349],
 arbolPrueba:[34,9,658,351],
 patron:[13,9,676,357],
 idempotente:[16,13,681,348],
 puente:[0,8,727,349]
};

return {recortes};
})();
const m_flechas_js=(()=>{
// Objetos, flechas y conjuntos: las piezas con las que se dibuja una categoría.
const {C,n2,entre,mezcla,fase,op,punto,rect,trazo,linea,texto,fuerte,mat,curva,lazoDe,sobre,tramo,punta,ficha,veces,medido,anchoMat}=m_dibujo_js;

const enGrados=(x,y,r,g)=>[x+r*Math.cos(g*Math.PI/180),y-r*Math.sin(g*Math.PI/180)];
// n puntos en círculo, empezando arriba y hacia la derecha.
const ronda=(n,x,y,r,g0=90)=>veces(n,i=>enGrados(x,y,r,g0-360*i/n));

// Pinta una flecha sobre un camino ya medido.
function pinta(P,{T='X',n='',lado=1,u=1,g=2.8,guion=false,mono=false,epi=false,o=1,t=21,sep=14,pos=.5,tenue=0,ficha:v,uf=0,color,colorT,halo=true,brillo=0,cabeza,ligera=0}={}){
 if(o<=.004||(u<=0&&!tenue))return '';
 const col=color||C[T],k=cabeza??(4.6+g*2.7),raya=guion?`stroke-dasharray="${n2(g*2.6)} ${n2(g*2.3)}"`:'';
 const una=(w,q)=>{
  if(w<=0)return '';
  const [x,y,a]=sobre(P,w),atras=k*.62/P.largo,fin=Math.max(0,w-atras*(epi?1.9:1));
  let s=linea(tramo(P,0,fin),q,g,'none',raya)+punta(x,y,a,q,k);
  if(epi){const [X,Y,A]=sobre(P,Math.max(0,w-atras*1.05));s+=punta(X,Y,A,q,k)}
  if(mono){const [X,Y,A]=sobre(P,0),z=(d,h)=>[X+d*Math.cos(A)-h*Math.sin(A),Y+d*Math.sin(A)+h*Math.cos(A)];s+=linea([z(-k*.5,-k*.42),[X,Y],z(-k*.5,k*.42)],q,g)}
  return s;
 };
 let s=(brillo>.01?op(brillo*.3,linea(tramo(P,0,1),col,g+9)):'')+(tenue&&u<1?op(tenue,una(1,col)):'')+una(entre(u),col);
 if(n){
  const [x,y,a]=sobre(P,pos),nx=Math.sin(a)*lado,ny=-Math.cos(a)*lado,c=Math.abs(nx)>.62,q=entre((u-pos*.8)/.2);
  s+=op(tenue&&u<1?Math.max(tenue*1.6,q):q,mat(x+nx*(c?sep*.8:sep*.55),y+ny*(c?sep*.4:sep)+t*(.3+(c?0:ny>0?.22:-.02)),n,{color:colorT||C[T+'t'],t,ancla:c?(nx>0?'start':'end'):'middle',halo}));
 }
 if(v!==undefined&&uf>0&&uf<1){const [x,y]=sobre(P,uf);s+=op(.3,linea(tramo(P,Math.max(0,uf-60/P.largo),uf),col,g+7))+ficha(x,y,v,T,{t:Math.min(16,t*.76),e:Math.min(1,.55+5*uf,.55+5*(1-uf))})}
 return op(o,s);
}
// La flecha n: a → b. c curva la flecha hacia la izquierda de quien camina.
const va=(a,b,{c=0,ra=20,rb=20,...q}={})=>pinta(curva(a,b,c,ra,rb),q);
// Una flecha que sale de p y regresa a p.
const vuelve=(p,ang,{r=22,R=20,...q}={})=>pinta(lazoDe(p,ang,r,R),{sep:13,...q});
const via=(a,b,{c=0,ra=20,rb=20}={})=>curva(a,b,c,ra,rb);
const viaLazo=(p,ang,{r=22,R=20}={})=>lazoDe(p,ang,r,R);
const porCamino=(ps,q)=>pinta(medido(ps),q);

// Un objeto: su letra dentro de un círculo. T lo enciende con el color de un papel.
function obj(p,n,{T='',o=1,t=22,r=17,brillo=0,color,sub,e=1,fondo=true}={}){
 const [x,y]=p,w=Math.max(r,anchoMat(n,t)/2+7);
 const forma=(q,f,s,g)=>w>r+2?rect(x-w-q,y-r-q,2*(w+q),2*(r+q),f,s,g,r+q):punto(x,y,r+q,f,s,g);
 return op(o,(brillo>.01?op(brillo*.55,forma(6,T?C[T]:C.suave,'none',0)):'')+(fondo?forma(0,T?C[T+'s']:C.caja,T?C[T]:C.linea,T?2.2:1.6):'')+mat(x,y+t*.33,n,{color:color||(T?C[T+'t']:C.tinta),t})+(sub?texto(x,y+r+17,sub,C.grafito,14):''));
}
// Una 2-celda: flecha doble de p a q.
function doble(p,q,{T='T',n='',u=1,g=2.4,lado=1,t=21,sep=16,o=1,ancho:w=5.5}={}){
 if(u<=0||o<=.004)return '';
 const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,f=L*entre(u),k=13,h=w/2,col=C[T];
 const z=(d,s)=>[p[0]+ux*d-uy*s,p[1]+uy*d+ux*s],fin=Math.max(0,f-k*.55);
 const m=z(L/2,-lado*sep),c=Math.abs(uy)>.6;
 return op(o,linea([z(0,-h),z(fin,-h)],col,g)+linea([z(0,h),z(fin,h)],col,g)+linea([z(f-k,-k*.62),z(f,0),z(f-k,k*.62)],col,g)
  +(n?op(entre((u-.4)/.3),mat(m[0]+(c?0:0),m[1]+t*.33,n,{color:C[T+'t'],t,ancla:c?((-lado*-uy)*1>0?'start':'end'):'middle',halo:true})):''));
}
// La esquina de un cuadrado cartesiano. sx, sy dicen hacia dónde abre.
const esquina=(x,y,{s=18,sx=1,sy=1,T='N',o=1,g=2.4}={})=>op(o,linea([[x+sx*s,y],[x+sx*s,y+sy*s],[x,y+sy*s]],C[T],g));

// Un conjunto: una bolsa con su nombre arriba.
function bolsa(x,y,w,h,{n='',T='N',o=1,t=22,r,brillo=0,guion=false}={}){
 const q=r??Math.min(w,h)*.34;
 return op(o,(brillo>.01?op(brillo*.35,rect(x-6,y-6,w+12,h+12,C[T],'none',0,q+6)):'')+rect(x,y,w,h,C[T+'s'],C[T],2,q,guion?'stroke-dasharray="7 6"':'')+(n?mat(x+w/2,y-10,n,{color:C[T+'t'],t}):''));
}
// Un elemento: punto con letrero. pos: i, d, a (arriba), b (abajo) o c (dentro de una ficha).
function elem(p,n='',{T='N',r=7,o=1,pos='d',t=17,brillo=0,texto:llano=false,color}={}){
 const [x,y]=p,col=color||C[T];
 if(pos==='c')return op(o,(brillo>.01?op(brillo*.3,punto(x,y,r+7,col)):'')+punto(x,y,r,C.caja,col,2.2)+(llano?fuerte(x,y+t*.35,n,C[T+'t'],t):mat(x,y+t*.33,n,{t,color:C[T+'t']})));
 const d=r+8,[X,Y,a]=pos==='i'?[x-d,y+t*.34,'end']:pos==='a'?[x,y-d,'middle']:pos==='b'?[x,y+d+t*.62,'middle']:[x+d,y+t*.34,'start'];
 return op(o,(brillo>.01?op(brillo*.3,punto(x,y,r+7,col)):'')+punto(x,y,r,col,C.lamina,1.5)+(n===''?'':llano?texto(X,Y,n,C.tinta,t,a):mat(X,Y,n,{t,ancla:a})));
}
// A dónde manda una función a un elemento.
const hilo=(a,b,{T='X',ra=11,rb=12,g=2.2,c=0,...q}={})=>va(a,b,{T,ra,rb,g,c,cabeza:9.5,...q});

// Una tabla de cuadros de color. f(i,j) da {T, n} o un color directo.
function cuadros(x,y,l,n,m,f,{sep=3,r=6,t=17}={}){
 let s='';
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const c=f(i,j);if(!c)continue;const X=x+j*l,Y=y+i*l;
  s+=op(c.o??1,rect(X+sep/2,Y+sep/2,l-sep,l-sep,c.f||C[(c.T||'N')+'s'],c.s||C[c.T||'N'],c.g??1.4,r)+(c.n!==undefined?(c.mat?mat(X+l/2,Y+l/2+t*.33,c.n,{t,color:c.color||C[(c.T||'N')+'t']}):fuerte(X+l/2,Y+l/2+t*.35,c.n,c.color||C[(c.T||'N')+'t'],t)):''))}
 return s;
}
// Una figura humana sencilla.
const persona=(x,y,{color=C.tinta,e=1,o=1}={})=>op(o,`<g transform="translate(${n2(x)} ${n2(y)}) scale(${e})">${punto(0,-13,8.5,color)}${trazo('M-15 16v-4a12 12 0 0 1 12-12h6a12 12 0 0 1 12 12v4z',color,1,color)}</g>`);

return {enGrados,ronda,va,vuelve,via,viaLazo,porCamino,obj,doble,esquina,bolsa,elem,hilo,cuadros,persona};
})();
const m_guion_js=(()=>{
// Una escena es una función pura del estado: ningún cuadro depende del anterior.
// Los pasos dicen a qué estado se llega; el reproductor interpola. Así cada instante se puede imprimir y probar.
const {mezcla,entre,suave}=m_dibujo_js;

const mezclar=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mezcla(x,b[i],t)):mezcla(a,b,t);
const igual=(a,b)=>Array.isArray(a)?a.every((x,i)=>Math.abs(x-b[i])<1e-6):Math.abs(a-b)<1e-6;

function escena(def){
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

return {mezclar,igual,escena};
})();
const m_escenas_comun_js=(()=>{
// Cuentas y dibujos que comparten varias escenas.
const {C,mat,punto,op,entre,fase,veces}=m_dibujo_js;
const {va}=m_flechas_js;

const mcd=(a,b)=>b?mcd(b,a%b):a;
const mcm=(a,b)=>a*b/mcd(a,b);
const divisores=n=>veces(n,i=>i+1).filter(d=>n%d===0);
// Primos de n con su exponente: 12 → [[2,2],[3,1]].
function primos(n){const v=[];for(let p=2;p*p<=n;p++){let e=0;while(n%p===0){n/=p;e++}if(e)v.push([p,e])}if(n>1)v.push([n,1]);return v}
const SUBE=['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
const factores=n=>n===1?'1':primos(n).map(([p,e])=>p+(e>1?SUBE[e]:'')).join('·');
// Un color por primo: en el dibujo, cada primo es una dirección.
const TPRIMO=p=>({2:'X',3:'Y',5:'T',7:'S',11:'R',13:'Z'})[p]||'P';
const RUMBO=[[1,-.28],[-.62,-.5],[0,-1.15]];
// El dibujo de los divisores de n dentro de una caja: [{d,p:[x,y]}], y las flechas inmediatas [i,j,primo].
function reticula(n,[x,y,w,h],{lmax=98,rumbo=RUMBO}={}){
 const ps=primos(n),ds=divisores(n),k=ps.length;
 const R=k===1?[[0,-1]]:k===2?[[-.85,-.75],[.85,-.75]]:rumbo;
 const crudo=ds.map(d=>{let u=[0,0];ps.forEach(([p],i)=>{let e=0,q=d;while(q%p===0){q/=p;e++}u=[u[0]+e*R[i][0],u[1]+e*R[i][1]]});return u});
 const xs=crudo.map(c=>c[0]),ys=crudo.map(c=>c[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 const l=Math.min(lmax,b>a?w/(b-a):1e9,d>c?h/(d-c):1e9),cx=x+w/2-l*(a+b)/2,cy=y+h/2-l*(c+d)/2;
 const nodos=ds.map((q,i)=>({d:q,p:[cx+l*crudo[i][0],cy+l*crudo[i][1]]})),flechas=[];
 ds.forEach((q,i)=>ps.forEach(([p])=>{const j=ds.indexOf(q*p);if(j>=0)flechas.push([i,j,p])}));
 return {nodos,flechas,primos:ps};
}
const bolita=(p,s,{T='',o=1,r=17,t=17,brillo=0,color}={})=>op(o,(brillo>.01?op(brillo*.45,punto(p[0],p[1],r+7,T?C[T]:C.suave)):'')+punto(p[0],p[1],r,T?C[T+'s']:C.caja,T?C[T]:C.suave,T?2.4:1.7)+mat(p[0],p[1]+t*.34,s,{t,color:color||(T?C[T+'t']:C.tinta)}));
// Dibuja una retícula de divisores. t la hace aparecer de abajo hacia arriba.
function pintaReticula(R,{t=1,r=17,g=2.6,T=()=>'',o=()=>1,of=()=>1,brillo=()=>0,tam=17}={}){
 const n=R.nodos.length,sale=i=>fase(t,i/n*.75,i/n*.75+.25);
 return R.flechas.map(([i,j,p])=>{const u=Math.min(sale(i),fase(t,j/n*.75,j/n*.75+.25));return va(R.nodos[i].p,R.nodos[j].p,{T:TPRIMO(p),ra:r+3,rb:r+4,g,u:u||0,o:of(i,j)})}).join('')
  +R.nodos.map((q,i)=>bolita(q.p,String(q.d),{o:sale(i)*o(i),r,t:tam,T:T(i),brillo:brillo(i)})).join('');
}
// Un corazón, para decir que a alguien le gusta algo.
const corazon=(x,y,s,color,o=1)=>op(o,`<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-13 0-11-10-5-10C-2-10 0-8 0-6C0-8 2-10 5-10C11-10 13 0 0 9z" fill="${color}"/>`);
const mod=(a,n)=>((a%n)+n)%n;
const plural=(n,uno,varios)=>n===1?'1 '+uno:n+' '+varios;

return {mcd,mcm,divisores,primos,factores,TPRIMO,reticula,bolita,pintaReticula,corazon,mod,plural};
})();
const m_escenas_acciones_js=(()=>{
// Capítulo 1. Grupos, acciones, órbitas y funciones equivariantes.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,veces,junta,n2,uno,si,no,v,xml,mover,sale,entre}=m_dibujo_js;
const {va,vuelve,ronda,enGrados,bolsa,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {mod,plural}=m_escenas_comun_js;

// ---------- 1.1 Los ocho movimientos del cuadrado ----------
// Una matriz por movimiento: r gira un cuarto de vuelta y s cambia izquierda por derecha.
const por=(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3]];
const GIRO=[0,-1,1,0],ESPEJO=[-1,0,0,1],GIROS=[[1,0,0,1],GIRO,por(GIRO,GIRO),por(GIRO,por(GIRO,GIRO))];
const MOV=[...GIROS,...GIROS.map(g=>por(g,ESPEJO))],NOMBRE=['e','r','r^2','r^3','s','rs','r^2s','r^3s'],HTML=['<i>e</i>','<i>r</i>','<i>r</i>²','<i>r</i>³','<i>s</i>','<i>rs</i>','<i>r</i>²<i>s</i>','<i>r</i>³<i>s</i>'];
const cualMov=m=>MOV.findIndex(q=>q.every((x,i)=>x===m[i])),luego=(g,h)=>cualMov(por(MOV[h],MOV[g]));
// El movimiento a medio camino: un giro gira y un espejo se voltea sobre su eje.
function medio(k,t){
 const m=MOV[k];if(k<4){const a=k*Math.PI/2*t;return [Math.cos(a),-Math.sin(a),Math.sin(a),Math.cos(a)]}
 const e=Math.atan2(m[2],m[0])/2,c=Math.cos(e),s=Math.sin(e),z=Math.cos(Math.PI*t);return [c*c+s*s*z,c*s*(1-z),c*s*(1-z),s*s+c*c*z];
}
const ESQ=[[-1,1,'X'],[1,1,'Y'],[1,-1,'P'],[-1,-1,'S']];
function carton(x,y,m,{l=40,o=1}={}){
 const q=(a,b)=>[x+l*(m[0]*a+m[1]*b),y-l*(m[2]*a+m[3]*b)],p=ESQ.map(([a,b])=>q(a,b));
 return op(o,rect(x-l-13,y-l-13,2*l+26,2*l+26,C.niebla,'none',0,10)+linea(p,C.tinta,3,C.caja)+linea([q(-.42,-.5),q(-.42,.5),q(.42,.5)],C.suave,5)+linea([q(-.42,.05),q(.22,.05)],C.suave,5)+p.map((z,i)=>punto(z[0],z[1],9,C[ESQ[i][2]],C.lamina,2)).join(''));
}
const cuadrado=escena({
 tam:[640,372],
 controles:[elige('g','Primero',HTML,'X'),elige('h','Después',HTML,'Y')],
 inicio:{g:uno(1,8),h:uno(4,8),t:0,u:0,k:0,d:0},libre:{t:1,u:1,k:1,d:1},ajuste:{g:uno(1,8),h:uno(4,8),t:1,u:1,k:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{u:1}},{ms:1500,a:{k:1}},{ms:2200,a:{d:1}}],
 dibuja({g,h,t,u,k,d}){
  const a=cual(g),b=cual(h),X=[92,320,548],y1=118,y2=284,ab=luego(a,b),ba=luego(b,a),f={ra:62,rb:62,g:3.4,t:24};
  const fila=(y,p,q,Tp,Tq,np,nq,t1,t2)=>carton(X[0],y,MOV[0])+op(fase(t1,0,.15),carton(X[1],y,medio(p,t1)))+op(fase(t2,0,.15),carton(X[2],y,t2>=1?MOV[luego(p,q)]:por(medio(q,t2),MOV[p])))
   +va([X[0],y],[X[1],y],{...f,T:Tp,n:np,u:fase(t1,0,.5)})+va([X[1],y],[X[2],y],{...f,T:Tq,n:nq,u:fase(t2,0,.5)});
  let c=fila(y1,a,b,'X','Y',NOMBRE[a],NOMBRE[b],t,u)+op(entre(d*3),fila(y2,b,a,'Y','X',NOMBRE[b],NOMBRE[a],fase(d,0,.55),fase(d,.4,1)));
  c+=va([X[0]+20,y1-38],[X[2]-20,y1-38],{T:'R',c:46,ra:16,rb:16,g:3.4,u:k,n:NOMBRE[ab],t:25,sep:15});
  const ig=ab===ba;
  c+=op(fase(d,.8,1),rect(602,184,34,34,C[ig?'Ss':'Qs'],'none',0,17)+(ig?mat(619,209,'=',{t:28,color:C.St}):mat(619,209,'≠',{t:28,color:C.Qt})));
  return [lamina('',c,{w:640,h:372,desc:'Un cuadrado de cartón después de uno y de dos movimientos'})];
 },
 lee({g,h}){const a=cual(g),b=cual(h),ab=luego(a,b),ba=luego(b,a);return `Primero ${HTML[a]} y después ${HTML[b]} da <b>${HTML[ab]}</b>. Al revés da <b>${HTML[ba]}</b>. ${ab===ba?'Aquí el orden no importa.':'El orden importa.'}`},
 meta:({g,h})=>{const a=cual(g),b=cual(h);return a>0&&b>0&&a!==b&&luego(a,b)===luego(b,a)}
});

// ---------- 1.2 Collares ----------
const bit=(c,i)=>c>>i&1,girado=(c,k)=>veces(4,i=>bit(c,mod(i-k,4))<<i).reduce((a,b)=>a|b,0);
const orbita=c=>[...new Set(veces(4,k=>girado(c,k)))],queda=c=>veces(4,i=>i).filter(k=>girado(c,k)===c);
const GRUPOS=[[1,2,4,8],[3,6,12,9],[7,14,13,11],[5,10],[0],[15]];
const LUGAR=new Map();
GRUPOS.slice(0,3).forEach((g,j)=>g.forEach((c,i)=>LUGAR.set(c,[58+i*72,84+j*100])));LUGAR.set(5,[376,84]);LUGAR.set(10,[376,184]);LUGAR.set(0,[376,284]);LUGAR.set(15,[448,284]);
const SUELTO=veces(16,c=>[58+c%4*96+(c>>3?0:0),70+(c>>2)*76]);
function collar(x,y,c,{r=17,b=7.5,giro=0,o=1}={}){return op(o,punto(x,y,r,'none',C.linea,2.4)+veces(4,i=>{const p=enGrados(x,y,r,90-90*i-giro);return punto(p[0],p[1],b,bit(c,i)?C.Y:C.caja,C.Yt,1.8)}).join(''))}
const collares=escena({
 tam:[640,372],
 controles:[],sueltos:['s'],
 inicio:{s:1,j:0,b:0,g:0,f:0},libre:{j:1,b:1,g:0,f:1},ajuste:{s:3,j:1,b:1,g:0,f:1},
 pasos:[{ms:900,a:{j:0}},{ms:3000,a:{g:4}},{ms:1900,a:{j:1,b:1},ventana:{j:[0,.7],b:[.5,1]}},{ms:1700,a:{s:()=>5,g:()=>0,f:1},ventana:{f:[.3,1]}}],
 zonas:({j})=>j<.99?[]:veces(16,c=>({x:LUGAR.get(c)[0],y:LUGAR.get(c)[1],r:31,nombre:`Collar ${c+1}, con ${plural([0,1,2,3].filter(i=>bit(c,i)).length,'cuenta turquesa','cuentas turquesa')}`,parche:{s:c},ms:0})),
 dibuja({s,j,b,g,f}){
  const S=Math.round(s),mia=orbita(S),fija=queda(S),en=c=>{const p=SUELTO[c],q=LUGAR.get(c);return [mezcla(p[0],q[0],j),mezcla(p[1],q[1],j)]};
  let c='';
  c+=op(b,GRUPOS.map(z=>{const p=z.map(q=>LUGAR.get(q)),x0=Math.min(...p.map(q=>q[0]))-33,x1=Math.max(...p.map(q=>q[0]))+33,y0=Math.min(...p.map(q=>q[1]))-36,y1=Math.max(...p.map(q=>q[1]))+36,es=z.includes(S);return rect(x0,y0,x1-x0,y1-y0,es?C.Ss:C.niebla,es?C.S:'none',es?2.6:0,20)}).join(''));
  c+=veces(16,q=>{const p=en(q),mio=q===S;return (mio&&b>.5?punto(p[0],p[1],29,'none',C.S,3):'')+collar(p[0],p[1],q,{o:b>.5||mia.includes(girado(S,Math.round(g)))&&false?1:g>.01&&!mia.slice(0,Math.floor(g)+1).includes(q)?.35:1})}).join('');
  const x=562;
  c+=rect(496,36,132,300,C.caja,C.linea,1.6,16)+collar(x,102,S,{r:38,b:14,giro:90*g});
  c+=op(f,texto(x,176,'giros que lo dejan',C.grafito,14.5)+texto(x,194,'igual que estaba',C.grafito,14.5)+veces(4,k=>{const y=222+k*25,ok=fija.includes(k);return mat(x-24,y+6,NOMBRE[k],{t:20,ancla:'middle',color:ok?C.St:C.suave})+(ok?si(x+20,y,9):no(x+20,y,9))}).join(''));
  return [lamina('',c,{w:640,h:372,desc:'Los dieciséis collares de cuatro cuentas y dos colores, separados en órbitas'})];
 },
 lee({s}){const S=Math.round(s),a=orbita(S).length,b=queda(S).length;return `La órbita tiene ${plural(a,'collar','collares')} y ${b===1?'solo un giro lo deja':b+' giros lo dejan'} igual. ${a} × ${b} = <b>4</b>, que es el tamaño del grupo.`},
 meta:({s})=>orbita(Math.round(s)).length===2
});

// ---------- 1.3 Funciones equivariantes ----------
const TAM=[1,2,3,6];
const equivariante=escena({
 tam:[640,372],
 controles:[elige('n','Cuentas de arriba',TAM.map(String),'X'),elige('m','Cuentas de abajo',TAM.map(String),'S'),elige('k','La cuenta 0 va a la',['0','1','2'],'P')],
 inicio:{n:uno(3,4),m:uno(2,4),k:uno(1,3),t:0,g:0,q:0},libre:{t:1,q:1,g:0},ajuste:{n:uno(3,4),m:uno(1,4),k:uno(1,3),t:1,q:1},
 pasos:[{ms:1500,a:{t:.15}},{ms:3000,a:{t:1}},{ms:1500,a:{q:1}},{ms:2200,a:{n:uno(1,4),t:u=>u,q:u=>u}}],
 accion:{nombre:'Girar los dos',clave:'g',ms:4200,de:0,hasta:6},
 dibuja({n,m,k,t,g,q}){
  const A=TAM[cual(n)],B=TAM[cual(m)],K=cual(k)%B,ok=A%B===0,o=[232,96],w=[232,292],RX=150,ry=44;
  // Dos anillos vistos de lado. Un paso del grupo los gira a los dos.
  const en=(c,n,f)=>i=>{const z=(360*(i+g)/n+f)*Math.PI/180;return [c[0]+(n===1?0:RX*Math.sin(z)),c[1]+(n===1?ry:ry*Math.cos(z))]},pa=en(o,A,15),pb=en(w,B,-15);
  const aro=([x,y],T)=>`<ellipse cx="${x}" cy="${y}" rx="${RX}" ry="${ry}" fill="${C[T+'s']}" fill-opacity=".6" stroke="${C[T]}" stroke-width="2"/>`;
  let c=aro(w,'S')+aro(o,'X');
  // Cada cuenta de arriba sigue a la cero. Si al cerrar la vuelta no coincide, sobran flechas.
  const vueltas=ok?A:A*B/((a,b)=>{while(b)[a,b]=[b,a%b];return a})(A,B);
  c+=veces(vueltas,i=>{const malo=i>=A,u=i?fase(t,.16+(i-1)/Math.max(1,vueltas-1)*.66,.34+(i-1)/Math.max(1,vueltas-1)*.66):fase(t,0,.15);return va(pa(i%A),pb((K+i)%B),{T:i===0?'P':malo?'Q':'R',ra:15,rb:16,g:i===0?3.6:2.6,u,guion:malo,cabeza:11})}).join('');
  c+=veces(A,i=>{const p=pa(i);return punto(p[0],p[1],14,C.X,C.lamina,2.4)+fuerte(p[0],p[1]+5.4,i,C.sobre,15)}).join('')+veces(B,i=>{const p=pb(i);return punto(p[0],p[1],14,C.S,C.lamina,2.4)+fuerte(p[0],p[1]+5.4,i,C.sobre,15)}).join('');
  c+=mat(36,102,'G/H',{t:25,color:C.Xt})+mat(36,298,'X',{t:25,color:C.St});
  const x=520;
  c+=op(q,rect(434,92,192,188,ok?C.Ss:C.Qs,'none',0,16)+(ok?fuerte(x+10,166,String(B),C.St,54)+texto(x+10,200,B===1?'función que respeta':'funciones que respetan',C.grafito,15.5)+texto(x+10,220,'el giro',C.grafito,15.5):fuerte(x+10,156,'0',C.Qt,54)+texto(x+10,190,`tras ${A===1?'un giro':A+' giros'} la cuenta 0`,C.grafito,15)+texto(x+10,210,'regresa a su lugar,',C.grafito,15)+texto(x+10,230,'pero su pareja no',C.grafito,15)));
  return [lamina('',c,{w:640,h:372,desc:`Un anillo de ${A} cuentas sobre otro de ${B}`})];
 },
 lee({n,m,k}){const A=TAM[cual(n)],B=TAM[cual(m)],K=cual(k)%B;return A%B===0?`La cuenta 0 va a la ${K} y las demás la siguen: la cuenta ${v('i')} va a la ${B===1?'única que hay':`${v('i')} + ${K}, contando de ${B} en ${B}`}. Hay <b>${B}</b>, una por cada lugar donde poner la 0.`:`Después de ${A===1?'un giro':A+' giros'} la cuenta 0 está otra vez en su lugar, y su pareja también tendría que estarlo. Pero ${B} no divide a ${A}. <b>No hay ninguna.</b>`},
 meta:({n,m})=>TAM[cual(n)]===6&&TAM[cual(m)]===3
});

return {cuadrado,collares,equivariante};
})();
const m_escenas_espacios_js=(()=>{
// Capítulo 2. Abiertos, pregavillas, gavillas y tallos.
const {C,lamina,texto,fuerte,rotulo,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,juicio,curva,sobre,ejes}=m_dibujo_js;
const {va,vuelve,enGrados,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

// ---------- 2.1 Escoger abiertos ----------
// Las ocho partes de {a,b,c} como números de tres bits.
const L3=['a','b','c'],T3=['X','Y','T'],PARTE=veces(8,i=>i),nombra=s=>s===0?'∅':s===7?'X':'{'+L3.filter((_,i)=>s>>i&1).join(', ')+'}';
const SITIO={0:[190,336],1:[76,246],2:[190,246],4:[304,246],3:[76,146],5:[190,146],6:[304,146],7:[190,56]};
const abiertos=w=>PARTE.filter(i=>w[i]>.5);
function falta(w){
 const A=abiertos(w);
 for(const p of A)for(const q of A){if(!A.includes(p&q))return {f:p&q,p,q,k:'∩'};if(!A.includes(p|q))return {f:p|q,p,q,k:'∪'}}
 return null;
}
const cajon=(x,y,s,{T='',o=1,g=1.6,raya=false}={})=>op(o,rect(x-41,y-20,82,40,T?C[T+'s']:C.caja,T?C[T]:C.linea,g,12,raya?'stroke-dasharray="6 5"':'')+veces(3,i=>punto(x-22+22*i,y,7.4,s>>i&1?C[T3[i]]:'none',s>>i&1?C[T3[i]]:C.linea,1.8)).join(''));
const topologia=escena({
 tam:[640,372],
 controles:[],sueltos:['w'],
 inicio:{w:[1,0,0,0,0,0,0,1],q:0,o:0},libre:{q:1,o:1},ajuste:{w:[1,0,1,1,0,0,1,1],q:1,o:1},
 pasos:[{ms:900,a:{q:0}},{ms:1500,a:{w:[1,0,0,1,0,0,1,1],q:1},ventana:{q:[.6,1]}},{ms:1300,a:{w:[1,0,1,1,0,0,1,1]}},{ms:1700,a:{o:1}}],
 zonas:({w})=>PARTE.map(s=>({x:SITIO[s][0]-41,y:SITIO[s][1]-20,w:82,h:40,nombre:`${s===0?'El vacío':s===7?'Todo':nombra(s)}, ${w[s]>.5?'abierto':'no es abierto'}`,puesta:w[s]>.5,parche:{w:s===0||s===7?w:w.map((x,i)=>i===s?(x>.5?0:1):x)},ms:0})),
 dibuja({w,q,o}){
  const m=falta(w),A=abiertos(w);let c='';
  for(const s of PARTE)for(const i of [1,2,4])if(!(s&i))c+=linea([[SITIO[s][0],SITIO[s][1]-20],[SITIO[s|i][0],SITIO[s|i][1]+20]],C.linea,1.8);
  c+=PARTE.map(s=>cajon(...SITIO[s],s,{T:w[s]>.5?(m&&q>.5&&(s===m.p||s===m.q)?'P':'S'):m&&q>.5&&s===m.f?'Q':'',g:w[s]>.5?2.6:m&&q>.5&&s===m.f?2.6:1.6,raya:Boolean(m)&&q>.5&&s===m.f&&!(w[s]>.5)})).join('');
  // A la derecha, el veredicto y el orden de los puntos.
  const x=404;
  c+=op(q,rect(x-22,36,248,86,m?C.Qs:C.Ss,'none',0,14)+(m?fuerte(x,68,'todavía no',C.Qt,18,'start')+mat(x,102,`${nombra(m.p)} ${m.k} ${nombra(m.q)} = ${nombra(m.f)}`.replaceAll('{','⦃').replaceAll('}','⦄'),{t:19,ancla:'start'}):fuerte(x,68,'es una topología',C.St,18,'start')+texto(x,100,`con ${plural(A.length,'abierto','abiertos')}`,C.grafito,16,'start')));
  if(!m){
   const chico=i=>A.filter(s=>s>>i&1).reduce((a,b)=>a&b,7),P=[[x+16,316],[x+102,196],[x+188,316]];let f='';
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j&&chico(i)>>j&1){const doble=chico(j)>>i&1;f+=va(P[i],P[j],{T:'R',ra:20,rb:21,g:3.2,c:doble?9:0})}
   f+=P.map((p,i)=>punto(...p,16,C[T3[i]],C.lamina,2.5)+mat(p[0],p[1]+6,L3[i],{t:20,color:T3[i]==='P'?'#1f1838':C.sobre})).join('');
   c+=op(o,texto(x+102,158,'hay flecha de un punto a otro',C.grafito,15)+f+texto(x+102,358,'si todo abierto del primero tiene al segundo',C.grafito,15));
  }
  return [lamina('',c,{w:640,h:372,desc:'Las ocho partes de un conjunto de tres puntos'})];
 },
 lee({w}){const m=falta(w),A=abiertos(w);return m?`Falta <b>${nombra(m.f)}</b>. ${m.k==='∩'?'La intersección':'La unión'} de ${nombra(m.p)} con ${nombra(m.q)} también tiene que ser abierta.`:`Se cumplen las reglas. Hay ${plural(A.length,'abierto','abiertos')}: ${A.map(nombra).join(', ')}.`},
 meta:({w})=>!falta(w)&&abiertos(w).length===5&&w[1]>.5
});

// ---------- 2.2 Restringir ----------
const FUN=[x=>1.9+1.15*Math.sin(x*.95+.4)+.45*Math.sin(x*2.1),x=>2+1.35*Math.sin(x*1.9),x=>x<3?1:x<6.5?2.6:1.6];
const RX=x=>66+x*52;
const restringe=escena({
 tam:[720,372],
 controles:[elige('f','Sección',['temperatura','ola','escalones'],'X'),barra('c','Centro de W',2.5,8.5,.25,'Y',x=>cifra(x)),barra('r','Mitad del ancho de W',.5,2.5,.25,'Y',x=>cifra(x))],
 inicio:{f:uno(0,3),c:5.5,r:1.5,t:0,a:0,b:0,d:0},libre:{t:1,a:1,b:1,d:1},ajuste:{f:uno(0,3),c:5.5,r:1.5,t:1,a:1,b:1,d:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1500,a:{a:1}},{ms:1500,a:{b:1}},{ms:1400,a:{d:1}}],
 dibuja({f,c:m,r,t,a,b,d}){
  const g=FUN[cual(f)],V=[1.5,9.5],W=[Math.max(V[0],m-r),Math.min(V[1],m+r)],U=[.3,10];
  const fila=(y,[p,q],T,n,u,o)=>{const Y=z=>y-z*22,ps=veces(121,i=>{const x=mezcla(p,q,i/120*u);return [RX(x),Y(g(x))]});
   return op(o,rect(RX(p),y-84,RX(q)-RX(p),84,C[T+'s'],'none',0,10)+linea([[RX(0),y],[RX(10.4),y]],C.linea,1.6)+linea([[RX(p),y],[RX(q),y]],C[T],5)+linea(ps,C[T],3.6)+mat(38,y-32,n,{t:26,color:C[T+'t']}))};
  let c=fila(112,U,'X','U',t,1);
  c+=op(a,`<g opacity=".5">${linea([[RX(V[0]),116],[RX(V[0]),142]],C.suave,1.4,'none','stroke-dasharray="4 4"')+linea([[RX(V[1]),116],[RX(V[1]),142]],C.suave,1.4,'none','stroke-dasharray="4 4"')}</g>`)+fila(230,V,'R','V',a,entre(a*3));
  c+=op(b,`<g opacity=".5">${W.map(x=>linea([[RX(x),234],[RX(x),260]],C.suave,1.4,'none','stroke-dasharray="4 4"')).join('')}</g>`)+fila(348,W,'Y','W',b,entre(b*3));
  // Las restricciones bajan. La directa hace lo mismo que las otras dos.
  const F=[72,192,312].map(y=>[636,y]);
  c+=['U','V','W'].map((n,i)=>op([t,a,b][i],mat(F[i][0],F[i][1]+7,`F(${n})`,{t:23,color:C['XRY'[i]+'t']}))).join('')+va(F[0],F[1],{T:'X',ra:22,rb:22,g:3.4,u:a})+va(F[1],F[2],{T:'Y',ra:22,rb:22,g:3.4,u:b})+op(d,va([658,72],[658,312],{T:'R',c:40,ra:8,rb:8,g:3.4,u:d}));
  return [lamina('',c,{w:720,h:372,desc:'Una función sobre un abierto y sus restricciones a dos abiertos más chicos'})];
 },
 lee({f,c,r}){const g=FUN[cual(f)],W=[Math.max(1.5,c-r),Math.min(9.5,c+r)],z=veces(101,i=>g(mezcla(W[0],W[1],i/100))),sube=z.every((x,i)=>!i||x>=z[i-1]-1e-9),baja=z.every((x,i)=>!i||x<=z[i-1]+1e-9),cte=sube&&baja;return `En ${v('W')} = (${cifra(W[0])}, ${cifra(W[1])}) la sección ${cte?'es <b>constante</b>':sube?'es <b>creciente</b>':baja?'es <b>decreciente</b>':'sube y baja'}. En ${v('U')} sube y baja. Al restringir se pierde información.`},
 meta:({f,c,r})=>{const g=FUN[cual(f)],W=[Math.max(1.5,c-r),Math.min(9.5,c+r)],z=veces(101,i=>g(mezcla(W[0],W[1],i/100)));return cual(f)===0&&W[1]-W[0]>=1.99&&z.every((x,i)=>!i||x>=z[i-1]-1e-9)}
});

// ---------- 2.3 Pegar tres secciones ----------
const GL=[1.5,3,2.5,1,1.5,3,3.5,2.5],PX=i=>74+i*70,PY=z=>218-z*46;
const pegado=escena({
 tam:[640,372],
 controles:[],sueltos:['p'],
 inicio:{p:[1,2.5,3,1.5],t:0,k:0,j:0},libre:{t:1,k:1,j:1},ajuste:{p:[1.5,2.5,3,1.5],t:1,k:1,j:1},cartel:2,
 pasos:[{ms:1700,a:{t:1}},{ms:1400,a:{k:1}},{ms:1900,a:{p:[2.5,1,1.5,3]}},{ms:1700,a:{j:1}}],
 asas:veces(4,i=>({nombre:`Altura del segundo pedazo en el punto ${i+3}`,tipo:'Y',donde:({p})=>[PX(i+2),PY(p[i])],pon:({p},x,y)=>({p:p.map((z,j)=>j===i?entre(Math.round((218-y)/46*2)/2,0,4):z)}),tecla:({p},dx,dy)=>({p:p.map((z,j)=>j===i?entre(z+dy*.5,0,4):z)})})),
 dibuja({p,t,k,j}){
  const S1=[0,1,2,3].map(i=>[PX(i),PY(GL[i])]),S2=[2,3,4,5].map((i,q)=>[PX(i),PY(p[q])]),S3=[4,5,6,7].map(i=>[PX(i),PY(GL[i])]);
  const bien=[[0,1],[2,3]].map(([a,b],m)=>Math.abs(p[a]-GL[2+2*m])<.01&&Math.abs(p[b]-GL[3+2*m])<.01),todo=bien[0]&&bien[1];
  let c=[2,4].map((i,m)=>op(k,rect(PX(i)-12,26,94,200,C[bien[m]?'Ss':'Qs'],'none',0,12))).join('');
  c+=linea([[PX(0)-16,PY(0)+14],[PX(7)+16,PY(0)+14]],C.linea,1.6);
  c+=[[S1,'X','s_1',0],[S3,'T','s_3',.4],[S2,'Y','s_2',.2]].map(([z,T,n,a])=>op(fase(t,a,a+.5),linea(z,C.lamina,9)+linea(z,C[T],5)+z.map(q=>punto(...q,6.4,C[T],C.lamina,2)).join(''))).join('');
  c+=op(t,mat(PX(0)-4,PY(GL[0])+30,'[X:s_1]',{t:22})+mat(PX(7)+4,PY(GL[7])+32,'[T:s_3]',{t:22})+mat((S2[1][0]+S2[2][0])/2,(S2[1][1]+S2[2][1])/2-14,'[Y:s_2]',{t:22,halo:true}));
  c+=[2,4].map((i,m)=>op(k,bien[m]?si(PX(i)+35,40,11):no(PX(i)+35,40,11))).join('');
  // La sección completa, si existe.
  const G=GL.map((z,i)=>[PX(i),350-z*24]);
  c+=linea([[PX(0)-16,356],[PX(7)+16,356]],C.linea,1.6)+op(j*(todo?1:0),linea(G,C.S,5.5)+G.map(q=>punto(...q,5.6,C.S,C.lamina,2)).join('')+mat(PX(0)-34,322,'[S:s]',{t:26}));
  c+=op(todo?0:k,texto(PX(3.5),318,'mientras no coincidan no hay nada que pegar',C.grafito,16));
  return [lamina('',c,{w:640,h:372,desc:'Tres funciones sobre intervalos que se traslapan'})];
 },
 lee({p}){const b=[Math.abs(p[0]-2.5)<.01&&Math.abs(p[1]-1)<.01,Math.abs(p[2]-1.5)<.01&&Math.abs(p[3]-3)<.01];return b[0]&&b[1]?`Las tres coinciden en los traslapes. Hay <b>una sola</b> sección ${v('s')} que se restringe a cada una.`:b[0]||b[1]?'Ya coincide un traslape. Falta el otro.':`Arrastra los puntos turquesa para que ${v('s')}<sub>2</sub> coincida con sus vecinas.`},
 meta:({p})=>[2.5,1,1.5,3].every((z,i)=>Math.abs(p[i]-z)<.01)
});

// ---------- 2.4 Propiedades que no se pegan ----------
const PROP=['constante','acotada','continua','localmente constante'];
const propiedades=escena({
 tam:[640,372],
 controles:[elige('p','Las funciones que son',PROP,'X')],
 inicio:{p:uno(0,4),t:0,g:0},libre:{t:1,g:1},ajuste:{p:uno(0,4),t:1,g:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1600,a:{g:1}},{ms:2400,a:{p:()=>uno(1,4),t:u=>fase(u,0,.5),g:u=>fase(u,.5,1)}},{ms:2400,a:{p:()=>uno(3,4),t:u=>fase(u,0,.5),g:u=>fase(u,.5,1)}}],
 dibuja({p,t,g}){
  const P=cual(p),x=z=>58+z*52.4,dos=P===0||P===3,y=(b,z)=>b-z*25;
  // Tres pedazos: sobre dos piezas separadas, o sobre la recta completa.
  const cub=dos?[[.2,4.2,'X'],[5.8,9.8,'Y']]:[[2.9,7.1,'X'],[1.2,8.8,'Y'],[-.4,10.4,'T']];
  const f=P===1?z=>.55+.31*z:P===2?z=>1.9+1.1*Math.sin(z*.9)+.3*Math.sin(z*2.3):z=>z<5?1:3;
  const marca=(a,b,yy,T)=>linea([[x(a),yy],[x(b),yy]],C[T],5)+punto(x(a),yy,5,C.lamina,C[T],2.4)+punto(x(b),yy,5,C.lamina,C[T],2.4);
  let c='',B=152;
  c+=dos?linea([[x(0),B],[x(4.4),B]],C.linea,1.6)+linea([[x(5.6),B],[x(10),B]],C.linea,1.6):linea([[x(-.5),B],[x(10.5),B]],C.linea,1.6);
  c+=cub.map(([a,b,T],i)=>{const u=fase(t,i*.22,i*.22+.5),zs=veces(61,k=>mezcla(a,b,k/60)),h=[Math.min(...zs.map(f)),Math.max(...zs.map(f))];
   return op(u,(P===1?rect(x(a),y(B,h[1])-6-i*2,x(b)-x(a),y(B,h[0])-y(B,h[1])+12+i*4,'none',C[T],2,4,'stroke-dasharray="6 5"'):'')+linea(zs.map(k=>[x(k),y(B,f(k))]),C[T],P===1?7-i*1.8:5)+marca(a,b,B+(dos?0:i*11),T))}).join('');
  // Lo que resulta de pegarlos.
  const B2=338,bien=P>=2;
  c+=op(g,(dos?linea([[x(0),B2],[x(4.4),B2]],C.linea,1.6)+linea([[x(5.6),B2],[x(10),B2]],C.linea,1.6):linea([[x(-.5),B2],[x(10.5),B2]],C.linea,1.6))
   +(dos?[[.2,4.2],[5.8,9.8]]:[[-.5,10.5]]).map(([a,b])=>linea(veces(121,k=>{const z=mezcla(a,b,k/120);return [x(z),y(B2,f(z))]}),C[bien?'S':'Q'],5.5)).join('')
   +(P===1?va([x(9.7),y(B2,f(9.7))],[x(11.2),y(B2,f(11.2))],{T:'Q',ra:0,rb:0,g:4.6})+texto(x(3.3),B2-104,'ninguna caja sirve para todos los pedazos',C.Qt,15.5):'')
   +(bien?si(616,B2-72,13):no(616,P===1?B2-40:B2-72,13)));
  c+=texto(x(5),24,dos?'dos pedazos que no se tocan':P===1?'cada pedazo, con su propia cota':'tres pedazos que coinciden',C.grafito,16)+op(g,P===1?'':texto(x(5),B2-116,P===0?'ya no es constante: vale 1 de un lado y 3 del otro':P===3?'en cada lugar hay alrededor donde no cambia':'sigue siendo continua',bien?C.St:C.Qt,16));
  return [lamina('',c,{w:640,h:372,desc:'Pedazos con una propiedad y lo que resulta al pegarlos'})];
 },
 lee({p}){const P=cual(p);return ['Cada pedazo es constante y coinciden en el traslape, que es vacío. Pegados no son una constante. <b>No es una gavilla.</b>','La función '+v('x')+' es acotada en cada intervalo, pero no en toda la recta. <b>No es una gavilla.</b>','Para saber si una función es continua en un punto basta mirar alrededor de ese punto. <b>Sí es una gavilla.</b>','Ser constante alrededor de cada punto se revisa punto por punto. <b>Sí es una gavilla.</b>'][P]},
 meta:({p})=>cual(p)===3
});

// ---------- 2.5 Gérmenes ----------
const GF=x=>1.5+.42*Math.sin(x*1.15)+.1*x,GG=x=>GF(x)+(x>8?-.6*Math.tanh(2.8*(x-8)):x>4?.105*(x-4)**2*(8-x):0);
const germen=escena({
 tam:[660,372],
 controles:[barra('x','Punto',.5,9.5,.25,'P',z=>cifra(z)),barra('e','Radio de la lupa',.2,1.6,.1,'N',z=>cifra(z))],
 inicio:{x:2,e:1.6,t:0,l:0},libre:{t:1,l:1},ajuste:{x:6,e:.8,t:1,l:1},
 pasos:[{ms:1800,a:{t:1}},{ms:2200,a:{l:1,e:.4},ventana:{l:[0,.35],e:[.35,1]}},{ms:2000,a:{x:6}},{ms:2400,a:{x:4,e:.2}}],
 dibuja({x,e,t,l}){
  const X=z=>34+z*36.5,Y=z=>318-z*54,trozo=(f,a,b,n=81)=>veces(n,i=>{const z=mezcla(a,b,i/(n-1));return [X(z),Y(f(z))]});
  let c=linea([[X(0),Y(0)],[X(10.2),Y(0)]],C.linea,1.8);
  c+=linea(trozo(GF,0,10*Math.max(t,.02)),C.X,7)+linea(trozo(GG,0,10*Math.max(t,.02)),C.Y,3.6)+op(t,mat(X(10)+15,Y(GF(10))+5,'[X:s]',{t:23})+mat(X(10)+15,Y(GG(10))+10,'[Y:t]',{t:23}));
  const px=[X(x),Y(GF(x))],qx=[X(x),Y(GG(x))];
  c+=op(l,linea([[X(x),Y(0)],[X(x),34]],C.P,2.4,'none','stroke-dasharray="5 6"')+rect(X(x-e),Y(0)-5,X(x+e)-X(x-e),10,C.P,'none',0,5)+punto(X(x),Y(0),7,C.P,C.lamina,2)+mat(X(x),Y(0)+30,'[P:x]',{t:23}));
  // La lupa: el mismo dibujo, ampliado alrededor del punto.
  const o=[540,166],R=94,k=R/e,m=(GF(x)+GG(x))/2,cerca=f=>veces(61,i=>{const z=mezcla(x-e,x+e,i/60);return [o[0]+(z-x)*k,o[1]-(f(z)-m)*k]}).filter(p=>Math.hypot(p[0]-o[0],p[1]-o[1])<R-1);
  const igual=x<4-1e-9,vale=Math.abs(GF(x)-GG(x))<1e-9,A=cerca(GF),B=cerca(GG),en=[x-e<0?0:x-e,x+e];
  c+=op(l,linea([px,[o[0]-R*.72,o[1]-R*.7]],C.linea,1.4)+linea([px,[o[0]-R*.72,o[1]+R*.7]],C.linea,1.4)+punto(...o,R,C.caja,C.P,3.4)+linea(A,C.X,9)+linea(B,C.Y,4.4)+punto(o[0],o[1]-(GF(x)-m)*k,Math.abs(GF(x)-m)*k<R-6?6.5:0,C.X,C.lamina,2)+(vale?'':punto(o[0],o[1]-(GG(x)-m)*k,Math.abs(GG(x)-m)*k<R-6?6.5:0,C.Y,C.lamina,2)));
  c+=op(l,rect(432,284,216,62,C[igual?'Ss':'Qs'],'none',0,14)+fuerte(540,309,igual?'el mismo germen':'gérmenes distintos',igual?C.St:C.Qt,18)+texto(540,332,vale?'valen lo mismo en x':'valen distinto en x',C.grafito,15));
  return [lamina('',c,{w:660,h:372,desc:'Dos funciones que coinciden hasta cierto punto, y una lupa'})];
 },
 lee({x,e}){return x<4-1e-9?`${x+e<=4?'Dentro de la lupa las dos coinciden':'En esta lupa todavía se ve la separación, pero con una más chica ya no'}. En ${v('x')} = ${cifra(x)} tienen <b>el mismo germen</b>.`:x===4?`En el 4 valen lo mismo, pero en cualquier lupa, por chica que sea, se separan a la derecha. <b>No tienen el mismo germen.</b>`:`En ${v('x')} = ${cifra(x)} ${Math.abs(GF(x)-GG(x))<1e-9?'valen lo mismo':'ni siquiera valen lo mismo'}. Sus gérmenes son <b>distintos</b>.`},
 meta:({x})=>x>=4-1e-9&&Math.abs(GF(x)-GG(x))<1e-9
});

return {topologia,restringe,pegado,propiedades,germen};
})();
const m_escenas_espectro_js=(()=>{
// Capítulo 3. El espectro de un anillo: primos como puntos, abiertos de Zariski, fracciones y pegados.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista}=m_dibujo_js;
const {va,vuelve}=m_flechas_js;
const {escena}=m_guion_js;
const {mcd,mod,primos,factores}=m_escenas_comun_js;

const P=[2,3,5,7,11,13],fact=n=>primos(Math.abs(n)).map(q=>q[0]);
const inv=(a,p)=>veces(p,i=>i).find(i=>mod(a*i,p)===1);
// ---------- 3.1 Un número es una función en los primos ----------
const xp=i=>108+i*88,yv=k=>292-k*17.4;
// Las columnas de residuos: sobre el primo p hay p puntos, del 0 al p−1.
const columnas=(t,val)=>P.map((p,i)=>op(fase(t,i*.09,i*.09+.5),linea([[xp(i),yv(0)],[xp(i),yv(p-1)]],C.linea,2)+veces(p,k=>{const es=val(p)===k;return punto(xp(i),yv(k),es?10:4.4,es?(k?C.X:C.P):C.caja,es?C.lamina:C.suave,es?2.4:1.6)+(es?fuerte(xp(i),yv(k)+4.8,k,k?C.sobre:'#1f1838',13.5):'')}).join(''))).join('');
const piso=(t,{cae=()=>false,hueco=()=>false}={})=>linea([[60,yv(0)+34],[60+544*t,yv(0)+34]],C.tinta,2.4)+P.map((p,i)=>op(fase(t,i*.12,i*.12+.3),punto(xp(i),yv(0)+34,8,hueco(p)?C.lamina:cae(p)?C.P:C.S,hueco(p)?C.Q:C.lamina,hueco(p)?2.6:2)+mat(xp(i),yv(0)+66,`(${p})`,{t:21,color:hueco(p)?C.Qt:C.tinta}))).join('');
const espectroZ=escena({
 tam:[640,376],
 controles:[barra('n','Número',1,60,1,'X')],
 inicio:{n:12,t:0,c:0,f:0},libre:{t:1,c:1,f:1},ajuste:{n:42,t:1,c:1,f:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{c:1}},{ms:1500,a:{f:1}},{ms:2800,a:{n:35}}],
 dibuja({n,t,c,f}){
  const m=Math.round(n),val=p=>f>.4?mod(m,p):-1,pts=P.map((p,i)=>[xp(i),yv(mod(m,p))]);
  let s=piso(t,{cae:p=>f>.4&&m%p===0})+columnas(c,val);
  s=op(f,linea(pts,C.X,3,'none','opacity=".45"'))+s+op(f,mat(38,yv(mod(m,2))-10,String(m),{t:27,color:C.Xt}));
  // El primo cero está en todos lados.
  s+=op(fase(t,.7,1),mat(622,yv(0)+39,'…',{t:26})+mat(34,yv(0)+42,'(0)',{t:21,color:C.Nt}));
  return [lamina('',s,{w:640,h:376,desc:'Los primos en una recta y, sobre cada uno, sus residuos'})];
 },
 lee({n}){const m=Math.round(n),q=fact(m);return m===1?'El 1 no se anula en ningún primo. Es la función constante 1.':`${m} = ${factores(m)}. Se anula en ${lista(q.map(x=>`(${x})`))}${q.some(x=>x>13)?', aunque no todos caben en el dibujo':''}, y en los demás primos vale su residuo.`},
 meta:({n})=>{const q=fact(Math.round(n));return q.length===2&&q[0]===2&&q[1]===5}
});

// ---------- 3.2 Cubrir el espectro ----------
const OA=[6,4,9],OB=[10,14,5],OC=[15,21,8];
const cubrir=escena({
 tam:[640,372],
 controles:[elige('a','a',OA.map(String),'X'),elige('b','b',OB.map(String),'Y'),elige('c','c',OC.map(String),'T')],
 inicio:{a:uno(0,3),b:uno(0,3),c:uno(0,3),k:0,q:0},libre:{k:3,q:1},ajuste:{a:uno(1,3),b:uno(0,3),c:uno(2,3),k:3,q:1},
 pasos:[{ms:1400,a:{k:1}},{ms:1500,a:{k:2}},{ms:1500,a:{k:3}},{ms:1500,a:{q:1}}],
 dibuja({a,b,c,k,q}){
  const V=[OA[cual(a)],OB[cual(b)],OC[cual(c)]],T=['X','Y','T'],x=i=>132+i*66,nK=Math.max(1,Math.ceil(k-.001));let s='';
  s+=V.map((f,j)=>{const y=60+j*66,u=entre(k-j);return op(entre(u*3),mat(56,y+8,`D(${f})`,{t:24,color:C[T[j]+'t']})+linea([[98,y],[98+u*400,y]],C[T[j]],6)+P.map((p,i)=>x(i)<98+u*400?(f%p?punto(x(i),y,9,C[T[j]],C.lamina,2):punto(x(i),y,9.5,C.lamina,C[T[j]],2.8)):'').join(''))}).join('');
  const d=V.slice(0,nK).reduce(mcd),Y=276;
  s+=linea([[98,Y],[498,Y]],C.linea,7)+P.map((p,i)=>{const cub=V.slice(0,nK).some((f,j)=>f%p&&k>=j+.6),nada=V.slice(0,nK).every(f=>f%p===0);return punto(x(i),Y,11,cub?C.S:nada?C.Q:C.caja,cub||nada?C.lamina:C.linea,2.2)+mat(x(i),Y+36,`(${p})`,{t:20,color:nada?C.Qt:C.tinta})}).join('')+mat(56,Y+8,'{unión}',{t:19});
  const ok=d===1;
  s+=op(q,rect(516,40,112,190,ok?C.Ss:C.Qs,'none',0,14)+texto(572,72,'mcd',C.grafito,16)+fuerte(572,126,String(d),ok?C.St:C.Qt,46)+texto(572,164,ok?'cubren':'dejan',C.grafito,16)+texto(572,186,ok?'todo':lista(fact(d).map(z=>`(${z})`)),ok?C.grafito:C.Qt,16));
  // Una combinación que da el mcd.
  if(q>0){let r=null;for(let u=-9;u<=9&&!r;u++)for(let w=-9;w<=9&&!r;w++)for(let z=-9;z<=9&&!r;z++)if(u*V[0]+w*V[1]+z*V[2]===d&&Math.abs(u)+Math.abs(w)+Math.abs(z)<=(r?0:7))r=[u,w,z];
   let R=null,m=99;for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++)for(let z=-9;z<=9;z++)if(u*V[0]+w*V[1]+z*V[2]===d){const g=Math.abs(u)+Math.abs(w)+Math.abs(z);if(g<m){m=g;R=[u,w,z]}}
   const ter=R.map((u,i)=>[u,V[i],T[i]]).filter(z=>z[0]),t=ter.map(([u,f,Q],i)=>`${u<0?(i?' − ':'−'):i?' + ':''}${Math.abs(u)===1?'':Math.abs(u)+'·'}[${Q}:${f}]`).join('');
   s+=op(q,mat(298,354,`${d} = ${t}`,{t:25}))}
  return [lamina('',s,{w:640,h:372,desc:'Tres abiertos del espectro de los enteros y lo que cubren juntos'})];
 },
 lee({a,b,c}){const V=[OA[cual(a)],OB[cual(b)],OC[cual(c)]],d=V.reduce(mcd),W=[mcd(V[0],V[1]),mcd(V[0],V[2]),mcd(V[1],V[2])];return d>1?`${lista(V.map(String))} se anulan juntos en ${lista(fact(d).map(z=>`(${z})`))}. Nadie cubre ahí.`:W.every(z=>z>1)?`Entre los tres cubren todo, y ninguna pareja alcanza. A cada pareja le falta un punto.`:`Los tres cubren todo, aunque ya bastaba con dos.`},
 meta:({a,b,c})=>{const V=[OA[cual(a)],OB[cual(b)],OC[cual(c)]];return V.reduce(mcd)===1&&mcd(V[0],V[1])>1&&mcd(V[0],V[2])>1&&mcd(V[1],V[2])>1}
});

// ---------- 3.3 Fracciones: funciones con polos ----------
const fraccion=escena({
 tam:[640,376],
 controles:[barra('n','Arriba',1,24,1,'X'),barra('d','Abajo',1,24,1,'Q')],
 inicio:{n:7,d:6,t:0,c:0},libre:{t:1,c:1},ajuste:{n:7,d:10,t:1,c:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1700,a:{c:1}},{ms:2200,a:{n:()=>10,d:()=>4,c:u=>fase(u,.2,1)}},{ms:2200,a:{n:()=>12,d:()=>4,c:u=>fase(u,.2,1)}}],
 dibuja({n,d,t,c}){
  const N=Math.round(n),D=Math.round(d),g=mcd(N,D),a=N/g,b=D/g,polo=p=>b%p===0,val=p=>polo(p)||c<.4?-1:mod(a*inv(b,p),p);
  let s='';
  const vivos=P.map((p,i)=>polo(p)?null:[xp(i),yv(val(p)<0?0:val(p))]).filter(Boolean);
  s+=op(c,linea(vivos,C.X,3,'none','opacity=".45"'))+P.map((p,i)=>polo(p)?op(fase(t,i*.12,i*.12+.3),rect(xp(i)-19,60,38,yv(0)-52,C.Qs,'none',0,12)+linea([[xp(i),yv(0)-4],[xp(i),78]],C.Q,3,'none','stroke-dasharray="4 7"')+linea([[xp(i)-7,86],[xp(i),74],[xp(i)+7,86]],C.Q,3)):'').join('');
  s+=piso(1,{cae:p=>c>.4&&!polo(p)&&a%p===0,hueco:polo})+op(c,P.map((p,i)=>polo(p)?'':linea([[xp(i),yv(0)],[xp(i),yv(p-1)]],C.linea,2)+veces(p,k=>{const es=val(p)===k;return punto(xp(i),yv(k),es?10:4.4,es?(k?C.X:C.P):C.caja,es?C.lamina:C.suave,es?2.4:1.6)+(es?fuerte(xp(i),yv(k)+4.8,k,k?C.sobre:'#1f1838',13.5):'')}).join('')).join(''));
  // La fracción, a la izquierda.
  const frac=(x,y,p,q,Tq)=>mat(x,y-9,String(p),{t:26,color:C.Xt})+linea([[x-17,y],[x+17,y]],C.tinta,2)+mat(x,y+25,String(q),{t:26,color:C[Tq+'t']});
  s+=frac(38,150,N,D,b>1?'Q':'N')+(g>1?mat(38,206,'=',{t:22})+(b===1?mat(38,240,String(a),{t:27,color:C.St}):frac(38,240,a,b,'Q')):'');
  return [lamina('',s,{w:640,h:376,desc:`La fracción ${N} entre ${D} como función en los primos`})];
 },
 lee({n,d}){const N=Math.round(n),D=Math.round(d),g=mcd(N,D),a=N/g,b=D/g,q=fact(b),z=fact(a);return b===1?`Es el entero ${a}. Está definida en <b>todo</b> el espectro.`:`Está definida en ${v('D')}(${b}), es decir, en todos lados menos en ${lista(q.map(x=>`(${x})`))}.${z.length?` Se anula en ${lista(z.map(x=>`(${x})`))}.`:' No se anula en ningún lado.'}`},
 meta:({n,d})=>{const N=Math.round(n),D=Math.round(d),g=mcd(N,D),a=N/g,b=D/g;return b>1&&b%2>0&&b%3>0&&a%5===0}
});

// ---------- 3.4 Pegar dos rectas ----------
const RC=68,arcoDe=x=>2*Math.atan(x);
const dosRectas=escena({
 tam:[640,372],
 controles:[elige('k','Pegado',['y = x','y = 1/x'],'R'),barra('x','x',-4,4,.25,'X',z=>cifra(z))],
 inicio:{k:[1,0],x:.5,t:0,u:0},libre:{t:1,u:1},ajuste:{k:[0,1],x:.5,t:1,u:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1600,a:{u:1}},{ms:2600,a:{k:[0,1],u:u=>u<.35?1-fase(u,0,.35):fase(u,.35,1)}},{ms:3600,a:{x:0},parejo:true}],
 dibuja({k,x,t,u}){
  const inversa=cual(k)===1,cx=320,L=RC*Math.PI,s2=z=>cx+RC*arcoDe(z),y1=54,y2=128,cero=Math.abs(x)<1e-6,Y=inversa?(cero?null:1/x):x;
  const recta=(y,T,n,p)=>linea([[cx-L*t,y],[cx+L*t,y]],C[T],4)+op(fase(t,.5,1),[-4,-2,-1,-.5,0,.5,1,2,4].map(z=>linea([[s2(z),y-6],[s2(z),y+6]],C[T],2)+(Math.abs(z)===.5||Math.abs(z)===4&&0?'':texto(s2(z),y+(T==='X'?-13:25),cifra(z),C.suave,14))).join('')+mat(cx-L-26,y+7,n,{t:25,color:C[T+'t']})+mat(cx+L+22,y+7,'∞',{t:20,color:C.suave}));
  let c=recta(y1,'X','x')+recta(y2,'Y','y');
  const pt=(p,T,r=8.5)=>punto(p[0],p[1],r,C[T],C.lamina,2.4);
  c+=op(fase(t,.6,1),pt([s2(x),y1],'X')+'')+op(fase(u,0,.3),Y===null?'':linea([[s2(x),y1+11],[s2(Y),y2-11]],C.R,2.6,'none','stroke-dasharray="5 6"')+pt([s2(Y),y2],'Y'));
  // El resultado. Con y = 1/x la recta se dobla y sus dos puntas llegan al 0 de la otra.
  const base=inversa?348:276,kap=inversa?u/RC:0,en=z=>{const s=RC*arcoDe(z);return kap<1e-4?[cx+s,base]:[cx+Math.sin(kap*s)/kap,base-(1-Math.cos(kap*s))/kap]},ang=veces(121,i=>Math.tan(mezcla(-Math.PI/2+.004,Math.PI/2-.004,i/120)));
  c+=op(inversa?entre(u*4):u,linea(ang.map(en),C.R,6));
  if(inversa)c+=op(fase(u,.75,1),pt([cx,base-2*RC],'Y',9)+mat(cx+34,base-2*RC-4,'[Y:y] = 0',{t:20,ancla:'start'}))+op(entre(u*4),pt([cx,base],'X',9)+mat(cx+30,base+17,'[X:x] = 0',{t:20,ancla:'start'}));
  else c+=op(u,rect(cx-8,base-7,16,14,C.lamina)+pt([cx,base-11],'X',9)+pt([cx,base+11],'Y',9)+mat(cx,base-30,'[X:x] = 0',{t:20})+mat(cx,base+46,'[Y:y] = 0',{t:20}));
  if(!(cero&&!inversa)){const p=en(x);c+=op(fase(u,.8,1),punto(p[0],p[1],10,C.P,C.lamina,2.6))}
  c+=op(u,fuerte(inversa?146:cx,inversa?base-RC+6:base+80,inversa?'la recta proyectiva':'una recta con dos orígenes',inversa?C.St:C.Qt,17));
  return [lamina('',c,{w:640,h:372,desc:inversa?'Dos rectas que se pegan en un círculo':'Dos rectas pegadas en todo menos en el origen'})];
 },
 lee({k,x}){const i=cual(k)===1,z=Math.abs(x)<1e-6;return i?(z?'El 0 de la primera recta no tiene pareja. En la segunda sería <b>infinito</b>.':`El punto ${v('x')} = ${cifra(x)} de la primera es el punto ${v('y')} = ${cifra(1/x)} de la segunda.`):z?'Los dos orígenes no se pegaron. Son <b>dos puntos distintos</b> que no se pueden separar.':`El punto ${v('x')} = ${cifra(x)} de la primera es el mismo ${cifra(x)} de la segunda.`},
 meta:({k,x})=>cual(k)===1&&Math.abs(x-4)<1e-6
});

return {espectroZ,cubrir,fraccion,dosRectas};
})();
const m_escenas_yoneda_js=(()=>{
// Capítulo 4. Funtores a los conjuntos, el lema de Yoneda, el monoide recuperado y los cubrientes del círculo.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista}=m_dibujo_js;
const {va,vuelve,obj,elem,hilo,bolsa,enGrados,ronda,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {mod,plural}=m_escenas_comun_js;

// ---------- 4.1 Cuatro categorías chicas y sus pregavillas ----------
// Cada forma: sus objetos y flechas, los conjuntos de la pregavilla y el dibujo de siempre de esos mismos datos.
const PUN=(p,T='X',r=8)=>punto(p[0],p[1],r,C[T],C.lamina,2);
const FORMAS=[
 {n:'función',dice:'Una pregavilla es <b>una función</b> entre dos conjuntos.',
  cat:()=>va([70,186],[70,96],{T:'N',ra:22,rb:22,g:3,n:'',t:20})+obj([70,186],'V',{r:19})+obj([70,86],'U',{r:19}),
  datos(){const a=[[252,70],[300,70],[348,70],[396,70]],b=[[268,208],[324,208],[380,208]],f=[0,0,1,1];return bolsa(222,42,204,56,{T:'X',r:26})+bolsa(238,180,172,56,{T:'Y',r:26})+a.map((p,i)=>hilo(p,b[f[i]],{T:'N',color:C.suave,ra:12,rb:13})).join('')+a.map(p=>PUN(p)).join('')+b.map(p=>PUN(p,'Y')).join('')+mat(456,78,'F(U)',{t:21,color:C.Xt})+mat(444,216,'F(V)',{t:21,color:C.Yt})},
  dibujo(){return [[540,96],[540,146],[540,196]].map((p,i)=>PUN(p,'Y')+[2,2,0][i]&&veces([2,2,0][i],k=>va([600,p[1]-14+k*28],p,{T:'N',color:C.suave,ra:9,rb:11,g:2.2,cabeza:9})+PUN([600,p[1]-14+k*28],'X',6.5)).join('')+PUN(p,'Y')).join('')}},
 {n:'sistema',dice:'Una pregavilla es <b>un conjunto con una función en sí mismo</b>. Es una acción de ℕ.',
  cat:()=>vuelve([70,150],90,{T:'X',r:22,R:20,g:3,n:'f',t:21})+obj([70,150],'•',{r:19}),
  datos(){const p=[[262,76],[338,60],[412,92],[298,150],[392,170],[262,210]],f=[3,2,4,4,2,5];return bolsa(222,34,228,216,{T:'X',r:40})+p.map((q,i)=>f[i]===i?vuelve(q,180,{r:12,R:11,T:'X',g:2.2,cabeza:9}):hilo(q,p[f[i]],{T:'X',c:i===2||i===4?10:0})).join('')+p.map(q=>PUN(q)).join('')},
  dibujo(){const p=[[520,70],[560,120],[620,96],[520,170],[620,176],[540,222]],f=[1,4,4,1,2,5];return p.map((q,i)=>f[i]===i?vuelve(q,0,{r:11,R:10,T:'X',g:2.2,cabeza:9}):hilo(q,p[f[i]],{T:'X',c:i===2||i===4?12:0})).join('')+p.map(q=>PUN(q,'X',6.5)).join('')}},
 {n:'parejas',dice:'Una pregavilla es <b>un conjunto con una función que se deshace a sí misma</b>. Es una acción del grupo de dos elementos.',
  cat:()=>vuelve([70,150],90,{T:'T',r:22,R:20,g:3,n:'τ',t:22})+obj([70,150],'•',{r:19})+mat(70,216,'τ∘τ = {id}',{t:19}),
  datos(){const p=[[264,84],[326,64],[392,96],[402,170],[288,200],[344,146]],f=[1,0,3,2,4,5];return bolsa(222,34,228,216,{T:'T',r:40})+p.map((q,i)=>f[i]===i?vuelve(q,i===4?200:270,{r:12,R:11,T:'T',g:2.2,cabeza:9}):hilo(q,p[f[i]],{T:'T',c:9})).join('')+p.map(q=>PUN(q,'T')).join('')},
  dibujo(){return linea([[566,40],[566,250]],C.linea,2.4,'none','stroke-dasharray="7 6"')+[[532,80],[600,80],[524,140],[608,140],[566,190],[566,226]].map(q=>PUN(q,'T',7)).join('')+texto(566,276,'como en un espejo',C.grafito,14.5)}},
 {n:'gráfica',dice:'Una pregavilla es <b>una gráfica</b>: un conjunto de aristas, uno de vértices, y dónde empieza y dónde acaba cada arista.',
  cat:()=>va([70,186],[70,96],{T:'X',ra:22,rb:22,g:3,n:'s',c:13,lado:1,t:20})+va([70,186],[70,96],{T:'Y',ra:22,rb:22,g:3,n:'t',c:-13,lado:-1,t:20})+obj([70,186],'V',{r:19})+obj([70,86],'E',{r:19}),
  datos(){const e=[[252,70],[300,70],[348,70],[396,70]],w=[[268,208],[324,208],[380,208]],s=[0,0,1,2],t=[1,2,2,2];return bolsa(222,42,204,56,{T:'P',r:26})+bolsa(238,180,172,56,{T:'N',r:26})+e.map((p,i)=>hilo([p[0]-4,p[1]],[w[s[i]][0]-3,w[s[i]][1]],{T:'X',ra:12,rb:13})+hilo([p[0]+4,p[1]],[w[t[i]][0]+3,w[t[i]][1]],{T:'Y',ra:12,rb:13})).join('')+e.map((p,i)=>punto(...p,10,C.P,C.lamina,2)+fuerte(p[0],p[1]+5,i+1,'#1f1838',13)).join('')+w.map((p,i)=>punto(...p,9.5,C.tinta,C.lamina,2)+fuerte(p[0],p[1]+4.8,'abc'[i],C.lamina,13)).join('')+mat(456,78,'F(E)',{t:21,color:C.Pt})+mat(444,216,'F(V)',{t:21})},
  dibujo(){const w=[[524,96],[616,96],[570,206]],s=[0,0,1,2],t=[1,2,2,2];return s.map((a,i)=>a===t[i]?vuelve(w[a],270,{r:15,R:13,T:'P',g:3,cabeza:11}):va(w[a],w[t[i]],{T:'P',ra:14,rb:15,g:3,cabeza:11})).join('')+[[570,80],[532,156],[608,156],[596,250]].map((p,i)=>fuerte(p[0],p[1]+4,i+1,C.Pt,14.5,'middle',`stroke="${C.lamina}" stroke-width="5" paint-order="stroke"`)).join('')+w.map((p,i)=>punto(...p,11,C.tinta,C.lamina,2)+fuerte(p[0],p[1]+4.8,'abc'[i],C.lamina,13.5)).join('')}}
];
const chicas=escena({
 tam:[660,300],
 controles:[elige('k','Categoría',['1','2','3','4'],'K')],
 inicio:{k:uno(0,4),d:0,e:0},libre:{d:1,e:1},ajuste:{k:uno(1,4),d:1,e:1},
 pasos:[{ms:1700,a:{d:1,e:1},ventana:{d:[0,.5],e:[.5,1]}},...[1,2,3].map(i=>({ms:2100,a:{k:()=>uno(i,4),d:u=>fase(u,.1,.55),e:u=>fase(u,.55,1)}}))],
 dibuja({k,d,e}){
  const f=FORMAS[cual(k)];
  let c=rect(12,18,122,252,C.Ks,'none',0,16)+mat(73,44,'𝒞',{t:26,color:C.Kt})+f.cat();
  c+=op(d,va([146,146],[210,146],{T:'Z',ra:4,rb:4,g:3.6,u:d,n:'F',t:23})+f.datos());
  c+=op(e,linea([[484,24],[484,266]],C.linea,1.6)+f.dibujo());
  return [lamina('',c,{w:660,h:300,desc:'Una categoría chica, una pregavilla en ella y el mismo dato dibujado de otra manera'})];
 },
 lee({k}){return FORMAS[cual(k)].dice},
 meta:({k})=>cual(k)===3
});

// ---------- 4.2 y 5.3 Una figura hecha de puntos, segmentos y triángulos ----------
const VER=[[322,196],[416,96],[540,120],[470,226],[604,214],[368,292]];
const LAD=[[0,1],[1,3],[0,3],[1,2],[2,3],[2,4],[0,5]];
const TRI=[[0,1,3],[1,2,3]];
const cara=t=>[[t[0],t[1]],[t[1],t[2]],[t[0],t[2]]].map(([a,b])=>LAD.findIndex(e=>e[0]===a&&e[1]===b));
const TC=['X','Y','R'];
const meter=escena({
 tam:[660,340],
 controles:[elige('k','Figura suelta',['punto','segmento','triángulo'],'Z')],sueltos:['q'],
 inicio:{k:uno(1,3),q:3,t:0,u:0},libre:{t:1,u:1},ajuste:{k:uno(2,3),q:0,t:1,u:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{u:1}},{ms:2200,a:{k:()=>uno(2,3),q:()=>1,u:u=>fase(u,.3,1)}},{ms:2000,a:{q:()=>0,u:u=>fase(u,.1,1)}}],
 zonas:({k})=>{const K=cual(k);return veces(7,i=>{const L=[VER,LAD,TRI][K];if(i>=L.length)return {x:-90,y:-90,r:1,nombre:'nada',ms:0};const p=K===0?VER[i]:K===1?LAD[i].reduce((s,a)=>[s[0]+VER[a][0]/2,s[1]+VER[a][1]/2],[0,0]):TRI[i].reduce((s,a)=>[s[0]+VER[a][0]/3,s[1]+VER[a][1]/3],[0,0]);return {x:p[0],y:p[1],r:K===2?30:19,nombre:`Mandar ${['el punto al vértice','el segmento al lado','el triángulo al triángulo'][K]} ${i+1}`,parche:{q:i},ms:0}})},
 dibuja({k,q,t,u}){
  const K=cual(k),Q=Math.min(Math.round(q),[6,7,2][K]-1);let c=rect(14,60,150,220,C.Zs,'none',0,16)+mat(89,90,'♡(X)',{t:23});
  // La gráfica completa, en gris.
  c+=op(t,TRI.map(z=>linea(z.map(i=>VER[i]),'none',0,C.Ns)).join('')+LAD.map(([a,b])=>va(VER[a],VER[b],{T:'N',color:C.raya||C.linea,ra:9,rb:11,g:2.6,cabeza:11})).join('')+VER.map(p=>punto(...p,6.5,C.suave,C.lamina,1.8)).join('')+mat(632,60,'F',{t:28}));
  // La figura suelta y su lugar.
  const S=K===0?[[89,180]]:K===1?[[50,214],[128,146]]:[[44,222],[92,136],[138,214]],D=(K===0?[Q]:K===1?LAD[Q]:TRI[Q]).map(i=>VER[i]);
  const forma=(P,o)=>op(o,(K===2?linea(P,'none',0,C.Ss):'')+(K>0?(K===1?[[0,1]]:[[0,1],[1,2],[0,2]]).map(([a,b],i)=>va(P[a],P[b],{T:TC[i],ra:10,rb:12,g:4,cabeza:13})).join(''):'')+P.map(p=>punto(...p,8.5,C.P,C.lamina,2.2)).join(''));
  c+=forma(S,1);
  const w=u<=0?0:entre(u),P=S.map((p,i)=>[mezcla(p[0],D[i][0],w),mezcla(p[1],D[i][1],w)]);
  c+=u>0?forma(P,entre(u*3)):'';
  return [lamina('',c,{w:660,h:340,desc:'Una figura hecha de puntos, segmentos y triángulos, y una figura suelta que se mete en ella'})];
 },
 lee({k,q}){const K=cual(k),n=[6,7,2][K];return `Hay <b>${n}</b> maneras de meter ${['un punto','un segmento','un triángulo'][K]}, y ${v('F')} tiene ${n} ${['vértices','lados','triángulos'][K]}.${K===2?` Al escoger el triángulo quedaron decididos sus tres lados y sus tres vértices.`:K===1?' Al escoger el lado quedaron decididos sus dos extremos.':''}`},
 meta:({k,q})=>cual(k)===2&&Math.round(q)===1
});

// ---------- 4.3 Una regla para todas las acciones ----------
const ORB=[{n:4,c:[330,120],r:52},{n:2,c:[474,120],r:32},{n:1,c:[580,120],r:0},{n:4,c:[330,268],r:52},{n:2,c:[474,268],r:32}];
const regla=escena({
 tam:[640,346],
 controles:[elige('m','e va a',['0','1','2','3'],'P'),elige('r','Regla',['la misma siempre','voltear'],'Q')],
 inicio:{m:uno(1,4),r:[1,0],t:0,u:0},libre:{t:1,u:1},ajuste:{m:uno(1,4),r:[1,0],t:1,u:1},
 pasos:[{ms:1500,a:{t:.4}},{ms:1700,a:{t:1}},{ms:1900,a:{u:1}},{ms:2200,a:{r:()=>[0,1],u:u=>u}}],
 dibuja({m,r,t,u}){
  const M=cual(m),malo=cual(r)===1,o=[112,186],R=66,pos=(c,R,n,i)=>n===1?c:enGrados(c[0],c[1],R,90-360*i/n);
  let c=rect(14,58,196,250,C.Ps,'none',0,18)+mat(112,86,'M',{t:25,color:C.Pt});
  const flecha=(cn,R,n,i,j,T,q)=>i===j?(n===1?vuelve(cn,90,{T,r:13,R:12,g:2.8,cabeza:10,u:q}):vuelve(pos(cn,R,n,i),90-360*i/n,{T,r:12,R:12,g:2.8,cabeza:10,u:q})):va(pos(cn,R,n,i),pos(cn,R,n,j),{T,ra:13,rb:14,g:2.8,cabeza:11,c:n===2?9:0,u:q});
  const manda=(n,i)=>malo?mod(-i+M,n):mod(i+M,n);
  c+=punto(...o,R,'none',C.linea,2);
  c+=flecha(o,R,4,0,M%4,'P',fase(t,0,.4))+[1,2,3].map(i=>flecha(o,R,4,i,manda(4,i),malo?'Q':'R',fase(t,.4,1))).join('');
  c+=veces(4,i=>{const p=pos(o,R,4,i);return punto(...p,13,i?C.caja:C.P,i?C.suave:C.lamina,2)+fuerte(p[0],p[1]+5,i,i?C.tinta:'#1f1838',14)}).join('');
  c+=mat(424,40,'X',{t:25,color:C.Xt})+rect(234,52,392,276,C.niebla,'none',0,18);
  c+=ORB.map((q,k)=>(q.r?punto(...q.c,q.r,'none',C.linea,2):'')+veces(q.n,i=>flecha(q.c,q.r,q.n,i,manda(q.n,i),malo?'Q':'R',fase(u,k*.08,k*.08+.6))).join('')+veces(q.n,i=>punto(...pos(q.c,q.r,q.n,i),8.5,C.X,C.lamina,2)).join('')).join('');
  if(malo)c+=op(fase(u,.6,1),rect(496,288,120,32,C.Qs,'none',0,10)+texto(556,309,'no es natural',C.Qt,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:640,h:346,desc:'El monoide que actúa en sí mismo y un conjunto con cinco órbitas'})];
 },
 lee({m,r}){const M=cual(m);return cual(r)?`Voltear cada anillo parece una buena regla, pero depende de dónde se empieza a contar. Al girar un anillo sobre sí mismo la regla cambia, así que <b>no es natural</b>.`:`La regla es ${v('x')} ↦ ${M}·${v('x')}. ${M===0?'Nadie se mueve.':M===2?'En los anillos de 2 nadie se mueve.':'En los anillos de 2 cada quien cambia de lugar.'} Con saber que ${v('e')} va al ${M} se sabe todo.`},
 meta:({m,r})=>cual(r)===0&&cual(m)===2
});

// ---------- 4.4 Cubrientes del círculo ----------
const NC=5,TCOMP=['X','Y','S','T','R'];
const sigma=w=>{let p=veces(NC,i=>i);for(let i=0;i<NC-1;i++)if(w[i]>.5)p=p.map(x=>x===i?i+1:x===i+1?i:x);return p};
function ciclos(w){const s=sigma(w),visto=new Set(),v=[];for(let i=0;i<NC;i++)if(!visto.has(i)){const c=[];let j=i;while(!visto.has(j)){visto.add(j);c.push(j);j=s[j]}v.push(c)}return v}
const cubriente=escena({
 tam:[640,392],
 controles:[],sueltos:['w'],
 inicio:{w:[0,0,0,0],t:0,g:0},libre:{t:1,g:0},ajuste:{w:[1,0,0,0],t:1,g:0},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{w:[1,0,0,0]}},{ms:2600,a:{g:1},parejo:true},{ms:2600,a:{g:2},parejo:true}],
 accion:{nombre:'Dar las vueltas',clave:'g',ms:9000,de:0,hasta:6},
 zonas:({w})=>veces(NC-1,i=>({x:226,y:82+(NC-2-i)*47,r:17,nombre:`Cruzar las hojas ${i+1} y ${i+2}`,puesta:w[i]>.5,parche:{w:w.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({w,t,g}){
  const o=[226,0],RX=172,RY=30,alto=i=>262-i*47,s=sigma(w),cs=ciclos(w),de=i=>cs.findIndex(c=>c.includes(i));
  // Las hojas cambian de altura al frente. a corre de −180 a 180, con el frente en 0.
  const cruce=a=>fase(a,-34,34),ap=(a,z)=>[o[0]+RX*Math.sin(a*Math.PI/180),z+RY*Math.cos(a*Math.PI/180)];
  const hoja=i=>veces(73,k=>{const a=-180+5*k;return ap(a,mezcla(alto(i),alto(s[i]),cruce(a)))});
  let c='',atras='',frente='';
  const base=veces(73,k=>ap(-180+5*k,346));
  c+=linea(base,C.tinta,4)+mat(o[0]+RX+26,352,'S^1',{t:22});
  for(let i=0;i<NC;i++){const P=hoja(i),T=TCOMP[de(i)],q=fase(t,i*.1,i*.1+.5);
   atras+=op(q,linea(P.slice(0,19),C[T],4.4)+linea(P.slice(54),C[T],4.4));
   frente+=op(q,linea(P.slice(18,55),C.lamina,10)+linea(P.slice(18,55),C[T],4.6))}
  c+=atras+frente;
  // El punto de abajo da vueltas y el de arriba lo sigue por su hoja.
  // Empieza a la izquierda, pasa por el frente, donde se cruzan las hojas, y regresa por atrás.
  let h=0;for(let k=0;k<Math.floor(g+1e-9);k++)h=s[h];
  const vuelta=-90+(g-Math.floor(g+1e-9))*360,A=vuelta>180?vuelta-360:vuelta,z=vuelta>180?alto(s[h]):mezcla(alto(h),alto(s[h]),cruce(A)),pa=ap(A,z),pb=ap(A,346);
  c+=op(fase(t,.6,1),linea([pa,pb],C.P,2,'none','stroke-dasharray="4 6"')+punto(...pb,8.5,C.P,C.lamina,2.4)+punto(...pa,10.5,C.P,C.lamina,2.6));
  c+=op(fase(t,.5,1),veces(NC-1,i=>{const p=[226,82+(NC-2-i)*47],on=w[i];return punto(...p,15,mezcla(0,1,on)>.5?C.Ns:C.caja,C.suave,1.8)+trazo(on>.5?`M${p[0]-6} ${p[1]-6}l12 12m0-12l-12 12`:`M${p[0]-6} ${p[1]-4.5}h12m0 9h-12`,C.tinta,2.6)}).join(''));
  // La permutación y sus ciclos.
  c+=texto(538,44,'al dar una vuelta',C.grafito,16);
  const Y=i=>250-i*44;
  c+=veces(NC,i=>va([486,Y(i)],[590,Y(s[i])],{T:TCOMP[de(i)],ra:14,rb:15,g:3,cabeza:11})).join('')+veces(NC,i=>[486,590].map(x=>punto(x,Y(i),12,C[TCOMP[de(i)]],C.lamina,2)+fuerte(x,Y(i)+5,i+1,C.sobre,14)).join('')).join('');
  c+=rect(452,282,172,62,C.niebla,'none',0,12)+fuerte(538,308,plural(cs.length,'pieza','piezas'),C.tinta,18)+texto(538,331,'de '+lista(cs.map(q=>String(q.length)).sort((x,y)=>y-x))+' hojas',C.grafito,15.5);
  return [lamina('',c,{w:640,h:392,desc:'Cinco hojas sobre un círculo que se cruzan al frente'})];
 },
 lee({w}){const cs=ciclos(w),n=cs.map(q=>q.length).sort((a,b)=>b-a);return `${cs.length===1?'El cubriente es de <b>una sola pieza</b>. La acción es transitiva.':`El cubriente tiene <b>${cs.length} piezas</b>, una por cada órbita de la acción.`} Sus tamaños son ${lista(n.map(String))}.`},
 meta:({w})=>{const n=ciclos(w).map(q=>q.length).sort((a,b)=>a-b);return n.length===2&&n[0]===2&&n[1]===3}
});

return {chicas,VER,LAD,TRI,meter,regla,cubriente};
})();
const m_escenas_limites_js=(()=>{
// Capítulo 5. Adjuntos, límites, la pregavilla armada con sus elementos y las extensiones de Kan.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,sale,juicio}=m_dibujo_js;
const {va,vuelve,obj,elem,hilo,bolsa,enGrados}=m_flechas_js;
const {escena}=m_guion_js;
const {mod,plural}=m_escenas_comun_js;
const {VER:VERTICES,LAD,TRI}=m_escenas_yoneda_js;

// ---------- 5.1 Órbitas a un lado, puntos fijos al otro ----------
const caras=escena({
 tam:[660,372],
 controles:[barra('a','Anillos de 4',0,2,1,'X'),barra('b','Anillos de 2',0,2,1,'X'),barra('c','Puntos quietos',0,3,1,'P')],
 inicio:{a:1,b:1,c:2,t:0,l:0,r:0},libre:{t:1,l:1,r:1},ajuste:{a:1,b:2,c:2,t:1,l:1,r:1},
 pasos:[{ms:1500,a:{t:1}},{ms:2200,a:{l:1}},{ms:1900,a:{r:1}},{ms:1900,a:{a:2,b:0,c:3},ventana:{a:[0,.5],b:[.2,.7],c:[.5,1]}}],
 dibuja({a,b,c:q,t,l,r}){
  const A=Math.round(a),B=Math.round(b),D=Math.round(q),orb=[...veces(A,()=>4),...veces(B,()=>2),...veces(D,()=>1)],n=orb.length,alto=i=>58+(i+.5)*Math.min(66,280/Math.max(1,n)),e=Math.min(1,280/Math.max(1,n)/72);
  let s=bolsa(228,36,204,316,{T:'X',r:36})+mat(330,24,'X',{t:24,color:C.Xt});
  s+=orb.map((m,i)=>{const y=alto(i),o=[330,y],R=(m===4?27:m===2?17:0)*e,ps=m===1?[o]:veces(m,j=>enGrados(...o,R,90-360*j/m));
   const fila=op(t,(R?punto(...o,R,'none',C.X,1.6,'opacity=".45"'):'')+ps.map(p=>punto(p[0],p[1],m===1?8.5:7,m===1?C.P:C.X,C.lamina,2)).join('')+(m===1?vuelve(o,0,{T:'P',r:9,R:11,g:2,cabeza:8}):''));
   // A la izquierda cada órbita se junta en un punto. A la derecha solo pasan los que no se mueven.
   const L=op(l,ps.map(p=>linea([[p[0]-10,p[1]],[mezcla(p[0]-10,112,entre(l)),mezcla(p[1],y,entre(l))]],C.linea,1.8)).join('')+op(fase(l,.6,1),punto(98,y,10,C.Y,C.lamina,2.2)));
   const Rr=m===1?op(r,va([356,y],[mezcla(356,560,entre(r*1.05)),y],{T:'P',ra:6,rb:12,g:2.6,cabeza:10})+op(fase(r,.6,1),punto(562,y,10,C.P,C.lamina,2.2))):'';
   return L+fila+Rr}).join('');
  s+=op(l,bolsa(56,52,84,286,{T:'Y',r:30}).replace(/fill="[^"]*"/,'fill="none"')+mat(98,40,'G\\X',{t:23,color:C.Yt})+rect(36,346,124,24,C.lamina)+texto(98,364,plural(n,'órbita','órbitas'),C.Yt,16,'middle','font-weight="650"'));
  s+=op(r,bolsa(520,52,84,286,{T:'P',r:30}).replace(/fill="[^"]*"/,'fill="none"')+mat(562,40,'X^G',{t:23,color:C.Pt})+rect(488,346,150,24,C.lamina)+texto(562,364,plural(D,'punto fijo','puntos fijos'),C.Pt,16,'middle','font-weight="650"'));
  return [lamina('',s,{w:660,h:372,desc:'Un conjunto con acción, sus órbitas a la izquierda y sus puntos fijos a la derecha'})];
 },
 lee({a,b,c}){const A=Math.round(a),B=Math.round(b),D=Math.round(c),n=A+B+D;return `${v('X')} tiene ${4*A+2*B+D} elementos. Hacia un conjunto de 2 puntos quietos salen 2<sup>${n}</sup> = <b>${2**n}</b> funciones equivariantes, una decisión por órbita. Desde un punto quieto llegan <b>${D}</b>, una por cada punto fijo.`},
 meta:({a,b,c})=>Math.round(a)+Math.round(b)+Math.round(c)===3&&Math.round(c)===1&&4*Math.round(a)+2*Math.round(b)+Math.round(c)===7
});

// ---------- 5.2 Un hilo en el árbol de los residuos ----------
const PISO=[2,4,8,16],nodo=(k,i)=>{ // Piso k, residuo i. Los hijos de i son i e i + 2^k.
 let x=0,w=1;for(let j=0;j<k;j++){w/=2;x+=(i>>j&1?1:0)*w}return [70+(x+w/2)*560,k===0?46:46+k*72]};
const hilos=escena({
 tam:[640,366],
 controles:[barra('n','Residuo entre 16',0,15,1,'S')],
 inicio:{n:5,t:0,h:0,m:0},libre:{t:1,h:1,m:1},ajuste:{n:5,t:1,h:1,m:1},
 pasos:[{ms:1900,a:{t:1}},{ms:1900,a:{h:1}},{ms:1500,a:{m:1}},{ms:2400,a:{n:()=>15,h:u=>u}}],
 dibuja({n,t,h}){
  const N=Math.round(n);let c='';
  for(let k=1;k<=4;k++)for(let i=0;i<2**k;i++){const p=nodo(k,i),q=nodo(k-1,i%2**(k-1));if(k>1)c+=op(fase(t,(k-1)*.2,(k-1)*.2+.35),va(p,q,{T:'N',color:C.linea,ra:k===4?14:16,rb:17,g:2,cabeza:8}))}
  const en=veces(4,k=>nodo(k+1,N%2**(k+1)));
  c+=veces(3,k=>{const j=3-k;return va(en[j],en[j-1],{T:'S',ra:j===3?14:16,rb:17,g:4.4,cabeza:14,u:fase(h,k*.25,k*.25+.4)})}).join('');
  for(let k=1;k<=4;k++)for(let i=0;i<2**k;i++){const p=nodo(k,i),es=N%2**k===i&&h>(4-k)*.25+.02;c+=op(fase(t,(k-1)*.2,(k-1)*.2+.35),punto(p[0],p[1],k===4?13:15,es?C.S:C.caja,es?C.lamina:C.suave,es?2.4:1.6)+fuerte(p[0],p[1]+5,i,es?C.sobre:C.tinta,k===4?13.5:15))}
  c+=[['ℤ/2',1],['ℤ/4',2],['ℤ/8',3],['ℤ/16',4]].map(([s,k])=>op(fase(t,(k-1)*.2,(k-1)*.2+.35),mat(56,nodo(k,0)[1]+7,s,{t:20,ancla:'end'}))).join('');
  return [lamina('',c,{w:640,h:366,desc:'Los residuos entre 2, 4, 8 y 16 en un árbol, con un hilo marcado'})];
 },
 lee({n}){const N=Math.round(n),r=PISO.map(p=>N%p);return `El hilo pasa por ${lista([...r].reverse().map(String))}. Cada número es el residuo del que tiene abajo.${N===15?' En cada piso falta uno para completar: es el <b>−1</b>.':N===0?' Es el hilo del <b>0</b>.':` Es el hilo del ${N}, y también el de ${cifra(N-16)}, de ${N+16} y de todos los que difieren en múltiplos de 16.`}`},
 meta:({n})=>Math.round(n)===15
});

// ---------- 5.3 Armar la figura con sus piezas ----------
const CEN=[452,190],VER=VERTICES.map(([x,y])=>[CEN[0]+(x-446)*.85,CEN[1]+(y-186)*.85]),QUITA=['nada','el lado compartido','los vértices'];
const armar=escena({
 tam:[720,380],
 controles:[barra('u','Pegar',0,1,.05,'S',x=>Math.round(x*100)+' %'),elige('q','Olvidar',QUITA,'Q')],
 inicio:{u:0,q:uno(0,3),t:0,f:0},libre:{t:1,f:1},ajuste:{u:.3,q:uno(0,3),t:1,f:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{f:1}},{ms:2600,a:{u:1}},{ms:3000,a:{q:()=>uno(1,3),u:u=>u<.35?1-fase(u,0,.35):fase(u,.35,1)}}],
 dibuja({u,q,t,f}){
  const Q=cual(q),e=1-entre(u),ab=(p,d)=>[p[0]+(p[0]-CEN[0])*d*e,p[1]+(p[1]-CEN[1])*d*e];
  // Cada pieza se aleja del centro según su tamaño. Si falta el lado común, los triángulos no llegan a cerrarse.
  const med=I=>I.reduce((s,i)=>[s[0]+VER[i][0]/I.length,s[1]+VER[i][1]/I.length],[0,0]);
  const des=(I,k)=>{const m=med(I),w=ab(m,k);return i=>[VER[i][0]+w[0]-m[0],VER[i][1]+w[1]-m[1]]};
  const abre=Q===1?entre(u):0;
  const T=TRI.map((I,j)=>{const d=des(I,j?.6:.48),P=I.map(d);return Q===1?{P,cur:j?-1:1}:{P}});
  const VV=VER.map(p=>ab(p,.78)),LL=LAD.map((I,i)=>{const d=des(I,[.78,.1,.78,.86,.9,.5,.5][i]);return I.map(d)});
  let c='';
  // Triángulos. Cuando se olvida el lado común, ese lado se abomba hacia adentro y queda un hueco.
  c+=T.map(({P,cur},j)=>{const [a,b]=j?[P[0],P[2]]:[P[1],P[2]],o=j?P[1]:P[0],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],g=cur?17*abre:0,L=Math.hypot(o[0]-m[0],o[1]-m[1]),k=[m[0]+(o[0]-m[0])/L*g*2,m[1]+(o[1]-m[1])/L*g*2];
   return op(fase(t,j*.12,j*.12+.4),trazo(`M${n2(o[0])} ${n2(o[1])}L${n2(a[0])} ${n2(a[1])}Q${n2(k[0])} ${n2(k[1])} ${n2(b[0])} ${n2(b[1])}Z`,C.S,3,C.Ss))}).join('');
  c+=LL.map(([a,b],i)=>Q===1&&i===1?'':op(fase(t,.25+i*.05,.55+i*.05),va(a,b,{T:'X',ra:Q===2?2:9,rb:Q===2?2:10,g:3.4,cabeza:12}))).join('');
  // Las flechas que dicen quién es orilla de quién.
  c+=op(f*entre(e*2.2),LAD.flatMap((I,i)=>I.map((k,j)=>Q===1&&i===1||Q===2?'':linea([LL[i][j],VV[k]],C.T,1.8,'none','stroke-dasharray="2 5"'))).join('')+TRI.flatMap((I,j)=>[[0,1],[1,2],[0,2]].map(([a,b])=>{const i=LAD.findIndex(l=>l[0]===I[a]&&l[1]===I[b]);if(Q===1&&i===1)return '';const m=(p,r)=>[(p[0]+r[0])/2,(p[1]+r[1])/2];return linea([m(...LL[i]),m(T[j].P[a],T[j].P[b])],C.T,1.8,'none','stroke-dasharray="2 5"')})).join(''));
  c+=Q===2?'':VV.map((p,i)=>op(fase(t,.6+i*.03,.9+i*.03),punto(...p,8,C.P,C.lamina,2.2))).join('');
  // La cuenta de piezas.
  const fila=(y,n,s,T)=>punto(32,y-5,8,C[T],'none',0)+texto(50,y,plural(n,...s),C.tinta,16,'start');
  c+=op(t,rect(12,96,186,132,C.niebla,'none',0,14)+texto(32,122,'elementos de F',C.grafito,15,'start')+fila(150,2,['triángulo','triángulos'],'S')+fila(178,Q===1?6:7,['lado','lados'],'X')+fila(206,Q===2?0:6,['vértice','vértices'],'P'));
  if(Q&&u>.9)c+=op(fase(u,.9,1),rect(12,250,186,58,C.Qs,'none',0,12)+texto(105,275,Q===1?'queda un hueco':'nada sujeta',C.Qt,16,'middle','font-weight="650"')+texto(105,295,Q===1?'entre los triángulos':'las puntas de los lados',C.Qt,14.5));
  return [lamina('',c,{w:720,h:380,desc:'Una figura separada en sus piezas, que se vuelven a pegar'})];
 },
 lee({u,q}){const Q=cual(q);return Q===0?(u>.98?`Pegadas todas, resulta ${v('F')}. Ni sobra ni falta nada.`:'Cada línea punteada dice que una pieza es orilla de otra. Al pegar, se vuelven el mismo lugar.'):Q===1?'Sin el lado compartido, los dos triángulos solo se juntan en dos vértices y <b>queda un hueco</b>. El resultado ya no es '+v('F')+'.':'Sin los vértices, dos lados que deberían tocarse no tienen por qué hacerlo. El resultado no es '+v('F')+'.'},
 meta:({u,q})=>cual(q)===1&&u>.98
});

// ---------- 5.4 Las dos extensiones de Kan ----------
const SK=[1,3,6,8],KX=x=>76+x*56,KY=y=>322-y*28.4;
const kan=escena({
 tam:[660,376],
 controles:[barra('x','Mirar en',0,9,.25,'N',z=>cifra(z))],sueltos:['f'],
 inicio:{f:[2,4,5,8],x:4.5,t:0,l:0,r:0,e:0},libre:{t:1,l:1,r:1,e:0},ajuste:{f:[2,3,6,8],x:4.5,t:1,l:1,r:1,e:0},
 pasos:[{ms:1300,a:{t:1}},{ms:1900,a:{l:1}},{ms:1900,a:{r:1}},{ms:1900,a:{e:1}}],
 asas:veces(4,i=>({nombre:`Valor en el ${SK[i]}`,tipo:'P',donde:({f})=>[KX(SK[i]),KY(f[i])],pon:({f},x,y)=>({f:f.map((z,j)=>j===i?entre(Math.round((322-y)/28.4),i?f[i-1]:0,i<3?f[i+1]:10):z)}),tecla:({f},dx,dy)=>({f:f.map((z,j)=>j===i?entre(z+dy,i?f[i-1]:0,i<3?f[i+1]:10):z)})})),
 dibuja({f,x,t,l,r,e}){
  const izq=z=>{const b=SK.map((s,i)=>s<=z+1e-9?f[i]:0);return Math.max(0,...b)},der=z=>{const b=SK.map((s,i)=>s>=z-1e-9?f[i]:10);return Math.min(10,...b)};
  let c=veces(11,y=>linea([[KX(0),KY(y)],[KX(9),KY(y)]],C.linea,1)).join('')+[0,5,10].map(y=>texto(KX(0)-14,KY(y)+5,y,C.suave,14,'end')).join('')+veces(10,z=>texto(KX(z),KY(0)+26,z,SK.includes(z)?C.Pt:C.suave,SK.includes(z)?17:14,'middle',SK.includes(z)?'font-weight="700"':'')).join('');
  // La región donde cabe cualquier extensión que respete el orden.
  const esc=(g,n)=>{const p=[];let a=0;const cortes=[...SK,9];for(const s of cortes){const m=(a+s)/2;p.push([KX(a),KY(g(m))],[KX(s),KY(g(m))]);a=s}return p};
  const PI=esc(izq),PD=esc(der);
  c+=op(Math.min(l,r),linea([...PI,...[...PD].reverse()],'none',0,C.Ss));
  const parcial=(P,u)=>{const X=mezcla(KX(0),KX(9),u);return P.filter(p=>p[0]<=X+1e-6).concat(u<1?[[X,(P.findLast(p=>p[0]<=X+1e-6)||P[0])[1]]]:[])};
  c+=op(l?1:0,linea(parcial(PI,l),C.X,5))+op(r?1:0,linea(parcial(PD,r),C.Y,5));
  // Una extensión cualquiera, en medio.
  c+=op(e,linea(veces(91,i=>{const z=i/10,k=.5+.18*Math.sin(z*1.7),pts=[[0,(0+f[0])/2],...SK.map((s,j)=>[s,f[j]]),[9,(f[3]+10)/2]];let j=0;while(j<pts.length-2&&pts[j+1][0]<z)j++;const [a,b]=[pts[j],pts[j+1]],w=(z-a[0])/(b[0]-a[0]);return [KX(z),KY(mezcla(a[1],b[1],w))]}),C.S,4,'none','stroke-dasharray="9 7"'));
  c+=op(t,SK.map((s,i)=>linea([[KX(s),KY(0)],[KX(s),KY(f[i])]],C.P,2,'none','stroke-dasharray="4 6"')+punto(KX(s),KY(f[i]),10,C.P,C.lamina,2.6)).join(''));
  const a=izq(x),b=der(x);
  c+=op(Math.min(l,r)*(1-e),linea([[KX(x),KY(a)],[KX(x),KY(b)]],C.tinta,2.6)+punto(KX(x),KY(a),6.5,C.X,C.lamina,2)+punto(KX(x),KY(b),6.5,C.Y,C.lamina,2));
  c+=op(l,mat(KX(9)+12,KY(izq(8.5))+7,'ρ_!f',{t:22,ancla:'start',color:C.Xt}))+op(r,mat(KX(9)+12,KY(der(8.9))+7,'ρ_*f',{t:22,ancla:'start',color:C.Yt}));
  return [lamina('',c,{w:660,h:376,desc:'Cuatro datos y las dos escaleras que los extienden'})];
 },
 lee({f,x}){const a=Math.max(0,...SK.map((s,i)=>s<=x+1e-9?f[i]:0)),b=Math.min(10,...SK.map((s,i)=>s>=x-1e-9?f[i]:10));return a===b?`En ${cifra(x)} las dos dicen <b>${a}</b>. Ahí no hay nada que escoger.`:`En ${cifra(x)}, los datos de antes obligan a valer al menos <b>${a}</b>, y los de después, a lo más <b>${b}</b>.`},
 meta:({f})=>f[1]===f[2]&&f[0]<f[1]&&f[2]<f[3]
});

// ---------- 5.5 Una cúbica y sus niveles ----------
const CUB=x=>x**3-3*x,XM=2.5;
const ceros=c=>{
 if(Math.abs(c)<=2){const a=Math.acos(c/2)/3;return veces(3,k=>2*Math.cos(a-2*Math.PI*k/3)).sort((p,q)=>p-q)}
 let a=-3,b=3;for(let i=0;i<40;i++){const m=(a+b)/2;if(CUB(m)<c)a=m;else b=m}return [(a+b)/2];
};
const transversal=escena({
 tam:[600,462],
 controles:[barra('c','Nivel c',-3,3,.25,'Y')],
 inicio:{c:.5,t:0,l:0,k:0,s:0},libre:{t:1,l:1,k:1,s:1},ajuste:{c:.5,t:1,l:1,k:1,s:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2600,a:{l:1,k:1},ventana:{l:[0,.35],k:[.35,1]}},{ms:2600,a:{c:-2}},{ms:1600,a:{s:1}}],
 dibuja({c,t,l,k,s}){
  const X=z=>52+(z+2.35)*100,U=y=>100-y*19,W=y=>312-y*43,r=ceros(c),d=Math.abs(Math.abs(c)-2)<1e-6,p=c>0?-1:1;
  const graf=veces(161,i=>mezcla(-2.35,XM,i/160)).filter(z=>Math.abs(CUB(z))<=4.05).map(z=>[X(z),U(CUB(z))]);
  // Donde f queda arriba del nivel hay dos valores de y. Las orillas son las raíces.
  const pedazos=r.length===3?[[r[0],r[1],0],[r[2],XM,1]]:[[r[0],XM,1]];
  const orilla=([a,b,libre])=>veces(91,i=>{const q=i/90;return libre?a+(b-a)*q*q:a+(b-a)*Math.sin(q*Math.PI/2)**2});
  const alto=z=>Math.sqrt(Math.max(0,CUB(z)-c));
  let a=linea([[X(-2.35),W(0)],[X(XM),W(0)]],C.linea,1.7);
  a+=op(k,pedazos.map(q=>{const v=orilla(q).filter(z=>CUB(z)<=4.05);return v.length>1?linea([...v.map(z=>[X(z),U(CUB(z))]),[X(v.at(-1)),U(c)],[X(v[0]),U(c)]],'none',0,C.Xs):''}).join('')+r.map(z=>linea([[X(z),U(c)],[X(z),W(0)]],C.suave,1.5,'none','stroke-dasharray="4 6"')).join(''));
  a+=linea(graf.slice(0,Math.max(2,Math.round(graf.length*t))),C.X,4)+op(fase(t,.8,1),mat(X(-2.19)-10,U(CUB(-2.19))+3,'[X:f]',{t:25,ancla:'end'}));
  a+=op(l,linea([[X(-2.35),U(c)],[X(-2.35)+(X(XM)-X(-2.35))*l,U(c)]],C.Y,3)+mat(X(XM)+16,U(c)+7,'[Y:c]',{t:25}));
  const rama=q=>{const v=orilla(q).filter(z=>alto(z)<=2.24),n=Math.max(2,Math.round(v.length*(q[2]?k:1)));return linea(v.slice(0,n).map(z=>[X(z),W(alto(z))]),C.S,4.6)+linea(v.slice(0,n).map(z=>[X(z),W(-alto(z))]),C.S,4.6)};
  a+=op(fase(k,0,.4),pedazos.map(rama).join('')+(r.length===3&&r[1]-r[0]<1e-6?punto(X(r[0]),W(0),5.5,C.S):''))+op(fase(k,.7,1),mat(X(XM)+18,W(0)+7,'[S:x]',{t:23})+mat(X(-2.35)-8,W(1.65),'[S:y]',{t:23}));
  // Donde el nivel roza a la gráfica, las dos derivadas son cero.
  if(d)a+=op(s,linea([[X(p)-46,U(c)],[X(p)+46,U(c)]],C.Q,5)+punto(X(p),U(c),7.5,C.Q,C.lamina,2.2)+punto(X(p),W(0),15,'none',C.Q,3.2));
  a+=op(fase(k,.7,1),juicio(X(.08)-(d?100:70),438,d?0:1,d?'aquí no es una variedad':'es una variedad',{t:17}));
  return [lamina('',a,{w:600,h:462,desc:'Arriba, la gráfica de una cúbica cortada a cierta altura. Abajo, la curva de las parejas que coinciden'})];
 },
 lee({c}){const u=`Con ${v('c')} = ${cifra(c)}`;return c===-2?`${u}, la curva se cruza a sí misma en (1, 0). Ahí las dos derivadas son 0 y <b>el diagrama no es transversal</b>.`:c===2?`${u} queda un punto suelto, (−1, 0), aparte de la rama. Ahí tampoco <b>es transversal</b>.`:Math.abs(c)<2?`${u} salen un óvalo y una rama. Cerca de cada punto parece una recta, así que es una variedad de dimensión 1.`:`${u} sale una sola curva, sin cruces. Es una variedad de dimensión 1.`},
 meta:({c})=>c===2
});

return {caras,hilos,armar,kan,transversal};
})();
const m_escenas_cribas_js=(()=>{
// Capítulo 6. Cribas, imagen inversa, los tres axiomas, qué cubre en cada topología y las topologías de una categoría finita.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,lista,juicio}=m_dibujo_js;
const {va,obj,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

// ---------- El muro ----------
// Un intervalo partido a la mitad una y otra vez. La pieza n tiene por mitades a 2n y 2n+1. Una criba es una lista de 16 ceros y unos.
const TODAS=veces(15,i=>i+1);
const piso=n=>Math.floor(Math.log2(n));
const parte=(n,m)=>{while(n>m)n>>=1;return n===m}; // n está dentro de m
const genera=v=>veces(16,n=>n&&v.some(m=>parte(n,m))?1:0);
const enCriba=S=>TODAS.filter(n=>S[n]>.5);
const maximas=S=>enCriba(S).filter(n=>n===1||!(S[n>>1]>.5));
const cubre=(S,u)=>S[u]>.5||(u<8&&cubre(S,2*u)&&cubre(S,2*u+1));
const pulsa=(S,n)=>S[n]>.5?S.map((x,m)=>m&&parte(n,m)?0:x):S.map((x,m)=>m&&parte(m,n)?1:x);
const lugarDe=(n,[x,y,w,h],raiz=1)=>{const k=piso(n)-piso(raiz),i=n-(raiz<<k),l=w/2**k;return [x+i*l,y+k*h,l,h]};
const muro=(caja,S,{raiz=1,T='S',o=1,extra=()=>null,t=1,letra=true,sep=3}={})=>op(o,TODAS.filter(n=>parte(n,raiz)).map(n=>{
 const [x,y,w,h]=lugarDe(n,caja,raiz),k=piso(n)-piso(raiz),e=extra(n)||{},on=S[n]>.5,Q=e.T||(on?T:''),a=fase(t,k*.2,k*.2+.4);
 return op(a*(e.o??1),rect(x+sep/2,y+sep/2,w-sep,h-sep,Q?C[Q+'s']:C.caja,Q?C[Q]:C.linea,Q?2.4:1.5,7,e.raya?'stroke-dasharray="6 5"':''))}).join(''));
const zonasMuro=(caja,que,raiz=1)=>TODAS.filter(n=>parte(n,raiz)).map(n=>{const [x,y,w,h]=lugarDe(n,caja,raiz);return {x,y,w,h,...que(n)}});
const NOM=n=>`pieza ${n-2**piso(n)+1} del piso ${piso(n)+1}`;

// ---------- 6.1 Una criba ----------
const M1=[40,58,560,62];
const criba=escena({
 tam:[640,330],controles:[],sueltos:['S'],
 inicio:{S:genera([]),t:0,m:0},libre:{t:1,m:0},ajuste:{S:genera([5,12]),t:1,m:0},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{S:genera([3])}},{ms:1700,a:{S:genera([5,12])}},{ms:1500,a:{S:genera([1])}}],
 zonas:({S})=>zonasMuro(M1,n=>({nombre:`${NOM(n)}, ${S[n]>.5?'en la criba':'fuera'}`,puesta:S[n]>.5,parche:{S:pulsa(S,n)},ms:0})),
 dibuja({S,t}){
  const g=maximas(S);let c=muro(M1,S,{t});
  c+=mat(M1[0]+M1[2]/2,34,'X',{t:26});
  c+=op(t,g.filter(n=>n>1||S[1]>.5).map(n=>{const [x,y,w,h]=lugarDe(n,M1);return punto(x+w/2,y+h/2,8,C.S,C.lamina,2.2)}).join(''));
  c+=op(t,texto(M1[0]+M1[2]/2,326,g.length?`${plural(enCriba(S).length,'flecha','flechas')}, y con ${g.length===1?'una':g.length} se generan todas`:'la criba vacía',C.grafito,16));
  return [lamina('',c,{w:640,h:330,desc:'Un muro de piezas, cada una partida en dos mitades, con una criba marcada'})];
 },
 lee({S}){const n=enCriba(S).length,g=maximas(S).length;return n===0?'La criba vacía también es una criba. No tiene ninguna flecha y la condición se cumple.':n===15?'Es la criba <b>máxima</b>. La genera la identidad de '+v('X')+'.':`Tiene ${plural(n,'flecha','flechas')}. Al poner una pieza entran todas sus partes, y al quitarla salen todas las que la contienen.`},
 meta:({S})=>enCriba(S).length===5
});

// ---------- 6.2 Imagen inversa ----------
const M2=[24,58,300,54],M3=[372,58,250,54],SEP=genera([4,5,13]);
const jalar=escena({
 tam:[650,330],controles:[],sueltos:['u'],
 inicio:{u:6,t:0,h:0,q:0},libre:{t:1,h:1,q:1},ajuste:{u:6,t:1,h:1,q:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1500,a:{h:1}},{ms:1500,a:{q:1}},{ms:1900,a:{u:()=>4,h:u=>fase(u,.1,.6),q:u=>fase(u,.5,1)}}],
 zonas:({u})=>zonasMuro(M2,n=>({nombre:`Tomar U como la ${NOM(n)}`,puesta:Math.round(u)===n,parche:{u:n},ms:0})),
 dibuja({u,t,h,q}){
  const U=Math.round(u),[x,y,w,H]=lugarDe(U,M2),hojas=3-piso(U);
  let c=muro(M2,SEP,{t})+mat(M2[0]+M2[2]/2,36,'X',{t:25})+op(t,mat(M2[0]+M2[2]/2,304,'S',{t:24,color:C.St}));
  c+=op(h,rect(x-1,y-1,w+2,H*(4-piso(U))+2,'none',C.X,3.4,9)+va([M3[0]-6,M3[1]+27],[Math.max(x+w,M2[0]+M2[2]*.0)+4,y+27],{T:'X',ra:2,rb:4,g:3.4,n:'h',t:23,u:h,c:piso(U)?-10*piso(U):0}));
  const alto=M3[3],caja=[M3[0],M3[1],M3[2],alto];
  c+=op(h,muro(caja,q>.5?SEP:veces(16,()=>0),{raiz:U})+rect(M3[0]-3,M3[1]-3,M3[2]+6,alto*(hojas+1)+6,'none',C.X,3.4,11)+mat(M3[0]+M3[2]/2,36,'U',{t:25,color:C.Xt}));
  const m=SEP[U]>.5,z=cubre(SEP,U),nada=!TODAS.some(n=>parte(n,U)&&SEP[n]>.5);
  c+=op(q,mat(M3[0]+M3[2]/2,304,'h^{*}S',{t:24,color:C.St})+texto(M3[0]+M3[2]/2,M3[1]+alto*(hojas+1)+26,m?'es toda':nada?'es vacía':z?'no es toda, pero cubre':'no alcanza a cubrir',m||z?C.St:C.Qt,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:650,h:330,desc:'Una criba sobre X y lo que le toca a una de sus piezas'})];
 },
 lee({u}){const U=Math.round(u),m=SEP[U]>.5,nada=!TODAS.some(n=>parte(n,U)&&SEP[n]>.5),z=cubre(SEP,U);return m?`${v('U')} está en ${v('S')}, así que todas sus partes también. ${v('h')}*${v('S')} es <b>la máxima</b>.`:nada?`Ninguna parte de ${v('U')} está en ${v('S')}. ${v('h')}*${v('S')} es <b>la vacía</b>.`:z?`${v('U')} no está en ${v('S')}, pero sus dos mitades sí. Entre los pedazos de ${v('S')} <b>alcanzan a cubrirlo</b>.`:`En ${v('U')} hay partes que están en ${v('S')} y partes que no.`},
 meta:({u})=>{const U=Math.round(u);return !(SEP[U]>.5)&&cubre(SEP,U)}
});

// ---------- 6.3 Los axiomas ----------
const M4=[40,56,560,56];
const axiomas=escena({
 tam:[640,352],controles:[],sueltos:['S'],
 inicio:{S:genera([1]),k:0,t:0},libre:{t:1,k:2},ajuste:{S:genera([2,6]),t:1,k:2},
 pasos:[{ms:1400,a:{t:1}},{ms:1700,a:{S:genera([2,3]),k:1}},{ms:1900,a:{S:genera([2,6,14,15]),k:2}},{ms:1900,a:{S:genera([4,5,12,13,7])}}],
 zonas:({S})=>zonasMuro(M4,n=>({nombre:`${NOM(n)}, ${S[n]>.5?'en la criba':'fuera'}`,puesta:S[n]>.5,parche:{S:pulsa(S,n)},ms:0})),
 dibuja({S,k,t}){
  const todo=cubre(S,1),g=maximas(S);
  let c=muro(M4,S,{t,extra:n=>!(S[n]>.5)&&cubre(S,n)?{T:'P',raya:true}:null})+mat(M4[0]+M4[2]/2,34,'X',{t:26});
  c+=op(t,g.map(n=>{const [x,y,w,h]=lugarDe(n,M4);return punto(x+w/2,y+h/2,7.5,C.S,C.lamina,2)}).join(''));
  // Quién queda cubierto en cada mitad.
  const cs=k<.5?1:entre(k);
  c+=op(entre(k-1)*t,[2,3].map(n=>{const [x,,w]=lugarDe(n,M4),ok=cubre(S,n);return (ok?si(x+w/2-52,306,10):no(x+w/2-52,306,10))+texto(x+w/2-36,311,ok?'esta mitad sí':'esta mitad no',ok?C.tinta:C.grafito,15.5,'start')}).join(''));
  c+=op(t,rect(M4[0]+170,324,220,28,todo?C.Ss:C.Qs,'none',0,9)+texto(M4[0]+280,343,todo?'cubre a X':'no cubre a X',todo?C.St:C.Qt,16.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:640,h:356,desc:'Una criba y lo que queda cubierto por ella'})];
 },
 lee({S}){const g=maximas(S),t=cubre(S,1),d=enCriba(S);return t?`Cubre, con ${plural(g.length,'pieza','piezas')} que no se enciman. En dorado, lo que no está en la criba pero queda cubierto por ella.`:d.length?'Todavía queda un hueco. Mira cuál mitad no está cubierta.':'La criba vacía no cubre nada.'},
 meta:({S})=>cubre(S,1)&&maximas(S).length===3
});

// ---------- 6.4 Qué cubre en cada topología ----------
// Cuatro cribas sobre el intervalo [0,1), y lo que opina de ellas cada topología.
const CR=[{n:'todo',p:[[0,1]],j:[1,1,1]},{n:'dos mitades',p:[[0,.5],[.5,1]],j:[0,1,1]},{n:'sin el 0',p:null,j:[0,0,1]},{n:'media',p:[[.5,1]],j:[0,0,0]}],TOPO=['trivial','de siempre','densa'];
const juzga=escena({
 tam:[640,366],
 controles:[elige('s','Criba',CR.map(c=>c.n),'S'),elige('j','Topología',TOPO,'P')],
 inicio:{s:uno(0,4),j:uno(1,3),t:0,m:0},libre:{t:1,m:1},ajuste:{s:uno(1,4),j:uno(1,3),t:1,m:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1700,a:{s:()=>uno(1,4),t:u=>u,m:1},ventana:{m:[.6,1]}},{ms:2200,a:{s:()=>uno(2,4),t:u=>u}},{ms:1900,a:{j:()=>uno(2,3)}}],
 dibuja({s,j,t,m}){
  const S=CR[cual(s)],J=cual(j),x=z=>50+z*540,ps=S.p||veces(7,i=>[2**-(i+1),2**-i]);
  let c=linea([[x(0),150],[x(1),150]],C.tinta,3)+texto(x(0),178,'0',C.grafito,16)+texto(x(1),178,'1',C.grafito,16)+punto(x(0),150,6.5,C.tinta)+punto(x(1),150,6.5,C.lamina,C.tinta,2.6);
  c+=ps.map(([a,b],i)=>{const u=fase(t,i/ps.length*.6,i/ps.length*.6+.4),w=x(b)-x(a);return op(u,rect(x(a)+1.2,84-(1-u)*30,Math.max(1.5,w-2.4),52,C.Ss,C.S,2.4,Math.min(8,w/3)))}).join('');
  if(!S.p)c+=op(fase(t,.7,1),texto(x(.5),64,'mitades cada vez más chicas, y ninguna tiene al 0',C.grafito,16));
  // La tabla de opiniones.
  const cx=i=>302+i*116,fy=i=>236+i*31;
  c+=op(m,TOPO.map((n,i)=>rect(cx(i)-54,208,108,152,i===J?C.Ps:'none','none',0,10)+texto(cx(i),224,n,i===J?C.Pt:C.grafito,15.5,'middle',i===J?'font-weight="700"':'')).join('')
   +CR.map((r,i)=>texto(232,fy(i)+15,r.n,i===cual(s)?C.St:C.grafito,15.5,'end',i===cual(s)?'font-weight="700"':'')+r.j.map((q,k)=>q?si(cx(k),fy(i)+10,i===cual(s)&&k===J?12:8.5,i===cual(s)||k===J?1:.45):no(cx(k),fy(i)+10,i===cual(s)&&k===J?12:8.5,i===cual(s)||k===J?1:.45)).join('')).join(''));
  return [lamina('',c,{w:640,h:366,desc:'Cuatro cribas sobre un intervalo y qué topologías las aceptan'})];
 },
 lee({s,j}){const S=cual(s),J=cual(j),ok=CR[S].j[J];return [[`La criba máxima cubre en todas las topologías. Lo pide el primer axioma.`],[ok?'Entre las dos mitades está todo el intervalo.':'En la trivial solo cubre la criba máxima, y esta no tiene a la identidad.'],[J===2?'Cualquier pedacito del intervalo, por chico que sea, tiene adentro una pieza de la criba. <b>Es densa, y eso basta aquí.</b>':J===1?'La unión no tiene al 0, así que no es todo el intervalo.':'En la trivial solo cubre la máxima.'],['Cerca del 0 no hay ninguna pieza. No cubre en ninguna de las tres.']][S][0]},
 meta:({s,j})=>cual(s)===2&&cual(j)===2
});

// ---------- 6.5 Las topologías de un orden finito ----------
const QP={X:[150,64],b:[70,186],c:[230,186],a:[150,308]},QN=['a','b','c','X'],BAJO={a:['a'],b:['a','b'],c:['a','c'],X:['a','b','c','X']};
const indivisibles=escena({
 tam:[640,366],controles:[],sueltos:['w'],
 inicio:{w:[1,1,1,1],t:0,r:0},libre:{t:1,r:1},ajuste:{w:[0,1,1,1],t:1,r:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1500,a:{r:1}},{ms:1700,a:{w:[1,1,1,0]}},{ms:1700,a:{w:[0,1,1,0]}}],
 zonas:({w})=>QN.map((n,i)=>({x:QP[n][0],y:QP[n][1],r:26,nombre:`El objeto ${n}, ${w[i]>.5?'indivisible':'divisible'}`,puesta:w[i]>.5,parche:{w:w.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({w,t,r}){
  const O=QN.filter((n,i)=>w[i]>.5);
  let c=[['a','b'],['a','c'],['b','X'],['c','X']].map(([p,q])=>va(QP[p],QP[q],{T:'X',ra:25,rb:26,g:2.8,u:t})).join('');
  c+=QN.map((n,i)=>{const p=QP[n],on=w[i]>.5;return punto(...p,23,on?C.S:C.caja,on?C.lamina:C.S,on?2:2.4,on?'':'stroke-dasharray="6 5"')+mat(p[0],p[1]+8,n,{t:25,color:on?C.sobre:C.St})}).join('');
  // A la derecha, la criba más chica que cubre a cada objeto.
  c+=op(r,texto(470,46,'la criba más chica que cubre a cada uno',C.grafito,15.5)+['X','b','c','a'].map((n,i)=>{const y=84+i*56,g=BAJO[n].filter(m=>O.includes(m)),max=O.includes(n);
   return rect(318,y-26,308,48,max?C.niebla:C.Ps,'none',0,11)+mat(338,y+6,n,{t:24})+mat(358,y+5,':',{t:22})+(g.length?mat(370,y+6,`⦃${g.length===BAJO[n].length||max?BAJO[n].join(', '):[...new Set(g.flatMap(m=>BAJO[m]))].sort().join(', ')}⦄`,{t:21,ancla:'start'}):mat(370,y+6,'∅',{t:23,ancla:'start'}))+texto(618,y+4,max?'la máxima':g.length?'basta con menos':'no necesita nada',max?C.suave:C.Pt,14.5,'end')}).join(''));
  const F=n=>O.includes(n)?`F(${n})`:n==='a'?'1':n==='X'?null:`F(${n})`;
  return [lamina('',c,{w:640,h:366,desc:'Un orden de cuatro objetos en el que se escoge cuáles son indivisibles'})];
 },
 lee({w}){const [a,b,c,X]=w.map(z=>z>.5);return X?(a&&b&&c?'Todos son indivisibles, y solo cubre la criba máxima. Es la topología <b>trivial</b>.':`${v('X')} es indivisible, así que nada más chico lo cubre.`):b&&c&&a?`${v('X')} queda cubierto por ${v('b')} y ${v('c')}, que se enciman en ${v('a')}. Una gavilla cumple ${v('F')}(${v('X')}) = ${v('F')}(${v('b')}) ×<sub>${v('F')}(${v('a')})</sub> ${v('F')}(${v('c')}).`:b&&c?`${v('b')} y ${v('c')} cubren a ${v('X')}, y ${v('a')} queda cubierto por la criba vacía. Es como el <b>conjunto vacío</b>: ${v('F')}(${v('a')}) es un punto.`:!a&&!b&&!c?'Nadie es indivisible y la criba vacía cubre a todos. La única gavilla es la que vale un punto en cada objeto.':`Las piezas indivisibles son ${lista(QN.filter((n,i)=>w[i]>.5).map(n=>v(n)))}. Con ellas se arma lo demás.`},
 meta:({w})=>w[0]>.5&&w[1]>.5&&w[2]>.5&&!(w[3]>.5)
});

return {TODAS,piso,parte,genera,enCriba,maximas,cubre,pulsa,lugarDe,muro,criba,jalar,axiomas,juzga,indivisibles};
})();
const m_escenas_geometria_js=(()=>{
// Capítulo 7. Jalar una cubierta, raíces en el plano agujerado, módulos que saltan y direcciones tangentes.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,ovalo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,sobre}=m_dibujo_js;
const {va,enGrados}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

// ---------- 7.1 Jalar una cubierta ----------
const HX=x=>78+x*50,HY=y=>268-y*36;
const ondula=(a,w,c)=>x=>c+a*Math.sin(w*x*.6283+.5);
const trozosDe=(h,dentro)=>{const v=[];let a=null;for(let i=0;i<=500;i++){const x=i/50,ok=dentro(h(x));if(ok&&a===null)a=x;if((!ok||i===500)&&a!==null){v.push([a,ok?x:(i-1)/50]);a=null}}return v};
const UA=y=>y<3.5,UB=y=>y>2.5;
const jalarCubierta=escena({
 tam:[640,366],
 controles:[barra('a','Qué tanto sube y baja',0,2.75,.25,'R',x=>cifra(x)),barra('w','Cuántas ondas',1,3,1,'R'),barra('c','Altura',1.5,4.5,.5,'R',x=>cifra(x))],
 inicio:{a:2,w:1,c:3,t:0,h:0,p:0,q:0},libre:{t:1,h:1,p:1,q:1},ajuste:{a:2,w:1,c:3,t:1,h:1,p:1,q:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1900,a:{h:1}},{ms:1900,a:{p:1}},{ms:1900,a:{q:1}}],
 dibuja({a,w,c:m,t,h,p,q}){
  const f=ondula(a,w,m),W=500;
  let c=op(t,rect(HX(0),HY(3.5),W,HY(0)-HY(3.5),C.Xs,'none',0,0,'opacity=".8"')+rect(HX(0),HY(6),W,HY(2.5)-HY(6),C.Ys,'none',0,0,'opacity=".75"')+linea([[52,HY(0)],[52,HY(3.5)]],C.X,7)+linea([[62,HY(2.5)],[62,HY(6)]],C.Y,7)+mat(28,HY(1.5)+7,'U_1',{t:23,color:C.Xt})+mat(28,HY(4.6)+7,'U_2',{t:23,color:C.Yt}));
  c+=op(t,linea([[HX(0),HY(6)],[HX(0),HY(0)]],C.tinta,2.4)+mat(HX(0)-6,HY(6)-14,'Y',{t:24}))+op(h?1:0,linea([[HX(0),HY(0)],[HX(10),HY(0)]],C.tinta,2.4)+mat(HX(10)+22,HY(0)+7,"Y'",{t:24}));
  const A=trozosDe(f,UA),B=trozosDe(f,UB);
  c+=op(p*.55,A.map(([x,y])=>rect(HX(x),HY(3.5),HX(y)-HX(x),HY(0)-HY(3.5),'none',C.X,1.6,0,'stroke-dasharray="4 5"')).join(''))+op(q*.55,B.map(([x,y])=>rect(HX(x),HY(6),HX(y)-HX(x),HY(0)-HY(6),'none',C.Y,1.6,0,'stroke-dasharray="4 5"')).join(''));
  c+=op(h?1:0,linea(veces(201,i=>[HX(i/20*h),HY(f(i/20*h))]),C.R,4.6)+op(fase(h,.7,1),mat(HX(9.4),HY(f(9.4))-16,'[R:h]',{t:25,halo:true})));
  c+=op(p,A.map(([x,y])=>linea([[HX(x),300],[HX(mezcla(x,y,p)),300]],C.X,8)).join('')+mat(38,307,'h^{*}U_1',{t:20,color:C.Xt}))+op(q,B.map(([x,y])=>linea([[HX(x),330],[HX(mezcla(x,y,q)),330]],C.Y,8)).join('')+mat(38,337,'h^{*}U_2',{t:20,color:C.Yt}));
  return [lamina('',c,{w:640,h:366,desc:'La gráfica de una función y las imágenes inversas de dos abiertos'})];
 },
 lee({a,w,c}){const f=ondula(a,w,c),A=trozosDe(f,UA).length,B=trozosDe(f,UB).length;return `La imagen inversa de ${v('U')}<sub>1</sub> tiene ${plural(A,'pedazo','pedazos')} y la de ${v('U')}<sub>2</sub>, ${plural(B,'pedazo','pedazos')}. Entre las dos <b>siempre cubren</b> a ${v('Y')}′, porque cada punto de ${v('Y')} estaba en alguna.`},
 meta:({a,w,c})=>trozosDe(ondula(a,w,c),UA).length===3
});

// ---------- 7.2 Raíces ----------
const TR=['X','Y','T','R'];
const sector=(o,R,g0,g1,r0=0)=>{const n=Math.max(2,Math.ceil(Math.abs(g1-g0)/4)),fuera=veces(n+1,i=>enGrados(o[0],o[1],R,mezcla(g0,g1,i/n))),dentro=veces(n+1,i=>enGrados(o[0],o[1],r0,mezcla(g1,g0,i/n)));return 'M'+[...fuera,...dentro].map(p=>n2(p[0])+' '+n2(p[1])).join('L')+'Z'};
const raices=escena({
 tam:[660,352],
 controles:[barra('n','Potencia',2,4,1,'N'),barra('a','Abertura',30,360,15,'S',x=>Math.round(x)+'°')],
 inicio:{n:2,a:90,t:0,u:0,g:0},libre:{t:1,u:1,g:0},ajuste:{n:2,a:210,t:1,u:1,g:0},
 pasos:[{ms:1700,a:{t:1,u:1},ventana:{t:[0,.4],u:[.4,1]}},{ms:2100,a:{a:330}},{ms:1700,a:{a:360}},{ms:3800,a:{g:1},parejo:true}],
 accion:{nombre:'Dar una vuelta abajo',clave:'g',ms:4200,de:0,hasta:1},
 dibuja({n,a,t,u,g}){
  const N=Math.round(n),A=[172,172],B=[492,172],R=124,r=15,una=a>359.5,m=u;
  let c=punto(...A,R,'none',C.linea,2)+punto(...B,R,'none',C.linea,2);
  c+=op(t,una?punto(...B,R,C.Ss,C.S,2.6)+punto(...B,r,C.lamina,C.S,2.6):trazo(sector(B,R,-a/2,a/2,r),C.S,2.6,C.Ss));
  c+=op(m,veces(N,k=>{const g0=360*k/N,T=una?'S':TR[k];return trazo(sector(A,R,g0-a/2/N,g0+a/2/N,r),una?'none':C[T],2.6,C[T+'s'])}).join('')+(una?punto(...A,R,C.Ss,C.S,2.6)+punto(...A,r,C.lamina,C.S,2.6):''));
  c+=[A,B].map(o=>punto(...o,5,C.lamina,C.tinta,2)).join('')+va([A[0]+R+6,172],[B[0]-R-6,172],{T:'N',color:C.tinta,ra:4,rb:4,g:3.2,n:N===2?'w^2':`w^${N}`,t:24});
  c+=mat(A[0],330,'w',{t:25})+mat(B[0],330,`z = w^${N}`,{t:25});
  // Un punto de abajo y sus raíces.
  const th=360*g,p=enGrados(...B,88,th);
  c+=op(t,punto(...p,10,C.P,C.lamina,2.6));
  c+=op(m,veces(N,k=>{const q=enGrados(...A,88,(th+360*k)/N);return punto(...q,k?8:10.5,k?C.caja:C.P,k?C.P:C.lamina,2.6)}).join(''));
  if(g>.02){c+=linea(veces(61,i=>enGrados(...B,72,th*i/60)),C.P,2.4,'none','stroke-dasharray="4 5"')+linea(veces(61,i=>enGrados(...A,72,th/N*i/60)),C.P,2.4,'none','stroke-dasharray="4 5"')}
  return [lamina('',c,{w:660,h:352,desc:`El plano sin el origen y, sobre él, las raíces de orden ${N}`})];
 },
 lee({n,a}){const N=Math.round(n),q=['','','cuadrada','cúbica','cuarta'][N];return a>359.5?`Las ${N} copias se juntaron en <b>una sola pieza</b>. En todo el plano sin el origen no hay una raíz ${q} continua.`:`Sobre esta región hay ${N} copias separadas, y cada una es una raíz ${q} de ${v('z')} definida en <b>toda</b> la región.`},
 meta:({n,a})=>Math.round(n)===3&&a>359.5
});

// ---------- 7.3 Fibras que saltan ----------
const PZ=[2,3,5,7,11,13],xz=i=>128+i*82;
const saltos=escena({
 tam:[640,340],
 controles:[barra('r','Copias de ℤ',0,3,1,'X'),barra('m','Torsión, ℤ/m',1,30,1,'Q')],
 inicio:{r:2,m:1,t:0},libre:{t:1},ajuste:{r:1,m:6,t:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{m:6}},{ms:1900,a:{m:15}},{ms:1900,a:{m:1,r:3},ventana:{m:[0,.4],r:[.4,1]}}],
 dibuja({r,m,t}){
  const Rr=Math.round(r),Mm=Math.round(m),caja=(x,k,T,o)=>op(o,rect(x-21,226-k*46,42,40,C[T+'s'],C[T],2.4,8));
  let c=linea([[60,286],[604,286]],C.tinta,2.4)+mat(34,293,'(0)',{t:21,color:C.Nt});
  c+=PZ.map((p,i)=>{const x=xz(i),salta=Mm%p===0,u=fase(t,i*.08,i*.08+.5);
   return op(u,veces(3,k=>caja(x,k,'X',entre(r-k))).join('')+(salta?caja(x,Rr,'Q',1):''))+punto(x,286,8,salta?C.Q:C.S,C.lamina,2)+mat(x,320,`(${p})`,{t:21,color:salta?C.Qt:C.tinta})}).join('');
  c+=op(t,veces(3,k=>op(entre(r-k),rect(34-16,226-k*46,32,40,C.Xs,C.X,2.4,8))).join(''));
  c+=mat(320,36,`M = ${Rr===0?(Mm===1?'0':''):Rr===1?'ℤ':`ℤ^${Rr}`}${Mm>1?`${Rr?' ⊕ ':''}[Q:ℤ/${Mm}]`:''}`,{t:27});
  return [lamina('',c,{w:640,h:340,desc:'La dimensión de un módulo sobre los enteros en cada primo'})];
 },
 lee({r,m}){const R=Math.round(r),M=Math.round(m),q=[2,3,5,7,11,13,17,19,23,29].filter(p=>M%p===0);return M===1?`La fibra tiene dimensión ${R} en todos los puntos. ${v('M')} es <b>plano</b>.`:`La dimensión es ${R}, pero salta a ${R+1} en ${lista(q.map(p=>`(${p})`))}${q.some(p=>p>13)?', aunque no todos caben en el dibujo':''}. ${v('M')} <b>no es plano</b>.`},
 meta:({m})=>{const M=Math.round(m),q=[2,3,5,7,11,13,17,19,23,29].filter(p=>M%p===0);return q.length===2&&q[0]===2&&q[1]===5}
});

// ---------- 7.4 Direcciones tangentes ----------
const CUR=[
 {n:'círculo',f:'x^2 + y^2 − 1',p:t=>[Math.cos(Math.PI*t),Math.sin(Math.PI*t)],d:([x,y])=>[2*x,2*y],m:1,e:104,o:[0,0]},
 {n:'cúspide',f:'y^2 − x^3',p:t=>[t*t,t*t*t],d:([x,y])=>[-3*x*x,2*y],m:1.22,e:92,o:[.75,0]},
 {n:'nodo',f:'y^2 − x^2(x + 1)',p:t=>[(1.25*t)**2-1,1.25*t*((1.25*t)**2-1)],d:([x,y])=>[-3*x*x-2*x,2*y],m:1.2,e:92,o:[0,0]}
];
const tangente=escena({
 tam:[660,366],
 controles:[elige('k','Curva',CUR.map(q=>q.n),'X'),barra('t','Punto',-1,1,.1,'P',x=>cifra(x)),barra('g','Dirección',0,174,6,'Y',x=>Math.round(x)+'°')],
 inicio:{k:uno(0,3),t:.3,g:12,u:0,w:0},libre:{u:1,w:1},ajuste:{k:uno(0,3),t:.2,g:60,u:1,w:1},
 pasos:[{ms:1700,a:{u:1}},{ms:1600,a:{w:1}},{ms:2200,a:{g:144}},{ms:2600,a:{k:()=>uno(1,3),t:()=>0,g:u=>144-80*u}}],
 dibuja({k,t,g,u,w}){
  const q=CUR[cual(k)],o=[214,184],E=q.e,en=([x,y])=>[o[0]+(x-q.o[0])*E,o[1]-(y-q.o[1])*E],p=q.p(t),P=en(p),ps=veces(161,i=>en(q.p(mezcla(-q.m,mezcla(-q.m,q.m,u),i/160)))).filter(z=>z[1]>14&&z[1]<354&&z[0]<430);
  let c=rect(14,14,400,338,C.niebla,'none',0,16)+linea(ps,C.X,4.6);
  const dir=[Math.cos(g*Math.PI/180),Math.sin(g*Math.PI/180)],[gx,gy]=q.d(p),val=gx*dir[0]+gy*dir[1],sing=Math.hypot(gx,gy)<1e-6,ok=Math.abs(val)<.06,L=88;
  c+=op(w,linea([[P[0]-dir[0]*L*.55,P[1]+dir[1]*L*.55],P],C[ok?'S':'Y'],2.4,'none','stroke-dasharray="4 6"')+va(P,[P[0]+dir[0]*L,P[1]-dir[1]*L],{T:ok?'S':'Y',ra:9,rb:0,g:4,n:'v',t:24}))+op(u,punto(...P,9.5,C.P,C.lamina,2.6)+mat(P[0]+(P[0]<60?20:-16),P[1]+26,'[P:p]',{t:23,halo:true}));
  const X=537;
  c+=mat(X,74,`f = ${q.f}`,{t:20});
  const vv=ok&&Math.abs(val)<.005?0:Math.round(val*100)/100;
  c+=op(w,mat(X,146,'f(p + ε v)',{t:23})+mat(X,176,'=',{t:22})+rect(X-104,190,208,54,ok?C.Ss:C.Qs,'none',0,12)+mat(X,225,vv===0?'0':`${cifra(vv)} ε`,{t:28,color:ok?C.St:C.Qt}));
  // La aguja: qué tanto se sale de la curva.
  const Z=entre(val/3.2,-1,1);
  c+=op(w,linea([[X-94,286],[X+94,286]],C.linea,5)+linea([[X,276],[X,296]],C.S,3)+punto(X+94*Z,286,9,ok?C.S:C.Q,C.lamina,2.4)+texto(X,322,sing?'cualquier dirección sirve':ok?'no se sale':'se sale de la curva',ok?C.St:C.Qt,16,'middle','font-weight="650"'));
  return [lamina('',c,{w:660,h:366,desc:`Una curva, el ${q.n}, con un punto y una dirección`})];
 },
 lee({k,t,g}){const q=CUR[cual(k)],p=q.p(t),[gx,gy]=q.d(p),a=g*Math.PI/180,val=gx*Math.cos(a)+gy*Math.sin(a);return Math.hypot(gx,gy)<1e-6?`Aquí las dos derivadas parciales valen 0. <b>Todas</b> las direcciones cumplen la ecuación. Es un punto singular.`:Math.abs(val)<.06?`En esta dirección la ecuación se sigue cumpliendo, porque ε² = 0. ${v('v')} es <b>tangente</b>.`:`Al moverse en la dirección ${v('v')} la ecuación deja de cumplirse. ${v('v')} no es tangente.`},
 meta:({k,t})=>{const q=CUR[cual(k)],[gx,gy]=q.d(q.p(t));return cual(k)>0&&Math.hypot(gx,gy)<1e-6}
});

return {jalarCubierta,raices,saltos,tangente};
})();
const m_escenas_gavillas_js=(()=>{
// Capítulos 8 y 9. Parejas compatibles, cribas cerradas, la banda de Möbius, gavillificar en dos vueltas y el funtor canónico.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista}=m_dibujo_js;
const {va,obj,enGrados}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;
const {TODAS,muro,genera,enCriba,cubre,pulsa,lugarDe,parte}=m_escenas_cribas_js;

// ---------- 8.1 Las parejas que coinciden ----------
// F(b) y F(c) tienen tres elementos cada uno, y F(a) dos. rb y rc dicen a dónde se restringe cada quien.
const RB=[0,0,1],RC=[0,1,1],TA=['P','R'],PAR=junta(3,i=>junta(3,j=>RB[i]===RC[j]?`${i}${j} `:'')).trim().split(' ').map(s=>[+s[0],+s[1]]);
const GX=i=>318+i*78,GY=j=>128+j*78;
const rombo=(o,{X=1}={})=>op(o,[[[92,300],[52,204]],[[92,300],[132,204]],[[52,204],[92,108]],[[132,204],[92,108]]].map(([p,q])=>va(p,q,{ra:21,rb:21,g:2.4})).join('')+obj([92,300],'a',{r:18})+obj([52,204],'b',{r:18,T:'X'})+obj([132,204],'c',{r:18,T:'Y'})+obj([92,108],'X',{r:18,T:'S'}));
const parejas=escena({
 tam:[660,372],controles:[],sueltos:['n'],
 inicio:{n:[1,1,1,1],t:0,p:0,s:0},libre:{t:1,p:1,s:1},ajuste:{n:[1,0,2,1],t:1,p:1,s:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{p:1}},{ms:1700,a:{n:()=>[1,1,1,0],s:1}},{ms:1700,a:{n:()=>[1,1,1,2]}}],
 zonas:({n})=>PAR.map(([i,j],k)=>({x:GX(i)-36,y:GY(j)-36,w:72,h:72,nombre:`Pareja ${i+1}, ${j+1}: ${plural(Math.round(n[k]),'sección','secciones')}`,parche:{n:n.map((x,m)=>m===k?(Math.round(x)+1)%3:x)},ms:0})),
 dibuja({n,t,p,s}){
  const N=n.map(Math.round),mal=N.some(x=>x!==1);
  let c=rombo(t)+mat(92,58,'X = b ∪ c',{t:20});
  c+=op(t,mat(GX(1),30,'F(b)',{t:22,color:C.Xt})+mat(200,GY(1)+7,'F(c)',{t:22,color:C.Yt}));
  c+=op(t,veces(3,i=>punto(GX(i),66,18,C.X,C.lamina,2.2)+fuerte(GX(i),72,i+1,C.sobre,16)+punto(GX(i)+16,53,8.5,C[TA[RB[i]]],C.lamina,2)).join('')+veces(3,j=>punto(248,GY(j),18,C.Y,C.lamina,2.2)+fuerte(248,GY(j)+6,j+1,C.sobre,16)+punto(265,GY(j)-13,8.5,C[TA[RC[j]]],C.lamina,2)).join(''));
  c+=op(t,mat(66,346,'F(a) :',{t:20})+TA.map((T,k)=>punto(108+k*26,340,8.5,C[T],C.lamina,2)).join(''));
  c+=junta(3,i=>junta(3,j=>{const k=PAR.findIndex(q=>q[0]===i&&q[1]===j),ok=k>=0,m=ok?N[k]:0,T=ok?TA[RB[i]]:'';const x=GX(i),y=GY(j);
   return op(ok?t:t*(1-.72*p),rect(x-35,y-35,70,70,ok&&p>.5?C[T+'s']:C.caja,ok&&p>.5?C[T]:C.linea,ok&&p>.5?2.6:1.5,10))+(ok?op(s,m===0?no(x,y,13):m===1?punto(x,y,11,C.S,C.lamina,2.2):punto(x-14,y,11,C.S,C.lamina,2.2)+punto(x+14,y,11,C.S,C.lamina,2.2)+linea([[x-4,y],[x+4,y]],C.Q,3)):op(p,linea([[x-9,y-9],[x+9,y+9]],C.linea,3)+linea([[x+9,y-9],[x-9,y+9]],C.linea,3)))}));
  const x=590;
  c+=op(s,rect(x-62,98,124,176,mal?C.Qs:C.Ss,'none',0,14)+mat(x,132,'F(X)',{t:23,color:mal?C.Qt:C.St})+fuerte(x,184,N.reduce((a,b)=>a+b,0),mal?C.Qt:C.St,44)+texto(x,222,N.includes(0)?'le falta':N.includes(2)?'le sobra':'es una',C.grafito,16)+texto(x,244,N.includes(0)&&N.includes(2)?'y le sobra':N.includes(0)||N.includes(2)?'':'gavilla',C.grafito,16));
  return [lamina('',c,{w:660,h:372,desc:'Las parejas de secciones que coinciden y las secciones que hay sobre cada una'})];
 },
 lee({n}){const N=n.map(Math.round),f=N.filter(x=>!x).length,s=N.filter(x=>x>1).length;return f&&s?`A ${plural(f,'pareja','parejas')} le falta amalgama y hay ${plural(s,'pareja','parejas')} con dos. No se cumple ni la existencia ni la unicidad.`:f?`Hay ${plural(f,'pareja compatible','parejas compatibles')} sin amalgama. Falla la <b>existencia</b>.`:s?`Hay ${plural(s,'pareja','parejas')} con dos amalgamas. Falla la <b>unicidad</b>, así que ni siquiera es separada.`:`A cada pareja compatible le toca exactamente una sección de ${v('F')}(${v('X')}). <b>Es una gavilla.</b>`},
 meta:({n})=>n.every(x=>Math.round(x)===1)
});

// ---------- 8.2 Cribas cerradas ----------
// Los tramos seguidos de octavos que están en la criba: [[inicio, fin], …].
const corridas=S=>{const v=[];for(let i=0;i<8;i++)if(S[8+i]>.5){if(v.length&&v.at(-1)[1]===i)v.at(-1)[1]=i+1;else v.push([i,i+1])}return v};
const M5=[40,56,560,54];
const cerradura=escena({
 tam:[640,352],controles:[],sueltos:['S'],
 inicio:{S:genera([2,12,13,14]),t:0,q:0,b:0},libre:{t:1,q:1,b:1},ajuste:{S:genera([4,10,11,14]),t:1,q:1,b:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{q:1}},{ms:1700,a:{b:1}},{ms:1900,a:{S:genera([8,9,10,11,6,14])}}],
 zonas:({S})=>TODAS.map(n=>{const [x,y,w,h]=lugarDe(n,M5);return {x,y,w,h,nombre:`Pieza ${n}, ${S[n]>.5?'en la criba':'fuera'}`,puesta:S[n]>.5,parche:{S:pulsa(S,n)},ms:0}}),
 dibuja({S,t,q,b}){
  const falta=n=>!(S[n]>.5)&&cubre(S,n);
  let c=muro(M5,S,{t,extra:n=>q>.3&&falta(n)?{T:'P',raya:true}:null})+mat(M5[0]+M5[2]/2,34,'X',{t:26});
  // Lo que la criba cubre, visto como una parte del intervalo.
  c+=op(b,linea([[M5[0],300],[M5[0]+M5[2],300]],C.linea,2)+corridas(S).map(([a,z])=>rect(M5[0]+a*70+2,291,(z-a)*70-4,18,C.S,'none',0,4)).join('')+texto(M5[0]+M5[2]/2,336,'el abierto que le toca a la criba',C.grafito,16));
  return [lamina('',c,{w:640,h:352,desc:'Una criba, lo que queda cubierto por ella y el abierto que le corresponde'})];
 },
 lee({S}){const n=enCriba(S).length,e=TODAS.filter(m=>!(S[m]>.5)&&cubre(S,m)).length;return e?`La criba tiene ${plural(n,'pieza','piezas')}. Su cerradura agrega ${e}, las que ya estaban cubiertas.`:n===0?'La criba vacía ya es cerrada. Le toca el abierto vacío.':`Esta criba es <b>cerrada</b>. Todo lo que cubre ya está adentro.`},
 meta:({S})=>cubre(S,1)&&enCriba(S).length===8
});

// ---------- 8.3 Pegar tiras ----------
const cinta=(m,g,s)=>{const f=m*g/2*Math.PI/180,A=(g-90)*Math.PI/180,r=172+s*46*Math.sin(f),z=s*46*Math.cos(f);return [310+r*Math.cos(A),170+r*Math.sin(A)*.4-z*.95,Math.sin(A)]};
const banda=escena({
 tam:[620,372],
 controles:[elige('m','Banda',['cilindro','Möbius'],'R')],sueltos:['e'],
 inicio:{m:[1,0],e:[1,1,1,1],t:0,a:0,d:0},libre:{t:1,a:1,d:1},ajuste:{m:[0,1],e:[1,-1,1,-1],t:1,a:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{a:1,d:1}},{ms:1700,a:{e:[1,1,-1,1]}},{ms:2600,a:{m:[0,1],e:[1,1,1,1]}}],
 zonas:({m,e})=>veces(4,i=>{const p=cinta(m[1]>.5?1:0,45+90*i,0);return {x:p[0],y:p[1],r:30,nombre:`Voltear la tira ${i+1}`,parche:{e:e.map((x,j)=>j===i?(x>0?-1:1):x)},ms:380}}),
 dibuja({m,e,t,a,d}){
  const M=m[1],TT=['X','Y','T','S'],cs=[];
  for(let i=0;i<4;i++)for(let j=0;j<20;j++){const g0=90*i+4.5*j,g1=g0+4.5,q=[cinta(M,g0,-1),cinta(M,g0,1),cinta(M,g1,1),cinta(M,g1,-1)],z=q.reduce((s,p)=>s+p[2],0);cs.push({z,i,q})}
  cs.sort((x,y)=>x.z-y.z);
  // Primero la mitad de atrás con sus orillas y luego la de adelante: así ninguna orilla queda tapada a pedazos.
  const o=i=>fase(t,i*.12,i*.12+.5),tela=({q,i})=>op(o(i),`<path d="M${q.map(p=>n2(p[0])+' '+n2(p[1])).join('L')}Z" fill="${C[TT[i]+'s']}" stroke="${C[TT[i]+'s']}" stroke-width="1.2"/>`),filo=({q,i})=>op(o(i),linea([q[0],q[3]],C[TT[i]],3)+linea([q[1],q[2]],C[TT[i]],3));
  let c=[x=>x.z<0,x=>x.z>=0].map(f=>{const v=cs.filter(f);return v.map(tela).join('')+v.map(filo).join('')}).join('');
  // En cada tira, una flecha dice cuál lado se llamó «arriba».
  const atras=i=>cinta(M,45+90*i,0)[2]<0;
  c+=op(a,[0,1,2,3].sort((x,y)=>atras(y)-atras(x)).map(i=>{const p=cinta(M,45+90*i,-.72*e[i]),q=cinta(M,45+90*i,.72*e[i]);return Math.hypot(p[0]-q[0],p[1]-q[1])<6?punto(p[0],p[1],7,C[TT[i]+'t']):va(p,q,{T:TT[i],color:C[TT[i]+'t'],ra:0,rb:0,g:4.6,cabeza:16})}).join(''));
  const g=veces(4,i=>{const k=(i+1)%4,s=e[i]*e[k]*(i===3?1-2*M:1);return s>0?1:-1});
  c+=op(d,veces(4,i=>{const p=cinta(M,90*(i+1),0),f=p[2]>=-.1,y=p[1]+(f?70:-70),x=p[0]+(i===0?62:i===2?-62:0);return linea([[p[0]+(i===0?16:i===2?-16:0),p[1]+(Math.abs(p[2])<.5?0:f?30:-30)],[x,Math.abs(p[2])<.5?p[1]:y]],C.suave,1.8,'none','stroke-dasharray="3 4"')+punto(x,Math.abs(p[2])<.5?p[1]:y,15,g[i]>0?C.Ss:C.Qs,g[i]>0?C.S:C.Q,2.4)+fuerte(x,(Math.abs(p[2])<.5?p[1]:y)+6.5,g[i]>0?'+':'−',g[i]>0?C.St:C.Qt,20)}).join(''));
  const n=g.filter(x=>x<0).length;
  c+=op(d,rect(180,336,260,30,n%2?C.Qs:C.Ss,'none',0,10)+texto(310,356,`el producto de los signos es ${n%2?'−':'+'}`,n%2?C.Qt:C.St,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:620,h:372,desc:'Una banda hecha de cuatro tiras pegadas en redondo'})];
 },
 lee({m,e}){const M=cual(m),n=veces(4,i=>e[i]*e[(i+1)%4]*(i===3&&M?-1:1)).filter(x=>x<0).length;return M?`Hay ${plural(n,'desacuerdo','desacuerdos')}. En la de Möbius siempre es un número impar, así que <b>nunca se quitan todos</b>.`:n?`Hay ${n} desacuerdos. Al voltear una tira cambian los dos signos de sus orillas, y con eso se pueden quitar.`:`Todas las tiras están de acuerdo en qué lado es arriba. La banda es la <b>trivial</b>.`},
 meta:({m,e})=>cual(m)===1&&veces(4,i=>e[i]*e[(i+1)%4]*(i===3?-1:1)).filter(x=>x<0).length===1
});

// ---------- 9.1 Dos vueltas ----------
const COL=['X','Y','T'];
const OBJ4=[['X',[330,86]],['b',[168,196]],['c',[492,196]],['∅',[330,306]]];
const vueltas=escena({
 tam:[660,372],
 controles:[elige('k','Vueltas',['F','F⁺','F⁺⁺','F⁺⁺⁺'],'P'),barra('s','Elementos de S',1,3,1,'X')],
 inicio:{k:uno(0,4),s:2,t:0},libre:{t:1},ajuste:{k:uno(1,4),s:2,t:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2100,a:{k:uno(1,4)}},{ms:2300,a:{k:uno(2,4)}},{ms:1500,a:{k:uno(3,4)}}],
 dibuja({k,s,t}){
  const K=cual(k),S=Math.round(s),vac=1-entre(k[0]*1.0),lleno=entre(k[2]+k[3]);
  let c=[['b','X'],['c','X'],['∅','b'],['∅','c']].map(([p,q])=>{const A=OBJ4.find(o=>o[0]===p)[1],B=OBJ4.find(o=>o[0]===q)[1];return va(A,B,{T:'N',color:C.linea,ra:62,rb:62,g:3})}).join('');
  const bolsita=(o,w,n)=>rect(o[0]-w/2,o[1]-33,w,66,C.caja,C.suave,1.8,22)+mat(o[0]-w/2-12,o[1]+8,n,{t:23,ancla:'end'});
  const [X,b,z,V]=OBJ4.map(o=>o[1]);
  c+=op(t,bolsita(X,196,'X')+bolsita(b,124,'b')+bolsita(z,124,'c')+bolsita(V,124,'∅'));
  const bol=(x,y,T,r=11)=>punto(x,y,r,C[T],C.lamina,2),pos=(o,i,n,d=34)=>[o[0]+(i-(n-1)/2)*d,o[1]];
  c+=op(t,[b,z].map(o=>veces(S,i=>bol(...pos(o,i,S),COL[i])).join('')).join(''));
  // El vacío: al principio tiene a todo S; después de una vuelta, un solo punto.
  c+=op(t,veces(S,i=>{const p=pos(V,i,S);return op(1-vac,bol(p[0],p[1],COL[i]))}).join('')+op(vac,punto(...V,11,C.S,C.lamina,2)));
  // Sobre X: parejas. Las iguales siempre están; las mezcladas aparecen en la segunda vuelta.
  const ps=[];for(let i=0;i<S;i++)for(let j=0;j<S;j++)ps.push([i,j]);
  const iguales=veces(S,i=>i),media=(x,y,i,j,r=11)=>`<path d="M${n2(x)} ${n2(y-r)}a${r} ${r} 0 0 0 0 ${2*r}z" fill="${C[COL[i]]}"/><path d="M${n2(x)} ${n2(y-r)}a${r} ${r} 0 0 1 0 ${2*r}z" fill="${C[COL[j]]}"/>`+punto(x,y,r,'none',C.lamina,2);
  const col=S===3?5:S===2?4:1,filas=Math.ceil(ps.length/col);
  c+=op(t,ps.map(([i,j],m)=>{const f=Math.floor(m/col),n=Math.min(col,ps.length-f*col),q=[X[0]+(m%col-(n-1)/2)*(S===3?36:42),X[1]+(f-(filas-1)/2)*28];const en=i===j?[mezcla(pos(X,i,S)[0],q[0],lleno),mezcla(X[1],q[1],lleno)]:q;return op(i===j?1:lleno,media(en[0],en[1],i,j,S===3?10.5:11))}).join(''));
  const n=K<2?S:S*S;
  c+=op(t,fuerte(X[0]+116,X[1]+8,String(n),K<2?C.grafito:C.St,28,'start'));
  c+=op(t,texto(330,24,['F(∅) tiene a todo S, y ahí se comparan las secciones','ahora sobre el vacío hay un solo punto','sobre X ya caben todas las parejas','nada cambió'][K],C.grafito,16));
  return [lamina('',c,{w:660,h:372,desc:'Una pregavilla constante en un espacio de dos pedazos, y lo que resulta en cada vuelta'})];
 },
 lee({k,s}){const K=cual(k),S=Math.round(s);return [`La pregavilla constante vale ${v('S')} en todos lados, también en el vacío. Sobre ${v('X')} hay ${S}.`,`La criba vacía cubre al vacío, así que ahí solo queda <b>un punto</b>. Sobre ${v('X')} siguen siendo ${S}, porque se comparó en el vacío viejo.`,`Ahora comparar en el vacío ya no pide nada, y sobre ${v('X')} caben las ${S} × ${S} = <b>${S*S}</b> parejas. Ya es una gavilla.`,`Una gavilla no cambia al repetir. Siguen siendo ${S*S}.`][K]},
 meta:({k,s})=>cual(k)>1&&Math.round(s)===3
});

// ---------- 9.2 La gavilla constante ----------
const pintar4=escena({
 tam:[640,312],
 controles:[elige('n','Colores',['2','3'],'X')],sueltos:['c','k'],
 inicio:{n:[1,0],c:[0,0,0],k:[0,0,0,0],t:0},libre:{t:1},ajuste:{n:[1,0],c:[0,1,0],k:[0,0,1,1],t:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1600,a:{c:[0,1,0]}},{ms:1500,a:{k:[0,0,1,1]}},{ms:1900,a:{c:[1,1,1],k:[0,1,0,1]}}],
 zonas:({c,k,n})=>[...veces(3,i=>({x:180+i*140,y:120,r:20,nombre:`${c[i]>.5?'Unir':'Cortar'} entre los pedazos ${i+1} y ${i+2}`,puesta:c[i]>.5,parche:{c:c.map((x,j)=>j===i?(x>.5?0:1):x),k:c[i]>.5?une(k,c,i):k},ms:300})),...veces(4,i=>({x:58+i*140,y:96,w:104,h:48,nombre:`Cambiar de color el pedazo ${i+1}`,parche:{k:pintaPieza(k,c,i,cual(n)+2)},ms:0}))],
 dibuja({c,k,t}){
  const K=k.map(Math.round);let s='';
  s+=veces(4,i=>{const x0=40+i*140+(i&&c[i-1]>.5?14*c[i-1]:0),x1=180+i*140-(i<3?14*c[i]:0);return op(t,linea([[x0,120],[x1,120]],C[COL[K[i]]],18))}).join('');
  s+=op(t,veces(3,i=>{const x=180+i*140,on=c[i]>.5;return punto(x,120,14,on?C.lamina:C.caja,C.suave,1.8)+trazo(on?`M${x-5} 114l10 12m0-12l-10 12`:`M${x-6} 120h12`,C.tinta,2.6)}).join(''));
  s+=op(t,texto(320,68,'el espacio, y una función localmente constante en él',C.grafito,16));
  return [lamina('',s+tablero(c,K,t),{w:640,h:312,desc:'Una recta que se puede cortar en pedazos, cada uno de un color'})];
 },
 lee({c,n,k}){const p=1+c.filter(x=>x>.5).length,m=cual(n)+2,igual=new Set(k.map(Math.round)).size===1;return `Hay ${plural(p,'pedazo','pedazos')} y ${m} colores. La gavilla tiene ${m}<sup>${p}</sup> = <b>${m**p}</b> secciones, y la pregavilla constante solo tiene ${m}. Esta ${igual?'<b>sí</b> viene de la pregavilla':'<b>no</b> viene de la pregavilla'}.`},
 meta:({c,n})=>(cual(n)+2)**(1+c.filter(x=>x>.5).length)===8
});
function pieza(c,i){let a=i,b=i;while(a>0&&!(c[a-1]>.5))a--;while(b<3&&!(c[b]>.5))b++;return [a,b]}
function pintaPieza(k,c,i,m){const [a,b]=pieza(c,i),x=(Math.round(k[i])+1)%m;return k.map((q,j)=>j>=a&&j<=b?x:q)}
function une(k,c,i){const [,b]=pieza(c,i+1);return k.map((q,j)=>j>i&&j<=b?k[i]:q)}
function tablero(c,K,t){const p=1+c.filter(x=>x>.5).length,igual=new Set(K).size===1;return op(t,rect(120,190,180,84,C.niebla,'none',0,14)+rect(340,190,180,84,C.Ss,'none',0,14)+texto(210,214,'pregavilla constante',C.grafito,15)+texto(430,214,'gavilla constante',C.St,15,'middle','font-weight="650"')+(igual?si(210,244,15):no(210,244,15))+si(430,244,15))}

// ---------- 9.3 Cuándo se confunden dos flechas ----------
const FAM=['solo id','f','g','f y g'];
const identifica=escena({
 tam:[660,340],
 controles:[elige('j','Cubre a U',FAM,'P')],
 inicio:{j:uno(0,4),t:0,r:0},libre:{t:1,r:1},ajuste:{j:uno(3,4),t:1,r:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{r:1}},{ms:1900,a:{j:uno(1,4)}},{ms:1900,a:{j:uno(3,4)}}],
 dibuja({j,t,r}){
  const J=cual(j),ig=entre(j[1]),V=[54,92],W=[54,232],U=[178,162],X=[322,162],cf=J===1||J===3,cg=J===2||J===3,q={ra:23,rb:24,g:3.4,t:23};
  let c=rect(14,34,344,262,C.Ks,'none',0,18)+mat(334,64,'𝒞',{t:26,color:C.Kt});
  c+=va(V,U,{...q,T:'R',n:'f',u:t,brillo:cf?1:0})+va(W,U,{...q,T:'R',n:'g',u:t,lado:-1,brillo:cg?1:0})+va(U,X,{...q,T:'X',n:'a',c:22,u:t})+va(U,X,{...q,T:'Y',n:'b',c:-22,u:t,lado:-1});
  c+=op(t,obj(V,'V')+obj(W,'W')+obj(U,'U',{T:cf||cg?'P':''})+obj(X,'X'));
  c+=op(t,mat(186,284,'a∘f = b∘f ,  a∘g ≠ b∘g',{t:20}));
  // A la derecha, las mismas flechas en el topos.
  const U2=[438,162],X2=[610,162];
  c+=op(r,rect(388,34,268,262,C.Ks,'none',0,18)+mat(522,64,'𝒞̂_J',{t:26,color:C.Kt})+va([362,162],[386,162],{T:'Z',ra:0,rb:0,g:3.6})
   +va(U2,X2,{...q,ra:32,rb:32,T:ig>.5?'S':'X',c:22*(1-ig),n:ig>.5?'ℓ(a) = ℓ(b)':'ℓ(a)',t:ig>.5?19:23,sep:ig>.5?22:14})+(ig<.97?op(1-ig,va(U2,X2,{...q,ra:32,rb:32,T:'Y',c:-22*(1-ig),n:'ℓ(b)',lado:-1})):'')
   +obj(U2,'ℓ(U)',{r:19,t:20})+obj(X2,'ℓ(X)',{r:19,t:20})+texto(522,284,J===1?'se volvieron la misma':'siguen siendo dos',J===1?C.St:C.grafito,16,'middle','font-weight="650"'));
  return [lamina('',c,{w:660,h:340,desc:'Dos flechas paralelas en una categoría y sus imágenes en el topos'})];
 },
 lee({j}){const J=cual(j);return [`Con la topología trivial no se confunde nada. ${v('ℓ')} es el encaje de Yoneda.`,`${v('a')} y ${v('b')} coinciden después de ${v('f')}, y ${v('f')} cubre a ${v('U')}. En el topos <b>son la misma</b>.`,`Si cubre ${v('g')}, justo ahí ${v('a')} y ${v('b')} se distinguen. Siguen siendo dos.`,`Entre ${v('f')} y ${v('g')} cubren, pero ${v('a')} y ${v('b')} solo coinciden en ${v('f')}. No basta.`][J]},
 meta:({j})=>cual(j)===1
});

return {parejas,cerradura,banda,vueltas,pintar4,identifica};
})();
const m_escenas_graficas_js=(()=>{
// Las gráficas dirigidas son las pregavillas más fáciles de dibujar. Aparecen en los capítulos 10, 12 y 13.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio,punto2}=m_dibujo_js;
const {va,vuelve,obj}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x);

// ---------- 10.1 Una gráfica es una pregavilla ----------
const P3=[[532,78],[452,262],[612,262]],RUMBO=[90,212,-32];
// Un vértice a medio camino entre dos, para que la punta de una flecha se deslice.
const entreV=x=>{const a=Math.floor(x+1e-6),b=Math.min(2,a+1);return punto2(P3[a],P3[b],x-a)};
const ciclo3=(o,d)=>{const s=[];for(let i=0;i<3;i++)s[red(o[i])]=red(d[i]);return [0,1,2].every(k=>s[k]!==undefined&&s[k]!==k)&&s[s[s[0]]]===0};
const NF=['a','b','c'],TF=['X','Y','T'];
const graficas=escena({
 tam:[668,340],controles:[],sueltos:['o','d'],
 inicio:{o:[0,1,1],d:[1,2,2],t:0,p:0,g:0},libre:{t:1,p:1,g:1},ajuste:{o:[0,1,1],d:[1,2,1],t:1,p:1,g:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1800,a:{p:1}},{ms:1900,a:{g:1}},{ms:1900,a:{d:()=>[1,2,1]}}],
 zonas:({o,d})=>veces(3,i=>[['o',o,'origen'],['d',d,'destino']].map(([k,w,n],j)=>({x:246+j*66,y:98+i*62,w:56,h:52,nombre:`${n} de ${NF[i]}: vértice ${red(w[i])+1}`,parche:{[k]:w.map((x,m)=>m===i?(red(x)+1)%3:x)},ms:0}))).flat(),
 dibuja({o,d,t,p,g}){
  // El sitio: dos objetos y dos flechas.
  let c=rect(14,30,178,130,C.Ks,'none',0,16)+mat(166,56,'𝒞',{t:23,color:C.Kt});
  c+=va([48,96],[152,96],{T:'X',c:17,n:'o',u:t,ra:21,rb:21,g:3,t:21})+va([48,96],[152,96],{T:'Y',c:-17,n:'d',u:t,ra:21,rb:21,g:3,lado:-1,t:21})+obj([48,96],'V',{o:t})+obj([152,96],'E',{o:t});
  // Los dos conjuntos.
  c+=op(p,mat(26,206,'F(V) =',{t:20,ancla:'start'})+veces(3,i=>punto(112+i*30,199,11.5,C.S,C.lamina,2)+fuerte(112+i*30,204,i+1,C.sobre,14)).join('')+mat(26,252,'F(E) =',{t:20,ancla:'start'})+veces(3,i=>rect(101+i*30,234,23,23,C[TF[i]],C.lamina,1.5,6)+mat(112.5+i*30,251,NF[i],{t:18,color:C.sobre})).join(''));
  // La tabla con las dos restricciones.
  c+=op(p,texto(274,78,'origen',C.grafito,16)+texto(340,78,'destino',C.grafito,16)+veces(3,i=>rect(210,110+i*62,28,28,C[TF[i]],'none',0,7)+mat(224,131+i*62,NF[i],{t:21,color:C.sobre})+[o,d].map((w,j)=>rect(246+j*66,98+i*62,56,52,C.caja,C.linea,1.6,9)+punto(274+j*66,124+i*62,14,C.S)+fuerte(274+j*66,130+i*62,red(w[i])+1,C.sobre,17)).join('')).join(''));
  // El dibujo.
  const veo={};
  c+=op(g,veces(3,i=>{const a=o[i],b=d[i],A=entreV(a),B=entreV(b),fijo=Math.abs(a-red(a))<.01&&Math.abs(b-red(b))<.01,q={T:TF[i],g:3.6,n:NF[i],t:21,u:fase(g,i*.15,i*.15+.6)};
   if(fijo&&red(a)===red(b)){const k='l'+red(a),m=veo[k]=(veo[k]||0)+1;return vuelve(A,RUMBO[red(a)]+[0,62,-62][m-1],{r:22,R:19,...q})}
   if(Math.hypot(A[0]-B[0],A[1]-B[1])<44)return '';
   const k=[red(a),red(b)].sort().join(''),m=veo[k]=(veo[k]||0)+1,sg=red(a)<red(b)?1:-1;
   return va(A,B,{ra:20,rb:21,c:fijo?sg*[14,-14,42][m-1]:0,lado:fijo?([1,-1,1][m-1]*sg>0?1:-1):1,...q})}).join('')+P3.map((q,i)=>punto(...q,17,C.S,C.lamina,2.4)+fuerte(q[0],q[1]+6,i+1,C.sobre,17)).join(''));
  return [lamina('',c,{w:668,h:340,desc:'Un sitio con dos objetos, una pregavilla en él y la gráfica que dibuja'})];
 },
 lee({o,d}){const O=o.map(red),D=d.map(red),l=O.filter((x,i)=>x===D[i]).length,sueltos=[0,1,2].filter(k=>!O.includes(k)&&!D.includes(k)).length;return ciclo3(o,d)?'Cada vértice es origen de una flecha y destino de otra. <b>Es un ciclo.</b>':`Cada flecha del dibujo tiene un origen y un destino, y eso es todo lo que hay que saber. ${l?`Hay ${plural(l,'lazo','lazos')}. `:''}${sueltos?`Hay ${plural(sueltos,'vértice suelto','vértices sueltos')}.`:''}`},
 meta:({o,d})=>ciclo3(o,d)
});

// ---------- 10.3 El producto ----------
const GR=[{n:'flecha',v:2,e:[[0,1]]},{n:'lazo',v:1,e:[[0,0]]},{n:'ciclo de 2',v:2,e:[[0,1],[1,0]]},{n:'ciclo de 3',v:3,e:[[0,1],[1,2],[2,0]]},{n:'camino',v:3,e:[[0,1],[1,2]]}];
const producto=(A,B)=>({v:A.v*B.v,e:A.e.flatMap(([i,j])=>B.e.map(([k,l])=>[i*B.v+k,j*B.v+l]))});
const pedazos=G=>{const r=veces(G.v,i=>i),f=x=>r[x]===x?x:f(r[x]);for(const [i,j] of G.e)r[f(i)]=f(j);const q=[...new Set(r.map((_,i)=>f(i)))];return r.map((_,i)=>q.indexOf(f(i)))};
const productoGraf=escena({
 tam:[640,372],
 controles:[elige('a','A',GR.map(g=>g.n),'X'),elige('b','B',GR.map(g=>g.n),'Y')],
 inicio:{a:uno(0,5),b:uno(0,5),t:0,p:0},libre:{t:1,p:1},ajuste:{a:uno(2,5),b:uno(0,5),t:1,p:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{p:1}},{ms:1700,a:{a:uno(4,5),b:uno(1,5)}},{ms:1900,a:{a:uno(2,5),b:uno(2,5)}}],
 dibuja({a,b,t,p}){
  const A=GR[cual(a)],B=GR[cual(b)],px=i=>390+(i-(A.v-1)/2)*(A.v>2?118:150),py=j=>232+(j-(B.v-1)/2)*(B.v>2?88:118),G=producto(A,B),k=pedazos(G),TT=['S','T','R','P','Q','X','Y','N','K'];
  let c='';
  const doble=(e,i,j)=>e.some(([p,q])=>p===j&&q===i);
  // Los factores: A arriba y B a la izquierda.
  c+=op(t,mat(136,70,'A',{t:25,color:C.Xt})+mat(86,112,'B',{t:25,color:C.Yt})+linea([[178,98],[620,98]],C.linea,1.5)+linea([[178,98],[178,362]],C.linea,1.5));
  c+=A.e.map(([i,j])=>i===j?vuelve([px(i),62],90,{r:15,R:13,T:'X',g:3,u:t}):va([px(i),62],[px(j),62],{T:'X',ra:13,rb:14,g:3,u:t,c:Math.abs(i-j)>1?(j<i?-22:22):doble(A.e,i,j)?11:0})).join('')+veces(A.v,i=>op(t,punto(px(i),62,9,C.X,C.lamina,2))).join('');
  c+=B.e.map(([i,j])=>i===j?vuelve([130,py(i)],180,{r:15,R:13,T:'Y',g:3,u:t}):va([130,py(i)],[130,py(j)],{T:'Y',ra:13,rb:14,g:3,u:t,c:Math.abs(i-j)>1?-22:doble(B.e,i,j)?11:0})).join('')+veces(B.v,i=>op(t,punto(130,py(i),9,C.Y,C.lamina,2))).join('');
  const pos=n=>[px(Math.floor(n/B.v)),py(n%B.v)];
  c+=op(p,G.e.map(([m,n],i)=>{const u=fase(p,.25+.4*i/G.e.length,.65+.35*i/G.e.length),M=pos(m),N=pos(n),T=TT[k[m]];if(m===n)return vuelve(M,45,{r:17,R:14,T,g:3.4,u});
   const di=Math.abs(Math.floor(m/B.v)-Math.floor(n/B.v)),dj=Math.abs(m%B.v-n%B.v),pasa=(di===2&&(dj===2||dj===0))||(dj===2&&di===0);return va(M,N,{T,ra:15,rb:16,g:3.4,u,c:pasa?30:G.e.some(([x,y])=>x===n&&y===m)?12:0})}).join('')+veces(G.v,n=>{const q=pos(n);return punto(...q,11.5,C[TT[k[n]]],C.lamina,2.4)}).join(''));
  return [lamina('',c,{w:640,h:372,desc:`El producto de dos gráficas, ${A.n} por ${B.n}`})];
 },
 lee({a,b}){const A=GR[cual(a)],B=GR[cual(b)],G=producto(A,B),n=new Set(pedazos(G)).size;return `Vértices: ${A.v} × ${B.v} = <b>${G.v}</b>. Flechas: ${A.e.length} × ${B.e.length} = <b>${G.e.length}</b>. ${cual(a)===1||cual(b)===1?'Multiplicar por el lazo no cambia nada. El lazo es el objeto terminal.':n===1?'Queda en un solo pedazo.':`Queda en ${n} pedazos.`}`},
 meta:({a,b})=>{const G=producto(GR[cual(a)],GR[cual(b)]);return G.v===6&&G.e.length===6&&new Set(pedazos(G)).size===1}
});

// ---------- La gráfica de los capítulos 12 y 13 ----------
const PG=[[62,92],[196,60],[214,214],[70,250],[318,86],[322,238]],EG=[[0,1],[1,2],[0,3],[3,2],[4,5],[5,5]];
// a guarda 6 vértices y 6 flechas. Una flecha solo puede estar si están sus dos puntas.
const conV=(a,i)=>a[i]>.5?a.map((x,m)=>m===i||(m>=6&&EG[m-6].includes(i))?0:x):a.map((x,m)=>m===i?1:x);
const conE=(a,k)=>a[6+k]>.5?a.map((x,m)=>m===6+k?0:x):a.map((x,m)=>m===6+k||EG[k].includes(m)?1:x);
const niega=a=>{const w=a.slice(0,6).map(x=>x>.5?0:1);return [...w,...EG.map(([i,j])=>w[i]&&w[j]?1:0)]};
const son=(a,b)=>a.every((x,i)=>(x>.5)===(b[i]>.5));
const zonasG=(a,dx=0,clave='a')=>[...PG.map((q,i)=>({x:q[0]+dx,y:q[1],r:22,nombre:`Vértice ${i+1}, ${a[i]>.5?'dentro':'fuera'}`,puesta:a[i]>.5,parche:{[clave]:conV(a,i)},ms:260})),
 ...EG.map(([i,j],k)=>{const m=i===j?[PG[i][0]+dx+20,PG[i][1]+44]:[(PG[i][0]+PG[j][0])/2+dx,(PG[i][1]+PG[j][1])/2];return {x:m[0],y:m[1],r:24,nombre:`Flecha de ${i+1} a ${j+1}, ${a[6+k]>.5?'dentro':'fuera'}`,puesta:a[6+k]>.5,parche:{[clave]:conE(a,k)},ms:260}})];
// Pinta la gráfica. color(m) dice de qué color va el vértice o la flecha m, y raya(m), si va punteada.
function pintaG(color,{t=1,raya=()=>false,o=()=>1,dx=0,brillo=()=>0,letra=true}={}){
 const p=PG.map(q=>[q[0]+dx,q[1]]);
 return EG.map(([i,j],k)=>{const m=6+k,T=color(m),q={T,g:raya(m)?2.6:4.2,guion:raya(m),u:fase(t,.3+k*.06,.7+k*.06),o:o(m),brillo:brillo(m)};return i===j?vuelve(p[i],-66,{r:19,R:20,...q}):va(p[i],p[j],{ra:20,rb:21,...q})}).join('')
  +p.map((q,i)=>op(fase(t,i*.06,.3+i*.06)*o(i),(brillo(i)>.01?op(brillo(i)*.4,punto(...q,24,C[color(i)])):'')+punto(...q,15.5,raya(i)?C.caja:C[color(i)],raya(i)?C[color(i)]:C.lamina,2.4)+(letra?fuerte(q[0],q[1]+5.5,i+1,raya(i)?C[color(i)+'t']:C.sobre,15):''))).join('');
}

// ---------- 12.2 Subgráficas y su negación ----------
const subgrafica=escena({
 tam:[660,330],controles:[],sueltos:['a'],
 inicio:{a:veces(12,()=>0),t:0,n:0,r:0,j:0},libre:{t:1,n:1,r:1,j:1},ajuste:{a:[1,1,0,0,0,0,1,0,0,0,0,0],t:1,n:1,r:1,j:1},
 pasos:[{ms:1900,a:{t:1,a:[1,1,0,0,0,0,1,0,0,0,0,0]},ventana:{t:[0,.6],a:[.6,.9]}},{ms:1500,a:{n:1}},{ms:1500,a:{r:1,j:1}},{ms:1700,a:{a:()=>[1,1,0,0,0,0,0,0,0,0,0,0]}}],
 zonas:({a})=>zonasG(a),
 dibuja({a,t,n,r,j}){
  const N=niega(a),NN=niega(N),en=m=>a[m]>.5?'S':N[m]>.5&&n>.5?'T':'N',fuera=m=>!(a[m]>.5)&&!(N[m]>.5),todo=!veces(12,m=>m).some(fuera),dn=son(a,NN);
  let c=pintaG(en,{t,raya:m=>a[m]<=.5&&!(N[m]>.5&&n>.5),brillo:m=>fuera(m)&&m>5?r*.8:0});
  c+=op(t,rect(424,38,214,40,C.Ss,'none',0,10)+mat(446,65,'A',{t:23,color:C.St})+texto(474,63,'lo que escogiste',C.tinta,15.5,'start'));
  c+=op(n,rect(424,88,214,40,C.Ts,'none',0,10)+mat(446,115,'¬A',{t:23,color:C.Tt})+texto(474,113,'lo más grande sin A',C.tinta,15.5,'start'));
  c+=op(r,rect(424,138,214,40,C.niebla,'none',0,10)+linea([[434,158],[458,158]],C.suave,2.6,'none','stroke-dasharray="6 5"')+texto(474,163,todo?'nada quedó fuera':'ni en A ni en ¬A',C.grafito,15.5,'start'));
  c+=op(j,(todo?si(442,216,12):no(442,216,12))+mat(464,223,'A ∨ ¬A = G',{t:22,ancla:'start'})+(dn?si(442,262,12):no(442,262,12))+mat(464,269,'¬¬A = A',{t:22,ancla:'start'}));
  return [lamina('',c,{w:660,h:330,desc:'Una gráfica con una subgráfica A, su negación y lo que no está en ninguna de las dos'})];
 },
 lee({a}){const N=niega(a),f=veces(6,k=>k).filter(k=>!(a[6+k]>.5)&&!(N[6+k]>.5)),d=f.filter(k=>EG[k].every(i=>a[i]>.5)).length,m=f.length-d;return !f.length?(a.some(x=>x>.5)&&N.some(x=>x>.5)?`${v('A')} es una parte completa de la gráfica, sin flechas que la unan con lo demás. Con ¬${v('A')} <b>se arma todo</b>.`:`Ninguna flecha queda fuera. Pero ${a.some(x=>x>.5)?`${v('A')} es toda la gráfica`:`${v('A')} es vacía`}.`):`${m?`${plural(m,'flecha une','flechas unen')} a ${v('A')} con ¬${v('A')} y no ${m===1?'está':'están'} en ninguna. `:''}${d?`${plural(d,'flecha tiene','flechas tienen')} las dos puntas en ${v('A')} sin ser de ${v('A')}. Por eso ¬¬${v('A')} es más grande.`:''}`},
 meta:({a})=>{const N=niega(a);return a.some(x=>x>.5)&&N.some(x=>x>.5)&&veces(12,m=>m).every(m=>a[m]>.5||N[m]>.5)}
});

// ---------- 12.3 El clasificador ----------
// Las cinco respuestas de una flecha: 0 las dos puntas fuera, 1 entra, 2 sale, 3 las dos puntas dentro pero ella no, 4 dentro.
const caso=(a,k)=>{const [i,j]=EG[k].map(x=>a[x]>.5);return a[6+k]>.5?4:i&&j?3:i?2:j?1:0};
const NO=[472,178],SI=[602,178],TC=['N','X','Y','T','S'];
const omegaGraf=escena({
 tam:[690,356],controles:[],sueltos:['a'],
 inicio:{a:[1,1,0,0,0,1,1,0,0,0,0,1],t:0,w:0,f:0,h:0},libre:{t:1,w:1,f:1,h:1},ajuste:{a:[1,1,1,0,0,0,1,1,0,0,0,0],t:1,w:1,f:1,h:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{w:1}},{ms:2000,a:{f:1}},{ms:1500,a:{h:1}}],
 zonas:({a})=>zonasG(a),
 dibuja({a,t,w,f,h}){
  const n=veces(5,i=>EG.filter((_,k)=>caso(a,k)===i).length),nv=[veces(6,i=>i).filter(i=>a[i]<=.5).length];nv.push(6-nv[0]);
  const de=m=>m<6?(a[m]>.5?'S':'N'):f>.5?TC[caso(a,m-6)]:(a[m]>.5?'S':'N');
  let c=pintaG(de,{t,raya:m=>m<6?a[m]<=.5:f>.5?false:a[m]<=.5});
  c+=op(w,rect(388,24,290,322,C.niebla,'none',0,20)+mat(416,58,'Ω',{t:29})+va([352,178],[384,178],{T:'T',ra:0,rb:0,g:3.6})+mat(368,164,'χ',{t:22,color:C.Tt}));
  const e=(i,s,x,y)=>s+(f>.5?op(f,punto(x,y,12,n[i]?C[TC[i]]:C.caja,n[i]?C.lamina:C.suave,2)+fuerte(x,y+5.5,n[i],n[i]?C.sobre:C.suave,15)):'');
  const q=i=>({T:TC[i],g:3.8,u:f,o:n[i]?1:.34});
  c+=op(f,e(0,vuelve(NO,180,{r:22,R:21,...q(0)}),406,178)+e(1,va(NO,SI,{c:26,ra:23,rb:23,...q(1)}),537,146)+e(2,va(SI,NO,{c:26,ra:23,rb:23,...q(2)}),537,210)+e(3,vuelve(SI,-90,{r:23,R:21,...q(3)}),602,266)+e(4,vuelve(SI,90,{r:23,R:21,...q(4)}),602,90));
  c+=op(w,punto(...NO,20,C.caja,C.suave,2.4,'stroke-dasharray="6 5"')+texto(NO[0],NO[1]+6,'no',C.grafito,16,'middle','font-weight="650"')+punto(...SI,20,C.S,C.lamina,2.4)+texto(SI[0],SI[1]+6,'sí',C.sobre,16,'middle','font-weight="650"'));
  c+=op(h,mat(632,94,'⊤',{t:24,color:C.St})+texto(533,324,'A es lo que cae en ⊤',C.St,16,'middle','font-weight="650"'));
  return [lamina('',c,{w:690,h:356,desc:'Una gráfica con una parte marcada y la gráfica de las respuestas, con dos vértices y cinco flechas'})];
 },
 lee({a}){const n=veces(5,i=>EG.filter((_,k)=>caso(a,k)===i).length),d=n.filter(x=>x).length,q=['las dos puntas fuera','una que entra','una que sale','las dos puntas dentro y ella no','dentro'].filter((_,i)=>!n[i]);return d===5?`Las cinco respuestas aparecen. Entre «sí» y «no» caben <b>tres maneras de estar a medias</b>.`:`Aparecen ${d} de las 5 respuestas posibles para una flecha. Falta: ${lista(q)}.`},
 meta:({a})=>veces(5,i=>EG.some((_,k)=>caso(a,k)===i)).every(Boolean)
});

// ---------- 13.1 Con qué se prueba ----------
const TS=['punto','flecha','lazo'];
const pruebas=escena({
 tam:[660,350],
 controles:[elige('k','f y g difieren',['en una flecha','en un vértice suelto'],'T')],sueltos:['q'],
 inicio:{k:[1,0],q:[0,0,0],t:0,m:0},libre:{t:1,m:1},ajuste:{k:[1,0],q:[0,0,1],t:1,m:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{q:[1,0,0],m:1}},{ms:1600,a:{q:()=>[0,1,0]}},{ms:1700,a:{k:()=>[0,1]}}],
 zonas:({q})=>TS.map((n,i)=>({x:46+i*196,y:232,w:176,h:104,nombre:`Probar con ${n==='flecha'?'una flecha':'un '+n}`,puesta:q[i]>.5,parche:{q:q.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({k,q,t,m}){
  const K=cual(k),A=[[76,64],[76,170],[158,118]],B=[[470,64],[470,170],[560,92],[560,150]],ve=[K===1,K===0,false],s={g:3.4,ra:14,rb:15};
  const v0=(p,T='N',r=10)=>punto(...p,r,C[T],C.lamina,2.2);
  let c=op(t,rect(34,26,166,178,C.niebla,'none',0,18)+rect(424,26,182,178,C.niebla,'none',0,18)+mat(56,54,'',{t:22}));
  c+=op(t,mat(214,54,'A',{t:25,ancla:'start'})+mat(410,54,'B',{t:25,ancla:'end'}));
  c+=va([216,94],[410,94],{T:'X',n:'f',ra:0,rb:0,g:3.6,u:t,t:24})+va([216,142],[410,142],{T:'Y',n:'g',ra:0,rb:0,g:3.6,u:t,t:24,lado:-1});
  c+=va(A[0],A[1],{T:K?'N':'P',u:t,...s,g:K?3:4.6})+op(t,v0(A[0])+v0(A[1])+v0(A[2],K?'P':'N',K?12:10));
  c+=va(B[0],B[1],{T:K?'N':'X',u:t,...s,c:16,g:K?3:4.6})+va(B[0],B[1],{T:K?'N':'Y',u:t,...s,c:-16,g:K?3:4.6})+op(t,v0(B[0])+v0(B[1])+v0(B[2],K?'X':'N',K?12:10)+v0(B[3],K?'Y':'N',K?12:10));
  c+=TS.map((n,i)=>{const x=46+i*196,on=q[i]>.5,o=[x+44,284];return op(t,rect(x,232,176,104,on?(ve[i]?C.Ss:C.Qs):C.caja,on?(ve[i]?C.S:C.Q):C.linea,on?2.6:1.6,14)
   +(i===0?v0(o,'N',11):i===1?va([o[0],o[1]-24],[o[0],o[1]+24],{T:'N',...s,ra:12,rb:13})+v0([o[0],o[1]-24])+v0([o[0],o[1]+24]):vuelve([o[0],o[1]+16],90,{r:17,R:13,T:'N',g:3.4})+v0([o[0],o[1]+16]))
   +texto(x+124,262,n,C.tinta,16.5,'middle','font-weight="650"')+(on?op(m,(ve[i]?si:no)(x+124,284,11)+texto(x+124,318,ve[i]?'lo nota':'no lo nota',ve[i]?C.St:C.Qt,15.5)):texto(x+124,296,'sin usar',C.suave,15)))}).join('');
  return [lamina('',c,{w:660,h:350,desc:'Dos morfismos de gráficas que solo difieren en un lugar, y tres gráficas chicas para probarlos'})];
 },
 lee({k,q}){const K=cual(k),u=q.map(x=>x>.5),ok=K?u[0]:u[1];return !u.some(Boolean)?'Escoge con qué gráficas chicas vas a probar.':ok?`Con esta prueba sí se nota que ${v('f')} ≠ ${v('g')}. Cambia el lugar donde difieren y mira si todavía alcanza.`:`${v('f')} y ${v('g')} son distintas, pero con estas pruebas <b>parecen iguales</b>.`},
 meta:({q})=>q[0]>.5&&q[1]>.5&&!(q[2]>.5)
});

// ---------- 18.2 Operadores de cerradura ----------
const OPE=['ninguno','¬¬','con todos los vértices','todo'];
const cierraG=(J,a)=>J===0?a.map(x=>x>.5?1:0):J===1?niega(niega(a)):J===2?a.map((x,m)=>m<6||x>.5?1:0):veces(12,()=>1);
const cierra=escena({
 tam:[680,330],
 controles:[elige('j','El operador',OPE,'P')],sueltos:['a'],
 inicio:{j:uno(1,4),a:[1,1,1,0,0,0,1,0,0,0,0,0],t:0,q:0,r:0},libre:{t:1,q:1,r:1},ajuste:{j:uno(1,4),a:[1,1,0,1,0,0,1,0,0,0,0,0],t:1,q:1,r:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1700,a:{q:1}},{ms:1500,a:{r:1}},{ms:1900,a:{j:()=>uno(2,4)}}],
 zonas:({a})=>zonasG(a),
 dibuja({j,a,t,q,r}){
  const J=cual(j),b=cierraG(J,a),nuevo=m=>b[m]&&!(a[m]>.5)&&q>.4,cerr=son(a,b),den=b.every(Boolean);
  let c=pintaG(m=>a[m]>.5?'S':nuevo(m)?'P':'N',{t,raya:m=>!(a[m]>.5),o:m=>a[m]>.5||nuevo(m)?1:.6});
  c+=op(t,rect(424,34,234,40,C.Ss,'none',0,10)+mat(446,61,'A',{t:23,color:C.St})+texto(474,59,'lo que escogiste',C.tinta,15.5,'start'));
  c+=op(q,rect(424,84,234,40,C.Ps,'none',0,10)+mat(446,113,'A',{t:23,color:C.Pt})+linea([[438,93.5],[455,93.5]],C.Pt,1.9)+texto(474,109,'lo que agrega la cerradura',C.tinta,15.5,'start'));
  c+=op(r,juicio(438,162,1,'A está dentro de su cerradura',{t:15.5})+juicio(438,194,1,'cerrar dos veces es cerrar una',{t:15.5})+juicio(438,226,1,'respeta las intersecciones',{t:15.5})+rect(424,254,234,44,den?C.Ps:cerr?C.Ss:C.niebla,'none',0,12)+texto(541,282,den&&cerr?'es todo':den?'A es densa':cerr?'A es cerrada':'ni cerrada ni densa',den?C.Pt:cerr?C.St:C.grafito,16.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:680,h:330,desc:'Una parte de una gráfica y lo que le agrega un operador de cerradura'})];
 },
 lee({j,a}){const J=cual(j),b=cierraG(J,a),n=b.filter((x,m)=>x&&!(a[m]>.5)).length;return ['Este operador no agrega nada. Le toca el topos completo.','Agrega las flechas que tienen las dos puntas en '+v('A')+'. Le toca el subtopos donde una flecha se conoce por sus puntas.','Agrega todos los vértices y ninguna flecha. Le toca el subtopos de las gráficas de un solo vértice.','Agrega todo. Le toca el subtopos trivial.'][J]+(n?` Aquí agregó ${plural(n,'pieza','piezas')}.`:'')},
 meta:({j,a})=>cual(j)===1&&!a.every(x=>x>.5)&&cierraG(1,a).every(Boolean)
});

// ---------- 18.6 El objeto de los subtopos ----------
const NT=[478,184],ST=[618,184],suelta=(a,m)=>a.map((x,i)=>i===m?(x>.5?0:1):x);
// A dónde va la flecha k: si se quedan su origen, su destino y ella.
const aTheta=(a,k)=>{const [i,j]=EG[k];return [a[i],a[j],a[6+k]].map(x=>x>.5?1:0)};
const cuantas=(a,q)=>EG.filter((_,k)=>aTheta(a,k).every((x,i)=>x===q[i])).length;
const OCHO=[[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]];
const theta=escena({
 tam:[704,366],controles:[],sueltos:['a'],
 inicio:{a:[1,1,0,0,1,0,1,1,0,0,0,1],t:0,w:0,f:0,j:0},libre:{t:1,w:1,f:1,j:1},ajuste:{a:[1,1,0,1,0,0,1,1,0,0,0,0],t:1,w:1,f:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{w:1}},{ms:1900,a:{f:1,j:1}},{ms:1800,a:{a:[1,1,0,1,0,1,1,0,1,0,0,1]}}],
 zonas:({a})=>[...PG.map((q,i)=>({x:q[0],y:q[1],r:22,nombre:`Vértice ${i+1}, ${a[i]>.5?'se queda':'se va'}`,puesta:a[i]>.5,parche:{a:suelta(a,i)},ms:260})),
  ...EG.map(([i,j],k)=>({x:i===j?PG[i][0]+20:(PG[i][0]+PG[j][0])/2,y:i===j?PG[i][1]+44:(PG[i][1]+PG[j][1])/2,r:24,nombre:`Flecha de ${i+1} a ${j+1}, ${a[6+k]>.5?'se queda':'se va'}`,puesta:a[6+k]>.5,parche:{a:suelta(a,6+k)},ms:260}))],
 dibuja({a,t,w,f,j}){
  const ab=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return !z||(x&&y)}),ce=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return z||(!x&&!y)});
  let c=pintaG(m=>a[m]>.5?'S':'N',{t,raya:m=>!(a[m]>.5)});
  c+=op(w,rect(398,14,298,340,C.niebla,'none',0,20)+mat(426,48,'Θ',{t:29})+va([362,184],[394,184],{T:'T',ra:0,rb:0,g:3.6}));
  const donde=([x,y,z])=>x===y?[(x?ST[0]+53:NT[0]-53),184+(z?-34:34)]:[548,x?184+(z?28:66):184-(z?28:66)];
  c+=op(w,OCHO.map(q=>{const [x,y,z]=q,n=cuantas(a,q),e={T:z?'S':'N',g:z?4:2.8,guion:!z,u:w,o:f>.5&&!n?.36:1},P=x?ST:NT,Q=y?ST:NT;return x===y?vuelve(P,x?(z?33:-33):(z?147:213),{r:20,R:18,...e}):va(P,Q,{c:z?22:60,ra:21,rb:22,...e})}).join('')
   +punto(...NT,20,C.caja,C.suave,2.4,'stroke-dasharray="6 5"')+texto(NT[0],NT[1]+6,'no',C.grafito,16,'middle','font-weight="650"')+punto(...ST,20,C.S,C.lamina,2.4)+texto(ST[0],ST[1]+6,'sí',C.sobre,16,'middle','font-weight="650"'));
  c+=op(f,OCHO.map(q=>{const n=cuantas(a,q),[x,y]=donde(q);return punto(x,y,12,n?(q[2]?C.S:C.N):C.caja,n?C.lamina:C.linea,2)+fuerte(x,y+5.5,n,n?C.sobre:C.suave,15)}).join(''));
  c+=op(j,juicio(446,322,ab?1:0,'abierto')+juicio(574,322,ce?1:0,'cerrado'));
  return [lamina('',c,{w:704,h:366,desc:'Una gráfica con unas piezas escogidas, y la gráfica de las respuestas, con dos vértices y ocho flechas'})];
 },
 lee({a,f}){const n=OCHO.filter(q=>cuantas(a,q)).length,ab=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return !z||(x&&y)}),ce=EG.every((_,k)=>{const [x,y,z]=aTheta(a,k);return z||(!x&&!y)});
  return f<.5?`Se quedan ${a.slice(0,6).filter(x=>x>.5).length} vértices y ${plural(a.slice(6).filter(x=>x>.5).length,'flecha','flechas')}.`:(n===6?'Las seis flechas dan <b>seis respuestas distintas</b>. ':`Las seis flechas usan ${plural(n,'flecha','flechas')} de ${v('Θ')}. `)+(ab&&ce?'El subtopos es abierto y cerrado.':ab?'El subtopos es abierto: con cada flecha están sus dos puntas.':ce?'El subtopos es cerrado: con cada vértice están las flechas que lo tocan.':'El subtopos no es abierto ni cerrado.')},
 meta:({a})=>OCHO.filter(q=>cuantas(a,q)).length===6
});

return {graficas,productoGraf,subgrafica,omegaGraf,pruebas,cierra,theta};
})();
const m_escenas_topos_js=(()=>{
// Capítulos 10 y 11. Un sitio más chico, relaciones de equivalencia, sumas que se jalan y el ángulo que no cierra.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio,ovalo}=m_dibujo_js;
const {va,obj,enGrados}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

// ---------- 10.2 ¿Con cuáles basta? ----------
const CX=i=>16+i*160,ALC=q=>q[1]>.5||q[2]>.5||q[3]>.5;
const bolitas=(x,y,n,f,{d=17,r=6}={})=>veces(n,i=>f(x+(i-(n-1)/2)*d,y,i,r)).join('');
const basta=escena({
 tam:[656,360],controles:[],sueltos:['q'],
 inicio:{q:[1,1,1,1],t:0,p:0},libre:{t:1,p:1},ajuste:{q:[1,1,0,0],t:1,p:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1900,a:{q:()=>[0,1,0,0],p:1}},{ms:1900,a:{q:()=>[0,0,1,0]}},{ms:1700,a:{q:()=>[1,0,0,0]}}],
 zonas:({q})=>veces(4,i=>({x:CX(i),y:34,w:146,h:74,nombre:`El conjunto de ${plural(i,'elemento','elementos')}, ${q[i]>.5?'se conserva':'borrado'}`,puesta:q[i]>.5,parche:{q:q.map((x,j)=>j===i?(x>.5?0:1):x)},ms:0})),
 dibuja({q,t,p}){
  const ok=ALC(q);let c='';
  c+=veces(4,i=>{const on=q[i]>.5,x=CX(i),T=on?'S':'N',a=fase(t,i*.1,.4+i*.1);
   return op(a,rect(x,34,146,74,on?C.Ss:C.caja,on?C.S:C.linea,on?2.8:1.8,14,on?'':'stroke-dasharray="7 6"')+(i?bolitas(x+73,71,i,(X,Y)=>punto(X,Y,8,on?C.S:C.caja,on?C.lamina:C.suave,2),{d:26}):mat(x+73,79,'∅',{t:25,color:on?C.St:C.suave})));
  }).join('');
  c+=op(t,texto(8,22,'los objetos del sitio',C.grafito,15.5,'start')+texto(8,146,'lo que vale la gavilla',C.grafito,15.5,'start'));
  // Los valores: las maneras de pintar n puntos con dos colores.
  c+=veces(4,i=>{const x=CX(i),se=q[i]>.5||i===0||ok,a=fase(t,.35+i*.1,.65+i*.1),n=2**i,cols=i===3?2:1,filas=Math.ceil(n/cols);
   return op(a,rect(x,158,146,152,se?C.Ys:C.niebla,se?C.Y:C.linea,se?2:1.6,16)+(se?veces(n,k=>{const cx=x+73+(k%cols-(cols-1)/2)*70,cy=234+(Math.floor(k/cols)-(filas-1)/2)*32;return i?bolitas(cx,cy,i,(X,Y,j)=>punto(X,Y,7,C[(k>>j)&1?'Y':'X'],C.lamina,1.6),{d:18}):punto(cx,cy,9,C.S,C.lamina,2)}).join(''):fuerte(x+73,244,'?',C.suave,34))
    +mat(x+73,338,['F(0) = 1','F(1) = S','F(2) = S^2','F(3) = S^3'][i],{t:20,color:se?C.tinta:C.suave}))}).join('');
  // Quién reconstruye a quién.
  if(p>.01&&ok){const m=q[1]>.5?1:q[2]>.5?2:3;c+=op(p,veces(4,i=>i===m||q[i]>.5||i===0?'':va([CX(m)+73+(i>m?20:-20),110],[CX(i)+73,156],{T:'S',ra:2,rb:4,g:2.8,c:i>m?10:-10})).join(''))}
  return [lamina('',c,{w:656,h:360,desc:'Los conjuntos de cero a tres elementos y lo que vale en cada uno una gavilla'})];
 },
 lee({q}){const k=veces(4,i=>i).filter(i=>q[i]>.5);return !ALC(q)?`Con ${k.length?'el vacío':'nada'} no se cubre a nadie más. <b>No alcanza</b>: no hay manera de saber quién es ${v('F')}(1).`:q[1]>.5?`Cada conjunto está cubierto por sus puntos. ${v('F')}(${v('n')}) son las maneras de escoger un elemento de ${v('S')} en cada punto. <b>Alcanza.</b>`:`Un conjunto con más de un punto también cubre al punto. ${v('F')}(1) son las secciones que no distinguen entre sus elementos. <b>Alcanza.</b>`},
 meta:({q})=>!(q[1]>.5)&&ALC(q)
});

// ---------- 11.1 Relaciones de equivalencia ----------
const en4=(r,i,j)=>r[4*i+j]>.5,I4=[0,1,2,3];
const refl=r=>I4.every(i=>en4(r,i,i)),sime=r=>I4.every(i=>I4.every(j=>en4(r,i,j)===en4(r,j,i))),tran=r=>I4.every(i=>I4.every(j=>I4.every(k=>!(en4(r,i,j)&&en4(r,j,k))||en4(r,i,k))));
const clases=r=>{const q=[];for(const i of I4){const k=q.findIndex(c=>en4(r,c[0],i));if(k>=0)q[k].push(i);else q.push([i])}return q};
const deClases=(...cs)=>veces(16,n=>cs.some(c=>c.includes(n>>2)&&c.includes(n&3))?1:0),T4=['X','Y','T','R'];
const pares=v=>veces(16,n=>v.some(([i,j])=>4*i+j===n)?1:0);
const relacion=escena({
 tam:[660,350],controles:[],sueltos:['r'],
 inicio:{r:pares([]),t:0,j:0,q:0},libre:{t:1,j:1,q:1},ajuste:{r:pares([[0,0],[1,1],[2,2],[3,3],[0,1],[1,2]]),t:1,j:1,q:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{r:deClases([0,1],[2,3])}},{ms:1900,a:{j:1,q:1}},{ms:1700,a:{r:()=>deClases([0,1],[2,3]).map((x,n)=>n===6?1:x)}}],
 zonas:({r})=>veces(16,n=>({x:74+(n&3)*58,y:62+(n>>2)*58,w:54,h:54,nombre:`La pareja ${(n>>2)+1}, ${(n&3)+1}, ${r[n]>.5?'en R':'fuera de R'}`,puesta:r[n]>.5,parche:{r:r.map((x,m)=>m===n?(x>.5?0:1):x)},ms:0})),
 dibuja({r,t,j,q}){
  const a=refl(r),b=sime(r),d=tran(r),ok=a&&b&&d,cs=ok?clases(r):[],de=i=>ok?T4[cs.findIndex(c=>c.includes(i))]:'N';
  const bola=(x,y,i,T=de(i))=>punto(x,y,14,C[T],C.lamina,2.2)+fuerte(x,y+5.5,i+1,C.sobre,15.5);
  let c=op(t,I4.map(i=>bola(101+i*58,40,i)+bola(46,89+i*58,i)).join('')+mat(46,46,'X',{t:23}));
  c+=I4.map(i=>I4.map(k=>{const on=r[4*i+k]>.5,T=on?(ok?de(i):'S'):'N';return op(fase(t,(i+k)*.07,.4+(i+k)*.07),rect(74+k*58,62+i*58,54,54,on?C[T+'s']:C.caja,on?C[T]:C.linea,on?2.6:1.5,9)+(on?punto(101+k*58,89+i*58,8,C[T],C.lamina,2):''))}).join('')).join('');
  c+=op(t,mat(190,326,'R ⊆ X × X',{t:22,color:C.St}));
  c+=op(j,juicio(350,48,a?1:0,'reflexiva: toda la diagonal')+juicio(350,80,b?1:0,'simétrica: igual de los dos lados')+juicio(350,112,d?1:0,'transitiva: sin atajos que falten'));
  // El cociente: las cuatro bolas arriba y sus clases abajo.
  const x4=i=>366+i*78;
  c+=op(q,I4.map(i=>bola(x4(i),176,i)).join('')+rect(340,262,290,62,ok?C.Ss:C.niebla,ok?C.S:C.linea,2,24,ok?'':'stroke-dasharray="7 6"')+mat(322,300,'Q',{t:24,ancla:'end',color:ok?C.St:C.suave}));
  if(ok){const px=k=>485+(k-(cs.length-1)/2)*68;c+=op(q,cs.map((s,k)=>s.map(i=>va([x4(i),176],[px(k),293],{T:de(i),ra:17,rb:19,g:3,u:fase(q,.3,1)})).join('')+punto(px(k),293,15,C[T4[k]],C.lamina,2.6)).join(''))}
  else c+=op(q,texto(485,299,'todavía no hay cociente',C.grafito,16));
  return [lamina('',c,{w:660,h:350,desc:'Una relación en un conjunto de cuatro elementos y su cociente'})];
 },
 lee({r}){const a=refl(r),b=sime(r),d=tran(r);if(a&&b&&d){const s=clases(r);return `Es una relación de equivalencia con ${plural(s.length,'clase','clases')}: ${lista(s.map(c=>`{${c.map(i=>i+1).join(', ')}}`))}. ${v('R')} se recupera del cociente: son las parejas que caen en el mismo punto.`}
  const f=[];if(!a)f.push(`le falta la pareja ${I4.filter(i=>!en4(r,i,i)).map(i=>`(${i+1}, ${i+1})`)[0]}`);if(!b){const [i,j]=I4.flatMap(i=>I4.map(j=>[i,j])).find(([i,j])=>en4(r,i,j)&&!en4(r,j,i));f.push(`está (${i+1}, ${j+1}) y no (${j+1}, ${i+1})`)}if(!d){const [i,j,k]=I4.flatMap(i=>I4.flatMap(j=>I4.map(k=>[i,j,k]))).find(([i,j,k])=>en4(r,i,j)&&en4(r,j,k)&&!en4(r,i,k));f.push(`están (${i+1}, ${j+1}) y (${j+1}, ${k+1}), pero no (${i+1}, ${k+1})`)}return `No es de equivalencia, porque ${lista(f)}.`},
 meta:({r})=>refl(r)&&sime(r)&&tran(r)&&clases(r).map(c=>c.length).sort().join()==='1,3'
});

// ---------- 11.2 Jalar una suma ----------
const PF=[[70,96],[112,140],[66,190],[118,236],[196,94],[238,138],[192,186],[240,232]];
const sumaLinea=escena({
 tam:[660,340],
 controles:[elige('m','En',['conjuntos','espacios vectoriales'],'K'),barra('k','Mover D',0,6,1,'S')],
 inicio:{m:[1,0],k:3,t:0,d:0,e:0},libre:{t:1,d:1,e:1},ajuste:{m:[0,1],k:2,t:1,d:1,e:1},
 pasos:[{ms:1600,a:{t:1}},{ms:1900,a:{d:1,e:1}},{ms:1900,a:{m:()=>[0,1],k:()=>3}},{ms:1900,a:{k:0}}],
 dibuja({m,k,t,d,e}){
  const V=cual(m)===1,o=[156,170];let c='',izq,der;
  if(!V){
   const cx=mezcla(66,244,k/6),w=62,dentro=p=>Math.abs(p[0]-cx)<w;
   c+=op(t,rect(34,58,120,224,C.Xs,C.X,2.2,34)+rect(162,58,116,224,C.Ys,C.Y,2.2,34)+mat(94,44,'A',{t:24,color:C.Xt})+mat(220,44,'B',{t:24,color:C.Yt}));
   c+=op(d,rect(cx-w,74,2*w,192,'none',C.S,3.4,26)+mat(cx,308,'D',{t:24,color:C.St}));
   c+=op(t,PF.map((p,i)=>(d>.5&&dentro(p)?punto(...p,15,C.S):'')+punto(...p,10,C[i<4?'X':'Y'],C.lamina,2)).join(''));
   const a=PF.slice(0,4).filter(dentro).length,b=PF.slice(4).filter(dentro).length;izq=a+b;der=[a,b];
  }else{
   const g=k*15*Math.PI/180,L=118,en=k<.02||k>5.98;
   c+=op(t,rect(26,40,260,260,C.niebla,'none',0,18)+linea([[o[0]-L,o[1]],[o[0]+L,o[1]]],C.X,4.4)+linea([[o[0],o[1]+L],[o[0],o[1]-L]],C.Y,4.4)+mat(o[0]+L-4,o[1]+28,'A',{t:23,color:C.Xt})+mat(o[0]+18,o[1]-L+16,'B',{t:23,color:C.Yt}));
   const x=Math.cos(g),y=Math.sin(g);
   c+=op(d,linea([[o[0]-x*L,o[1]+y*L],[o[0]+x*L,o[1]-y*L]],C.S,4.4,'none',en?'stroke-dasharray="12 9"':'')+mat(o[0]-x*(L-8)-(k>4?20:0),o[1]+y*(L-8)+(k>4?0:-12),'D',{t:23,color:C.St,halo:true})+punto(...o,8,C.P,C.lamina,2.2));
   izq=1;der=k<.02?[1,0]:k>5.98?[0,1]:[0,0];
  }
  const ok=izq===der[0]+der[1],caja=(y,T,f,n)=>rect(316,y,330,84,C[T+'s'],'none',0,16)+mat(334,y+50,f,{t:22,ancla:'start'})+fuerte(606,y+46,n,C[T+'t'],34);
  c+=op(e,caja(52,'S','D ∩ (A + B)',izq)+caja(204,ok?'S':'Q','(D ∩ A) + (D ∩ B)',der[0]+der[1])+fuerte(481,182,ok?'=':'≠',ok?C.St:C.Qt,34)+texto(606,124,V?'dimensión':izq===1?'punto':'puntos',C.grafito,14.5)+texto(606,276,`${der[0]} + ${der[1]}`,C.grafito,15));
  return [lamina('',c,{w:660,h:340,desc:V?'Dos ejes que suman el plano y una recta que gira':'Dos conjuntos ajenos y una parte que toma puntos de los dos'})];
 },
 lee({m,k}){return cual(m)===0?`Los puntos de ${v('D')} que están en la suma son los que están en ${v('A')} más los que están en ${v('B')}. <b>Siempre es igual</b>, muevas lo que muevas.`:k<.02||k>5.98?`Solo cuando ${v('D')} es uno de los dos ejes sale igual.`:`${v('A')} + ${v('B')} es todo el plano y tiene adentro a ${v('D')}. Pero ${v('D')} solo toca a cada eje en el cero. <b>La suma no se deja jalar</b>.`},
 meta:({m,k})=>cual(m)===1&&(k<.02||k>5.98)
});

// ---------- 11.3 El ángulo que no cierra ----------
const RIZO=x=>.16*Math.sin(2*Math.PI*x);
const angulo=escena({
 tam:[680,360],
 controles:[barra('n','Vueltas de g',-2,3,1,'Y')],
 inicio:{n:1,t:0,s:0,u:0},libre:{t:1,s:1,u:1},ajuste:{n:1,t:1,s:1,u:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1900,a:{s:1,u:.3}},{ms:2600,a:{u:1},parejo:true},{ms:2200,a:{n:0}}],
 dibuja({n,t,s,u}){
  const o=[166,176],R=104,M=16,g=x=>n*x+RIZO(x);let c='';
  c+=op(t,punto(...o,R,'none',C.linea,3)+mat(o[0],o[1]+2,'S^1',{t:25,color:C.grafito})+texto(o[0],o[1]+26,'en cada punto,',C.grafito,14.5)+texto(o[0],o[1]+44,'una manecilla',C.grafito,14.5));
  c+=veces(M,i=>{const x=i/M,p=enGrados(...o,R,90-360*x),a=90-360*g(x),q=enGrados(...p,15,a),on=s>.5&&x<=u+.001,T=on?'S':'Y';return op(fase(t,.1+i*.035,.4+i*.035),punto(...p,19,C[T+'s'],C[T],2)+linea([p,q],C[T],3.8)+punto(...p,3.2,C[T]))}).join('');
  // El ángulo f, desenrollado de 0 a 1.
  const l=356,r=640,arr=Math.max(1,n),aba=Math.min(0,n),e=Math.min(74,236/(arr-aba+.7)),mid=184+e*(arr+aba)/2,X=x=>l+(r-l)*x,Y=y=>mid-e*y;
  c+=op(s,veces(Math.ceil(arr)-Math.floor(aba)+1,i=>{const y=Math.floor(aba)+i;return linea([[l,Y(y)],[r,Y(y)]],C.linea,1.6,'none','stroke-dasharray="4 6"')+texto(l-12,Y(y)+5,cifra(y),C.grafito,15,'end')}).join('')+linea([[l,Y(arr)-16],[l,Y(aba)+16]],C.suave,1.8)+linea([[r,Y(arr)-16],[r,Y(aba)+16]],C.suave,1.8)+texto((l+r)/2,Math.min(350,Y(aba)+44),'una vuelta al círculo',C.grafito,15)+mat(l+20,Y(arr)-24,'f',{t:24,color:C.St}));
  const N=80,ps=veces(N+1,i=>i/N).filter(x=>x<=u+1e-6).map(x=>[X(x),Y(g(x))]);
  c+=op(s,linea(ps,C.S,4.8)+(ps.length?punto(...ps[0],8,C.S,C.lamina,2.2)+punto(...ps.at(-1),8,C.S,C.lamina,2.2):''));
  if(u>.98){const y0=Y(0),y1=Y(n),d=Math.abs(y1-y0);c+=op(s*fase(u,.98,1),d>16?va([r+20,y0],[r+20,y1],{T:'Q',ra:0,rb:0,g:3.4})+fuerte(r+20,(y0+y1)/2+5,'',C.Qt,16):'')+op(s*fase(u,.98,1),d>16?no(r+20,(y0+y1)/2,12):si(r+18,y0,12))}
  return [lamina('',c,{w:680,h:360,desc:'Una función del círculo al círculo, dibujada con manecillas, y su ángulo desenrollado'})];
 },
 lee({n}){const k=Math.round(n);return k===0?`Al dar la vuelta el ángulo regresa a donde empezó. Hay una ${v('f')} continua en todo el círculo con ${v('g')} = e<sup>2πi${v('f')}</sup>.`:`Al dar la vuelta el ángulo termina ${plural(Math.abs(k),'unidad','unidades')} ${k>0?'más arriba':'más abajo'}. Cerca de cada punto hay ángulo, pero <b>en todo el círculo no</b>. Lo que falta es el entero ${cifra(k)}.`},
 meta:({n})=>Math.round(n)===-2
});

return {basta,relacion,sumaLinea,angulo};
})();
const m_escenas_algebra_js=(()=>{
// Capítulos 11 a 13. Los huecos de un tetraedro, el producto tensorial de dos grupos cíclicos y un punto fijo que no sube.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,si,no,op,fase,entre,barra,veces,cifra,v}=m_dibujo_js;
const {va,ronda}=m_flechas_js;
const {escena}=m_guion_js;
const {mcd,plural}=m_escenas_comun_js;

// ---------- 11.4 Los huecos de un tetraedro ----------
const TET=[[0,1,0],...[90,210,330].map(g=>[.943*Math.cos(g*Math.PI/180),-1/3,.943*Math.sin(g*Math.PI/180)])];
const CAR=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]],ARI=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],TCAR=['X','Y','T','R'];
// Gira alrededor del eje vertical y mira un poco desde arriba. El tercer número es la cercanía.
const mira=([x,y,z],g)=>{const a=g*Math.PI/180,X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);return [X,y*.94-Z*.342,y*.342+Z*.94]};
const medio=c=>[0,1,2].map(k=>c.reduce((s,i)=>s+TET[i][k],0)/c.length),frente=(c,g)=>mira(medio(c),g)[2]>0;
const COL=[392,504,616],ren=k=>82+k*30;
const huecos=escena({
 tam:[676,372],controles:[barra('g','Girar',0,360,5,'N',x=>Math.round(x)+'°')],sueltos:['a'],
 inicio:{a:[0,0,0,0],g:20,t:0,j:0},libre:{t:1,j:1},ajuste:{a:[1,0,0,0],g:45,t:1,j:1},
 pasos:[{ms:2400,a:{t:1,j:1,g:50},ventana:{t:[0,.6],j:[.45,1]}},{ms:2100,a:{a:[0,1,0,0],g:95}},{ms:2600,a:{a:[1,1,1,0],g:165}},{ms:2600,a:{a:[1,1,1,1],g:235}}],
 zonas:({a})=>CAR.map((c,i)=>({x:14+i*78,y:318,w:70,h:42,nombre:`La cara ${c.map(k=>k+1).join('')}, ${a[i]>.5?'rellena':'vacía'}`,puesta:a[i]>.5,parche:{a:a.map((x,k)=>k===i?(x>.5?0:1):x)},ms:420})),
 dibuja({a,g,t,j}){
  const P=TET.map(p=>{const q=mira(p,g);return [168+134*q[0],186-134*q[1]]}),A=a.reduce((s,x)=>s+x,0),w=veces(4,k=>entre(A-k)),n=Math.round(A);
  const cara=(i,o)=>op(a[i]*t,`<polygon points="${CAR[i].map(k=>P[k].map(z=>Math.round(z*100)/100).join(',')).join(' ')}" fill="${C[TCAR[i]]}" opacity="${o}"/>`);
  const lado=([x,y],k,f)=>op(fase(t,k*.08,.45+k*.08),linea([P[x],P[y]],f?C.tinta:C.suave,f?4:2.4,'none',f?'stroke-linecap="round"':'stroke-dasharray="2 7" stroke-linecap="round"'));
  const adelante=ARI.map(e=>CAR.some(c=>e.every(k=>c.includes(k))&&frente(c,g)));
  let c=CAR.map((q,i)=>frente(q,g)?'':cara(i,.42)).join('')+ARI.map((e,k)=>adelante[k]?'':lado(e,k,0)).join('');
  c+=CAR.map((q,i)=>frente(q,g)?cara(i,.58):'').join('')+op(w[3]*.88,punto(168,186,42,C.Ss,C.S,2.6))+ARI.map((e,k)=>adelante[k]?lado(e,k,1):'').join('');
  c+=P.map((p,k)=>op(fase(t,k*.08,.35+k*.08),punto(...p,13,C.tinta,C.lamina,2)+fuerte(p[0],p[1]+5,k+1,C.sobre,14.5))).join('');
  c+=CAR.map((q,i)=>{const on=a[i]>.5,x=14+i*78;return op(t,rect(x,318,70,42,on?C[TCAR[i]+'s']:C.caja,on?C[TCAR[i]]:C.linea,on?2.6:1.7,11)+fuerte(x+35,345,q.map(k=>k+1).join(''),on?C[TCAR[i]+'t']:C.grafito,17))}).join('');
  // Las cuatro, seis y n dimensiones. Lo que una d manda se tacha con lo que recibe la siguiente, y lo verde sobra.
  let b=['ℝ^4','ℝ^6','ℝ^'+n].map((s,i)=>mat(COL[i],36,s,{t:27})+texto(COL[i],58,['vértices','aristas','caras'][i],C.grafito,14.5)).join('');
  b+=[0,1].map(i=>va([COL[i],29],[COL[i+1],29],{T:'X',ra:25,rb:25,g:2.2,cabeza:9})+mat((COL[i]+COL[i+1])/2,20,'d',{t:19,color:C.Xt})).join('');
  const caja=(i,k,o,verde)=>op(o,rect(COL[i]-32,ren(k),64,24,C.Ns,C.N,1.5,7))+op(o*verde,rect(COL[i]-32,ren(k),64,24,C.Ss,C.S,2.6,7));
  const manda=(i,k,o)=>op(o,va([COL[i]+32,ren(k)+12],[COL[i+1]-32,ren(k)+12],{T:'N',ra:3,rb:4,g:1.9,cabeza:8}));
  b+=veces(4,k=>caja(0,k,1,k===3?1:0)).join('')+veces(6,k=>caja(1,k,1,k<3?0:1-w[k-3])).join('')+veces(4,k=>caja(2,k+3,w[k],k===3?1:0)).join('')+veces(3,k=>manda(0,k,1)+manda(1,k+3,w[k])).join('');
  const r=Math.min(n,3);b+=[1,3-r,n-r].map((h,i)=>rect(COL[i]-48,314,96,46,h?C.Ss:C.niebla,h?C.S:'none',2.2,13)+mat(COL[i],344,`H^${i}: ${h}`,{t:22,color:h?C.St:C.grafito})).join('');
  return [lamina('',c+op(j,b),{w:676,h:372,desc:'Un tetraedro con algunas caras rellenas, y al lado las dimensiones de su complejo y de su cohomología'})];
 },
 lee({a}){const n=a.filter(x=>x>.5).length,r=Math.min(n,3),h=3-r,k=n-r;return `4 − 6 + ${n} = ${cifra(n-2)}, y también 1 − ${h} + ${k} = ${cifra(n-2)}. ${h?`${h===1?'Queda':'Quedan'} <b>${plural(h,'vuelta','vueltas')}</b> sin rellenar.`:k?'No queda ninguna vuelta, y hay <b>un hueco</b> encerrado.':'No queda ninguna vuelta ni hay huecos encerrados.'}`},
 meta:({a})=>a.filter(x=>x>.5).length===2
});

// ---------- 12.5 El producto tensorial de dos grupos cíclicos ----------
const tono=(k,d)=>k===0?0:d<3?.62:.2+.62*(k-1)/(d-2);
const tensor=escena({
 tam:[676,372],
 controles:[barra('m','m',1,9,1,'X'),barra('n','n',1,9,1,'Y')],
 inicio:{m:4,n:6,t:0,s:0},libre:{t:1,s:1},ajuste:{m:4,n:8,t:1,s:1},
 pasos:[{ms:2200,a:{t:1}},{ms:2200,a:{s:1}},{ms:2200,a:{m:6,n:6}},{ms:2200,a:{m:3,n:5}}],
 dibuja({m,n,t,s}){
  const M=Math.round(m),N=Math.round(n),d=mcd(M,N),l=Math.min(42,276/Math.max(M,N)),x0=186-M*l/2,y0=190-N*l/2,ficha=(x,y,r,k,o=1)=>op(o,punto(x,y,r,C.caja,C.S,2.2)+op(tono(k,d),punto(x,y,r-1,C.S))+fuerte(x,y+r*.36,k,tono(k,d)>.45?C.sobre:C.St,r*1.05));
  let c=veces(M*N,q=>{const i=q%M,j=Math.floor(q/M),k=i*j%d,u=fase(t,(i+j)/(M+N)*.6,(i+j)/(M+N)*.6+.4),x=x0+i*l,y=y0+j*l;return op(u,rect(x+1.5,y+1.5,l-3,l-3,C.caja,C.linea,1.4,5)+op(tono(k,d),rect(x+1.5,y+1.5,l-3,l-3,C.S,'none',0,5))+fuerte(x+l/2,y+l*.65,k,tono(k,d)>.45?C.sobre:k?C.St:C.suave,l*.44))}).join('');
  c+=op(t,veces(M,i=>fuerte(x0+(i+.5)*l,y0-9,i,C.Xt,Math.min(16,l*.5))).join('')+veces(N,j=>fuerte(x0-13,y0+(j+.65)*l,j,C.Yt,Math.min(16,l*.5))).join('')+mat(x0+M*l/2,y0-30,'a',{t:21,color:C.Xt})+mat(x0-36,y0+N*l/2+6,'b',{t:21,color:C.Yt}));
  c+=op(t,mat(508,42,`[X:ℤ/${M}] ⊗ [Y:ℤ/${N}] ≅ [S:${d>1?'ℤ/'+d:'0'}]`,{t:27}));
  c+=op(t,d>1?punto(508,140,60,'none',C.linea,2)+ronda(d,508,140,60).map((p,k)=>ficha(...p,d>6?14:17,k)).join(''):ficha(508,140,20,0));
  // Los números que cuentan como cero: los múltiplos de m y de n, y con ellos los de d.
  const X=i=>364+i*24;
  let b=linea([[X(0)-8,300],[X(12)+8,300]],C.linea,2)+veces(13,i=>i%d===0?punto(X(i),300,8.5,C.S,C.lamina,2):punto(X(i),300,4.5,C.linea)).join('')+veces(13,i=>texto(X(i),326,i,i%d===0?C.St:C.suave,13.5)).join('');
  b+=va([X(0),291],[X(M),291],{T:'X',ra:3,rb:4,c:14+M*3.4,g:2.6,cabeza:9})+va([X(0),291],[X(N),291],{T:'Y',ra:3,rb:4,c:M===N?6+N*1.4:14+N*3.4,g:2.6,cabeza:9})+texto(508,356,'en verde, lo que cuenta como cero',C.grafito,15);
  c+=op(s,b);
  return [lamina('',c,{w:676,h:372,desc:'La tabla de los productos a por b, vistos módulo el máximo común divisor'})];
 },
 lee({m,n}){const M=Math.round(m),N=Math.round(n),d=mcd(M,N);return d===1?`El máximo común divisor de ${M} y ${N} es 1. Todos los productos cuentan como cero, y <b>ℤ/${M} ⊗ ℤ/${N} = 0</b>.`:`${v('a')} ⊗ ${v('b')} es ${v('ab')}, y solo se sabe módulo <b>${d}</b>, el máximo común divisor de ${M} y ${N}. Quedan ${plural(d,'elemento','elementos')}.`},
 meta:({m,n})=>{const M=Math.round(m),N=Math.round(n);return M>3&&N>3&&mcd(M,N)===3}
});

// ---------- 13.4 Un punto fijo que no sube ----------
const RX=n=>338+n*38,ENTEROS=veces(17,i=>i-8);
const espejo=escena({
 tam:[676,372],
 controles:[barra('m','m',2,9,1,'X')],
 inicio:{m:6,t:0,w:0,f:0,s:0},libre:{t:1,w:1,f:1,s:1},ajuste:{m:4,t:1,w:1,f:1,s:1},
 pasos:[{ms:2200,a:{t:1}},{ms:2400,a:{w:1}},{ms:2000,a:{f:1}},{ms:2200,a:{s:1}}],
 dibuja({m,t,w,f,s}){
  const M=Math.round(m),h=M%2?0:M/2,mitad=n=>h>0&&((n%M)+M)%M===h,cero=n=>n%M===0,r=M>7?15:17;
  const arco=(n,c,g)=>trazo(`M${RX(-n)} 58A${n*38} ${7+n*3.6} 0 0 1 ${RX(n)} 58`,c,g);
  const bola=(x,y,n,R,T)=>punto(x,y,R,C.caja,C.suave,1.8)+T.map(([q,o])=>op(o,punto(x,y,R,C[q],C.lamina,2))).join('')+fuerte(x,y+R*.34,n,T.some(([,o])=>o>.5)?C.sobre:C.tinta,R*.98);
  let c=op(t,linea([[14,76],[662,76]],C.linea,2)+veces(8,i=>arco(i+1,C.linea,1.7)).join('')+linea([[338,8],[338,108]],C.P,2.4,'none','stroke-dasharray="7 6"'));
  c+=op(s,ENTEROS.filter(n=>n>0&&mitad(n)).map(n=>arco(n,C.T,3)).join(''));
  c+=ENTEROS.map(n=>op(fase(t,Math.abs(n)*.06,Math.abs(n)*.06+.4),bola(RX(n),76,String(n).replace('-','−'),15.5,[['S',n===0?1:cero(n)?w*.42:0],['T',mitad(n)?f*(s>.5?1:.6):0]]))).join('');
  const P=ronda(M,172,240,86);
  c+=op(w,punto(172,240,86,'none',C.linea,2)+veces(M,a=>a>0&&a<M-a?linea([P[a],P[M-a]],C.linea,2):'').join('')+linea([[172,126],[172,358]],C.P,2.4,'none','stroke-dasharray="7 6"')+P.map((p,a)=>bola(...p,a,r,[['S',a===0?1:0],['T',a===h&&h?f:0]])).join(''));
  const fila=(y,T,s1,x,o)=>op(o,rect(344,y,308,60,C[T+'s'],'none',0,14)+texto(362,y+36,s1,C.tinta,16.5,'start')+mat(632,y+39,x,{t:25,ancla:'end',color:C[T+'t']}));
  c+=fila(130,'S','no se mueven en la recta','{0}',t)+fila(200,h?'T':'S','no se mueven en la rueda',h?`{0, ${h}}`:'{0}',f);
  c+=op(s,rect(344,270,308,60,h?C.Qs:C.Ss,h?C.Q:C.S,2.4,14)+(h?no:si)(376,300,12)+fuerte(402,306,h?`el ${h} de la rueda no sube`:'todos suben',h?C.Qt:C.St,17.5,'start'));
  return [lamina('',c,{w:676,h:372,desc:'Los enteros en una recta y enrollados en una rueda, con un espejo que cambia cada número por su negativo'})];
 },
 lee({m}){const M=Math.round(m);return M%2?`Módulo ${M}, el único punto de la rueda que no se mueve es el 0, y viene del 0 de la recta. <b>Todos suben.</b>`:`En la rueda no se mueven el 0 y el ${M/2}. El ${M/2} viene de ${M/2}, de −${M/2} y de otros, y el espejo los cambia de dos en dos. <b>No sube.</b>`},
 meta:({m})=>Math.round(m)%2===1
});

return {huecos,tensor,espejo};
})();
const m_escenas_verdad_js=(()=>{
// Capítulo 12. La exponencial como lista de filas y la lógica de los abiertos.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,si,no,v,entre,cifra,lista}=m_dibujo_js;
const {va,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

// ---------- 12.1 Una tabla es una lista de filas ----------
const TZ=['X','Y','P'],fila=(z,j)=>z.slice(4*j,4*j+4).map(Math.round);
const tabla=escena({
 tam:[660,330],controles:[],sueltos:['z'],
 inicio:{z:[0,1,1,2,1,1,0,0,2,0,1,0],t:0,s:0,e:0},libre:{t:1,s:1,e:1},ajuste:{z:[0,1,1,2,0,1,0,2,2,0,1,2],t:1,s:1,e:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{s:1}},{ms:1700,a:{e:1}},{ms:1900,a:{z:()=>[0,1,1,2,0,1,1,2,2,0,1,0]}}],
 zonas:({z})=>veces(12,n=>({x:70+(n%4)*50,y:78+Math.floor(n/4)*70,w:46,h:46,nombre:`Casilla de la fila ${Math.floor(n/4)+1}, columna ${n%4+1}: color ${Math.round(z[n])+1}`,parche:{z:z.map((x,m)=>m===n?(Math.round(x)+1)%3:x)},ms:0})),
 dibuja({z,t,s,e}){
  let c=op(t,mat(168,38,'X',{t:24})+mat(22,178,'Y',{t:24})+veces(4,i=>punto(93+i*50,58,5.5,C.suave)).join('')+veces(3,j=>punto(50,101+j*70,5.5,C.suave)).join('')+mat(168,320,'X × Y → Z',{t:22}));
  c+=veces(12,n=>{const k=Math.round(z[n]),x=70+(n%4)*50,y=78+Math.floor(n/4)*70;return op(fase(t,n*.04,.4+n*.04),rect(x,y,46,46,C[TZ[k]],C.lamina,1.5,9))}).join('');
  // A la derecha, las funciones de X en Z que aparecen como filas.
  const fs=[];const de=veces(3,j=>{const f=fila(z,j).join('');let k=fs.indexOf(f);if(k<0){fs.push(f);k=fs.length-1}return k}),py=k=>171+(k-(fs.length-1)/2)*76;
  c+=op(s,rect(424,44,222,254,C.Ys,C.Y,2,34)+mat(535,30,'Z^X',{t:24,color:C.Yt}));
  c+=op(s,fs.map((f,k)=>rect(452,py(k)-27,166,54,C.caja,C.Y,2,12)+[...f].map((q,i)=>rect(463+i*37,py(k)-16,32,32,C[TZ[+q]],'none',0,7)).join('')).join(''));
  c+=op(e,veces(3,j=>va([284,101+j*70],[444,py(de[j])],{T:'S',ra:0,rb:2,g:3.4,u:fase(e,j*.15,.6+j*.15)})).join('')+mat(352,320,'Y → Z^X',{t:22,color:C.St}));
  return [lamina('',c,{w:660,h:330,desc:'Una tabla de tres por cuatro y las funciones que forman sus filas'})];
 },
 lee({z}){const d=new Set(veces(3,j=>fila(z,j).join(''))).size;return `Hay 3<sup>4</sup> = 81 funciones de ${v('X')} en ${v('Z')}, y esta tabla usa ${d===1?'<b>una sola</b>. La función de '+v('Y')+' es constante.':`${d}. `+(d<3?'Dos filas iguales llegan al mismo lugar.':'Cada fila es una distinta.')}`},
 meta:({z})=>new Set(veces(3,j=>fila(z,j).join(''))).size===1&&new Set(fila(z,0)).size>1
});

// ---------- 12.4 ¿Dónde es cierto? ----------
// Una curva hecha de tramos de coseno: sus máximos y mínimos caen exactamente en estos nodos.
const NODO=[[0,.3],[2.1,3],[4.6,1],[7.3,4],[10,-.7]];
const altura=x=>{let i=0;while(i<3&&x>NODO[i+1][0])i++;const [a,b]=[NODO[i],NODO[i+1]],s=(x-a[0])/(b[0]-a[0]);return mezcla(a[1],b[1],(1-Math.cos(Math.PI*s))/2)};
// Los puntos donde f = c, con el signo de f − c a cada lado.
function cortes(c){
 const v=[];
 for(let i=0;i<4;i++){const [a,b]=[NODO[i],NODO[i+1]];if(Math.abs(b[1]-c)<1e-9&&i<3)v.push(b[0]);else if((a[1]-c)*(b[1]-c)<0)v.push(a[0]+(b[0]-a[0])*Math.acos(1-2*(c-a[1])/(b[1]-a[1]))/Math.PI)}
 return v.sort((x,y)=>x-y);
}
const analiza=c=>{const q=cortes(c),b=[0,...q,10],sg=veces(b.length-1,i=>altura((b[i]+b[i+1])/2)>c),mas=[],menos=[];sg.forEach((s,i)=>(s?mas:menos).push([b[i],b[i+1]]));
 return {q,mas,menos,pico:q.filter((_,i)=>!sg[i]&&!sg[i+1]),valle:q.filter((_,i)=>sg[i]&&sg[i+1]),cruce:q.filter((_,i)=>sg[i]!==sg[i+1])}};
const donde=escena({
 tam:[680,388],
 controles:[barra('c','Nivel',-1,4.5,.5,'P')],
 inicio:{c:2,t:0,a:0,b:0,d:0},libre:{t:1,a:1,b:1,d:1},ajuste:{c:2,t:1,a:1,b:1,d:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1500,a:{a:1}},{ms:1600,a:{b:1}},{ms:2000,a:{c:1,d:1}}],
 dibuja({c:K,t,a,b,d}){
  const k=Math.round(K*2)/2,A=analiza(Math.abs(K-k)<.01?k:K),X=x=>136+x*52,Y=y=>172-y*30;let c='';
  c+=op(t,linea([[X(0),Y(K)],[X(10),Y(K)]],C.P,2.6,'none','stroke-dasharray="8 6"')+texto(X(0)-10,Y(K)+5,cifra(K,1),C.Pt,15.5,'end'));
  const tr=(p,q)=>linea(veces(41,i=>{const x=mezcla(p,q,i/40);return [X(x),Y(altura(x))]}),C[altura((p+q)/2)>K?'S':'T'],4.4);
  c+=op(t,[...A.mas,...A.menos].map(([p,q])=>tr(p,Math.min(q,mezcla(0,10,t)))).join('')+mat(X(10)+13,Y(-.7)+7,'f',{t:24}));
  // Las barras de abajo: dónde vale cada afirmación. Los círculos huecos son puntos que no entran.
  const barraDe=(y,T,tramos,huecos,rel)=>tramos.map(([p,q])=>linea([[X(p),y],[X(q),y]],C[T],9)).join('')+rel.map(x=>punto(X(x),y,7,C[T],C.lamina,2)).join('')+huecos.map(x=>punto(X(x),y,6.4,C.lamina,C[T],2.8)).join('');
  const fila=(y,n,T,u,x)=>op(u,linea([[X(0),y],[X(10),y]],C.linea,2)+mat(X(0)-14,y+7,n,{t:21,ancla:'end',color:C[T+'t']})+x);
  const bordes=v=>[...new Set(v.flat())].filter(x=>x>1e-9&&x<10-1e-9);
  c+=fila(246,'P','S',t,barraDe(246,'S',A.mas,bordes(A.mas),[]));
  c+=fila(284,'¬P','T',a,barraDe(284,'T',A.menos,bordes(A.menos).filter(x=>!A.pico.includes(x)),A.pico));
  const f=[...A.cruce,...A.valle];
  c+=fila(322,'P ∨ ¬P',f.length?'Q':'S',b,barraDe(322,f.length?'N':'S',[[0,10]],f,[])+f.map(x=>punto(X(x),322,6.4,C.lamina,C.Q,3.2)).join(''));
  c+=fila(360,'¬¬P','S',d,barraDe(360,'S',A.mas,bordes(A.mas).filter(x=>!A.valle.includes(x)),A.valle));
  return [lamina('',c,{w:680,h:388,desc:'Una curva con un nivel, y los lugares donde es cierta cada afirmación'})];
 },
 lee({c}){const A=analiza(Math.round(c*2)/2),f=[...A.cruce,...A.valle].length;return `${v('P')} dice «${v('f')} es mayor que ${cifra(c,1)}». ${!f?`En todos los puntos es cierta ${v('P')} o su negación.`:`Hay ${plural(f,'punto','puntos')} donde no vale ni ${v('P')} ni ¬${v('P')}, porque tan cerca como quieras pasan las dos cosas${A.valle.length?', o porque es un punto solo':''}.`}${A.valle.length?` ¬¬${v('P')} <b>recupera un punto</b> que ${v('P')} no tiene.`:''}`},
 meta:({c})=>{const A=analiza(Math.round(c*2)/2);return A.cruce.length+A.valle.length===0}
});

return {tabla,donde};
})();
const m_escenas_giraud_js=(()=>{
// Capítulos 13 y 14. El examen de Giraud, repartir en partes iguales, funtores que cuentan y cocientes por un grupo.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,ovalo}=m_dibujo_js;
const {va,obj,enGrados,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {plural,mod}=m_escenas_comun_js;

// ---------- 13.2 El examen ----------
const PROP=['límites finitos','todos los colímites','las relaciones de equivalencia son efectivas','todo epi es un cociente','los colímites se dejan jalar','una familia separante'];
const CATS=[
 {n:'conjuntos',ok:[1,1,1,1,1,1],arte:(x,y)=>[[-26,-8],[4,-20],[28,4],[-8,18],[-34,20]].map(([a,b],i)=>punto(x+a,y+b,7.5,C['XYTSR'[i]],C.lamina,2)).join('')},
 {n:'gráficas',ok:[1,1,1,1,1,1],arte:(x,y)=>va([x-34,y+18],[x,y-20],{T:'X',ra:9,rb:10,g:3})+va([x,y-20],[x+34,y+18],{T:'Y',ra:9,rb:10,g:3})+va([x-34,y+18],[x+34,y+18],{T:'T',ra:9,rb:10,g:3})+[[-34,18],[0,-20],[34,18]].map(([a,b])=>punto(x+a,y+b,7,C.N,C.lamina,2)).join('')},
 {n:'conjuntos finitos',ok:[1,0,1,1,1,1],arte:(x,y)=>mat(x,y+8,'⦃1, 2, 3⦄',{t:26})},
 {n:'grupos abelianos',ok:[1,1,1,1,0,1],arte:(x,y)=>mat(x,y+8,'ℤ ⊕ ℤ/2',{t:25})},
 {n:'espacios',ok:[1,1,0,0,0,1],arte:(x,y)=>ovalo(x-12,y,34,24,C.Xs,C.X,2.2,'stroke-dasharray="6 5"')+ovalo(x+16,y+3,32,22,C.Ys,C.Y,2.2,'stroke-dasharray="6 5" fill-opacity=".6"')},
 {n:'los abiertos de un espacio',ok:[1,1,1,0,1,1],arte:(x,y)=>mat(x,y+8,'V ⊆ U ⊆ X',{t:23})}
];
const PORQUE=[
 'Los conjuntos pasan todas las pruebas. De ellos salió la lista.','Las gráficas son pregavillas, así que forman un topos.',
 'Solo le falta la suma de una infinidad de conjuntos. Todo lo demás lo cumple.',
 'La suma de dos grupos no se deja jalar, como en la figura 11.2. Es lo único que falla.',
 'Una función continua y suprayectiva puede no ser un cociente, y un cociente deja de serlo al multiplicar por ciertos espacios.',
 'Aquí toda flecha es epi, hasta la inclusión de un abierto en otro más grande. Y esa no es un cociente.'];
const examen=escena({
 tam:[660,346],
 controles:[elige('k','Categoría',CATS.map(c=>c.n),'K')],
 inicio:{k:uno(0,6),t:0,p:0},libre:{t:1,p:1},ajuste:{k:uno(4,6),t:1,p:1},
 pasos:[{ms:2200,a:{t:1,p:1},ventana:{t:[0,.3],p:[.3,1]}},{ms:2300,a:{p:u=>u,k:()=>uno(5,6)}},{ms:2300,a:{p:u=>u,k:()=>uno(4,6)}},{ms:2300,a:{p:u=>u,k:()=>uno(1,6)}}],
 dibuja({k,t,p}){
  const K=CATS[cual(k)],bien=K.ok.every(Boolean),pal=K.n.split(' '),cor=pal.length>2?[pal.slice(0,2).join(' '),pal.slice(2).join(' ')]:[K.n];
  let c=op(t,rect(16,26,196,186,C.Ks,'none',0,20)+K.arte(114,94)+cor.map((s,i)=>texto(114,166+i*22-(cor.length-1)*6,s,C.tinta,17,'middle','font-weight="650"')).join(''));
  c+=PROP.map((n,i)=>{const y=48+i*51,u=fase(p,i*.13,i*.13+.22);return op(t,linea([[236,y+25],[648,y+25]],i<5?C.linea:'none',1.3)+texto(278,y+6,n,C.tinta,16.5,'start'))+op(u,(K.ok[i]?si:no)(250,y,13))}).join('');
  c+=op(fase(p,.82,1),rect(16,236,196,66,bien?C.Ss:C.Qs,bien?C.S:C.Q,2.4,14)+fuerte(114,276,bien?'es un topos':'no es un topos',bien?C.St:C.Qt,19));
  return [lamina('',c,{w:660,h:346,desc:`Las seis condiciones de Giraud para la categoría ${K.n}`})];
 },
 lee({k}){return PORQUE[cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 13.3 Repartir en partes iguales ----------
const dividir=escena({
 tam:[660,340],
 controles:[elige('I','I',['ℤ','ℝ/ℤ'],'N'),barra('n','n',1,6,1,'N'),barra('y','f(n)',0,12,1,'X',x=>cifra(x))],
 inicio:{I:[1,0],n:3,y:12,t:0,s:0},libre:{t:1,s:1},ajuste:{I:[1,0],n:5,y:7,t:1,s:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1900,a:{s:1}},{ms:1900,a:{y:7}},{ms:2200,a:{I:()=>[0,1],s:u=>u}}],
 dibuja({I,n,y,t,s}){
  const Z=cual(I)===0,N=Math.round(n),x=y/N,ok=!Z||Math.abs(x-Math.round(x))<1e-6,T=ok?'S':'Q';let c='';
  // La pregunta: extender f de nℤ a todo ℤ.
  const a=[62,96],b=[62,232],i=[196,96];
  c+=op(t,va(a,b,{T:'N',mono:true,g:3,ra:24,rb:22})+va(a,i,{T:'X',n:'f',g:3.4,ra:32,rb:30,t:23})+va(b,i,{T:ok?'S':'Q',n:'g',guion:true,g:3.4,ra:26,rb:28,lado:-1,t:23,u:s})+mat(a[0],a[1]+8,`${N}ℤ`,{t:26})+mat(b[0],b[1]+8,'ℤ',{t:26})+mat(i[0],i[1]+8,Z?'ℤ':'ℝ/ℤ',{t:26}));
  c+=op(s,mat(128,300,`${N} · g(1) = f(${N})`,{t:22,color:C[T+'t']}));
  if(Z){
   const X=q=>284+q*29.5,Y=196;
   c+=op(t,linea([[X(0)-8,Y],[X(12)+8,Y]],C.suave,2)+veces(13,q=>linea([[X(q),Y-7],[X(q),Y+7]],C.suave,2)+(q%2?'':texto(X(q),Y+30,q,C.grafito,15))).join('')+punto(X(y),Y,10,C.Y,C.lamina,2.4));
   const U=entre(s)*N;
   if(y>.05)c+=veces(N,j=>{const u=entre(U-j);if(u<=0)return '';const p=X(x*j),q=X(x*(j+1)),h=Math.min(74,22+(q-p)*.32);return porCamino(veces(21,k=>{const w=k/20;return [mezcla(p,q,w),Y-11-4*h*w*(1-w)]}),{T,g:3.4,u})}).join('');
   c+=op(s,punto(X(x),Y,8.5,C[T],C.lamina,2.2)+texto(X(6),266,y<.05?'el cero siempre se reparte':ok?`cada salto mide ${cifra(x)}`:'los saltos caen entre dos enteros',C[T+'t'],16.5,'middle','font-weight="650"'));
  }else{
   const o=[462,166],R=106,A=q=>90-30*q,P=(q,r=R)=>enGrados(...o,r,A(q));
   c+=punto(...o,R,'none',C.suave,2.4)+veces(12,q=>linea([P(q,R-6),P(q,R+6)],C.suave,2)).join('')+mat(o[0],o[1]-R+27,'0',{t:20})+punto(...P(y),10.5,C.Y,C.lamina,2.4);
   const U=entre(s)*N;
   if(y>.05)c+=veces(N,j=>{const u=entre(U-j);if(u<=0)return '';return porCamino(veces(25,k=>{const w=k/24;return P(x*(j+w),R+11+26*4*w*(1-w)*.55)}),{T:'S',g:3.2,u,cabeza:11})}).join('');
   c+=op(s,punto(...P(x),8.5,C.S,C.lamina,2.2)+texto(o[0],o[1]-2,'un ángulo',C.St,16,'middle','font-weight="650"')+texto(o[0],o[1]+20,'siempre se reparte',C.St,16,'middle','font-weight="650"')+texto(o[0],o[1]+R+50,`y hay ${plural(N,'manera','maneras')} de hacerlo`,C.grafito,15.5));
  }
  return [lamina('',c,{w:660,h:340,desc:'Una función definida en los múltiplos de n que se quiere extender a todos los enteros'})];
 },
 lee({I,n,y}){const N=Math.round(n),Y=Math.round(y);return cual(I)===1?`En el círculo cualquier vuelta se puede partir en ${plural(N,'parte igual','partes iguales')}. ${v('f')} <b>siempre se extiende</b>.`:Y%N===0?`Como ${Y} = ${N} × ${Y/N}, basta con ${v('g')}(1) = ${Y/N}. <b>Se extiende.</b>`:`Haría falta un entero ${v('x')} con ${N}${v('x')} = ${Y}, y no hay. <b>No se extiende.</b>`},
 meta:({I,n,y})=>cual(I)===0&&Math.round(n)===5&&Math.round(y)>0&&Math.round(y)%5===0
});

// ---------- 14.1 Funtores que cuentan ----------
const dosP=(x,y,f)=>f(x-13,y,0)+f(x+13,y,1);
const pto=T=>(x,y)=>punto(x,y,8,T?C[T]:C.caja,T?C.lamina:C.suave,2.2),R3=['X','Y','P'];
const CUENTA=[
 {n:'subconjuntos',uno:2,g1:i=>pto(i?'S':''),g2:v=>(x,y)=>dosP(x,y,(a,b,j)=>pto(v[j]?'S':'')(a,b)),en:(i,j)=>[[i,j]],quien:['lo representa','{no, sí}']},
 {n:'pintar con 3 colores',uno:3,g1:i=>pto(R3[i]),g2:v=>(x,y)=>dosP(x,y,(a,b,j)=>pto(R3[v[j]])(a,b)),en:(i,j)=>[[i,j]],quien:['lo representa el','conjunto de colores']},
 {n:'relaciones de equivalencia',uno:1,g1:()=>pto('N'),g2:v=>(x,y)=>(v?rect(x-26,y-13,52,26,C.Ts,C.T,2.2,13):'')+dosP(x,y,(a,b)=>pto('N')(a,b)),en:()=>[0,1],quien:['nadie lo','representa']},
 {n:'preórdenes',uno:1,g1:()=>pto('N'),g2:v=>(x,y)=>(v&1?va([x-22,y],[x+22,y],{T:'T',ra:9,rb:10,g:2.6,cabeza:10,c:v===3?8:0}):'')+(v&2?va([x+22,y],[x-22,y],{T:'T',ra:9,rb:10,g:2.6,cabeza:10,c:v===3?8:0}):'')+pto('N')(x-22,y)+pto('N')(x+22,y),en:()=>[0,1,2,3],quien:['nadie lo','representa']}
];
const funtores=escena({
 tam:[660,350],
 controles:[elige('k','F(n) son',CUENTA.map(c=>c.n),'Y')],
 inicio:{k:uno(0,4),t:0,s:0,q:0},libre:{t:1,s:1,q:1},ajuste:{k:uno(1,4),t:1,s:1,q:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2000,a:{s:1}},{ms:1500,a:{q:1}},{ms:2200,a:{k:()=>uno(2,4),s:u=>u}}],
 dibuja({k,t,s,q}){
  const F=CUENTA[cual(k)],m=F.uno,l=[186,104,72][m-1],x0=128,y0=94;let c='';
  c+=op(t,mat(x0+m*l/2,36,'F(1)',{t:22,color:C.Xt})+mat(52,y0+m*l/2+(m===1?-34:8),'F(1)',{t:22,color:C.Yt})+veces(m,i=>F.g1(i)(x0+(i+.5)*l,66)+F.g1(i)(m===1?52:98,y0+(i+.5)*l)).join(''));
  let n=0,mal=false;
  c+=veces(m,i=>veces(m,j=>{const e=F.en(i,j);n+=e.length;const b=e.length===1,x=x0+j*l,y=y0+i*l;if(!b)mal=true;
   return op(t,rect(x+2,y+2,l-4,l-4,s>.6?(b?C.Ss:C.Qs):C.caja,s>.6?(b?C.S:C.Q):C.linea,s>.6?2.2:1.5,10))+e.map((w,a)=>{const u=fase(s,(i*m+j+a)*.05,.5+(i*m+j+a)*.05),cx=x+l/2,cy=y+l/2+(a-(e.length-1)/2)*42;return op(u,F.g2(Array.isArray(w)?[j,i]:w)(cx,cy))}).join('')}).join('')).join('');
  c+=op(t,texto(x0+m*l/2,y0+m*l+34,'cada casilla, una pareja de F(1) × F(1)',C.grafito,15.5));
  const x=530;
  c+=op(s,mat(x,76,'F(2)',{t:23})+fuerte(x-44,126,n,mal?C.Qt:C.St,40)+fuerte(x,122,mal?'≠':'=',C.grafito,28)+fuerte(x+44,126,m*m,C.tinta,40)+texto(x-44,152,'hay',C.grafito,15)+texto(x+44,152,'tocan',C.grafito,15));
  c+=op(q,rect(x-104,184,208,96,mal?C.Qs:C.Ss,'none',0,16)+(mal?no:si)(x,208,13)+F.quien.map((w,i)=>texto(x,244+i*22,w,mal?C.Qt:C.St,16.5,'middle','font-weight="650"')).join(''));
  return [lamina('',c,{w:660,h:350,desc:`Los elementos de F(2) acomodados según sus dos restricciones, cuando F(n) son ${F.n}`})];
 },
 lee({k}){return ['Un subconjunto de un conjunto de dos elementos se conoce mirando cada elemento por separado. Por eso basta con saber cuántos hay en un punto.','Pintar dos puntos es pintar cada uno. Hay 3 × 3 = 9 maneras.','En un punto solo hay una relación de equivalencia. Pero en dos puntos hay <b>dos</b>, y las dos se ven igual en cada punto.','En dos puntos hay cuatro preórdenes: ninguno abajo del otro, uno abajo del otro, al revés, o los dos equivalentes. En cada punto <b>se ven todos iguales</b>.'][cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 14.2 Parejas de la misma órbita ----------
const orbitaPar=escena({
 tam:[680,350],
 controles:[elige('a','El grupo',['media vuelta','espejo'],'R'),barra('x','Punto x',0,360,15,'X',x=>Math.round(x)+'°')],
 inicio:{a:[1,0],x:45,t:0,q:0,r:0},libre:{t:1,q:1,r:1},ajuste:{a:[0,1],x:75,t:1,q:1,r:1},
 pasos:[{ms:1900,a:{t:1,x:75}},{ms:1900,a:{q:1,x:120}},{ms:2400,a:{r:1,x:240}},{ms:2600,a:{a:()=>[0,1],x:u=>mezcla(60,180,u)}}],
 dibuja({a,x,t,q,r}){
  const E=cual(a)===1,g=E?mod(360-x,360):mod(x+180,360),o=[100,180],R=74,P=(z,O=o,W=R)=>enGrados(...O,W,90-z),fijo=E&&(Math.abs(mod(x,180))<.01||Math.abs(mod(x,180)-180)<.01);let c='';
  c+=op(t,(E?linea([[o[0],o[1]-R-22],[o[0],o[1]+R+22]],C.P,2.4,'none','stroke-dasharray="7 6"'):punto(...o,5,C.P))+punto(...o,R,'none',C.linea,6)+linea([P(x),P(g)],C.suave,2,'none','stroke-dasharray="4 5"')+punto(...P(g),11,C.Y,C.lamina,2.4)+punto(...P(x),fijo?6.5:11,C.X,C.lamina,2.4)+mat(o[0],56,'X',{t:25}));
  const O=[272,180];
  c+=op(q,va([190,180],[218,180],{T:'X',ra:0,rb:0,g:3.4})+mat(O[0],56,'G\\X',{t:25,color:C.St})+(E?linea([[O[0],O[1]-R],[O[0],O[1]+R]],C.linea,6)+punto(O[0],O[1]-R,7,C.P,C.lamina,2)+punto(O[0],O[1]+R,7,C.P,C.lamina,2)+punto(O[0],O[1]-R*Math.cos(x*Math.PI/180),11,C.S,C.lamina,2.4):punto(...O,R*.56,'none',C.linea,6)+punto(...P(2*x,O,R*.56),11,C.S,C.lamina,2.4)));
  // El cuadrado X × X con las parejas de la misma órbita.
  const l=424,u=72,s=226,X=z=>l+z/360*s,Y=z=>u+s-z/360*s;
  c+=op(r,rect(l,u,s,s,C.caja,C.suave,1.8,4)+mat(l+s/2,56,'X × X',{t:24})+linea([[X(0),Y(0)],[X(360),Y(360)]],C.X,4.2)+(E?linea([[X(0),Y(360)],[X(360),Y(0)]],C.Y,4.2):linea([[X(0),Y(180)],[X(180),Y(360)]],C.Y,4.2)+linea([[X(180),Y(0)],[X(360),Y(180)]],C.Y,4.2)));
  if(E)c+=op(r,[[0,0],[180,180],[360,360],[0,360],[360,0]].map(([i,j])=>punto(X(i),Y(j),i===180||i===j||true?8:0,'none',C.Q,3)).join(''));
  c+=op(r,linea([[X(x),Y(0)],[X(x),Y(360)]],C.suave,1.6,'none','stroke-dasharray="4 5"')+punto(X(x),Y(E?360-x:g),9.5,C.Y,C.lamina,2.2)+punto(X(x),Y(x),fijo?5.5:9.5,C.X,C.lamina,2.2)+mat(X(x),u+s+26,'x',{t:22}));
  return [lamina('',c,{w:680,h:350,desc:'Un círculo con una simetría, su cociente y las parejas de puntos de la misma órbita'})];
 },
 lee({a,x}){const E=cual(a)===1,f=E&&Math.abs(Math.round(x)%180)<.5;return !E?`Cada punto tiene otro en su órbita, siempre distinto. Las parejas forman <b>dos curvas que no se tocan</b>, una por cada elemento del grupo.`:f?`Aquí el espejo no mueve a ${v('x')}. Las dos curvas <b>se cruzan</b>, y una sola pareja viene de dos elementos del grupo.`:`En casi todos los puntos hay dos parejas. Mueve ${v('x')} hasta donde el espejo no lo cambie.`},
 meta:({a,x})=>cual(a)===1&&Math.abs(Math.round(x)%180)<.5
});

return {examen,dividir,funtores,orbitaPar};
})();
const m_escenas_morfismos_js=(()=>{
// Capítulos 15 y 16. El ir y venir de las gavillas, los puntos y los funtores planos.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio,ovalo,punto2}=m_dibujo_js;
const {va,vuelve,obj,porCamino}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;
const {TODAS,muro,lugarDe,parte,piso}=m_escenas_cribas_js;

const red=x=>Math.round(x);

// ---------- 15.1 Jalar y empujar ----------
const FX=[2,1,2,3],GY=[2,1,3],TY=['X','Y','T'],PX=i=>64+i*112,PY=j=>92+j*140;
const vaiven=escena({
 tam:[680,392],
 controles:[elige('m','Operación',['jalar','empujar'],'R')],sueltos:['f'],
 inicio:{m:[1,0],f:[0,1,1,2],t:0,p:0},libre:{t:1,p:1},ajuste:{m:[0,1],f:[0,1,1,2],t:1,p:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1700,a:{p:1}},{ms:1900,a:{m:()=>[0,1],p:u=>fase(u,.3,1)}},{ms:1800,a:{f:()=>[0,1,1,1]}}],
 zonas:({f})=>veces(4,i=>({x:PX(i),y:168,r:26,nombre:`El punto ${i+1} de X va al ${'abc'[red(f[i])]}`,parche:{f:f.map((x,j)=>j===i?(red(x)+1)%3:x)},ms:380})),
 dibuja({m,f,t,p}){
  const J=cual(m)===0,F=f.map(red),xf=x=>{const a=Math.floor(x+1e-6),b=Math.min(2,a+1);return mezcla(PY(a),PY(b),x-a)};let c='';
  c+=op(t,linea([[24,168],[440,168]],C.linea,2)+linea([[24,262],[440,262]],C.linea,2)+mat(464,176,'X',{t:25})+mat(464,270,'Y',{t:25}));
  c+=veces(4,i=>va([PX(i),168],[xf(f[i]),262],{T:'X',ra:13,rb:14,g:3,u:fase(t,.2+i*.1,.6+i*.1)})).join('')+op(t,veces(4,i=>punto(PX(i),168,10,C.N,C.lamina,2.2)).join('')+veces(3,j=>punto(PY(j),262,10,C.N,C.lamina,2.2)).join(''));
  // Fibras de arriba hacia arriba y de abajo hacia abajo.
  const torre=(x,y,n,T,s,o)=>op(o,veces(n,k=>punto(x+(n>4?((k%4)-1.5)*19:0),y+s*(24+(n>4?Math.floor(k/4):k)*20),8.2,C[T],C.lamina,1.8)).join(''));
  if(J){
   c+=veces(3,j=>torre(PY(j),262,GY[j],TY[j],1,t)).join('')+veces(4,i=>torre(PX(i),168,GY[F[i]],TY[F[i]],-1,p)).join('');
   c+=op(t,mat(478,336,'G',{t:25}))+op(p,mat(478,108,'f^*G',{t:25,color:C.Rt}));
  }else{
   const q=veces(3,j=>veces(4,i=>i).filter(i=>F[i]===j)),n=q.map(s=>s.reduce((a,i)=>a*FX[i],1));
   c+=veces(4,i=>torre(PX(i),168,FX[i],'S',-1,t)).join('')+veces(3,j=>torre(PY(j),262,n[j],'R',1,p)+op(p,texto(PY(j),n[j]>4?262+24+Math.ceil(n[j]/4)*20+8:262+24+n[j]*20+8,q[j].length?`${q[j].map(i=>FX[i]).join(' × ')}${q[j].length>1?' = '+n[j]:''}`:'1',C.Rt,15.5,'middle','font-weight="650"'))).join('');
   c+=op(t,mat(478,108,'F',{t:25}))+op(p,mat(478,336,'f_*F',{t:25,color:C.Rt}));
  }
  c+=op(p,rect(512,186,156,58,C.Rs,'none',0,14)+mat(590,222,J?'(f^*G)_x = G_{f(x)}':'(f_*F)_y = ∏ F_x',{t:J?18.5:20,color:C.Rt}));
  return [lamina('',c,{w:680,h:392,desc:J?'Una función entre conjuntos y las fibras de abajo copiadas arriba':'Una función entre conjuntos y las fibras de arriba multiplicadas abajo'})];
 },
 lee({m,f}){const F=f.map(red);if(cual(m)===0)return `Cada punto de ${v('X')} recibe una copia de la fibra de su imagen. Quedan fibras de ${lista(F.map(j=>GY[j]))} elementos.`;const n=veces(3,j=>veces(4,i=>i).filter(i=>F[i]===j).reduce((a,i)=>a*FX[i],1));return `En cada punto de ${v('Y')} se escoge un elemento por cada punto que llega. Quedan fibras de ${lista(n)}. ${[0,1,2].some(j=>!F.includes(j))?'Donde no llega nadie hay <b>un</b> elemento, el producto vacío.':''}`},
 meta:({m,f})=>cual(m)===1&&veces(3,j=>veces(4,i=>i).filter(i=>red(f[i])===j).reduce((a,i)=>a*FX[i],1)).includes(12)
});

// ---------- 15.2 ¿Es un punto? ----------
// Cuánto da cada funtor en la flecha A, en A × A, y en el lazo que sale de pegar las puntas de A (contra lo que da pegar los resultados).
const FUN=[{n:'los vértices',a:2,p:4,l:1,c:1},{n:'las flechas',a:1,p:1,l:1,c:1},{n:'los lazos',a:0,p:0,l:1,c:0},{n:'los pedazos',a:1,p:3,l:1,c:1}];
const esPunto=escena({
 tam:[680,352],
 controles:[elige('k','El funtor cuenta',FUN.map(f=>f.n),'T')],
 inicio:{k:uno(0,4),t:0,p:0},libre:{t:1,p:1},ajuste:{k:uno(2,4),t:1,p:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1900,a:{p:1}},{ms:1700,a:{k:()=>uno(1,4)}},{ms:1900,a:{k:()=>uno(2,4)}}],
 dibuja({k,t,p}){
  const K=cual(k),F=FUN[K],ve=K===0,ar=K===1,la=K===2,pe=K===3,TP=['S','R','T'];
  const bo=(q,T,on=ve||pe)=>(on?punto(...q,14,C[T+'s'],C[T],1.8):'')+punto(...q,8,on?C[T]:C.suave,C.lamina,2),fl=(a,b,T,o={})=>va(a,b,{T:ar||pe?T:'N',color:ar||pe?'':C.suave,ra:12,rb:13,g:ar?4.4:3,...o});
  const A=(x,y,T='X')=>fl([x,y-32],[x,y+32],T)+bo([x,y-32],T)+bo([x,y+32],T);
  let c=op(t,rect(14,22,420,140,C.niebla,'none',0,16)+texto(30,46,'Multiplicar',C.grafito,15.5,'start','font-weight="650"'));
  c+=op(t,A(66,102)+mat(104,110,'×',{t:24})+A(142,102,'Y')+va([176,102],[214,102],{T:'N',color:C.tinta,ra:0,rb:0,g:3.2}));
  const q=[[270,70],[366,70],[270,134],[366,134]];
  c+=op(t,fl(q[0],q[3],TP[0])+bo(q[0],TP[0])+bo(q[3],TP[0])+bo(q[1],pe?TP[1]:TP[0])+bo(q[2],pe?TP[2]:TP[0]));
  c+=op(p,rect(14,182,420,150,C.niebla,'none',0,16)+texto(30,206,'Pegar',C.grafito,15.5,'start','font-weight="650"')+A(66,266)+trazo('M82 236Q112 266 82 296',C.P,2.6,'none','stroke-dasharray="5 5"')+texto(148,240,'se pegan',C.Pt,15,'middle')+va([186,266],[224,266],{T:'N',color:C.tinta,ra:0,rb:0,g:3.2})+vuelve([318,290],90,{r:27,R:14,T:ar||la||pe?'S':'N',color:ar||la||pe?'':C.suave,g:ar||la?4.4:3})+(la?'':'')+bo([318,290],'S'));
  // Las dos cuentas.
  const cuenta=(y,a,b,ok,o,s1,s2)=>op(o,rect(446,y,222,ok?140:140,ok?C.Ss:C.Qs,'none',0,16)+fuerte(502,y+68,a,ok?C.St:C.Qt,36)+fuerte(557,y+64,ok?'=':'≠',C.grafito,26)+fuerte(612,y+68,b,C.tinta,36)+texto(502,y+94,s1,C.grafito,14)+texto(612,y+94,s2,C.grafito,14)+(ok?si:no)(557,y+118,10));
  c+=cuenta(22,F.p,F.a*F.a,F.p===F.a*F.a,t,'en A × A',`${F.a} × ${F.a}`)+cuenta(187,F.l,F.c,F.l===F.c,p,'en el lazo','al pegar');
  return [lamina('',c,{w:680,h:352,desc:'Una flecha multiplicada por otra y una flecha con sus puntas pegadas, para probar un funtor'})];
 },
 lee({k}){return [`Contar vértices respeta los productos y los pegados. Es un <b>punto</b> del topos de las gráficas, el que solo ve vértices.`,`Contar flechas también respeta las dos cosas. Es el <b>otro punto</b>, el que solo ve flechas.`,`Al pegar las puntas de una flecha <b>aparece un lazo</b> que no venía de ningún lado. Los lazos no son un punto.`,`El producto de dos gráficas de un pedazo puede tener tres. Los pedazos <b>no respetan productos</b>, así que no son un punto.`][cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 15.3 Los puntos de un espacio ----------
// p: los puntos del espacio. s: los cerrados irreducibles, cada uno con los puntos de los que es la cerradura.
const ESP=[
 {n:'separado',p:['a','b','c'],s:[{t:'⦃a⦄',de:[0]},{t:'⦃b⦄',de:[1]},{t:'⦃c⦄',de:[2]}],d:'Tres puntos separados. Cada cerrado irreducible es un solo punto.'},
 {n:'Sierpiński',p:['a','b'],s:[{t:'⦃a⦄',de:[0]},{t:'⦃a, b⦄',de:[1]}],d:'El punto a está pegado a b, pero b no a a. La cerradura de b es todo el espacio.'},
 {n:'cofinito',p:['1','2','3'],mas:1,s:[{t:'⦃1⦄',de:[0]},{t:'⦃2⦄',de:[1]},{t:'⦃3⦄',de:[2]},{t:'X',de:[]}],d:'Una infinidad de puntos donde los cerrados son los conjuntos finitos y el total. El total es irreducible y no es la cerradura de nadie.'},
 {n:'dos indistinguibles',p:['a','b'],s:[{t:'⦃a, b⦄',de:[0,1]}],d:'Ningún abierto separa a los dos puntos. Sus cerraduras son la misma.'}];
const sobrio=escena({
 tam:[660,352],
 controles:[elige('k','El espacio X',ESP.map(e=>e.n),'X')],
 inicio:{k:uno(0,4),t:0,q:0},libre:{t:1,q:1},ajuste:{k:uno(1,4),t:1,q:1},
 pasos:[{ms:1500,a:{t:1}},{ms:2000,a:{q:1}},{ms:2000,a:{k:()=>uno(1,4),q:u=>u}},{ms:2200,a:{k:()=>uno(2,4),q:u=>u}}],
 dibuja({k,t,q}){
  const E=ESP[cual(k)],n=E.p.length+(E.mas||0),m=E.s.length+(E.mas||0),Y=(i,N)=>158+(i-(N-1)/2)*(N>4?49:56),falta=E.s.some(s=>!s.de.length),doble=E.s.some(s=>s.de.length>1);let c='';
  c+=op(t,rect(40,30,170,256,C.Xs,C.X,2.2,40)+mat(125,20,'X',{t:24,color:C.Xt})+E.p.map((s,i)=>punto(125,Y(i,n),15,C.X,C.lamina,2.4)+mat(125,Y(i,n)+6,s,{t:19,color:C.sobre})).join('')+(E.mas?texto(125,Y(n-1,n)+4,'…',C.Xt,30):''));
  c+=op(q,rect(440,30,180,256,C.Rs,C.R,2.2,40)+texto(530,18,'los puntos del topos',C.Rt,15.5,'middle','font-weight="650"'));
  let y=0;const L=[];E.s.forEach((s,i)=>{if(E.mas&&!s.de.length)y++;L.push([s,Y(y,m)]);y++});
  c+=op(q,L.map(([s,z])=>{const nuevo=!s.de.length;return punto(530,z,20,nuevo?C.P:C.caja,nuevo?C.lamina:C.R,2.4)+mat(530,z+(s.t.length>5?6:6.5),s.t,{t:s.t.length>5?15.5:18,color:nuevo?C.sobre:C.tinta})}).join('')+(E.mas?texto(530,Y(m-2,m)+4,'…',C.Rt,30):''));
  c+=L.map(([s,z])=>s.de.map(i=>va([125,Y(i,n)],[530,z],{T:'S',ra:20,rb:25,g:3.2,u:fase(q,.25+i*.12,.65+i*.12)})).join('')).join('');
  c+=op(q,juicio(60,322,doble?0:1,'puntos distintos siguen distintos',{t:15.5})+juicio(372,322,falta?0:1,'todos vienen del espacio',{t:15.5}));
  return [lamina('',c,{w:660,h:352,desc:'Los puntos de un espacio y los cerrados irreducibles que les corresponden'})];
 },
 lee({k}){return ESP[cual(k)].d+[' <b>Es sobrio.</b>',' <b>Es sobrio.</b>',' El topos le <b>agrega un punto</b>.',' El topos <b>los confunde</b>.'][cual(k)]},
 meta:({k})=>cual(k)===3
});

// ---------- 15.4 Cierto en cada punto, falso en total ----------
const ALT=[0,.5,1,2],QX=i=>74+i*78,QY=h=>250-h*84;
const localNoGlobal=escena({
 tam:[680,336],controles:[],sueltos:['h'],
 inicio:{h:[1,3,1,2],t:0,p:0,g:0},libre:{t:1,p:1,g:1},ajuste:{h:[1,3,2,1],t:1,p:1,g:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{p:1}},{ms:1500,a:{g:1}},{ms:1500,a:{h:()=>[1,3,1,0]}}],
 zonas:({h})=>veces(4,i=>({x:QX(i)-34,y:60,w:68,h:216,nombre:`f vale ${cifra(ALT[red(h[i])])} en el punto ${i+1}`,parche:{h:h.map((x,j)=>j===i?(red(x)+1)%4:x)},ms:380})),
 dibuja({h,t,p,g}){
  const a=h.map(x=>{const i=Math.floor(x+1e-6),j=Math.min(3,i+1);return mezcla(ALT[i],ALT[j],x-i)}),cero=a.some(x=>x<.02),un=a.some(x=>Math.abs(x-1)<.02);let c='';
  c+=op(t,[0,1,2].map(y=>linea([[34,QY(y)],[352,QY(y)]],y===1?C.Y:y?C.linea:C.X,y<2?2.4:1.4,'none',y===1?'stroke-dasharray="7 6"':'')+texto(22,QY(y)+5,y,y===1?C.Yt:y?C.grafito:C.Xt,16,'end')).join('')+mat(192,316,'X = ⦃1, 2, 3, 4⦄',{t:20}));
  c+=a.map((y,i)=>op(fase(t,i*.12,.5+i*.12),linea([[QX(i),QY(0)],[QX(i),QY(y)]],C.S,6)+punto(QX(i),QY(y),11,C.S,C.lamina,2.4))+op(p,(y>.02?punto(QX(i)-11,284,8,C.X,C.lamina,1.8):punto(QX(i)-11,284,6.5,'none',C.linea,2))+(Math.abs(y-1)>.02?punto(QX(i)+11,284,8,C.Y,C.lamina,1.8):punto(QX(i)+11,284,6.5,'none',C.linea,2)))).join('');
  c+=op(p,rect(390,34,276,84,C.Ss,'none',0,16)+si(414,62,11)+texto(434,67,'en cada punto',C.St,16.5,'start','font-weight="650"')+punto(414,96,7.5,C.X,C.lamina,1.6)+texto(428,101,'f ≠ 0',C.tinta,15.5,'start')+texto(488,101,'o',C.grafito,15.5)+punto(510,96,7.5,C.Y,C.lamina,1.6)+texto(524,101,'f ≠ 1',C.tinta,15.5,'start'));
  const fila=(y,T,ok,s)=>rect(390,y,276,48,ok?C[T+'s']:C.niebla,'none',0,13)+(ok?si:no)(414,y+24,11)+texto(434,y+29.5,s,ok?C[T+'t']:C.grafito,16,'start','font-weight="600"');
  c+=op(g,texto(390,152,'en todo X a la vez',C.grafito,15.5,'start')+fila(164,'X',!cero,'f es invertible')+fila(220,'Y',!un,'1 − f es invertible'));
  return [lamina('',c,{w:680,h:336,desc:'Una función en cuatro puntos, comparada con el cero y con el uno'})];
 },
 lee({h}){const a=h.map(x=>ALT[red(x)]),c=a.includes(0),u=a.includes(1);return c&&u?`${v('f')} se anula en un punto y vale 1 en otro. En cada punto ${v('f')} o 1 − ${v('f')} es invertible, pero <b>en total no lo es ninguna</b>.`:`En cada punto ${v('f')} o 1 − ${v('f')} es invertible, porque no puede valer 0 y 1 a la vez. ${!c&&!u?'Y aquí las dos lo son en total.':`Y en total todavía lo es ${c?`1 − ${v('f')}`:v('f')}.`}`},
 meta:({h})=>{const a=h.map(x=>ALT[red(x)]);return a.includes(0)&&a.includes(1)}
});

// ---------- 16.1 Un filtro en el muro ----------
const M6=[36,42,568,52],lista16=ps=>veces(16,n=>ps.includes(n)?1:0),enF=F=>TODAS.filter(n=>F[n]>.5);
const sube=F=>enF(F).every(n=>n===1||F[n>>1]>.5),comun=F=>enF(F).every(a=>enF(F).every(b=>enF(F).some(x=>parte(x,a)&&parte(x,b))));
const filtro=escena({
 tam:[640,352],controles:[],sueltos:['F'],
 inicio:{F:lista16([]),t:0,j:0},libre:{t:1,j:1},ajuste:{F:lista16([1,2,3]),t:1,j:1},
 pasos:[{ms:1700,a:{t:1,F:lista16([1])},ventana:{t:[0,.6],F:[.6,.61]}},{ms:1600,a:{F:()=>lista16([1,2,5]),j:1}},{ms:1600,a:{F:()=>lista16([1,2,3])}},{ms:1600,a:{F:()=>lista16([1,10])}}],
 zonas:({F})=>TODAS.map(n=>{const [x,y,w,h]=lugarDe(n,M6);return {x,y,w,h,nombre:`Pieza ${n}, ${F[n]>.5?'escogida':'libre'}`,puesta:F[n]>.5,parche:{F:F.map((x,m)=>m===n?(x>.5?0:1):x)},ms:0}}),
 dibuja({F,t,j}){
  const s=enF(F),a=s.length>0,b=sube(F),d=comun(F),ok=a&&b&&d,mal=ok?0:!b?1:2,hueco=n=>!b&&!(F[n]>.5)&&s.some(m=>parte(m,n));
  let c=muro(M6,F,{t,T:ok?'S':'T',extra:n=>j>.5&&hueco(n)?{T:'Q',raya:true}:null})+mat(M6[0]+M6[2]/2,28,'X',{t:24});
  if(ok&&s.length){const n=Math.max(...s),[x,y,w,h]=lugarDe(n,M6);c+=op(t,va([x+w/2,y+h+30],[x+w/2,y+h+2],{T:'S',ra:0,rb:0,g:4})+(piso(n)<3?'':''))}
  c+=op(j,juicio(48,290,a?1:0,'no es vacío')+juicio(190,290,b?1:0,'si está una, están las que la contienen')+juicio(48,326,d?1:0,'cada dos tienen adentro una en común'));
  return [lamina('',c,{w:640,h:352,desc:'Un muro de piezas con algunas escogidas y las tres condiciones de un filtro'})];
 },
 lee({F}){const s=enF(F),b=sube(F),d=comun(F);return !s.length?'No hay ninguna pieza escogida.':b&&d?`Es un <b>filtro</b> de ${plural(s.length,'pieza','piezas')}. Cada una está dentro de la anterior, y se van acercando a un lugar.`:!b?'Falta una pieza que contiene a otra que sí está. Las marcadas en naranja tendrían que entrar.':'Hay dos piezas escogidas que no tienen adentro ninguna en común. No se acercan al mismo lugar.'},
 meta:({F})=>sube(F)&&comun(F)&&enF(F).length===4
});

// ---------- 16.2 Dar un morfismo es dar una tabla ----------
const AY=r=>44+r*52,AX=c=>232+c*62;
const tablaA=v=>veces(24,n=>v[n%6]===Math.floor(n/6)||(Array.isArray(v[n%6])&&v[n%6].includes(Math.floor(n/6)))?1:0);
const cuentaC=(s,c)=>veces(4,r=>s[6*r+c]>.5?1:0).reduce((a,b)=>a+b,0);
const asigna=escena({
 tam:[640,346],controles:[],sueltos:['s'],
 inicio:{s:veces(24,()=>0),t:0,j:0},libre:{t:1,j:1},ajuste:{s:tablaA([0,0,[1,2],null,1,0]),t:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{s:tablaA([1,1,0,2,2,1])}},{ms:1600,a:{j:1}},{ms:1700,a:{s:()=>tablaA([1,[1,3],0,2,null,1])}}],
 zonas:({s})=>veces(24,n=>({x:AX(n%6),y:AY(Math.floor(n/6)),w:56,h:46,nombre:`El punto ${n%6+1} ${s[n]>.5?'está':'no está'} sobre la pieza ${Math.floor(n/6)+1}`,puesta:s[n]>.5,parche:{s:s.map((x,m)=>m===n?(x>.5?0:1):x)},ms:0})),
 dibuja({s,t,j}){
  const n=veces(6,c=>cuentaC(s,c)),pl=n.every(x=>x<2),cu=n.every(x=>x>0);let c='';
  c+=op(t,rect(20,AY(0),52,202,C.Ns,C.N,2.2,8)+mat(46,AY(0)+108,'X',{t:24})+veces(2,i=>rect(76,AY(2*i),52,98,C.Ns,C.N,2.2,8)).join('')+veces(4,r=>rect(132,AY(r),52,46,C.Ns,C.N,2.2,8)).join(''));
  c+=op(t,veces(6,k=>mat(AX(k)+28,30,`y_${k+1}`,{t:20,color:j>.5&&n[k]!==1?C.Qt:C.tinta})).join('')+veces(4,r=>linea([[186,AY(r)+23],[226,AY(r)+23]],C.linea,2,'none','stroke-dasharray="4 5"')).join(''));
  c+=veces(24,m=>{const k=m%6,on=s[m]>.5,T=j>.5&&n[k]>1?'Q':'S';return op(fase(t,.2+k*.05,.6+k*.05),rect(AX(k),AY(Math.floor(m/6)),56,46,on?C[T+'s']:C.caja,on?C[T]:C.linea,on?2.6:1.5,9)+(on?punto(AX(k)+28,AY(Math.floor(m/6))+23,9,C[T],C.lamina,2):''))}).join('');
  c+=op(j,juicio(40,284,pl?1:0,'plano: nadie está en dos piezas ajenas')+juicio(40,320,cu?1:0,'cubre: todos están en alguna')+(pl&&cu?fuerte(520,306,'es una función Y → X',C.St,16.5):''));
  return [lamina('',c,{w:640,h:346,desc:'Una tabla que dice qué puntos de Y quedan sobre cada pieza de X'})];
 },
 lee({s}){const n=veces(6,c=>cuentaC(s,c)),d=n.filter(x=>x>1).length,z=n.filter(x=>!x).length,u=veces(4,r=>s.slice(6*r,6*r+6).some(x=>x>.5)).filter(Boolean).length;return d||z?`${d?`${plural(d,'punto está','puntos están')} en dos piezas que no se tocan. `:''}${z?`${plural(z,'punto no está','puntos no están')} en ninguna. `:''}Todavía no define un morfismo.`:`Cada ${v('y')} está en una sola pieza. Esta tabla <b>define un morfismo</b>, y llega a ${plural(u,'pieza','piezas')}.`},
 meta:({s})=>veces(6,c=>cuentaC(s,c)).every(x=>x===1)&&veces(4,r=>s.slice(6*r,6*r+6).some(x=>x>.5)).every(Boolean)
});

// ---------- 16.3 Bajar por mitades ----------
const BX=40,BW=560,BY=k=>34+k*50;
const bajar=escena({
 tam:[640,366],
 controles:[elige('j','Topología',['trivial','las mitades cubren'],'P'),elige('i','El camino',['se detiene','sigue siempre'],'S')],sueltos:['c'],
 inicio:{j:[1,0],i:[1,0],c:5,t:0,q:0},libre:{t:1,q:1},ajuste:{j:[0,1],i:[1,0],c:3,t:1,q:1},
 pasos:[{ms:2200,a:{t:1}},{ms:1500,a:{q:1,c:()=>12}},{ms:1700,a:{j:()=>[0,1]}},{ms:1900,a:{i:()=>[0,1]}}],
 zonas:({c})=>veces(4,k=>veces(2<<k,m=>({x:BX+m*BW/(2<<k),y:BY(k+1),w:BW/(2<<k),h:44,nombre:`Pieza ${m+1} de ${2<<k}`,puesta:red(c)>>(3-k)===m,parche:{c:(m<<(3-k))|(red(c)&((1<<(3-k))-1))},ms:0}))).flat(),
 dibuja({j,i,c:K,t,q}){
  const c0=red(K),J=cual(j),S=cual(i),ok=J===0||S===1;let c='';
  c+=veces(5,k=>veces(1<<k,m=>{const on=c0>>(4-k)===m,w=BW/(1<<k),a=fase(t,k*.12,.3+k*.12);return op(on?a:a*.9,rect(BX+m*w+1.5,BY(k)+1,w-3,42,on?(ok?C.Ss:C.Qs):C.caja,on?(ok?C.S:C.Q):C.linea,on?2.6:1.3,k>3?5:8)+(k&&on&&w>60?texto(BX+m*w+w/2,BY(k)+28,m%2?'1':'0',ok?C.St:C.Qt,17,'middle','font-weight="650"'):''))}).join('')).join('');
  const x=BX+(c0+.5)*BW/16;
  c+=op(fase(t,.8,1),S?veces(3,m=>punto(x,BY(5)+4+m*11,2.8,C[ok?'S':'Q'])).join(''):linea([[x-12,BY(5)+3],[x+12,BY(5)+3]],C[ok?'S':'Q'],4.5));
  c+=op(t,linea([[BX,326],[BX+BW,326]],C.suave,2)+[[0,'0'],[.5,'1/2'],[2/3,'2/3'],[1,'1']].map(([u,s])=>linea([[BX+BW*u,320],[BX+BW*u,332]],u>.6&&u<.7?C.P:C.suave,u>.6&&u<.7?4:2)+texto(BX+BW*u,354,s,u>.6&&u<.7?C.Pt:C.grafito,15.5)).join(''));
  if(S&&ok)c+=op(q,punto(x,326,8,C.S,C.lamina,2.2));
  return [lamina('',c,{w:640,h:366,desc:'Un camino que en cada paso escoge una de las dos mitades de un intervalo'})];
 },
 lee({j,i,c}){const J=cual(j),S=cual(i),b=[3,2,1,0].map(k=>(red(c)>>k)&1).join('');return J===0?`El camino es 0.${b}${S?'…':''}. Con la topología trivial <b>todo camino es un punto</b>, se detenga o no.`:S?`El camino es 0.${b}… y nunca se detiene. Siempre hay una mitad más, así que <b>es un punto</b>.`:`El camino se detiene en una pieza. Como sus mitades la cubren, tendría que estar alguna de las dos. <b>No es un punto</b>.`},
 meta:({j,i,c})=>cual(j)===1&&cual(i)===1&&red(c)===10
});

return {vaiven,esPunto,sobrio,localNoGlobal,filtro,asigna,bajar};
})();
const m_escenas_esquemas_js=(()=>{
// Capítulo 7, segunda parte. La diagonal de dos rectas pegadas, la recta que se enrolla y las topologías de los esquemas.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,op,fase,mezcla,cual,elige,barra,veces,uno,v,entre,cifra,juicio}=m_dibujo_js;
const {va}=m_flechas_js;
const {escena}=m_guion_js;

// ---------- 7.5 La diagonal de dos rectas pegadas ----------
const DX=x=>260+x*78,DY=y=>192-y*78,TOPE=2.25;
const raya=(a,b,f,n=61)=>veces(n,i=>{const x=mezcla(a,b,i/(n-1));return [DX(x),DY(f(x))]});
const diagonal=escena({
 tam:[520,440],
 controles:[barra('x','Punto x',-2,2,.25,'X'),elige('r','Se pega con',['y = x','y = 1/x'],'R')],
 inicio:{x:1.5,r:uno(0,2),t:0,d:0},libre:{t:1,d:1},ajuste:{x:1.5,r:uno(0,2),t:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{d:1}},{ms:2400,a:{x:0}},{ms:3000,a:{r:()=>uno(1,2),x:u=>.75*u},ventana:{r:[0,.4],x:[.35,1]}}],
 dibuja({x,r,t,d}){
  const [a,b]=r,K=cual(r),y=K?(Math.abs(x)<1e-6?null:1/x):x,ve=y!==null&&Math.abs(y)<=TOPE+.02,hoyo=!K&&Math.abs(x)<1e-6;
  let c=op(t,rect(DX(-TOPE),DY(TOPE),2*TOPE*78,2*TOPE*78,C.papel,C.linea,1.6,10));
  c+=op(t,linea([[DX(-TOPE*t),DY(0)],[DX(TOPE*t),DY(0)]],C.X,3.2)+linea([[DX(0),DY(-TOPE*t)],[DX(0),DY(TOPE*t)]],C.Y,3.2)+mat(DX(TOPE)+16,DY(0)+7,'[X:x]',{t:25})+mat(DX(0)-16,DY(TOPE)+22,'[Y:y]',{t:25}));
  c+=op(d*a,linea(raya(-TOPE,mezcla(-TOPE,TOPE,d),z=>z),C.R,5.4)+punto(DX(0),DY(0),9.5,C.lamina,C.Q,3));
  c+=op(d*b,linea(raya(1/TOPE,TOPE,z=>1/z),C.R,5.4)+linea(raya(-TOPE,-1/TOPE,z=>1/z),C.R,5.4));
  if(ve)c+=op(d,linea([[DX(x),DY(0)],[DX(x),DY(y)],[DX(0),DY(y)]],C.suave,1.8,'none','stroke-dasharray="4 6"')+punto(DX(x),DY(0),7,C.X,C.lamina,2)+punto(DX(0),DY(y),7,C.Y,C.lamina,2)+(hoyo?punto(DX(0),DY(0),16,'none',C.Q,3):'')+punto(DX(x),DY(y),hoyo?6:9.5,hoyo?C.Q:C.R,C.lamina,2.4));
  c+=op(fase(d,.7,1),juicio(DX(0)-(K?92:104),420,K?1:0,K?'la diagonal es cerrada':'la diagonal no es cerrada',{t:18}));
  return [lamina('',c,{w:520,h:440,desc:'El producto de dos rectas, con las parejas que se pegan'})];
 },
 lee({x,r}){const q=cifra(x);return cual(r)?(x===0?`El 0 de la primera recta no está en la segunda. Es su punto del infinito, así que a la diagonal <b>no le falta nada</b>.`:`El punto ${v('x')} = ${q} de la primera recta es el punto ${v('y')} = ${cifra(1/x)} de la segunda. La pareja está en la diagonal.`)
  :x===0?`Los dos ceros son puntos distintos, así que (0, 0) no está en la diagonal. Pero hay parejas de la diagonal tan cerca como se quiera: <b>no es cerrada</b>.`:`El punto ${v('x')} = ${q} de la primera recta es el punto ${v('y')} = ${q} de la segunda. La pareja está en la diagonal.`},
 meta:({x,r})=>cual(r)===0&&x===0
});

// ---------- 7.6 La recta se enrolla ----------
const RO=44.6,TX=t=>354+t*118;
// La altura φ va de −π a π, y x = tan(φ/2). Al enrollar, los dos infinitos llegan al mismo lugar, enfrente.
const lugar=(t,f,u)=>{const e=1+.95*u;if(u<.003)return [TX(t),182-f*RO,0];const r=RO/u,z=r*(1-Math.cos(f*u));return [TX(t)-z*e*.42,182-r*Math.sin(f*u)*e+z*e*.13,(1-Math.cos(f*u))/2]};
// Lo que queda detrás se ve más claro. Lo de enfrente se dibuja encima.
const cinta=(ps,color,g,u)=>{const plano=v=>v.map(p=>[p[0],p[1]]);let s=op(mezcla(1,.4,entre(u*1.6)),linea(plano(ps),color,g)),v=[];
 if(u>.02)for(const p of [...ps,null]){if(p&&p[2]>=.5)v.push(p);else{s+=linea(plano(v),color,g);v=[]}}
 return s};
const fi=t=>Math.abs(t)<1e-9?Math.PI:2*Math.atan(1/t);
const infinito=escena({
 tam:[660,430],
 controles:[barra('t','Número t',-2,2,.25,'P'),barra('u','Enrollar',0,1,.05,'N',x=>Math.round(x*100)+' %')],
 inicio:{t:1.25,u:0,a:0,c:0},libre:{a:1,c:1},ajuste:{t:.5,u:1,a:1,c:1},
 pasos:[{ms:2300,a:{a:1,c:.8},ventana:{a:[0,.35],c:[.35,1]}},{ms:2000,a:{c:1}},{ms:3200,a:{u:1}},{ms:2600,a:{t:0}}],
 dibuja({t,u,a,c}){
  const PI=Math.PI,falta=2-2*c,cerca=Math.abs(t)<1e-6,ya=u>.995;
  // La superficie, en tiras, de atrás hacia adelante.
  let s=op(a,veces(28,i=>{const f=mezcla(-PI,PI,i/28),h=mezcla(-PI,PI,(i+1)/28),p=lugar(-2,f,u),q=lugar(2,f,u),r=lugar(2,h,u),w=lugar(-2,h,u);return {z:(p[2]+w[2])/2,d:linea([p,q,r,w].map(k=>[k[0],k[1]]),'none',0,C.Ns)}}).sort((x,y)=>x.z-y.z).map(x=>op(mezcla(.85,.42+.3*x.z,u),x.d)).join(''));
  const anillo=(z,color,g)=>cinta(veces(61,i=>lugar(z,mezcla(-PI,PI,i/60),u)),color,g,u);
  s+=op(a,[-2,-1,0,1,2].map(z=>anillo(z,C.linea,z%2?1.6:2)).join('')+cinta(veces(2,i=>lugar(i?2:-2,0,u)),C.suave,1.6,u));
  const orilla=f=>linea([lugar(-2,f,u),lugar(2,f,u)].map(k=>[k[0],k[1]]),C.P,3.4,'none',ya?'':'stroke-dasharray="9 7"');
  s+=op(a,orilla(PI)+orilla(-PI));
  const e=lugar(-2,PI,u),h=lugar(-2,-PI,u),o=lugar(2,0,u);
  s+=op(a,mat(e[0]-20,e[1]+7,'[P:∞]',{t:25})+op(1-fase(u,.6,1),mat(h[0]-20,h[1]+7,'[P:∞]',{t:25}))+op(1-fase(u,.1,.5),mat(o[0]+20,o[1]+7,'0',{t:21,color:C.grafito})));
  s+=op(a,anillo(t,C.X,3.4));
  // La curva x = 1/t, de cada lado hasta donde se ha dibujado.
  const rama=k=>cinta(veces(70,i=>{const z=mezcla(2,Math.max(falta,1e-7),(i/69)**.8);return lugar(k*z,k*fi(z),u)}),C.S,5,u);
  s+=op(entre(c*3),rama(1)+rama(-1));
  // La sombra en la recta de las t.
  const Y=404;s+=op(a,linea([[TX(-2)-14,Y],[TX(2)+14,Y]],C.linea,2)+mat(TX(2)+32,Y+7,'[P:t]',{t:24}));
  s+=op(entre(c*3),linea([[TX(-2),Y],[TX(-falta),Y]],C.S,6)+linea([[TX(falta),Y],[TX(2),Y]],C.S,6));
  if(c>.99)s+=punto(TX(0),Y,ya?6.5:7.5,ya?C.S:C.lamina,ya?C.lamina:C.Q,ya?2:3);
  if(Math.abs(t)>=falta-1e-6&&(!cerca||ya)){const p=lugar(t,fi(t),u);s+=op(entre(c*1.4-.1),linea([[p[0],p[1]],[TX(t),Y]],C.suave,1.6,'none','stroke-dasharray="4 6"')+punto(p[0],p[1],10,cerca?C.P:C.S,C.lamina,2.6)+punto(TX(t),Y,7.5,C.P,C.lamina,2.2))}
  else s+=op(a,punto(TX(t),Y,7.5,C.P,C.lamina,2.2));
  return [lamina('',s,{w:660,h:430,desc:'Una franja que se enrolla en un cilindro, con la curva de las soluciones'})];
 },
 lee({t,u}){return t===0?(u>.995?`Con ${v('t')} = 0 la solución es <b>el punto del infinito</b>. Con dos coordenadas, 0·${v('x')} = ${v('y')} tiene la solución [1 : 0].`:`Con ${v('t')} = 0 no hay solución, porque 0·${v('x')} nunca es 1. A la sombra <b>le falta un punto</b>.`):`Con ${v('t')} = ${cifra(t)} la solución es ${v('x')} = ${cifra(1/t)}.${u>.995?' La recta de arriba ya es un círculo.':''}`},
 meta:({t,u})=>t===0&&u>.995
});

// ---------- 7.7 ¿Desde qué topología cubre? ----------
const ZX=z=>40+(z+.6)*84,FAM=['dos abiertos','raíces de z','raíces de z − 1','vecindad y resto','punto y resto'],NIV=['fpqc','fppf','étale','Zariski'];
const nido=i=>[388+i*22,22+i*54,292-44*i,306-68*i];
const SITIO=[[590,252],[606,158],[628,104],[650,50],[556,366]];
const tira=(y,color,hoyos)=>{const ps=[-.6,...hoyos,3.1];return veces(ps.length-1,i=>linea([[ZX(ps[i]),y],[ZX(ps[i+1]),y]],color,5)).join('')+hoyos.map(z=>punto(ZX(z),y,6.5,C.lamina,color,2.6)).join('')};
const hoja=(f,k)=>{const de=(a,b)=>veces(41,i=>{const z=mezcla(a,b,i/40);return [ZX(z),165-k*f(z)]});return linea(de(-.6,0),C.S,5)+linea(de(0,3.1),C.S,5)+punto(ZX(0),165-k*f(0),6.5,C.lamina,C.S,2.6)};
const escalera=escena({
 tam:[700,396],
 controles:[elige('f','Familia',FAM,'S')],
 inicio:{f:uno(0,5),t:0,n:0},libre:{t:1,n:1},ajuste:{f:uno(1,5),t:1,n:1},
 pasos:[{ms:2300,a:{t:1,n:1},ventana:{t:[0,.5],n:[.45,1]}},{ms:2200,a:{f:uno(1,5)}},{ms:2200,a:{f:uno(2,5)}},{ms:2200,a:{f:uno(3,5)}}],
 dibuja({f,t,n}){
  const K=cual(f),nivel=3-K;
  let c=op(t,linea([[ZX(-.6),330],[ZX(3.1),330]],C.tinta,4)+punto(ZX(0),330,6.5,C.lamina,C.tinta,2.6)+[0,1,2,3].map(z=>texto(ZX(z),358,String(z),C.grafito,17)).join('')+mat(ZX(3.1)+4,316,'z',{t:23})+va([ZX(1.25),238],[ZX(1.25),306],{T:'N',color:C.suave,ra:0,rb:4,g:2.8,cabeza:12}));
  c+=op(t*f[0],tira(126,C.X,[0,1])+tira(192,C.Y,[0,2]));
  c+=op(t*f[1],hoja(()=>36,1)+hoja(()=>36,-1));
  c+=op(t*f[2],hoja(z=>50*Math.sqrt(Math.abs(z-1)),1)+hoja(z=>50*Math.sqrt(Math.abs(z-1)),-1)+punto(ZX(1),165,9,C.Q,C.lamina,2.4));
  c+=op(t*f[3],tira(192,C.Y,[0,1])+veces(13,i=>{const q=(i-6)/6;return punto(ZX(1+q*.3),118,6.6*(1-Math.abs(q))**.7+.8,C.T)}).join(''));
  c+=op(t*f[4],tira(192,C.Y,[0,1])+punto(ZX(1),118,8.5,C.Q,C.lamina,2.4));
  c+=op(n,NIV.map((s,i)=>{const [x,y,w,h]=nido(i),si=i<=nivel;return rect(x,y,w,h,si?C.Ss:C.papel,si?C.S:C.suave,si?3:1.8,16)+fuerte(x+18,y+33,s,si?C.St:C.grafito,19,'start')}).join('')+rect(388,344,292,42,K===4?C.Qs:C.papel,K===4?C.Q:C.suave,K===4?3:1.8,14)+fuerte(406,371,'no cubre',K===4?C.Qt:C.grafito,18,'start'));
  const p=f.reduce((q,w,k)=>[q[0]+w*SITIO[k][0],q[1]+w*SITIO[k][1]],[0,0]);
  c+=op(n,punto(p[0],p[1],15,C.Ps,C.P,2)+punto(p[0],p[1],7.5,C.P));
  return [lamina('',c,{w:700,h:396,desc:'Una familia de morfismos sobre la recta sin el cero y las topologías que la aceptan'})];
 },
 lee({f}){return ['Dos inmersiones abiertas que juntas llegan a todos los puntos. Cubren en <b>las cuatro</b>.',`${v('w')}² = ${v('z')}. Siempre hay dos raíces y la derivada 2${v('w')} nunca es 0. Cubre en la <b>étale</b> y en las más finas.`,`${v('w')}² = ${v('z')} − 1. En ${v('z')} = 1 la derivada se anula, y no es étale. Es plana y de presentación finita: cubre en la <b>fppf</b>.`,`El anillo de los gérmenes en ${v('z')} = 1 y el abierto ${v('z')} ≠ 1. Es plana, pero no de presentación finita. Solo cubre en la <b>fpqc</b>.`,`El punto ${v('z')} = 1 y el abierto ${v('z')} ≠ 1. Llegan a todos los puntos, pero el punto solo <b>no es plano</b>.`][cual(f)]},
 meta:({f})=>cual(f)===4
});

return {diagonal,infinito,escalera};
})();
const m_escenas_superficies_js=(()=>{
// Capítulo 14. Las superficies que salen al pegar los lados de un cuadrado.
const {C,lamina,texto,fuerte,rect,punto,linea,trazo,op,fase,entre,suave,cual,elige,barra,veces,uno,cifra,n2}=m_dibujo_js;
const {escena}=m_guion_js;

const {sin,cos,abs,max,min,PI}=Math,TAU=2*PI;
// Cada superficie es una función del cuadrado al espacio que respeta el pegado: (0,v) con (1,v), o con (1,1−v) si es al revés.
const voltea=(g,[x,y,z])=>{const a=g*PI/180;return [x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]};
const plana=(u,v)=>[1.9*(u-.5),1.9*(v-.5),0];
const cilindro=(u,v)=>{const a=TAU*(u-.5);return [.98*sin(a),1.7*(v-.5),.98*cos(a)]};
const mobius=(u,v)=>{const a=TAU*(u-.5),w=1.15*(v-.5),r=1+w*sin(a/2);return [r*sin(a),w*cos(a/2),r*cos(a)]};
const dona=(u,v)=>{const a=TAU*(u-.5),b=TAU*(v-.5),r=.86+.44*cos(b);return [r*sin(a),.44*sin(b),r*cos(a)]};
// La botella de Klein, con la costura en el asa. Al pasar por la boca se sigue del otro lado, con q al revés.
const botella=(p,q)=>{
 p+=.75;if(p>1){p--;q=1-q}
 const u=PI*p,v=PI/2+TAU*(q-.5),c=cos(u),s=sin(u),d=cos(v);
 const x=-2/15*c*(3*d-30*s+90*c**4*s-60*c**6*s+5*c*d*s);
 const y=-1/15*s*(3*d-3*c*c*d-48*c**4*d+48*c**6*d-60*s+5*c*d*s-5*c**3*d*s-80*c**5*d*s+80*c**7*d*s);
 return voltea(-30,[.62*(.1-x),.62*(2.1-y),.62*2/15*(3+5*c*s)*sin(v)]);
};
// La superficie de Boy, con la fórmula de Bryant y Kusner. El borde del cuadrado se pega con sus puntos opuestos.
const boy=(p,q)=>{
 const X=2*p-1,Y=2*q-1,r=max(abs(X),abs(Y)),t=Math.atan2(Y,X),pot=k=>[r**k*cos(k*t),r**k*sin(k*t)],[z3,z6,z1,z5]=[3,6,1,5].map(pot),R5=Math.sqrt(5);
 const D=[z6[0]+R5*z3[0]-1,z6[1]+R5*z3[1]],n=D[0]**2+D[1]**2,entreD=([a,b])=>[(a*D[0]+b*D[1])/n,(b*D[0]-a*D[1])/n];
 const a=-1.5*entreD([z1[0]-z5[0],z1[1]-z5[1]])[1],b=-1.5*entreD([z1[0]+z5[0],z1[1]+z5[1]])[0],c=entreD([1+z6[0],z6[1]])[1]-.5,m=a*a+b*b+c*c;
 return voltea(270,[.98*a/m,-.98*(c/m+.78),.98*b/m]);
};
const gira=f=>(u,v)=>{const [x,y,z]=f(v,u);return [y,x,z]},refleja=f=>(u,v)=>{const [x,y,z]=f(v,u);return [-x,y,z]};
const FORMA=[[plana,gira(cilindro),gira(mobius)],[cilindro,dona,refleja(botella)],[mobius,botella,boy]];
const NOMBRE=[['un cuadrado','un cilindro','una banda de Möbius'],['un cilindro','una dona','una botella de Klein'],['una banda de Möbius','una botella de Klein','un plano proyectivo']];
const X0=34,Y0=26,L=236,CX=496,CY=196,R=112;
const dos=x=>Math.round(x).toString(16).padStart(2,'0'),tinte=(a,b,k)=>'#'+[1,3,5].map(i=>{const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);return dos(x+(y-x)*k)}).join('');
// Por dónde pasea la bandera: por un lado que voltea, si lo hay. Se desvanece al llegar a la orilla y aparece del otro lado.
const paseo=(H,V,s)=>{
 if(!H&&!V)return {u:.5+.3*s,v:.5,mu:1,mv:1,o:1};
 const alto=H!==2&&(V===2||!H),z=.5+s,w=z>1?z-1:z,m=(alto?V:H)===2&&z>1?-1:1,o=Math.min(z>1?fase(w,0,.1):1,1-(alto?fase(w,.68,.77):fase(w,.8,.88)));
 return alto?{u:.5,v:w,mu:m,mv:1,o:z>1&&w>.45?1:o}:{u:w,v:.5,mu:1,mv:m,o};
};
const media=(a,b,T,o)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/d,y=(b[1]-a[1])/d,f=(s,t)=>`${(m[0]+x*s-y*t).toFixed(1)} ${(m[1]+y*s+x*t).toFixed(1)}`;return op(o,linea([a,b],C[T],5)+trazo(`M${f(12,0)}L${f(-9,12)}L${f(-9,-12)}Z`,C.lamina,2,C[T]))};
const superficie=escena({
 tam:[684,392],
 controles:[elige('h','Izquierda y derecha',['sueltos','igual','al revés'],'X'),elige('v','Arriba y abajo',['sueltos','igual','al revés'],'Y'),barra('s','Paseo',0,1,.02,'S',x=>Math.round(x*100)+' %'),barra('g','Girar',-180,180,5,'N',x=>cifra(x)+'°')],
 inicio:{h:uno(0,3),v:uno(0,3),s:0,g:-16,t:0},libre:{t:1},ajuste:{h:uno(2,3),v:uno(0,3),s:.2,g:20,t:1},
 pasos:[{ms:2000,a:{t:1}},{ms:3600,a:{h:uno(1,3),g:14,s:u=>suave((u-.5)/.5)},ventana:{h:[0,.45],g:[0,.45]}},{ms:3600,a:{h:uno(2,3),g:24,s:u=>suave((u-.5)/.5)},ventana:{h:[0,.45],g:[0,.45]}},{ms:3600,a:{h:uno(1,3),v:uno(1,3),g:8,s:u=>suave((u-.5)/.5)},ventana:{h:[0,.45],v:[0,.45],g:[0,.45]}}],
 dibuja({h,v,s,g,t}){
  const H=cual(h),V=cual(v),B=paseo(H,V,s),usa=[];h.forEach((a,i)=>v.forEach((b,j)=>{if(a*b>.004)usa.push([a*b,FORMA[i][j]])}));
  const fina=h[2]*v[2]>.004,NU=fina?30:24,NV=fina?30:16;
  const ang=g*PI/180,cg=cos(ang),sg=sin(ang),en=(a,b)=>{let x=0,y=0,z=0;for(const [w,f] of usa){const p=f(a,b);x+=w*p[0];y+=w*p[1];z+=w*p[2]}const X=x*cg+z*sg,Z=z*cg-x*sg;return [CX+R*X,CY-R*(y*.91-Z*.41),R*(y*.41+Z*.91)]};
  const n1=x=>x.toFixed(1),camino=ps=>'M'+ps.map(p=>n1(p[0])+' '+n1(p[1])).join('L'),P=veces(NU+1,i=>veces(NV+1,j=>en(i/NU,j/NV))),cosas=[],hondo=[];
  for(let i=0;i<NU;i++){hondo.push([]);for(let j=0;j<NV;j++){
   const a=P[i][j],b=P[i+1][j],c=P[i+1][j+1],d=P[i][j+1],p=[0,1,2].map(k=>c[k]-a[k]),q=[0,1,2].map(k=>d[k]-b[k]);
   const nx=p[1]*q[2]-p[2]*q[1],ny=p[2]*q[0]-p[0]*q[2],nz=p[0]*q[1]-p[1]*q[0],n=Math.hypot(nx,ny,nz)||1,T=nz<0?'X':'Y',luz=abs(.86*nz+.3*ny+.4*nx)/n,z=(a[2]+b[2]+c[2]+d[2])/4;
   hondo[i][j]=z;const f=tinte(C[T+'s'],C[T],.03+.5*(1-min(1,luz))**1.4);
   cosas.push([z,`<path d="${camino([a,b,c,d])}Z" fill="${f}" stroke="${tinte(f,C[T],.3)}" stroke-width=".8" stroke-linejoin="round"/>`]);
  }}
  // Lo que va pintado sobre la superficie se dibuja justo después del pedazo en el que cae.
  const z0=(...ps)=>max(...ps.flatMap(([a,b])=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>hondo[entre(Math.floor(a*NU+x*.3),0,NU-1)][entre(Math.floor(b*NV+y*.3),0,NV-1)])));
  const hilo=(qs,T,w,mas=.02)=>{const ps=qs.map(q=>en(...q));for(let i=1;i<ps.length;i++){cosas.push([z0(qs[i-1],qs[i])+mas,`<path d="${camino([ps[i-1],ps[i]])}" stroke="${C[T]}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`])}};
  for(const a of [0,1])hilo(veces(NV+1,j=>[a,j/NV]),'X',4);
  for(const b of [0,1])hilo(veces(NU+1,i=>[i/NU,b]),'Y',4);
  // La huella de la bandera, y la bandera.
  const k=max(1,Math.ceil(s*48)),tramos=veces(k+1,i=>paseo(H,V,s*i/k)).reduce((r,p)=>{const a=r.at(-1),q=a.at(-1);if(q&&abs(q.u-p.u)+abs(q.v-p.v)>.5)r.push([p]);else a.push(p);return r},[[]]).map(r=>r.map(p=>[p.u,p.v]));
  if(s>.01)tramos.forEach(r=>hilo(r,'S',3.2,.03));
  const pon=(a,b)=>[B.u+a*B.mu,B.v+b*B.mv],asta=.26,ancho=.17,alta=.13,M=5,tela=(i,j)=>pon(ancho*i/M,asta-alta*(j/M+.5*i/M*(1-2*j/M)));
  if(B.o>.02){
   const z=B.o<1?` opacity="${n2(B.o)}"`:'';
   for(let i=0;i<M;i++)for(let j=0;j<M;j++){const e=[tela(i,j),tela(i+1,j),tela(i+1,j+1),tela(i,j+1)];cosas.push([z0(...e)+.04,`<path d="${camino(e.map(q=>en(...q)))}Z" fill="${C.S}" stroke="${C.S}" stroke-width="1"${z}/>`])}
   for(let j=0;j<6;j++){const a=pon(0,asta*j/6),b=pon(0,asta*(j+1)/6);cosas.push([z0(a,b)+.05,`<path d="${camino([en(...a),en(...b)])}" stroke="${C.S}" stroke-width="4" stroke-linecap="round"${z}/>`])}
  }
  cosas.sort((a,b)=>a[0]-b[0]);
  // El cuadrado, con las flechas que dicen cómo se pega.
  const Q=(a,b)=>[X0+a*L,Y0+(1-b)*L],raya='stroke-dasharray="8 7"',par=(w,a,b,c,d,T)=>op(w[0],linea([a,b],C.suave,2.6,'none',raya)+linea([c,d],C.suave,2.6,'none',raya))+media(a,b,T,1-w[0])+media(c,d,T,w[1])+media(d,c,T,w[2]);
  let c=rect(X0,Y0,L,L,C.Xs,'none',0,0,'opacity=".6"')+par(h,Q(0,0),Q(0,1),Q(1,0),Q(1,1),'X')+par(v,Q(0,0),Q(1,0),Q(0,1),Q(1,1),'Y');
  if(s>.01)c+=tramos.map(r=>linea(r.map(p=>Q(...p)),C.S,3,'none','stroke-dasharray="3 7" stroke-linecap="round"')).join('');
  c+=op(B.o,linea([Q(...pon(0,0)),Q(...pon(0,asta))],C.S,4.6,'none','stroke-linecap="round"')+`<path d="${camino([tela(0,0),tela(M,0),tela(0,M)].map(q=>Q(...q)))}Z" fill="${C.S}"/>`+punto(...Q(B.u,B.v),5.5,C.S,C.lamina,2));
  c=op(t,c)+op(fase(t,.35,1),cosas.map(x=>x[1]).join(''));
  const m=X0+L/2,volt=H===2||V===2,n=!H+!V;
  c+=op(t,fuerte(m,302,NOMBRE[H][V],C.tinta,21)+texto(m,332,n?`con ${n===1?'dos':'cuatro'} lados sueltos`:'sin borde',C.grafito,16)+texto(m,358,n===2?'la bandera no da la vuelta':'la bandera regresa '+(volt?'volteada':'igual'),C.grafito,16));
  return [lamina('',c,{w:684,h:392,desc:'Un cuadrado con sus lados por pegar, y la superficie que resulta, con una bandera que la recorre'})];
 },
 lee({h,v}){const H=cual(h),V=cual(v);return !H&&!V?'Un cuadrado abierto, sin pegar. Es <b>una carta</b>, un objeto del sitio.':`Sale <b>${NOMBRE[H][V]}</b>. ${H&&V?`En cada lado pegado se juntan dos medios pedazos, y las esquinas se juntan ${H===2&&V===2?'de dos en dos':'las cuatro en un punto'}. Ahí también cabe una carta.`:'En el lado pegado cada punto junta dos medios pedazos, y también ahí cabe una carta.'}`},
 meta:({h,v})=>cual(h)>0&&cual(v)>0&&(cual(h)===2||cual(v)===2)
});

return {superficie};
})();
const m_escenas_modulos_js=(()=>{
// Capítulo 8, segunda parte. Un campo que deriva funciones y un módulo repartido en los primos.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,op,fase,cual,elige,barra,veces,uno,v,entre,cifra,lista,no}=m_dibujo_js;
const {va,enGrados}=m_flechas_js;
const {escena}=m_guion_js;
const {primos}=m_escenas_comun_js;

// ---------- 8.4 Un campo que deriva funciones ----------
const MX=x=>202+x*84,MY=y=>200-y*84,BORDE=2.24;
const CAMPOS=[['∂_x',()=>[1,0]],['−y∂_x + x∂_y',(x,y)=>[-y,x]],['x∂_x + y∂_y',(x,y)=>[x,y]]],LARGO=[.34,.23,.23];
const FUN=[['x',x=>x],['xy',(x,y)=>x*y],['x^2 + y^2',(x,y)=>x*x+y*y]];
const DERIVA=[['1','y','2x'],['−y','x^2 − y^2','0'],['x','2xy','2(x^2 + y^2)']];
const RITMO=[[()=>1,(x,y)=>y,x=>2*x],[(x,y)=>-y,(x,y)=>x*x-y*y,()=>0],[x=>x,(x,y)=>2*x*y,(x,y)=>2*(x*x+y*y)]];
const viaje=[s=>[-1.5+3*s,.7],s=>{const a=(25+300*s)*Math.PI/180;return [1.35*Math.cos(a),1.35*Math.sin(a)]},s=>[.36*Math.exp(1.5*s),.29*Math.exp(1.5*s)]];
const dentro=ps=>ps.filter(([x,y])=>Math.abs(x)<=BORDE&&Math.abs(y)<=BORDE).map(([x,y])=>[MX(x),MY(y)]);
const nivel=[c=>[[[c,-BORDE],[c,BORDE]]],c=>Math.abs(c)<.02?[[[-BORDE,0],[BORDE,0]],[[0,-BORDE],[0,BORDE]]]:[1,-1].map(k=>veces(45,i=>{const x=k*Math.abs(c)/BORDE*Math.pow(BORDE*BORDE/Math.abs(c),i/44);return [x,c/x]})),c=>[veces(73,i=>{const a=i*Math.PI/36,r=Math.sqrt(Math.max(0,c));return [r*Math.cos(a),r*Math.sin(a)]})]];
const CORTES=[[-2,-1.5,-1,-.5,0,.5,1,1.5,2],[-3,-1.8,-.9,-.3,0,.3,.9,1.8,3],[.25,1,2.25,4]];
const derivada=escena({
 tam:[640,404],
 controles:[elige('k','Campo',['trasladar','girar','estirar'],'X'),elige('h','Función',['x','xy','x² + y²'],'S'),barra('s','Tiempo',0,1,.05,'P',x=>Math.round(x*100)+' %')],
 inicio:{k:uno(2,3),h:uno(2,3),s:0,a:0,b:0},libre:{a:1,b:1},ajuste:{k:uno(2,3),h:uno(2,3),s:.55,a:1,b:1},
 pasos:[{ms:1700,a:{a:1}},{ms:1900,a:{b:1}},{ms:3000,a:{s:1}},{ms:3900,a:{k:uno(1,3),s:u=>u<.2?1-fase(u,0,.2):fase(u,.24,1)},ventana:{k:[0,.2]}}],
 dibuja({k,h,s,a,b}){
  const K=cual(k),H=cual(h),p=viaje[K](s);
  let c=rect(MX(-BORDE),MY(BORDE),2*BORDE*84,2*BORDE*84,C.papel,C.linea,1.6,12);
  c+=op(b,h.map((w,i)=>op(w*.75,CORTES[i].map(z=>nivel[i](z).map(q=>linea(dentro(q),C.S,1.7)).join('')).join(''))).join(''));
  c+=op(b,nivel[H](FUN[H][1](...p)).map(q=>linea(dentro(q),C.S,5)).join(''));
  c+=veces(49,i=>{const x=(i%7-3)*.68,y=(Math.floor(i/7)-3)*.68,d=k.reduce((q,w,j)=>{const r=CAMPOS[j][1](x,y);return [q[0]+w*r[0]*LARGO[j],q[1]+w*r[1]*LARGO[j]]},[0,0]),l=Math.hypot(...d),u=fase(a,i/90,i/90+.45);
   return l<.03?op(u,punto(MX(x),MY(y),2.6,C.X)):op(u,va([MX(x-d[0]/2),MY(y-d[1]/2)],[MX(x+d[0]/2),MY(y+d[1]/2)],{T:'X',ra:0,rb:0,g:2.3,cabeza:7.5}))}).join('');
  c+=op(b,linea(dentro(veces(41,i=>viaje[K](s*i/40))),C.P,2.6,'none','stroke-dasharray="3 6"')+punto(MX(p[0]),MY(p[1]),10,C.P,C.lamina,2.6));
  const caja=(y,T,x,t)=>rect(408,y,222,78,C[T+'s'],'none',0,14)+mat(519,y+30,x,{t:21})+mat(519,y+62,t,{t:22,color:C[T+'t']});
  c+=op(a,caja(40,'X','[X:D] =',CAMPOS[K][0]))+op(b,caja(150,'S','[S:f] =',FUN[H][0])+caja(260,'P','[X:D]([S:f]) =',DERIVA[K][H]));
  return [lamina('',c,{w:640,h:404,desc:'Un campo de vectores, las curvas de nivel de una función y un punto que sigue las flechas'})];
 },
 lee({k,h,s}){const K=cual(k),H=cual(h),p=viaje[K](s),r=RITMO[K][H](...p),q=FUN[H][1](...p);return K===1&&H===2?`El punto gira sin salir de su círculo. ${v('f')} vale siempre ${cifra(q)}, y <b>D(f) = 0</b>.`:`En el punto (${cifra(p[0])}, ${cifra(p[1])}), ${v('f')} vale ${cifra(q)} y cambia a razón de <b>${cifra(r)}</b>. Eso vale ahí ${v('D')}(${v('f')}).`},
 meta:({k,h})=>cual(k)===1&&cual(h)===2
});

// ---------- 8.5 Un módulo repartido en los primos ----------
const PR=[2,3,5,7,11,13],MOD=[12,60,36],cx=i=>76+i*98;
const queda=(m,n)=>primos(m).filter(([p])=>n%p).reduce((q,[p,e])=>q*p**e,1);
const columnas=escena({
 tam:[640,316],
 controles:[elige('m','Módulo M',MOD.map(x=>'ℤ/'+x),'X'),barra('n','Abierto D(n), n',1,30,1,'Q')],
 inicio:{m:uno(1,3),n:1,q:[0,0,0,0,0,0],t:0},libre:{t:1,q:[0,0,0,0,0,0]},ajuste:{m:uno(1,3),n:2,t:1,q:[0,0,0,0,0,0]},
 pasos:[{ms:1900,a:{t:1}},{ms:1900,a:{q:[1,0,0,0,0,0],n:u=>u<1?1:2}},{ms:1900,a:{q:[1,1,0,0,0,0],n:u=>u<1?1:6}},{ms:2100,a:{q:[0,0,0,1,0,0],n:u=>u<1?1:7}}],
 dibuja({m,n,q,t}){
  const N=Math.round(n),M=MOD[cual(m)],fuera=PR.map((p,i)=>Math.max(q[i],N%p===0?1:0)),nada=queda(M,PR.reduce((r,p,i)=>fuera[i]>.5?r*p:r,1));
  let c=linea([[24,214],[616,214]],C.tinta,2.6);
  c+=PR.map((p,i)=>{const f=fuera[i],u=fase(t,i*.07,i*.07+.5),x=cx(i),e=primos(M).find(z=>z[0]===p)?.[1]||0;
   return op(u*(1-.86*f),veces(e,j=>rect(x-34,162-j*50+f*14,68,44,C.Xs,C.X,2.6,9)).join('')+(e?mat(x,162-e*50+34+f*14,'[X:ℤ/'+p**e+']',{t:23}):''))+punto(x,214,8.5,f>.5?C.lamina:C.S,f>.5?C.Q:C.lamina,f>.5?2.8:2.2)+op(f,linea([[x-15,229],[x+15,199]],C.Q,3.4))+mat(x,248,`(${p})`,{t:21,color:f>.5?C.Qt:C.tinta})}).join('');
  c+=op(t,mat(320,38,`M = ℤ/${M}`,{t:27}))+op(t,rect(176,264,288,44,nada>1?C.Ss:C.Ns,'none',0,13)+mat(320,294,`D(${fuera.some((f,i)=>f>.5&&N%PR[i])?PR.reduce((r,p,i)=>fuera[i]>.5?r*p:r,1):N}) ↦ ${nada>1?'[S:ℤ/'+nada+']':'0'}`,{t:25}));
  return [lamina('',c,{w:640,h:316,desc:'Un módulo finito sobre los enteros, repartido en columnas encima de los primos'})];
 },
 lee({m,n}){const N=Math.round(n),M=MOD[cual(m)],k=queda(M,N),f=primos(M).filter(([p])=>N%p===0).map(([p])=>p);return N===1?`${v('D')}(1) es todo. Ve el módulo completo, con sus ${M} elementos.`:f.length?`En ${v('D')}(${N}) ya se puede dividir entre ${lista(f.map(String))}. ${k>1?`Queda <b>ℤ/${k}</b>`:'No queda <b>nada</b>'}.`:`En ${v('D')}(${N}) no se perdió nada, porque ${N} no comparte primos con ${M}. Queda <b>ℤ/${k}</b>.`},
 meta:({m,n})=>cual(m)===1&&queda(60,Math.round(n))===4
});

// ---------- 9.4 ¿Baja la función? ----------
const AR=[158,112],AB=[158,314],CU=[468,192],POT=['','','²','³','⁴','⁵'];
const desciende=escena({
 tam:[640,398],
 controles:[barra('g','Vuelta de z',0,360,15,'P',x=>Math.round(x)+'°'),barra('n','Potencia n',1,5,1,'X')],
 inicio:{g:30,n:1,t:0,d:0},libre:{t:1,d:1},ajuste:{g:75,n:1,t:1,d:1},
 pasos:[{ms:2900,a:{t:1,g:135},ventana:{t:[0,.35],g:[.4,1]}},{ms:2000,a:{d:1}},{ms:2400,a:{n:2}},{ms:4200,a:{g:u=>(135+360*u)%360},parejo:true}],
 dibuja({g,n,t,d}){
  const a=g/2,w=enGrados(...AR,86,a),m=enGrados(...AR,86,a+180),z=enGrados(...AB,58,g),par=Math.abs(n-2*Math.round(n/2))<.02,R=122;
  let c=op(t,punto(...AR,86,'none',C.suave,2.6)+punto(...AB,58,'none',C.suave,2.6)+linea([m,w],C.linea,1.8,'none','stroke-dasharray="4 6"')+va([158,206],[158,248],{T:'N',color:C.tinta,ra:0,rb:2,g:3,n:'z = w^2',t:22,lado:-1})+punto(...z,10.5,C.P,C.lamina,2.6)+punto(...w,10.5,C.X,C.lamina,2.6)+punto(...m,10.5,C.Y,C.lamina,2.6));
  const fuera=(o,r,k)=>enGrados(o[0],o[1],r,k),pon=(p,s)=>mat(p[0],p[1]+7,s,{t:24});
  c+=op(t,pon(fuera(AR,60,a-19),'[X:w]')+pon(fuera(AR,56,a+159),'[Y:−w]')+pon(fuera(AB,35,g),'[P:z]'));
  const u=enGrados(...CU,R,a*n),v2=enGrados(...CU,R,(a+180)*n),mano=(p,T)=>va(CU,p,{T,ra:0,rb:7,g:5.4,cabeza:17});
  c+=op(d,punto(...CU,R,C.papel,C.linea,2)+punto(...CU,5,C.tinta)+(par?mano(u,'S')+punto(...u,9.5,C.X,C.lamina,2.4)+punto(u[0],u[1],4.4,C.Y):mano(v2,'Y')+mano(u,'X')));
  const N=Math.round(n),e=N>1?`^${N}`:'';
  c+=op(d,mat(CU[0],36,N>1?`[X:w${e}]   y   [Y:(−w)${e}]`:'[X:w]   y   [Y:−w]',{t:25})+rect(CU[0]-96,344,192,42,par?C.Ss:C.Qs,'none',0,14)+fuerte(CU[0],371,par?'sí baja':'no baja',par?C.St:C.Qt,20));
  return [lamina('',c,{w:640,h:398,desc:'Un círculo que cubre dos veces a otro, y los valores de una potencia en los dos puntos de arriba'})];
 },
 lee({n}){const N=Math.round(n);return N%2?`${v('w')}${POT[N]} vale lo contrario en ${v('w')} y en −${v('w')}. No hay un valor para ponerle a ${v('z')}: <b>no baja</b>.`:`${v('w')}${POT[N]} vale lo mismo en ${v('w')} y en −${v('w')}. Viene de abajo: es <b>${v('z')}${POT[N/2]}</b>.`},
 meta:({n})=>Math.round(n)===4
});

return {derivada,columnas,desciende};
})();
const m_escenas_puentes_js=(()=>{
// Capítulo 17. Jalar abiertos, la sombra de una proyección y la categoría coma.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,si,no,v,entre,cifra,lista,juicio}=m_dibujo_js;
const {va,obj}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x);

// ---------- 17.1 La imagen inversa de un abierto ----------
const ND=[[0,.12],[.22,.86],[.46,.3],[.74,.95],[1,.06]];
const alt=x=>{let i=0;while(i<3&&x>ND[i+1][0])i++;const [a,b]=[ND[i],ND[i+1]];return mezcla(a[1],b[1],(1-Math.cos(Math.PI*(x-a[0])/(b[0]-a[0])))/2)};
const N=600;
function jalado(a,b){const s=[];let en=false;for(let i=0;i<=N;i++){const x=i/N,d=alt(x)>a&&alt(x)<b;if(d&&!en)s.push([x,x]);if(d)s.at(-1)[1]=x;en=d}return s}
const x0=112,XW=420,y0=262,YH=214,XX=x=>x0+XW*x,YY=y=>y0-YH*y;
const jalaAbierto=escena({
 tam:[640,392],
 controles:[barra('c','Centro de V',.1,.9,.05,'P',x=>cifra(x)),barra('a','Ancho de V',.1,.6,.05,'P',x=>cifra(x))],
 inicio:{c:.6,a:.3,t:0,p:0,d:0},libre:{t:1,p:1,d:1},ajuste:{c:.6,a:.3,t:1,p:1,d:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1900,a:{p:1}},{ms:1900,a:{d:1}},{ms:2200,a:{c:.35}}],
 dibuja({c:K,a,t,p,d}){
  const lo=Math.max(0,K-a/2),hi=Math.min(1,K+a/2),q=(hi-lo)*.17,m=(lo+hi)/2,A=[lo,m+q],B=[m-q,hi];let c='';
  c+=op(t,linea([[x0,y0],[x0+XW,y0]],C.suave,2)+linea([[x0,y0],[x0,y0-YH]],C.suave,2)+mat(x0+XW+20,y0+7,'X',{t:24})+mat(x0-4,y0-YH-14,'Y',{t:24}));
  c+=op(t,rect(x0,YY(hi),XW,YY(lo)-YY(hi),C.Ps,'none',0,0,`opacity="${n2(.75-.35*d)}"`)+linea([[x0,YY(lo)],[x0,YY(hi)]],C.P,9)+mat(x0-28,YY(m)+8,'V',{t:24,color:C.Pt}));
  if(d>.01)c+=op(d,linea([[x0-10,YY(A[0])],[x0-10,YY(A[1])]],C.X,6)+linea([[x0+10,YY(B[0])],[x0+10,YY(B[1])]],C.Y,6));
  const curva=veces(121,i=>i/120).filter(x=>x<=entre(t*1.3)).map(x=>[XX(x),YY(alt(x))]);
  c+=linea(curva,C.N,3.4)+op(t,mat(XX(.86),YY(.78),'f',{t:25}));
  const S=jalado(lo,hi),tramo=(s,y,T,g)=>s.map(([u,w])=>linea([[XX(u),y],[XX(w),y]],C[T],g)).join('');
  c+=op(p,S.map(([u,w])=>linea(veces(25,i=>{const x=mezcla(u,w,i/24);return [XX(x),YY(alt(x))]}),C.P,6)).join('')+S.flat().map(x=>linea([[XX(x),YY(alt(x))],[XX(x),y0+30]],C.P,1.3,'none','stroke-dasharray="3 5"')).join('')+tramo(S,y0+30,'P',10)+mat(x0-14,y0+38,'f^{-1}(V)',{t:20,ancla:'end',color:C.Pt}));
  c+=op(d,tramo(jalado(...A),y0+64,'X',8)+tramo(jalado(...B),y0+88,'Y',8)+mat(x0-14,y0+71,'f^{-1}(V_1)',{t:18.5,ancla:'end',color:C.Xt})+mat(x0-14,y0+97,'f^{-1}(V_2)',{t:18.5,ancla:'end',color:C.Yt}));
  return [lamina('',c,{w:640,h:392,desc:'La gráfica de una función continua, un abierto del eje vertical y su imagen inversa en el horizontal'})];
 },
 lee({c,a}){const n=jalado(Math.max(0,c-a/2),Math.min(1,c+a/2)).length;return `La imagen inversa tiene ${plural(n,'pedazo','pedazos')}. ${v('V')} está cubierto por ${v('V')}<sub>1</sub> y ${v('V')}<sub>2</sub>, y sus imágenes inversas <b>cubren</b> a la de ${v('V')}.`},
 meta:({c,a})=>jalado(Math.max(0,c-a/2),Math.min(1,c+a/2)).length===2
});

// ---------- 17.2 Sombras ----------
const LS=150,SX=u=>70+u*42;
const sombra=escena({
 tam:[660,352],
 controles:[barra('u','Mover U',0,8,1,'X'),barra('w','Mover W',0,8,1,'Y'),elige('h','W está en',['la misma hoja','la otra hoja'],'Y')],
 inicio:{u:1,w:6,h:[0,1],t:0,s:0,k:0},libre:{t:1,s:1,k:1},ajuste:{u:0,w:3,h:[1,0],t:1,s:1,k:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{s:1}},{ms:1900,a:{k:1}},{ms:1900,a:{w:3}}],
 dibuja({u,w,h,t,s,k}){
  const H=h[1],yA=86,yB=mezcla(86,176,H),Y=296,U=[SX(u),SX(u)+LS],W=[SX(w),SX(w)+LS],com=[Math.max(U[0],W[0]),Math.min(U[1],W[1])],hay=com[1]>com[0]+1,mw=(W[0]+W[1])/2,cerca=U.find(x=>Math.abs(mw-x)<24),lw=cerca===undefined?mw:cerca+24;let c='';
  c+=op(t,linea([[40,86],[600,86]],C.linea,3)+linea([[40,176],[600,176]],C.linea,3)+linea([[40,Y],[600,Y]],C.suave,3)+mat(626,140,'X',{t:24})+mat(626,Y+8,'Y',{t:24})+va([626,164],[626,Y-20],{T:'X',ra:0,rb:0,g:3,n:'f',t:21}));
  c+=op(t,linea([[U[0],yA-(H<.5&&hay?6:0)],[U[1],yA-(H<.5&&hay?6:0)]],C.X,11)+mat((U[0]+U[1])/2,yA-22,'U',{t:23,color:C.Xt})+linea([[W[0],yB+(H<.5&&hay?6:0)],[W[1],yB+(H<.5&&hay?6:0)]],C.Y,11)+mat(lw,yB+(H<.5?36:-20),'W',{t:23,color:C.Yt}));
  c+=op(s,[[U,yA,'X',-7],[W,yB,'Y',7]].map(([q,y,T,d])=>q.map(x=>linea([[x,y+8],[x,Y+d]],C[T],1.3,'none','stroke-dasharray="3 5"')).join('')+linea([[q[0],Y+d],[q[1],Y+d]],C[T],9)).join('')+(hay?rect(com[0],Y-17,com[1]-com[0],34,'none',C.R,3,8)+texto((com[0]+com[1])/2,Y+40,'las sombras se enciman',C.Rt,15.5,'middle','font-weight="650"'):texto(320,Y+40,'las sombras no se tocan',C.grafito,15.5)));
  // Una cubierta de la sombra de U, y cómo sube.
  const m=(U[0]+U[1])/2,P=[[U[0],m+16],[m-16,U[1]]];
  c+=op(k,P.map(([a,b],i)=>[yA-(H<.5&&hay?6:0)+13+i*7,Y-20-i*7].map(y=>linea([[a+2,y],[b-2,y]],C[i?'T':'S'],4)).join('')).join(''));
  return [lamina('',c,{w:660,h:352,desc:'Dos hojas sobre una recta, dos abiertos en ellas y sus sombras'})];
 },
 lee({u,w,h}){const m=cual(h)===0,hay=Math.abs(red(u)-red(w))*42<LS;return `Lo que cubre a la sombra de ${v('U')} sube y cubre a ${v('U')}. ${hay?m?`${v('U')} y ${v('W')} se enciman igual que sus sombras.`:`Pero las sombras se enciman y ${v('U')} y ${v('W')} no. <b>${v('f')} no conserva intersecciones.</b>`:'Las sombras no se tocan.'}`},
 meta:({u,w,h})=>cual(h)===1&&Math.abs(red(u)-red(w))*42<LS
});

// ---------- 17.2 Funtores continuos: engordar un abierto ----------
const EX=u=>98+u*51.6;
// Los pedazos de la cubierta. Con dos pedazos separados, el de en medio desaparece.
const PEDAZOS=m=>[[1.2,mezcla(3.6,3.9,m),'X'],[3.1,6,'T'],[mezcla(5.5,5.5,m),8.2,'Y']];
const engorda=escena({
 tam:[684,384],
 controles:[barra('e','Cuánto engorda',0,1.4,.05,'S',x=>'ε = '+cifra(x)),barra('y','El punto y',.3,9.1,.1,'P',x=>cifra(x,1)),elige('m','La cubierta',['tres pedazos que se enciman','dos pedazos separados'],'N')],
 inicio:{e:0,y:4.5,m:[1,0],t:0,g:0,c:0},libre:{t:1,g:1,c:1},ajuste:{e:1.15,y:4.55,m:[1,0],t:1,g:1,c:1},
 pasos:[{ms:1900,a:{t:1}},{ms:2200,a:{g:1,e:.6},ventana:{e:[.35,1],g:[0,.4]}},{ms:2400,a:{e:1.15,y:4.55,c:1},ventana:{e:[0,.6],y:[0,.6],c:[.6,1]}},{ms:2600,a:{m:[0,1],y:4.7}}],
 dibuja({e,y,m,t,g,c}){
  const M=m[1],P=PEDAZOS(M),vive=[1,1-fase(M,0,.7),1],nom=['U_1','U_2',M>.5?'U_2':'U_3'],alto=[56,84,112],bajo=[210,238,266];let s='';
  const den=P.map(([a,b],i)=>vive[i]>.5&&y>a-e&&y<b+e),en=(a,b)=>y>a-e&&y<b+e;
  // Arriba, la cubierta. Las partes que se enciman van en azul marino.
  s+=op(t,linea([[EX(0),140],[EX(10),140]],C.suave,2.4)+P.map(([a,b,T],i)=>op(vive[i],linea([[EX(a),alto[i]],[EX(b),alto[i]]],C[T],13)+mat(EX(a)-20,alto[i]+7,nom[i],{t:20,color:C[T+'t']}))).join(''));
  s+=op(t*vive[1],[[0,1],[1,2]].map(([i,j])=>{const a=EX(P[j][0]),b=EX(P[i][1]);return rect(a,alto[i]-10,b-a,alto[j]-alto[i]+20,C.Rs,C.R,1.6,5,'fill-opacity=".45"')}).join('')+P.map(([a,b,T],i)=>linea([[EX(a),alto[i]],[EX(b),alto[i]]],C[T],13)).join(''));
  // Abajo, los pedazos gordos: lo claro es lo que se agrega.
  s+=op(g,va([656,104],[656,238],{T:'Z',ra:0,rb:0,g:3})+mat(636,178,'ρ',{t:24,color:C.Zt}));
  s+=op(g*fase(c,0,.5),linea([[EX(y),190],[EX(y),294]],C.Pt,2,'none','stroke-dasharray="3 5"'));
  s+=op(g,linea([[EX(0),294],[EX(10),294]],C.suave,2.4)+P.map(([a,b,T],i)=>op(vive[i],rect(EX(a-e),bajo[i]-6.5,EX(b+e)-EX(a-e),13,C[T+'s'],C[T],1.6,3)+linea([[EX(a),bajo[i]],[EX(b),bajo[i]]],C[T],13)+mat(EX(a-e)-32,bajo[i]+7,'ρ('+nom[i]+')',{t:18,color:C[T+'t'],halo:true}))).join('')+op(fase(e,.25,.5),mat(EX(P[0][1]+e/2),bajo[0]-13,'ε',{t:18,color:C.Xt,halo:true})));
  // El punto y, y la cadena que une los pedazos en los que está.
  const k=[0,1,2].filter(i=>den[i]),cad=vive[1]>.5&&k.length>1&&k.slice(1).every((j,n)=>j-k[n]===1),rota=k.length>1&&!cad;
  s+=op(g*fase(c,0,.5),punto(EX(y),294,6.5,C.P,C.lamina,2)+mat(EX(y),318,'y',{t:21,color:C.Pt}));
  if(k.length>1)s+=op(g*fase(c,.3,1),linea([[EX(y),bajo[k[0]]],[EX(y),bajo[k.at(-1)]]],rota?C.Q:C.S,5,'none',rota?'stroke-dasharray="7 7"':''));
  s+=op(g*fase(c,.2,.8),k.map(i=>punto(EX(y),bajo[i],8,C.lamina,rota?C.Q:C.S,3.4)).join(''));
  const hueco=P[2][0]-P[0][1],bien=vive[1]>.5||2*e<=hueco+1e-6;
  s+=op(g,juicio(56,356,1,'los gordos cubren',{t:17})+op(fase(c,0,.6),juicio(330,356,bien?1:0,bien?'todo encuentro tiene su cadena':'hay encuentros sin cadena',{t:17})));
  return [lamina('',s,{w:684,h:384,desc:'Una cubierta de un intervalo, y la misma cubierta después de engordar cada pedazo'})];
 },
 lee({e,y,m}){
  const M=cual(m),P=PEDAZOS(M),n=[1,2,M?2:3],k=[0,1,2].filter(i=>(i!==1||!M)&&y>P[i][0]-e&&y<P[i][1]+e),N=k.map(i=>`${v('ρ')}(${v('U')}<sub>${n[i]}</sub>)`);
  if(!k.length)return `${v('y')} no está en ninguno de los pedazos gordos.`;
  if(k.length===1)return `${v('y')} solo está en ${N[0]}.`;
  return `${v('y')} está en ${lista(N)}. ${M?'Ningún pedazo de la cubierta los une: <b>es un encuentro sin cadena</b>.':'Una cadena de pedazos que se enciman une a cualesquiera dos.'}`},
 meta:({e,m})=>cual(m)===1&&e>.68&&e<=.8+1e-6
});

// ---------- 17.4 La categoría coma ----------
const GXC=c=>150+c*62,GYD=d=>300-d*46;
const ajusta=(r,c,d)=>r.map((x,i)=>i===c?d:i>c?Math.max(red(x),d):Math.min(red(x),d));
const escalonada=escena({
 tam:[640,392],controles:[],sueltos:['r'],
 inicio:{r:[0,2,2,3,5,5],t:0,p:0,i:0},libre:{t:1,p:1,i:1},ajuste:{r:[1,1,2,2,3,4],t:1,p:1,i:1},
 pasos:[{ms:1900,a:{t:1}},{ms:1900,a:{p:1}},{ms:1700,a:{i:1}},{ms:1900,a:{r:()=>[0,0,1,3,3,4]}}],
 zonas:({r})=>veces(36,n=>{const c=n%6,d=Math.floor(n/6);return {x:GXC(c)-29,y:GYD(d)-21,w:58,h:42,nombre:`Mandar ${c} a ${d}`,puesta:red(r[c])===d,parche:{r:ajusta(r,c,d)},ms:380}}),
 dibuja({r,t,p,i}){
  const tot=r[5]>4.5;let c='';
  c+=op(t,mat(506,342,'𝒞',{t:25,color:C.Kt})+mat(100,36,'𝒟',{t:25,color:C.Kt})+veces(6,k=>fuerte(GXC(k),340,k,C.Nt,17)+fuerte(100,GYD(k)+6,k,C.Nt,17)).join(''));
  c+=veces(36,n=>{const k=n%6,d=Math.floor(n/6),on=entre(r[k]-d+1),tope=1-entre(Math.abs(r[k]-d)*2),a=fase(t,.15+(k+d)*.05,.45+(k+d)*.05),m=mezcla(0,1,p*on);
   return op(a,rect(GXC(k)-29,GYD(d)-21,58,42,m>.5?C.Rs:C.caja,m>.5?C.R:C.linea,m>.5?2:1.3,8)+(tope>.3?op(tope,punto(GXC(k),GYD(d),10,C.S,C.lamina,2.4)):m>.5?punto(GXC(k),GYD(d),4,C.R):''))}).join('');
  c+=op(t,mat(552,100,'ρ',{t:25,color:C.Zt})+punto(552,126,9,C.S,C.lamina,2.2));
  c+=op(p,rect(536,150,32,24,C.Rs,C.R,2,6)+mat(552,200,'d ≤ ρ(c)',{t:20,color:C.Rt}));
  c+=op(i,va([GXC(2),GYD(red(r[2]))+22],[GXC(2),322],{T:'Z',ra:4,rb:2,g:3.4})+va([GXC(4)-20,GYD(1)],[116,GYD(1)],{T:'Z',ra:12,rb:2,g:3.4})+va([538,238],[538,272],{T:'Z',ra:0,rb:0,g:3})+mat(558,262,'π_𝒞',{t:22,ancla:'start'})+va([556,304],[520,304],{T:'Z',ra:0,rb:0,g:3})+mat(568,311,'π_𝒟',{t:22,ancla:'start'}));
  c+=op(p,(tot?si:no)(64,378,11)+texto(84,383,tot?'cada renglón tiene una casilla: ρ es plano':'hay renglones sin casillas: ρ no es plano',tot?C.St:C.grafito,15.5,'start','font-weight="600"'));
  return [lamina('',c,{w:640,h:392,desc:'Una función creciente entre dos órdenes y las parejas que quedan debajo de ella'})];
 },
 lee({r}){const n=r.reduce((a,x)=>a+red(x)+1,0);return `La categoría coma tiene ${plural(n,'objeto','objetos')}, las casillas azules. Los puntos verdes son los de la forma (${v('c')}, ρ(${v('c')})).`},
 meta:({r})=>red(r[5])===5&&r.slice(0,5).every(x=>red(x)===0)
});

return {jalaAbierto,sombra,engorda,escalonada};
})();
const m_escenas_subtopos_js=(()=>{
// Capítulo 18. Los subtopos de las gráficas, los de una recta, abiertos y cerrados, y mirar sobre un objeto.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,junta,n2,uno,si,no,v,entre,cifra,lista,juicio}=m_dibujo_js;
const {va,vuelve,obj,ronda,enGrados}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x);

// ---------- 18.1 Gavillificar una gráfica ----------
// m: cuántas flechas hay de 1 a 1, de 1 a 2, de 2 a 1 y de 2 a 2.
const TOPO=['solo lo máximo','las puntas cubren a E','el vacío cubre a V','todo'];
function dosV(P,m,T,o=1){
 const [a,b]=P,q=k=>({T:T(k),g:3.6});
 return op(o,veces(red(m[0]),i=>vuelve(a,i?135:225,{r:19,R:16,...q(0)})).join('')+veces(red(m[3]),i=>vuelve(b,i?45:-45,{r:19,R:16,...q(3)})).join('')
  +veces(red(m[1]),i=>va(a,b,{ra:18,rb:19,c:18+i*22,...q(1)})).join('')+veces(red(m[2]),i=>va(b,a,{ra:18,rb:19,c:18+i*22,...q(2)})).join('')
  +P.map((p,i)=>punto(...p,16,C.S,C.lamina,2.4)+fuerte(p[0],p[1]+5.5,i+1,C.sobre,15)).join(''));
}
const TM=['X','Y','T','R'];
const subGraf=escena({
 tam:[680,362],
 controles:[elige('j','Qué cubre',TOPO,'P')],sueltos:['m'],
 inicio:{j:uno(0,4),m:[0,2,0,0],t:0,s:0},libre:{t:1,s:1},ajuste:{j:uno(0,4),m:[1,2,0,0],t:1,s:1},
 pasos:[{ms:1800,a:{t:1,s:1},ventana:{t:[0,.45],s:[.5,1]}},{ms:2000,a:{j:()=>uno(1,4),s:u=>u}},{ms:2000,a:{j:()=>uno(2,4),s:u=>u}},{ms:1700,a:{j:()=>uno(3,4),s:u=>u}}],
 zonas:({m})=>veces(4,k=>({x:92+(k%2)*56,y:236+(k>>1)*52,w:50,h:46,nombre:`Flechas de ${(k>>1)+1} a ${k%2+1}: ${red(m[k])}`,parche:{m:m.map((x,i)=>i===k?(red(x)+1)%3:x)},ms:0})),
 dibuja({j,m,t,s}){
  const J=cual(j),M=m.map(red),n=M.reduce((a,b)=>a+b,0),es=[true,M.every(x=>x===1),false,false][J];let c='';
  c+=op(t,mat(40,40,'F',{t:26})+rect(20,54,270,146,C.niebla,'none',0,18))+dosV([[95,127],[215,127]],m,k=>TM[k],t);
  c+=op(t,mat(66,264,'1',{t:18})+mat(66,316,'2',{t:18})+texto(145,228,'flechas de uno a otro',C.grafito,14.5)+veces(4,k=>rect(92+(k%2)*56,236+(k>>1)*52,50,46,C.caja,C[TM[k]],2,9)+fuerte(117+(k%2)*56,266+(k>>1)*52,M[k],C[TM[k]+'t'],20)).join(''));
  c+=op(s,va([308,127],[366,127],{T:'Z',ra:0,rb:0,g:4})+mat(336,108,'j^*',{t:22,color:C.Zt})+rect(384,54,278,146,C.Ps,'none',0,18)+mat(404,40,'j^*F',{t:26,color:C.Pt,ancla:'start'}));
  if(J===0)c+=dosV([[463,127],[583,127]],m,k=>TM[k],s);
  else if(J===1)c+=dosV([[463,127],[583,127]],[1,1,1,1],()=>'P',s);
  else{const L=J===3?1:n,p=[523,127];c+=op(s,veces(Math.min(L,8),i=>vuelve(p,90-i*360/Math.max(L,1),{r:L>4?20:23,R:16,T:J===3?'P':TM[(()=>{let a=i,k=0;while(k<3&&a>=M[k])a-=M[k++];return k})()],g:3.6})).join('')+punto(...p,15,C.S,C.lamina,2.4))}
  c+=op(s,juicio(396,256,es?1:0,'F ya era una gavilla')+texto(396,296,'Los objetos del subtopos son',C.grafito,15.5,'start')+texto(396,319,['todas las gráficas','las de una flecha por pareja','las de un solo vértice','solo el lazo'][J],C.Pt,16.5,'start','font-weight="650"'));
  return [lamina('',c,{w:680,h:362,desc:'Una gráfica y la gavilla que le toca con cada una de las cuatro topologías'})];
 },
 lee({j,m}){const J=cual(j),n=m.reduce((a,b)=>a+red(b),0);return [`Con la topología trivial toda pregavilla es gavilla, y nada cambia.`,`Una flecha queda decidida por sus dos puntas. Sobra lo repetido y se agrega lo que falta: <b>exactamente una</b> por pareja. El topos de estas gavillas es el de los conjuntos, los de vértices.`,`El vacío cubre a ${v('V')}, así que solo queda un vértice. Las ${n} flechas se vuelven lazos. El topos también es el de los conjuntos, ahora los de flechas.`,`Todo está cubierto por nada, y solo queda la gavilla terminal. Es el <b>topos trivial</b>.`][J]},
 meta:({j,m})=>cual(j)===1&&m.every(x=>red(x)===1)
});

// ---------- 18.3 Cuentas con las partes de una recta ----------
// La recta se corta en 5 puntos y 6 pedazos. De cada pedazo una parte guarda nada (0), solo el polvo de la topología densa (1) o todo (2).
const CORTE=[204,256,308,412,516],BORDE=[114,...CORTE,634];
const PARTE=[{n:'un cerrado',c:[0,2,2,2,0,0],p:[1,1,1,1,0]},{n:'un abierto',c:[0,0,0,2,2,0],p:[0,0,0,1,0]},{n:'dos puntos',c:[0,0,0,0,0,0],p:[0,1,0,1,0]},{n:'la parte densa',c:[1,1,1,1,1,1],p:[0,0,0,0,0]},{n:'toda la recta',c:[2,2,2,2,2,2],p:[1,1,1,1,1]}];
const CUENTA=[{n:'unir',s:'∨',c:Math.max,p:(x,y)=>x|y},{n:'intersectar',s:'∧',c:Math.min,p:(x,y)=>x&y},{n:'quitar',s:'∖',c:(x,y)=>x===1&&y===1?0:y===2?0:x,p:(x,y)=>x&(1-y)}];
const opera=(k,A,B)=>({c:A.c.map((x,i)=>CUENTA[k].c(x,B.c[i])),p:A.p.map((x,i)=>CUENTA[k].p(x,B.p[i]))});
const conPuntos=Q=>Q.p.some(Boolean)||Q.c.includes(2),hay=Q=>conPuntos(Q)||Q.c.includes(1);
// Varias partes a la vez, cada una con su peso: así una se convierte en otra.
function pintaParte(y,W,T,o=1){
 const s=i=>W.reduce((q,[w,P])=>q+(P.c[i]===2?w:0),0),d=i=>W.reduce((q,[w,P])=>q+(P.c[i]===1?w:0),0),z=i=>W.reduce((q,[w,P])=>q+(P.p[i]&&!(P.c[i]===2&&P.c[i+1]===2)?w:0),0),h=i=>W.reduce((q,[w,P])=>q+(!P.p[i]&&(P.c[i]===2||P.c[i+1]===2)?w:0),0);
 return op(o,linea([[102,y],[646,y]],C.suave,1.7)+trazo(`M108 ${y-6}l-8 6l8 6M640 ${y-6}l8 6l-8 6`,C.suave,1.7)
  +veces(6,i=>op(d(i),veces(Math.round((BORDE[i+1]-BORDE[i])/13),k=>{const x=BORDE[i]+6.5+k*13;return punto(x,y+[-7,5,-2,8,-5,2][k%6],2.1,C[T])+(x+6<BORDE[6]?punto(x+6,y+[3,-6,7,-3,6,-8][k%6],1.6,C[T]):'')}).join(''))).join('')
  +veces(6,i=>op(s(i),rect(BORDE[i]-.5,y-5,BORDE[i+1]-BORDE[i]+1,10,C[T]))).join('')
  +CORTE.map((x,i)=>op(h(i),punto(x,y,7.5,C.lamina,C[T],3))+op(z(i),punto(x,y,8.5,C[T],C.lamina,2))).join(''));
}
const partes=escena({
 tam:[680,330],
 controles:[elige('a','A',PARTE.map(q=>q.n),'X'),elige('b','B',PARTE.map(q=>q.n),'Y'),elige('o','La cuenta',CUENTA.map(q=>q.n),'S')],
 inicio:{a:uno(0,5),b:uno(1,5),o:uno(0,3),t:0,r:0,j:0},libre:{t:1,r:1,j:1},ajuste:{a:uno(0,5),b:uno(1,5),o:uno(2,3),t:1,r:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{r:1,j:1}},{ms:1900,a:{a:()=>uno(0,5),b:uno(3,5),o:uno(1,3)},ventana:{b:[0,.6],o:[.4,1]}},{ms:1900,a:{a:uno(4,5),o:uno(2,3)}}],
 dibuja({a,b,o,t,r,j}){
  const Wa=a.map((w,i)=>[w,PARTE[i]]).filter(q=>q[0]>.01),Wb=b.map((w,i)=>[w,PARTE[i]]).filter(q=>q[0]>.01),k=cual(o);
  const Wr=o.flatMap((w,m)=>w>.01?Wa.flatMap(([x,P])=>Wb.map(([y,Q])=>[w*x*y,opera(m,P,Q)])):[]),R=opera(k,PARTE[cual(a)],PARTE[cual(b)]);
  let c=op(fase(t,0,.4),mat(56,63,'A',{t:27,color:C.Xt}))+pintaParte(54,Wa,'X',fase(t,.1,.6))+op(fase(t,.4,.8),mat(56,131,'B',{t:27,color:C.Yt}))+pintaParte(122,Wb,'Y',fase(t,.5,1));
  c+=op(r,rect(14,164,652,96,C.Ss,'none',0,18)+CUENTA.map((q,m)=>op(o[m],mat(56,220,`A ${q.s} B`,{t:22,color:C.St}))).join('')+pintaParte(212,Wr,'S'));
  c+=op(j,juicio(120,294,conPuntos(R)?1:0,'tiene puntos')+juicio(300,294,hay(R)?1:0,'no es la parte vacía'));
  return [lamina('',c,{w:680,h:330,desc:'Tres rectas: en las dos primeras están las partes A y B, y en la tercera el resultado de la cuenta'})];
 },
 lee({a,b,o,r}){const A=PARTE[cual(a)],B=PARTE[cual(b)],k=cual(o),R=opera(k,A,B),polvo=R.c.includes(1);
  return r<.5?`${v('A')} es ${A.n} y ${v('B')} es ${B.n}.`:!hay(R)?'No queda nada. Es el subtopos trivial.':!conPuntos(R)?(k===1&&cual(a)!==cual(b)?`${v('A')} y ${v('B')} <b>se intersectan, y no tienen ningún punto en común</b>.`:'Lo que queda no tiene ningún punto, y no es vacío.'):k===2&&A.c.every((x,i)=>x===R.c[i])&&A.p.every((x,i)=>x===R.p[i])&&B.c.includes(1)?`A ${v('A')} se le quitó algo y <b>no cambió nada</b>.`:polvo?'Donde se ve el polvo no hay puntos, pero hay algo.':'Sale lo mismo que con los conjuntos de puntos.'},
 meta:({a,b,o})=>{const R=opera(1,PARTE[cual(a)],PARTE[cual(b)]);return cual(o)===1&&cual(a)!==cual(b)&&hay(R)&&!conPuntos(R)}
});

// ---------- 18.5 Abiertos y cerrados ----------
const AR=[[238,54],[126,158],[350,158],[66,268],[186,268],[290,268],[410,268]],PA=[null,0,0,1,1,2,2],baja=(a,b)=>{while(b!==null&&b!==a)b=PA[b];return b===a}; // b está abajo de a
const en7=Y=>veces(7,i=>i).filter(i=>Y[i]>.5);
const abi=Y=>en7(Y).every(a=>veces(7,b=>b).every(b=>!baja(a,b)||Y[b]>.5)),cer=Y=>abi(Y.map(x=>x>.5?0:1)),con=Y=>en7(Y).every(a=>en7(Y).every(b=>!baja(a,b)||veces(7,c=>c).every(c=>!(baja(a,c)&&baja(c,b))||Y[c]>.5)));
const abreCierra=escena({
 tam:[680,332],controles:[],sueltos:['Y'],
 inicio:{Y:veces(7,()=>0),t:0,j:0},libre:{t:1,j:1},ajuste:{Y:[1,0,0,0,1,0,0],t:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{Y:[0,1,0,1,1,0,0],j:1}},{ms:1600,a:{Y:()=>[1,0,1,0,0,0,0]}},{ms:1600,a:{Y:()=>[1,0,0,1,0,0,0]}}],
 zonas:({Y})=>AR.map((p,i)=>({x:p[0],y:p[1],r:26,nombre:`Objeto ${i+1}, ${Y[i]>.5?'en el subtopos':'fuera'}`,puesta:Y[i]>.5,parche:{Y:Y.map((x,m)=>m===i?(x>.5?0:1):x)},ms:260})),
 dibuja({Y,t,j}){
  const a=abi(Y),b=cer(Y),l=con(Y);let c='';
  c+=PA.map((q,i)=>q===null?'':va(AR[i],AR[q],{ra:24,rb:25,g:Y[i]>.5&&Y[q]>.5?4:2.6,T:Y[i]>.5&&Y[q]>.5?'P':'N',color:Y[i]>.5&&Y[q]>.5?'':C.suave,u:fase(t,.1+i*.07,.4+i*.07)})).join('');
  c+=AR.map((p,i)=>op(fase(t,i*.07,.3+i*.07),punto(...p,21,mezcla(0,1,Y[i])>.5?C.P:C.caja,Y[i]>.5?C.lamina:C.suave,2.4)+fuerte(p[0],p[1]+6,i+1,Y[i]>.5?C.sobre:C.grafito,17))).join('');
  c+=op(j,juicio(462,84,a?1:0,'abierto: baja completo')+juicio(462,126,b?1:0,'cerrado: sube completo')+juicio(462,168,l?1:0,'localmente cerrado')+texto(480,196,'sin huecos en medio',C.grafito,15,'start'));
  return [lamina('',c,{w:680,h:332,desc:'Un orden de siete objetos y los que se escogieron para formar un subtopos'})];
 },
 lee({Y}){const a=abi(Y),b=cer(Y),n=en7(Y).length;return a&&b?(n?'Es todo el topos, que es abierto y cerrado.':'Es el subtopos vacío, el trivial. Es abierto y cerrado.'):a?'Con cada objeto está todo lo que tiene debajo. Es un subtopos <b>abierto</b>, y lo que falta es su complemento cerrado.':b?'Con cada objeto está todo lo que tiene arriba. Es un subtopos <b>cerrado</b>.':con(Y)?'No es abierto ni cerrado, pero es la intersección de uno abierto y uno cerrado.':'Hay un hueco entre dos objetos escogidos. No es ninguna de las tres cosas, y de todos modos es un subtopos.'},
 meta:({Y})=>!abi(Y)&&!cer(Y)&&con(Y)
});

// ---------- 18.4 Una gráfica sobre otra ----------
const HX=ronda(6,180,178,112,90),G3=ronda(3,520,150,74,90),T3=['X','Y','T'];
const vale=(k,i)=>(red(k[i])+1)%3===red(k[(i+1)%6]);
const sobreG=escena({
 tam:[680,352],controles:[],sueltos:['k'],
 inicio:{k:[0,1,2,0,1,2],t:0,g:0,c:0},libre:{t:1,g:1,c:1},ajuste:{k:[0,1,1,0,2,2],t:1,g:1,c:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{g:1}},{ms:1700,a:{c:1}},{ms:1700,a:{k:()=>[0,1,2,1,1,2]}}],
 zonas:({k})=>HX.map((p,i)=>({x:p[0],y:p[1],r:24,nombre:`Vértice ${i+1}, va al ${red(k[i])+1}`,parche:{k:k.map((x,j)=>j===i?(red(x)+1)%3:x)},ms:0})),
 dibuja({k,t,g,c:K}){
  let c=op(t,mat(38,42,'H',{t:26})+mat(180,186,'',{t:20}));
  c+=HX.map((p,i)=>{const ok=vale(k,i);return va(p,HX[(i+1)%6],{T:K>.5?(ok?T3[red(k[i])]:'Q'):'N',ra:19,rb:20,g:4,guion:K>.5&&!ok,u:fase(t,i*.08,.4+i*.08)})}).join('');
  c+=HX.map((p,i)=>op(fase(t,i*.08,.3+i*.08),punto(...p,17,K>.5?C[T3[red(k[i])]]:C.N,C.lamina,2.4)+(K>.5?fuerte(p[0],p[1]+6,red(k[i])+1,C.sobre,16):''))).join('');
  c+=op(g,mat(620,42,'G',{t:26})+va([330,178],[402,178],{T:'X',ra:0,rb:0,g:4})+G3.map((p,i)=>va(p,G3[(i+1)%3],{T:T3[i],ra:21,rb:22,g:4.4})).join('')+G3.map((p,i)=>punto(...p,18,C[T3[i]],C.lamina,2.4)+fuerte(p[0],p[1]+6.5,i+1,C.sobre,17)).join(''));
  const n=veces(6,i=>vale(k,i)).filter(Boolean).length,f=veces(3,j=>k.filter(x=>red(x)===j).length);
  c+=op(K,veces(3,j=>rect(414+j*76,266,68,44,C[T3[j]+'s'],'none',0,11)+fuerte(448+j*76,295,f[j],C[T3[j]+'t'],20)).join('')+texto(526,334,'vértices sobre cada uno',C.grafito,15));
  c+=op(K,texto(180,184,n===6?'es una flecha':`${6-n} mal`,n===6?C.St:C.Qt,17,'middle','font-weight="650"'));
  return [lamina('',c,{w:680,h:352,desc:'Un ciclo de seis vértices que se manda a un ciclo de tres'})];
 },
 lee({k}){const n=veces(6,i=>vale(k,i)).filter(Boolean).length;return n===6?`Cada flecha de ${v('H')} va a una flecha de ${v('G')}. Esto es un <b>objeto del topos sobre ${v('G')}</b>, una gráfica pintada con las piezas de ${v('G')}.`:`Hay ${plural(6-n,'flecha','flechas')} de ${v('H')} que no caen en ninguna flecha de ${v('G')}. De cada color solo se puede pasar al siguiente.`},
 meta:({k})=>veces(6,i=>vale(k,i)).every(Boolean)
});

return {subGraf,partes,abreCierra,sobreG};
})();
const m_escenas_logica_js=(()=>{
// Capítulos 19 y 20. Lenguajes, un plano afín, fórmulas, cuantificadores, modelos en gavillas y demostraciones.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,cifra,veces,uno,si,no,v,lista,juicio}=m_dibujo_js;
const {va,vuelve}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x),cambia=(a,i,f)=>a.map((x,j)=>j===i?f(x):x),conjunto=a=>a.length?`{${a.join(', ')}}`:'∅';

// ---------- 19.1 Un símbolo de relación y cuatro axiomas ----------
const P4=[[132,68],[214,154],[132,240],[50,154]],AN4=[90,0,270,180],TX=y=>300+y*37,TY=x=>84+x*37;
const rel=(...ps)=>veces(16,n=>ps.includes((Math.floor(n/4)+1)*10+n%4+1)?1:0); // 12 quiere decir R(1, 2)
const hay=(R,x,y)=>R[4*x+y]>.5,busca=(R,f)=>{for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++){const q=f(x,y,z);if(q)return q}return null};
const AXIO=[
 {n:'reflexiva',s:'⊤ ⊢ R(x, x)',f:R=>busca(R,x=>!hay(R,x,x)&&[x,x])},
 {n:'transitiva',s:'R(x, y) ∧ R(y, z) ⊢ R(x, z)',f:R=>busca(R,(x,y,z)=>hay(R,x,y)&&hay(R,y,z)&&!hay(R,x,z)&&[x,z])},
 {n:'simétrica',s:'R(x, y) ⊢ R(y, x)',f:R=>busca(R,(x,y)=>hay(R,x,y)&&!hay(R,y,x)&&[y,x])},
 {n:'antisimétrica',s:'R(x, y) ∧ R(y, x) ⊢ x = y',f:R=>busca(R,(x,y)=>x<y&&hay(R,x,y)&&hay(R,y,x)&&[x,y])}];
const idioma=escena({
 tam:[700,336],controles:[],sueltos:['R'],
 inicio:{R:rel(),t:0,j:0},libre:{t:1,j:1},ajuste:{R:rel(12,23,11),t:1,j:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1700,a:{R:rel(12,24,13)}},{ms:1700,a:{j:1}},{ms:1900,a:{R:()=>rel(11,22,33,44,12,13,14,24)}}],
 zonas:({R})=>veces(16,n=>{const x=Math.floor(n/4),y=n%4;return {x:TX(y),y:TY(x),w:33,h:33,nombre:`R(${x+1}, ${y+1}) ${R[n]>.5?'se cumple':'no se cumple'}`,puesta:R[n]>.5,parche:{R:cambia(R,n,q=>q>.5?0:1)},ms:0}}),
 dibuja({R,t,j}){
  const mal=AXIO.map(a=>a.f(R)),T=mal[1];let c='';
  const fl=(x,y,o,q)=>x===y?vuelve(P4[x],AN4[x],{r:17,R:16,g:3.4,o,...q}):va(P4[x],P4[y],{c:R[4*y+x]>.02||(T&&T[0]===x&&T[1]===y&&hay(R,y,x))?15:0,ra:19,rb:20,g:3.4,o,...q});
  c+=veces(16,n=>R[n]>.02?fl(Math.floor(n/4),n%4,R[n]*t,{T:'X'}):'').join('');
  if(T&&T[0]!==T[1])c+=fl(T[0],T[1],j,{T:'Q',guion:true});
  c+=op(t,P4.map((p,i)=>punto(...p,16,C.caja,C.tinta,2.2)+fuerte(p[0],p[1]+6,i+1,C.tinta,17)).join(''));
  c+=op(t,mat(TX(0)+70,34,'R(x, y)',{t:21,color:C.Xt})+veces(4,i=>texto(TX(i)+16.5,76,i+1,C.grafito,15)+texto(286,TY(i)+22,i+1,C.grafito,15)).join('')+mat(TX(3)+44,78,'y',{t:17,color:C.grafito})+mat(286,TY(3)+58,'x',{t:17,color:C.grafito}));
  c+=veces(16,n=>op(t,rect(TX(n%4),TY(Math.floor(n/4)),33,33,R[n]>.5?C.Xs:C.caja,R[n]>.5?C.X:C.linea,R[n]>.5?2.4:1.4,7)+(R[n]>.5?punto(TX(n%4)+16.5,TY(Math.floor(n/4))+16.5,6.5,C.X):''))).join('');
  c+=op(j,AXIO.map((a,i)=>(mal[i]?no:si)(476,30+i*58,10.5)+texto(494,35.5+i*58,a.n,mal[i]?C.grafito:C.tinta,16.5,'start','font-weight="650"')+mat(494,57+i*58,a.s,{t:16.5,ancla:'start',color:mal[i]?C.grafito:C.tinta})).join(''));
  const pil=(x,w,s,ok)=>rect(x,262,w,40,ok?C.Ss:C.niebla,ok?C.S:'none',2,20)+texto(x+w/2,287.5,s,ok?C.St:C.grafito,15.5,'middle',ok?'font-weight="650"':'');
  c+=op(j,pil(466,112,'es un orden',!mal[0]&&!mal[1]&&!mal[3])+pil(586,110,'equivalencia',!mal[0]&&!mal[1]&&!mal[2]));
  return [lamina('',c,{w:700,h:336,desc:'Una relación entre cuatro elementos, dibujada con flechas y con una tabla, y los axiomas que cumple'})];
 },
 lee({R,j}){const m=AXIO.map(a=>a.f(R)),k=AXIO.filter((a,i)=>!m[i]).map(a=>a.n);return R.every(x=>x<.5)?'Nadie está relacionado con nadie. Esa también es una <b>estructura</b>.':j<.5?`Se cumple en ${plural(R.filter(x=>x>.5).length,'caso','casos')} de los 16 posibles.`:m[1]&&m[1][0]!==m[1][1]?`No es transitiva: falta R(${m[1].map(x=>x+1).join(', ')}), la flecha naranja.`:k.length===4?'Cumple los cuatro axiomas. La relación es la <b>igualdad</b>.':!m[0]&&!m[1]&&!m[3]?'Es un <b>modelo</b> de la teoría de los órdenes.':!m[0]&&!m[1]&&!m[2]?'Es un <b>modelo</b> de la teoría de las relaciones de equivalencia.':k.length?`Es ${lista(k)}.`:'No cumple ninguno de los cuatro axiomas.'},
 meta:({R})=>AXIO.every(a=>!a.f(R))
});

// ---------- 19.3 Una fórmula escoge una parte ----------
const P6=[[58,96],[158,62],[268,104],[70,236],[196,262],[338,196]],F6=[[0,1],[1,2],[3,4],[4,3],[2,5]],L6=1;
const a6=[...F6,[L6,L6]],flecha6=(x,y)=>a6.some(([p,q])=>p===x&&q===y),seis=[0,1,2,3,4,5];
const PAR=[
 {l:'sale alguna',s:'∃y (x → y)',f:x=>seis.some(y=>flecha6(x,y))},
 {l:'llega alguna',s:'∃y (y → x)',f:x=>seis.some(y=>flecha6(y,x))},
 {l:'tiene lazo',s:'x → x',f:x=>flecha6(x,x)},
 {l:'va y regresa',s:'∃y (x → y ∧ y → x)',f:x=>seis.some(y=>flecha6(x,y)&&flecha6(y,x))}];
const partes=(a,k,b)=>{const A=seis.map(PAR[cual(a)].f),B=seis.map(PAR[cual(b)].f);return [A,B,A.map((x,i)=>cual(k)===0?x&&B[i]:x||B[i])]};
const nums=m=>seis.filter(i=>m[i]).map(i=>i+1);
const escoge=escena({
 tam:[700,336],
 controles:[elige('a','Primera',PAR.map(p=>p.l),'X'),elige('k','Se unen con',['y','o'],'S'),elige('b','Segunda',PAR.map(p=>p.l),'Y')],
 inicio:{a:uno(0,4),k:[1,0],b:uno(1,4),t:0,p:0,q:0,r:0},libre:{t:1,p:1,q:1,r:1},ajuste:{a:uno(2,4),k:[0,1],b:uno(1,4),t:1,p:1,q:1,r:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1600,a:{p:1}},{ms:1900,a:{q:1,r:1},ventana:{q:[0,.5],r:[.5,1]}},{ms:1700,a:{k:()=>[0,1]}}],
 dibuja({a,k,b,t,p,q,r}){
  const [A,B,D]=partes(a,k,b);let c='';
  c+=F6.map(([x,y],i)=>va(P6[x],P6[y],{c:x>2&&y>2&&y<5?13:0,ra:33,rb:34,g:3,T:'N',u:fase(t,i*.12,.45+i*.12)})).join('')+op(fase(t,.5,1),vuelve(P6[L6],90,{r:19,R:32,g:3,T:'N'}));
  c+=P6.map((z,i)=>op(fase(t,i*.08,.35+i*.08),(A[i]?op(p,punto(...z,22,'none',C.X,4)):'')+(B[i]?op(q,punto(...z,28,'none',C.Y,4)):'')+punto(...z,16,C.caja,C.tinta,2)+(D[i]?op(r,punto(...z,16,C.S,C.lamina,2.2)):'')+fuerte(z[0],z[1]+6,i+1,D[i]&&r>.5?C.sobre:C.tinta,17))).join('');
  const caja=(y,T,s,m,o)=>op(o,rect(398,y,290,66,C[T+'s'],'none',0,14)+mat(416,y+28,s,{t:20,ancla:'start',color:C[T+'t']})+texto(416,y+53,conjunto(nums(m)),C.tinta,16,'start'));
  c+=op(t,mat(28,34,'M',{t:25}))+caja(18,'X',PAR[cual(a)].s,A,p)+caja(108,'Y',PAR[cual(b)].s,B,q);
  c+=op(r,rect(398,206,290,92,C.Ss,'none',0,14)+texto(416,234,cual(k)===0?'las dos cosas':'al menos una',C.St,16.5,'start','font-weight="650"')+mat(672,235,cual(k)===0?'∧':'∨',{t:24,ancla:'end',color:C.St})+fuerte(416,274,conjunto(nums(D)),C.tinta,22,'start'));
  return [lamina('',c,{w:700,h:336,desc:'Una gráfica y los vértices que cumplen dos fórmulas'})];
 },
 lee({a,k,b,p,r}){const [A,B,D]=partes(a,k,b);return p<.5?`${v('M')} tiene ${P6.length} vértices y ${a6.length} flechas.`:r<.5?`La primera la cumplen ${conjunto(nums(A))}.`:`${cual(k)===0?'La <b>y</b> es la intersección':'La <b>o</b> es la unión'} de ${conjunto(nums(A))} con ${conjunto(nums(B))}. Queda ${conjunto(nums(D))}.`},
 meta:({a,k,b})=>nums(partes(a,k,b)[2]).join()==='2,3,4,5'
});

// ---------- 19.3 La sombra y la columna llena ----------
const QX=c=>78+c*50,QY=r=>90+r*38,seisC=f=>veces(6,f),col=(R,c)=>veces(4,r=>R[6*r+c]>.5),algo=(R,c)=>col(R,c).some(Boolean),lleno=(R,c)=>col(R,c).every(Boolean);
const celdas=(...ps)=>veces(24,n=>ps.includes(n%6*10+Math.floor(n/6))?1:0); // columna y renglón
const cuantos=escena({
 tam:[700,372],controles:[],sueltos:['R','S'],
 inicio:{R:celdas(),S:seisC(c=>c<4?1:0),t:0,e:0,a:0,s:0},libre:{t:1,e:1,a:1,s:1},ajuste:{R:celdas(0,2,3,10,11,12,13,31,43),S:[1,1,0,1,0,0],t:1,e:1,a:1,s:1},
 pasos:[{ms:1900,a:{t:1,R:celdas(0,2,3,10,11,12,13,31)},ventana:{t:[0,.45],R:[.45,1]}},{ms:1600,a:{e:1}},{ms:1600,a:{a:1}},{ms:1700,a:{s:1}}],
 zonas:({R,S})=>[...veces(24,n=>({x:QX(n%6),y:QY(Math.floor(n/6)),w:46,h:34,nombre:`Casilla ${n%6+1}, ${Math.floor(n/6)+1}`,puesta:R[n]>.5,parche:{R:cambia(R,n,q=>q>.5?0:1)},ms:0})),...seisC(c=>({x:QX(c),y:318,w:46,h:30,nombre:`S en ${c+1}`,puesta:S[c]>.5,parche:{S:cambia(S,c,q=>q>.5?0:1)},ms:0}))],
 dibuja({R,S,t,e,a,s}){
  const E=seisC(c=>algo(R,c)),A=seisC(c=>lleno(R,c)),dS=S.map(x=>x>.5);let c='';
  c+=op(t,mat(62,QY(0)+76,'R',{t:24,ancla:'end',color:C.Xt}));
  c+=op(s,seisC(k=>dS[k]?rect(QX(k)-3,QY(0)-4,52,156,C.Ps,'none',0,9):'').join(''));
  c+=veces(24,n=>op(t,rect(QX(n%6),QY(Math.floor(n/6)),46,34,R[n]>.5?C.X:C.caja,R[n]>.5?'none':C.linea,1.4,7))).join('');
  const fila=(y,T,m,o,x)=>op(o,mat(62,y+22,x,{t:21,ancla:'end',color:C[T+'t']})+seisC(k=>rect(QX(k),y,46,30,m[k]?C[T]:C.caja,m[k]?'none':C.linea,1.4,7)).join(''));
  c+=fila(40,'R',A,a,'∀y R')+fila(262,'S',E,e,'∃y R')+fila(318,'P',dS,s,'S');
  const sub=(m,n)=>m.every((x,i)=>!x||n[i]),en=veces(24,n=>R[n]>.5),pS=veces(24,n=>dS[n%6]);
  const par=(y,T,s1,o1,s2,o2)=>rect(406,y,282,104,C[T+'s'],'none',0,16)+(o1?si:no)(432,y+30,10.5)+mat(452,y+36.5,s1,{t:20,ancla:'start'})+(o2?si:no)(432,y+76,10.5)+mat(452,y+82.5,s2,{t:20,ancla:'start'})+mat(654,y+60,'⇔',{t:28,color:C[T+'t']});
  c+=op(s,par(86,'S','∃y R ⊆ S',sub(E,dS),'R ⊆ p^{-1}(S)',sub(en,pS))+par(208,'R','S ⊆ ∀y R',sub(dS,A),'p^{-1}(S) ⊆ R',sub(pS,en)));
  return [lamina('',c,{w:700,h:372,desc:'Una parte de un producto, la sombra que deja abajo y las columnas que están llenas'})];
 },
 lee({R,e,a}){const E=seisC(c=>algo(R,c)?c+1:0).filter(Boolean),A=seisC(c=>lleno(R,c)?c+1:0).filter(Boolean);return e<.5?`${v('R')} tiene ${plural(R.filter(x=>x>.5).length,'pareja','parejas')}.`:`${v('x')} cumple ∃${v('y')} ${v('R')} si su columna tiene <b>algo</b>: ${conjunto(E)}.${a<.5?'':` Cumple ∀${v('y')} ${v('R')} si está <b>llena</b>: ${conjunto(A)}.`}`},
 meta:({R})=>seisC(c=>algo(R,c)&&!lleno(R,c)).every(Boolean)&&R.filter(x=>x>.5).length===6
});

// ---------- 19.4 Qué viaja con un homomorfismo ----------
const PM=[[62,62],[190,106],[62,162],[190,228]],FM=[[0,1],[1,2],[3,2]],PN=[[452,58],[588,128],[486,236]],FN=[[0,1],[1,2],[2,2]],ABC='ABC';
const enM=(x,y)=>FM.some(([p,q])=>p===x&&q===y),enN=(x,y)=>FN.some(([p,q])=>p===x&&q===y);
const VIA=[
 {l:'sale alguna',s:'∃y (x → y)',f:(x,h,n)=>veces(n,y=>h(x,y)).some(Boolean)},
 {l:'llega alguna',s:'∃y (y → x)',f:(x,h,n)=>veces(n,y=>h(y,x)).some(Boolean)},
 {l:'no sale ninguna',s:'¬ ∃y (x → y)',f:(x,h,n)=>!veces(n,y=>h(x,y)).some(Boolean)},
 {l:'no tiene lazo',s:'¬ (x → x)',f:(x,h)=>!h(x,x)}];
const viaja=escena({
 tam:[680,336],
 controles:[elige('k','La fórmula',VIA.map(q=>q.l),'S')],sueltos:['u'],
 inicio:{k:uno(0,4),u:[0,1,2,1],t:0,f:0},libre:{t:1,f:1},ajuste:{k:uno(3,4),u:[0,1,1,1],t:1,f:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1600,a:{f:1}},{ms:1600,a:{k:()=>uno(1,4),f:u=>u}},{ms:1600,a:{k:()=>uno(3,4),f:u=>u}}],
 zonas:({u})=>PM.map((p,i)=>({x:p[0],y:p[1],r:26,nombre:`El vértice ${i+1} va al ${ABC[red(u[i])]}`,parche:{u:cambia(u,i,q=>(red(q)+1)%3)},ms:0})),
 dibuja({k,u,t,f}){
  const U=u.map(red),K=VIA[cual(k)],A=veces(4,i=>K.f(i,enM,4)),B=veces(3,i=>K.f(i,enN,3)),roto=FM.map(([a,b])=>!enN(U[a],U[b])),mal=veces(4,i=>A[i]&&!B[U[i]]);let c='';
  c+=op(t,rect(14,16,244,262,C.niebla,'none',0,20)+rect(410,16,256,262,C.niebla,'none',0,20)+mat(30,44,'M',{t:24})+mat(650,44,'N',{t:24,ancla:'end'}));
  c+=FM.map(([a,b],i)=>va(PM[a],PM[b],{ra:20,rb:21,g:3.4,T:roto[i]?'Q':'N',guion:roto[i],u:fase(t,.1+i*.1,.5+i*.1)})).join('');
  c+=FN.map(([a,b],i)=>a===b?op(fase(t,.4,.8),vuelve(PN[a],270,{r:18,R:19,g:3.4,T:'N'})):va(PN[a],PN[b],{ra:20,rb:21,g:3.4,T:'N',u:fase(t,.1+i*.1,.5+i*.1)})).join('');
  c+=PM.map((p,i)=>va(p,PN[U[i]],{ra:24,rb:26,g:2.2,c:i===0&&U[i]===2?-38:10,T:f>.5&&A[i]?(mal[i]?'Q':'S'):'N',color:f>.5&&A[i]?'':C.suave,guion:true,u:fase(t,.5,1)})).join('');
  const bola=(p,s,on,T)=>punto(...p,17,on&&f>.5?C[T]:C.caja,on&&f>.5?C.lamina:C.tinta,2.2)+fuerte(p[0],p[1]+6,s,on&&f>.5?C.sobre:C.tinta,17);
  c+=op(t,PM.map((p,i)=>bola(p,i+1,A[i],mal[i]?'Q':'S')).join('')+PN.map((p,i)=>bola(p,ABC[i],B[i],'S')).join(''));
  const es=!roto.some(Boolean),va1=!mal.some(Boolean);
  c+=op(t,juicio(34,308,es?1:0,es?'respeta las flechas':'rompe una flecha'))+op(f,mat(334,40,K.s,{t:18,color:C.St})+juicio(400,308,va1?1:0,va1?'lo que cumple la fórmula la sigue cumpliendo':'alguien deja de cumplirla',{t:15.5}));
  return [lamina('',c,{w:680,h:336,desc:'Dos gráficas, una función entre sus vértices y los que cumplen una fórmula en cada una'})];
 },
 lee({k,u,f}){const U=u.map(red),K=VIA[cual(k)],A=veces(4,i=>K.f(i,enM,4)),B=veces(3,i=>K.f(i,enN,3)),m=veces(4,i=>i).filter(i=>A[i]&&!B[U[i]]);return FM.some(([a,b])=>!enN(U[a],U[b]))?`Una flecha de ${v('M')} no cae en ninguna flecha de ${v('N')}, así que esto no es un homomorfismo.`:f<.5?`Cada flecha de ${v('M')} cae en una flecha de ${v('N')}. Es un <b>homomorfismo</b>.`:m.length?`${m.length===1?'El vértice':'Los vértices'} ${lista(m.map(i=>i+1))} ${m.length===1?'cumple':'cumplen'} la fórmula en ${v('M')}, pero su imagen no la cumple en ${v('N')}. La <b>negación no viaja</b>.`:`Todo el que cumple la fórmula en ${v('M')} llega a alguien que la cumple en ${v('N')}.`},
 meta:({u})=>u.every(x=>red(x)===2)
});

// ---------- 20.1 Escoger la regla que sigue ----------
const LINEA=['y','y · 1','y · (x · z)','(y · x) · z','1 · z','z'],REGLA=[{s:'a · 1 = a ,   1 · a = a',T:'X'},{s:'a · (b · c) = (a · b) · c',T:'R'},{s:'y · x = 1',T:'T'},{s:'x · z = 1',T:'Y'}],SIGUE=[0,3,1,2,0],LY=i=>42+i*50;
const deduce=escena({
 tam:[680,336],controles:[],sueltos:['n','e'],
 inicio:{n:0,e:0,t:0},libre:{t:1},ajuste:{n:0,e:0,t:1},
 pasos:[{ms:1500,a:{t:1}},{ms:2000,a:{n:2}},{ms:1500,a:{n:3}},{ms:2000,a:{n:5}}],
 zonas:({n})=>REGLA.map((r,i)=>({x:394,y:60+i*62,w:272,h:50,nombre:`Usar ${r.s}`,parche:n>=4.5?{n:0,e:0}:SIGUE[red(n)]===i?{n:red(n)+1,e:0}:{e:i+1},ms:n>=4.5?0:420})),
 dibuja({n,e,t}){
  let c=op(t,texto(394,38,'Lo que se puede usar',C.grafito,15.5,'start'));
  c+=LINEA.map((s,i)=>{const o=i?fase(n,i-.75,i):t,fin=i===5;return op(o,(i?mat(44,LY(i)+7,'=',{t:23,color:C.grafito}):'')+rect(66,LY(i)-19,170,38,fin?C.Ss:i?C.niebla:C.Xs,'none',0,11)+mat(151,LY(i)+7.5,s,{t:21,color:fin?C.St:C.tinta}))}).join('');
  c+=SIGUE.map((k,i)=>op(fase(n,i+.4,i+1),trazo(`M242 ${LY(i)+4}q14 21 0 42`,C[REGLA[k].T],2.6)+punto(264,LY(i)+25,6.5,C[REGLA[k].T]))).join('');
  c+=op(t,REGLA.map((r,i)=>{const mal=red(e)===i+1,y=60+i*62;return rect(394,y,272,50,mal?C.Qs:C[r.T+'s'],mal?C.Q:C[r.T],2.2,13)+mat(530,y+32,r.s,{t:i?21:18.5,color:mal?C.Qt:C[r.T+'t']})}).join(''));
  return [lamina('',c,{w:680,h:336,desc:'Una demostración escrita renglón por renglón y las reglas que se pueden usar'})];
 },
 lee({n,e}){const k=red(n);return red(e)?`Esa regla no sirve para cambiar ${v('y')} en ${v('z')} desde el último renglón. Prueba con otra.`:k>=5?`Se llegó de ${v('y')} a ${v('z')}. Quedó <b>demostrado</b> que ${v('y')}·${v('x')} = 1 ∧ ${v('x')}·${v('z')} = 1 ⊢ ${v('y')} = ${v('z')}.`:k?`Van ${plural(k,'paso','pasos')}. Cada uno usa un axioma o una de las dos hipótesis.`:`Hay que llegar de ${v('y')} a ${v('z')}.`},
 meta:({n,e})=>red(n)>=5&&!red(e)
});

// ---------- 20.2 Las fórmulas con p y q ----------
const AXPQ=[{s:'p ⊢ q',f:(p,q)=>!p||q},{s:'q ⊢ p',f:(p,q)=>!q||p},{s:'⊤ ⊢ p ∨ q',f:(p,q)=>p||q},{s:'p ∧ q ⊢ ⊥',f:(p,q)=>!(p&&q)}],MOD=[[0,0],[1,0],[0,1],[1,1]];
const FPQ=[{s:'⊤',p:[176,36],f:()=>1},{s:'p ∨ q',p:[176,102],f:(p,q)=>p||q},{s:'p',p:[88,172],f:p=>p},{s:'q',p:[264,172],f:(p,q)=>q},{s:'p ∧ q',p:[176,242],f:(p,q)=>p&&q},{s:'⊥',p:[176,308],f:()=>0}],ORD=[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]];
const quedan=a=>MOD.filter(m=>AXPQ.every((x,i)=>!(a[i]>.5)||x.f(...m)));
const clases=a=>{const M=quedan(a),h=FPQ.map(F=>M.map(m=>F.f(...m)?1:0).join('')+'|'),k=[...new Set(h)];return k.map(q=>FPQ.map((_,i)=>i).filter(i=>h[i]===q))};
const donde6=a=>{const w=[];clases(a).forEach(g=>{const x=g.reduce((s,i)=>s+FPQ[i].p[0],0)/g.length,y=g.reduce((s,i)=>s+FPQ[i].p[1],0)/g.length;g.forEach(i=>w[i]=[x,y])});return w};
const formulasPQ=escena({
 tam:[680,344],controles:[],sueltos:['a'],
 inicio:{a:[0,0,0,0],t:0,m:0},libre:{t:1,m:1},ajuste:{a:[1,0,0,0],t:1,m:1},
 pasos:[{ms:1900,a:{t:1,m:1},ventana:{t:[0,.6],m:[.5,1]}},{ms:1700,a:{a:[1,0,0,0]}},{ms:1900,a:{a:()=>[0,0,1,1]}},{ms:1900,a:{a:()=>[1,1,1,1]}}],
 zonas:({a})=>AXPQ.map((x,i)=>({x:392,y:26+i*46,w:274,h:38,nombre:`Axioma ${x.s}, ${a[i]>.5?'puesto':'sin poner'}`,puesta:a[i]>.5,parche:{a:cambia(a,i,q=>q>.5?0:1)},ms:620})),
 dibuja({a,t,m}){
  const lo=a.map(x=>x>.98?1:0),hi=a.map(x=>x>.02?1:0),f=Math.max(0,...a.map(x=>x%1)),A=donde6(lo),B=donde6(hi),P=FPQ.map((_,i)=>[mezcla(A[i][0],B[i][0],f),mezcla(A[i][1],B[i][1],f)]);let c='';
  c+=op(t,ORD.map(([i,j])=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])>24?linea([P[i],P[j]],C.suave,2.6):'').join(''));
  const quieto=f<.02||f>.98,g=quieto?clases(f>.98?hi:lo):FPQ.map((_,i)=>[i]);
  c+=g.map(k=>{const s=k.map(i=>FPQ[i].s).join(' = '),[x,y]=P[k[0]],w=Math.max(46,s.length*9.6+24);return op(t,rect(x-w/2,y-19,w,38,k.length>1?C.Ps:C.Xs,k.length>1?C.P:C.X,2.2,19)+mat(x,y+7,s,{t:20,color:k.length>1?C.Pt:C.Xt}))}).join('');
  c+=op(t,AXPQ.map((x,i)=>{const on=a[i]>.5,y=26+i*46;return rect(392,y,274,38,on?C.Rs:C.caja,on?C.R:C.linea,on?2.4:1.6,11)+rect(406,y+10,18,18,on?C.R:C.caja,on?C.R:C.suave,2,5)+(on?trazo(`M410 ${y+19}l4 4 7 -8`,C.sobre,2.4):'')+mat(442,y+26,x.s,{t:20,ancla:'start',color:on?C.Rt:C.tinta})}).join('')+texto(392,244,'Modelos que quedan',C.grafito,15.5,'start'));
  const M=quedan(a);
  c+=op(m,MOD.map((q,i)=>{const on=M.includes(q),x=392+i*69,s=q[0]&&q[1]?'p, q':q[0]?'p':q[1]?'q':'nada';return rect(x,256,62,46,on?C.Ss:C.niebla,on?C.S:'none',2.2,10)+(s==='nada'?texto(x+31,285,s,on?C.St:C.suave,15.5):mat(x+31,286,s,{t:20,color:on?C.St:C.suave}))+(on?'':no(x+55,297,8))}).join(''));
  return [lamina('',c,{w:680,h:344,desc:'Las fórmulas que se escriben con p y q, ordenadas por implicación, y los axiomas que las identifican'})];
 },
 lee({a}){const n=clases(a).length,m=quedan(a).length;return m?`Quedan ${plural(n,'fórmula distinta','fórmulas distintas')} y ${plural(m,'modelo','modelos')}. ${n===2?'Cada fórmula es verdadera o falsa.':'Las que se demuestran equivalentes son la misma.'}`:'No queda ningún modelo. La teoría es <b>contradictoria</b>: demuestra que ⊤ ⊢ ⊥, y todas las fórmulas son la misma.'},
 meta:({a})=>clases(a).length===2
});

// ---------- 19.2 El plano afín con nueve puntos ----------
const AX=x=>82+x*112,AY=y=>272-y*104,m3=x=>((x%3)+3)%3,cx=i=>red(i)%3,cy=i=>Math.floor(red(i)/3);
// Una recta es una dirección (0, 1 y −1 son pendientes, y 9 es la vertical) y el lugar donde corta al eje.
const rectaDe=(p,q)=>{const a=m3(cx(q)-cx(p)),b=m3(cy(q)-cy(p));if(!a&&!b)return null;const d=!a?9:!b?0:a===b?1:-1;return [d,d===9?cx(p):m3(cy(p)-d*cx(p))]};
const porDonde=(d,i)=>[d,d===9?cx(i):m3(cy(i)-d*cx(i))],puntosDe=([d,b])=>veces(9,i=>i).filter(i=>d===9?cx(i)===b:cy(i)===m3(d*cx(i)+b));
// La recta da la vuelta por el borde: se dibujan los pedazos que caen en el cuadro.
const pedazosDe=([d,b])=>{
 if(d===9)return [[[b,-.5],[b,2.5]]];if(!d)return [[[-.5,b],[2.5,b]]];
 return [-3,0,3,6].flatMap(k=>{const c=b+k,a=d>0?Math.max(-.5,-.5-c):Math.max(-.5,c-2.5),z=d>0?Math.min(2.5,2.5-c):Math.min(2.5,c+.5);return z-a>.01?[[[a,d*a+c],[z,d*z+c]]]:[]})};
const trazaRecta=(R,T,g,extra='')=>pedazosDe(R).map(q=>linea(q.map(([x,y])=>[AX(x),AY(y)]),C[T],g,'none',extra)).join('');
const DORADOS=[6,1,5],nomP=i=>`(${cx(i)}, ${cy(i)})`,ecuR=([d,b])=>d===9?`x = ${b}`:`y = ${d===0?b:(d===1?'x':'−x')+(b?' + '+b:'')}`;
const planoDe=w=>{const L=rectaDe(w[0],w[1]);if(!L)return null;const M=porDonde(L[0],w[2]),o=[0,1,2].filter(b=>b!==L[1]&&b!==M[1]);return {L,M,N:[L[0],o[0]],misma:L[1]===M[1]}};
const planoAfin=escena({
 tam:[690,346],controles:[],sueltos:['w'],
 inicio:{w:[3,1,5],t:0,a:0,b:0,g:0,o:0},libre:{t:1,a:1,b:1,g:1,o:1},ajuste:{w:[0,3,2],t:1,a:1,b:1,g:1,o:1},
 pasos:[{ms:1600,a:{t:1}},{ms:1800,a:{a:1}},{ms:1800,a:{b:1}},{ms:1800,a:{g:1}}],
 zonas:({w})=>veces(9,i=>({x:AX(cx(i)),y:AY(cy(i)),r:30,nombre:`Punto ${nomP(i)}${red(w[2])===i?', el último que escogiste':''}`,puesta:w.some(x=>red(x)===i),parche:{w:red(w[2])===i?w.map(red):[red(w[1]),red(w[2]),i]},ms:0})),
 dibuja({w,t,a,b,g,o}){
  const Q=planoDe(w);let c=op(t,rect(AX(-.5),AY(2.5),AX(2.5)-AX(-.5),AY(-.5)-AY(2.5),C.caja,C.linea,1.6,10));
  if(Q)c+=(Q.misma?'':op(g,trazaRecta(Q.N,'N',3,'stroke-dasharray="3 9"'))+op(b,trazaRecta(Q.M,'S',5.5)))+op(a,trazaRecta(Q.L,'X',5.5));
  c+=veces(9,i=>{const p=[AX(cx(i)),AY(cy(i))],L=Q&&puntosDe(Q.L).includes(i)&&a>.5,M=Q&&puntosDe(Q.M).includes(i)&&b>.5;return op(fase(t,i*.06,.45+i*.06),(DORADOS.includes(i)?op(o,punto(...p,20,'none',C.P,3.4,'stroke-dasharray="7 5"')):'')+punto(...p,13,L?C.X:M?C.S:C.caja,L||M?C.lamina:C.tinta,2.4))}).join('');
  c+=op(t,[0,1,2].map(i=>texto(AX(i),AY(-.5)+20,i,C.grafito,15)+texto(AX(-.5)-13,AY(i)+5,i,C.grafito,15)).join(''));
  if(Q){
   const caja=(y,T,s,R,q)=>op(q,rect(398,y,276,58,C[T+'s'],'none',0,14)+texto(414,y+24,s,C[T+'t'],16,'start','font-weight="650"')+texto(660,y+24,ecuR(R),C[T+'t'],16,'end')+texto(414,y+46,puntosDe(R).map(nomP).join(', '),C.tinta,15.5,'start'));
   c+=caja(26,'X','La recta',Q.L,a)+(Q.misma?op(b,rect(398,94,276,58,C.niebla,'none',0,14)+texto(414,128,'el tercer punto está en la recta',C.grafito,16,'start')):caja(94,'S','Su paralela',Q.M,b));
   c+=op(b,juicio(412,186,1,'por dos puntos pasa una recta')+juicio(412,218,1,'por un punto pasa una paralela'));
   c+=op(g,rect(398,246,276,58,C.niebla,'none',0,14)+texto(536,270,'9 puntos y 12 rectas,',C.tinta,16)+texto(536,291,'en 4 direcciones',C.tinta,16));
  }
  return [lamina('',c,{w:690,h:346,desc:'Nueve puntos en tres renglones y tres columnas, una recta que pasa por tres de ellos y su paralela'})];
 },
 lee({w,a,b}){const Q=planoDe(w);return a<.5?'Las coordenadas son restos al dividir entre 3.':!Q?'Escoge dos puntos distintos.':b<.5?`La recta tiene tres puntos: ${lista(puntosDe(Q.L).map(nomP))}.`:Q.misma?'El tercer punto está en la recta, así que la paralela que pasa por él es la misma recta.':`Las dos rectas no se tocan. Quedan libres ${lista(puntosDe(Q.N).map(nomP))}, que también forman una recta.`},
 meta:({w})=>{const Q=planoDe(w);return !!Q&&!Q.misma&&puntosDe(Q.N).every(i=>DORADOS.includes(i))}
});

// ---------- 19.6 El anillo de las funciones continuas ----------
const TT=t=>60+t*58,VV=y=>156-y*47,PEND=.42,valorX=(t,h,w)=>h+Math.max(0,Math.abs(t-5)-w)*PEND;
// Los lugares donde x vale k: nada, unos puntos, un intervalo o todo.
const dondeVale=(k,h,w)=>{const d=(k-h)/PEND;if(d<-1e-9)return {pts:[],int:null};if(Math.abs(d)<1e-9)return w>=5?{pts:[],int:[0,10]}:w>0?{pts:[],int:[5-w,5+w]}:{pts:[5],int:null};const u=w+d;return u<5?{pts:[5-u,5+u],int:null}:{pts:[],int:null}};
const quita=Z=>{const c=Z.int?Z.int:null,q=[];let a=0;const cortes=c?[c]:Z.pts.map(p=>[p,p]);for(const [m,n] of cortes){if(m>a)q.push([a,m]);a=n}if(a<10)q.push([a,10]);return q}; // lo que queda al quitarlo
const faltan=(h,w)=>{const Z=dondeVale(0,h,w);return Z.int?(Z.int[0]<=0?[]:Z.int):Z.pts};
const esCampo=escena({
 tam:[690,392],
 controles:[barra('h','Subir o bajar x',-.8,.8,.1,'X',x=>cifra(x,1)),barra('w','Lo plano',0,5,.5,'N',x=>cifra(x,1))],
 inicio:{h:0,w:.9,t:0,a:0,b:0,d:0},libre:{t:1,a:1,b:1,d:1},ajuste:{h:-.5,w:.5,t:1,a:1,b:1,d:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1900,a:{a:1}},{ms:1900,a:{b:1}},{ms:1700,a:{d:1}}],
 dibuja({h,w,t,a,b,d}){
  const H=Math.abs(h)<.03?0:h,W=w>4.93?5:w,Z=dondeVale(0,H,W),U=dondeVale(1,H,W),F=faltan(H,W),n=80;let c='';
  c+=op(t,linea([[TT(0),VV(0)],[TT(10),VV(0)]],C.suave,1.6)+linea([[TT(0),VV(1)],[TT(10),VV(1)]],C.linea,1.4,'none','stroke-dasharray="4 6"')+texto(TT(0)-12,VV(0)+5,0,C.grafito,15,'end')+texto(TT(0)-12,VV(1)+5,1,C.grafito,15,'end'));
  c+=linea(veces(Math.max(2,Math.round(n*Math.min(1,t))+1),i=>{const u=10*i/n;return [TT(u),Math.max(12,VV(valorX(u,H,W)))]}),C.X,4)+op(fase(t,.6,1),mat(TT(10)+18,Math.max(26,VV(valorX(10,H,W))+20),'x',{t:23,color:C.Xt}));
  const franja=(y,T,s,q,o)=>op(o,linea([[TT(0),y],[TT(10),y]],C.linea,1.4)+q.map(([m,k])=>rect(TT(m),y-6,TT(k)-TT(m),12,C[T],'none',0,0)+(m>0?punto(TT(m),y,6.5,C.lamina,C[T],2.6):'')+(k<10?punto(TT(k),y,6.5,C.lamina,C[T],2.6):'')).join('')+mat(TT(0)-10,y+6,s,{t:17,color:C[T+'t'],ancla:'end'}));
  c+=franja(232,'X','x≠0',quita(Z),a)+franja(262,'Y','x≠1',quita(U),a*(1-.55*b))+franja(292,'S','x=0',Z.int?[Z.int]:[],b);
  c+=op(b,F.map(u=>linea([[TT(u),VV(0)],[TT(u),304]],C.Q,1.8,'none','stroke-dasharray="3 5"')+punto(TT(u),VV(0),7,C.Q,C.lamina,2)).join(''));
  c+=op(a,juicio(74,340,1,'x o 1 − x es invertible'))+op(b,juicio(376,340,F.length?0:1,'x es cero o invertible'))+op(d,juicio(376,372,1,'lo es, salvo en unos puntos'));
  return [lamina('',c,{w:690,h:392,desc:'La gráfica de una función continua, y abajo los lugares donde no vale cero, donde no vale uno y donde es la función cero'})];
 },
 lee({h,w,b}){const H=Math.abs(h)<.03?0:h,W=w>4.93?5:w,F=faltan(H,W);return b<.5?'Donde '+v('x')+' no vale 0 tiene inverso, y donde no vale 1, lo tiene 1 − '+v('x')+'.':!F.length?(H===0?v('x')+' es la función cero. <b>Cumple el axioma.</b>':v('x')+' nunca vale cero. <b>Cumple el axioma.</b>'):`En ${F.length===1?'un punto':'dos puntos'} ${v('x')} vale cero, pero en ninguna vecindad es la función cero. Ahí no se cumple.`},
 meta:({h,w})=>!faltan(Math.abs(h)<.03?0:h,w>4.93?5:w).length
});

return {idioma,escoge,cuantos,viaja,deduce,formulasPQ,planoAfin,esCampo};
})();
const m_escenas_sintaxis_js=(()=>{
// Capítulo 20. Componer palabras, y los «existe» que dan uno solo.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,uno,v,lista,juicio}=m_dibujo_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x);

// ---------- 20.2 Componer es sustituir ----------
const PF=['x','y','xy','yx'],PG=['xy','yx','xyx','yxy'],COLOR={x:'X',y:'Y'},PASO=39;
const cuenta=(s,l)=>[...s].filter(c=>c===l).length,pot=(l,n)=>n?l+(n>1?'^'+n:''):'';
const armada=e=>{const f={x:PF[cual(e.p)],y:PF[cual(e.q)]},g=PG[cual(e.g)],w=[...g].map(l=>f[l]);return {f,g,w,todo:w.join('')}};
const cuentaDe=(x,y,l,r=17)=>punto(x,y,r,C[COLOR[l]+'s'],C[COLOR[l]],2.4)+mat(x,y+6.5,l,{t:21,color:C[COLOR[l]+'t']});
// Una matriz chica entre paréntesis. Devuelve el dibujo y su ancho.
const matriz=(x,y,M,color)=>{const w=M[0].length*23+14,h=M.length*25+4,a=x+4,b=x+w-4,u=y-h/2,d=y+h/2;
 return [trazo(`M${a+6} ${u}Q${a-3} ${y} ${a+6} ${d}M${b-6} ${u}Q${b+3} ${y} ${b-6} ${d}`,C.grafito,2)+M.map((r,i)=>r.map((k,j)=>texto(x+18.5+j*23,u+20+i*25,k,color,18,'middle','font-weight="600"')).join('')).join(''),w]};
const sustituye=escena({
 tam:[700,330],
 controles:[elige('p','x va a dar a',PF,'X'),elige('q','y va a dar a',PF,'Y'),elige('g','La palabra g',PG,'N'),elige('c','El orden',['importa','no importa'],'R')],
 inicio:{p:uno(2,4),q:uno(1,4),g:uno(2,4),c:[1,0],t:0,a:0,b:0},libre:{t:1,a:1,b:1},ajuste:{p:uno(2,4),q:uno(1,4),g:uno(0,4),c:[1,0],t:1,a:1,b:1},
 pasos:[{ms:1700,a:{t:1}},{ms:1500,a:{a:1}},{ms:2300,a:{b:1}},{ms:2100,a:{c:[0,1]}}],
 dibuja(e){
  const {t,a,b,c}=e,{f,g,w,todo}=armada(e),s=fase(c[1],0,1),HUECO=24,total=todo.length*PASO+(w.length-1)*HUECO;let d='',x=64+(410-total)/2;
  const grupos=w.map((p,i)=>{const r={l:g[i],p,x,w:p.length*PASO};x+=r.w+HUECO;return r});
  const orden=[...todo].map((l,i)=>[l,i]).sort((m,n)=>m[0]<n[0]?-1:m[0]>n[0]?1:m[1]-n[1]).map(q=>q[1]),junto=64+(410-todo.length*PASO)/2;
  // Arriba, la flecha f: a dónde va cada letra.
  const FX={x:76,y:286};
  d+=op(t,mat(34,51,'f',{t:25})+['x','y'].map(l=>cuentaDe(FX[l]+17,44,l)+mat(FX[l]+58,51,'↦',{t:22,color:C.suave})+[...f[l]].map((m,j)=>cuentaDe(FX[l]+98+j*PASO,44,m)).join('')).join(''));
  // En medio, g, con cada letra encima de la palabra que le toca.
  d+=op(a,mat(34,139,'g',{t:25}));
  d+=op(b*(1-s),grupos.map(q=>{const m=q.x+q.w/2;return `<path d="M${m-11} 150L${q.x-3} 216H${q.x+q.w+3}L${m+11} 150Z" fill="${C[COLOR[q.l]+'s']}" fill-opacity=".75"/>`+rect(q.x-3,216,q.w+6,50,C[COLOR[q.l]+'s'],'none',0,12)}).join(''));
  d+=op(a,grupos.map(q=>cuentaDe(q.x+q.w/2,132,q.l)).join(''));
  // Abajo, la composición. Cada letra baja desde f, y si el orden no importa, se acomodan por color.
  let n=0;const baja=fase(b,.1,1);
  d+=op(b,mat(34,248,'g∘f',{t:22}));
  d+=op(fase(b,0,.25),grupos.map(q=>[...q.p].map((l,j)=>{const i=n++,k=orden.indexOf(i),X1=mezcla(q.x+PASO*(j+.5),junto+PASO*(k+.5),s);return cuentaDe(mezcla(FX[q.l]+98+j*PASO,X1,baja),mezcla(44,241,baja),l)}).join('')).join(''));
  // A la derecha, lo que quedó escrito.
  const A=cuenta(todo,'x'),B=cuenta(todo,'y');
  d+=op(b*(1-s),rect(506,196,180,90,C.Rs,'none',0,14)+texto(596,222,'la composición',C.Rt,15.5)+mat(596,262,todo,{t:27,color:C.Rt}));
  if(s>0){
   const y=234;let z=489;const parte=(R,col)=>{const [q,an]=matriz(z,y,R,col);z+=an;return q};
   d+=op(s,rect(484,90,206,196,C.Rs,'none',0,14)+texto(587,118,'la composición',C.Rt,15.5)+mat(587,158,pot('x',A)+pot('y',B)||'1',{t:28,color:C.Rt})+texto(587,193,'y con matrices',C.Rt,15.5)
    +parte([[cuenta(g,'x'),cuenta(g,'y')]],C.tinta)+parte([[cuenta(f.x,'x'),cuenta(f.x,'y')],[cuenta(f.y,'x'),cuenta(f.y,'y')]],C.tinta)+mat((z+=9)-1,y+7,'=',{t:21,color:C.grafito})+((z+=7),'')+parte([[A,B]],C.Rt));
  }
  return [lamina('',d,{w:700,h:330,desc:'Dos palabras que forman una flecha, otra palabra, y el resultado de cambiar cada letra de la segunda por la palabra que le toca'})];
 },
 lee(e){const {f,g,todo}=armada(e),s=e.c[1]>.5,A=cuenta(todo,'x'),B=cuenta(todo,'y');return e.a<.5?`${v('f')} manda (${v('x')}, ${v('y')}) en (${v(f.x)}, ${v(f.y)}).`:e.b<.5?`${v('g')} manda (${v('x')}, ${v('y')}) en ${v(g)}.`:s?`Solo importa cuántas hay: ${plural(A,'equis','equis')} y ${plural(B,'ye','yes')}.`:`${v('g')} ∘ ${v('f')} manda (${v('x')}, ${v('y')}) en <b>${v(todo)}</b>.`},
 meta:e=>armada(e).todo==='xyyx'&&e.c[1]<.5
});

// ---------- 20.4 A lo más una por columna ----------
const FORM=[{l:'inverso',s:'x·y = 1',q:'∃y (x·y = 1)',f:(x,y,n)=>x*y%n===1%n,dem:1},{l:'raíz',s:'y^2 = x',q:'∃y (y^2 = x)',f:(x,y,n)=>y*y%n===x,dem:0},{l:'casi inverso',s:'x^2·y = x  ∧  x·y^2 = y',q:'∃y (x^2·y = x ∧ x·y^2 = y)',f:(x,y,n)=>x*x*y%n===x&&x*y*y%n===y,dem:1}];
const columnas=(k,n)=>veces(n,x=>veces(n,y=>y).filter(y=>FORM[k].f(x,y,n)));
const unica=escena({
 tam:[700,366],
 controles:[elige('w','La fórmula',FORM.map(f=>f.l),'X'),barra('n','El anillo ℤ/n',2,8,1,'S',x=>'n = '+red(x))],
 inicio:{w:[1,0,0],n:7,t:0,j:0},libre:{t:1,j:1},ajuste:{w:[0,1,0],n:7,t:1,j:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1700,a:{n:6}},{ms:2100,a:{w:[0,1,0],n:7}},{ms:1700,a:{j:1}}],
 dibuja({w,n,t,j}){
  const k=cual(w),N=red(n),L=278/n,X=i=>70+(i+.5)*L,Y=i=>302-(i+.5)*L,S=columnas(k,N),ve=Math.min(1,Math.max(0,1-2*Math.abs(n-N)),Math.max(0,2*w[k]-1)),r=Math.min(12,L*.3),max=Math.max(...S.map(s=>s.length)),F=FORM[k];let c='';
  c+=op(t,rect(70,24,278,278,C.caja,C.linea,1.6,8)+veces(N,i=>S[i].length?op(ve,rect(X(i)-L/2+2,26,L-4,274,C[S[i].length>1?'Qs':'Ss'],'none',0,6)):'').join('')+veces(N-1,i=>linea([[X(i)+L/2,24],[X(i)+L/2,302]],C.linea,1.1)+linea([[70,Y(i)-L/2],[348,Y(i)-L/2]],C.linea,1.1)).join(''));
  c+=op(t,veces(N,i=>texto(X(i),321,i,C.grafito,15)+texto(58,Y(i)+5,i,C.grafito,15)).join('')+mat(364,322,'x',{t:20,ancla:'start',color:C.Xt})+mat(56,20,'y',{t:20,color:C.Yt}));
  c+=S.map((s,x)=>s.map(y=>op(ve*fase(t,.15+.5*x/N,.55+.45*x/N),punto(X(x),Y(y),r,s.length>1?C.Q:C.S,C.lamina,2))).join('')).join('');
  // Lo que escoge la fórmula con «existe» es la sombra sobre el eje.
  c+=op(t,S.map((s,x)=>s.length?op(ve,linea([[X(x)-L*.32,337],[X(x)+L*.32,337]],s.length>1?C.Q:C.S,6)):'').join('')+texto(70,360,'la sombra',C.grafito,15,'start'));
  c+=op(t,rect(392,24,296,70,C.Xs,'none',0,14)+op(Math.max(.15,ve),mat(540,67,F.s,{t:k===2?21:26,color:C.Xt}))+rect(392,106,296,84,C.niebla,'none',0,14)+texto(410,134,'Los que tienen solución',C.grafito,15.5,'start')+op(ve,texto(410,167,S.every(s=>!s.length)?'ninguno':S.map((s,x)=>s.length?x:-1).filter(x=>x>=0).join(', '),C.tinta,19,'start','font-weight="650"')));
  c+=op(t*ve,juicio(402,222,max<2?1:0,'aquí, a lo más una por columna'))+op(j*Math.max(0,2*w[k]-1),juicio(402,258,F.dem,'se demuestra que es única')+texto(422,290,F.dem?'La fórmula con ∃ es cartesiana.':'La fórmula con ∃ no es cartesiana.',C.grafito,15.5,'start'));
  return [lamina('',c,{w:700,h:366,desc:'Las soluciones de una ecuación con dos incógnitas en los restos al dividir entre un número, puestas en columnas'})];
 },
 lee({w,n}){const k=cual(w),N=red(n),S=columnas(k,N),x=S.findIndex(s=>s.length>1);return x>=0?`Para ${v('x')} = ${x} hay ${S[x].length} soluciones: ${lista(S[x])}. No se puede decir «la» solución.`:FORM[k].dem?'En cada columna hay a lo más un punto, y así es en todos los anillos conmutativos.':`En este anillo cada columna tiene a lo más un punto. En otros no.`},
 meta:({w,n})=>cual(w)===1&&columnas(1,red(n)).every(s=>s.length<2)
});

return {sustituye,unica};
})();
const m_escenas_clasifica_js=(()=>{
// Capítulos 21 y 22. Modelos, topos clasificantes, teorías que se vuelven topologías y el puente.
const {C,lamina,texto,fuerte,mat,rect,punto,linea,trazo,op,fase,mezcla,cual,elige,barra,veces,uno,si,no,v,cifra,lista}=m_dibujo_js;
const {va,ronda}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x),cambia=(a,i,f)=>a.map((x,j)=>j===i?f(x):x),pon=(n,...ps)=>veces(n,i=>ps.includes(i)?1:0);
// Un renglón que se marca, para los axiomas que se ponen y se quitan.
const casilla=(x,y,w,h,s,on,T='R',t=19)=>rect(x,y,w,h,on?C[T+'s']:C.caja,on?C[T]:C.linea,on?2.4:1.6,11)+rect(x+12,y+h/2-9,18,18,on?C[T]:C.caja,on?C[T]:C.suave,2,5)+(on?trazo(`M${x+16} ${y+h/2}l4 4 7 -8`,C.sobre,2.4):'')+mat(x+46,y+h/2+t*.34,s,{t,ancla:'start',color:on?C[T+'t']:C.tinta});

// ---------- 21.1 Un número, visto desde un espacio ----------
const FN=x=>2+1.25*Math.sin(9*x+.35)*(1-.42*x)+.55*x,XN=x=>66+x*392,YN=y=>238-y*50,MIL=veces(481,i=>i/480);
const tramos=f=>{const r=[];let a=null;MIL.forEach((x,i)=>{const d=f(FN(x));if(d&&a===null)a=x;if(a!==null&&(!d||i===480)){r.push([a,d?x:MIL[i-1]]);a=null}});return r};
const cruces=c=>MIL.slice(1).filter((x,i)=>(FN(x)-c)*(FN(MIL[i])-c)<0||FN(x)===c).length;
const cortadura=escena({
 tam:[700,350],
 controles:[barra('p','p',.5,3.5,.25,'X'),barra('q','q',.5,3.5,.25,'Y')],
 inicio:{p:1.5,q:2.5,t:0,a:0,b:0},libre:{t:1,a:1,b:1},ajuste:{p:1.25,q:2.75,t:1,a:1,b:1},
 pasos:[{ms:1900,a:{t:1}},{ms:1600,a:{a:1}},{ms:1600,a:{b:1}},{ms:1900,a:{p:2.5,q:1.5}}],
 dibuja({p,q,t,a,b}){
  let c=op(t,veces(5,y=>linea([[XN(0),YN(y)],[XN(1),YN(y)]],C.linea,1.2)+texto(50,YN(y)+5,y,C.grafito,14,'end')).join('')+mat(478,252,'X',{t:23}));
  const ps=MIL.filter((_,i)=>i%4===0&&i/480<=t+.001).map(x=>[XN(x),YN(FN(x))]);
  c+=op(a,linea([[XN(0),YN(p)],[XN(1),YN(p)]],C.X,2.2,'none','stroke-dasharray="8 6"')+mat(472,YN(p)+6,'p',{t:21,ancla:'start',color:C.Xt}))+op(b,linea([[XN(0),YN(q)],[XN(1),YN(q)]],C.Y,2.2,'none','stroke-dasharray="8 6"')+mat(Math.abs(p-q)<.3?490:472,YN(q)+6,'q',{t:21,ancla:'start',color:C.Yt}));
  c+=linea(ps,C.S,4.4)+op(fase(t,.2,.7),mat(XN(.115),YN(3.62),'f',{t:24,color:C.St}));
  const barras=(y,T,f,o,s)=>op(o,linea([[XN(0),y],[XN(1),y]],C.linea,3)+tramos(f).map(([u,w])=>linea([[XN(u)+4,y],[XN(w)-4,y]],C[T],9)).join('')+mat(472,y+6,s,{t:19,ancla:'start',color:C[T+'t']}));
  c+=barras(286,'X',y=>y>p+1e-9,a,'p < x')+barras(318,'Y',y=>y<q-1e-9,b,'x < q');
  const L=p<q-1e-6,pil=(y,on,s1,s2,ok)=>rect(546,y,142,84,on?C.Ss:C.niebla,on?C.S:'none',2.2,14)+mat(617,y+30,s1,{t:19,color:on?C.St:C.grafito})+texto(617,y+58,s2,on?C.St:C.grafito,14.5,'middle',on?'font-weight="650"':'');
  c+=op(b,pil(44,L,'p < q','los dos cubren')+pil(146,!L,'q ≤ p','no se enciman'));
  return [lamina('',c,{w:700,h:350,desc:'Una función continua con valores reales y los abiertos donde es mayor que p y donde es menor que q'})];
 },
 lee({p,q,a,b}){const n=Math.abs(p-q)<1e-6?cruces(p):0;return a<.5?`En cada punto de ${v('X')} hay un número, el valor de ${v('f')}.`:b<.5?`Donde ${v('f')} es mayor que ${v('p')} hay un <b>abierto</b> de ${v('X')}.`:p<q-1e-6?`Como ${v('p')} es menor que ${v('q')}, en cada punto la función es mayor que ${v('p')} o menor que ${v('q')}.`:n?`Los dos abiertos no se enciman, y les ${n===1?'falta':'faltan'} <b>${plural(n,'punto','puntos')}</b>, donde la función vale ${cifra(p)}.`:`Ningún número es mayor que ${v('p')} y menor que ${v('q')} a la vez, así que los abiertos no se enciman.`},
 meta:({p,q})=>Math.abs(p-q)<1e-6&&cruces(p)===2
});

// ---------- 21.2 Tomar coordenadas ----------
const FICHA=[{s:'a',T:'X'},{s:'b',T:'Y'},{s:'c',T:'T'}],AR3=i=>112+i*124,AB4=j=>66+j*108,pieza=(x,y,k,o=1)=>op(o,rect(x-32,y-26,64,52,C[FICHA[k].T],C.lamina,2.4,13)+mat(x,y+8,FICHA[k].s,{t:25,color:C.sobre}));
const reindexa=escena({
 tam:[680,336],controles:[],sueltos:['s'],
 inicio:{s:[0,1,2,2],t:0,f:0},libre:{t:1,f:1},ajuste:{s:[0,0,1,2],t:1,f:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1900,a:{f:1}},{ms:1600,a:{s:()=>[1,0,2,2]}},{ms:1600,a:{s:()=>[0,0,0,0]}}],
 zonas:({s})=>s.map((x,j)=>({x:AB4(j)-34,y:236,w:68,h:56,nombre:`En el lugar ${j+1} va la ${red(x)+1}`,parche:{s:cambia(s,j,q=>(red(q)+1)%3)},ms:0})),
 dibuja({s,t,f}){
  const S=s.map(red);let c='';
  c+=op(t,rect(46,34,380,64,C.niebla,'none',0,16)+FICHA.map((_,i)=>pieza(AR3(i),66,i)+texto(AR3(i),120,i+1,C.grafito,15)).join('')+mat(448,76,'X^{3}',{t:26,ancla:'start'}));
  c+=S.map((k,j)=>va([AR3(k),124],[AB4(j),232],{T:FICHA[k].T,ra:6,rb:8,g:3.4,u:fase(f,j*.1,.5+j*.1)})).join('');
  c+=op(f,rect(26,232,436,64,C.niebla,'none',0,16)+mat(482,274,'X^{4}',{t:26,ancla:'start'}))+S.map((k,j)=>pieza(AB4(j),264,k,fase(f,.3+j*.1,.7+j*.1))+op(f,texto(AB4(j),318,j+1,C.grafito,15))).join('');
  c+=op(f,rect(540,120,126,150,C.Rs,'none',0,14)+mat(603,146,'s',{t:22,color:C.Rt})+S.map((k,j)=>mat(603,174+j*25,`${j+1} ↦ ${k+1}`,{t:19,color:C.tinta})).join(''));
  return [lamina('',c,{w:680,h:336,desc:'Una terna y la cuarteta que sale de ella al escoger qué coordenada va en cada lugar'})];
 },
 lee({s,f}){const S=s.map(red),n=new Set(S).size;return f<.5?`Una terna de elementos de ${v('X')}.`:`Sale (${S.map(k=>FICHA[k].s).join(', ')}). ${n===1?'La misma coordenada cuatro veces: es una <b>diagonal</b>.':n<3?`La coordenada ${lista([0,1,2].filter(k=>!S.includes(k)).map(k=>k+1))} se olvidó.`:'Se usan las tres, y una se repite.'}`},
 meta:({s})=>s.map(red).join()==='2,0,0,1'
});

// ---------- 21.3 Los órdenes de tres cosas ----------
const S3=[[0,1,2],[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1]],NS3=['1','(12)','(13)','(23)','(123)','(132)'],RO=ronda(6,452,182,128,90);
const actua=(o,g)=>g.map(i=>o[i]),cualO=o=>S3.findIndex(x=>x.join()===o.join()),META3=2;
const ordenes=escena({
 tam:[680,372],
 controles:[elige('g','Permutación',NS3,'R')],sueltos:['o'],
 inicio:{o:uno(0,6),g:uno(1,6),t:0,r:0,f:0,z:0},libre:{t:1,r:1,f:1},ajuste:{o:uno(4,6),g:uno(0,6),t:1,r:1,f:1},
 pasos:[{ms:1500,a:{t:1}},{ms:1900,a:{r:1}},{ms:1600,a:{f:1}},{ms:1900,a:{z:1}}],
 zonas:({o})=>RO.map((p,i)=>({x:p[0]-42,y:p[1]-22,w:84,h:44,nombre:`Empezar en el orden ${S3[i].map(k=>FICHA[k].s).join(', ')}`,puesta:cual(o)===i,parche:{o:uno(i,6)},ms:0})),
 dibuja({o,g,t,r,f,z}){
  const O=cual(o),G=cual(g),H=cualO(actua(S3[O],S3[G]));let c='';
  const sueltas=[[74,96],[170,74],[128,166]];
  c+=op(t*(1-fase(r,.2,.7)*.0),rect(24,34,204,178,C.niebla,'none',0,30)+mat(44,62,'S',{t:24})+sueltas.map((p,k)=>punto(...p,24,C[FICHA[k].T],C.lamina,2.4)+mat(p[0],p[1]+8,FICHA[k].s,{t:24,color:C.sobre})).join(''));
  const mini=(p,i,u)=>{const on=i===O,fin=i===H&&f>.5;return op(u,rect(p[0]-42,p[1]-21,84,42,on?C.Xs:fin?C.Rs:C.caja,on?C.X:fin?C.R:C.linea,on||fin?3:1.6,21)+S3[i].map((k,j)=>punto(p[0]-24+j*24,p[1],10.5,C[FICHA[k].T])+mat(p[0]-24+j*24,p[1]+5,FICHA[k].s,{t:15,color:C.sobre})).join(''))};
  c+=z>.01?veces(6,k=>k===O?'':va(RO[O],RO[k],{ra:k===(O+3)%6?46:48,rb:48,g:2.8,T:'P',u:fase(z,k*.08,.5+k*.08)})).join(''):'';
  c+=f>.01&&H!==O&&z<.5?va(RO[O],RO[H],{ra:48,rb:48,g:4,T:'R',u:f,o:1-z}):'';
  c+=RO.map((p,i)=>mini(p,i,fase(r,i*.09,.4+i*.09))).join('');
  c+=op(r,texto(452,16,'los órdenes de S',C.grafito,15.5));
  c+=op(f,rect(24,240,204,110,C.Rs,'none',0,18)+texto(40,264,'lo que hace la permutación',C.Rt,14.5,'start')+S3[O].map((k,j)=>punto(66+j*60,290,13,C[FICHA[k].T])+mat(66+j*60,295.5,FICHA[k].s,{t:17,color:C.sobre})).join('')+S3[G].map((i,j)=>linea([[66+i*60,304],[66+j*60,322]],C.R,2.2)).join('')+actua(S3[O],S3[G]).map((k,j)=>punto(66+j*60,334,12,C[FICHA[k].T])+mat(66+j*60,339,FICHA[k].s,{t:16,color:C.sobre})).join(''));
  return [lamina('',c,{w:680,h:372,desc:'Un conjunto de tres cosas, sus seis órdenes y una permutación que lleva de uno a otro'})];
 },
 lee({o,g,r}){if(r<.5)return `Tres cosas, sin ningún orden entre ellas.`;const O=cual(o),H=cualO(actua(S3[O],S3[cual(g)])),s=i=>S3[i].map(k=>FICHA[k].s).join('');return O===H?`Con la identidad el orden ${s(O)} no cambia.`:`La permutación ${NS3[cual(g)]} lleva de ${s(O)} a ${s(H)}. Es la <b>única</b> que lo hace.`},
 meta:({o,g})=>cualO(actua(S3[cual(o)],S3[cual(g)]))===META3&&cual(o)!==META3
});

// ---------- 22.1 Cada axioma quita modelos ----------
const CUB=[[172,322],[78,234],[172,234],[266,234],[78,132],[172,132],[266,132],[172,44]],VAL=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]],LAD=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,6],[3,5],[3,6],[4,7],[5,7],[6,7]];
const AX3=[{s:'p ⊢ q',f:(p,q)=>!p||q},{s:'q ⊢ r',f:(p,q,r)=>!q||r},{s:'⊤ ⊢ p ∨ r',f:(p,q,r)=>p||r},{s:'p ∧ q ⊢ ⊥',f:(p,q)=>!(p&&q)},{s:'r ⊢ p ∨ q',f:(p,q,r)=>!r||p||q}];
const vivos=a=>VAL.map(m=>AX3.every((x,i)=>!(a[i]>.5)||x.f(...m)));
const menor=(a,b)=>VAL[a].every((x,i)=>x<=VAL[b][i]),altas=w=>{const Y=veces(8,i=>i).filter(i=>w[i]);let n=0;for(let m=0;m<1<<Y.length;m++){const U=Y.filter((_,k)=>m>>k&1);if(U.every(a=>Y.every(b=>!menor(a,b)||U.includes(b))))n++}return n};
const cubo=escena({
 tam:[700,372],controles:[],sueltos:['a'],
 inicio:{a:pon(5),t:0,j:0},libre:{t:1,j:1},ajuste:{a:pon(5,2),t:1,j:1},
 pasos:[{ms:1900,a:{t:1,j:1},ventana:{t:[0,.7],j:[.6,1]}},{ms:1600,a:{a:pon(5,0)}},{ms:1600,a:{a:pon(5,0,1)}},{ms:1600,a:{a:pon(5,0,1,2)}}],
 zonas:({a})=>AX3.map((x,i)=>({x:396,y:22+i*46,w:286,h:38,nombre:`Axioma ${x.s}, ${a[i]>.5?'puesto':'sin poner'}`,puesta:a[i]>.5,parche:{a:cambia(a,i,q=>q>.5?0:1)},ms:480})),
 dibuja({a,t,j}){
  const o=VAL.map(m=>AX3.reduce((w,x,i)=>x.f(...m)?w:Math.min(w,1-a[i]),1)),w=vivos(a);let c='';
  c+=LAD.map(([x,y],i)=>va(CUB[x],CUB[y],{ra:27,rb:28,g:2.4,T:'N',color:o[x]>.5&&o[y]>.5?'':C.linea,u:fase(t,i*.04,.4+i*.04)})).join('');
  c+=CUB.map((p,i)=>{const s=VAL[i].map((x,k)=>x?'pqr'[k]:'').join(''),on=o[i]>.5;return op(fase(t,i*.06,.35+i*.06),punto(...p,23,on?C.S:C.caja,on?C.lamina:C.linea,2.2)+(s?mat(p[0],p[1]+6.5,s,{t:s.length>2?18:20,color:on?C.sobre:C.suave}):texto(p[0],p[1]+5,'nada',on?C.sobre:C.suave,14))+(on?'':no(p[0]+18,p[1]+17,8)))}).join('');
  c+=op(j,AX3.map((x,i)=>casilla(396,22+i*46,286,38,x.s,a[i]>.5)).join(''));
  const n=w.filter(Boolean).length,m=altas(w);
  c+=op(j,rect(396,266,138,84,C.Ss,'none',0,14)+fuerte(465,306,n,C.St,30)+texto(465,334,n===1?'modelo':'modelos',C.St,15)+rect(544,266,138,84,C.Xs,'none',0,14)+fuerte(613,306,m,C.Xt,30)+texto(613,334,m===1?'fórmula':'fórmulas',C.Xt,15));
  return [lamina('',c,{w:700,h:372,desc:'Los ocho modelos posibles con tres afirmaciones y los que sobreviven a los axiomas'})];
 },
 lee({a}){const n=vivos(a).filter(Boolean).length,k=a.filter(x=>x>.5).length;return k?n===1?'Sobrevive un solo modelo. Toda fórmula es verdadera o falsa, y la teoría es <b>completa</b>.':n?`Con ${plural(k,'axioma','axiomas')} ${n===1?'queda':'quedan'} ${plural(n,'modelo','modelos')}. Es una parte del topos de la teoría sin axiomas.`:'Los axiomas se contradicen y no queda nadie. Es el topos trivial.':'Sin axiomas, cualquier parte de {p, q, r} es un modelo.'},
 meta:({a})=>vivos(a).filter(Boolean).length===1
});

// ---------- 22.2 Demostrar es cubrir ----------
const AXA=[{s:'p ⊢ q ∨ r',de:'p',a:['q','r']},{s:'q ⊢ s',de:'q',a:['s']},{s:'r ⊢ s ∨ t',de:'r',a:['s','t']},{s:'t ⊢ s',de:'t',a:['s']},{s:'t ⊢ ⊥',de:'t',a:[]},{s:'q ⊢ r',de:'q',a:['r']}];
const crecer=(a,s,x0,x1,n,ruta='')=>{const k=s==='s'?-1:AXA.findIndex((x,i)=>x.de===s&&a[i]>.02),p=[(x0+x1)/2,40+n*70],yo={s,p,n,k,o:k<0?1:a[k],ruta};if(k<0)return {...yo,h:[],abre:s!=='s'};const m=AXA[k].a.length,h=AXA[k].a.map((q,i)=>crecer(a,q,mezcla(x0,x1,i/m),mezcla(x0,x1,(i+1)/m),n+1,ruta+i));return {...yo,h,abre:h.some(q=>q.abre)}};
const planta=(N,padre=null,o=1)=>[{...N,padre,o},...N.h.flatMap(q=>planta(q,N,o*N.o))],arbolDe=a=>crecer(a,'p',24,350,0);
const arbolPrueba=escena({
 tam:[700,372],controles:[],sueltos:['a'],
 inicio:{a:pon(6),t:0,j:0},libre:{t:1,j:1},ajuste:{a:pon(6,0,2),t:1,j:1},
 pasos:[{ms:1700,a:{t:1,j:1}},{ms:1600,a:{a:pon(6,0)}},{ms:1700,a:{a:pon(6,0,1,2)}},{ms:1600,a:{a:pon(6,0,1,2,3)}}],
 zonas:({a})=>AXA.map((x,i)=>({x:396,y:20+i*44,w:286,h:37,nombre:`Axioma ${x.s}, ${a[i]>.5?'puesto':'sin poner'}`,puesta:a[i]>.5,parche:{a:cambia(a,i,q=>q>.5?0:1)},ms:480})),
 dibuja({a,t,j}){
  const A=arbolDe(a),L=planta(A),ok=!A.abre&&a.every(x=>x<.02||x>.98);let c='';
  c+=L.map(q=>q.padre?op(q.o*t,linea([[q.padre.p[0],q.padre.p[1]+22],[q.p[0],q.p[1]-22]],C.suave,2.8)):'').join('');
  c+=L.map(q=>{const fin=q.s==='s',vac=q.k>=0&&!AXA[q.k].a.length,ab=!fin&&q.k<0;return op(q.o*t,punto(...q.p,20,fin?C.S:ab?C.Qs:C.Xs,fin?C.lamina:ab?C.Q:C.X,2.4,ab?'stroke-dasharray="5 4"':'')+mat(q.p[0],q.p[1]+7.5,q.s,{t:23,color:fin?C.sobre:ab?C.Qt:C.Xt})+(vac?op(q.k>=0?a[q.k]:1,linea([[q.p[0],q.p[1]+22],[q.p[0],q.p[1]+36]],C.suave,2.8)+mat(q.p[0],q.p[1]+58,'⊥',{t:23,color:C.St})):''))}).join('');
  c+=op(j,AXA.map((x,i)=>casilla(396,20+i*44,286,37,x.s,a[i]>.5)).join(''));
  c+=op(j,rect(396,296,286,54,ok?C.Ss:C.niebla,ok?C.S:'none',2.4,16)+(ok?si:no)(424,323,11)+mat(446,330,'p ⊢ s',{t:22,ancla:'start',color:ok?C.St:C.grafito})+texto(516,329,ok?'está demostrado':'todavía no',ok?C.St:C.grafito,16,'start',ok?'font-weight="650"':''));
  return [lamina('',c,{w:700,h:372,desc:'Un árbol en el que cada axioma parte una afirmación en casos, hasta llegar a la que se quiere demostrar'})];
 },
 lee({a}){const A=arbolDe(a.map(x=>x>.5?1:0)),f=[...new Set(planta(A).filter(q=>q.k<0&&q.s!=='s').map(q=>v(q.s)))];return A.abre?`Falta llegar a ${v('s')} desde ${lista(f)}.`:`Todas las ramas terminan en ${v('s')}${planta(A).some(q=>q.k===4)?' o en una contradicción':''}. Los casos <b>cubren</b> a ${v('p')}, y eso es una demostración.`},
 meta:({a})=>!arbolDe(a).abre&&a[1]<.5
});

// ---------- 22.3 Una fórmula es una gráfica chica ----------
const VX=[[84,232],[196,232],[140,136]],XYZ='xyz',AT=[[0,1],[1,2],[2,0],[0,2]],NAT=['x → y','y → z','z → x','x → z'];
const PV=[[436,88],[560,88],[498,184],[616,206],[616,318]],FV=[[0,1],[1,2],[2,0],[2,3],[3,4]],enV=(x,y)=>FV.some(([p,q])=>p===x&&q===y);
const TODASV=veces(125,n=>[Math.floor(n/25),Math.floor(n/5)%5,n%5]),sol=a=>TODASV.filter(w=>AT.every(([i,j],k)=>!(a[k]>.5)||enV(w[i],w[j])));
const patron=escena({
 tam:[700,372],controles:[],sueltos:['a','i'],
 inicio:{a:pon(4,0,1),i:0,t:0,n:0,s:0},libre:{t:1,n:1,s:1},ajuste:{a:pon(4,0),i:0,t:1,n:1,s:1},
 pasos:[{ms:1700,a:{t:1}},{ms:2000,a:{n:1,s:1},ventana:{n:[0,.5],s:[.5,1]}},{ms:1500,a:{i:()=>2}},{ms:1700,a:{a:()=>pon(4,0,1,2),i:()=>0}}],
 zonas:({a,i})=>{const n=sol(a).length;return [...NAT.map((s,k)=>({x:24+(k%2)*118,y:20+(k>>1)*42,w:110,h:36,nombre:`${s}, ${a[k]>.5?'puesta':'sin poner'}`,puesta:a[k]>.5,parche:{a:cambia(a,k,q=>q>.5?0:1),i:0},ms:0})),{x:24,y:312,w:228,h:44,nombre:'Ver otra solución',parche:{i:n?(red(i)+1)%n:0},ms:0}]},
 dibuja({a,i,t,n,s}){
  const S=sol(a),W=S.length?S[red(i)%S.length]:null,TV=['X','Y','T'];let c='';
  c+=op(t,NAT.map((q,k)=>casilla(24+(k%2)*118,20+(k>>1)*42,110,36,q,a[k]>.5,'R',18)).join(''));
  c+=op(t,rect(24,106,228,162,C.niebla,'none',0,18)+mat(40,258,'M_φ',{t:21,ancla:'start'}));
  c+=AT.map(([p,q],k)=>op(a[k]*t,va(VX[p],VX[q],{ra:20,rb:21,g:3.6,T:'N',c:(k===2&&a[3]>.02)||(k===3&&a[2]>.02)?13:0}))).join('');
  c+=op(t,VX.map((p,k)=>punto(...p,17,C[TV[k]],C.lamina,2.4)+mat(p[0],p[1]+7,XYZ[k],{t:21,color:C.sobre})).join(''));
  c+=op(n,rect(384,30,296,322,C.niebla,'none',0,22)+mat(660,60,'N',{t:24,ancla:'end'})+FV.map(([p,q])=>{const us=W&&s>.5&&AT.some(([g,h],k)=>a[k]>.5&&W[g]===p&&W[h]===q);return va(PV[p],PV[q],{ra:25,rb:26,g:us?5:3,T:us?'S':'N',color:us?'':C.suave})}).join(''));
  c+=op(n,PV.map((p,k)=>{const q=W?veces(3,j=>j).filter(j=>W[j]===k):[];return punto(...p,20,C.caja,C.tinta,2)+(q.length&&s>.5?op(s,q.length===1?punto(...p,20,C[TV[q[0]]],C.lamina,2.4)+mat(p[0],p[1]+7,XYZ[q[0]],{t:21,color:C.sobre}):punto(...p,20,C.R,C.lamina,2.4)+mat(p[0],p[1]+6,q.map(j=>XYZ[j]).join(''),{t:17,color:C.sobre})):fuerte(p[0],p[1]+6,'ABCDE'[k],C.grafito,16))}).join(''));
  c+=op(s,(W?va([262,188],[374,188],{T:'S',ra:0,rb:0,g:4}):'')+rect(24,312,228,44,W?C.Ss:C.niebla,W?C.S:'none',2,14)+texto(138,340,W?S.length>1?`solución ${red(i)%S.length+1} de ${S.length}, ver otra`:'la única solución':'no hay soluciones',W?C.St:C.grafito,15.5,'middle','font-weight="650"'));
  return [lamina('',c,{w:700,h:372,desc:'Una fórmula dibujada como gráfica de tres vértices y una de sus soluciones dentro de otra gráfica'})];
 },
 lee({a,n:N}){const n=sol(a).length,k=NAT.filter((_,i)=>a[i]>.5).map(s=>s.replace(/[xyz]/g,z=>v(z)));return N<.5?`Cada variable es un vértice y cada condición, una flecha. ${v('M')}<sub>${v('φ')}</sub> tiene tres vértices y ${plural(k.length,'flecha','flechas')}.`:`La fórmula ${k.length?k.join(' ∧ '):'⊤'} tiene <b>${plural(n,'solución','soluciones')}</b> en ${v('N')}. Son los homomorfismos de ${v('M')}<sub>${v('φ')}</sub> a ${v('N')}.`},
 meta:({a})=>sol(a).length===0
});

// ---------- 22.4 El puente ----------
const TOP=[
 {n:'los conjuntos',a:'un punto',b:'sin símbolos ni axiomas',p:'1',s:'2',q:'sí'},
 {n:'las funciones',a:'el orden 0 → 1',b:'una afirmación p',p:'2',s:'4',q:'no'},
 {n:'los S₃-conjuntos',a:'el grupo S₃',b:'conjuntos de 3 elementos',p:'1',s:'2',q:'sí'},
 {n:'el Cantor',a:'pedazos y mitades',b:'sucesiones de 0 y 1',p:'∞',s:'∞',q:'no'}];
const INV=[{l:'sus puntos',a:'funtores planos que respetan cubiertas',b:'modelos en los conjuntos',k:'p'},{l:'sus partes',a:'topologías más finas',b:'agregar axiomas',k:'s'},{l:'si siempre p ∨ ¬p',a:'cada criba cerrada tiene complemento',b:'cada fórmula tiene negación',k:'q'}];
const puente=escena({
 tam:[700,348],
 controles:[elige('k','El topos',TOP.map(x=>x.n),'X'),elige('m','Se pregunta por',INV.map(x=>x.l),'P')],
 inicio:{k:uno(2,4),m:uno(0,3),a:0,t:0,b:0,j:0},libre:{a:1,t:1,b:1,j:1},ajuste:{k:uno(0,4),m:uno(0,3),a:1,t:1,b:1,j:1},
 pasos:[{ms:1500,a:{a:1}},{ms:1700,a:{t:1}},{ms:1500,a:{b:1}},{ms:2000,a:{j:1}}],
 dibuja({k,m,a,t,b,j}){
  const K=TOP[cual(k)],I=INV[cual(m)];let c='';
  c+=op(a,rect(0,206,176,142,C.Ps,'none',0,0)+linea([[0,206],[176,206]],C.P,3)+texto(88,232,'un sitio',C.Pt,15,'middle','font-weight="650"')+texto(88,186,K.a,C.tinta,17,'middle','font-weight="600"'));
  c+=op(b,rect(524,206,176,142,C.Rs,'none',0,0)+linea([[524,206],[700,206]],C.R,3)+texto(612,232,'una teoría',C.Rt,15,'middle','font-weight="650"')+texto(612,186,K.b,C.tinta,K.b.length>18?15:17,'middle','font-weight="600"'));
  const arco=veces(41,i=>{const u=i/40;return [176+348*u,206-104*4*u*(1-u)]}).slice(0,Math.max(2,Math.round(41*t)));
  c+=t>.02?linea(arco,C.X,9)+op(fase(t,.6,1),veces(7,i=>{const u=(i+1)/8,y=206-104*4*u*(1-u);return linea([[176+348*u,y+5],[176+348*u,206]],C.X,2.4)}).join('')+linea([[176,206],[524,206]],C.X,3.4)+texto(350,34,'el topos de',C.grafito,15)+fuerte(350,64,K.n,C.Xt,23)):'';
  const parte=(x,s)=>{const q=s.split(' '),L=[''];q.forEach(w=>{const z=L.at(-1);if((z+' '+w).trim().length>20)L.push(w);else L[L.length-1]=(z+' '+w).trim()});return L.map((z,i)=>texto(x,262+i*21,z,C.tinta,15)).join('')};
  c+=op(fase(j,0,.4),parte(88,I.a))+op(fase(j,.5,.9),parte(612,I.b));
  const u=fase(j,.2,.9),x=mezcla(176,524,.5+.0*u),val=K[I.k];
  c+=op(fase(j,.3,.8),rect(262,232,176,92,C.Ss,C.S,2.4,18)+texto(350,258,I.l,C.St,15,'middle','font-weight="650"')+fuerte(350,304,val,C.St,32));
  c+=op(j>.02&&j<.98?1:0,punto(mezcla(176,524,u),206-104*4*u*(1-u)-12,9,C.S,C.lamina,2.4));
  return [lamina('',c,{w:700,h:348,desc:'Un puente entre un sitio y una teoría, con el topos en medio y una pregunta que se contesta desde los dos lados'})];
 },
 lee({k,m,t,b,j}){const K=TOP[cual(k)],I=cual(m);if(j<.5)return b>.5?'Del otro lado hay una teoría, y este topos la clasifica.':t>.5?'Las gavillas en ese sitio forman un topos.':'De un lado hay un sitio.';return [K.p==='∞'?'Hay un punto por cada sucesión infinita de ceros y unos. Son los modelos de la teoría.':`${K.p==='1'?'Tiene un solo punto':'Tiene dos puntos'}, así que la teoría tiene ${K.p==='1'?'un solo modelo':'dos modelos'} en los conjuntos, salvo isomorfismo.`,K.s==='2'?'Solo tiene dos partes, el topos completo y el trivial. A la teoría no se le puede agregar nada sin que se contradiga.':K.s==='4'?'Tiene cuatro partes, y la teoría tiene cuatro maneras de recibir más axiomas.':'Tiene una infinidad de partes, y hay una infinidad de maneras de agregar axiomas.',K.q==='sí'?'Toda parte de un objeto tiene complemento, y la lógica de adentro es clásica.':'Hay partes sin complemento, y la lógica de adentro no es clásica.'][I]},
 meta:({k,m})=>TOP[cual(k)].p==='2'&&cual(m)===0
});

return {cortadura,reindexa,ordenes,cubo,arbolPrueba,patron,puente};
})();
const m_escenas_completud_js=(()=>{
// Capítulos 21 y 22. Una lista a la que siempre le falta algo, y las funciones que se quedan quietas a la segunda.
const {C,lamina,texto,fuerte,mat,rect,punto,op,fase,mezcla,elige,veces,juicio,v}=m_dibujo_js;
const {va,ronda}=m_flechas_js;
const {escena}=m_guion_js;
const {plural}=m_escenas_comun_js;

const red=x=>Math.round(x);

// ---------- 21.2 La diagonal de Cantor ----------
const K=7,L0=['0110100','1100110','0011010','1001111','1110001','0101110','0010101'].flatMap(s=>[...s].map(Number));
const renglones=m=>veces(K,i=>m.slice(i*K,i*K+K).map(red)),laQueFalta=R=>R.map((r,i)=>1-r[i]);
const alargada=m=>{const R=renglones(m);return [laQueFalta(R),...R.slice(0,K-1)]};
const LX=j=>84+j*36,LY=i=>42+i*36,ABAJO=322;
const cifraEn=(x,y,b,T='',o=1)=>op(o,rect(x-15,y-15,30,30,T?C[T+'s']:C.caja,T?C[T]:C.linea,T?2.2:1.3,7)+fuerte(x,y+6.5,b,T?C[T+'t']:C.tinta,18));
const falta=escena({
 tam:[700,362],
 controles:[elige('k','La lista',['la primera','con la que le faltaba'],'S')],sueltos:['m'],
 inicio:{m:L0,k:[1,0],t:0,d:0,f:0},libre:{t:1,d:1,f:1},ajuste:{m:L0,k:[1,0],t:1,d:1,f:1},
 pasos:[{ms:1800,a:{t:1}},{ms:1600,a:{d:1}},{ms:2200,a:{f:1}},{ms:2900,a:{k:[0,1]}}],
 zonas:({m,k})=>{const s=k[1]>.5?1:0,R=s?alargada(m):renglones(m);return veces(K-s,i=>veces(K,j=>{const q=i*K+j;return {x:LX(j)-17,y:LY(i+s)-17,w:34,h:34,nombre:`Cifra ${j+1} del renglón ${i+s+1}: ${R[i+s][j]}`,parche:{m:m.map((x,z)=>z===q?1-red(x):x)},ms:0}})).flat()},
 dibuja({m,k,t,d,f}){
  const s=k[1],R=renglones(m),N=alargada(m),A=laQueFalta(R),B=laQueFalta(N),sube=fase(s,0,.6),nace=fase(s,.62,1),diag=s>=.6?1:0;let c='';
  // Los números de renglón, la lista y la diagonal.
  c+=op(t,veces(K,i=>mat(40,LY(i)+6.5,`f(${i+1})`,{t:19,color:C.grafito})).join(''));
  R.forEach((r,i)=>{const y=mezcla(LY(i),LY(i+1),sube);c+=op(fase(t,i*.09,.4+i*.09)*(i===K-1?1-sube:1),r.map((b,j)=>cifraEn(LX(j),y,b,d>.5&&(diag?i+1:i)===j&&(s<.02||s>.6)?'P':'')).join(''))});
  // La que falta: cada cifra de la diagonal baja y se cambia. Luego sube y encabeza la lista.
  const baja=fase(f,0,.55),y=mezcla(ABAJO,LY(0),sube);
  if(f>0)c+=A.map((b,j)=>{const w=fase(f,.5+j*.05,.66+j*.05);return cifraEn(LX(j),mezcla(mezcla(LY(j),ABAJO,baja),y,sube),w>.5?b:1-b,s>.6?(j===0?'P':''):w>.5?'Y':'P',fase(f,0,.12))}).join('');
  if(nace>0)c+=B.map((b,j)=>cifraEn(LX(j),ABAJO,b,'Y',nace)).join('');
  c+=op(f*(s>0?Math.max(1-fase(s,0,.15),nace):1),texto(40,ABAJO+6,'falta',C.Yt,15.5,'middle','font-weight="650"'));
  // Lo que eso dice de la teoría.
  c+=op(f,rect(372,30,312,132,C.niebla,'none',0,14)+juicio(394,62,0,'una lista con todas')+texto(412,96,'Un modelo en los conjuntos sería',C.grafito,15.5,'start')+texto(412,118,'una lista así, y no la hay.',C.grafito,15.5,'start')+texto(412,144,s>.6?'Ahora falta otra.':'La de abajo no está.',C.Yt,15.5,'start','font-weight="650"'));
  c+=op(Math.max(fase(s,.3,.8),f>=1&&d>=1&&s<.01?1:0)*f,rect(372,178,312,132,C.Ss,'none',0,14)+juicio(394,210,1,'una lista finita se puede alargar')+texto(412,244,'Entonces los axiomas no se',C.grafito,15.5,'start')+texto(412,266,'contradicen, y la teoría tiene',C.grafito,15.5,'start')+texto(412,288,'modelos en otros topos.',C.grafito,15.5,'start'));
  return [lamina('',c,{w:700,h:362,desc:'Una lista de sucesiones de ceros y unos, su diagonal, y la sucesión que se obtiene al cambiar cada cifra de la diagonal'})];
 },
 lee({m,k,f}){if(f<.5)return 'Una lista de sucesiones de ceros y unos. ¿Estarán todas?';const R=k[1]>.5?alargada(m):renglones(m),F=laQueFalta(R);return `La sucesión <b>${F.join('')}…</b> no está en la lista: con el renglón ${v('n')} no coincide en la cifra ${v('n')}.`},
 meta:({m,k})=>laQueFalta(k[1]>.5?alargada(m):renglones(m)).every(b=>b===1)
});

// ---------- 22.4 Una función que a la segunda ya no mueve nada ----------
const P6=ronda(6,178,186,122,90),LETRA=['a','b','c','d','e','f'];
const quietos=e=>LETRA.map((_,i)=>i).filter(i=>red(e[i])===i),mal=e=>LETRA.map((_,i)=>i).filter(i=>red(e[red(e[i])])!==red(e[i]));
const idempotente=escena({
 tam:[700,372],controles:[],sueltos:['e'],
 inicio:{e:[1,2,2,4,5,5],t:0,j:0,r:0},libre:{t:1,j:1,r:1},ajuste:{e:[2,2,2,5,5,5],t:1,j:1,r:1},
 pasos:[{ms:2000,a:{t:1}},{ms:1700,a:{j:1}},{ms:1900,a:{e:[2,2,2,5,5,5]}},{ms:2200,a:{r:1}}],
 zonas:({e})=>P6.map((p,i)=>({x:p[0],y:p[1],r:27,nombre:`${LETRA[i]} va a dar a ${LETRA[red(e[i])]}`,parche:{e:e.map((x,q)=>q===i?(red(x)+1)%6:x)},ms:260})),
 dibuja({e,t,j,r}){
  const Q=quietos(e),M=mal(e),bien=!M.length;let c='';
  // La función. Cada flecha apunta al lugar por el que va pasando su valor.
  const hacia=x=>{const a=Math.floor(x+1e-9),b=Math.min(5,a+1),u=x-a;return [mezcla(P6[a][0],P6[b][0],u),mezcla(P6[a][1],P6[b][1],u)]};
  c+=P6.map((p,i)=>{const q=hacia(e[i]),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<48)return '';const mala=j>.5&&M.includes(i);return va(p,q,{T:mala?'Q':'X',g:mala?3.2:2.6,ra:24,rb:26,c:16,u:fase(t,.1+i*.08,.55+i*.08)})}).join('');
  c+=P6.map((p,i)=>{const fijo=Math.abs(e[i]-i)<.05;return op(fase(t,i*.05,.3+i*.05),(fijo?op(fase(t,.6,1),punto(...p,27,'none',C.S,2.2,'stroke-dasharray="5 4"')):'')+punto(...p,21,fijo?C.S:C.caja,fijo?C.lamina:C.X,2.4)+mat(p[0],p[1]+7,LETRA[i],{t:21,color:fijo?C.sobre:C.tinta}))}).join('');
  c+=op(t,mat(36,44,'X',{t:26}));
  // ¿Qué pasa la segunda vez?
  const x=M[0];
  c+=op(j,rect(372,22,312,bien?74:104,bien?C.Ss:C.Qs,'none',0,14)+juicio(394,52,bien?1:0,'aplicarla otra vez no cambia nada')+(bien?mat(412,84,'e∘e = e',{t:21,ancla:'start',color:C.St}):x===undefined?'':mat(412,84,`${LETRA[x]} ↦ ${LETRA[red(e[x])]} ↦ ${LETRA[red(e[red(e[x])])]}`,{t:21,ancla:'start',color:C.Qt})+texto(412,110,'La segunda vez se vuelve a mover.',C.Qt,15,'start')));
  // El retracto son los puntos fijos.
  if(bien||r>0){const o=bien?r:0,n=Q.length,gx=i=>528+(i-(n-1)/2)*50;
   c+=op(o,rect(372,120,312,150,C.niebla,'none',0,14)+texto(392,148,'El retracto: los que no se mueven',C.grafito,15.5,'start')+mat(394,214,'R',{t:26})+Q.map((q,i)=>{const p=[mezcla(P6[q][0],gx(i),fase(r,0,.8)),mezcla(P6[q][1],207,fase(r,0,.8))];return punto(...p,21,C.S,C.lamina,2.4)+mat(p[0],p[1]+7,LETRA[q],{t:21,color:C.sobre})}).join('')+texto(392,254,`Tiene ${plural(n,'elemento','elementos')}.`,C.St,15.5,'start','font-weight="650"')
    +rect(372,286,312,66,C.Xs,'none',0,14)+mat(528,314,'R → X → R  {no mueve nada}',{t:18,color:C.Xt})+mat(528,339,'X → R → X  {es}  e',{t:18,color:C.Xt}));}
  return [lamina('',c,{w:700,h:372,desc:'Una función de seis puntos en sí mismos, dibujada con flechas, y sus puntos fijos'})];
 },
 lee({e}){const Q=quietos(e),M=mal(e),x=M[0];return M.length?`${v(LETRA[x])} va a dar a ${v(LETRA[red(e[x])])}, y ${v(LETRA[red(e[x])])} va a dar a ${v(LETRA[red(e[red(e[x])])])}. No es idempotente.`:`Es <b>idempotente</b>: cada flecha llega a uno que no se mueve. El retracto tiene ${plural(Q.length,'elemento','elementos')}.`},
 meta:({e})=>!mal(e).length&&quietos(e).length===3
});

return {falta,idempotente};
})();
const m_catalogo_js=(()=>{
// Todas las figuras del curso, por su nombre en los archivos de contenido/.
const {recortes}=m_recortes_js;
const {cuadrado,collares,equivariante}=m_escenas_acciones_js;
const {topologia,restringe,pegado,propiedades,germen}=m_escenas_espacios_js;
const {espectroZ,cubrir,fraccion,dosRectas}=m_escenas_espectro_js;
const {chicas,meter,regla,cubriente}=m_escenas_yoneda_js;
const {caras,hilos,armar,kan,transversal}=m_escenas_limites_js;
const {criba,jalar,axiomas,juzga,indivisibles}=m_escenas_cribas_js;
const {jalarCubierta,raices,saltos,tangente}=m_escenas_geometria_js;
const {parejas,cerradura,banda,vueltas,pintar4,identifica}=m_escenas_gavillas_js;
const {graficas,productoGraf,subgrafica,omegaGraf,pruebas,cierra,theta}=m_escenas_graficas_js;
const {basta,relacion,sumaLinea,angulo}=m_escenas_topos_js;
const {huecos,tensor,espejo}=m_escenas_algebra_js;
const {tabla,donde}=m_escenas_verdad_js;
const {examen,dividir,funtores,orbitaPar}=m_escenas_giraud_js;
const {vaiven,esPunto,sobrio,localNoGlobal,filtro,asigna,bajar}=m_escenas_morfismos_js;
const {diagonal,infinito,escalera}=m_escenas_esquemas_js;
const {superficie}=m_escenas_superficies_js;
const {derivada,columnas,desciende}=m_escenas_modulos_js;
const {jalaAbierto,engorda,sombra,escalonada}=m_escenas_puentes_js;
const {subGraf,partes,abreCierra,sobreG}=m_escenas_subtopos_js;
const {idioma,planoAfin,escoge,cuantos,viaja,esCampo,deduce,formulasPQ}=m_escenas_logica_js;
const {sustituye,unica}=m_escenas_sintaxis_js;
const {cortadura,reindexa,ordenes,cubo,arbolPrueba,patron,puente}=m_escenas_clasifica_js;
const {falta,idempotente}=m_escenas_completud_js;

const completas={
 cuadrado,collares,equivariante,
 topologia,restringe,pegado,propiedades,germen,
 espectroZ,cubrir,fraccion,dosRectas,
 chicas,meter,regla,cubriente,
 caras,hilos,armar,kan,transversal,
 criba,jalar,axiomas,juzga,indivisibles,
 jalarCubierta,raices,saltos,tangente,diagonal,infinito,escalera,
 parejas,cerradura,banda,derivada,columnas,vueltas,pintar4,identifica,desciende,
 graficas,productoGraf,subgrafica,omegaGraf,pruebas,
 basta,relacion,sumaLinea,angulo,huecos,
 tabla,donde,tensor,
 examen,dividir,espejo,funtores,orbitaPar,superficie,
 vaiven,esPunto,sobrio,localNoGlobal,filtro,asigna,bajar,
 jalaAbierto,engorda,sombra,escalonada,
 subGraf,cierra,partes,sobreG,abreCierra,theta,
 idioma,planoAfin,escoge,cuantos,viaja,esCampo,
 deduce,sustituye,formulasPQ,unica,
 cortadura,falta,reindexa,ordenes,
 cubo,arbolPrueba,patron,idempotente,puente
};
// Cada figura muestra solo la parte del lienzo que usa.
const recorta=(e,v)=>v?{...e,vista:v,dibuja:S=>e.dibuja(S).map(s=>s.replace(/viewBox="[^"]*"/,`viewBox="${v.join(' ')}"`))}:e;
const catalogo=Object.fromEntries(Object.entries(completas).map(([k,e])=>[k,recorta(e,recortes[k])]));

return {catalogo};
})();
const m_voz_js=(()=>{
// La narración. Cada paso tiene su grabación en voz/<figura>-<paso>.mp3 y toda la página usa un solo reproductor,
// porque los teléfonos solo dejan sonar al que empezó con un toque. Si una grabación no llega, lee la voz del navegador.
// Las velocidades que se pueden elegir y la velocidad con la que empieza la página.
const RITMOS=[.6,1,1.5,2,3];
const RITMO=1.5;

function narrador(){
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

return {RITMOS,RITMO,narrador};
})();
const m_figuras_js=(()=>{
// Reproductor de escenas: explicación por pasos, controles que siempre responden y un reto que se comprueba solo.
const {xml,entre,suave,valorEn,indiceDe,cual,uno,rotula,llana,letras}=m_dibujo_js;
const {mezclar,igual}=m_guion_js;
const {narrador,RITMO}=m_voz_js;

const quietud=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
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
function panelInicial(nombre,e,{iconos,pregunta,relato,reto,tipos}){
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

function montar(catalogo,almacen,{alEmpezar=()=>{}}={}){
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

return {quietud,panelInicial,montar};
})();
const m_campo_js=(()=>{
// El campo de la portada: cinco laderas, una por parte, y una parcela por capítulo.
// Las palabras de los topos vienen de ahí: germen, tallo, gavilla y criba. También los emblemas de cada capítulo.
const {C,conPaleta,n2,xml,punto,linea,trazo,rect,ovalo,op,mover,fase,pulso,mezcla,veces,junta,mat,fuerte,entre,sobre,curva}=m_dibujo_js;
const {va,vuelve,enGrados,ronda,doble,esquina}=m_flechas_js;

// Cada capítulo con su parte, su título, su nombre corto y su refrán. Los refranes son originales del curso.
const PARTES=[
 {T:'S',titulo:'Antes de los topos'},{T:'P',titulo:'Sitios'},{T:'Y',titulo:'Topos'},{T:'R',titulo:'La geometría de los topos'},{T:'X',titulo:'La lógica de los topos'}
];
const CAPITULOS=[
 [0,'Grupos que actúan','Por lo que hace se conoce al grupo.'],
 [0,'Espacios y gavillas','Un tallo no es cosecha. Muchos, bien amarrados, sí.'],
 [0,'El espectro de un anillo','Cada primo es un punto, y desde ahí se mira a todos los números.'],
 [0,'Categorías y Yoneda','Dime quién te llega y te diré quién eres.'],
 [0,'Adjuntos, límites y Kan','Con pocos datos, el mejor de abajo y el mejor de arriba.'],
 [1,'Cribas y topologías','Lo que pasó por la criba sigue pasando aunque lo partas.'],
 [1,'Los sitios de la geometría','Para ver mejor no siempre hay que cortar más chico. A veces hay que cubrir de otro modo.'],
 [1,'Gavillas en un sitio','Si las piezas coinciden, la figura existe y es una sola.'],
 [1,'Gavillificar','Se hace dos veces, y a la tercera ya no cambia nada.'],
 [2,'Qué es un topos','Muchos sitios llevan al mismo lugar.'],
 [2,'Cocientes y sumas','Juntar lo parecido sin perder la cuenta.'],
 [2,'Exponenciales y verdad','Aquí no se pregunta si es cierto, sino hasta dónde.'],
 [2,'El teorema de Giraud','No preguntes de dónde viene. Mira cómo se porta.'],
 [2,'Cuándo un funtor es un objeto','Si se pega bien, ya es de la casa.'],
 [3,'Morfismos y puntos','Un punto es una manera de mirarlo todo.'],
 [3,'Funtores planos','Para llegar al topos basta saber qué hacer en el sitio.'],
 [3,'De un sitio a otro','El mismo puente se cruza en los dos sentidos.'],
 [3,'Subtopos y localización','Con criba más fina queda menos, pero mejor escogido.'],
 [4,'Teorías y modelos','La misma receta, en distintas cocinas.'],
 [4,'Demostrar','De lo que ya se tiene, un paso a la vez.'],
 [4,'Topos clasificantes','Hay un modelo del que todos los demás son copia.'],
 [4,'Subtopos y teorías','Quien agrega axiomas escoge terreno.']
].map(([parte,titulo,refran],i)=>({n:i+1,parte,titulo,refran,T:PARTES[parte].T}));

// ---------- La ladera ----------
const ANCHO=1000,ALTO=600,sen=(b,...o)=>x=>o.reduce((s,[a,f,g])=>s+a*Math.sin(x*f+g),b);
// El borde de arriba de cada ladera, de la más lejana a la más cercana.
const BORDE=[sen(118,[52,.0058,.5],[22,.0141,2]),sen(212,[34,.0064,2.5],[11,.0172,0]),sen(300,[30,.0057,4.4],[9,.0151,1]),sen(396,[20,.0066,2.2],[8,.0143,3]),sen(478,[21,.0056,3],[6,.0162,.5]),()=>ALTO+12];
// De atrás hacia adelante: la lógica queda en el horizonte y los preliminares, a tus pies.
const FILA=[4,3,2,1,0];
const TONO={S:['#16964e','#0f7f40','#23a95d'],P:['#f7ae0c','#ea9a00','#ffc233'],Y:['#e52c7b','#cc1a68','#f04d92'],R:['#7b3df0','#6a2cd9','#9160f8'],X:['#1f74ea','#175fc9','#4a90f5']};
const TINTA={S:'#fff',P:'#241d3d',Y:'#fff',R:'#fff',X:'#fff'};
const parcelas=()=>{
 const v=[];
 for(const [k,p] of FILA.entries()){
  const suyos=CAPITULOS.filter(c=>c.parte===p),n=suyos.length,corte=i=>i<=0?-20:i>=n?ANCHO+20:ANCHO*i/n+[14,-18,20,-12][(i+k)%4];
  suyos.forEach((c,i)=>{
   const a=BORDE[k],b=BORDE[k+1],x0=corte(i),x1=corte(i+1),giro=x=>ANCHO/2+(x-ANCHO/2)*1.09;
   v.push({c,k,i,a,b,x0,x1,b0:i?giro(x0):x0,b1:i<n-1?giro(x1):x1});
  });
 }
 return v;
};
const N=9,R0=Math.round,R1=x=>Math.round(x*10)/10;
// Un punto dentro de la parcela: u va de izquierda a derecha y w, de arriba hacia abajo. Baja de más para que la siguiente ladera la tape.
const lugar=(q,u,w)=>{const x=mezcla(mezcla(q.x0,q.x1,u),mezcla(q.b0,q.b1,u),w);return [x,mezcla(q.a(x),q.b(x)+(q.k<4?16:0),w)]};
const M=ps=>ps.map((p,i)=>i?`l${R0(p[0])-R0(ps[i-1][0])} ${R0(p[1])-R0(ps[i-1][1])}`:`M${R0(p[0])} ${R0(p[1])}`).join('').replace(/ -/g,'-');
function campo(liga){
 const ps=parcelas();
 const cuerpo=ps.map(q=>{
  const {c,k,i}=q,tono=TONO[c.T],orilla=[...veces(N+1,j=>lugar(q,j/N,0)),...veces(N+1,j=>lugar(q,1-j/N,1))],g=1+k*.32,tipo=(i+2*k)%3;
  const claro=c.T==='P'?'#fff4c9':'#fff',osc=c.T==='P'?'#a85d00':'#150c33';
  const surcos=(v,w,color,o,raya,cap='butt')=>`<g stroke="${color}" stroke-opacity="${o}" stroke-width="${R1(w)}" stroke-dasharray="${raya}" stroke-linecap="${cap}">${v.map(d=>`<path d="${d}"/>`).join('')}</g>`;
  const filas=(n,a,b)=>veces(n,j=>M(veces(N+1,m=>lugar(q,m/N,a+j*b))));
  const s=tipo===0?surcos(filas(4,.2,.235),9.4*g,claro,.34,`${R1(1.6*g)} ${R1(5.4*g)}`):tipo===1?surcos(filas(4,.17,.24),4.8*g,osc,.26,`0 ${R1(9.5*g)}`,'round'):surcos(veces(13,j=>M([0,.5,1].map(w=>lugar(q,(j+.5)/13,w)))),2.1*g,claro,.36,`${R1(7*g)} ${R1(2.4*g)}`);
  const h=liga(c),nombre=`Capítulo ${c.n}. ${c.titulo}${h?'':'. En preparación'}`;
  const dentro=`<title>${xml(nombre)}</title><use href="#pf${c.n}" class="suelo" fill="${tono[i%2?1:(i%4?2:0)]}"/><g class="surcos" clip-path="url(#pc${c.n})" fill="none">${s}</g><use href="#pf${c.n}" class="vereda" fill="none"/>`;
  return {id:`<clipPath id="pc${c.n}"><path id="pf${c.n}" d="${M(orilla)}z"/></clipPath>`,g:h?`<a href="${h}" class="parcela" data-parcela="${c.n}" aria-label="${xml(nombre)}">${dentro}</a>`:`<g class="parcela falta" data-parcela="${c.n}">${dentro}</g>`};
 });
 const letreros=ps.map(q=>{const [x,y]=lugar(q,.5,q.k<4?.44:.42);return `<span class="cifra ladera-${q.k}" data-cifra="${q.c.n}" style="left:${R1(x/ANCHO*100)}%;top:${R1(y/ALTO*100)}%;color:${TINTA[q.c.T]}">${q.c.n}${dibujaGavilla()}</span>`}).join('');
 return `<svg viewBox="0 0 ${ANCHO} ${ALTO}" preserveAspectRatio="none" role="group" aria-label="Cinco laderas con ${CAPITULOS.length} parcelas, una por capítulo"><defs><g id="g">${gavilla(0,0)}</g><clipPath id="ep"><path d="${FORMA}"/></clipPath>${cuerpo.map(x=>x.id).join('')}</defs>${cuerpo.map(x=>x.g).join('')}</svg><div class="cifras" aria-hidden="true">${letreros}</div>`;
}
// Una gavilla amarrada. Es la marca de un capítulo terminado y el símbolo del curso.
const gavilla=(x,y,e=1,{tallo='#f7ae0c',espiga='#ffd35a',lazo='#cc1a68',tinta='#241d3d'}={})=>mover(x,y,[-3,-2,-1,0,1,2,3].map(i=>trazo(`M${i*3.4} 24Q${i*.6} 6 ${i*1.3} 0Q${i*2.6} -12 ${i*7} -24`,tinta,4.6)).join('')+[-3,-2,-1,0,1,2,3].map(i=>trazo(`M${i*3.4} 24Q${i*.6} 6 ${i*1.3} 0Q${i*2.6} -12 ${i*7} -24`,tallo,2.4)+`<ellipse cx="${n2(i*7.6)}" cy="-28" rx="3.3" ry="6.4" transform="rotate(${i*13} ${n2(i*7.6)} -28)" fill="${espiga}" stroke="${tinta}" stroke-width="1.5"/>`).join('')+rect(-8.5,-2.6,17,8,lazo,tinta,1.6,3.4),e);
// El dibujo va una sola vez en la página, dentro del campo, y los demás lo citan.
const dibujaGavilla=(clase='gavilla')=>`<svg class="${clase}" viewBox="-30 -40 60 70" aria-hidden="true"><use href="#g"/></svg>`;

// ---------- Emblemas ----------
// Un dibujo por capítulo sobre su parcela. Cada uno es una función de t entre 0 y 1.
const O=[52,52],B='#ffffff';
const bola=(p,r=6,f=B)=>punto(p[0],p[1],r,f);
const F={color:B,g:3.6,cabeza:13,ra:10,rb:11};
const ARTE=[
 {pose:.3,arte(t){ // Un cuadrado que gira y sus cuatro esquinas.
  const g=360*(Math.floor(t*4)+fase((t*4)%1,.15,.75))/4,p=veces(4,i=>enGrados(...O,30,135+90*i-g));
  return linea([...p,p[0]],B,4,'none')+p.map((q,i)=>punto(q[0],q[1],i?7:9.5,i?B:'#ffd35a',i?B:'#fff',2)).join('')+trazo('M52 8A44 44 0 0 1 90 30',B,3.4)+linea([[93,19],[91,32],[79,27]],B,3.4)}},
 {pose:1,arte(t){ // Tres trozos que se acomodan hasta coincidir.
  const s=1-fase(t,.1,.75),y=x=>52-20*Math.sin(x/104*5.2-.6)+x*.08;
  const z=(a,b,d,o)=>linea(veces(15,i=>{const x=mezcla(a,b,i/14);return [x,y(x)+d*s]}),B,7,'none',`opacity="${o}"`);
  return z(8,44,-20,.95)+z(32,74,22,.62)+z(62,97,-16,.95)+linea([[8,92],[96,92]],B,3)+[8,32,44,62,74,96].map(x=>linea([[x,87],[x,97]],B,3)).join('')}},
 {pose:.7,arte(t){ // La recta de los primos: un número se anula en algunos.
  const x=[18,36,54,72,90],k=Math.floor(t*3)%3,cero=[[0,1],[1,3],[0,2,4]][k];
  return linea([[8,72],[98,72]],B,3.6)+x.map((q,i)=>{const h=cero.includes(i)?0:[30,18,38,24,33][(i+k*2)%5];return linea([[q,72],[q,72-h]],B,3,'none','stroke-dasharray="3 4"')+punto(q,72-h,h?5.4:7.5,h?B:'#ffd35a',h?B:'#fff',2)}).join('')+ovalo(52,88,42,6,'none',B,2.6)}},
 {pose:.5,arte(t){ // Todos miran al mismo objeto.
  const p=ronda(6,...O,39,60);return p.map((q,i)=>va(q,O,{...F,ra:8,rb:17,u:fase(t,i*.07,.35+i*.07)||.001,tenue:.4})).join('')+p.map(q=>bola(q,5.6)).join('')+punto(...O,12,'#ffd35a',B,3.4)}},
 {pose:1,arte(t){ // La mejor escalera por abajo y la mejor por arriba.
  const u=fase(t,.1,.8),X=[20,48,78],Y=[76,50,24],d=trazo(`M20 76H48V50H78V24H98`,B,4),a=trazo(`M6 76H20V50H48V24H78`,B,4,'none','stroke-dasharray="7 6"');
  return op(u,d)+op(u,a)+X.map((x,i)=>punto(x,Y[i],7.5,'#ffd35a',B,2.6)).join('')}},
 {pose:.8,arte(t){ // Una criba: el aro, la malla y los granos que pasan.
  const [x,y,a,b]=[52,36,37,15],malla=veces(7,i=>{const u=-27+9*i,h=b*Math.sqrt(1-(u/a)**2);return linea([[x+u,y-h],[x+u,y+h]],B,2)}).join('')+[-7.5,0,7.5].map(v=>{const w=a*Math.sqrt(1-(v/b)**2);return linea([[x-w,y+v],[x+w,y+v]],B,2)}).join('');
  return [[30,0],[41,.45],[52,.2],[63,.7],[74,.35],[36,.62],[58,.9],[68,.08]].map(([q,d])=>{const u=(t+d)%1;return op(1-u**4,punto(q,58+u*42,4.2,'#241d3d'))}).join('')+trazo(`M${x-a} ${y}v10a${a} ${b} 0 0 0 ${2*a} 0v-10`,B,4.6,TONO.P[0])+malla+ovalo(x,y,a,b,'none',B,4.6)+[[31,30,5.5],[45,27,8.5],[62,33,6.5],[73,28,4.5]].map(([q,z,w])=>punto(q,z,w,'#241d3d',B,2.4)).join('')}},
 {pose:.7,arte(t){ // Dos hojas que se juntan en un punto, sobre una recta.
  const u=mezcla(-34,34,fase(t,.05,.95)),y=x=>13*Math.sqrt(Math.abs(x+36)/8);
  const h=s=>linea(veces(21,i=>{const x=-36+72*i/20;return [52+x,42-s*y(x)*.95]}),B,4.6);
  return h(1)+h(-1)+linea([[14,90],[92,90]],B,4)+linea([[52+u,90],[52+u,42-y(u)*.95]],B,2,'none','stroke-dasharray="3 5"')+[42-y(u)*.95,42+y(u)*.95].map(q=>punto(52+u,q,6,'#241d3d',B,2)).join('')+punto(52+u,90,6.5,'#241d3d',B,2)}},
 {pose:1,arte(t){ // Dos piezas de rompecabezas que embonan.
  const s=22*(1-fase(t,.1,.75)),A='M14 28H50V42a8 8 0 1 1 0 18V76H14Z',Z='M50 28H90V76H50V60a8 8 0 1 0 0-18Z';
  return `<g transform="translate(${n2(-s*.5)} 0)">${trazo(A,B,3,B)}</g><g transform="translate(${n2(s*.8)} 0)">${trazo(Z,B,3.4,'rgba(36,29,61,.82)')}</g>`}},
 {pose:.8,arte(t){ // F con uno y luego dos signos más.
  const a=fase(t,.05,.3),b=fase(t,.45,.7);return `<text class="mi" x="38" y="74" font-size="66" text-anchor="middle" fill="${B}" style="font-family:KaTeX_Math">F</text>`+[[70,34,a],[88,34,b]].map(([x,y,o])=>op(Math.max(o,t===0?1:0),linea([[x-7,y],[x+7,y]],B,5)+linea([[x,y-7],[x,y+7]],B,5))).join('')}},
 {pose:.2,arte(t){ // Una gráfica dentro de un círculo: el topos la ve completa.
  const p=ronda(3,...O,22,90),k=Math.floor(t*3)%3;return punto(...O,42,'none',B,4)+p.map((q,i)=>va(q,p[(i+1)%3],{...F,g:3.8,ra:8,rb:10,cabeza:11})).join('')+p.map((q,i)=>i===k?punto(...q,8.5,'#ffd35a',B,2.6):bola(q,7)).join('')}},
 {pose:.55,arte(t){ // La recta enrollada sobre su cociente, el círculo.
  const u=t*3,h=x=>[52+32*Math.cos(2*Math.PI*x),50-x*15+9*Math.sin(2*Math.PI*x)];
  const hilo=(m)=>veces(12,i=>{const x=i/4,y=x+.25,atras=i%4>1;return atras===m?linea(veces(9,j=>h(mezcla(x,y,j/8))),B,m?2.6:5,'none',m?'opacity=".62"':''):''}).join('');
  const q=h(u%3);return hilo(true)+hilo(false)+ovalo(52,86,32,9,'none',B,4.4)+linea([[q[0],q[1]],[q[0],86+9*Math.sin(2*Math.PI*u)]],B,2,'none','stroke-dasharray="3 5"')+punto(...q,7,'#ffd35a',B,2.4)+punto(q[0],86+9*Math.sin(2*Math.PI*u),5,'#ffd35a',B,2)}},
 {pose:.12,arte(t){ // Verdadero hasta aquí: una parte de todo lo que se pregunta.
  const r=mezcla(17,29,.5+.5*Math.sin(2*Math.PI*t));return punto(...O,42,'none',B,3.6,'stroke-dasharray="8 7"')+trazo(`M${52-r} 54C${52-r} ${52-r*1.1} ${52+r*.9} ${48-r*1.05} ${52+r} 50S${52+r*.4} ${54+r} 52 ${54+r*.95}S${52-r} ${52+r*.8} ${52-r} 54Z`,B,3,'rgba(255,255,255,.96)')+trazo('M41 53L49.500 61.500L65 44',TONO.Y[0],6.5)}},
 {pose:1,arte(t){ // La lista de condiciones, palomeada.
  return trazo('M22 12H82Q88 12 88 18V88Q88 94 82 94H22Q16 94 16 88V18Q16 12 22 12Z',B,3.8)+[31,53,75].map((y,i)=>linea([[50,y],[77,y]],B,4.4)+trazo(`M26 ${y}L32.500 ${y+6.5}L43 ${y-7}`,'#ffd35a',5.6,'none',`opacity="${n2(fase(t,.1+i*.25,.25+i*.25))}"`)).join('')}},
 {pose:.72,arte(t){ // El hueco que deja un funtor y el objeto que lo llena.
  const u=fase(t,.1,.7),x=mezcla(24,66,u);return punto(66,52,26,'none',B,3.8,'stroke-dasharray="8 7"')+punto(x,52,mezcla(17,20.5,u),B)+punto(x,52,6.5,'#ffd35a')}},
 {pose:.5,arte(t){ // Un punto es una manera de mirarlo todo.
  const x=52+9*Math.sin(2*Math.PI*t);return trazo('M8 52Q30 20 52 20T96 52Q74 84 52 84T8 52Z',B,4.6)+punto(x,52,19,'none',B,4)+punto(x,52,9.5,'#ffd35a',B,2.6)}},
 {pose:1,arte(t){ // Siempre hay alguien más arriba que mira a los dos.
  const f=[[[52,18]],[[35,51],[69,51]],[[18,84],[52,84],[86,84]]],u=fase(t,0,.8);return [0,1].map(i=>f[i].map((q,j)=>[0,1].map(d=>va(q,f[i+1][j+d],{...F,g:3.6,ra:9,rb:10,cabeza:10,u:Math.max(.001,fase(u,i*.4,.6+i*.4))})).join('')).join('')).join('')+f.flat().map((q,i)=>i?bola(q,7):punto(...q,8.5,'#ffd35a',B,2.6)).join('')}},
 {pose:.5,arte(t){ // Un puente que se cruza en los dos sentidos.
  const x=mezcla(20,84,.5-.5*Math.cos(2*Math.PI*t));return linea([[6,58],[98,58]],B,5)+trazo('M14 58V90M52 58V90M90 58V90',B,4.6)+trazo('M14 90Q14 68 33 68T52 90M52 90Q52 68 71 68T90 90',B,3.4)+trazo('M12 20H88',B,3.4)+trazo('M20 12L11 20L20 28M80 12L89 20L80 28',B,3.4)+punto(x,46,7.5,'#ffd35a',B,2.4)}},
 {pose:.5,arte(t){ // De todos los puntos se queda con los que pasan.
  const c=[mezcla(44,60,.5+.5*Math.sin(2*Math.PI*t)),54];return veces(25,i=>{const q=[16+(i%5)*18,16+Math.floor(i/5)*18],d=Math.hypot(q[0]-c[0],q[1]-c[1])<27;return punto(...q,d?6.6:3.4,d?'#ffd35a':B,d?B:'none',d?2.2:0,d?'':'opacity=".72"')}).join('')+punto(...c,31,'none',B,3.6)}},
 {pose:.5,arte(t){ // Una hoja con la receta y dos lugares donde se prepara.
  const u=fase(t,.05,.7);return trazo('M10 16H42L50 24V88H10Z',B,3.8)+[36,50,64].map(y=>linea([[18,y],[41,y]],B,3.6)).join('')+va([50,44],[76,28],{...F,g:3.4,ra:5,rb:14,cabeza:10})+va([50,62],[76,78],{...F,g:3.4,ra:5,rb:14,cabeza:10})+punto(79,27,12.5,'#ffd35a',B,2.8)+rect(67.500,67,24,24,'#ffd35a',B,2.8,4)}},
 {pose:1,arte(t){ // Un árbol de deducción, de las hipótesis a la conclusión.
  const r=(x,y,w,k)=>op(fase(t,k,k+.18),rect(x-w/2,y-5.5,w,11,k>.7?'#ffd35a':B,'none',0,5.5));return r(28,20,34,0)+r(76,20,34,.12)+linea([[8,34],[96,34]],B,3)+r(52,48,46,.34)+r(18,48,14,.34)+linea([[8,62],[82,62]],B,3)+r(45,78,56,.72)}},
 {pose:.8,arte(t){ // Un modelo y sus copias.
  const h=(x,y,r,a=0)=>`M${veces(6,i=>{const q=enGrados(x,y,r,30+60*i+a);return n2(q[0])+' '+n2(q[1])}).join('L')}Z`;return [[20,82],[52,82],[84,82]].map(([x,y],i)=>va([52,34],[x,y],{...F,g:3.2,ra:24,rb:16,cabeza:9,tenue:.7})+op(fase(t,i*.18,.3+i*.18)||(t===0?1:0),trazo(h(x,y,13),B,3.4))).join('')+trazo(h(52,32,23),B,3.4,'#ffd35a')}},
 {pose:.5,arte(t){ // Una bandera en el terreno que escoge un axioma.
  const o=2.6*Math.sin(2*Math.PI*t);return trazo('M4 82Q26 56 48 70T100 60V104H4Z',B,3.6,'rgba(255,255,255,.26)')+linea([[44,70],[44,12]],B,4.4)+trazo(`M44 14Q58 ${n2(10+o)} 70 14T92 14V44Q80 ${n2(48-o)} 68 44T44 44Z`,B,2.6,'#ffd35a')+trazo('M60 20V39M60 29.500H77','#241d3d',4.4)}}
];
const FORMA='M12 4L93 8Q100 9 99 17L101 90Q101 98 93 99L14 101Q5 101 5 92L3 13Q3 5 12 4Z';
const pose=i=>ARTE[i]?.pose??.6;
const hayEmblema=i=>Boolean(ARTE[i]);
function emblema(i,t=pose(i)){
 const c=CAPITULOS[i],tono=TONO[c.T],s=veces(8,j=>`M-6 ${8+j*14}Q30 ${2+j*14} 56 ${9+j*14}T110 ${6+j*14}`).join('');
 return `<path d="${FORMA}" fill="${tono[0]}"/><path d="${s}" fill="none" stroke="${tono[1]}" stroke-width="5" stroke-dasharray="3 7" clip-path="url(#ep)"/><g class="arte-emblema">${dibujaArte(i,t)}</g>`;
}
const dibujaArte=(i,t)=>ARTE[i]?conPaleta({lamina:TONO[CAPITULOS[i].T][0],papel:'#ffffff'},()=>ARTE[i].arte(t)):'';
const dibujaEmblema=(i,{t,clase=''}={})=>`<svg class="emblema ${clase}" viewBox="0 0 104 104" aria-hidden="true">${emblema(i,t)}</svg>`;

// ---------- El viento ----------
// Pasa por las parcelas en orden, dice el nombre del capítulo y su refrán. Se detiene con el botón o al salir de la vista.
function soplar(){
 const el=document.querySelector('.portada');if(!el)return;
 const ps=[...el.querySelectorAll('[data-parcela]')].sort((a,b)=>a.dataset.parcela-b.dataset.parcela),cifras=[...el.querySelectorAll('[data-cifra]')].sort((a,b)=>a.dataset.cifra-b.dataset.cifra);
 const dice=el.querySelector('.refran'),toca=el.querySelector('.toca'),quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let anda=false,visible=true,reloj=0,i=0;
 const nombra=k=>{
  i=k;ps.forEach((p,j)=>p.classList.toggle('soplo',j===k));cifras.forEach((p,j)=>p.classList.toggle('soplo',j===k));
  const c=CAPITULOS[k],a=dice.querySelector('a'),h=ps[k].getAttribute('href');
  dice.querySelector('strong').textContent=c.refran;a.textContent=`${c.n}. ${c.titulo}`;if(h)a.setAttribute('href',h);else a.removeAttribute('href');
 };
 const sigue=()=>{clearTimeout(reloj);if(!anda||!visible)return;reloj=setTimeout(()=>{nombra((i+1)%ps.length);sigue()},4200)};
 const luz=()=>{toca.classList.toggle('tocando',anda);toca.setAttribute('aria-label',anda?'Detener el viento':'Que corra el viento')};
 toca.addEventListener('click',()=>{anda=!anda;luz();if(anda){nombra((i+1)%ps.length);sigue()}else clearTimeout(reloj)});
 ps.forEach((p,k)=>{const f=()=>{nombra(k);sigue()};p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')f()});p.addEventListener('focus',f)});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;el.classList.toggle('lejos',!visible);sigue()}).observe(el);
 nombra(0);if(!quieto){anda=true;luz();sigue()}
}

return {PARTES,CAPITULOS,campo,gavilla,dibujaGavilla,hayEmblema,emblema,dibujaArte,dibujaEmblema,soplar};
})();
const m_juega_js=(()=>{
// Juega primero: subir y bajar pedazos hasta que coincidan donde se enciman.
// En una fila siempre se puede. En redondo no, y el desacuerdo solo cambia de lugar: es la primera cohomología del círculo.
const {C,linea,trazo,texto,fuerte,punto,veces,junta,mezcla,n2,op,ovalo,suave}=m_dibujo_js;
const TP=['X','Y','T','R'],PASO=[24,54];
const RONDAS=[
 {corte:[[34,196],[150,312],[266,428],[382,526]],empieza:[2,-1,3,0],dice:'<p>Un paisaje se partió en cuatro pedazos y cada uno quedó a su propia altura. Súbelos y bájalos hasta que <strong>coincidan donde se enciman</strong>.</p>'},
 {corte:[[-16,106],[74,196],[164,286],[254,376]],empieza:[0,1,0,1],dice:'<p>Ahora el camino da la vuelta completa, así que el último pedazo también se encima con el primero. ¿Puedes hacer que los <strong>cuatro</strong> traslapes coincidan?</p>'}
];
const cerro=x=>205-46*Math.sin(x*.0155-.9)-20*Math.sin(x*.041+.4);
// En redondo, el camino es una rampa que sube un escalón por vuelta.
const giro=(g,z)=>{const a=(g-90)*Math.PI/180;return [280+190*Math.cos(a),206+70*Math.sin(a)-z*PASO[1]]};
const desacuerdos=(r,d)=>r?veces(4,i=>i<3?d[i+1]-d[i]:d[0]-d[3]-1):veces(3,i=>d[i+1]-d[i]);
function paisaje(r,d,listo=0){
 const {corte}=RONDAS[r],mal=desacuerdos(r,d);let s='';
 if(!r){
  s+=mal.map((m,i)=>{const a=corte[i+1][0],b=corte[i][1];return `<rect x="${a}" y="24" width="${b-a}" height="252" rx="8" fill="${C[m?'Qs':'Ss']}"/>`}).join('');
  s+=corte.map(([a,b],i)=>linea([[a,286+i%2*9],[b,286+i%2*9]],C[TP[i]],4)).join('');
  s+=corte.map(([a,b],i)=>{const p=veces(33,j=>{const x=mezcla(a,b,j/32);return [x,cerro(x)-d[i]*PASO[0]]});return linea(p,C.lamina,13)+linea(p,C[TP[i]],7.5)+punto(...p[0],5.5,C[TP[i]],C.lamina,2)+punto(...p[32],5.5,C[TP[i]],C.lamina,2)}).join('');
  if(listo)s+=op(listo,linea(veces(101,j=>{const x=mezcla(34,526,j/100);return [x,cerro(x)-d[0]*PASO[0]]}),C.S,9));
 }else{
  s+=ovalo(280,266,190,70,C.niebla,C.linea,2);
  const alto=(i,g)=>d[i]+g/360-.5,tira=(i,a,b)=>veces(25,j=>giro(mezcla(a,b,j/24),alto(i,mezcla(a,b,j/24))));
  // De atrás hacia adelante, para que los pedazos de enfrente tapen a los del fondo.
  const trozos=corte.flatMap(([a,b],i)=>veces(8,j=>{const u=mezcla(a,b,j/8),v=mezcla(a,b,(j+1)/8);return {i,p:tira(i,u,v),z:Math.sin(((u+v)/2-90)*Math.PI/180),u,v}})).sort((x,y)=>x.z-y.z);
  s+=mal.map((m,i)=>{const g=i<3?(corte[i][1]+corte[i+1][0])/2:0,A=giro(g,alto(i,i<3?g:360)),B=giro(g,alto((i+1)%4,g));return m?linea([A,B],C.Q,3,'none','stroke-dasharray="3 7"'):''}).join('');
  s+=trozos.map(t=>linea([...t.p,...t.p.map(([x,y])=>[x,y+13]).reverse()],C.lamina,1.5,C[TP[t.i]])).join('');
  s+=mal.map((m,i)=>{const g=i<3?(corte[i][1]+corte[i+1][0])/2:0,A=giro(g,alto(i,i<3?g:360)),B=giro(g,alto((i+1)%4,g)),p=[(A[0]+B[0])/2,(A[1]+B[1])/2+6];return punto(...p,12,C[m?'Q':'S'],C.lamina,2.5)+(m?trazo(`M${n2(p[0]-4.4)} ${n2(p[1]-4.4)}l8.8 8.8m0-8.8l-8.8 8.8`,C.sobre,2.6):trazo(`M${n2(p[0]-5)} ${n2(p[1]+.4)}l3.8 4 6.4-8`,C.sobre,2.6))}).join('');
 }
 return `<svg viewBox="0 0 560 ${r?346:306}" role="img" aria-label="${r?'Cuatro tramos de una rampa en redondo':'Cuatro pedazos de un cerro'}">${s}</svg>`;
}
const flecha=u=>`<svg class="icono" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${u?'m5 15 7-7 7 7':'m5 9 7 7 7-7'}"/></svg>`;
const marcoJuego=()=>`<div class="juego" id="juego"><div class="tapete">${paisaje(0,RONDAS[0].empieza)}</div><div class="platica"><h3>Arma el paisaje</h3><div class="dicho" role="status">${RONDAS[0].dice}</div><div class="perillas">${TP.map((T,i)=>`<div class="perilla" role="group" aria-label="Pedazo ${i+1}" style="--c:var(--${T});--cs:var(--${T}s);--ct:var(--${T}t)"><button type="button" data-pieza="${i}" data-va="1" aria-label="Subir el pedazo ${i+1}">${flecha(1)}</button><b>${i+1}</b><button type="button" data-pieza="${i}" data-va="-1" aria-label="Bajar el pedazo ${i+1}">${flecha(0)}</button></div>`).join('')}</div><div class="entradas"><button type="button" class="boton" data-sigue hidden></button><button type="button" class="linea-boton" data-otra>Otra vez</button></div></div></div>`;
function jugar(){
 const el=document.getElementById('juego');if(!el)return ()=>{};
 const tapete=el.querySelector('.tapete'),dicho=el.querySelector('.dicho'),sigue=el.querySelector('[data-sigue]'),botones=[...el.querySelectorAll('[data-pieza]')];
 const quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let r=0,d=[...RONDAS[0].empieza],ve=[...d],toques=0,solos=0,acabo=false,listo=0,req=0;
 const pinta=()=>{tapete.innerHTML=paisaje(r,ve,listo)};
 const anima=()=>{cancelAnimationFrame(req);const de=[...ve],a=performance.now(),paso=t=>{const u=quieto?1:Math.min(1,(t-a)/240);ve=de.map((x,i)=>u>=1?d[i]:mezcla(x,d[i],suave(u)));pinta();if(u<1)req=requestAnimationFrame(paso);else if(acabo&&!r&&listo<1){listo=quieto?1:Math.min(1,listo+.08);req=requestAnimationFrame(paso)}};req=requestAnimationFrame(paso)};
 const boton=(t)=>{sigue.hidden=!t;if(t)sigue.textContent=t};
 function empieza(k){r=k;d=[...RONDAS[k].empieza];ve=[...d];toques=solos=0;acabo=false;listo=0;dicho.innerHTML=RONDAS[k].dice;boton('');botones.forEach(b=>{b.disabled=false});pinta()}
 function rinde(){
  acabo=true;boton('');
  dicho.innerHTML='<p><strong>No se puede.</strong> Al dar la vuelta completa el camino sube un escalón. Suma los cuatro desacuerdos, con su signo, y siempre sale lo mismo, por más que muevas los pedazos.</p><p>Cada pedazo está bien y cada traslape se arregla. Lo que falla no está en ningún lugar, está en <strong>el conjunto</strong>. Los topos se inventaron para medir ese tipo de estorbo.</p>';
 }
 function mueve(i,v){
  if(acabo||Math.abs(d[i]+v)>(r?2:4))return;
  d[i]+=v;toques++;const mal=desacuerdos(r,d).filter(x=>x).length;
  if(!mal){acabo=true;botones.forEach(b=>{b.disabled=true});boton('Ahora en redondo');dicho.innerHTML='<p><strong>Pegó.</strong> Los pedazos coinciden en cada traslape, y con eso basta para que haya un solo paisaje completo.</p><p>Coincidir de dos en dos es una condición local. El paisaje es global. Pasar de una cosa a la otra es de lo que trata este curso.</p>'}
  else if(!r)dicho.innerHTML=`<p>${mal===1?'Falta que coincida un traslape.':'Faltan '+mal+' traslapes.'} La franja se pone verde cuando los dos pedazos van a la misma altura.</p>`;
  else{
   if(mal===1)solos++;
   dicho.innerHTML=solos<2?`<p>${mal===1?'Solo queda un desacuerdo. A ver si lo arreglas.':'Hay '+mal+' desacuerdos.'}</p>`:`<p>${mal===1?'Otra vez queda uno.':'Hay '+mal+' desacuerdos.'} Cuando lo arreglas aquí, aparece en otro lado.</p>`;
   if(toques>=6||solos>=2)boton('¿Sí se puede?');
  }
  anima();
 }
 botones.forEach(b=>b.addEventListener('click',()=>mueve(+b.dataset.pieza,+b.dataset.va)));
 sigue.addEventListener('click',()=>{if(!r)empieza(1);else rinde()});
 el.querySelector('[data-otra]').addEventListener('click',()=>empieza(r));
 pinta();
 return pinta;
}

return {desacuerdos,paisaje,marcoJuego,jugar};
})();
const m_mapa_js=(()=>{
// Rutas de estudio, avance en el mapa y gavillas en el campo.
const RUTAS=[
 {id:'todo',nombre:'De principio a fin',texto:'Todo el curso, en orden, de los grupos a los topos clasificantes.',paradas:null},
 {id:'corta',nombre:'Tengo una tarde',texto:'Lo indispensable: qué es una gavilla, qué es un sitio, qué es un topos y qué es uno de sus puntos.',paradas:['pregavillas','pegar','lema-yoneda','cribas','topologias','gavillas-sitio','topos','subobjetos','morfismos','puntos','clasificante']},
 {id:'visual',nombre:'Quiero ver dibujos',texto:'Las figuras que más se disfrutan, de los collares y los cubrientes a las gráficas y el árbol de una demostración.',paradas:['orbitas','pegar','tallos','primos','esquemas','cubrientes','kan','etale','gavillificar','limites-topos','abelianas','clasificador','enriquecer','sobrios','continuos','subtopos','algebra-subtopos','objeto-subtopos','cuantificadores','cartesianas','completud','morita','demostrar-topologias','irreducibles']},
 {id:'geometria',nombre:'Vengo por la geometría',texto:'De los abiertos a los esquemas, y de ahí a la topología étale, el descenso, la cohomología y los puntos.',paradas:['abiertos','pregavillas','pegar','tallos','primos','zariski','estructural','esquemas','limites-geometricos','cribas','topologias','sitio-geometrico','etale','planos','diferenciales','morfismos-esquemas','espacio-proyectivo','topologias-esquemas','gavillas-sitio','descenso','gavillas-modulos','coherentes','gavillificar','topos','modulos','abelianas','tensorial','inyectivos','cohomologia','representar','colimites-geometricos','enriquecer','morfismos','puntos','sobrios','morfismos-sitios','localizacion','abiertos-cerrados','modelos-gavillas']},
 {id:'logica',nombre:'Vengo por la lógica',texto:'Del valor de verdad que cambia con el lugar a por qué demostrar es cubrir.',paradas:['pregavillas','lema-yoneda','cribas','topologias','gavillas-sitio','cribas-cerradas','topos','subobjetos','clasificador','logica-interna','teorias','formulas','interpretar','cuantificadores','geometricas','modelos-gavillas','reglas','sintactica-algebraica','sintactica','cartesianas','subtopos','cerraduras','clasificante','completud','ejemplos-clasificantes','morita','dualidad','demostrar-topologias','tipo-pregavilla','irreducibles','cierre']}
];
function mapa(resuelta){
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
  const a=document.createElement('a');a.href=primera.getAttribute('href');a.textContent=`Ir a ${primera.getAttribute('aria-label')}`;nota.append(a);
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

return {RUTAS,mapa};
})();
const m_nombra_js=(()=>{
// Dice qué es cada signo de una fórmula al pasar por encima o al tocarlo. Lo mismo está escrito en la guía de colores.
const DICE={cat:'una categoría',fle:'una flecha',sig:'una flecha',obj:'un objeto',fun:'un funtor',cri:'una criba',tra:'una transformación natural',yon:'el funtor de Yoneda',est:'un objeto cualquiera'};
// En la parte de lógica, los tipos y los símbolos de función llevan el color de lo que serán en una categoría.
const LOGICA={fle:'una flecha, o un símbolo de función',obj:'un objeto, o un tipo'};
const SIGNOS=Object.keys(DICE).map(k=>'.s-'+k).join(',');

function nombrar(){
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

return {nombrar};
})();
const m_curso_js=(()=>{
const {pintar}=m_dibujo_js;
const {catalogo}=m_catalogo_js;
const {montar}=m_figuras_js;
const {soplar}=m_campo_js;
const {jugar}=m_juega_js;
const {mapa}=m_mapa_js;
const {nombrar}=m_nombra_js;

const id=x=>document.getElementById(x),todos=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='topos:';
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
const lista=k=>{try{const v=JSON.parse(lee(k));return Array.isArray(v)?v:[]}catch{return []}};

const indice=id('indice'),buscar=id('buscar'),campo=id('q'),hallazgos=id('hallazgos');
// El temario trae todas las lecciones. Las de esta página son las que se enlazan solo con #.
const deAqui=a=>a.getAttribute('href')[0]==='#';
const formas=todos('form.ejercicio'),temario=todos('.temario a'),cerca=temario.filter(deAqui),metas=cerca.map(a=>id(a.hash.slice(1))).filter(Boolean);
const lecciones=new Map(temario.filter(a=>a.dataset.leccion).map(a=>[a.dataset.leccion,a]));
const resueltas=new Set(),retos=new Set(lista('retos'));
let marca=lee('leccion')||'',ultimo='',pedido=0;

// ---------- Avance ----------
const deLeccion=new Map([...lecciones].map(([l,a])=>[l,(a.dataset.ej||'').split(' ')]));
const resuelta=l=>(deLeccion.get(l)||['']).every(e=>resueltas.has(e));
let pintaMapa=null;
function avance(){
 const c=id('cuenta');c.textContent=`${resueltas.size} de ${c.dataset.ejercicios} ejercicios y ${retos.size} de ${c.dataset.retos} retos`;
 pintaMapa?.();
}
const almacen={retos,reto(n){retos.add(n);guarda('retos',JSON.stringify([...retos]));avance()},voz:lee('voz')!=='no',guardaVoz(v){guarda('voz',v?null:'no')}};
const palomea=()=>{for(const [l,a] of lecciones)if(a.dataset.ej&&resuelta(l))a.classList.add('resuelto')};
function anota(f,graba){
 resueltas.add(f.id);f.classList.add('resuelto');
 if(graba){guarda('ejercicios',JSON.stringify([...resueltas]));palomea();avance()}
}
function ejercicios(){
 // Lo resuelto en otras páginas también cuenta. Se olvida lo que ya no está en el curso.
 const antes=lista('ejercicios'),hay=new Set([...deLeccion.values()].flat());for(const e of antes)if(e&&hay.has(e))resueltas.add(e);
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
 palomea();
}
// ---------- Lugar en la página ----------
function lugar(){
 pedido=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.avance').style.setProperty('--v',Math.min(1,Math.max(0,scrollY/Math.max(1,max))).toFixed(4));
 const corte=Math.min(innerHeight*.3,220);let k=0;
 for(let j=1;j<metas.length;j++){if(metas[j].getBoundingClientRect().top>corte)break;k=j}
 if(max>0&&scrollY>=max-4)k=metas.length-1;
 const a=metas[k];if(!a||ultimo===a.id)return;ultimo=a.id;
 if(a.matches('.leccion')&&marca!==ultimo){marca=ultimo;guarda('leccion',marca)}
 for(const e of cerca)if(e.hash.slice(1)===ultimo)e.setAttribute('aria-current','location');else e.removeAttribute('aria-current');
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
// Los datos de todo el curso llegan la primera vez que se busca. Son un guion, y no un archivo de datos, para que también se pueda buscar con la página abierta desde el disco.
let fichas=null,filtro='todo',pedidas=null;
const texto=n=>{const c=n.cloneNode(true);todos('.katex-mathml,svg,.enlace-seccion',c).forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const ARCHIVO=document.currentScript?.dataset.busqueda;
const trae=()=>pedidas??=new Promise((si,no)=>{const g=document.createElement('script');g.src=ARCHIVO;g.onload=()=>si(fichas=window.BUSQUEDA);g.onerror=()=>{pedidas=null;no()};document.head.append(g)});
function halla(){
 if(!fichas){id('cuantos').textContent='Preparando la búsqueda…';trae().then(halla,()=>{id('cuantos').textContent='No se pudo traer la búsqueda. Revisa tu conexión y vuelve a escribir.'});return}
 const t=normal(campo.value),ps=t.split(' '),v=fichas.filter(x=>(filtro==='todo'||filtro===x.tipo)&&ps.every(p=>x.x.includes(p)));
 // Primero lo que se llama así, luego lo que solo lo menciona.
 const peso=x=>{const n=normal(x.t);return (n===t||normal(x.d).endsWith(' '+t)?4:0)+(n.includes(t)?2:0)+(ps.every(p=>n.includes(p))?1:0)};
 if(t)v.sort((a,b)=>peso(b)-peso(a));
 id('cuantos').textContent=v.length===1?'1 resultado':v.length+' resultados';
 const f=document.createDocumentFragment();
 for(const x of v.slice(0,120)){const a=document.createElement('a'),s=document.createElement('small'),b=document.createElement('span'),k=x.a.slice(x.a.indexOf('#')+1);a.href=id(k)&&!id(k).closest('dialog')?'#'+k:'./'+x.a;s.textContent=x.d;b.textContent=x.t;a.append(s,b);f.append(a)}
 if(!v.length){const p=document.createElement('p');p.textContent='Nada con esas palabras. Prueba con «criba», «tallo» o «Yoneda».';f.append(p)}
 hallazgos.replaceChildren(f);hallazgos.scrollTop=0;
}
const filtra=t=>{filtro=t;for(const b of todos('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===t));halla()};
function abreBuscar(){figuras.pausarTodo();if(indice.open)indice.close();if(!buscar.open)buscar.showModal();campo.focus();campo.select();filtra(filtro)}
function abreIndice(){
 figuras.pausarTodo();
 const r=id('continuar'),n=lecciones.get(marca);r.hidden=!n;
 if(n){r.href=n.getAttribute('href');r.textContent='Seguir en la lección '+n.querySelector('span').textContent+' '+texto(n).slice(n.querySelector('span').textContent.length)}
 indice.showModal();
 const c=indice.querySelector('[aria-current]');
 if(c){const l=indice.querySelector('.temario'),a=c.getBoundingClientRect(),b=l.getBoundingClientRect();l.scrollTop+=a.top-b.top-(b.height-a.height)/2}
}
function navegacion(){
 id('menuBtn').addEventListener('click',abreIndice);document.querySelector('[data-menu]').addEventListener('click',abreIndice);
 id('buscarBtn').addEventListener('click',abreBuscar);id('coloresBtn').addEventListener('click',()=>{figuras.pausarTodo();id('colores').showModal()});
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
tema();navegacion();ejercicios();avance();nombrar();
// Los enlaces de cuando todo el curso era una sola página siguen sirviendo.
const llegada=location.hash,clave=decodeURIComponent(llegada.slice(1));
if(clave&&!id(clave)){const a=temario.find(x=>x.hash===llegada)||lecciones.get(clave.replace(/^ej-/,''));if(a&&!deAqui(a))location.replace(a.href)}
lleva();pide();
document.fonts.ready.then(()=>{pide();if(llegada&&location.hash===llegada&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')lleva()});
// Con la página ya abierta llegan las letras de los símbolos que salen más abajo. Así ninguna fórmula aparece a medias al bajar.
addEventListener('load',()=>setTimeout(()=>{for(const f of ['1em KaTeX_Size1','1em KaTeX_Size2','1em KaTeX_Size3','1em KaTeX_Caligraphic','italic 1em KaTeX_Main'])document.fonts.load(f).catch(()=>{})},1200));

return {};
})();
})();
