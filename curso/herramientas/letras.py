# Dos tipos de letra chiquitos con el corazón y la estrella. De día el corazón va vacío y de noche va lleno.
import math
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import Polygon
def bez(p0,p1,p2,p3,n=26):
    for i in range(n):
        t=i/n;s=1-t;yield (s**3*p0[0]+3*s*s*t*p1[0]+3*s*t*t*p2[0]+t**3*p3[0],s**3*p0[1]+3*s*s*t*p1[1]+3*s*t*t*p2[1]+t**3*p3[1])
def corazon():
    c=390;q=[]
    # punta abajo, lóbulo derecho, hendidura, lóbulo izquierdo
    der=[((c,-14),(c+70,95),(c+318,250),(c+318,470)),((c+318,470),(c+318,612),(c+232,694),(c+148,694)),((c+148,694),(c+76,694),(c+22,640),(c,560))]
    for b in der:q+=list(bez(*b))
    izq=[tuple((2*c-x,y) for x,y in reversed(b)) for b in reversed(der)]
    for b in izq:q+=list(bez(*b))
    return Polygon(q)
def estrella(cx=400,cy=325,R=385,r=.47):
    q=[]
    for i in range(10):
        a=math.pi/2+i*math.pi/5;k=R if i%2==0 else R*r;q.append((cx+k*math.cos(a),cy+k*math.sin(a)))
    p=Polygon(q);return p.buffer(-16).buffer(16,join_style=1,quad_segs=6)
def glifo(polis):
    pen=TTGlyphPen(None)
    for pts,fuera in polis:
        pts=[(round(x),round(y)) for x,y in pts]
        area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]))
        if (area>0)==fuera:pts=pts[::-1]
        pen.moveTo(pts[0]);[pen.lineTo(p) for p in pts[1:]];pen.closePath()
    return pen.glyph()
def anillo(p,g):
    d=p.buffer(-g,join_style=2,mitre_limit=3);d=max(d.geoms,key=lambda x:x.area) if d.geom_type!='Polygon' else d
    return [(list(p.exterior.coords)[:-1],True),(list(d.exterior.coords)[:-1],False)]
h=corazon();e=estrella();lleno=[(list(h.exterior.coords)[:-1],True)]
for nombre,cor in (('SignosDia',anillo(h,52)),('SignosNoche',lleno)):
    fb=FontBuilder(1000,isTTF=True);orden=['.notdef','space','corazon','estrella'];fb.setupGlyphOrder(orden)
    fb.setupCharacterMap({32:'space',0x2661:'corazon',0x2665:'corazon',0x2605:'estrella'})
    vacio=TTGlyphPen(None).glyph();fb.setupGlyf({'.notdef':vacio,'space':vacio,'corazon':glifo(cor),'estrella':glifo([(list(e.exterior.coords)[:-1],True)])})
    fb.setupHorizontalMetrics({'.notdef':(500,0),'space':(300,0),'corazon':(780,72),'estrella':(800,20)});fb.setupHorizontalHeader(ascent=900,descent=-250)
    fb.setupNameTable({'familyName':nombre,'styleName':'Regular','copyright':'NeoCats, para Topos desde cero. CC0.'});fb.setupOS2(sTypoAscender=900,sTypoDescender=-250,usWinAscent=900,usWinDescent=250);fb.setupPost()
    fb.font.flavor='woff2';r=f'/home/claude/topos-desde-cero/docs/css/fonts/{nombre}.woff2';fb.save(r)
    import os;print(nombre,os.path.getsize(r),'bytes')
