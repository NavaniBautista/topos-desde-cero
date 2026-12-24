<p align="center">
  <a href="https://navanibautista.github.io/topos-desde-cero/"><img src="docs/assets/portada.png" width="100%" alt="Cinco laderas sembradas con veintidós parcelas numeradas, una por capítulo, y el título Topos desde cero."></a>
</p>

# Topos desde cero

**[Abrir el curso](https://navanibautista.github.io/topos-desde-cero/)** &nbsp;·&nbsp; [Mapa y rutas](https://navanibautista.github.io/topos-desde-cero/#mapa) &nbsp;·&nbsp; [Glosario](https://navanibautista.github.io/topos-desde-cero/#glosario) &nbsp;·&nbsp; [Fuentes](https://navanibautista.github.io/topos-desde-cero/#fuentes)

Un curso animado y con demostraciones sobre sitios y topos de Grothendieck, en español de México. Empieza en grupos, espacios y anillos. Termina en los topos clasificantes, donde demostrar un teorema y cubrir un objeto resultan ser lo mismo.

Las palabras de este tema vienen del campo: germen, tallo, gavilla y criba. Por eso está dibujado como cinco laderas con veintidós parcelas. Cada parcela es un capítulo y gana una gavilla cuando se resuelven todos sus ejercicios.

<table>
  <tr>
    <td width="50%"><a href="https://navanibautista.github.io/topos-desde-cero/#tallos"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/germen-noche.gif"><img src="imagenes/germen-dia.gif" alt="Lección 2.5. Dos funciones que coinciden hasta cierto punto y luego se separan. Una lupa se acerca y decide si tienen el mismo germen."></picture></a></td>
    <td width="50%"><a href="https://navanibautista.github.io/topos-desde-cero/#cubrientes"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/cubriente-noche.gif"><img src="imagenes/cubriente-dia.gif" alt="Lección 4.4. Cinco hojas sobre un círculo. Dos se cruzan, y un punto que da una vuelta abajo termina en otra hoja."></picture></a></td>
  </tr>
</table>

## Cómo va

El curso se publica por partes. Cada una queda completa, con su voz y sus pruebas, antes de pasar a la siguiente.

| Parte | Capítulos | De qué trata | |
| --- | --- | --- | --- |
| Antes de los topos | 1 a 5 | Acciones de grupos, gavillas en un espacio, el espectro de un anillo, Yoneda, adjuntos, límites y Kan | lista |
| Sitios | 6 a 9 | Cribas, topologías de Grothendieck, los sitios de la geometría, gavillas y gavillificación | lista |
| Topos | 10 a 14 | La definición, cocientes y sumas, exponenciales, el clasificador de subobjetos, Giraud y representabilidad | lista |
| La geometría de los topos | 15 a 18 | Morfismos, puntos, Diaconescu, morfismos y comorfismos de sitios, subtopos y localización | lista |
| La lógica de los topos | 19 a 22 | Teorías, modelos, categorías sintácticas, topos clasificantes y la dualidad de Caramello | en camino |

Cada lección trae

* una figura que se explica por pasos, con voz, y que se puede tocar,
* un reto que se comprueba solo,
* las definiciones completas y las demostraciones, sin saltos,
* una pregunta para pensar y un ejercicio con pista y solución,
* las palabras nuevas en inglés y en español, y la sección del libro que trata el mismo tema.

La página se adapta al teléfono, tiene modo noche, se maneja con el teclado y se puede imprimir. Lo que cada quien avanza se guarda en su navegador. No hay cuentas ni rastreo.

## Qué es propio y qué no

El orden de los temas y casi toda la notación siguen [*Sites et topos de Grothendieck: une introduction*](https://arxiv.org/abs/2508.21609), de Olivia Caramello y Laurent Lafforgue. Cada lección dice qué sección conviene leer.

Las explicaciones, los ejemplos, las figuras, los refranes y los ejercicios se hicieron para este curso. No es una traducción del libro ni lo sustituye.

Las traducciones del [glosario](https://navanibautista.github.io/topos-desde-cero/#glosario) se buscaron en tesis de la UNAM, y cada una lleva el número de aquella donde se encontró. Por eso aquí se dice *criba*, *tallo*, *gavillificación* o *secuente*.

## La narración

Una voz explica cada paso y el dibujo se mueve a su ritmo. Empieza a 1.5× y la velocidad se elige de 0.6× a 3×. Es una voz sintética. De cada paso se hicieron varias tomas, se transcribieron para comprobar que dicen lo que deben y se conservó la mejor. También se puede callar, porque todo lo necesario está escrito.

## Correrlo en tu computadora

Hace falta [Node](https://nodejs.org) 22 o más nuevo. No hay paquetes que instalar.

```sh
git clone https://github.com/NavaniBautista/topos-desde-cero
cd topos-desde-cero
npm run ver           # abre la página en http://127.0.0.1:8000/
npm run construir     # vuelve a armarla después de cambiar algo
npm test              # revisa las figuras y los retos
```

| Carpeta | Contenido |
| --- | --- |
| [`curso/contenido`](curso/contenido) | El texto de las lecciones, el glosario y las fuentes |
| [`curso/componentes`](curso/componentes) | Las figuras, la portada y el comportamiento de la página |
| [`docs`](docs) | La página ya construida |
| [`imagenes`](imagenes) | Las animaciones de este archivo |

La [guía de la página](curso/LEEME.md) explica cómo escribir una lección y cómo hacer una figura. Para corregir algo, lee [cómo contribuir](CONTRIBUIR.md). Lo que ha cambiado está en [CAMBIOS.md](CAMBIOS.md).

## Citar

GitHub arma la cita con el botón **Cite this repository**, a partir de [CITATION.cff](CITATION.cff). Si usas el orden de los temas o la notación, cita también el libro de Caramello y Lafforgue.

## Créditos

El curso es de **NeoCats**. Las fórmulas se componen con [KaTeX](https://katex.org), las letras son Latin Modern y Figtree, y la voz se generó con [Supertonic 3](https://github.com/supertone-inc/supertonic). Sus licencias están en [LICENCIAS-DE-TERCEROS.md](LICENCIAS-DE-TERCEROS.md).

De la misma casa: [Categorías desde cero](https://github.com/NavaniBautista/categorias-desde-cero), [Juegos abiertos desde cero](https://github.com/NavaniBautista/juegos-abiertos-desde-cero) y [Topología de la información](https://github.com/NavaniBautista/Topologia-de-la-informacion).
