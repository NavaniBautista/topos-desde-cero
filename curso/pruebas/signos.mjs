// Revisa que cada signo de una fórmula salga con el color de lo que es, y que se note cuando la fórmula contradice a la tabla.
//   node curso/pruebas/signos.mjs
import {colorea,ponTipos,leeTipos,contradicciones} from '../signos.mjs';

const fallas=[],revisa=(que,sale,debe)=>{if(sale!==debe)fallas.push(`${que}\n    sale  ${sale}\n    debe  ${debe}`)};
const tabla=leeTipos([['lugar','cat','fle','obj','fun','cri','tra','nada'],
 ['todo','@C @D','f g','X Y','F f* j*','S','α','x'],
 ['13','-','i_','-','-','-','-','i'],
 ['giraud','-','-','F','-','-','-','-'],
 ['nadie','-','-','-','-','-','-','-']]);

// Los signos con color, en orden, como «fle f». Lo que va dentro de otro aparece después de él.
function signos(t){
 const s=colorea(t),v=[];
 for(const m of s.matchAll(/\\htmlClass\{s-([a-z]+)\}\{/g)){
  let n=1,j=m.index+m[0].length;const i=j;while(n){if(s[j]==='{')n++;if(s[j]==='}')n--;j++}
  if(m[1]!=='tin')v.push(m[1]+' '+s.slice(i,j-1).replace(/\\htmlClass\{s-[a-z]+\}/g,'').replace(/\{+([^{}]*)\}+/g,'{$1}').trim());
 }
 return v.join(', ');
}

ponTipos(tabla.de('13'));
for(const [t,debe] of [
 ['f\\colon X\\to Y','fle f, obj X, sig \\to, obj Y'],
 ['F\\colon\\C\\op\\to\\Conj','fun F, cat \\C\\op, sig \\to'],
 ['\\yo(X)=\\Hom(\\est,X)','yon \\heartsuit, obj X, est \\bigstar, obj X'],
 ['\\yo(f)=f\\circ\\est','yon \\heartsuit, fle f, fle f, est \\bigstar'],
 ["f^*F(X')","fun f^{*}, fun F, obj X'"],
 ['j_X^*F','fun j_{X}^{*}, obj X, fun F'],
 ['i_1\\circ f,\\ i\\neq j','fle i_{1}, fle f'],
 ['\\alpha_X(x)','tra \\alpha_{X}, obj X'],
 ['\\id_X,\\ \\id_{\\C}','fle \\id_{X}, obj X, fun \\id_{\\C}, cat \\C'],
 ['S\\in J(X)','cri S, obj X'],
 ['S^1\\to X','obj S^1, sig \\to, obj X'],
 ['C^\\infty(X)','obj X'],
 ['BG\\to\\pre{\\C}','cat BG, sig \\to, cat \\widehat{\\C}'],
 ['X_1\\times_YX_2','obj X_{1}, obj Y, obj X_{2}'],
 ['x\\in F(X)','fun F, obj X'],
])revisa(t,signos(t),debe);

// Lo que dice una lección pesa más que lo de su capítulo.
ponTipos(tabla.de('13','giraud'));revisa('F en una lección donde es un objeto',signos('F\\to X'),'obj F, sig \\to, obj X');
revisa('un renglón que nadie usa',tabla.sobran().join(),'nadie');

ponTipos(tabla.de('13'));
const malas=t=>contradicciones(t).filter(c=>c.mal).map(c=>`${c.letra} es ${c.es} y debe ser ${c.debe}`).join();
for(const [t,debe] of [
 ['f\\colon X\\to Y',''],['F\\colon\\C\\to\\D',''],['\\alpha\\colon F\\to\\yo(X)',''],
 ['F\\colon X\\to Y','F es fun y debe ser fle'],['g,F\\colon X\\to Y','F es fun y debe ser fle'],['X\\colon\\C\\to\\D','X es obj y debe ser fun'],
])revisa('al revisar '+t,malas(t),debe);

if(fallas.length){console.error('Hay signos con otro color:\n  '+fallas.join('\n  '));process.exit(1)}
console.log('Cada signo sale con el color de lo que es.');
