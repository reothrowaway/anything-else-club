# The beach and Dear Leader Park (drafts ST1: 1a, 11-14), in the world's coordinates over the old objects. ALL: things people pass behind
from kit import *
from club import w, Fr, ribbon, GOLD, GOLD2
SAND, CREAM, CORAL, TEAL, YEL = 'matte.e8a07c', 'paint.fff0d4', 'paint.f0586a', 'paint.1f9c9c', 'paint.ffc02e'
WOOD, WOOD2 = 'matte.8a5a3c', 'matte.6a4030'
def plank(g, F, a, b, t, d, mat): ribbon(g, F, [a, b], t, -d / 2, d / 2, mat)

def tower():
    v = Vehicle('tower'); g = v.g; F = Fr((2.53, 90.69), -20); R = Matrix.Rotation(-F.d, 3, 'Z')
    bx = lambda u, y, o, du, dy, dо, m, b=.02: g.box(F(u, y, o), (du, dо, dy), m, b, R)
    # legs on concrete feet, teal braces; deck edge with bolts
    for u, o in ((-1.53, -.65), (-1.53, 1.58), (1.53, -.65), (1.53, 1.58)):
        bx(u, .86, o, .27, 1.72, .27, WOOD, .03); bx(u, .09, o, .46, .24, .46, 'matte.e8cfae', .04)
        for q in (1, -1):
            if abs(u + q * .62) < 1.7: g.tube([F(u, .80, o + .12), F(u + q * .62 * (-1 if u * q > 0 else 1) * 1, 1.52, o + .12)], .055, TEAL, 5)
    bx(-.01, 1.70, .47, 4.78, .27, 3.70, CORAL, .03)
    for i in range(12): bx(-2.2 + .40 * i, 1.845, .47, .37, .02, 3.62, 'matte.ff8a78' if i % 2 else 'matte.f47868', .004)
    for i in range(7): g.ball(F(-2.2 + .73 * i, 1.70, 2.33), .045, GOLD, 6)
    # rails in cream: posts, two rails, crossed on the sides
    def rail(p, q, n):
        P, Q = Vector(p), Vector(q)
        for i in range(n + 1): c = P.lerp(Q, i / n); g.box(F(c.x, 2.17, c.y), (.10, .10, .72), CREAM, .02, R)
        for y, r in ((2.53, .060), (2.20, .035)): g.tube([F(P.x, y, P.y), F(Q.x, y, Q.y)], r, CREAM, 6)
    rail((-2.30, -1.25), (-2.30, 2.22), 5); rail((2.28, -1.25), (2.28, 2.22), 5); rail((-1.02, 2.22), (2.28, 2.22), 5)
    # stairs' stringers and handrails
    for u in (-2.24, -1.06): g.tube([F(u, 1.78, 2.20), F(u, .10, 4.62)], .075, CORAL, 5); g.tube([F(u, 2.52, 2.24), F(u, .92, 4.55)], .050, CREAM, 6); [g.tube([F(u, 1.72 - .68 * t, 2.3 + 2.25 * t) if 0 else F(u, 1.78 - 1.62 * t, 2.24 + 2.32 * t), F(u, 2.52 - 1.60 * t, 2.24 + 2.31 * t)], .040, CREAM, 5) for t in (0, .33, .66, 1)]
    # cabin: teal boards, sunset stripes beside the plaque, cream window frames
    for i in range(15):
        u = -1.70 + .2425 * i
        bx(u, 2.27, 1.155, .225, .90, .03, TEAL if i % 2 else 'paint.27aeae', .006)
    for a, b in ((-1.79, -1.02), (1.02, 1.80)):
        for k, m in enumerate((CORAL, YEL, 'paint.ff8a3c')):
            y = 1.92 + .20 * k; g.quad(F(a, y, 1.18), F(b, y + (b - a) * .55, 1.18), F(b, y + (b - a) * .55 + .12, 1.18), F(a, y + .12, 1.18), m)
    for i in range(9):
        o = -1.02 + .255 * i; bx(-1.80, 2.27, o, .03, .90, .235, TEAL if i % 2 else 'paint.27aeae', .006)
    for k, m in enumerate((CORAL, YEL, 'paint.ff8a3c')): y = 1.95 + .22 * k; g.quad(F(-1.825, y, -1.1), F(-1.825, y + .55, 1.12), F(-1.825, y + .67, 1.12), F(-1.825, y + .12, -1.1), m)
    for y in (2.76, 3.52): bx(0, y, 1.17, 3.66, .085, .06, CREAM, .01); bx(-1.82, y, 0, .06, .085, 2.36, CREAM, .01)
    for i in range(5): bx(-1.79 + .895 * i, 3.14, 1.17, .075, .76, .06, CREAM, .01)
    for i in range(4): bx(-1.82, 3.14, -1.12 + .75 * i, .06, .76, .075, CREAM, .01)
    for i in range(4): u = -1.74 + .895 * i; g.quad(F(u, 2.81, 1.165), F(u + .80, 2.81, 1.165), F(u + .80, 3.47, 1.165), F(u, 3.47, 1.165), 'window.2f7f96'); g.quad(F(u + .15, 2.81, 1.17), F(u + .34, 2.81, 1.17), F(u + .62, 3.47, 1.17), F(u + .43, 3.47, 1.17), 'window.a8e4e4')
    # the sign: the fluffy sheep and the black cat on a cream board
    bx(0, 2.295, 1.19, 1.98, .80, .05, 'matte.8a5a3c', .02); bx(0, 2.295, 1.21, 1.86, .69, .05, 'matte.fff2d8', .015); T_ = lambda pts, o, m: g.add([F(u, y, o) for u, y in pts], [tuple(range(len(pts)))], m + '.f'); disc = lambda u, y, a, b, o, m, n=12: T_([(u + a * cos(2 * pi * i / n), y + b * sin(2 * pi * i / n)) for i in range(n)], o, m)
    for q in (-.88, .88):
        for y in (2.02, 2.57): g.ball(F(q, y, 1.25), .03, GOLD, 6)
    for k, m, o in ((.035, 'matte.1a1424', 1.245), (0, 'matte.fffaf0', 1.255)):   # outline first, then the wool
        for u, y, a in ((-.62, 2.30, .13), (-.50, 2.40, .14), (-.35, 2.42, .14), (-.24, 2.32, .13), (-.32, 2.20, .13), (-.50, 2.19, .13), (-.42, 2.30, .16)): disc(u, y, a + k, a * .92 + k, o, m)
    for u in (-.55, -.33): T_([(u - .035, 2.10), (u + .035, 2.10), (u + .035, 1.99), (u - .035, 1.99)], 1.25, 'matte.1a1424')
    disc(-.17, 2.28, .125, .14, 1.265, 'matte.1a1424'); disc(-.06, 2.36, .07, .035, 1.266, 'matte.1a1424'); disc(-.15, 2.31, .025, .03, 1.27, 'matte.fffaf0', 8)
    disc(.46, 2.27, .235, .205, 1.25, 'matte.14101c', 14)
    for q in BOTH: T_([(.46 + q * .06, 2.44), (.46 + q * .215, 2.62), (.46 + q * .235, 2.32)], 1.25, 'matte.14101c'); disc(.46 + q * .095, 2.30, .055, .052, 1.26, 'matte.ffc83a', 10); disc(.46 + q * .095, 2.30, .018, .045, 1.265, 'matte.14101c', 8)
    T_([(.435, 2.225), (.485, 2.225), (.46, 2.195)], 1.262, 'matte.ff8aa0')
    # cornice over the old flat roof, then the butterfly roof
    bx(0, 3.96, 0, 4.86, .50, 3.52, CREAM, .04); bx(0, 3.80, 0, 4.92, .10, 3.58, TEAL, .02); bx(0, 4.12, 0, 4.90, .07, 3.56, YEL, .02)
    for a, b, ya, yb in ((-2.72, -.10, 4.98, 4.24), (-.10, 2.72, 4.24, 5.14)):
        for lo, hi, ex, m in ((-.02, .10, 0, YEL), (.10, .20, -.05, CORAL)):
            g.rings([[F(u, y + h, o) for h, o in ((lo, -2.02 - ex * 0), (lo, 2.02 + ex), (hi, 2.02 + ex), (hi, -2.02))] for u, y in ((a, ya), (b, yb))], m)
        n = 6
        for i in range(1, n): t = i / n; u, y = a + (b - a) * t, ya + (yb - ya) * t; g.tube([F(u, y + .215, -1.95), F(u, y + .215, 1.95)], .022, 'paint.ff8a94', 4)
    for u, y in ((-2.35, 4.50), (2.35, 4.60)):
        for o in (-1.4, 1.4): g.tube([F(u * .92, 4.18, o), F(u * .92, y + .30, o)], .05, WOOD, 6)
    g.tube([F(-.10, 4.3, .2), F(-.10, 5.75, .2)], .045, GOLD, 7); g.ball(F(-.10, 5.80, .2), .085, GOLD, 8)
    # the life ring on the front rail
    c = Vector((1.62, 2.22))
    for i in range(12):
        a = [2 * pi * (i + t) / 12 for t in (0, .5, 1)]; g.tube([F(c.x + .29 * cos(q), c.y + .29 * sin(q), 2.33) for q in a], .085, CREAM if i % 3 == 0 else 'paint.ff5a2e', 7)
    return v

