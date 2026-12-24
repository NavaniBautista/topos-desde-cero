// Sirve docs/ en tu computadora.   node curso/servir.mjs [puerto]
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../docs/',import.meta.url)),puerto=Number(process.argv[2])||8000;
const tipos={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json','.pdf':'application/pdf','.wasm':'application/wasm','.woff2':'font/woff2','.otf':'font/otf'};
createServer(async(p,r)=>{
 let ruta=normalize(decodeURIComponent(new URL(p.url,'http://x').pathname));if(ruta.endsWith('/'))ruta+='index.html';
 try{const t=await readFile(join(raiz,ruta));r.writeHead(200,{'Content-Type':tipos[extname(ruta)]||'application/octet-stream','Cache-Control':'no-store'}).end(t)}
 catch{r.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('No está')}
}).listen(puerto,'127.0.0.1',()=>console.log(`http://127.0.0.1:${puerto}/`));
