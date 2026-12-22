# 1-5: convertible, taxi, police cruiser, scooter, pedicab (drafts/vehicles/01-05.png, NOTES-VH1.md)
from kit import *

CH = 'chrome.e4e0f6'; SKIN = ('matte.c98a62', 'matte.a86a48', 'matte.dba27c')
def lamp_round(g, x, y, z, r, mat='lamp.fff0c0.h', d=1, rim=CH):
    g.turn((x, y, z), (d, 0, 0), [(r * 1.25, -.05), (r * 1.25, .02), (r, .03), (r * .98, 0)], rim, 14, False); g.turn((x, y, z), (d, 0, 0), [(r, .0), (r, .03), (r * .6, .06), (0, .07)], mat, 14)
def cabin(v, A, B, C, D, wb, wr, posts=(), paint='paint.888888', roof=None, glass='glass.8fb4ff', t=.05, crown=.04, bar=.045, over=.05):
    """greenhouse: A windshield foot, B front of the roof, C back of the roof, D rear glass foot (x, z); half widths at the belt and at the roof"""
    g = v.g; roof = roof or paint; w = lambda z: wb + (wr - wb) * (z - A[1]) / (B[1] - A[1])
    g.rings([[(x, -wr * k, z - .0) for x, z in ()] or [(x, y, z) for y, z in ((-wr * k, zz), (-wr * k * .97, zz + t), (-wr * k * .6, zz + t + crown), (0, zz + t + crown * 1.25), (wr * k * .6, zz + t + crown), (wr * k * .97, zz + t), (wr * k, zz))] for x, zz, k in ((C[0] - over, C[1] - .02, .97), (C[0] + .06, C[1], 1.02), ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2 + .015, 1.03), (B[0] - .06, B[1], 1.02), (B[0] + over, B[1] - .025, .97))], roof)
    for q in BOTH:
        p = lambda P: (P[0], q * w(P[1]), P[1])
        for a, b in ((A, B), (D, C)): g.tube([p(a), p(b)], bar, paint, 6)
        for x, x2 in posts: g.tube([(x, q * wb, A[1]), (x2, q * wr, B[1])], bar * .9, paint, 6)
        edge = [(x, x2) for x, x2 in posts]; seq = [(A, B)] + [((x, A[1]), (x2, B[1])) for x, x2 in posts] + [(D, C)]
        for (a, b), (c, d) in zip(seq, seq[1:]): g.quad(p(a), p(c), p(d), p(b), glass)
    for a, b in ((A, B), (D, C)): g.quad((a[0], -w(a[1]), a[1]), (a[0], w(a[1]), a[1]), (b[0], wr, b[1]), (b[0], -wr, b[1]), glass)
def seat(g, x, y, w, z, mat, h=.55): g.box((x, y, z), (.50, w, .16), mat, .05); g.box((x - .25, y, z + h / 2), (.16, w, h), mat, .06, Matrix.Rotation(-.18, 3, 'Y'))
def steering(g, x, y, z, r=.17):
    M = Matrix.Rotation(-1.05, 3, 'Y'); ring = [Vector((x, y, z)) + M @ Vector((r * cos(a), r * sin(a), 0)) for a in (2 * pi * i / 12 for i in range(13))]
    g.tube(ring, .018, 'matte.f0e6e0', 5, False); g.tube([(x, y, z), (x + .3, y, z - .22)], .02, 'matte.2a2236', 5)
    return [(x - .02, y + r * .95, z + .03), (x - .02, y - r * .95, z + .03)]

