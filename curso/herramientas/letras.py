#!/usr/bin/env python3
"""Hace las letras del corazón y la estrella: docs/css/fonts/SignosDia.woff2 y SignosNoche.woff2.

    python3 curso/herramientas/letras.py

De día el corazón va vacío y de noche va lleno. La estrella es la misma en las dos. Solo hay que correrlo si cambia
alguno de los dos dibujos. Necesita fonttools, brotli y shapely.
"""
import math
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import Polygon

LETRAS = Path(__file__).resolve().parents[2] / 'docs/css/fonts'

def curva(p0, p1, p2, p3, n=26):
    """Los puntos de una curva de Bézier, sin el último."""
    for i in range(n):
        t = i / n; s = 1 - t
        yield tuple(s**3*a + 3*s*s*t*b + 3*s*t*t*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))

def corazon(c=390):
    # De la punta de abajo al lóbulo derecho y a la hendidura. El lado izquierdo es su espejo.
    derecho = [((c, -14), (c+70, 95), (c+318, 250), (c+318, 470)),
               ((c+318, 470), (c+318, 612), (c+232, 694), (c+148, 694)),
               ((c+148, 694), (c+76, 694), (c+22, 640), (c, 560))]
    izquierdo = [tuple((2*c - x, y) for x, y in reversed(b)) for b in reversed(derecho)]
    return Polygon([p for b in derecho + izquierdo for p in curva(*b)])

def estrella(x=400, y=325, radio=385, hundida=.47):
    puntas = [(x + r*math.cos(a), y + r*math.sin(a)) for i in range(10)
              for a, r in [(math.pi/2 + i*math.pi/5, radio if i % 2 == 0 else radio*hundida)]]
    return Polygon(puntas).buffer(-16).buffer(16, join_style=1, quad_segs=6)

def borde(p): return list(p.exterior.coords)[:-1]

def hueco(p, grueso):
    """Lo que queda adentro al quitarle a la figura un borde de ese grueso."""
    d = p.buffer(-grueso, join_style=2, mitre_limit=3)
    return d if d.geom_type == 'Polygon' else max(d.geoms, key=lambda x: x.area)

def glifo(contornos):
    """Cada contorno dice si va por fuera o es un hueco, porque eso decide el sentido en que se recorre."""
    pluma = TTGlyphPen(None)
    for puntos, fuera in contornos:
        puntos = [(round(x), round(y)) for x, y in puntos]
        area = sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(puntos, puntos[1:] + puntos[:1]))
        if (area > 0) == fuera: puntos = puntos[::-1]
        pluma.moveTo(puntos[0])
        for p in puntos[1:]: pluma.lineTo(p)
        pluma.closePath()
    return pluma.glyph()

CORAZON, ESTRELLA = corazon(), estrella()
LLENO = [(borde(CORAZON), True)]
VACIO = LLENO + [(borde(hueco(CORAZON, 52)), False)]
for nombre, dibujo in (('SignosDia', VACIO), ('SignosNoche', LLENO)):
    f = FontBuilder(1000, isTTF=True)
    f.setupGlyphOrder(['.notdef', 'space', 'corazon', 'estrella'])
    f.setupCharacterMap({32: 'space', 0x2661: 'corazon', 0x2665: 'corazon', 0x2605: 'estrella'})
    nada = TTGlyphPen(None).glyph()
    f.setupGlyf({'.notdef': nada, 'space': nada, 'corazon': glifo(dibujo), 'estrella': glifo([(borde(ESTRELLA), True)])})
    f.setupHorizontalMetrics({'.notdef': (500, 0), 'space': (300, 0), 'corazon': (780, 72), 'estrella': (800, 20)})
    f.setupHorizontalHeader(ascent=900, descent=-250)
    f.setupNameTable({'familyName': nombre, 'styleName': 'Regular', 'copyright': 'NeoCats, para Topos desde cero. CC0.'})
    f.setupOS2(sTypoAscender=900, sTypoDescender=-250, usWinAscent=900, usWinDescent=250)
    f.setupPost()
    # Con la fecha fija (el 1 de enero de 2026, contado desde 1904) el archivo sale idéntico cada vez.
    f.updateHead(created=3850070400, modified=3850070400); f.font.recalcTimestamp = False
    f.font.flavor = 'woff2'; destino = LETRAS / f'{nombre}.woff2'; f.save(destino)
    print(nombre, destino.stat().st_size, 'bytes')
