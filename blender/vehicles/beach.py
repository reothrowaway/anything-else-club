# 12-17: lifeguard pickup, surf van, golf cart, cruiser and sidecar, Baa Express, jet ski tow truck (drafts/vehicles/12-17.png)
from kit import *
from remakes import CH, SKIN, lamp_round, cabin, seat, steering
from night import BOX, CAR, strip, cozy_seat, mirror_arm, bumper

def beacon(g, x, y, z, r=.09): g.turn((x, y, z), (0, 0, 1), [(r * 1.25, 0), (r * 1.25, .035), (r, .035)], 'matte.2a2236', 12); g.turn((x, y, z + .035), (0, 0, 1), [(r, 0), (r * .95, .10), (r * .6, .15), (0, .16)], 'lamp.ffa020.a', 12)
def board(g, x0, x1, y, z, w, mat, t=.05, rocker=.10, strip_=None, fin=None):
    L, R = x1 - x0, []
    for i in range(15):
        u = i / 14; a = w / 2 * (max(0, 1 - abs(2 * u - 1) ** 2.6)) ** .62 + .004; zz = z + rocker * (2 * u - 1) ** 2 * (1.2 if u > .5 else .5); R.append([(x0 + L * u, y + a * c, zz + t * s * (.35 + .65 * min(1, a / (w / 2)))) for c, s in ((-1, 0), (-.8, .5), (0, .62), (.8, .5), (1, 0), (.75, -.5), (0, -.55), (-.75, -.5))])
    g.rings(R, mat)
    if strip_: g.rings([[(p.x, p.y, p.z + dz) for p, dz in ((Vector(((r[1][0]), y - .03, r[2][2])), .006), (Vector((r[1][0], y + .03, r[2][2])), .006))] for r in R[1:-1]], strip_, False, False)
    if fin: g.rings([[(x0 + .12 + a, y + o, z + b) for a, b in ((0, .02), (.30, .02), (.06, .26), (-.06, .28))] for o in (-.012, .012)], fin)

def lifeguard():
    v = Vehicle('lifeguard'); P, K = 'paint.f0243c', 'matte.1c1624'; s = v.shell()
    keys = [(-2.78, .66, 1.20, .92), (-2.72, .60, 1.24, .97), (-1.4, .58, 1.26, 1.0), (0, .56, 1.26, 1.0), (.9, .56, 1.26, 1.0), (1.4, .58, 1.22, .99), (2.55, .64, 1.14, .95), (2.68, .70, 1.06, .88)]
    s.hull(keys, CAR, P, .03); sk = skin(keys, CAR); s.cut += arch(1.72, .47, .30, 1.0) + arch(-1.62, .47, .30, 1.0) + [hole('box', (-1.72, 0, 1.18), (1.96, 1.66, .74), 'matte.2a2234', .02)]
    g = v.g; cabin(v, (1.12, 1.26), (.52, 1.80), (-.46, 1.80), (-.62, 1.27), .92, .76, [], P, glass='glass.8fa8ff'); g.prism([(1.10, 1.27), (-.6, 1.27), (-.6, 1.285), (1.10, 1.285)], -.88, .88, 'cozy.4a2c34')
    cozy_seat(g, .02, 0, 1.40, 1.16, 'matte.8a6a70', .42)
    for q in BOTH:
        # the white diagonal sash, black flares, steps
        n = 10
        for i in range(n):
            z0, z1 = .60 + .62 * i / n, .60 + .62 * (i + 1) / n; f = lambda z: .50 - (z - .60) * 1.75
            g.add([(x, q * (sk(x, z) + .010), z) for x, z in ((f(z0) + .24, z0), (f(z0) - .24, z0), (f(z1) - .24, z1), (f(z1) + .24, z1))], [(0, 1, 2, 3)], 'paint.fff4f6')
        for x in (1.72, -1.62): g.rings([[(x + r * cos(a), q * y, .47 + r * sin(a)) for r, y in ((.54, .94), (.54, 1.09), (.62, 1.09), (.66, .95))] for a in (radians(-6 + 19.2 * i) for i in range(11))], K)
        g.tube([(1.0, q * .96, .50), (-.9, q * .96, .50)], .045, K, 6); g.tube([(-.56, q * .995, .60), (-.56, q * .97, 1.24)], .007, 'matte.7a1020', 4); g.tube([(1.02, q * .995, .60), (1.02, q * .97, 1.24)], .007, 'matte.7a1020', 4)
        g.box((-.34, q * 1.0, 1.14), (.17, .03, .04), K, .01); mirror_arm(g, 1.02, .94, 1.30, q, K, 1.2)
        g.box((2.65, q * .68, .90), (.06, .30, .20), 'lamp.fff0c0.h', .02); g.box((2.62, q * .88, .90), (.09, .08, .18), 'lamp.ffa030.m', .015); g.box((2.80, q * .62, .64), (.03, .22, .08), 'lamp.fff0c0.m', .01); g.box((-2.78, q * .88, 1.02), (.05, .14, .30), 'lamp.ff2438.t', .02)
        # rack over the bed
        for x in (-.86, -2.56): g.tube([(x, q * .88, 1.24), (x, q * .84, 1.98)], .032, K, 6)
        g.tube([(-.80, q * .84, 1.98), (-2.66, q * .84, 1.98)], .032, K, 6)
    for x in (-.86, -1.70, -2.56): g.tube([(x, -.84, 1.98), (x, .84, 1.98)], .028, K, 6)
    board(g, -3.05, .22, 0, 2.08, .72, 'matte.ffc21a', .085, .13, 'matte.ff6a20')
    for x in (-.86, -2.30): g.tube([(x, -.40, 1.99), (x, -.37, 2.12), (x, 0, 2.165), (x, .37, 2.12), (x, .40, 1.99)], .026, K, 5)
    # the red rescue can, strapped to the near rack posts
    g.turn((-2.30, -.80, 1.55), (1, 0, 0), [(.0, 0), (.07, .05), (.12, .22), (.12, .82), (.07, .98), (0, 1.02)], 'matte.ff2a3a', 12)
    for x in (-2.0, -1.55): g.turn((x, -.80, 1.55), (1, 0, 0), [(.128, 0), (.128, .05)], K, 12)
    for x in (-2.0, -1.55): g.tube([(x + .02, -.84, 1.98), (x + .02, -.82, 1.64)], .014, K, 4)
    g.box((.02, 0, 1.90), (.22, .74, .05), K, .015)
    for y in (-.26, 0, .26): g.box((.02, y, 1.97), (.20, .23, .11), 'lamp.ffa020.a', .03)
    g.box((2.70, 0, .90), (.04, 1.0, .22), K, .015); bumper(g, 2.76, 1.96, .64, .16, K); bumper(g, -2.84, 1.90, .68, .16, CH)
    for z in (.84, .92, 1.0): g.box((2.725, 0, z), (.02, .98, .025), 'chrome.a89cc8', .005)
    W = steering(g, .60, .38, 1.38); v.person((.08, .38, 1.10), 'matte.fff4f0', SKIN[2], 'matte.7a4a20', hands=W, cab=True, k=.74, hat='matte.ff2a3a')
    v.pair(1.72, .90, .47, w=.34, rim='chrome.b8acd4', style='spoke', n=6); v.pair(-1.62, .90, .47, w=.34, rim='chrome.b8acd4', style='spoke', n=6)
    for g2 in v.parts[1:]:   # chunky treads
        for i in range(16): a = 2 * pi * i / 16; g2.box(g2.at + Vector((cos(a) * .465, 0, sin(a) * .465)), (.05, .33, .075), 'matte.1f1928', .008, Matrix.Rotation(-a, 3, 'Y'))
    return v