def convertible():
    v = Vehicle('convertible'); T, CR = 'paint.2fb3c0', 'paint.fff0d2'; s = v.shell()
    sec = [(0, 0), (.86, 0), (.97, .10), (1, .34), (1, .58), (.965, .84), (.88, .97), (.62, 1.0)]
    keys = [(-2.74, .42, .74, .84), (-2.66, .34, .83, .93), (-2.3, .30, .90, .97), (-1.75, .27, .93, .99), (-1.0, .25, .93, 1.0), (0, .25, .93, 1.0), (.7, .25, .95, 1.0), (1.3, .26, .95, .99), (1.9, .28, .92, .98), (2.35, .32, .87, .95), (2.62, .36, .81, .90), (2.70, .42, .74, .84)]
    s.hull(keys, sec, T, .02)
    s.cut += arch(1.66, .375, .24, 1.0) + arch(-1.60, .375, .24, 1.0) + [hole('box', (-.62, 0, .86), (2.15, 1.62, .74), 'matte.c4405e', .05)]
    g = v.g
    for q in BOTH:
        # the cream sweep under the chrome spear, front lamp to the tail
        top = [(2.3, .70), (1.2, .70), (.3, .66), (-.5, .54), (-.9, .56), (-1.5, .74), (-2.5, .76)]; low = [(2.3, .64), (1.2, .58), (.3, .46), (-.5, .36), (-.9, .36), (-1.22, .40), (-2.5, .52)]
        W = lambda x: 1.004 if abs(x) < 1.2 else 1.004 - .035 * (abs(x) - 1.2) ** 1.25 * (1.0 if x > 0 else .62)
        for i in range(len(top) - 1):
            (a, za), (b, zb), (c, zc), (d, zd) = top[i], top[i + 1], low[i + 1], low[i]
            if not (-2.06 < (a + b) / 2 < -1.2 and False): g.quad((a, q * W(a), za), (b, q * W(b), zb), (c, q * W(c), max(zc, .30)), (d, q * W(d), max(zd, .30)), CR)
        g.tube([(x, q * (W(x) + .008), z) for x, z in top], .020, CH, 6); g.tube([(1.24, q * 1.0, .27), (-1.18, q * 1.0, .27)], .032, CH, 6)
        # fins
        g.rings([[(x, q * (y + o), z) for o, z in ((-.055, zb), (.045, zb), (.028, zt), (-.02, zt))] for x, y, zb, zt in ((-.95, .90, .86, .94), (-1.7, .90, .84, 1.04), (-2.45, .87, .80, 1.20), (-2.86, .84, .78, 1.27), (-2.70, .84, .62, .86))], T)
        g.tube([(-.9, q * .905, .955), (-1.7, q * .905, 1.055), (-2.45, q * .875, 1.215), (-2.87, q * .845, 1.285)], .014, CH, 5)
        g.turn((-2.72, q * .845, .72), (-1, 0, 0), [(.12, -.05), (.12, .02), (.10, .04)], CH, 12); g.turn((-2.72, q * .845, .72), (-1, 0, 0), [(.095, .02), (.085, .12), (.04, .24), (0, .29)], 'lamp.ff2b4a.t', 12)
        # hooded twin lamps, bumpers, mirrors, handles
        g.turn((2.60, q * .70, .74), (1, 0, 0), [(.155, -.16), (.165, .10), (.13, .11)], T, 14); lamp_round(g, 2.62, q * .70, .74, .105)
        for x in (.62, -.42): g.box((x, q * 1.012, .80), (.17, .03, .03), CH, .01)
        for x in (.88,): g.tube([(x, q * 1.0, .28), (x, q * 1.004, .90)], .006, 'matte.176a78', 4)
        g.tube([(-.22, q * 1.004, .28), (-.22, q * 1.004, .90)], .006, 'matte.176a78', 4)
        g.tube([(.86, q * .97, .94), (.88, q * 1.06, 1.05)], .013, CH, 5); g.turn((.86, q * 1.08, 1.08), (1, 0, 0), [(.0, .05), (.07, .03), (.075, -.02), (0, -.02)], CH, 10)
        for x, m in ((2.79, CH), (-2.84, CH)): g.turn((x - .06 * (x > 0) + .02, q * .48, .46), (1 if x > 0 else -1, 0, 0), [(.075, 0), (.07, .09), (.03, .16), (0, .17)], m, 10)
    for x, d in ((2.74, 1), (-2.80, -1)):
        g.rings([[(px, y, z) for px, z in ((x - .06 * d, .36), (x + .05 * d, .38), (x + .08 * d, .46), (x + .05 * d, .54), (x - .06 * d, .55))] if abs(y) < .8 else [(px - .20 * d * (abs(y) - .8) / .2, y, z) for px, z in ((x - .06 * d, .36), (x + .05 * d, .38), (x + .08 * d, .46), (x + .05 * d, .54), (x - .06 * d, .55))] for y in (-1.02, -.8, -.4, 0, .4, .8, 1.02)], CH)
    g.box((2.66, 0, .66), (.08, 1.06, .20), 'matte.231a30', .02)
    for z in (.60, .66, .72): g.box((2.70, 0, z), (.04, 1.04, .022), CH, .008)
    for y in (-.28, .28): g.box((1.75, y, .955), (1.5, .03, .02), CH, .008)
    g.turn((2.48, 0, .93), (1, 0, .25), [(.02, -.1), (.03, 0), (.012, .14), (0, .16)], CH, 8)
    # cockpit: benches, dash, wrap windshield, folded top
    for x in (-.16, -1.12): seat(g, x, 0, 1.46, .66, 'matte.f0647c', .52)
    for i in range(-4, 5): g.box((-.335, i * .16, .92), (.05, .02, .34), 'matte.fff0d2', .008, Matrix.Rotation(-.18, 3, 'Y')); g.box((-1.295, i * .16, .92), (.05, .02, .34), 'matte.fff0d2', .008, Matrix.Rotation(-.18, 3, 'Y'))
    g.box((.62, 0, .92), (.30, 1.60, .14), T, .05); g.box((.462, .0, .92), (.02, 1.3, .07), 'window.ffd27a', .005)
    g.rings([[(x, y, z) for y, z in ((-.80, .93), (-.84, 1.05), (-.6, 1.12), (.6, 1.12), (.84, 1.05), (.80, .93))] for x in (-1.84, -1.74, -1.60, -1.50)], 'matte.f4e2cf')
    for x in (-1.80, -1.67, -1.54): g.tube([(x, -.80, 1.0), (x, -.6, 1.125), (x, .6, 1.125), (x, .80, 1.0)], .035, 'matte.fff4e4', 6)
    arc = lambda x0, x1, w, z: [(x0 + (x1 - x0) * (1 - (abs(t) ** 2.4)), t * w, z) for t in (-1, -.8, -.5, 0, .5, .8, 1)]
    lo, hi = arc(.55, .92, .90, .95), arc(.30, .58, .80, 1.36)
    for i in range(6): g.quad(lo[i], lo[i + 1], hi[i + 1], hi[i], 'glass.9fd8ff')
    g.tube(hi, .022, CH, 6); g.tube(lo, .018, CH, 6); g.tube([lo[0], hi[0]], .022, CH, 6); g.tube([lo[-1], hi[-1]], .022, CH, 6)
    H = steering(g, .36, .40, 1.02); v.person((-.12, .40, .72), 'matte.4fc7b8', SKIN[0], 'matte.3a2030', hands=H, feet=[(.5, .5, .5), (.5, .3, .5)], shades=True, k=.96)
    for x in (1.66, -1.60): v.pair(x, .87, .365, w=.22, wall='matte.fff6e8', rim=CH, style='disc')
    return v

