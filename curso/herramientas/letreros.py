#!/usr/bin/env python3
"""Busca letreros encimados, cruzados por una línea o fuera del cuadro.

    python3 curso/herramientas/letreros.py               todas las figuras
    python3 curso/herramientas/letreros.py mapa,familia  algunas
    python3 curso/herramientas/letreros.py --telefono    al ancho de un teléfono, donde la letra chica crece

Recorre cada paso de cada figura y mueve cada control por separado. Necesita Playwright con Chrome.
"""
import asyncio, http.server, os, sys, threading, re
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

DOCS = Path(__file__).resolve().parents[2] / 'docs'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

MIRA = r'''
window.choques = figura => {
  const hallado = new Set();
  for (const svg of figura.querySelectorAll('.arte svg')) {
    const todo = [...svg.querySelectorAll('*')], lugar = new Map(todo.map((e, i) => [e, i]));
    const fuerza = e => { let o = 1; for (let n = e; n && n !== svg; n = n.parentNode) { const a = n.getAttribute('opacity'); if (a !== null) o *= +a } return o };
    const cuadro = svg.getBoundingClientRect();
    const lisos = [...svg.querySelectorAll('rect,circle,ellipse')].filter(e => getComputedStyle(e).fill !== 'none' && fuerza(e) > .9).map(e => ({i: lugar.get(e), r: e.getBoundingClientRect()}));
    const dentro = (f, x, y) => x > f.r.left && x < f.r.right && y > f.r.top && y < f.r.bottom;
    const textos = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && fuerza(t) > .3).map(t => {
      const r = t.getBoundingClientRect(), h = r.height;
      return {n: t.textContent.trim(), a: r.left + 1, b: r.right - 1, c: r.top + h * .26, d: r.bottom - h * .26, i: lugar.get(t), halo: (t.getAttribute('paint-order') || '').includes('stroke')};
    }).filter(r => r.b > r.a && !lisos.some(f => f.i > r.i && dentro(f, (r.a + r.b) / 2, (r.c + r.d) / 2)));
    for (const t of textos) if (t.a < cuadro.left - .5 || t.b > cuadro.right + .5 || t.c < cuadro.top || t.d > cuadro.bottom) hallado.add(`«${t.n}» se sale del cuadro`);
    textos.forEach((t, k) => { for (const u of textos.slice(k + 1)) if (Math.min(t.b, u.b) - Math.max(t.a, u.a) > 1.5 && Math.min(t.d, u.d) - Math.max(t.c, u.c) > 1.5 && t.n !== u.n) hallado.add(`«${t.n}» está encima de «${u.n}»`) });
    for (const l of svg.querySelectorAll('path,line,polyline')) {
      const e = getComputedStyle(l), i = lugar.get(l);
      if (e.stroke === 'none' || l.closest('defs,marker') || fuerza(l) < .25 || (e.fill !== 'none' && l.tagName === 'path')) continue;
      const L = l.getTotalLength(), m = l.getScreenCTM(), n = Math.min(400, Math.ceil(L / 3));
      for (let k = 0; L && k <= n; k++) {
        const p = l.getPointAtLength(L * k / n), x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f;
        for (const t of textos) {
          if (x < t.a || x > t.b || y < t.c || y > t.d) continue;
          // No estorba si el texto lleva halo o si una ficha tapa la línea.
          if (i < t.i && (t.halo || lisos.some(f => f.i > i && f.i < t.i && dentro(f, x, y)))) continue;
          hallado.add(`una línea cruza «${t.n}»`);
        }
      }
    }
  }
  return [...hallado];
};
window.recorre = async nombre => {
  const f = document.querySelector(`figure[data-lab="${nombre}"]`), hallado = {}, espera = ms => new Promise(r => setTimeout(r, ms));
  const quieta = async () => { let antes = ''; for (let k = 0; k < 90; k++) { await espera(34); const ahora = f.querySelector('.arte').innerHTML; if (ahora === antes) return; antes = ahora } };
  const mira = donde => { for (const x of choques(f)) (hallado[x] ??= []).push(donde) };
  f.scrollIntoView({block: 'center'}); await quieta(); mira('al abrir');
  const sigue = [...f.querySelectorAll('.mando button')].at(-1), pasos = f.querySelectorAll('.relato li:not(.pregunta)').length;
  for (let i = 1; i <= pasos; i++) { sigue.click(); await quieta(); mira('paso ' + i) }
  for (const r of f.querySelectorAll('.explora input[type=range]')) {
    const inicio = r.value, pon = v => { r.value = v; r.dispatchEvent(new Event('input', {bubbles: true})) };
    const salto = Math.max(1, Math.ceil((r.max - r.min) / (+r.step || 1) / 24)) * (+r.step || 1);
    for (let v = +r.min; v <= +r.max; v += salto) { pon(v); await quieta(); mira(r.previousElementSibling?.textContent.trim() + ' en ' + r.closest('.barra').querySelector('output').textContent) }
    pon(inicio); await quieta();
  }
  for (const g of f.querySelectorAll('.explora [role=group]')) {
    const botones = [...g.querySelectorAll('button')], inicio = botones.find(b => b.getAttribute('aria-pressed') === 'true');
    for (const b of botones) { b.click(); await quieta(); mira(b.textContent.trim()) }
    inicio?.click(); await quieta();
  }
  return hallado;
};
'''


async def main():
    telefono = '--telefono' in sys.argv; nombres = [a for a in sys.argv[1:] if a[0] != '-']; solo = set(nombres[0].split(',')) if nombres else None
    clase = type('Mudo', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
    sitio = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(clase, directory=str(DOCS)))
    threading.Thread(target=sitio.serve_forever, daemon=True).start()
    total = 0
    async with async_playwright() as p:
        navegador = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        contexto = await navegador.new_context(viewport={'width': 390, 'height': 844} if telefono else {'width': 1280, 'height': 900}, reduced_motion='reduce')
        pagina = await contexto.new_page()
        vistas = 0
        for archivo in sorted(DOCS.glob('[0-9]*.html'), key=lambda f: int(f.name.split('-')[0])):
            figuras = [x for x in re.findall(r'<figure class="escena" data-lab="(\w+)" data-numero="([^"]+)"', archivo.read_text(encoding='utf8')) if not solo or x[0] in solo]
            if not figuras: continue
            await pagina.goto(f'http://127.0.0.1:{sitio.server_port}/{archivo.name}')
            await pagina.evaluate('document.fonts.ready.then(() => 0)')
            await pagina.evaluate('() => {' + MIRA + '}')
            for nombre, numero in figuras:
                vistas += 1
                for que, donde in (await pagina.evaluate('n => recorre(n)', nombre)).items():
                    total += 1
                    print(f'{numero} {nombre}: {que} ({", ".join(donde[:5])}{" y más" if len(donde) > 5 else ""})')
        await navegador.close()
    print(f'{vistas} figuras, {total} letreros por mover.')
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