def surfvan():
    v = Vehicle('surfvan'); L, U = 'paint.38c8b0', 'paint.ffe2c4'; W = .88
    keys = [(-2.18, .46, 1.80, .66), (-2.12, .36, 1.88, .80), (-1.95, .32, 1.93, .87), (0, .30, 1.95, .88), (1.6, .30, 1.94, .88), (1.92, .32, 1.90, .86), (2.08, .36, 1.60, .80), (2.16, .42, 1.18, .72), (2.17, .50, 1.0, .64)]
    sec = [(0, 0), (.88, 0), (.97, .06), (1, .20), (1, .52), (.985, .60), (.90, .86), (.76, .97), (.50, 1.0)]
    s = v.shell(); s.hull(keys, sec, U, .035); sk = skin(keys, sec); lo = v.shell('low'); lo.hull([(x, zb - .004, min(1.12, zt), w + .008) for x, zb, zt, w in keys], [(0, 0), (.88, 0), (.97, .10), (1, .32), (1, 1), (.94, 1)], L, 0)
    for h in (s, lo): h.cut += arch(1.22, .34, .22, W) + arch(-1.30, .34, .22, W)
    g = v.g
    for q in BOTH:
        for x0, x1 in ((.98, 1.66), (.12, .84), (-.74, -.02), (-1.62, -.88)): g.panel(x0, x1, 1.27, 1.66, q, sk, 'window.b8743c', .012, 3, 3); x0 > .9 or g.panel(x0 + .10, x1 - .10, 1.27, 1.36, q, sk, 'window.5a2c30', .016, 2, 1)
        g.tube([(x, q * (sk(x, 1.13) + .014), 1.135) for x in (2.1, 1.6, .5, -.8, -1.9)], .018, CH, 5); g.tube([(1.0, q * .885, .34), (-1.0, q * .885, .34)], .018, CH, 5)
        for x in (.92, .06): g.tube([(x, q * .892, .38), (x, q * .892, 1.12)], .006, 'matte.1a6a60', 4)
        g.box((.24, q * .90, 1.02), (.16, .03, .03), CH, .01)
        for i in range(5): g.box((-1.86, q * .885, .82 + .055 * i), (.30, .02, .022), 'matte.1f8a78', .005)
        # face: big round lamps joined by a chrome smile, amber drops above
        lamp_round(g, 2.15, q * .50, .86, .115); g.turn((2.10, q * .62, 1.10), (1, 0, 0), [(.05, 0), (.045, .03), (0, .045)], 'lamp.ffa030.m', 10); g.box((-2.16, q * .60, .80), (.05, .11, .24), 'lamp.ff2438.t', .03)
        g.tube([(1.86, q * .84, 1.22), (1.98, q * 1.02, 1.30)], .014, CH, 5); g.turn((1.98, q * 1.06, 1.36), (1, 0, 0), [(0, .03), (.09, .02), (.09, -.02), (0, -.03)], CH, 12)
        g.tube([(1.45, q * .66, 1.96), (-1.55, q * .66, 1.97)], .018, CH, 5)
    # one wide wrap windshield (our own face, not the famous split one), a slatted smile under it
    nx = nose(keys, sec, .035); F = lambda y, z: (nx(y, z) + .022, y, z)
    at_window(g, 1.30, sk(1.3, 1.45) + .020, 1.28, '9fe0f0', '3a2028', .95)
    glassed = windshield(g, nx, .62, 1.26, 1.74, 'window.a8643c', .90); Y = [-.62 + 1.24 * i / 8 for i in range(9)]
    g.tube([F(y, 1.26) for y in Y] + [F(y * .90, 1.74) for y in Y[::-1]] + [F(Y[0], 1.26)], .018, CH, 5)
    behind_glass(g, *glassed(.32), .32, '9fe0f0', '3a2028')
    for i in range(4): z = .74 + .06 * i; g.tube([(2.19 - .05 * abs(y / .36) ** 2, y, z + .05 * abs(y / .36) ** 2) for y in (-.36, -.18, 0, .18, .36)], .013, CH, 5)
    for x, d in ((2.26, 1), (-2.27, -1)): g.tube([(x - d * .20, -.86, .50), (x - d * .02, -.62, .50), (x, 0, .50), (x - d * .02, .62, .50), (x - d * .20, .86, .50)], .062, CH, 8)
    for x in (.95, -1.05):
        g.tube([(x, -.68, 1.97), (x, -.62, 2.07), (x, .62, 2.07), (x, .68, 1.97)], .022, CH, 6)
    board(g, -1.75, 1.35, -.32, 2.14, .50, 'matte.ff5a7a', .045, .12, 'matte.fff0e0', 'matte.38c8b0'); board(g, -1.60, 1.55, .30, 2.15, .52, 'matte.ffa52a', .045, .12, 'matte.fff0e0', 'matte.fff0dc')
    for x in (.95, -1.05): g.tube([(x, -.60, 2.08), (x, -.55, 2.19), (x, .55, 2.21), (x, .60, 2.08)], .020, 'matte.4a3a5c', 5)
    v.pair(1.22, .76, .34, w=.20, wall='matte.fff6e8', style='disc'); v.pair(-1.30, .76, .34, w=.20, wall='matte.fff6e8', style='disc')
    return v

