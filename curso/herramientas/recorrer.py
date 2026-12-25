#!/usr/bin/env python3
"""Usa la página como la usaría una persona y avisa si algo no responde.

    python3 curso/herramientas/recorrer.py

Arma el paisaje en sus dos rondas, contesta los ejercicios de todos los capítulos, oye la narración, avanza todas las figuras,
busca, prueba las rutas, los enlaces, el modo noche, el teclado y varios anchos de pantalla. Necesita Playwright con Chrome.
"""
import asyncio, http.server, os, re, sys, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

DOCS = Path(__file__).resolve().parents[2] / 'docs'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
fallas = []
CAPITULOS = [f.name for f in sorted(DOCS.glob('[0-9]*.html'), key=lambda f: int(f.name.split('-')[0]))]
PAGINAS = ['index.html', *CAPITULOS, 'enunciados.html', 'glosario.html']

def revisa(ok, que):
    if not ok: fallas.append(que)
    return ok

def avisa(que):
    """En GitHub cada falla queda como aviso en la página de la corrida, para leerla sin abrir el registro."""
    en_github = os.environ.get('GITHUB_ACTIONS')
    for x in que: print('::error::' + str(x).replace('%', '%25').replace('\r', '%0D').replace('\n', '%0A') if en_github else x)

async def llega(p, sel):
    """El título queda arriba de la pantalla. En una máquina lenta las lecciones tardan en tomar su altura."""
    try: await p.wait_for_function('s=>Math.abs(document.querySelector(s).getBoundingClientRect().top)<160', arg=sel, timeout=6000); return True
    except Exception: return False