def sedan_lights(g, x, y, z, w, h, mat, d): g.box((x, y, z), (.05, w, h), mat, .012)

def taxi():
    v = Vehicle('taxi'); P = 'paint.ffb320'; s = v.shell(); K = 'matte.1a1420'
    sec = [(0, 0), (.90, 0), (.98, .10), (1, .30), (1, .62), (.975, .90), (.93, 1.0)]
    s.hull([(-2.56, .36, .86, .90), (-2.50, .30, .93, .96), (-1.5, .25, .96, .98), (0, .24, .97, .985), (1.0, .25, .96, .98), (1.6, .26, .92, .975), (2.44, .32, .84, .95), (2.52, .38, .78, .90)], sec, P, .03)
    s.cut += arch(1.52, .35, .22, .98) + arch(-1.45, .35, .22, .98)
    g = v.g; cabin(v, (1.05, .95), (.42, 1.44), (-.95, 1.45), (-1.50, .96), .90, .74, [(-.24, -.24)], P, glass='glass.9fc0ff')
    g.prism([(1.02, .96), (-1.46, .97), (-1.46, .985), (1.02, .975)], -.86, .86, 'cozy.6d4324')
    seat(g, .02, 0, 1.36, .90, 'cozy.b06a38', .42); seat(g, -.80, 0, 1.36, .88, 'cozy.b06a38', .28)
    g.box((.80, 0, 1.0), (.30, 1.5, .10), 'cozy.4a2c2a', .03)
    n = 30
    for q in BOTH:
        for r in (0, 1):   # the checker belt
            for i in range(n):
                if (i + r) % 2: continue
                x = -2.36 + 4.6 * i / n; b = x + 4.6 / n; y = lambda x: .992 if abs(x) < 1.6 else .992 - .028 * (abs(x) - 1.6)
                g.quad((x, q * y(x), .72 + r * .075), (b, q * y(b), .72 + r * .075), (b, q * y(b), .795 + r * .075), (x, q * y(x), .795 + r * .075), K)
        g.tube([(1.12, q * .99, .30), (-1.05, q * .99, .30)], .022, CH, 5)
        for x in (.12, -1.02): g.box((x, q * .995, .90), (.16, .03, .03), CH, .01)
        for x in (.98, -.24): g.tube([(x, q * .99, .30), (x, q * .985, .94)], .007, 'matte.8a4a10', 4)
        g.tube([(.92, q * .92, .99), (.90, q * 1.04, 1.04)], .015, CH, 5); g.box((.88, q * 1.08, 1.06), (.07, .16, .11), P, .02)
        for dz in (0,): g.box((2.50, q * .66, .68), (.06, .34, .17), CH, .01); g.box((2.53, q * .66, .68), (.03, .30, .13), 'lamp.fff0c0.h', .008)
        g.box((2.47, q * .90, .68), (.10, .10, .15), 'lamp.ff9a2a.m', .01); g.box((-2.55, q * .70, .70), (.05, .40, .17), 'lamp.ff2438.t', .01); g.box((2.60, q * .55, .47), (.10, .07, .20), 'matte.1a1420', .015); g.box((-2.63, q * .55, .47), (.10, .07, .20), 'matte.1a1420', .015)
    g.box((2.50, 0, .68), (.05, .90, .19), 'matte.2a2034', .01)
    for i in range(9): g.box((2.53, -.40 + .1 * i, .68), (.02, .018, .17), CH, .005)
    for x in (2.54, -2.57): g.box((x, 0, .47), (.14, 1.94, .14), CH, .04)
    g.box((-2.555, 0, .68), (.03, .34, .15), 'matte.f4e8c8', .01)
    g.box((-.20, 0, 1.56), (.86, .30, .05), K, .015); g.box((-.20, 0, 1.70), (.80, .22, .24), 'lamp.ffdf90.z', .03)
    for d in BOTH: g.text('TAXI', -.20, 1.70, .165, d, .11, K)   # the long box shows its name to the sidewalks
    H = steering(g, .56, .38, 1.06); v.person((.06, .38, .82), 'matte.efe3f2', SKIN[1], 'matte.241826', hands=H, cab=True, k=.66)
    for x in (1.52, -1.45): v.pair(x, .86, .34, w=.21, rim='chrome.a898c4', hub=CH, style='holes', n=6)
    return v

