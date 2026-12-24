// Construye el sitio en docs/.
//   npm run construir   escribe docs/
//   npm run comprobar   confirma que docs/ corresponde al contenido, sin dejar cambios
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const hechos=['docs/index.html','docs/js/curso.js'];
const comprobar=process.argv.includes('--comprobar'),antes=new Map(hechos.map(f=>[f,existsSync(f)?readFileSync(f):null]));
execFileSync(process.execPath,['curso/generar.mjs',...process.argv.filter(a=>a==='--borrador')],{stdio:'inherit'});
if(comprobar){
 const mal=hechos.filter(f=>!antes.get(f)?.equals(readFileSync(f)));
 for(const f of mal)if(antes.get(f))writeFileSync(f,antes.get(f));
 if(mal.length){console.error('docs/ no está al día. Difiere '+mal.join(', ')+'. Ejecuta npm run construir.');process.exit(1)}
 console.log('docs/ corresponde al contenido actual.');
}
