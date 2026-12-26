#!/usr/bin/env python3
"""Filma la portada y algunas figuras para el README, y la imagen que se ve al compartir el enlace.

    python3 curso/herramientas/filmar.py                 todo
    python3 curso/herramientas/filmar.py meter           una figura
    python3 curso/herramientas/filmar.py signos          solo imagenes/signos-dia.png y signos-noche.png
    python3 curso/herramientas/filmar.py campo           solo imagenes/campo.gif
    python3 curso/herramientas/filmar.py compartir       solo docs/assets/portada.png

Necesita Playwright con Chrome y ffmpeg. Cada figura es una función del tiempo, así que se piden los
cuadros uno por uno y siempre salen iguales.
"""
import asyncio, html, http.server, os, re, shutil, subprocess, sys, tempfile, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

RAIZ = Path(__file__).resolve().parents[2]
FPS = 12.5
# figura: pasos que se filman, contados desde 0
FIGURAS = {'germen': None, 'meter': None, 'omegaGraf': None, 'arbolPrueba': None}
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

PAGINA = '''<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="/docs/css/katex.min.css"><link rel="stylesheet" href="/docs/css/curso.css">
<style>html{scrollbar-gutter:auto}body{margin:0}#cuadro{width:880px;background:var(--lamina);padding:14px 14px 0;box-sizing:border-box}
#cuadro .arte{margin:0;padding:0;border:0;background:none}#cuadro .panel{min-width:0}
#cuadro p{margin:0;padding:6px 26px 22px;font:400 25px/1.4 var(--sf);color:var(--texto);height:calc(4.2em + 28px);overflow:hidden;box-sizing:border-box}#cuadro p b{font-family:var(--rm);color:var(--tinta)}
</style>
<div id="cuadro"><div class="arte"></div><p></p></div>
<script type="module">
import {pintar,letras} from '/curso/componentes/dibujo.js';
import {catalogo} from '/curso/componentes/catalogo.js';
let e,relato;const arte=document.querySelector('.arte'),p=document.querySelector('#cuadro p');
window.elige=(n,noche,r,l)=>{document.documentElement.dataset.tema=noche?'noche':'dia';pintar(noche);letras(l);e=catalogo[n];relato=r;arte.className='arte '+e.forma;return e.pasos.map(x=>x.ms)};
window.cuadro=(i,u)=>{arte.innerHTML=e.dibuja(e.en(i,u)).map(x=>`<div class="panel">${x}</div>`).join('');p.innerHTML=`<b>${relato[i][0]}.</b> ${relato[i][1]}`};
window.lista=true;
</script>'''

class Servidor(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/filmar'):
            cuerpo = PAGINA.encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(cuerpo))); self.end_headers(); self.wfile.write(cuerpo)
        else:
            super().do_GET()
    def log_message(self, *a): pass

def relato(nombre):
    """Los pasos de la figura y qué es cada una de sus letras, tal como los trae la página ya construida."""
    h = next(t for t in (f.read_text(encoding='utf8') for f in (RAIZ/'docs').glob('[0-9]*.html')) if f'id="fig-{nombre}"' in t)
    fig = h[h.rindex('<figure', 0, h.index(f'id="fig-{nombre}"')):]
    fig = fig[:fig.index('</figure>')]
    return html.unescape(re.search(r'data-letras="([^"]*)"', fig)[1]), re.findall(r'<li data-voz="[^"]*"[^>]*>\s*<strong>(.*?)</strong>\s*<span>(.*?)</span></li>', fig, re.S)

def gif(carpeta, cuadros, salida, ancho, colores=128):
    lista = carpeta/'lista.txt'
    lista.write_text(''.join(f"file '{c}'\nduration {d:.3f}\n" for c, d in cuadros) + f"file '{cuadros[-1][0]}'\n")
    filtro = f'scale={ancho}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors={colores}:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
    salida.parent.mkdir(exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lista), '-vf', filtro, '-fps_mode', 'vfr', '-loop', '0', str(salida)], check=True)
    print(salida.relative_to(RAIZ), round(salida.stat().st_size/1024), 'KB')

async def figura(pagina, nombre, noche, tmp):
    letras, r = relato(nombre)
    ms = await pagina.evaluate('([n,o,r,l])=>elige(n,o,r,l)', [nombre, noche, r, letras])
    pasos = FIGURAS[nombre] or range(len(ms))
    carpeta = tmp/f'{nombre}-{noche}'; carpeta.mkdir()
    zona, cuadros, k = pagina.locator('#cuadro'), [], 0
    for i in pasos:
        n = max(2, round(ms[i]/1000*FPS))
        for j in range(1, n+1):
            await pagina.evaluate('([i,u])=>cuadro(i,u)', [i, j/n])
            f = carpeta/f'{k:04}.png'; await zona.screenshot(path=str(f)); k += 1
            cuadros.append((f, 1/FPS if j < n else 1.9))
    gif(carpeta, cuadros, RAIZ/f'imagenes/{nombre}-{"noche" if noche else "dia"}.gif', 880)