def police():
    v = Vehicle('police'); P, W = 'paint.2a2040', 'paint.f2ecff'; s = v.shell()
    sec = [(0, 0), (.90, 0), (.98, .08), (1, .28), (1, .62), (.97, .90), (.92, 1.0)]
    m = lambda i, j: P
    keys = [(-2.44, .46, .98, .90), (-2.38, .38, 1.06, .96), (-1.5, .30, 1.10, .99), (0, .28, 1.10, 1.0), (.95, .30, 1.09, 1.0), (1.55, .32, 1.05, .98), (2.25, .38, .97, .93), (2.42, .46, .86, .82)]; s.hull(keys, sec, m, .04); sk = skin(keys, sec)
    s.cut += arch(1.50, .40, .26, 1.0) + arch(-1.48, .40, .26, 1.0)
    g = v.g; cabin(v, (1.10, 1.08), (.35, 1.66), (-1.95, 1.68), (-2.32, 1.10), .92, .76, [(-.18, -.22), (-1.25, -1.30)], P, W, glass='glass.8898ff')
    g.prism([(1.06, 1.09), (-2.26, 1.11), (-2.26, 1.125), (1.06, 1.105)], -.88, .88, 'cozy.4a3040')
    for x in (.05, -.95): seat(g, x, 0, 1.36, 1.02, 'cozy.6a4a5c', .46)
    g.box((.78, 0, 1.14), (.34, 1.5, .10), 'cozy.3a2a3c', .03)
    for q in BOTH:
        y = lambda x: 1.008
        g.panel(-1.00, 1.02, .46, 1.05, q, sk, W)
        g.text('COP SLOP', .01, .74, .31, q, sk, 'matte.140e20'); g.panel(-.19, -.175, .46, 1.05, q, sk, 'matte.7a6a90', .014, 1)
        for x in (.16, -.86): g.box((x, q * 1.0, 1.0), (.16, .03, .03), P, .01)
        g.box((0, q * 1.0, .34), (2.0, .05, .10), 'matte.1c1526', .02)
        for x in (1.50, -1.48): g.turn((x, q * .99, .40), (0, q, 0), [(.47, -.05), (.49, .03), (.42, .03), (.42, -.05)], 'matte.1c1526', 24)
        g.tube([(1.0, q * .94, 1.12), (.98, q * 1.06, 1.16)], .02, P, 5); g.box((.96, q * 1.11, 1.19), (.09, .20, .15), P, .03)
        g.box((2.32, q * .70, .84), (.18, .32, .13), 'lamp.fff0c0.h', .03, Matrix.Rotation(q * -.35, 3, 'Z')); g.box((-2.42, q * .84, .92), (.08, .14, .32), 'lamp.ff2438.t', .02)
        g.box((2.60, q * .32, .62), (.07, .09, .52), 'matte.14101c', .02); g.box((2.62, q * .16, .60), (.05, .17, .07), 'lamp.fff6d8.m', .01)
        g.tube([(-1.95, q * .60, 1.76), (.25, q * .60, 1.75)], .016, 'matte.1c1526', 5)
    g.box((2.44, 0, .72), (.06, 1.10, .22), 'matte.120e1a', .02); g.box((2.42, 0, .48), (.14, 1.74, .20), 'matte.1c1526', .05); g.box((-2.45, 0, .52), (.14, 1.80, .24), 'matte.1c1526', .05)
    g.tube([(2.62, .80, .60), (2.62, .36, .84), (2.62, -.36, .84), (2.62, -.80, .60)], .028, 'matte.14101c', 6)
    g.box((-.12, 0, 1.79), (.26, 1.24, .05), 'matte.14101c', .015)
    for i in range(6): g.box((-.12, -.51 + .204 * i, 1.86), (.24, .19, .11), 'lamp.2f6bff.b' if i > 2 else 'lamp.ff2440.r', .025)
    for q, t in ((1, 'b'), (-1, 'r')): g.box((2.655, q * .10, .84), (.03, .15, .05), 'lamp.2f6bff.b' if q > 0 else 'lamp.ff2440.r', .008)
    g.turn((1.02, .98, 1.26), (1, .25, .1), [(.02, -.08), (.09, -.02), (.10, .03), (.08, .035)], CH, 12); g.turn((1.02, .98, 1.26), (1, .25, .1), [(.08, .03), (0, .045)], 'lamp.fff6d8.m', 12)
    g.tube([(-1.75, .3, 1.76), (-1.80, .3, 2.40)], .009, 'matte.d8d0e8', 4)
    H = steering(g, .60, .38, 1.22); v.person((.08, .38, .97), 'matte.3a4f9a', SKIN[0], 'matte.2a1a1e', hands=H, cab=True, k=.74)
    for x in (1.50, -1.48): v.pair(x, .87, .40, w=.25, rim='chrome.9a8cb8', hub=CH, style='holes', n=8)
    return v