class Callado(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def abre(nav, url, **k):
    ctx = await nav.new_context(**k); p = await ctx.new_page()
    await p.add_init_script('window.__voz=[];{const A=Audio;window.Audio=function(...x){const a=new A(...x);__voz.push(a);return a}}')
    p.on('pageerror', lambda e: fallas.append(f'error en la página: {e}'))
    p.on('console', lambda m: fallas.append(f'consola: {m.text}') if m.type == 'error' else None)
    # Lo que el navegador deja a medias, porque se pasó a otro paso o se cerró la página, no es una falla.
    p.on('requestfailed', lambda r: 'ABORTED' in (r.failure or '') or fallas.append(f'no cargó {r.url}: {r.failure}'))
    p.on('response', lambda r: fallas.append(f'{r.status} en {r.url}') if r.status >= 400 else None)
    await p.goto(url); await p.wait_for_function('document.querySelector("#cuenta").textContent'); return p

async def juego(p):
    """La primera ronda se resuelve y la segunda no se puede, se mueva lo que se mueva."""
    async def mueve(i, veces):
        for _ in range(abs(veces)): await p.click(f'#juego [data-pieza="{i}"][data-va="{1 if veces > 0 else -1}"]')
    for i, v in ((0, -2), (1, 1), (2, -3)): await mueve(i, v)
    revisa('Pegó' in await p.inner_text('#juego .dicho'), 'el paisaje no se pega cuando coincide')
    await p.click('#juego [data-sigue]')
    for i, v in ((1, -1), (3, -1), (3, 1), (2, 1), (1, 1), (0, 1), (0, -1)):
        await mueve(i, v); revisa('Pegó' not in await p.inner_text('#juego .dicho'), 'la ronda en redondo se dejó resolver')
    await p.click('#juego [data-sigue]'); revisa('No se puede' in await p.inner_text('#juego .dicho'), 'la segunda ronda no explica por qué no se puede')
    await p.click('#juego [data-otra]'); revisa('cuatro' in await p.inner_text('#juego .dicho'), 'la ronda no vuelve a empezar')

async def ejercicios(p):
    r = await p.evaluate('''() => {
      const mal = [], forma = [...document.querySelectorAll('form.ejercicio')];
      for (const f of forma) {
        const ok = f.dataset.respuesta, otra = f.querySelector(`input:not([value="${ok}"])`), dice = () => f.querySelector('small').textContent;
        f.requestSubmit(); if (!/Elige/.test(dice())) mal.push(f.id + ' no pide una opción');
        otra.click(); f.requestSubmit(); if (!/Todavía no/.test(dice()) || f.classList.contains('resuelto')) mal.push(f.id + ' acepta una respuesta equivocada');
        f.querySelector('.pide-pista').click(); if (f.querySelector('.pista').hidden) mal.push(f.id + ' no muestra la pista');
        f.querySelector(`input[value="${ok}"]`).click(); f.requestSubmit(); if (!/Correcto/.test(dice()) || f.querySelector('.porque').hidden) mal.push(f.id + ' no acepta la correcta');
      }
      return [forma.length, mal]
    }''')
    for x in r[1]: fallas.append('ejercicio ' + x)
    return r[0]

async def cosecha(p, url, n):
    """Con todo resuelto, la portada tiene todas las gavillas y cada página recuerda lo suyo."""
    await p.goto(url); await p.wait_for_function('document.querySelector("#cuenta").textContent')
    r = await p.evaluate("[document.querySelectorAll('.cifra.cosechada').length, document.querySelectorAll('.plano .via').length, document.querySelector('.cuenta-gavillas').textContent, document.querySelector('#cuenta').textContent]")
    revisa(r[0] == r[1] and 'completo' in r[2], f'al resolver todo hay {r[0]} gavillas de {r[1]} y dice «{r[2]}»'); revisa(r[3].startswith(f'{n} de {n} '), f'con todo resuelto dice «{r[3]}»')
    await p.goto(url + CAPITULOS[5]); await p.wait_for_function('document.querySelector("#cuenta").textContent')
    revisa(await p.locator('form.resuelto').count() == await p.locator('form.ejercicio').count(), 'los ejercicios resueltos no se recuerdan al volver')

async def narracion(p):
    """La voz empieza con el paso, se detiene, sigue donde iba, cambia de ritmo, se calla y lo recuerda."""
    f = p.locator('figure[data-lab="cuadrado"]'); await f.scroll_into_view_if_needed()
    async def mira(): return await p.evaluate('(()=>{const a=__voz[0];return [a.currentTime,a.paused,a.src.split("/").pop(),a.playbackRate]})()')
    async def suena(cual, desde=.3):
        try: await p.wait_for_function(f'__voz[0].src.endsWith("{cual}.mp3")&&!__voz[0].paused&&__voz[0].currentTime>{desde}', timeout=15000); return True
        except Exception: return revisa(False, f'no se oye {cual}: {await mira()}')
    await f.locator('.toca').click(); await suena('cuadrado-1')
    await f.locator('.toca').click(); await p.wait_for_timeout(150); a = await mira(); await p.wait_for_timeout(300); b = await mira()
    revisa(b[1] and a[0] == b[0], 'la pausa no detiene la voz')
    await f.locator('.toca').click(); await suena('cuadrado-1', b[0] + .1); c = await mira(); revisa(c[0] < b[0] + 2, f'al seguir, la voz salta de {b[0]:.1f} a {c[0]:.1f}')
    revisa((await mira())[3] == 1.5, 'la voz no empieza a 1.5×')
    brinca = await p.evaluate('''async()=>{const f=document.querySelector('figure[data-lab="cuadrado"]'),L=f.querySelector('.ritmo'),m=f.querySelectorAll('.tramo')[1],u=()=>Number(m.style.getPropertyValue('--u')),q=()=>new Promise(requestAnimationFrame);
      m.click(); let k=0; while(u()<.3&&k++<900)await q(); const a=u(); L.value='3'; L.dispatchEvent(new Event('change',{bubbles:true})); await q(); await q(); return u()-a}''')
    revisa(abs(brinca) < .15, f'al cambiar la velocidad el dibujo brinca {brinca:.2f}')
    for v in ('3', '2', '1'): await f.locator('.ritmo').select_option(v); r = (await mira())[3]; revisa(r == float(v), f'a {v}× la voz va a {r}×')
    await f.locator('.tramo').first.click(); await suena('cuadrado-1')
    await f.locator('.despues').click(); await f.locator('.despues').click(); await suena('cuadrado-2' if (await mira())[2] == 'cuadrado-2.mp3' else 'cuadrado-3')
    await f.locator('.voz').click(); revisa((await mira())[1], 'el botón no calla la voz')
    await p.reload(); await p.wait_for_function('document.querySelector("#cuenta").textContent')
    revisa(await f.locator('.voz').get_attribute('aria-pressed') == 'false', 'no recuerda que la voz está callada')
    await f.locator('.despues').click(); await p.wait_for_timeout(200); revisa((await mira())[1], 'suena aunque está callada')
    faltan = await p.evaluate('[...document.querySelectorAll("[data-lab] li[data-voz]")].filter(x=>!(x.dataset.dura>2)).length'); revisa(not faltan, f'{faltan} pasos sin grabar'); await p.reload(); await p.wait_for_function('document.querySelector("#cuenta").textContent')

async def figuras(p):
    """Avanza cada figura hasta el final con el botón, y luego cambia todos sus controles."""
    return await p.evaluate('''async () => {
      const mal = [], pausa = ms => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, ms)))), figs = [...document.querySelectorAll('[data-lab]')]; let pasos = 0;
      for (const f of figs) {
        const n = f.querySelectorAll('.tramo').length, sigue = f.querySelector('.despues'), arte = f.querySelector('.arte'); let antes = arte.innerHTML, quietos = 0;
        for (let i = 0; i < n; i++) {
          sigue.click(); await pausa(15); pasos++;
          const activo = [...f.querySelectorAll('.relato li')].findIndex(x => x.classList.contains('activo'));
          if (activo !== i + 1) { mal.push(`${f.dataset.lab}: en el paso ${i + 1} se lee el ${activo}`); break }
          if (arte.innerHTML === antes) quietos++; antes = arte.innerHTML;
        }
        if (quietos > 1) mal.push(`${f.dataset.lab}: ${quietos} pasos no cambian el dibujo`);
        for (const b of f.querySelectorAll('.elige button')) b.click();
        for (const b of f.querySelectorAll('.barra input')) for (const v of [b.max, b.min, Math.round(b.max / 2)]) { b.value = v; b.dispatchEvent(new Event('input', {bubbles: true})) }
        for (const z of [...f.querySelectorAll('.zona')].slice(0, 6)) z.click();
        await pausa(15);
        if (/NaN|undefined/.test(arte.innerHTML + f.querySelector('.lee').textContent)) mal.push(f.dataset.lab + ': aparece NaN o undefined');
      }
      return [figs.length, pasos, mal]
    }''')

async def busca(p):
    await p.keyboard.press('/'); await p.fill('#q', 'topos'); await p.wait_for_function("document.querySelectorAll('#hallazgos a').length", timeout=15000); await p.keyboard.press('Escape')
    for q, esperado in {'yoneda': 'yoneda', 'stalk': 'tallos', 'sheaf': 'pegar', 'GERMEN': 'tallos', 'presheaf': 'pregavillas', 'orbita': 'orbitas', 'ideal primo': 'primos'}.items():
        await p.keyboard.press('/'); await p.fill('#q', q)
        a = await p.eval_on_selector_all('#hallazgos a', 'v=>v.map(x=>x.hash.slice(1))')
        revisa(any(esperado in x for x in a[:8]), f'al buscar «{q}» salen {a[:6]}'); await p.keyboard.press('Escape')
        revisa(not await p.evaluate("document.querySelector('#buscar').open"), 'Escape no cierra la búsqueda')
    await p.keyboard.press('/'); await p.fill('#q', 'lema de yoneda'); await p.keyboard.press('Enter')
    try: await p.wait_for_url('**/4-yoneda.html#*', timeout=8000)
    except Exception: revisa(False, f'Enter no abre el primer resultado: {p.url}')

async def rutas(p):
    for b in await p.locator('[data-ruta]').all():
        await b.click(); t = await b.inner_text()
        n = await p.locator('.paradas .en-ruta').count(); a = await p.locator('.mapa-nota a').get_attribute('href')
        revisa(n > 1 and a and existe(a), f'la ruta «{t}» marca {n} paradas y manda a {a}')
    await p.locator('[data-ruta]').last.click(); revisa(await p.locator('.en-ruta').count() == 0, 'la ruta no se apaga')

async def visor(p):
    f = p.locator('#fig-germen'); await f.scroll_into_view_if_needed(); await f.locator('.ampliar').click(); await p.wait_for_timeout(200)
    for _ in range(3): await p.keyboard.press('ArrowRight'); await p.wait_for_timeout(60)
    i = await p.evaluate("[...document.querySelectorAll('#visor .relato li')].findIndex(x=>x.classList.contains('activo'))")
    revisa(i >= 1, 'las flechas no mueven la figura ampliada'); await p.keyboard.press('Escape'); await p.wait_for_timeout(100)
    revisa(await f.locator('.lab').count() == 1, 'la figura no regresa a su lugar al cerrar')

async def anchos(nav, url):
    """Ninguna página se sale de la pantalla, ni en el teléfono más angosto, con las demostraciones abiertas."""
    for w, h in ((320, 640), (390, 844), (768, 1024), (1440, 900)):
        p = await abre(nav, url, viewport={'width': w, 'height': h}, color_scheme='dark' if w in (390, 1440) else 'light')
        for archivo in PAGINAS:
            await p.goto(url + archivo); await p.evaluate("document.querySelectorAll('article details').forEach(x=>{x.open=true})")
            await p.add_style_tag(content='.cuerpo{content-visibility:visible!important}')
            d = await p.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
            revisa(d <= 0, f'a {w} px de ancho {archivo} se sale {d} px')
        await p.context.close()

# ---------- Los enlaces, leídos de los archivos ----------
IDS = {f: re.findall(r' id="([^"]+)"', (DOCS / f).read_text(encoding='utf8')) for f in PAGINAS}
def existe(h, desde='index.html'):
    archivo, _, id = h.removeprefix('./').partition('#'); archivo = archivo or desde
    return (DOCS / archivo).is_file() and (not id or id in IDS.get(archivo, []))
def enlaces():
    for f in PAGINAS:
        t = (DOCS / f).read_text(encoding='utf8')
        rotos = sorted({h for h in re.findall(r'<a [^>]*?href="([^"]+)"', t) if not h.startswith('https://') and not existe(h, f)})
        revisa(not rotos, f'{f} tiene enlaces sin destino: {rotos[:6]}')
        salto = re.search(r'<a class="salta" href="([^"]*)"', t)
        revisa(salto and salto[1].startswith('#'), f'{f}: el enlace para saltar al contenido lleva a otra página')
        repetidos = sorted({x for x in IDS[f] if IDS[f].count(x) > 1}); revisa(not repetidos, f'{f} repite identificadores: {repetidos[:5]}')

async def main():
    enlaces()
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Callado, directory=str(DOCS)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{s.server_port}/'
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        p = await abre(nav, url, viewport={'width': 1280, 'height': 800}, reduced_motion='reduce')
        await juego(p); await rutas(p)
        n = f = pasos = 0
        for archivo in CAPITULOS:
            await p.goto(url + archivo); await p.wait_for_function('document.querySelector("#cuenta").textContent')
            n += await ejercicios(p); a, b, mal = await figuras(p); f += a; pasos += b; fallas.extend(mal)
            mudos = await p.evaluate("[...document.querySelectorAll('button,a[href],input')].filter(b=>!b.hidden&&!b.closest('[aria-hidden=true]')&&!(b.getAttribute('aria-label')||b.textContent.trim()||b.labels?.length||b.title)).map(b=>b.outerHTML.slice(0,80))")
            revisa(not mudos, f'botones sin nombre en {archivo}: {mudos[:3]}')
        await cosecha(p, url, n)
        await p.goto(url + '4-yoneda.html'); await p.evaluate("location.hash=''"); con_voz = next(x for x in CAPITULOS if 'data-lab="cuadrado"' in (DOCS / x).read_text(encoding='utf8'))
        await p.goto(url + con_voz); await p.wait_for_function('document.querySelector("#cuenta").textContent'); await narracion(p)
        await p.goto(url + '2-espacios.html'); await p.wait_for_function('document.querySelector("#cuenta").textContent'); await visor(p); await busca(p)
        await p.goto(url); await p.click('#temaBtn'); revisa(await p.evaluate("document.documentElement.dataset.tema") == 'noche', 'no cambia a modo noche')
        await p.goto(url + CAPITULOS[0]); revisa(await p.evaluate("document.documentElement.dataset.tema") == 'noche', 'no recuerda el modo noche')
        await p.goto(url); await p.locator('a[data-parcela="21"]').dispatch_event('click'); await p.wait_for_url('**/21-*.html#*', timeout=8000)
        revisa(await llega(p, '#cap-clasificantes'), 'la parcela de la portada no lleva a su capítulo')
        await p.click('#menuBtn'); await p.click('#indice a[data-leccion="lema-yoneda"]'); await p.wait_for_url('**/4-yoneda.html#lema-yoneda', timeout=8000)
        revisa(await llega(p, '#lema-yoneda'), 'el índice no lleva a la lección')
        await p.goto('about:blank'); await p.goto(url + '#topologias'); await p.wait_for_url('**/6-cribas.html#topologias', timeout=8000); revisa(await llega(p, '#topologias'), 'un enlace de cuando el curso era una sola página ya no sirve')
        await anchos(nav, url); await nav.close()
    if fallas: avisa(dict.fromkeys(fallas)); sys.exit(1)
    print(f'Todo responde: el juego, {n} ejercicios, {f} figuras con {pasos} pasos, la voz, búsqueda, rutas, enlaces de {len(PAGINAS)} páginas, teclado, modo noche y cuatro anchos de pantalla.')

try: asyncio.run(main())
except Exception as e: avisa([*dict.fromkeys(fallas), f'{type(e).__name__}: {e}']); raise
