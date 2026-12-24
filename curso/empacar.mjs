// Une los módulos de componentes/ en un solo guion clásico, para que la página también abra desde el disco.
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,relative} from 'node:path';
import {Script} from 'node:vm';
const raiz=fileURLToPath(new URL('./componentes/',import.meta.url));
export function empaca(entrada='curso.js'){
 const orden=[],visto=new Map(),nombre=f=>'m_'+relative(raiz,f).replace(/\W/g,'_');
 function visita(f){
  if(visto.has(f)){if(visto.get(f)==='abierto')throw Error('Ciclo de módulos en '+f);return}
  visto.set(f,'abierto');
  let s=readFileSync(f,'utf8');
  const exporta=[...s.matchAll(/^export (?:async )?(?:function|const|let) (\w+)/gm)].map(m=>m[1]);
  s=s.replace(/^import \{([^}]+)\} from '(\.[^']+)';$/gm,(_,ns,r)=>{
   const g=resolve(dirname(f),r);visita(g);
   for(const n of ns.split(',').map(x=>x.trim().split(' as ')[0]).filter(Boolean))if(!visto.get(g).includes(n))throw Error(`${r} no exporta ${n}, que usa ${f}`);
   return `const {${ns.replaceAll(' as ',':')}}=${nombre(g)};`;
  }).replace(/^export /gm,'');
  if(/^(?:import|export) /m.test(s))throw Error('Import que no entiendo en '+f);
  visto.set(f,exporta);
  orden.push(`const ${nombre(f)}=(()=>{\n${s}\nreturn {${exporta.join(',')}};\n})();`);
 }
 visita(resolve(raiz,entrada));
 const js="'use strict';\n(()=>{\n"+orden.join('\n')+'\n})();\n';
 new Script(js,{filename:'curso.js'});
 return js;
}
