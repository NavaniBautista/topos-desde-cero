// Texto sencillo a HTML. Las fórmulas usan la notación del curso.
import katex from './herramientas/katex.mjs';
import {colorea} from './signos.mjs';

export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Cada letra toma sola el color de lo que es, en signos.mjs. Con estas órdenes se le pide otro: \X f azul, \Y g turquesa, \R{g\circ f} azul marino, \T h morada, \S k verde, \P{1_a} dorada, \Z F roja, \Q s naranja, \N H gris.
const macros={'\\va':'\\xrightarrow{\\;#1\\;}',...Object.fromEntries([...'xyrtpzsqn'].map(c=>['\\a'+c,`\\htmlClass{t${c.toUpperCase()}}{\\xrightarrow{\\;#1\\;}}`])),'\\solo':'\\htmlClass{tS}{\\overset{#1}{\\dashrightarrow}}','\\nat':'\\Rightarrow','\\yo':'\\heartsuit','\\est':'\\bigstar',
 ...Object.fromEntries([...'ABCDEFGHKLMUVW'].map(c=>['\\'+c,`\\mathscr{${c}}`])),'\\Oc':'\\mathscr{O}','\\Pow':'\\mathscr{P}',
 '\\NN':'\\mathbb{N}','\\ZZ':'\\mathbb{Z}','\\QQ':'\\mathbb{Q}','\\RR':'\\mathbb{R}','\\CC':'\\mathbb{C}','\\FF':'\\mathbb{F}','\\Af':'\\mathbb{A}','\\PP':'\\mathbb{P}','\\TT':'\\mathbb{T}','\\GG':'\\mathbb{G}',
 '\\op':'^{\\mathrm{op}}','\\id':'\\mathrm{id}','\\pre':'\\widehat{#1}','\\gav':'\\widehat{#1}_{#2}','\\el':'{\\smallint}#1',
 '\\Hom':'\\operatorname{Hom}','\\HOM':'\\mathscr{H}\\!\\mathit{om}','\\End':'\\operatorname{End}','\\Aut':'\\operatorname{Aut}','\\Nat':'\\operatorname{Nat}','\\Biy':'\\operatorname{Biy}','\\Sub':'\\operatorname{Sub}','\\Ob':'\\operatorname{Ob}','\\Spec':'\\operatorname{Spec}','\\pt':'\\operatorname{pt}','\\im':'\\operatorname{im}','\\nuc':'\\operatorname{n\\acute{u}c}','\\conuc':'\\operatorname{con\\acute{u}c}','\\Ind':'\\operatorname{Ind}','\\Res':'\\operatorname{Res}','\\mcd':'\\operatorname{mcd}','\\mcm':'\\operatorname{mcm}','\\Fij':'\\operatorname{Fij}','\\Der':'\\operatorname{Der}',
 '\\Lim':'\\operatorname*{l\\acute{\\imath}m}','\\Colim':'\\operatorname*{col\\acute{\\imath}m}',
 '\\Geom':'\\mathbf{Geom}','\\Flat':'\\mathbf{Plano}','\\mods':'#1\\text{-}\\mathbf{mod}(#2)','\\ent':'\\vdash_{#1}',
 ...Object.fromEntries('Conj Mon Grp Ab Ani Top Esq Afin Mod Cat Ord Topos'.split(' ').map(n=>['\\'+n,`\\mathbf{${n}}`]))};
