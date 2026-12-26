// Cada signo de una fórmula lleva el color de lo que es, como en un pizarrón con gises de colores.
//   cat categoría   fle flecha   obj objeto   fun funtor   tra transformación natural   yon el funtor de Yoneda   est un objeto cualquiera
// Qué es cada letra se dice en contenido/tipos.tsv, para todo el curso, por capítulo, por lección o por enunciado.
export const CLASES={cat:'s-cat',fle:'s-fle',obj:'s-obj',fun:'s-fun',cri:'s-cri',tra:'s-tra',sig:'s-sig',yon:'s-yon',est:'s-est'};
const GRIEGAS={α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'varepsilon',ζ:'zeta',η:'eta',θ:'theta',ι:'iota',κ:'kappa',λ:'lambda',μ:'mu',ν:'nu',ξ:'xi',π:'pi',ρ:'rho',σ:'sigma',τ:'tau',φ:'varphi',χ:'chi',ψ:'psi',ω:'omega',Γ:'Gamma',Δ:'Delta',Θ:'Theta',Λ:'Lambda',Σ:'Sigma',Φ:'Phi',Ψ:'Psi',Ω:'Omega',ℓ:'ell'};
const DE={...Object.fromEntries(Object.entries(GRIEGAS).map(([g,n])=>['\\'+n,g])),...Object.fromEntries([...'ABCDEFGHKLMUVW'].map((c,i)=>['\\'+c,'@'+c])),'\\Oc':'@O','\\Af':'𝔸','\\PP':'ℙ','\\GG':'𝔾'};
let tipos=new Map();
export const ponTipos=m=>{tipos=m};