def golfcart():
    v = Vehicle('golfcart'); P, C = 'paint.8ee020', 'matte.fff0dc'; g = v.g
    g.rings([[(x, y * w, z0 + (z1 - z0) * h) for y, h in ((-.9, 0), (-1, .15), (-1, .7), (-.85, .95), (-.4, 1.02), (.4, 1.02), (.85, .95), (1, .7), (1, .15), (.9, 0))] for x, w, z0, z1 in ((.46, .54, .30, .80), (.62, .56, .28, .78), (.92, .55, .28, .66), (1.10, .48, .30, .54), (1.14, .42, .34, .48))], P)
    g.rings([[(x, y * w, z0 + (z1 - z0) * h) for y, h in ((-.9, 0), (-1, .15), (-1, .75), (-.88, 1), (.88, 1), (1, .75), (1, .15), (.9, 0))] for x, w, z0, z1 in ((-1.12, .48, .32, .58), (-1.06, .55, .28, .64), (-.60, .56, .28, .66), (-.10, .56, .28, .60), (-.04, .55, .28, .54))], P)
    g.box((.22, 0, .30), (.66, 1.06, .06), 'matte.3a3448', .015); g.box((-.32, 0, .70), (.46, 1.02, .14), C, .05); g.box((-.60, 0, .98), (.13, 1.02, .46), C, .05, Matrix.Rotation(-.18, 3, 'Y'))
    for y in (-.26, .26): g.box((-.525, y, .98), (.02, .40, .34), 'matte.e8c8a8', .01, Matrix.Rotation(-.18, 3, 'Y'))
    for q in BOTH:
        g.tube([(.66, q * .50, .78), (.42, q * .52, 1.72)], .020, CH, 6); g.tube([(-.72, q * .52, .62), (-.78, q * .52, 1.72)], .020, CH, 6)
        for x in (.76, -.72): g.rings([[(x + r * cos(a), q * y, .23 + r * sin(a)) for r, y in ((.28, .46), (.28, .60), (.33, .60), (.35, .47))] for a in (radians(22.5 * i) for i in range(9))], P)
        lamp_round(g, 1.10, q * .36, .50, .06); g.box((-1.13, q * .40, .48), (.04, .13, .08), 'lamp.ff2438.t', .015); g.box((.20, q * .545, .33), (.62, .02, .05), CH, .008)
    g.quad((.645, -.47, .82), (.645, .47, .82), (.50, .47, 1.36), (.50, -.47, 1.36), 'glass.9fd8ff'); g.tube([(.645, -.48, .82), (.50, -.48, 1.36), (.50, .48, 1.36), (.645, .48, .82)], .014, CH, 5)
    g.rings([[(x, y * w, 1.72 + h) for y, h in ((-1, 0), (-1, .05), (-.8, .11), (0, .13), (.8, .11), (1, .05), (1, 0))] for x, w in ((-1.02, .52), (-.94, .60), (.50, .60), (.60, .52))], 'matte.e0cfe8')
    C5 = ('ff4ac0', '30d8ff', 'ffd040', '60f070', 'ff5a4a'); k = 0
    for q in BOTH:
        for i in range(9): x = -.96 + .185 * i; g.ball((x, q * .605, 1.665 + .018 * (i % 2)), .036, f'lamp.{C5[k % 5]}.m', 6); k += 1
    for x in (-1.02, .59):
        for i in range(5): g.ball((x, -.44 + .22 * i, 1.665), .036, f'lamp.{C5[k % 5]}.m', 6); k += 1
    # basket with towels and a cooler
    for z in (.66, .76, .86): g.tube([(-.74, -.48, z), (-1.16, -.48, z), (-1.16, .48, z), (-.74, .48, z)], .010, 'matte.4a4064', 4)
    for y in [-.48 + .16 * i for i in range(7)]: g.tube([(-1.16, y, .62), (-1.16, y, .87)], .008, 'matte.4a4064', 4)
    g.box((-.95, .20, .78), (.32, .42, .26), 'matte.3a7ae0', .03); g.box((-.95, .20, .93), (.33, .43, .06), 'matte.fff4f0', .02); g.turn((-.95, -.42, .80), (0, 1, 0), [(.0, 0), (.10, .01), (.10, .38), (0, .39)], 'matte.ff86c4', 10); g.turn((-1.0, -.40, .95), (0, 1, 0), [(.0, 0), (.08, .01), (.08, .34), (0, .35)], 'matte.fff0a0', 10)
    W = steering(g, .30, .26, 1.02, .15); v.person((-.34, .26, .78), 'matte.8a4ae0', SKIN[0], 'matte.3a2030', legs='matte.f0dcc0', hands=W, feet=[(.36, .34, .36), (.36, .18, .36)], k=.90)
    v.pair(.76, .48, .23, w=.17, rim='chrome.c8bce8', style='holes', n=5); v.pair(-.72, .48, .23, w=.17, rim='chrome.c8bce8', style='holes', n=5)
    return v