def scooter():
    v = Vehicle('scooter'); P, C = 'paint.ff5a5c', 'matte.fff0dc'; g = v.g; D = Vector((0, 0, 0))
    # rear body with its two cowls, floorboard, leg shield, front fender
    g.rings([[(x, y * w, z0 + (z1 - z0) * h) for y, h in ((-.6, 0), (-1, .25), (-.95, .7), (-.55, 1), (.55, 1), (.95, .7), (1, .25), (.6, 0))] for x, w, z0, z1 in ((-.92, .05, .44, .56), (-.84, .13, .34, .66), (-.60, .17, .28, .74), (-.30, .16, .24, .72), (-.10, .13, .20, .60), (.0, .12, .18, .30))], P)
    for q in BOTH:
        g.rings([[(-.50 + a * cos(t), q * (.15 + o), .46 + b * sin(t)) for t in (2 * pi * i / 14 for i in range(14))] for a, b, o in ((.36, .20, 0), (.35, .19, .05), (.28, .15, .09), (.12, .06, .11))], P)
        for i in range(4): g.box((-.62 + .09 * i, q * .262, .46), (.03, .012, .10), 'matte.a02c40', .004, Matrix.Rotation(.3, 3, 'Y'))
        g.tube([(.10, q * .16, .20), (-.14, q * .17, .22), (-.20, q * .17, .30)], .014, CH, 5)
    g.box((.14, 0, .21), (.50, .32, .07), P, .03)
    for y in (-.10, 0, .10): g.box((.14, y, .25), (.42, .025, .015), 'matte.2a2030', .004)
    M = [(.36, .17, .22), (.44, .27, .38), (.42, .28, .62), (.38, .20, .84), (.36, .10, .92)]
    g.rings([[(x + (.05 - .14 * abs(y) ** 2) + d, y * w, z) for y, d in [(k / 4, 0) for k in range(-4, 5)] + [(k / 4, -.04) for k in range(4, -5, -1)]] for x, w, z in M], P)
    g.tube([(x + .05 - .14, w * 1.0, z) for x, w, z in M], .013, CH, 5); g.tube([(x + .05 - .14, -w * 1.0, z) for x, w, z in M], .013, CH, 5)
    g.tube([(.36, 0, .98), (.60, 0, .40), (.66, 0, .22)], .035, P, 8); arc = [(.67 + .27 * cos(a), .22 + .27 * sin(a)) for a in (radians(20 + 14 * i) for i in range(11))]
    g.rings([[(x, y, z + dz) for y, dz in ((-.085, -.05), (-.07, .02), (0, .045), (.07, .02), (.085, -.05))] for x, z in arc], P)
    # bars, lamp, mirrors, seat, rack, tail lamp
    g.box((.38, 0, .99), (.17, .22, .13), P, .05); g.tube([(.30, .34, 1.02), (.37, .12, 1.03), (.37, -.12, 1.03), (.30, -.34, 1.02)], .020, CH, 6)
    for q in BOTH:
        g.tube([(.31, q * .24, 1.022), (.295, q * .36, 1.018)], .028, C, 6); g.tube([(.35, q * .20, 1.03), (.40, q * .30, 1.26)], .010, CH, 5); g.turn((.40, q * .31, 1.30), (1, 0, 0), [(0, .03), (.062, .01), (.062, -.02), (0, -.02)], CH, 12)
        g.tube([(-.94, q * .12, .72), (-.70, q * .12, .78), (-.64, q * .12, .78)], .010, CH, 5)
    lamp_round(g, .47, 0, 1.0, .068); g.turn((.42, 0, .70), (1, 0, 0), [(.035, .03), (0, .045)], 'lamp.ffb84a.m', 8)
    g.rings([[(x, y * w, z + dz * h) for y, dz in ((-1, 0), (-.95, .6), (-.6, 1), (.6, 1), (.95, .6), (1, 0))] for x, w, z, h in ((-.76, .10, .72, .06), (-.66, .14, .72, .10), (-.40, .14, .71, .08), (-.18, .13, .71, .09), (-.06, .08, .70, .06))], C)
    for i in range(5): g.tube([(-.94 + .055 * i, -.12, .755), (-.94 + .055 * i, .12, .755)], .008, CH, 4)
    g.box((-.93, 0, .56), (.05, .11, .10), 'lamp.ff2438.t', .02); g.box((-.97, 0, .38), (.03, .16, .11), 'matte.f4e8c8', .01)
    v.wheel(.67, 0, .22, w=.11, rim='matte.fff0dc', hub=CH, style='holes', n=5, wall='matte.fff6e8'); v.wheel(-.63, 0, .22, w=.11, rim='matte.fff0dc', hub=CH, style='holes', n=5, wall='matte.fff6e8')
    v.person((-.30, 0, .80), 'matte.ffc62e', SKIN[0], 'matte.6a3426', legs='matte.fff4ea', helmet='paint.7fe3e0', hands=[(.29, .30, 1.03), (.29, -.30, 1.03)], feet=[(.16, .10, .30), (.16, -.10, .30)], k=.98)
    g.rings([[(-.40 + a, y * w, z) for a, y in ((-.05, -1), (.05, -1), (.05, 1), (-.05, 1))] for w, z in ((.05, 1.44), (.10, 1.36), (.09, 1.24), (.03, 1.14))], 'matte.6a3426')
    return v