def court():
    v = Vehicle('court'); g = v.g; C = Fr((-10.84, 90.65), 70)
    for u in (-4.45, 4.45):
        for i, m in enumerate(('paint.2a78a8', 'paint.fff0d4', 'paint.2a78a8', 'paint.f0586a', 'paint.2a78a8', 'paint.fff0d4', 'paint.2a78a8')): g.box(C(u, .20 + .36 * i, 0), (.30, .30, .35), m, .02, Matrix.Rotation(-C.d, 3, 'Z'))
        g.box(C(u, 2.64, 0), (.38, .38, .14), YEL, .03, Matrix.Rotation(-C.d, 3, 'Z')); g.box(C(u, .05, 0), (.62, .62, .12), CORAL, .03, Matrix.Rotation(-C.d, 3, 'Z'))
        for y in (1.55, 2.38): g.tube([C(u, y, .17), C(u * .975, y, .17)], .05, GOLD, 6)
    P = [(-19.73, 89.63), (-4.69, 84.14), (-1.95, 91.67), (-16.99, 97.15)]
    for i, (x, z) in enumerate(P):
        g.box(w(x, .10, z), (.52, .52, .07), CORAL, .02, Matrix.Rotation(radians(20), 3, 'Z'))
        for q in (-.14, .14): g.ball(w(x + q, .15, z), .045, GOLD, 6)
    return v