def sidecar():
    v = Vehicle('sidecar'); P, C, K = 'paint.1f6fd8', 'paint.fff0d8', 'matte.1c1624'; g = v.g; Y = .38   # the bike left of the middle, the car on the curb side
    b = lambda x, y, z: (x, Y + y, z)
    # frame, engine, tank, seat
    g.tube([b(.62, 0, .92), b(.30, 0, .36), b(-.40, 0, .34), b(-.66, 0, .62)], .030, K, 6); g.tube([b(.62, 0, .92), b(-.30, 0, .74), b(-.80, 0, .60)], .028, K, 6)
    g.box(b(.02, 0, .42), (.42, .24, .26), 'chrome.a89cc8', .06)
    for d in (.42, -.42):
        ax = Vector((sin(d), 0, cos(d))); o = Vector(b(.04, 0, .50))
        for i in range(5): g.turn(o + ax * (.03 + .05 * i), ax, [(.095, 0), (.095, .028)], 'chrome.d8d0f0', 10)
        g.turn(o + ax * .27, ax, [(.10, 0), (.09, .08), (0, .09)], CH, 10)
    g.rings([[b(x, y * w, z + h * k) for y, k in ((-.5, -1), (-1, -.3), (-.9, .5), (-.4, 1), (.4, 1), (.9, .5), (1, -.3), (.5, -1))] for x, w, z, h in ((.56, .05, .92, .05), (.46, .13, .92, .11), (.24, .165, .91, .13), (.02, .14, .87, .10), (-.12, .07, .83, .05))], P)
    g.rings([[b(x, y * w, z + h) for y, h in ((-1, -.05), (-1, 0), (-.7, .045), (.7, .045), (1, 0), (1, -.05))] for x, w, z in ((-.08, .09, .78), (-.22, .16, .74), (-.48, .18, .74), (-.60, .15, .82), (-.84, .13, .84), (-.92, .09, .84))], K)
    for q in BOTH: g.rings([[b(.24 + r * cos(a), q * o, .91 + r * .62 * sin(a)) for a in (2 * pi * i / 12 for i in range(12))] for r, o in ((.13, .150), (.12, .172))], C)
    # fork, bars with both grips, lamps, windshield-less front
    for q in BOTH:
        g.tube([b(.66, q * .10, 1.02), b(1.06, q * .10, .34)], .026, CH, 7); g.tube([b(.66, q * .04, 1.08), b(.60, q * .22, 1.22), b(.36, q * .40, 1.16)], .016, CH, 6); g.tube([b(.46, q * .345, 1.185), b(.32, q * .425, 1.145)], .024, K, 6)
        g.tube([b(.56, q * .24, 1.21), b(.58, q * .34, 1.40)], .009, CH, 4); g.turn(b(.58, q * .35, 1.43), (1, 0, 0), [(0, .03), (.055, .015), (.055, -.02), (0, -.02)], CH, 10)
        g.turn(b(.80, q * .19, .90), (1, 0, 0), [(.0, -.06), (.055, -.02), (.055, .03), (.04, .035)], CH, 10); g.turn(b(.80, q * .19, .90), (1, 0, 0), [(.045, .03), (0, .045)], 'lamp.ffb040.m', 8)
        # saddlebags, twin pipes
        g.box(b(-.86, q * .25, .60), (.52, .17, .34), P, .06); g.box(b(-.86, q * .335, .68), (.50, .02, .02), CH, .005)
        for z in (.26, .36): g.tube([b(.05, q * .16, .44), b(-.10, q * .20, z), b(-1.10, q * .20, z + .02)], .032, CH, 7); g.turn(b(-1.10, q * .20, z + .02), (-1, 0, 0), [(.040, 0), (.042, .10), (.030, .10), (.0, .02)], CH, 8)
    lamp_round(g, .82, Y, 1.02, .10); g.turn(b(.62, 0, 1.14), (.4, 0, 1), [(.06, 0), (.06, .03), (0, .04)], CH, 10)
    for x0, r0, r1, a0, a1 in ((1.10, .36, .40, 10, 150), (-.82, .36, .40, 25, 175)):
        g.rings([[b(x0 + r * cos(a), y, .33 + r * sin(a)) for r, y in ((r1 - .05, -.11), (r1 + .01, -.09), (r1 + .03, 0), (r1 + .01, .09), (r1 - .05, .11))] for a in (radians(a0 + (a1 - a0) * i / 10) for i in range(11))], P)
    g.box(b(-1.24, 0, .62), (.05, .10, .13), 'lamp.ff2438.t', .025)
    for q in BOTH: g.turn(b(-1.18, q * .16, .56), (-1, 0, 0), [(.045, 0), (.04, .03), (0, .045)], 'lamp.ffa030.m', 8)
    # the car: a torpedo tub with an open cockpit, cream flash, seat, screen, struts to the bike
    c = v.shell(); cy = -.46; S = [(-1.02, .10, .42, .58), (-.92, .22, .34, .66), (-.55, .33, .27, .74), (-.05, .35, .25, .76), (.40, .31, .26, .72), (.80, .21, .30, .62), (1.05, .09, .37, .50), (1.10, .03, .41, .46)]
    c.rings([[(x, cy + w * cos(t), (z0 + z1) / 2 + (z1 - z0) / 2 * sin(t)) for t in (2 * pi * i / 16 for i in range(16))] for x, w, z0, z1 in S], P); c.cut.append(hole('box', (-.22, cy, .78), (.74, .46, .54), 'matte.5a3424', .10))
    for q in BOTH: g.rings([[(x, cy + q * (w * .985 + .012), z + d) for d in (-h, h)] for x, w, z, h in ((-.86, .245, .50, .02), (-.5, .335, .52, .055), (0, .35, .52, .075), (.45, .30, .51, .055), (.86, .185, .48, .015))], C, False, False)
    g.tube([(-.22 + .39 * cos(a), cy + .25 * sin(a), .745) for a in (2 * pi * i / 18 for i in range(19))], .022, CH, 5, False)
    g.box((-.30, cy, .52), (.40, .42, .12), 'matte.c88a50', .04); g.box((-.50, cy, .74), (.12, .42, .34), 'matte.c88a50', .05, Matrix.Rotation(-.25, 3, 'Y'))
    arc = [(.20 - .10 * abs(t) ** 2, cy + .24 * t, .73) for t in (-1, -.6, 0, .6, 1)]; top = [(x - .16, cy + (y - cy) * .85, z + .22) for x, y, z in arc]
    for i in range(4): g.quad(arc[i], arc[i + 1], top[i + 1], top[i], 'glass.9fd8ff')
    g.tube([arc[0]] + top + [arc[-1]], .012, CH, 5)
    for x, z in ((.42, .36), (-.45, .36), (-.05, .62)): g.tube([b(x, -.03, z), (x, cy + .28, z - .02)], .024, CH, 6)
    g.tube([(-.62, cy + .1, .30), (-.36, cy - .46, .30)], .028, K, 6); g.turn((.98, cy, .53), (1, 0, .1), [(.05, 0), (.045, .03), (0, .045)], 'lamp.ffd070.m', 8); g.box((-1.03, cy, .52), (.03, .08, .06), 'lamp.ff2438.t', .012)
    g.rings([[(-.36 + r * cos(a), cy - .46 + y, .30 + r * sin(a)) for r, y in ((.30, .10), (.35, .07), (.36, -.02), (.32, -.09))] for a in (radians(5 + 17 * i) for i in range(11))], P)
    v.wheel(1.10, Y, .33, w=.13, rim=CH, style='wire', n=16, wall='matte.fff6e8'); v.wheel(-.82, Y, .33, w=.15, rim=CH, style='wire', n=16, wall='matte.fff6e8'); v.wheel(-.36, cy - .46, .30, w=.12, rim=CH, style='disc', wall='matte.fff6e8')
    v.person(b(-.34, 0, .80), 'matte.8a5030', SKIN[0], 'matte.3a2030', legs='matte.3a4a78', helmet='paint.fff0d8', hands=[b(.36, .40, 1.17), b(.36, -.40, 1.17)], feet=[b(.30, .22, .32), b(.30, -.22, .32)], k=.98, shoe='matte.2a2030')
    return v