const grupo=(t,i)=>{let n=0,j=i;do{if(t[j]==='\\')j++;else if(t[j]==='{')n++;else if(t[j]==='}')n--;j++}while(n&&j<t.length);return j};
// El argumento que empieza en i: un grupo, una orden o un signo.
const argumento=(t,i)=>{while(t[i]===' ')i++;if(t[i]==='{')return grupo(t,i);if(t[i]==='\\')return i+t.slice(i).match(/^\\(?:[a-zA-Z]+|[\s\S])/)[0].length;return i+1};
const sinLlaves=s=>{s=s.trim();return s[0]==='{'&&grupo(s,0)===s.length?s.slice(1,-1):s};
// Un subíndice que solo cuenta va del mismo color que su letra. Si nombra otra cosa, esa cosa lleva el suyo.
const CUENTA=/^(?:[0-9ijklmnrdN,;+\-\s']|\\(?:ldots|cdots|infty|bullet|[,;! ]))*$/,ADORNO=/^(?:\*|!|-1|\+|\\prime|')$/;
const viste=(c,s)=>c?`\\htmlClass{${CLASES[c]}}{${s}}`:s;
const FLECHAS=/^\\(?:to|hookrightarrow|hookleftarrow|rightarrowtail|twoheadrightarrow|rightrightarrows|longrightarrow|longleftarrow|leftarrow|rightleftarrows|leftrightarrows|dashrightarrow)(?![a-zA-Z])/;
const TOMA={frac:2,tfrac:2,dfrac:2,binom:2,sqrt:1,overset:2,underset:2,stackrel:2,ent:1,mods:2,solo:1,ax:1,ay:1,ar:1,at:1,ap:1,az:1,as:1,aq:1,an:1,phantom:1,boxed:1,underbrace:1,overbrace:1};
const RAPIDO=/[A-Za-z\\]/;
// f^*, f_*, f_! y también j_K^*.
const ESTRELLA=/^\s*'*\s*(?:_\s*(?:\{[^{}*!]*\}|\\[a-zA-Z]+|[A-Za-z0-9])\s*)?[_^]\s*(?:\*|!|\{\s*(?:\*|!)\s*\})/;

// Qué es la letra k, según lo que lleva pegado: primero la seña con asterisco o con subíndice, y si no la hay, la letra sola.
const esDe=(k,sigue)=>(ESTRELLA.test(sigue)&&tipos.get(k+'*'))||(/^\s*_/.test(sigue)&&tipos.get(k+'_'))||tipos.get(k);

export function colorea(t){
 let s='',i=0,antes='';
 // Los exponentes y subíndices que siguen a una letra. Devuelve lo que va dentro de su color.
 const adornos=tipo=>{
  let d='';
  for(;;){
   let j=i;while(t[j]===' ')j++;
   if(t[j]==="'"){d+="'";i=j+1;continue}
   if(t[j]!=='_'&&t[j]!=='^')break;
   const k=argumento(t,j+1),crudo=t.slice(j+1,k),x=sinLlaves(crudo).trim();
   d+=t[j]+(ADORNO.test(x)||CUENTA.test(x)?`{${x}}`:tipo?`{\\htmlClass{s-tin}{${colorea(x)}}}`:`{${colorea(x)}}`);i=k;
  }
  return d;
 };
 while(i<t.length){
  const r=t.slice(i),c=t[i];
  if(!RAPIDO.test(r)&&!/[_^]/.test(r)){s+=r;break}
  if(c==='{'){const j=grupo(t,i);s+='{'+colorea(t.slice(i+1,j-1))+'}';i=j;antes='}';continue}
  if(c==='_'||c==='^'){const j=argumento(t,i+1),x=sinLlaves(t.slice(i+1,j)).trim();s+=c+`{${ADORNO.test(x)||CUENTA.test(x)?x:colorea(x)}}`;i=j;antes='}';continue}
  if(c==='\\'){
   const m=r.match(/^\\(?:[a-zA-Z]+|[\s\S])/)[0],sig=i+m.length;
   // Una pieza que ya trae su color: \X f, \Z F, \T\alpha.
   if(/^\\[XYRTSPZQN]$/.test(m)){const j=argumento(t,sig);const x=sinLlaves(t.slice(sig,j)).trim();i=j;s+=`${m}{${x}${adornos('x')}}`;antes=x;continue}
   if(/^\\(?:text|mathrm|mathbf|mathbb|mathsf|mathtt|mathscr|boldsymbol|operatorname|htmlClass|begin|end|textbf|big|Big|bigg|Bigg|bigl|bigr|Bigl|Bigr|biggl|biggr|left|right|middle)$/.test(m)){let j=argumento(t,sig+(t[sig]==='*'?1:0));if(m==='\\htmlClass')j=argumento(t,j);s+=t.slice(i,j);i=j;antes='}';continue}
   // Las órdenes que toman uno o dos signos sueltos, como \tfrac1f, reciben cada uno en su grupo.
   const cuantos=TOMA[m.slice(1)];
   if(cuantos){let j=sig;while(t[j]===' ')j++;if(m==='\\sqrt'&&t[j]==='['){const k=t.indexOf(']',j);s+=m+t.slice(j,k+1);j=k+1}else s+=m;for(let k=0;k<cuantos;k++){const q=argumento(t,j);s+=`{${colorea(sinLlaves(t.slice(j,q)))}}`;j=q}i=j;antes='}';continue}
   if(m==='\\yo'){i=sig;s+=viste('yon','\\heartsuit')+adornos();antes='yo';continue}
   if(m==='\\est'){i=sig;s+=viste('est','\\bigstar');antes='est';continue}
   if(m==='\\pre'){const j=argumento(t,sig);i=j;s+=viste('cat',`\\widehat{${sinLlaves(t.slice(sig,j))}}`+adornos('cat'));antes='A';continue}
   if(m==='\\gav'){const j=argumento(t,sig),k=argumento(t,j);i=k;s+=viste('cat',`\\widehat{${sinLlaves(t.slice(sig,j))}}`)+`_{${colorea(sinLlaves(t.slice(j,k)))}}`;antes='A';continue}
   if(m==='\\el'){const j=argumento(t,sig);i=j;s+=`{${viste('cat','\\smallint')}}${colorea(t.slice(sig,j))}`;antes='A';continue}
   if(m==='\\id'){i=sig;const q=t.slice(i).match(/^\s*_\s*\{?\s*(\\[A-Z][a-z]*)/),f=q&&(tipos.get(DE[q[1]])==='cat'||/^\\(?:pre|gav|Conj)/.test(q[1]))?'fun':'fle';s+=viste(f,'\\id'+adornos(f));antes='id';continue}
   if(FLECHAS.test(m)){i=sig;s+=viste('sig',m)+'\\allowbreak ';antes='→';continue}
   if(m==='\\va'||m==='\\xrightarrow'||m==='\\xleftarrow'){let j=sig,o='';while(t[j]===' ')j++;if(t[j]==='['){const k=t.indexOf(']',j);o='['+colorea(t.slice(j+1,k))+']';j=k+1}const k=argumento(t,j);i=k;s+=viste('sig',`${m}${o}{\\htmlClass{s-tin}{${colorea(sinLlaves(t.slice(j,k)))}}}`)+'\\allowbreak ';antes='→';continue}
   if(m==='\\op'){i=sig;s+='^{\\htmlClass{s-cat}{\\mathrm{op}}}';antes='}';continue}
   if(m==='\\nat'){i=sig;s+=viste('tra',m)+'\\allowbreak ';antes='→';continue}
   if(m==='\\Rightarrow'&&tipos.get('⇒')){i=sig;s+=viste(tipos.get('⇒'),m)+'\\allowbreak ';antes='→';continue}
   // Un acento cubre a su letra: \widetilde M, \widehat\rho, \overline{x}.
   if(/^\\(?:overline|widetilde|widehat|vec|hat|bar|tilde|underline)$/.test(m)){const j=argumento(t,sig),x=sinLlaves(t.slice(sig,j)).trim(),k=DE[x]||x.replace(/^\\mathcal\s*\{?([A-Z])\}?$/,'!$1'),ac={widetilde:'~',widehat:'^',overline:'¯'}[m.slice(1)];
    const tp=tipos.get(ac+k)??tipos.get(ac)??(k.length<3?tipos.get(k):undefined);i=j;s+=tp&&tp!=='nada'?viste(tp,`${m}{${x}}`+adornos(tp)):`${m}{${colorea(x)}}`;antes='A';continue}
   if(m==='\\mathcal'||m==='\\mathfrak'){const j=argumento(t,sig),x=sinLlaves(t.slice(sig,j)).trim(),tp=tipos.get((m==='\\mathcal'?'!':'%')+x);i=j;s+=tp&&tp!=='nada'?viste(tp,`${m}{${x}}`+adornos(tp)):`${m}{${x}}`;antes='A';continue}
   const k=DE[m];
   if(k){i=sig;const tp=esDe(k,t.slice(sig)),op=/^\s*\\op(?![a-zA-Z])/;
    if(tp&&tp!=='nada'){let d=m+adornos(tp);const o=t.slice(i).match(op);if(o&&tp==='cat'){d+='\\op ';i+=o[0].length}s+=viste(tp,d)}else s+=m+' ';
    antes='A';continue}
   s+=m;if(/[a-zA-Z]$/.test(m)&&/[a-zA-Z]/.test(t[sig]||''))s+=' ';i=sig;antes=m;continue;
  }
  if(/[A-Za-z]/.test(c)){
   // C^k y C^∞ dicen cuántas derivadas hay.
   const suave=c==='C'&&r.match(/^C\^(?:k|r|\\infty|\\omega|\{k[^{}]*\})/);if(suave){s+=suave[0];i+=suave[0].length;antes='A';continue}
   // BG, BM, BS_n y Bℤ son categorías con nombre propio. S^1 es el círculo, aunque S sea una criba.
   const deGrupo=r.match(/^B(?:[GMH](?![a-z(])|S_n(?![a-z])|\\ZZ(?![a-zA-Z]))/);if(deGrupo){i+=deGrupo[0].length;s+=viste('cat',deGrupo[0]+adornos('cat'));antes='A';continue}
   const esfera=r.match(/^S\^(?:[0-9n]|\{n[^{}]*\})/);if(esfera&&tipos.get('S')!=='nada'){i+=esfera[0].length;s+=viste('obj',esfera[0]);antes='A';continue}
   i++;const tp=esDe(c,t.slice(i));
   s+=tp&&tp!=='nada'?viste(tp,c+adornos(tp)):c;antes='A';continue;
  }
  s+=c;i++;if(c!==' ')antes=c;
 }
 return s;
}

// ---------- Qué es cada letra ----------
// tipos.tsv: lugar, y luego una columna por tipo con sus letras. Una letra con asterisco, como f*, habla de f^* y f_*.
// Con un guion bajo, como @O_ o i_, solo cuenta cuando lleva subíndice. @C es \mathscr C, !M es \mathcal M, %m es \mathfrak m, y ~M, ^M y ¯M son M con una tilde, un gorro o una raya. El puro ~ vale para todas las tildes. Lo que dice una lección pesa más que lo de su capítulo, y eso más que lo de todo el curso.
export function leeTipos(filas){
 const [cab,...resto]=filas,cols=cab.slice(1),porLugar=new Map();
 for(const [lugar,...v] of resto){const m=new Map();v.forEach((x,i)=>{for(const l of (x||'').split(/\s+/).filter(q=>q&&q!=='-'))m.set(l,cols[i])});if(porLugar.has(lugar))throw Error('tipos.tsv repite '+lugar);porLugar.set(lugar,m)}
 const usados=new Set(['todo']);
 return {de:(...lugares)=>{const m=new Map(porLugar.get('todo'));for(const l of lugares)if(l&&porLugar.has(l)){usados.add(l);for(const [k,x] of porLugar.get(l))m.set(k,x)}return m},sobran:()=>[...porLugar.keys()].filter(l=>!usados.has(l))};
}

// La misma lista para los letreros de una figura, agrupada por color: «K@C @D|ZF G f*|NX Y|Xf g».
const ROL={K:['cat'],X:['fle'],N:['obj'],Z:['fun','cri'],T:['tra']};
export const paraFigura=m=>Object.entries(ROL).map(([c,t])=>[c,[...m].filter(([k,x])=>t.includes(x)&&/^@?[^!%^~⇒¯@][*_]?$/u.test(k)).map(q=>q[0])]).filter(g=>g[1].length).map(([c,v])=>c+v.join(' ')).join('|');

// ---------- Lo que una fórmula declara ----------
// En f: X → Y la letra f tiene que ser una flecha, y en F: 𝒞 → 𝒟 un funtor. Si tipos.tsv dice otra cosa, la página no se construye.
const NOMBRE=String.raw`(?:\\(?:mathcal|widetilde|widehat|overline)\s*(?:\{[^{}]*\}|\\[a-zA-Z]+|[A-Za-z])|\\[a-zA-Z]+|[A-Za-z])(?:'|\s*[_^](?:\{(?:[^{}]|\{[^{}]*\})*\}|\\[a-zA-Z]+|[^{}\\]))*`;
const ANTES=new RegExp(String.raw`(?:^|[\s,;=({\[|]|\\\{|\\[a-zA-Z]+\s)((?:${NOMBRE})(?:\s*,\s*(?:${NOMBRE}))*)\s*$`);
const VA=/^\\(?:to|Rightarrow|nat|hookrightarrow|rightarrowtail|twoheadrightarrow|rightrightarrows|longrightarrow|va|xrightarrow)(?![a-zA-Z])/;
const CORTA=/^(?:[,;=.]|\\(?:qquad|quad|text|mapsto|mid|dashv|iff|cong)(?![a-zA-Z])|\\ )/;
const letraCruda=x=>(x.match(/^\\[a-zA-Z]+/)||[''])[0];
const PAREJA=new RegExp(String.raw`(?<![A-Za-z)}\]\\^_*]\s*)(${NOMBRE})\s*\\(?:to|hookrightarrow|twoheadrightarrow|rightarrowtail|rightrightarrows|cong|subseteq|times|sqcup|otimes|oplus)(?![a-zA-Z])\s*(?:_(?:\{[^{}]*\}|\\[a-zA-Z]+|[^{}\\]))?\s*(?=(${NOMBRE})(?!\s*\())`,'g');
const letraDe=x=>{const m=x.match(/^(?:\\(?:widetilde|widehat|overline)\s*\{?\s*)?(\\mathcal\s*\{?[A-Z]\}?|\\[a-zA-Z]+|[A-Za-z])/);if(!m)return '';return DE[m[1]]||m[1].replace(/^\\mathcal\s*\{?([A-Z])\}?$/,'!$1')};
const trasLetra=x=>x.replace(/^\(?(?:\\[a-zA-Z]+|[A-Za-z])/,''),conEstrella=x=>ESTRELLA.test(trasLetra(x));
function clase(x){
 x=x.trim();while(/^\{[^{}]*\}$/.test(x))x=x.slice(1,-1).trim();
 if(/^(?:\[(?![0-9])|\\(?:Conj|Mon|Grp|Ab|Ani|Top|Esq|Afin|Mod|Cat|Ord|Topos|Geom|Flat|pre|gav|el|mods|mathbf|Sub)(?![a-zA-Z])|\(?\\Delta)/.test(x)||/^B(?:[GMH]|S_n|\\ZZ)$/.test(x))return 'cat';
 if(/^\\id(?![a-zA-Z])/.test(x))return 'gav';
 const z=x.match(/^\\Z\s*(?:\{([^{}]|\{[^{}]*\})*\}|\\?[a-zA-Z]+)(.*)$/);if(z)return z[2].trim()[0]==='('?'valor':'gav';
 if(/^\\(?:yo|ell)(?![a-zA-Z])/.test(x))return /^\\(?:yo|ell)\s*\(/.test(x)?'gav':'fun';
 const k=letraDe(x.replace(/^\(/,'')),tp=esDe(k,trasLetra(x));
 if(x[0]==='(')return tp==='cat'?'cat':'?';
 const resto=x.replace(new RegExp('^'+NOMBRE),'').trim();
 if(tp==='cat')return resto[0]==='('&&k!=='@O'?'hom':'cat';
 if(tp==='fun'||tp==='cri')return resto[0]==='('?'valor':'gav';
 return tp==='obj'?'obj':'?';
}
// Los nombres de una lista como f,g. De u_1, …, u_n solo se toma el último.
const nombres=l=>{const v=[''];let n=0;for(const c of l){if(c==='{')n++;if(c==='}')n--;if(c===','&&!n)v.push('');else v[v.length-1]+=c}return (/\\ldots/.test(l)?v.slice(-1):v).map(x=>x.trim())};
export function contradicciones(t){
 const sal=[];
 for(const m of t.matchAll(/\\colon(?![a-zA-Z])/g)){
  const izq=t.slice(0,m.index).match(ANTES);if(!izq)continue;
  const der=t.slice(m.index+6);let i=0,n=0,a='',b='',va=false;
  for(;i<der.length;){
   const r=der.slice(i);
   if(!n){if(!va&&VA.test(r)){va=true;i+=r.match(VA)[0].length;if(/^\\(?:va|xrightarrow)/.test(r))i=argumento(der,i);continue}if(CORTA.test(r)||(va&&VA.test(r)))break}
   const c=r[0]==='\\'?r.match(/^\\(?:[a-zA-Z]+|[\s\S])/)[0]:r[0];
   if('{(['.includes(c))n++;if('})]'.includes(c)&&--n<0)break;
   if(va)b+=c;else a+=c;i+=c.length;
  }
  if(!va)continue;
  const A=clase(a),B=clase(b);
  if(/\\[XYRTSPZQN]\s*$/.test(t.slice(0,izq.index+izq[0].length-izq[1].length-(izq[0].length-izq[0].trimEnd().length))))continue;
  for(const x of nombres(izq[1])){
   if(/^\\[XYRTSPZQN](?![a-zA-Z])|^\\(?:yo|Lim|Colim|Hom|HOM|Spec|Sub|id|pt|Nat|Ob|Ind|Res)(?![a-zA-Z])|\^\{?-1|\^\{\\(?:bullet|circ)/.test(x))continue;
   const k=letraDe(x);if(k[0]==='\\')continue;
   const e=conEstrella(x),tp=esDe(k,trasLetra(x)),debe=A==='cat'||B==='cat'?(!e&&/^[a-zπ]$/.test(k)&&tp==='fle'?'fle':'fun'):A==='gav'&&B==='gav'?'tra':'fle';
   if(tp!==debe&&!(debe==='tra'&&tp==='fle')&&!(debe==='fle'&&tp==='tra'&&(/_/.test(x)||A==='gav'||B==='gav'||A==='valor'||B==='valor')))sal.push({mal:true,letra:k,es:tp||'nada',debe,donde:`${x}: ${a.trim()} → ${b.trim()}`});
  }
 }
 // Una flecha, un iso o un producto junta cosas del mismo tipo: dos objetos o dos funtores.
 for(const m of t.matchAll(PAREJA)){
  const [A,B]=[m[1],m[2]].map(x=>/^\\(?![CDEGKVAO](?![a-zA-Z]))/.test(x)&&!DE[letraCruda(x)]?'?':clase(x));
  if(A!==B&&!/[?]/.test(A+B)&&['obj','gav','cat'].includes(A)&&['obj','gav','cat'].includes(B))sal.push({letra:letraDe(m[1])+' '+letraDe(m[2]),es:A,debe:B,donde:m[0].trim()});
 }
 // Un elemento de un conjunto o de un anillo no es una flecha.
 for(const m of t.matchAll(new RegExp(String.raw`(?:^|[\s,;=({\[|]|\\\{|\\[a-zA-Z]+\s)(${NOMBRE}(?:\s*,\s*${NOMBRE})*)\s*\\(?:not)?in(?![a-zA-Z])\s*(${NOMBRE})\s*(\(?)`,'g'))){
  const tb=tipos.get(letraDe(m[2]));if(!(tb==='obj'||(tb==='fun'&&m[3]))||/\^\{?[A-Z]/.test(m[2]))continue;
  for(const x of nombres(m[1])){const k=letraDe(x),tp=esDe(k,trasLetra(x));if(tp==='fle'||tp==='obj'||tp==='tra'||tp==='fun')sal.push({letra:k,es:tp,debe:'nada',donde:`${x} ∈ ${m[2]}${m[3]}`})}
 }
 for(const m of t.matchAll(/(?:\[\\tfrac1\{?|\[1\/|(?<![A-Za-z\\_])([DV])\()([a-z])(?![a-z(])/g))if(tipos.get(m[2])==='fle'&&(!m[1]||!['fun','obj'].includes(tipos.get(m[1]))))sal.push({letra:m[2],es:'fle',debe:'nada',donde:m[0]});
 return sal;
}
