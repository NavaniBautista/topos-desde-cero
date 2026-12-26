# La página del curso

El texto está en `contenido/`, las figuras en `componentes/escenas/` y `generar.mjs` arma con todo eso la carpeta `docs/`. Cada capítulo es una página. Aparte están la portada, el índice de enunciados y el glosario. Solo hace falta Node 22. No hay paquetes que instalar.

```sh
npm run construir     # arma docs/
npm run comprobar     # dice si docs/ corresponde al código
npm run ver           # la abre en http://127.0.0.1:8000/
npm test              # figuras, retos y el color de los signos
npm run publicar      # sube main, y docs/ a la rama gh-pages
```

`npm run borrador` construye aunque falten grabaciones o enlaces, útil mientras se escribe. Mientras no estén los 22 capítulos, un enlace a una lección que todavía no existe se queda en texto.

## Escribir una lección

Cada capítulo es un archivo `.curso` de texto sencillo, y su nombre es el de la página: `9-gavillificar.curso` da `9-gavillificar.html`. Lo primero del renglón dice qué es. Lo demás es un párrafo. Los campos se separan con una barra entre espacios.

| Renglón | Qué hace |
| --- | --- |
| `=== Título \| texto` | Abre una parte del curso |
| `# id \| número \| título \| corto \| letra \| resumen` | Abre un capítulo. La letra (X, Y, R, T, S, P, Z, Q o N) le da su color. El título y la letra tienen que coincidir con los de `componentes/campo.js` |
| `## id \| título \| corto \| secciones \| divisa` | Abre una lección. Las secciones son las del libro de Caramello y Lafforgue, como `IV.7`. La divisa es una frase corta que va debajo del título |
| `### título` | Un subtítulo |
| `~ texto` | Entrada del capítulo |
| `* texto` | Lista |
| `% figura \| nombre \| pie \| pregunta` | Una figura. Le siguen un `- título \| texto \| voz` por cada paso y un `+ reto \| qué se logra` |
| `? pregunta \| a \| b \| c \| correcta \| solución \| pista` | Un ejercicio. La correcta es 0, 1 o 2 |
| `?? pregunta \| respuesta` | Una pregunta para pensar, con la respuesta doblada |
| `= fórmula` | Una ecuación centrada |
| `^ qué muestra \| objetos \| flechas` | Un diagrama fijo, para una definición o una demostración |
| `@teo IV.7.2 \| Título \| texto` … `@/` | Un enunciado. Más abajo se explica cómo se escribe |
| `> Demostración` … `>/` | Una demostración que se despliega. Cada paso empieza con `+ ` |
| `! título \| texto`, `!! título \| texto` | Una caja y una advertencia |
| `: título \| texto` | Una nota al margen |
| `\| a \| b \|` | Una tabla. El primer renglón es el encabezado. También sirve dentro de un enunciado o de una demostración |
| `// texto` | Un comentario, que no sale en la página |
| `<enunciados>`, `<glosario>`, `<fuentes>` | El índice de enunciados, el glosario y la lista de fuentes |

Dentro del texto sirven `**negritas**`, `*cursivas*`, `$fórmulas$`, `[enlaces](https://…)` y `[@4,7]`, que cita las fuentes 4 y 7. `[lección 9.2](#gavillificar)` lleva a una lección o a un enunciado, aunque esté en otra página.

## Escribir un enunciado

```
@teo IV.7.2,subtopos-y-topologias | Los subtopos son las topologías más finas | Sea $(\C,J)$ un sitio.
- (i) | La primera parte.
- (ii) | La segunda, con una ecuación: // = a=b // y más texto.
@/
> Demostración
+ La primera parte.
Aquí va la demostración.
>/
```

El tipo es `def`, `teo`, `prop`, `lema`, `cor`, `obs`, `ej`, `not` o `conv`. El segundo campo lleva una o varias señas, separadas por comas y sin espacios.

| Seña | Qué dice |
| --- | --- |
| `IV.7.2` | Es ese enunciado del libro. Los números que existen están en [`contenido/libro.tsv`](contenido/libro.tsv) |
| `+IV.7.2` | Es otra parte de ese enunciado, que ya está en otro lugar |
| `p395` | Viene de esa página del libro, donde no tiene número |
| `encajes` | Un nombre propio, para poder citarlo |
| `-` | No viene del libro |

Los enunciados se numeran solos. Para citar uno se escribe su número del libro o su nombre, y el generador pone lo que le toca.

| Se escribe | Se lee |
| --- | --- |
| `[[IV.7.2]]` | teorema 18.1.6 |
| `[[+IV.7.2]]` | Teorema 18.1.6, para empezar una frase |
| `[[encajes\|cualquier encaje]]` | cualquier encaje |
| `[[p395]]` | p. 395, con un enlace a esa página del libro |

Si un enunciado no es igual al del libro, la diferencia se explica en la lección y se apunta en la tabla de `98-enunciados.curso`.

