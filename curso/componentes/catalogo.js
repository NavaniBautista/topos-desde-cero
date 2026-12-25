// Todas las figuras del curso, por su nombre en los archivos de contenido/.
import {recortes} from './recortes.js';
import {cuadrado,collares,equivariante} from './escenas/acciones.js';
import {topologia,restringe,pegado,propiedades,germen} from './escenas/espacios.js';
import {espectroZ,cubrir,fraccion,dosRectas} from './escenas/espectro.js';
import {chicas,meter,regla,cubriente} from './escenas/yoneda.js';
import {caras,hilos,armar,kan,transversal} from './escenas/limites.js';
import {criba,jalar,axiomas,juzga,indivisibles} from './escenas/cribas.js';
import {jalarCubierta,raices,saltos,tangente} from './escenas/geometria.js';
import {parejas,cerradura,banda,vueltas,pintar4,identifica} from './escenas/gavillas.js';
import {graficas,productoGraf,subgrafica,omegaGraf,pruebas,cierra,theta} from './escenas/graficas.js';
import {basta,relacion,sumaLinea,angulo} from './escenas/topos.js';
import {huecos,tensor,espejo} from './escenas/algebra.js';
import {tabla,donde} from './escenas/verdad.js';
import {examen,dividir,funtores,orbitaPar} from './escenas/giraud.js';
import {vaiven,esPunto,sobrio,localNoGlobal,filtro,asigna,bajar} from './escenas/morfismos.js';
import {diagonal,infinito,escalera} from './escenas/esquemas.js';
import {superficie} from './escenas/superficies.js';
import {derivada,columnas,desciende} from './escenas/modulos.js';
import {jalaAbierto,engorda,sombra,escalonada} from './escenas/puentes.js';
import {subGraf,partes,abreCierra,sobreG} from './escenas/subtopos.js';
import {idioma,planoAfin,escoge,cuantos,viaja,esCampo,deduce,formulasPQ} from './escenas/logica.js';
import {sustituye,unica} from './escenas/sintaxis.js';
import {cortadura,reindexa,ordenes,cubo,arbolPrueba,patron,puente} from './escenas/clasifica.js';
import {falta,idempotente} from './escenas/completud.js';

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
export const catalogo=Object.fromEntries(Object.entries(completas).map(([k,e])=>[k,recorta(e,recortes[k])]));