PORTADA = """body>*:not(main),main>*:not(.portada),.viento .toca,.portada .entradas{display:none!important}
.portada{height:100vh!important;min-height:0!important;grid-template-rows:auto minmax(0,1fr)!important}.surcos g{animation:none!important}
.cielo{max-width:none!important;padding:2.6rem 3.4rem 0!important;align-items:start!important;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)!important}.refran{min-height:6.4em!important}html{scrollbar-gutter:auto!important;overflow:hidden!important}"""

async def campo(nav, url, tmp):
    """El viento pasa por las parcelas en orden, y en cada una se lee su refrán. Al final todas tienen su gavilla."""
    carpeta = tmp/'campo'; carpeta.mkdir(); cuadros = []
    p = await nav.new_page(viewport={'width': 1200, 'height': 640}, reduced_motion='reduce'); await p.goto(url+'/docs/index.html'); await p.add_style_tag(content=PORTADA)
    await p.evaluate('document.fonts.ready.then(()=>0)'); n = await p.locator('[data-parcela]').count()
    async def toma(dura):
        f = carpeta/f'{len(cuadros):04}.png'; await p.screenshot(path=str(f)); cuadros.append((f, dura))
    pon = """([k,u])=>{const q=[...document.querySelectorAll('[data-parcela]')].find(x=>+x.dataset.parcela===k+1);if(u===0)q.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
      for(const g of q.querySelectorAll('.surcos g'))g.style.strokeDashoffset=(-70*u)+'px';if(u>=1){q.classList.add('cosechada');document.querySelector(`[data-cifra="${k+1}"]`).classList.add('cosechada')}}"""
    for k in range(n):
        for j in range(7): await p.evaluate(pon, [k, j/6]); await toma(.09 if j < 6 else .55)
    await toma(2.4); await p.close()
    gif(carpeta, cuadros, RAIZ/'imagenes/campo.gif', 1200, 96)

async def compartir(nav, url):
    p = await nav.new_page(viewport={'width': 1200, 'height': 630}, reduced_motion='reduce'); await p.goto(url+'/docs/index.html'); await p.add_style_tag(content=PORTADA+'.viento{display:none!important}')
    await p.evaluate('document.fonts.ready.then(()=>0)'); await p.wait_for_timeout(300); await p.screenshot(path=str(RAIZ/'docs/assets/portada.png')); await p.close(); print('docs/assets/portada.png')

SIGNOS = """html{scrollbar-gutter:auto!important}body{margin:0!important}.guia-colores{padding:1.5rem 1.8rem .3rem;background:var(--papel)}.guia-colores>:is(p,.leyenda){display:none}"""

async def signos(nav, url):
    """La guía de colores, de día y de noche."""
    for noche in (False, True):
        p = await nav.new_page(viewport={'width': 880, 'height': 700}, device_scale_factor=2, color_scheme='dark' if noche else 'light', reduced_motion='reduce')
        await p.goto(url+'/docs/index.html'); await p.add_style_tag(content=SIGNOS)
        await p.evaluate("document.body.replaceChildren(document.querySelector('#motivacion .guia-colores'))"); await p.evaluate('document.fonts.ready.then(()=>0)'); await p.wait_for_timeout(300)
        f = RAIZ/f'imagenes/signos-{"noche" if noche else "dia"}.png'; await p.locator('.guia-colores').first.screenshot(path=str(f)); await p.close(); print(f.relative_to(RAIZ), round(f.stat().st_size/1024), 'KB')

async def main():
    pide = sys.argv[1:]
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Servidor, directory=str(RAIZ)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{s.server_port}'
    tmp = Path(tempfile.mkdtemp(prefix='filmar-'))
    async with async_playwright() as p:
        nav = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        pagina = await nav.new_page(viewport={'width': 1300, 'height': 1000})
        await pagina.goto(url+'/filmar'); await pagina.wait_for_function('window.lista')
        await pagina.evaluate("Promise.all(['700 20px LM','400 20px Figtree','700 20px Figtree'].map(f=>document.fonts.load(f))).then(()=>document.fonts.ready).then(()=>0)")
        if not pide or 'compartir' in pide: await compartir(nav, url)
        if not pide or 'campo' in pide: await campo(nav, url, tmp)
        if not pide or 'signos' in pide: await signos(nav, url)
        for n in FIGURAS:
            if not pide or n in pide:
                for noche in (False, True): await figura(pagina, n, noche, tmp)
        await nav.close()
    shutil.rmtree(tmp)

asyncio.run(main())