## Escribir lo que dice la voz

El tercer campo de cada paso es para oírse, no para leerse. Tres reglas lo hacen funcionar.

* **Solo palabras.** Nada de cifras, símbolos ni fórmulas. Se escribe «equis», «de a hacia be» o «efe sobre a».
* **Frases cortas y completas.** Terminan en punto, signo de interrogación o de admiración. La voz respira entre una y otra.
* **Lo que se está viendo.** Primero dónde mirar, luego qué pasa y al final qué se concluye.

Después se graba. `narrar.py` solo vuelve a grabar los pasos cuyo texto cambió.

```sh
pip install sherpa-onnx numpy
python3 curso/herramientas/narrar.py
```

La primera vez descarga los modelos, unos 700 MB. Las grabaciones quedan en `docs/voz`, con su duración y la huella de su texto en `indice.json`. La figura estira cada movimiento para que dure lo que dura su frase.

## Dibujar un diagrama fijo

Un objeto es su letra con su columna y su renglón. Una flecha dice de dónde a dónde va, su letrero y, si hace falta, su color. Si no lo dice, el color sale del letrero: rojo para un funtor, morado para una transformación natural y azul para lo demás. Así se escribe el del producto.

```
^ El producto y su única flecha | x 1.1 0, a 0 1.1, v:a×b 1.1 1.1 S, b 2.2 1.1 | x>a f X o, x>b g Y, x>v k S -, v>a p, v>b q o
```

`-` la hace punteada, `o` pasa el letrero al otro lado, `c30` la curva y `lazo90` la regresa a su objeto. Las demás señas están al principio de [`diagrama.mjs`](diagrama.mjs). La descripción es para quien usa lector de pantalla.

## Cuándo se detiene el generador

El generador se detiene si a un paso le falta su grabación o si su texto cambió después de grabarlo. También si una figura tiene más pasos que su relato, si un enlace o una cita no lleva a ningún lado, si dos enunciados tienen el mismo nombre, si una ruta pide una lección que no existe o si el glosario cita una fuente desconocida. Tampoco sigue si una fórmula contradice a la tabla de las letras o si una fórmula se queda sin componer. Al terminar dice cuántos enunciados del libro están en el curso.

## Las fórmulas

Son de LaTeX. Estos comandos se agregaron para el curso.

| Comando | Qué escribe |
| --- | --- |
| `\C \D \E` · `\TT` | Categorías y topos en letra manuscrita, la de `\mathscr`, y teorías en letra de pizarrón |
| `\Conj \Mon \Grp \Ab \Ani \Top \Esq` | Las categorías con nombre propio |
| `\pre{\C}`, `\gav{\C}{J}` | Pregavillas en una categoría y gavillas en un sitio |
| `\op`, `\el F` | La categoría opuesta y la categoría de los elementos |
| `\yo(X)` | El funtor de Yoneda, que es un corazón |
| `\Hom(\est,X)` | Un objeto cualquiera, que es una estrella. Va en el lugar del guion |
| `\nat` | Una transformación natural, con flecha doble |
| `\Hom \Spec \Sub \End \Lim \Colim \id` | Los operadores con nombre |
| `\Geom(\E',\E)`, `\pt(\E)` | Los morfismos de topos y los puntos de un topos |
| `\mods{\TT}{\E}` | Los modelos de una teoría en un topos |
| `\ent{\vec x}` | El signo de un secuente, con sus variables |
| `\X f`, `\R{g\circ f}`, `\N H` | Una pieza con el color que se le pida, para un caso que no está en la tabla de las letras |

## Los colores

Hay dos códigos. El de los **signos** dice qué es cada letra y vale en las fórmulas, en los letreros de las figuras y en los diagramas. El de las **líneas** solo distingue las que están en un mismo dibujo.

### Los signos

| Qué es | Color | Columna de `tipos.tsv` |
| --- | --- | --- |
| Una categoría, y también un topos | magenta | `cat` |
| Una flecha, y también un morfismo de topos | azul | `fle` |
| Un objeto | gris | `obj` |
| Un funtor, y también una pregavilla, una gavilla y `f^*` | rojo | `fun` |
| Una criba | rojo | `cri` |
| Una transformación natural | morado | `tra` |
| Un elemento, un número, un índice, una topología o una fórmula | tinta | `nada` |

[`contenido/tipos.tsv`](contenido/tipos.tsv) dice qué es cada letra. Cada renglón es un lugar del curso con sus letras, separadas por espacios, en la columna que les toca. Un guion es una columna vacía. Los lugares van de lo general a lo particular, y el más particular manda.

| Lugar | Dónde vale |
| --- | --- |
| `todo` | En todo el curso |
| `13` | En un capítulo |
| `giraud` | En una lección |
| `giraud:texto` | En esa lección, fuera de los enunciados |
| `III-8-1`, `ajenas-en-giraud` | En un enunciado y en su demostración. Es el nombre que lleva en la dirección de la página, después del `#` |
| `fig-meter` | En una figura |
| `portada` | En la portada y en la guía de colores |