def baaexpress():
    v = Vehicle('baaexpress'); P, K = 'paint.b478f0', 'matte.3a2a5c'; W = .95; s = v.shell()
    keys = [(-2.32, .42, 1.72, .88), (-2.26, .36, 1.78, .94), (-1.0, .34, 1.80, .95), (.55, .34, 1.80, .95), (.85, .34, 1.76, .95), (1.55, .36, 1.12, .94), (2.20, .40, .98, .90), (2.34, .46, .90, .82)]
    s.hull(keys, BOX, P, .03); sk = skin(keys, BOX); s.cut += arch(1.52, .34, .24, W) + arch(-1.42, .34, .24, W); g = v.g
    for q in BOTH:
        g.panel(-2.08, .42, .92, 1.62, q, sk, 'matte.fff0d8', .010, 10, 6); g.text('BAA EXPRESS', -.83, 1.27, .27, q, sk, 'matte.4a1f7a', .6, off=.024)
        g.panel(.62, 1.12, 1.14, 1.58, q, lambda x, z: W * .985, 'window.b87848', .014, 1, 1); g.add([(1.14, q * (W + .002), 1.14), (1.14, q * (W + .002), 1.44), (1.42, q * (W - .01), 1.14)], [(0, 1, 2)], 'window.b87848')
        g.panel(-2.0, 1.05, .50, .55, q, sk, K, .010, 10, 1)
        for x in (.50, 1.30): g.tube([(x, q * (W + .006), .40), (x, q * (W + .004), 1.10 if x > 1 else 1.66)], .007, 'matte.5a3a90', 4)
        g.box((.66, q * (W + .012), 1.04), (.15, .03, .03), CH, .01); mirror_arm(g, 1.36, .92, 1.18, q, P, 1.1)
        for x in (1.52, -1.42): g.rings([[(x + r * cos(a), q * y, .34 + r * sin(a)) for r, y in ((.385, .93), (.385, .985), (.44, .985), (.46, .93))] for a in (radians(18 * i) for i in range(11))], P)
        g.box((2.30, q * .66, .76), (.06, .32, .18), 'lamp.fff0c0.h', .03); g.box((2.25, q * .85, .76), (.08, .09, .16), 'lamp.ffa030.m', .02); g.box((-2.32, q * .86, 1.05), (.05, .11, .46), 'lamp.ff2438.t', .02); g.box((-2.325, q * .42, 1.40), (.02, .56, .38), 'window.5a3a80', .02)
    at_window(g, .86, W * .985 + .014, 1.15, 'f6eef2', 'fff6ff', 1.0)
    glassed = windshield(g, nose(keys, BOX, .03), .78, 1.20, 1.70, 'window.a8603c')
    behind_glass(g, *glassed(.40), .40, 'f6eef2', 'fff6ff')
    g.box((2.34, 0, .74), (.04, .92, .18), K, .015); bumper(g, 2.38, 1.80, .50, .15, 'chrome.a89cc8'); bumper(g, -2.38, 1.84, .50, .15, 'chrome.a89cc8'); g.tube([(-2.325, 0, .44), (-2.325, 0, 1.70)], .008, 'matte.5a3a90', 4)
    # the sheep: lit plinth, wool of soft balls, dark face looking ahead, curled horns, little feet
    g.box((-.68, 0, 1.88), (2.10, 1.16, .10), 'matte.e8b060', .03); X = [-1.55 + .29 * i for i in range(7)]
    for q in BOTH:
        g.box((-.68, q * .585, 1.88), (2.0, .02, .06), 'window.ffd890', .008)
        for x in (-1.45, -.68, .10): g.ball((x, q * .60, 1.88), .045, 'lamp.ffd890.m', 8)
    wool = 'matte.fff2e2'; import random; R = random.Random(4); C = Vector((-.80, 0, 2.38))
    g.ball(C, .50, wool, 14, (1.62, .98, .88))
    for i in range(64):
        z = 1 - 2 * (i + .5) / 64; a = i * 2.39996; d = Vector((sqrt_(1 - z * z) * cos(a), sqrt_(1 - z * z) * sin(a), z))
        if d.z < -.55: continue
        g.ball(C + Vector((d.x * .78, d.y * .46, d.z * .42)), .15 + .05 * R.random(), wool if i % 3 else 'matte.ffe4d4', 8)
    H = Vector((.16, 0, 2.50)); F = 'matte.4a3448'
    g.rings([[(H.x + x, w * cos(t), H.z + dz + h * sin(t)) for t in (2 * pi * i / 12 for i in range(12))] for x, w, h, dz in ((-.18, .17, .18, .02), (0, .21, .23, 0), (.18, .19, .20, -.05), (.32, .14, .14, -.10), (.38, .07, .07, -.11))], F)
    for i in range(9): a = i * .7; g.ball(H + Vector((-.06 + .08 * cos(a * 2), .17 * cos(a), .20 + .05 * sin(a))), .115, wool, 8)
    for q in BOTH:
        g.ball(H + Vector((.20, q * .125, .09)), .062, 'matte.fffaf0', 10); g.ball(H + Vector((.245, q * .140, .09)), .030, 'matte.140c18', 8)
        g.tube([H + Vector((.02 + .145 * cos(a) * k, q * (.235 + .035 * i / 13), .05 + .145 * sin(a) * k)) for i, a, k in ((i, 1.9 + .48 * i, 1.15 - .06 * i) for i in range(14))], [.060 * (1 - .062 * i) for i in range(14)], 'matte.c88a50', 7)
        g.tube([H + Vector((-.05, q * .20, -.06)), H + Vector((-.10, q * .36, -.12))], [.05, .02], F, 6); g.box((.02, q * .24, 1.98), (.34, .15, .12), F, .05); g.box((-1.50, q * .30, 1.98), (.30, .15, .12), F, .05)
    g.ball((-1.66, 0, 2.44), .17, wool, 10)
    v.pair(1.52, .84, .34, w=.22, rim='chrome.c8bce8', style='holes', n=6); v.pair(-1.42, .84, .34, w=.22, rim='chrome.c8bce8', style='holes', n=6)
    return v
