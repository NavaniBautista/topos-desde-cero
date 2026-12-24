// Todas las figuras del curso, por su nombre en los archivos de contenido/.
import {recortes} from './recortes.js';
import {cuadrado,collares,equivariante} from './escenas/acciones.js';
import {topologia,restringe,pegado,propiedades,germen} from './escenas/espacios.js';
import {espectroZ,cubrir,fraccion,dosRectas} from './escenas/espectro.js';
import {chicas,meter,regla,cubriente} from './escenas/yoneda.js';
import {caras,hilos,armar,kan} from './escenas/limites.js';
import {criba,jalar,axiomas,juzga,indivisibles} from './escenas/cribas.js';
import {jalarCubierta,raices,saltos,tangente} from './escenas/geometria.js';
import {parejas,cerradura,banda,vueltas,pintar4,identifica} from './escenas/gavillas.js';

const completas={
 cuadrado,collares,equivariante,
 topologia,restringe,pegado,propiedades,germen,
 espectroZ,cubrir,fraccion,dosRectas,
 chicas,meter,regla,cubriente,
 caras,hilos,armar,kan,
 criba,jalar,axiomas,juzga,indivisibles,
 jalarCubierta,raices,saltos,tangente,
 parejas,cerradura,banda,vueltas,pintar4,identifica
};
// Cada figura muestra solo la parte del lienzo que usa.
const recorta=(e,v)=>v?{...e,vista:v,dibuja:S=>e.dibuja(S).map(s=>s.replace(/viewBox="[^"]*"/,`viewBox="${v.join(' ')}"`))}:e;
export const catalogo=Object.fromEntries(Object.entries(completas).map(([k,e])=>[k,recorta(e,recortes[k])]));
