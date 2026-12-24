#!/usr/bin/env python3
"""Mide qué parte del lienzo usa cada figura y escribe curso/componentes/recortes.js.

    python3 curso/herramientas/medir.py

Dibuja cada paso y muchos estados de los controles, junta todo lo que aparece y recorta el margen que sobra. Así las
figuras se ven más grandes, sobre todo en el teléfono. Hay que correrlo al cambiar un dibujo. Necesita Playwright con Chrome.
"""
import asyncio, http.server, json, os, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

RAIZ = Path(__file__).resolve().parents[2]
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
MIDE = r'''async () => {
  const {catalogo} = await import('/curso/componentes/catalogo.js'), {valorEn} = await import('/curso/componentes/dibujo.js');
  await document.fonts.ready;
  const caja = document.createElement('div'), out = {}; caja.className = 'panel'; caja.style.cssText = 'position:absolute;left:0;top:0;width:900px;visibility:hidden;--l:1.2;--m:1.12'; document.body.append(caja); // con la letra que se usa en el teléfono
  const azar = (s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(20261223);
  const uno = (k, m) => Array.from({length: m}, (_, i) => i === k ? 1 : 0);
  for (const [nombre, e] of Object.entries(catalogo)) {
    if (Array.isArray(e.tam?.[0])) continue;
    const estados = [e.base]; for (const i of e.pasos.keys()) for (let k = 0; k <= 8; k++) estados.push(e.en(i, k / 8));
    let S = {...e.base, ...e.abierto};
    for (let k = 0; k < 160; k++) {
      const z = e.zonas ? e.zonas(S).map(q => q.parche).filter(Boolean) : [], c = e.controles[Math.floor(azar() * e.controles.length)];
      if (e.asas.length && (!c && !z.length || azar() < .4)) { const h = e.asas[Math.floor(azar() * e.asas.length)], d = azar() < .5 ? 1 : -1, v = azar() < .5; S = {...S}; for (let j = Math.floor(azar() * 6); j >= 0; j--) Object.assign(S, h.tecla(S, v ? 0 : d, v ? d : 0)) }
      else if (z.length && (!c || azar() < .5)) S = {...S, ...z[Math.floor(azar() * z.length)]};
      else if (c) S = {...S, [c.clave]: c.clase === 'barra' ? valorEn(c, Math.floor(azar() * (c.cuenta + 1))) : uno(Math.floor(azar() * c.opciones.length), c.opciones.length)};
      estados.push(S);
    }
    const a = [1e9, 1e9, -1e9, -1e9], suma = (x, y) => { a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y) };
    for (const s of estados) {
      caja.innerHTML = e.dibuja(s)[0]; const svg = caja.firstElementChild, m = svg.getScreenCTM().inverse();
      for (const x of svg.querySelectorAll('text,path,rect,circle,ellipse')) {
        const b = x.getBBox(); if (!b.width && !b.height) continue;
        const t = m.multiply(x.getScreenCTM()), g = x.tagName === 'text' ? 0 : (parseFloat(getComputedStyle(x).strokeWidth) || 0) / 2 * (getComputedStyle(x).stroke === 'none' ? 0 : 1);
        for (const [u, v] of [[b.x - g, b.y - g], [b.x + b.width + g, b.y - g], [b.x - g, b.y + b.height + g], [b.x + b.width + g, b.y + b.height + g]]) suma(t.a * u + t.c * v + t.e, t.b * u + t.d * v + t.f);
      }
    }
    const [W, H] = e.tam || [520, 340], borde = 9, x0 = Math.max(0, a[0] - borde), x1 = a[2] + borde, y0 = Math.max(0, a[1] - borde), y1 = a[3] + borde;
    // Ninguna figura crece más de una cuarta parte, para que la letra no cambie mucho de una a otra.
    const w = Math.max(x1 - x0, W / 1.25), x = Math.max(0, (x0 + x1 - w) / 2);
    out[nombre] = [Math.floor(x), Math.floor(y0), Math.ceil(w), Math.ceil(y1 - y0)];
  }
  return out;
}'''

async def main():
    clase = type('Mudo', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(clase, directory=str(RAIZ))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']); p = await nav.new_page()
        await p.goto(f'http://127.0.0.1:{s.server_port}/docs/index.html'); r = await p.evaluate(MIDE); await nav.close()
    (RAIZ / 'curso/componentes/recortes.js').write_text('// La parte del lienzo que usa cada figura, [x, y, ancho, alto]. Lo escribe curso/herramientas/medir.py.\nexport const recortes={\n'
        + ',\n'.join(f' {k}:{json.dumps(v, separators=(",", ":"))}' for k, v in r.items()) + '\n};\n', encoding='utf8')
    print(len(r), 'figuras medidas')

if __name__ == '__main__': asyncio.run(main())