sqrt_ = lambda x: max(0., x) ** .5

def towtruck():
    v = Vehicle('towtruck'); P, M_, K = 'paint.ff7a1a', 'chrome.a89cc0', 'matte.231c30'; W = 1.08; s = v.shell()
    keys = [(1.62, .66, 2.02, 1.02), (1.68, .60, 2.10, W), (2.50, .60, 2.10, W), (2.72, .60, 2.02, W), (3.02, .60, 1.46, W - .01), (3.72, .64, 1.34, 1.02), (3.88, .70, 1.24, .92)]
    s.hull(keys, BOX, P, .04); sk = skin(keys, BOX); s.cut += arch(3.02, .43, .28, W); g = v.g
    for q in BOTH:
        g.panel(1.92, 2.58, 1.42, 1.90, q, lambda x, z: W, 'window.b87040', .012, 1, 1); g.add([(2.62, q * (W + .010), 1.42), (2.62, q * (W + .010), 1.86), (2.90, q * (W + .002), 1.42)], [(0, 1, 2)], 'window.b87040')
        for x in (1.80, 2.66): g.tube([(x, q * (W + .006), .64), (x, q * (W + .004), 1.40 if x > 2.6 else 1.98)], .007, 'matte.8a3a08', 4)
        g.box((1.94, q * (W + .012), 1.28), (.16, .03, .035), CH, .01); g.tube([(2.80, q * W, 1.46), (2.88, q * (W + .20), 1.60)], .016, CH, 5); g.box((2.88, q * (W + .23), 1.72), (.08, .16, .34), CH, .03)
        g.box((3.88, q * .74, 1.02), (.06, .32, .20), 'lamp.fff0c0.h', .03); g.box((3.82, q * .95, 1.02), (.10, .09, .18), 'lamp.ffa030.m', .02); g.box((4.0, q * .66, .66), (.04, .22, .09), 'lamp.fff0c0.m', .01)
        g.rings([[(3.02 + r * cos(a), q * y, .43 + r * sin(a)) for r, y in ((.485, 1.04), (.485, 1.12), (.55, 1.12), (.57, 1.04))] for a in (radians(18 * i) for i in range(11))], P); g.box((2.15, q * 1.0, .50), (.75, .20, .05), 'chrome.8a80a4', .015)
        # flatbed: rail, stake lamps, tool boxes, mudguard
        g.box((-1.20, q * 1.14, 1.10), (5.30, .09, .16), M_, .02); g.tube([(1.40, q * 1.14, 1.26), (-3.80, q * 1.14, 1.26)], .022, CH, 5)
        for i in range(6): g.box((1.05 - .92 * i, q * 1.19, 1.10), (.12, .02, .06), 'lamp.ffa030.m', .01)
        for x in (.55, -.35): g.box((x, q * .96, .76), (.82, .26, .40), M_, .02); g.box((x, q * 1.095, .76), (.70, .012, .28), 'chrome.8a80a4', .01); g.box((x, q * 1.105, .80), (.14, .02, .04), K, .008)
        g.rings([[(-2.35 + r * cos(a), q * y, .43 + r * sin(a)) for r, y in ((.50, .80), (.50, 1.10), (.54, 1.10), (.54, .80))] for a in (radians(18 * i) for i in range(11))], K)
        g.box((-3.86, q * 1.02, .98), (.05, .20, .15), 'lamp.ff2438.t', .02); g.box((-3.86, q * .76, .98), (.05, .14, .12), 'lamp.ffa030.m', .02)
    at_window(g, 2.20, W + .012, 1.43, 'f6eef2', '3aa0a0', 1.1)
    glassed = windshield(g, nose(keys, BOX, .04), .86, 1.54, 2.0, 'window.a8603c')
    behind_glass(g, *glassed(.44), .44, 'f6eef2', '3aa0a0')
    g.box((3.90, 0, 1.0), (.05, .96, .26), K, .015); bumper(g, 3.98, 2.14, .66, .20, CH, .18)
    for z in (.92, 1.0, 1.08): g.box((3.93, 0, z), (.02, .92, .025), CH, .005)
    for y in (-.6, -.2, .2, .6): g.box((2.52, y, 2.16), (.12, .13, .06), 'lamp.ffa030.m', .02)
    g.box((-1.10, 0, .74), (5.4, .60, .22), K, .03); g.box((-1.20, 0, 1.08), (5.30, 2.24, .10), M_, .02); g.box((-1.20, 0, 1.135), (5.15, 2.10, .012), 'chrome.6a6088', .003)
    for i in range(12): g.box((1.2 - .45 * i, 0, 1.145), (.035, 2.06, .012), M_, .003)
    # headboard with beacons
    for y in (-1.02, -.34, .34, 1.02): g.tube([(1.44, y, 1.10), (1.44, y, 2.30)], .035, M_, 6)
    for z in (1.70, 2.30): g.tube([(1.44, -1.06, z), (1.44, 1.06, z)], .035, M_, 6)
    for i in range(9): g.tube([(1.44, -1.0 + .22 * i, 1.72), (1.44, -.78 + .22 * i, 2.28)], .008, K, 4); g.tube([(1.44, -1.0 + .22 * i, 2.28), (1.44, -.78 + .22 * i, 1.72)], .008, K, 4)
    for y in (-.74, .74): beacon(g, 1.44, y, 2.33, .10)
    # the jet ski: hull on two bunks, deck, saddle, bars, tie-downs
    T, Yl = 'paint.18b8c8', 'paint.ffe030'
    for y in (-.30, .30): g.box((-1.30, y, 1.24), (2.3, .12, .14), 'matte.4a3c5c', .02)
    for x in (-.55, -2.10): g.box((x, 0, 1.20), (.12, 1.10, .10), 'chrome.8a80a4', .02)
    hs = [(-2.95, .36, 1.40, 1.64), (-2.85, .46, 1.32, 1.68), (-1.9, .54, 1.29, 1.70), (-1.0, .54, 1.29, 1.72), (-.3, .44, 1.33, 1.78), (.15, .22, 1.48, 1.84), (.32, .05, 1.66, 1.84)]
    g.rings([[(x, w * a, z0 + (z1 - z0) * h) for a, h in ((0, 0), (.62, .28), (.97, .62), (1, .82), (.92, 1), (-.92, 1), (-1, .82), (-.97, .62), (-.62, .28))] for x, w, z0, z1 in hs], lambda i, j: 'matte.f4eefc' if j in (0, 8, 1, 7) else T)
    g.rings([[(x, w * a, z0 + h * b) for a, b in ((-1, 0), (-.85, .6), (-.4, 1), (.4, 1), (.85, .6), (1, 0))] for x, w, z0, h in ((-1.25, .28, 1.70, .10), (-.95, .34, 1.71, .30), (-.55, .33, 1.74, .34), (-.10, .22, 1.79, .20), (.24, .05, 1.84, .03))], lambda i, j: Yl if j in (0, 1, 3, 4) else T)
    g.rings([[(x, w * a, z0 + h * b) for a, b in ((-1, 0), (-.9, .7), (-.6, 1), (.6, 1), (.9, .7), (1, 0))] for x, w, z0, h in ((-2.72, .20, 1.68, .22), (-2.60, .23, 1.68, .34), (-2.0, .22, 1.68, .32), (-1.65, .20, 1.69, .40), (-1.10, .16, 1.72, .36), (-.98, .12, 1.72, .30))], 'matte.2a2234')
    for q in BOTH:
        g.tube([(-.86, 0, 2.02), (-.98, q * .20, 2.16), (-1.10, q * .36, 2.15)], .024, K, 6); g.box((-.62, q * .30, 2.03), (.10, .10, .09), CH, .02)
        for x, t in ((-.42, 1.80), (-2.36, 1.72)): g.tube([(x, q * 1.10, 1.24), (x, q * .50, t + .02), (x, q * .30, t + (.27 if x > -1 else .30)), (x, 0, t + (.30 if x > -1 else .31))], .030, 'matte.ff8a20', 5)
    g.tube([(-.72, 0, 1.98), (-.86, 0, 2.04)], .05, K, 7)
    v.pair(3.02, .94, .43, w=.28, rim='chrome.c8bce8', style='holes', n=8); v.pair(-2.35, .94, .43, w=.30, rim='chrome.c8bce8', style='holes', n=8)
    return v
ALL = [lifeguard, surfvan, golfcart, sidecar, baaexpress, towtruck]