def torches():
    v = Vehicle('torches'); g = v.g
    for x, z, y in ((-18.58, 115.14, 1.53), (-12.89, 114.06, 1.58), (-2.11, 111.78, 1.73), (8.32, 110.10, 1.66), (16.32, 109.02, 1.48)):
        k = lambda r, yy, r2, y2, m, n=9: g.turn(w(x, 0, z), (0, 0, 1), [(r, yy), (r2, y2)], m, n)
        g.turn(w(x, 0, z), (0, 0, 1), [(.10, .04), (.12, .5), (.125, y - .42)], 'matte.a06a38', 8, False); g.turn(w(x, 0, z), (0, 0, 1), [(0, .0), (.42, .0), (.36, .10), (.16, .16)], 'matte.7a3a5c', 12)
        for i in range(4): g.turn(w(x, y - .62 + .055 * i, z), (0, 0, 1), [(.12, -.03), (.165, 0), (.12, .03)], 'matte.24a0a0', 9, False)
        g.turn(w(x, 0, z), (0, 0, 1), [(.13, y - .42), (.24, y - .26), (.27, y - .10), (.25, y + .02), (.19, y + .02), (.17, y - .08), (0, y - .08)], GOLD2, 10)
        for i in range(6): a = 2 * pi * i / 6; g.tube([w(x + r * cos(a), yy, z + r * sin(a)) for r, yy in ((.15, y - .40), (.285, y - .20), (.31, y + .02), (.25, y + .15))], .032, GOLD, 5)
    return v

