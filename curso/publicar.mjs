// Sube main y publica docs/ en la rama gh-pages, sin cambiar de rama ni tocar los archivos de trabajo.
//   npm run publicar
//   node curso/publicar.mjs --simular   dice qué subiría, sin subir nada
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const simula=process.argv.includes('--simular');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const calla=(...a)=>{try{return git(...a)}catch{return null}};
const alto=m=>{console.error(m);process.exit(1)};

if(git('branch','--show-current')!=='main')alto('Cámbiate a la rama main con git switch main.');
if(git('status','--porcelain'))alto('Hay cambios sin guardar. Usa git add -A y git commit antes de publicar.');
execFileSync(process.execPath,['curso/construir.mjs','--comprobar'],{stdio:'inherit'});
git('fetch','--quiet','origin');
if(calla('rev-parse','--verify','origin/main')&&calla('merge-base','--is-ancestor','origin/main','HEAD')===null)alto('GitHub tiene cambios que no están aquí. Tráelos con git pull --rebase y vuelve a intentar.');

// gh-pages guarda exactamente el contenido de docs/, con su propia historia.
calla('fetch','--quiet','origin','+refs/heads/gh-pages:refs/remotes/origin/gh-pages');
const cabeza=git('rev-parse','HEAD'),arbol=git('rev-parse','HEAD:docs'),padre=calla('rev-parse','--verify','origin/gh-pages');
const refs=['HEAD:refs/heads/main'];
if(padre&&git('rev-parse',padre+'^{tree}')===arbol)console.log('gh-pages ya tiene esta versión.');
else refs.push(git('commit-tree',arbol,...(padre?['-p',padre]:[]),'-m','Publicar el curso desde '+cabeza.slice(0,7))+':refs/heads/gh-pages');
if(simula)console.log('Simulación. Se subiría\n  '+refs.join('\n  '));
else{
 try{execFileSync('git',['push','origin',...refs],{stdio:'inherit'})}
 catch{alto('GitHub no aceptó la subida. Revisa el mensaje anterior, tu sesión y tus permisos en el repositorio.')}
 console.log(`Publicado desde ${cabeza.slice(0,7)}. GitHub tarda uno o dos minutos en mostrar los cambios en\nhttps://navanibautista.github.io/topos-desde-cero/`);
}
