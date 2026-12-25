// Construye el sitio en docs/.
//   npm run construir   escribe docs/
//   npm run comprobar   confirma que docs/ corresponde al contenido, sin dejar cambios
import {readFileSync,writeFileSync,readdirSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const comprobar=process.argv.includes('--comprobar');
// Todo lo que escribe el generador: las páginas, el mapa del sitio, el guion y los datos de la búsqueda.
const lista=()=>[...readdirSync('docs').filter(f=>/\.(html|xml)$/.test(f)).map(f=>'docs/'+f),...readdirSync('docs/js').map(f=>'docs/js/'+f)];
const antes=new Map(lista().map(f=>[f,readFileSync(f)]));
execFileSync(process.execPath,['curso/generar.mjs',...process.argv.filter(a=>['--borrador','--faltan','--signos'].includes(a))],{stdio:'inherit'});
if(comprobar){
 const ahora=lista(),mal=[...new Set([...antes.keys(),...ahora])].filter(f=>!antes.has(f)||!ahora.includes(f)||!antes.get(f).equals(readFileSync(f)));
 for(const f of mal)if(antes.has(f))writeFileSync(f,antes.get(f));else rmSync(f);
 if(mal.length){console.error('docs/ no está al día. Difiere '+mal.join(', ')+'. Ejecuta npm run construir.');process.exit(1)}
 console.log('docs/ corresponde al contenido actual.');
}