def park():
    v = Vehicle('park'); g = v.g
    # lamps: a gold lantern cage round a warm light, ringed post
    for x, z in ((-20.37, 63.94), (-11.42, 59.79), (5.63, 55.15), (17.95, 47.95), (27.79, 43.98)):
        for y, r in ((.10, .30), (.26, .20), (1.35, .12), (2.52, .15)): g.turn(w(x, y, z), (0, 0, 1), [(0, -.06), (r, -.06), (r * 1.12, 0), (r, .06), (0, .06)], GOLD2, 10)
        g.turn(w(x, 0, z), (0, 0, 1), [(.10, .2), (.075, 2.6)], 'paint.2a4a46', 8, False)
        g.turn(w(x, 0, z), (0, 0, 1), [(.16, 2.66), (.25, 2.82), (.25, 3.16), (.17, 3.30), (0, 3.32)], 'lamp.ffc860.l', 8)
        for i in range(8): a = pi * i / 4 + pi / 8; g.tube([w(x + r * cos(a), y, z + r * sin(a)) for r, y in ((.18, 2.62), (.285, 2.80), (.285, 3.18), (.20, 3.34))], .024, GOLD, 4)
        for y, r in ((2.64, .24), (3.34, .27)): g.turn(w(x, y, z), (0, 0, 1), [(0, -.05), (r, -.05), (r, .03), (0, .05)], GOLD2, 10)
        g.turn(w(x, 3.40, z), (0, 0, 1), [(.20, 0), (.10, .12), (.03, .16), (.045, .22), (0, .28)], GOLD, 10)
    # monument: gold edges on its steps, a frame round the words, footlights that wash up the stone
    X, Z = -1.39, 53.20
    for hw, d0, d1, y in ((2.53, -.62, .62, .335),): g.tube([w(X - hw, y, Z + d0), w(X - hw, y, Z + d1), w(X + hw, y, Z + d1), w(X + hw, y, Z + d0)], .030, GOLD, 5)
    F = Fr((X, 53.80), 0)
    ribbon(g, F, [(-2.33, .40), (-2.33, 1.515)], .05, -.02, .04, GOLD); ribbon(g, F, [(2.33, .40), (2.33, 1.515)], .05, -.02, .04, GOLD)
    for q in BOTH: g.turn(w(X + q * 1.74, 2.26, 53.2), (0, 0, 1), [(0, 0), (.20, 0), (.12, .08), (.20, .22), (.10, .38), (0, .44)], GOLD, 10)
    for u in (-1.75, -.6, .6, 1.75): g.box(w(X + u, .20, 54.12), (.34, .20, .16), GOLD2, .03); g.box(w(X + u, .29, 54.10), (.27, .13, .04), 'lamp.ffd890.w', .01)
    # benches: gold arms
    for c, d in (((-13.58, 59.93), -24), ((9.10, 52.78), -24)):
        B = Fr(c, d)
        for u in (-.98, 0, .98): g.tube([B(u, .06, .26), B(u, .72, .24), B(u, .74, -.12), B(u, 1.02, -.24)], .034, GOLD2, 6); g.ball(B(u, .74, .25), .055, GOLD, 6)
    return v
ALL = [tower, court, torches, park]