def pedicab():
    v = Vehicle('pedicab'); P, A, F = 'paint.ff3ea0', 'matte.29c4c8', 'chrome.6fc7d8'; g = v.g
    # tub around the rear axle, bench facing forward across the back
    s = v.shell(); s.rings([[(x, y, z) for x, z in ((-1.22, .42), (-.05, .42), (.10, .52), (.10, .78), (-.02, .80), (-.16, .70), (-.80, .72), (-1.26, .98))] for y in (-.58, .58)], P)
    s.cut += [hole('box', (-.62, 0, .86), (1.02, 1.02, .72), 'matte.8f1f6a', .03)]
    g.box((-.90, 0, .66), (.50, 1.02, .20), 'matte.1f9fae', .05); g.box((-1.12, 0, .98), (.14, 1.02, .50), 'matte.1f9fae', .05, Matrix.Rotation(-.16, 3, 'Y'))
    for i in range(-3, 4): g.box((-1.045, i * .15, .98), (.02, .015, .42), 'matte.136a7c', .004, Matrix.Rotation(-.16, 3, 'Y'))
    for q in BOTH:
        for x in (-1.20, .02): g.tube([(x, q * .56, .70), (x, q * .56, 1.86)], .018, CH, 6)
        arc = [(-.72 + .43 * cos(a), .33 + .43 * sin(a)) for a in (radians(14 * i - 5) for i in range(14))]
        g.rings([[(x, q * y, z + dz) for y, dz in ((.56, 0), (.76, 0), (.78, -.03), (.56, -.03))] for x, z in arc], P); g.tube([(x, q * .78, z - .01) for x, z in arc], .014, CH, 5)
        g.tube([(.10, q * .52, .72), (-.20, q * .60, .72), (-1.26, q * .60, .96)], .016, CH, 5); g.turn((-1.24, q * .46, .66), (-1, 0, 0), [(.05, 0), (.045, .03), (0, .05)], 'lamp.ff2438.t', 10); g.turn((.10, q * .50, .64), (1, 0, 0), [(.04, 0), (0, .035)], 'lamp.ffb84a.m', 8)
    # canopy: striped barrel with a hem of bulbs
    X = [-1.38, -1.12, -.86, -.60, -.34, -.08, .18]; prof = [(-.70, 1.80), (-.68, 1.92), (-.50, 2.06), (-.25, 2.13), (0, 2.15), (.25, 2.13), (.50, 2.06), (.68, 1.92), (.70, 1.80)]
    for i in range(6): g.rings([[(x, y, z) for y, z in prof] + [(x, y * .97, z - .025) for y, z in prof[::-1]] for x in X[i:i + 2]], A if i % 2 else 'matte.8ff0e6')
    B = [(x, q * .705, 1.77) for q in BOTH for x in [-1.38 + .173 * i for i in range(10)]] + [(x, y, 1.79) for x in (-1.385, .185) for y in (-.5, -.3, -.1, .1, .3, .5)]
    for p in B: g.ball(p, .030, 'lamp.ffcf6a.m', 6)
    # bicycle: frame, fork, bars, saddle, cranks, chain
    HUB, BB, HD = (1.30, 0, .33), (.62, 0, .36), (1.06, 0, .92); g.tube([HD, BB], .026, F, 7); g.tube([HD, (.48, 0, .84)], .022, F, 7); g.tube([(.46, 0, .95), BB], .024, F, 7); g.tube([BB, (.05, 0, .46)], .03, F, 7); g.tube([(.48, 0, .80), (.02, 0, .60)], .02, F, 7)
    for q in BOTH: g.tube([(1.08, q * .03, .90), (1.18, q * .06, .66), (1.30, q * .06, .33)], .016, CH, 6); g.tube([(1.02, 0, 1.12), (1.04, q * .22, 1.16), (.84, q * .28, 1.10)], .016, CH, 6); g.tube([(.92, q * .265, 1.125), (.82, q * .285, 1.095)], .024, 'matte.2a2030', 6)
    g.tube([(1.10, 0, .82), (1.02, 0, 1.13)], .022, CH, 7); g.box((.45, 0, .98), (.28, .17, .07), 'matte.2a2030', .03); lamp_round(g, 1.16, 0, .98, .055)
    g.turn((.62, .04, .36), (0, 1, 0), [(.10, 0), (.10, .015), (0, .015)], CH, 14); g.tube([(.62, .05, .46), (-.70, .05, .40)], .008, 'matte.8a80a0', 4); g.tube([(.62, .05, .26), (-.70, .05, .26)], .008, 'matte.8a80a0', 4)
    g.tube([(.62, .06, .36), (.75, .10, .27)], .014, CH, 5); g.tube([(.62, -.06, .36), (.49, -.10, .45)], .014, CH, 5)
    v.wheel(1.30, 0, .33, w=.06, rim=CH, style='wire', n=14, tire='matte.221b2c'); v.pair(-.72, .66, .33, w=.07, rim=CH, style='wire', n=14, tire='matte.221b2c')
    v.person((.44, 0, 1.02), 'matte.ffa52e', SKIN[0], legs='matte.fff0dc', hat='matte.fff6e8', hands=[(.86, .27, 1.13), (.86, -.27, 1.13)], feet=[(.75, .11, .30), (.49, -.11, .48)], k=.92, shades=True)
    v.person((-.82, .26, .78), 'matte.ff86b8', SKIN[2], 'matte.3a1a2a', legs='matte.c98a62', k=.88, hands=[(-.45, .42, .98), (-.50, .20, .92)], feet=[(-.18, .34, .50), (-.18, .16, .50)])
    v.person((-.82, -.24, .78), 'matte.8fd8f0', SKIN[1], 'matte.1c1220', legs='matte.4a4470', k=.92, hands=[(-.50, -.14, .92), (-.45, -.44, 1.0)], feet=[(-.18, -.14, .50), (-.18, -.34, .50)], shades=True)
    return v
ALL = [convertible, taxi, police, scooter, pedicab]