for(const T of 'XYRTSPZQN')macros['\\'+T]=`\\htmlClass{t${T}}{#1}`;
// Cuántos símbolos se ven en una fórmula, más o menos.
const largo=t=>t.replace(/\\(?:mathrm|mathbf|operatorname|text|mathfrak|mathcal|widehat|overline|vec|htmlClass)(?![a-zA-Z])/g,'').replace(/\\([A-Z][a-zA-Z]{2,}|im|ker|det|dim|nuc)(?![a-zA-Z])/g,' $1').replace(/\\[a-zA-Z]+/g,'x').replace(/[{}$^_\\\s,;!]/g,'').length;
// En un renglón, un paréntesis con una composición o un producto no se parte: (h∘k)* queda junto.
const trasOperador=/(?:\\[A-Z][a-zA-Z]*|\\(?:im|ker|det|pt|nuc|dim)|\\operatorname\*?\{[^}]*\})(?:[_^](?:\{[^}]*\}|\\?\w+))*\s*$/;
const juntos=t=>t.replace(/\(([^()]*\\(?:circ|cdot|times|otimes|wedge|cap|cup)(?![a-z])[^()]*)\)/g,(m,x,i)=>x.length>34||/\\[bB]igg?[lr]?$/.test(t.slice(0,i))||trasOperador.test(t.slice(0,i))?m:`{${m}}`);
// Una fórmula se parte en sus relaciones, después de un = o de una flecha. En una suma o un producto solo se parte si el pedazo es largo.
const RELACION=/^(?:[=<>]|\\(?:to|cong|le|ge|in|notin|neq|equiv|mid|subseteq|supseteq|not|Rightarrow|Leftrightarrow|iff|longrightarrow|hookrightarrow|rightarrowtail|rightrightarrows|leftarrow|mapsto|dashv|vdash|ent|models|simeq|nat|solo|va|a[xyrtpzsqn])(?![a-zA-Z]))/;
const OPERACION=/^(?:[-+*]|\\(?:cdot|times|otimes|circ|cup|cap|sqcup|wedge|vee|setminus|oplus|amalg|star)(?![a-zA-Z]))/;
const sinCortes=t=>{
 const pasa=i=>{if(t[i]==='\\')return i+t.slice(i).match(/^\\(?:[a-zA-Z]+|.)/)[0].length;if(t[i]!=='{')return i+1;let n=0;do{if(t[i]==='\\')i++;else if(t[i]==='{')n++;else if(t[i]==='}')n--;i++}while(n&&i<t.length);return i};
 const trozos=[{s:'',v:[]}];
 for(let i=0;i<t.length;){
  const z=trozos.at(-1),r=t.slice(i),op=r.match(OPERACION);let j=op?i+op[0].length:pasa(i);
  if(r[0]==='_'||r[0]==='^'){while(t[j]===' ')j++;j=pasa(j);z.s+=t.slice(i,j);i=j;continue}
  if(op){while(t[j]==='_'||t[j]==='^')j=pasa(j+1);z.s+=t.slice(i,j);z.v.push(z.s.length)}
  else{z.s+=t.slice(i,j);if(RELACION.test(r))trozos.push({s:'',v:[]})}
  i=j;
 }
 return trozos.map(({s,v})=>{if(v.length&&largo(s)<=12)for(const k of v.reverse())s=s.slice(0,k)+'\\nobreak '+s.slice(k);return s}).join('');
};
// En la página, cada fórmula guarda su fuente limpia, sin las señas de color, para quien la copie.
const conFuente=(h,t)=>h.replace(/(<annotation[^>]*>)[\s\S]*?(<\/annotation>)/,(_,a,b)=>a+esc(t)+b);
let mira=null;export const alPasar=f=>{mira=f};
export const mates=(t,displayMode=false)=>{
 const fuente=t;mira?.(t);
 t=colorea(displayMode?t:sinCortes(juntos(t)));
 try{return conFuente(katex.renderToString(t,{throwOnError:true,displayMode,macros:{...macros},trust:x=>x.command==='\\htmlClass',strict:k=>k==='htmlExtension'?'ignore':'error',output:'htmlAndMathml'}),fuente)}
 catch(e){console.error('Revisa la fórmula:',t);throw e}
};
const llano=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
 .replace(/\[([^\]]+)\]\((#[\w.-]+|\.\/[\w./#=-]+|https:\/\/[^)\s]+)\)/g,(_,t,u)=>`<a href="${u}"${u.startsWith('#')?'':' rel="noopener"'}>${t}</a>`)
 .replace(/\b\d-(?:celdas?|categorías?)/g,'<span class="junto">$&</span>')
 .replace(/\{\{(\w+)\}\}/g,(_,T)=>`<i class="muestra" style="--c:var(--${T})"></i>`);
// Las fórmulas y el código se apartan mientras se da formato al texto, para que unas negritas puedan abarcarlos.
// Una fórmula que no se puede partir se queda en el mismo renglón que el signo que la acompaña. Si se puede partir, el signo se guarda dentro de su último trozo.
const parte=/=|<|>|\+|-|\\(?:to|cong|le|ge|in|neq|equiv|circ|times|otimes|colon|mid|cap|cup|sqcup|subseteq|Rightarrow|Leftrightarrow|longrightarrow|mapsto|dashv|vdash|ent|models|wedge|vee|simeq|nat|solo|va|a[xyrtpzsqn])(?![a-z])/;
// Una fórmula corta, como g·x=x, no se parte aunque tenga dónde.
const partible=t=>parte.test(t)&&largo(t)>13;
// Una mediana sí se puede partir en el teléfono, donde a veces no cabe en un renglón.
const mediana=t=>parte.test(t)&&largo(t)>10?' mediana':'';
export const fmt=s=>{
 const v=[],hueco=s.replace(/\$[^$]+\$|`[^`]+`/g,p=>'\u0001'+(v.push(p)-1)+'\u0002');
 const pone=i=>{const p=v[i];return p[0]==='$'?mates(p.slice(1,-1)):`<code>${esc(p.slice(1,-1))}</code>`};
 return llano(hueco).replace(/([(«¿¡]?)\u0001(\d+)\u0002((?:-[a-záéíóúüñ]+)?[.,;:?!)»]*)/gi,(_,a,i,b)=>(a||b||v[i][0]==='$'&&parte.test(v[i]))&&!partible(v[i])?`<span class="junto${mediana(v[i])}">${a}${pone(i)}${b}</span>`:a+(b&&v[i][0]==='$'?pone(i).replace(/(<\/span>){3}$/,`<span class="signo">${b}</span>$&`):pone(i)+b));
};
// Una ecuación larga se puede cortar antes de cada igualdad, isomorfismo o equivalencia, y dos unidas por «y» se ponen una debajo de otra si no caben.
const tiras=s=>{
 if(s.length<30||/\\begin|&/.test(s))return [s];
 const v=[''];let n=0;
 for(let i=0;i<s.length;i++){const c=s[i];if('([{'.includes(c))n++;if(')]}'.includes(c))n--;const r=!n&&(c==='='?['=']:s.slice(i).match(/^\\(?:cong|iff|simeq)(?![a-zA-Z])/));if(r){v.push('{}'+r[0]);i+=r[0].length-1}else v[v.length-1]+=c}
 return v;
};
export const ecuacion=s=>{
 // Varias fórmulas en un renglón van separadas por \qquad o por «y», y cada una pasa completa al renglón siguiente si no cabe.
 const v=s.split(/(\\qquad\\text\{y\}\\qquad|\\qquad)/),varias=v.length>1&&!/\\begin/.test(s);
 const una=x=>{const t=varias&&x.length<44?[x]:tiras(x);return t.length>1?`<span class="tira">${t.map(y=>mates(y,true)).join('')}</span>`:mates(x,true)};
 return `<div class="ecuacion"><div class="formula${varias?' varias':''}">${varias?v.map((x,i)=>i%2?x.includes('text')?'<span class="y">y</span>':'':una(x)).join(''):una(s)}</div></div>`;
};

// Lectura en voz alta de fórmulas cortas.
const dice=[[/\\yo(?![a-z])/g,' yoneda '],[/\\est(?![a-z])/g,' '],[/\\(?:va|solo|a[xyrtpzsqn])\{([^}]*)\}/g,' con $1 hacia '],[/\\pre\{([^}]*)\}/g,' pregavillas en $1 '],[/\\gav\{([^}]*)\}\{([^}]*)\}/g,' gavillas en $1 '],[/\\mods\{([^}]*)\}\{([^}]*)\}/g,' modelos de $1 en $2 '],[/\\ent\{([^}]*)\}/g,' implica '],[/\\el(?![a-z])/g,' elementos de '],
 [/\\[XYRTSPZQN](?![a-zA-Z])/g,' '],[/\\op(?![a-z])/g,' opuesta '],[/\\([ABCDEFGHKLMUVW])(?![a-zA-Z])/g,' $1 '],[/\\Oc(?![a-z])/g,' O '],[/\\(Conj|Mon|Grp|Ab|Ani|Top|Esq|Afin|Mod|Cat|Ord|Topos|Hom|HOM|End|Aut|Nat|Biy|Sub|Ob|Spec|pt|im|nuc|Ind|Res|Fij|Der|Geom|Flat|TT|Af|PP|FF|GG)(?![a-zA-Z])/g,(_,n)=>' '+({Conj:'conjuntos',Mon:'monoides',Grp:'grupos',Ab:'grupos abelianos',Ani:'anillos',Top:'espacios',Esq:'esquemas',Afin:'esquemas afines',Mod:'módulos',HOM:'Hom',Af:'A',PP:'P',FF:'F',TT:'T',GG:'G',Flat:'planos',nuc:'núcleo',im:'imagen'}[n]||n)+' '],[/\\Pow/g,' P '],[/\\NN/g,' los naturales '],[/\\ZZ/g,' los enteros '],[/\\QQ/g,' los racionales '],[/\\RR/g,' los reales '],[/\\CC/g,' los complejos '],[/\\mcd/g,' m c d '],[/\\id(?![a-z])/g,' identidad '],[/\\Lim/g,' límite '],[/\\Colim/g,' colímite '],
 [/\\circ/g,' después de '],[/\\times/g,' por '],[/\\otimes/g,' tensor '],[/\\to(?![a-z])/g,' hacia '],[/\\Rightarrow|\\nat(?![a-z])/g,' implica '],[/\\dashv/g,' adjunto izquierdo de '],[/\\vdash/g,' demuestra '],[/\\models/g,' satisface '],[/\\neg/g,' no '],[/\\wedge/g,' y '],[/\\vee/g,' o '],[/\\cong/g,' isomorfo a '],[/\\simeq/g,' equivalente a '],[/\\equiv/g,' congruente con '],[/\\pmod\{?(\w)\}?/g,' módulo $1 '],[/\\mid/g,' divide a '],[/\\le(?![a-z])/g,' menor o igual que '],[/\\ge(?![a-z])/g,' mayor o igual que '],[/\\neq/g,' distinto de '],[/\\in(?![a-z])/g,' en '],[/\\subseteq/g,' contenido en '],[/\\cap/g,' intersección '],[/\\cup/g,' unión '],[/\\sqcup/g,' unión ajena '],[/\\emptyset|\\varnothing/g,' vacío '],[/\\forall/g,' para todo '],[/\\exists!/g,' existe un único '],[/\\exists/g,' existe '],[/\\(alpha|beta|gamma|delta|varphi|psi|rho|sigma|ell)(?![a-z])/g,(_,g)=>({alpha:' alfa ',beta:' beta ',gamma:' gama ',delta:' delta ',varphi:' fi ',psi:' psi ',rho:' ro ',sigma:' sigma ',ell:' ele '})[g]],[/\\Omega/g,' omega '],[/\\Sigma/g,' sigma '],[/\\Delta/g,' delta '],[/\\top(?![a-z])/g,' verdadero '],[/\\bot(?![a-z])/g,' falso '],[/\\text(?:bf)?\{([^}]*)\}/g,' $1 '],[/'/g,' prima '],[/\\[a-zA-Z]+|\\[,;! ]/g,' '],[/[{}$^_&]/g,' '],[/=/g,' igual a '],[/>/g,' mayor que '],[/</g,' menor que '],[/(^|[\s(])[-−](?=[\s\d(])/g,'$1 menos ']];
export const voz=s=>s.replace(/\{\{\w+\}\}/g,'').replace(/\$([^$]+)\$/g,(_,m)=>dice.reduce((t,[a,b])=>t.replace(a,b),m)).replace(/`([^`]+)`/g,'$1').replace(/\*+/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/−(?=\d)/g,'menos ').replace(/\s+([,.;:?!)])/g,'$1').replace(/\s+/g,' ').trim();