Así se escribe una letra en la tabla.

| Seña | Qué letra es |
| --- | --- |
| `f`, `α` | Esa letra, con o sin índices |
| `f*` | `f^*`, `f_*` y `f_!` |
| `i_` | `i` solo cuando lleva un índice, como `i_1` |
| `@C`, `!M`, `%m` | `\C`, `\mathcal M` y `\mathfrak m` |
| `~M`, `^M`, `¯M` | `M` con una tilde, un gorro o una raya. Un `~` solo vale para todas las tildes |

Lo demás se colorea sin decirlo: `\pre`, `\gav`, `\op`, `\el`, `BG`, `\to`, `\id`, `\yo`, `\est` y las categorías con nombre propio. Un subíndice que solo cuenta va del color de su letra, y uno que nombra otra cosa lleva el suyo.

`npm run borrador -- --signos` enseña las letras que parecen estar en la columna equivocada. El corazón y la estrella son un tipo de letra propio, que se hace con `herramientas/letras.py`. Lo que se lee al tocar un signo está en `componentes/nombra.js`, y la guía que ve quien estudia, en `contenido/colores.html`.

### Las líneas

| Letra | Color | En un dibujo |
| --- | --- | --- |
| X | azul | la primera flecha |
| Y | turquesa | la segunda |
| R | azul marino | la compuesta |
| T | morado | una transformación natural |
| S | verde | la única que existe |
| P | dorado | lo que se señala |
| Z | rojo | un funtor |
| Q | naranja | lo que falta o falla |
| K | magenta | una categoría |
| N | gris | los objetos y lo demás |

Cada letra tiene tres tonos. `C.X` es el de la línea, `C.Xt` el del texto y `C.Xs` el del fondo. Las partes y los capítulos tienen otros colores, que en la hoja de estilo empiezan con `--p` y no dicen nada de los signos.

## Hacer una figura

Una escena es una función del estado que devuelve SVG. No recuerda nada del cuadro anterior, así que cualquier instante se puede dibujar, filmar o probar por separado.

```js
export const ejemplo = escena({
  tam: [640, 340],
  controles: [barra('n', 'Vueltas', 0, 12, 1, 'X')],
  inicio: { n: 4, t: 0 },          // el estado antes del primer paso
  libre: { t: 1 },                 // cómo se ve al explorar
  pasos: [{ ms: 1500, a: { t: 1 } }, { ms: 1200, a: { n: 8 } }],
  dibuja({ n, t }) { return [lamina('', …, { w: 640, h: 340, desc: 'qué se ve' })] },
  lee({ n }) { return `Con ${n} vueltas…` },
  meta: ({ n }) => n === 6         // cuándo está resuelto el reto
})
```

`componentes/dibujo.js` trae lo básico: puntos, líneas, texto y fórmulas cortas. `componentes/flechas.js` trae flechas, lazos, objetos, conjuntos y flechas dobles. La figura se da de alta en `componentes/catalogo.js`.

Después de cambiar un dibujo corre `python3 curso/herramientas/medir.py`. Mide lo que ocupa en todos sus pasos y le quita el margen vacío, para que en el teléfono se vea lo más grande posible. Ahí la letra chica también crece un poco, así que conviene revisar los letreros con `--telefono`.

Los `import` y los `export` van en un solo renglón, porque `empacar.mjs` junta todos los archivos en uno sin ayuda de otros programas.

## El campo

La portada está en `componentes/campo.js`: las cinco laderas, los títulos y los refranes de los capítulos, y un emblema por capítulo. Un emblema es una función del tiempo, igual que una escena, y se dibuja sobre una parcela de 104 por 104.

## Revisar

| Comando | Qué revisa |
| --- | --- |
| `npm test` | Cada cuadro de cada figura, que cada reto tenga solución y no empiece resuelto, y que cada signo salga con su color |
| `python3 curso/herramientas/recorrer.py` | La página en un navegador: las dos rondas del juego, ejercicios, figuras, búsqueda, rutas, teclado, modo noche y anchos de pantalla |
| `python3 curso/herramientas/letreros.py ejemplo` | Los letreros de una figura que quedan encima de otros o cruzados por una línea. Con `--telefono`, al ancho de un teléfono |
| `python3 curso/herramientas/narrar.py ejemplo` | Graba la voz de una figura y dice si algo se entiende mal |
| `python3 curso/herramientas/filmar.py` | Vuelve a hacer las animaciones y las imágenes del README, y la imagen para compartir |

`recorrer.py`, `letreros.py`, `medir.py` y `filmar.py` necesitan Playwright con Chrome. `narrar.py` y `filmar.py` necesitan ffmpeg, y `letras.py`, fonttools y shapely.
