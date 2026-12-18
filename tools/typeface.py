"""Build the original Circuit display face with fontTools. Run from repo root."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from math import hypot, cos, sin, pi

# Strokes in top-down grid coordinates. Shared shapes use a single glyph.
design = """
AА 06 30 50 86|14 74
BВ 06 00 70 81 82 73 03|73 84 85 76 06
CС 81 70 10 01 05 16 76 85
D 06 00 60 82 84 66 06
EЕ 80 00 06 86|03 63
F 80 00 06|03 63
G 81 70 10 01 05 16 86 83 53
HН 00 06|03 83|80 86
I 00 06
J 05 16 66 75 70
KК 00 06|03 43 80|43 86
L 00 06 76
MМ 06 00 44 80 86
N 06 00 86 80
OО 01 10 70 81 85 76 16 05 01
PР 06 00 70 81 82 73 03
Q 01 10 70 81 85 76 16 05 01|54 87
R 06 00 70 81 82 73 03|43 86
S 80 10 01 02 13 73 84 85 76 06
TТ 00 80|40 46
U 00 05 16 76 85 80
V 00 36 56 80
W 00 16 43 76 80
XХ 00 86|80 06
Y 00 43 80|43 46
Z 00 80 06 86
Б 80 00 06 76 85 84 73 03
Г 06 00 70
Д 16 25 30 80 86|07 06 96 97
Ё 80 00 06 86|03 63|2a 2a|6a 6a
Ж 00 33 06|33 63|40 46|90 63 96
З 00 70 81 82 73 33|73 84 85 76 06
И 00 06 80 86
Й 00 06 80 86|3b 4a 5b
Л 06 16 25 30 80 86
П 06 00 80 86
У 00 34 54|80 46 16
Ф 40 46|02 11 71 82 84 75 15 04 02
Ц 00 06 86 80|86 96 97
Ч 00 02 13 83|80 86
Ш 00 06 86 80|40 46
Щ 00 06 86 80|40 46|86 96 97
Ъ 00 20 26 76 85 84 73 23
Ы 00 06 56 65 64 53 03|90 96
Ь 00 06 66 75 74 63 03
Э 00 70 81 85 76 06|33 83
Ю 00 06|03 23|21 30 80 91 95 86 36 25 21
Я 06 43|86 80 10 01 02 13 83
0 01 10 60 71 75 66 16 05 01|24 52
1 02 20 26
2 00 60 71 72 63 13 04 06 76
3 00 60 71 72 63 33|63 74 75 66 06
4 00 04 74|50 56
5 70 00 03 63 74 75 66 06
6 70 10 01 05 16 66 75 74 63 03
7 00 70 26
8 13 02 01 10 60 71 72 63 13 04 05 16 66 75 74 63
9 06 66 75 71 60 10 01 02 13 73
+ 03 63|30 36
-− 03 53
· 03 03
. 06 06
: 02 02|05 05
/ 06 50
! 00 04|06 06
? 00 50 61 62 33 34|36 36
_ 06 76
"""
fb=FontBuilder(1000,isTTF=True)
glyphs={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph()}
metrics={'.notdef':(500,0),'space':(390,0)}
mapping={32:'space',160:'space'}
for row in design.strip().splitlines():
    chars,strokes=row.split(' ',1)
    name='uni%04X'%ord(chars[0])
    for c in chars:
        mapping[ord(c)]=name
    pen=TTGlyphPen(None)
    edge=0
    def polygon(points):
        pts=[(round(x),round(y)) for x,y in points]
        pen.moveTo(pts[0])
        for p in pts[1:]: pen.lineTo(p)
        pen.closePath()
    r=46
    for stroke in strokes.split('|'):
        pts=[(110+92*int(x),52+103*(6-('ba01234567'.index(y)-2))) for x,y in stroke.split()]
        for x,y in set(pts):
            edge=max(edge,x)
            polygon([(x+r*cos(i*pi/6),y-r*sin(i*pi/6)) for i in range(12)])
        for (x,y),(u,v) in zip(pts,pts[1:]):
            if (x,y)==(u,v): continue
            scale=r/hypot(u-x,v-y)
            a,b=(y-v)*scale,(u-x)*scale
            polygon([(x+a,y+b),(u+a,v+b),(u-a,v-b),(x-a,y-b)])
    glyphs[name]=pen.glyph()
    glyphs[name].flags[0]|=64
    metrics[name]=(edge+110,64)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(mapping)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=950,descent=-250)
fb.setupNameTable(dict(familyName='NC Circuit',styleName='Regular',fullName='NC Circuit Regular',psName='NCCircuit-Regular'))
fb.setupOS2(sTypoAscender=950,sTypoDescender=-250,usWinAscent=950,usWinDescent=250)
fb.setupPost()
fb.setupMaxp()
fb.save('web/circuit.ttf')
