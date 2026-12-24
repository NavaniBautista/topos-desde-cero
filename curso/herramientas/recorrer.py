#!/usr/bin/env python3
"""Usa la página como la usaría una persona y avisa si algo no responde.

    python3 curso/herramientas/recorrer.py

Arma el paisaje en sus dos rondas, contesta todos los ejercicios, oye la narración, avanza todas las figuras, busca,
prueba las rutas, el modo noche, el teclado y varios anchos de pantalla. Necesita Playwright con Chrome.
"""
import asyncio, http.server, os, sys, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

DOCS = Path(__file__).resolve().parents[2] / 'docs'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
fallas = []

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
      return [forma.length, mal, document.querySelectorAll('.cifra.cosechada').length, document.querySelectorAll('.plano .via').length, document.querySelector('.cuenta-gavillas').textContent]
    }''')
    for x in r[1]: fallas.append('ejercicio ' + x)
    revisa(r[2] == r[3] and 'completo' in r[4], f'al resolver todo hay {r[2]} gavillas de {r[3]} y dice «{r[4]}»')
    await p.reload(); await p.wait_for_timeout(500)
    revisa(await p.locator('form.resuelto').count() == r[0], 'los ejercicios resueltos no se recuerdan al volver')
    return r[0]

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
    for q, esperado in {'yoneda': 'yoneda', 'stalk': 'tallos', 'sheaf': 'pegar', 'GERMEN': 'tallos', 'presheaf': 'pregavillas', 'orbita': 'orbitas', 'ideal primo': 'primos'}.items():
        await p.keyboard.press('/'); await p.fill('#q', q)
        a = await p.eval_on_selector_all('#hallazgos a', 'v=>v.map(x=>x.hash.slice(1))')
        revisa(any(esperado in x for x in a[:8]), f'al buscar «{q}» salen {a[:6]}'); await p.keyboard.press('Escape')
        revisa(not await p.evaluate("document.querySelector('#buscar').open"), 'Escape no cierra la búsqueda')
    await p.keyboard.press('/'); await p.fill('#q', 'lema de yoneda'); await p.keyboard.press('Enter'); await p.wait_for_timeout(200)
    revisa(not await p.evaluate("document.querySelector('#buscar').open"), 'Enter no abre el primer resultado')

async def rutas(p):
    for b in await p.locator('[data-ruta]').all():
        await b.click(); t = await b.inner_text()
        n = await p.locator('.paradas .en-ruta').count(); a = await p.locator('.mapa-nota a').get_attribute('href')
        revisa(n > 1 and a and await p.locator(a).count() == 1, f'la ruta «{t}» marca {n} paradas y manda a {a}')
    await p.locator('[data-ruta]').last.click(); revisa(await p.locator('.en-ruta').count() == 0, 'la ruta no se apaga')

async def visor(p):
    f = p.locator('#fig-germen'); await f.scroll_into_view_if_needed(); await f.locator('.ampliar').click(); await p.wait_for_timeout(200)
    for _ in range(3): await p.keyboard.press('ArrowRight'); await p.wait_for_timeout(60)
    i = await p.evaluate("[...document.querySelectorAll('#visor .relato li')].findIndex(x=>x.classList.contains('activo'))")
    revisa(i >= 1, 'las flechas no mueven la figura ampliada'); await p.keyboard.press('Escape'); await p.wait_for_timeout(100)
    revisa(await f.locator('.lab').count() == 1, 'la figura no regresa a su lugar al cerrar')

async def anchos(nav, url):
    for w, h in ((320, 640), (390, 844), (768, 1024), (1024, 768), (1440, 900), (1920, 1080)):
        for noche in ('light', 'dark'):
            p = await abre(nav, url, viewport={'width': w, 'height': h}, color_scheme=noche); await p.wait_for_timeout(250)
            d = await p.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
            revisa(d <= 0, f'a {w} px de ancho la página se sale {d} px'); await p.context.close()

async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Callado, directory=str(DOCS)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{s.server_port}/'
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        p = await abre(nav, url, viewport={'width': 1280, 'height': 800}, reduced_motion='reduce')
        await juego(p); n = await ejercicios(p); await narracion(p); f, pasos, mal = await figuras(p); fallas.extend(mal)
        await busca(p); await rutas(p); await visor(p)
        await p.click('#temaBtn'); revisa(await p.evaluate("document.documentElement.dataset.tema") == 'noche', 'no cambia a modo noche')
        await p.reload(); revisa(await p.evaluate("document.documentElement.dataset.tema") == 'noche', 'no recuerda el modo noche')
        await p.evaluate("scrollTo(0,0)"); await p.locator('.parcela').nth(20).dispatch_event('click'); await p.wait_for_timeout(500)
        destino = await p.evaluate("location.hash"); revisa(len(destino) > 1 and await llega(p, destino), f'la parcela de la portada no lleva a su capítulo: {destino}')
        await p.click('#menuBtn'); await p.click('#indice a[href="#yoneda"]'); await p.wait_for_timeout(500)
        revisa(await llega(p, '#yoneda'), 'el índice no lleva al capítulo')
        rotos = await p.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter(h=>!document.getElementById(h.slice(1)))")
        revisa(not rotos, f'enlaces sin destino: {rotos}')
        repetidos = await p.evaluate("(()=>{const v=[...document.querySelectorAll('[id]')].map(x=>x.id);return v.filter((x,i)=>v.indexOf(x)!==i)})()")
        revisa(not repetidos, f'identificadores repetidos: {repetidos[:5]}')
        mudos = await p.evaluate("[...document.querySelectorAll('button,a[href],input')].filter(b=>!b.hidden&&!b.closest('[aria-hidden=true]')&&!(b.getAttribute('aria-label')||b.textContent.trim()||b.labels?.length||b.title)).map(b=>b.outerHTML.slice(0,80))")
        revisa(not mudos, f'botones sin nombre: {mudos[:3]}')
        await anchos(nav, url); await nav.close()
    if fallas: avisa(dict.fromkeys(fallas)); sys.exit(1)
    print(f'Todo responde: el juego, {n} ejercicios, {f} figuras con {pasos} pasos, la voz, búsqueda, rutas, teclado, modo noche y seis anchos de pantalla.')

try: asyncio.run(main())
except Exception as e: avisa([*dict.fromkeys(fallas), f'{type(e).__name__}: {e}']); raise
