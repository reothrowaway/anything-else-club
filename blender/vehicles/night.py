# 6-11: wedge, lowrider, limo, party bus, Cafecito truck, ice cream truck (drafts/vehicles/06-11.png, NOTES-VH1.md)
from kit import *
from remakes import CH, SKIN, lamp_round, cabin, seat, steering

BOX = [(0, 0), (.95, 0), (1, .03), (1, .92), (.97, .98), (.88, 1.0)]
CAR = [(0, 0), (.90, 0), (.98, .10), (1, .32), (1, .62), (.975, .88), (.92, 1.0)]
def strip(g, a, b, r, mat, n):   # a neon tube in n pieces (each piece gets its own streak on the road)
    A, B = Vector(a), Vector(b)
    for i in range(n): g.tube([A.lerp(B, i / n), A.lerp(B, (i + 1) / n)], r, mat, 6)
def cozy_seat(g, x, y, w, z, mat, h=.42): seat(g, x, y, w, z, mat.replace('matte', 'cozy'), h)
def mirror_arm(g, x, y, z, q, P, s=1): g.tube([(x, q * y, z), (x + .02, q * (y + .13), z + .05)], .015 * s, CH, 5); g.box((x, q * (y + .18), z + .06), (.08 * s, .17 * s, .13 * s), P, .02)
def bumper(g, x, w, z, h, mat=CH, t=.14): g.box((x, 0, z), (t, w, h), mat, .035)

def wedge():
    v = Vehicle('wedge'); P, K, H = 'paint.d6c8ec', 'matte.181222', 'paint.ff3fa4'; s = v.shell()
    sec = [(0, 0), (.92, 0), (1, .12), (1, .45), (.94, .80), (.80, 1.0)]
    keys = [(-2.06, .34, .84, .90), (-1.95, .24, .90, .97), (-1.2, .18, .92, 1.0), (-.5, .16, .84, .95), (.4, .16, .78, .94), (1.1, .16, .70, .98), (1.6, .17, .58, .97), (2.0, .20, .44, .90), (2.12, .25, .36, .80)]
    s.hull(keys, sec, P, .01); sk = skin(keys, sec); s.cut += arch(1.28, .325, .24, .99) + arch(-1.28, .36, .32, 1.0)
    g = v.g; cabin(v, (1.02, .73), (.05, 1.10), (-.62, 1.11), (-1.15, .93), .80, .58, [(-.52, -.40)], P, glass='glass.7a86ff', crown=.015, bar=.035)
    cozy_seat(g, -.28, .36, .46, .62, 'matte.a04a58', .40); cozy_seat(g, -.28, -.36, .46, .62, 'matte.a04a58', .40); g.prism([(.98, .74), (-1.1, .86), (-1.1, .87), (.98, .75)], -.76, .76, 'cozy.4a2838')
    for q in BOTH:
        # flared arches, three intake slots behind the door, sill, the pink side stripe
        for x, r, w in ((1.28, .325, .05), (-1.28, .36, .09)): g.rings([[(x + rr * cos(a), q * yy, r * .96 + rr * sin(a)) for rr, yy in ((r * 1.12, .90), (r * 1.12, .99 + w), (r * 1.30, .985 + w), (r * 1.46, .93))] for a in (radians(-4 + 18.8 * i) for i in range(11))], P)
        for i in range(3): g.box((-.66 + .07 * i, q * .955, .66 - .10 * i), (.30, .07, .06), K, .01)
        g.panel(-.88, 1.0, .40, .455, q, sk, H, .006, 8, 1); g.box((0, q * .93, .20), (1.9, .10, .09), K, .02)
        g.tube([(.66, q * .985, .24), (.62, q * .955, .70)], .006, 'matte.8f86a8', 4); g.tube([(-.42, q * .97, .24), (-.40, q * .945, .78)], .006, 'matte.8f86a8', 4)
        # pop-up lamps, low lamps, tail bar, mirrors
        M = Matrix.Rotation(.16, 3, 'Y'); g.box((1.62, q * .56, .66), (.16, .36, .19), 'matte.3a3050', .02, M); g.box((1.70, q * .56, .66), (.03, .27, .11), 'lamp.ffc85a.h', .008, M); g.box((2.10, q * .55, .30), (.05, .28, .07), 'lamp.ffd9a0.m', .01)
        g.box((-2.07, q * .55, .66), (.04, .46, .10), 'lamp.ff2438.t', .01); g.box((-2.0, q * .60, .30), (.12, .16, .08), CH, .03); mirror_arm(g, .84, .80, .80, q, P)
        g.box((-1.86, q * .62, 1.06), (.34, .035, .34), P, .012, Matrix.Rotation(-.35, 3, 'Y'))
    for i in range(6): g.box((-1.14 - .125 * i, 0, .985 - .012 * i), (.095, 1.02, .035), K, .008, Matrix.Rotation(.22, 3, 'Y'))
    g.box((-2.03, 0, .50), (.08, 1.6, .16), K, .02); g.box((2.08, 0, .24), (.12, 1.5, .06), K, .02)
    g.rings([[(-1.98 + dx + sw, y, 1.24 + dz + up) for dx, dz in ((-.20, .03), (-.17, .06), (.18, .02), (.20, 0), (.18, -.015), (-.18, .01))] for y, sw, up in ((-1.0, -.10, .07), (-.80, -.03, .02), (0, 0, 0), (.80, -.03, .02), (1.0, -.10, .07))], P); g.box((-2.17, 0, 1.30), (.02, 1.5, .03), H, .005)
    W = steering(g, .42, .36, .82, .14); v.person((-.22, .36, .54), 'matte.58c8c0', SKIN[0], 'matte.241420', hands=W, cab=True, k=.60, shades=True)
    v.pair(1.28, .88, .325, w=.25, rim='chrome.d8cdf2', hub=H.replace('paint', 'chrome'), style='spoke', n=4); v.pair(-1.28, .90, .36, w=.34, rim='chrome.d8cdf2', hub=H.replace('paint', 'chrome'), style='spoke', n=4)
    return v

def lowrider():
    v = Vehicle('lowrider'); P, G, I = 'paint.d4143c', 'chrome.ffc84a', 'paint.fff0d8'; s = v.shell()
    keys = [(-2.64, .34, .80, .88), (-2.56, .24, .88, .96), (-1.6, .18, .92, 1.0), (-.2, .17, .92, 1.0), (1.0, .18, .92, 1.0), (1.7, .20, .89, .98), (2.5, .26, .83, .94), (2.62, .32, .77, .88)]
    s.hull(keys, CAR, P, .03); sk = skin(keys, CAR); s.cut += arch(1.62, .345, .22, 1.0) + arch(-1.52, .33, .22, 1.0)
    g = v.g; cabin(v, (.86, .92), (.22, 1.38), (-.92, 1.39), (-1.62, .93), .92, .74, [], I, glass='glass.8fa8ff', bar=.036)
    cozy_seat(g, -.10, 0, 1.40, .84, 'matte.d9a050', .42); cozy_seat(g, -.80, 0, 1.40, .84, 'matte.d9a050', .26)
    for i in range(-4, 5): g.box((-.275, i * .15, 1.06), (.03, .02, .36), 'cozy.8a5a28', .006, Matrix.Rotation(-.18, 3, 'Y'))
    g.prism([(.84, .93), (-1.56, .94), (-1.56, .955), (.84, .945)], -.88, .88, 'cozy.5a2a2a')
    for q in BOTH:
        # gold scallops with a thin line above, underglow under the sill
        for i in range(9):
            a = 2.05 - .48 * i; over = lambda x, z: max([z] + [.345 + max(0, .43 ** 2 - (x - c) ** 2) ** .5 for c in (1.62, -1.52)]); pts = [(a - .48 * t, sk(a - .48 * t, .66) + .014, over(a - .48 * t, .70 - .13 * sin(pi * t))) for t in (0, .125, .25, .375, .5, .625, .75, .875, 1)]; g.tube([(x, q * y, z) for x, y, z in pts], .013, G, 4)
        g.tube([(x, q * (sk(x, .78) + .010), .79) for x in (2.4, 1.6, .8, 0, -.8, -1.6, -2.4)], .009, G, 4); g.tube([(1.2, q * 1.0, .22), (-1.1, q * 1.0, .22)], .028, CH, 5)
        strip(g, (1.15, q * .86, .13), (-1.05, q * .86, .13), .025, 'lamp.20f0e0.u', 3)
        g.tube([(.72, q * 1.0, .24), (.72, q * .975, .90)], .006, 'matte.6a0a20', 4); g.tube([(-.62, q * 1.0, .24), (-.62, q * .975, .90)], .006, 'matte.6a0a20', 4); g.box((-.42, q * 1.0, .85), (.17, .03, .03), CH, .01); mirror_arm(g, .74, .92, .94, q, CH, .9)
        for y in (.80, .56): lamp_round(g, 2.60, q * y, .62, .085)
        for y in (.80, .60, .40): g.turn((-2.63, q * y, .64), (-1, 0, 0), [(.085, -.05), (.085, .02), (.068, .02), (.05, .05), (0, .06)], 'lamp.ff2438.t', 12)
        g.box((2.70, q * .70, .40), (.03, .22, .06), 'lamp.ffa030.m', .01)
        # hood and trunk scrolls
        for y0, y1 in ((.10, .70), (.22, .50)): g.tube([(2.35 - 1.35 * t, q * (y0 + (y1 - y0) * t * t + .10 * sin(pi * t)), .872 + .080 * min(1, t * 1.5)) for t in (i / 10 for i in range(11))], .010, G, 4)
        g.tube([(-1.8 - .6 * t, q * (.62 - .45 * t * t), .958 - .035 * t) for t in (i / 6 for i in range(7))], .010, G, 4)
        # the lift: a chrome ram in each front well
        g.tube([(1.62, q * .62, .34), (1.62, q * .60, .86)], .035, CH, 7)
    g.box((2.63, 0, .60), (.05, .80, .20), 'matte.2a1626', .015)
    for i in range(4): g.box((2.665, 0, .53 + .05 * i), (.025, .78, .018), CH, .005)
    bumper(g, 2.70, 1.92, .40, .13); bumper(g, -2.69, 1.92, .42, .13)
    W = steering(g, .40, .38, 1.02, .13); v.person((-.06, .38, .76), 'matte.d8f0ec', SKIN[1], 'matte.1c1018', hands=W, cab=True, k=.68)
    v.pair(1.62, .88, .345, w=.20, rim=G, hub=G, style='wire', n=20, wall='matte.fff6e8'); v.pair(-1.52, .88, .33, w=.20, rim=G, hub=G, style='wire', n=20, wall='matte.fff6e8')
    return v

def limo():
    v = Vehicle('limo'); P, G = 'paint.1c1430', 'chrome.ffc84a'; s = v.shell()
    keys = [(-4.36, .36, .90, .88), (-4.28, .28, .97, .95), (-3.2, .24, 1.0, .985), (0, .23, 1.0, .99), (2.6, .24, 1.0, .985), (3.4, .26, .95, .97), (4.24, .32, .90, .93), (4.36, .38, .84, .88)]
    s.hull(keys, CAR, P, .03); sk = skin(keys, CAR); s.cut += arch(3.30, .36, .22, .98) + arch(-3.05, .36, .22, .98)
    posts = [(1.55, 1.55), (.55, .55), (-.45, -.45), (-1.45, -1.45), (-2.40, -2.40)]
    g = v.g; cabin(v, (2.72, .99), (2.06, 1.46), (-3.05, 1.47), (-3.62, 1.0), .91, .75, posts, P, glass='glass.9a90ff')
    for q in BOTH:   # the lounge behind the driver: lit lavender panes
        for (a, _), (b, _) in zip(posts, posts[1:]):
            g.quad((a - .06, q * .885, 1.04), (b + .06, q * .885, 1.04), (b + .06, q * .765, 1.42), (a - .06, q * .765, 1.42), 'window.7a4fc8'); g.box(((a + b) / 2, q * .862, 1.12), (.72, .02, .13), 'window.c9a4ff', .02)
        g.panel(-2.55, 2.45, .48, .84, q, sk, 'paint.120c22', .006, 10, 3)
        for z in (.48, .84): g.tube([(x, q * (sk(x, z) + .012), z) for x in (2.45, 1.2, 0, -1.3, -2.55)], .013, G, 4)
        for x in (2.45, -2.55): g.tube([(x, q * (sk(x, .48) + .012), .48), (x, q * (sk(x, .84) + .012), .84)], .013, G, 4)
        g.text('DEAR VICE LEADER', -.05, .66, .255, q, sk, 'lamp.ffc040.z', .6); g.tube([(3.0, q * .985, .30), (-2.7, q * .985, .30)], .022, CH, 5)
        for x in (1.98, 1.02, -2.82): g.tube([(x, q * .992, .30), (x, q * .97, .98)], .006, 'matte.4a3c6a', 4)
        for x in (1.20, -2.62): g.box((x, q * .985, .92), (.17, .03, .03), CH, .01)
        mirror_arm(g, 2.52, .92, 1.02, q, P); g.box((4.35, q * .66, .74), (.05, .34, .18), 'lamp.fff0c0.h', .015); g.box((4.30, q * .89, .74), (.09, .09, .16), 'lamp.ffa030.m', .01); g.box((-4.37, q * .78, .78), (.05, .20, .28), 'lamp.ff2438.t', .015); g.box((4.44, q * .60, .42), (.04, .18, .08), 'lamp.fff0c0.m', .01)
        g.tube([(3.95, q * .80, .92), (3.95, q * .80, 1.42)], .011, G, 5); g.ball((3.95, q * .80, 1.43), .022, G, 6)
        g.rings([[(3.94 - .40 * t, q * .80 + .035 * sin(t * 7) + o, 1.40 - .13 * t - (.26 - .26 * t) * k) for k, o in ((0, -.006), (0, .006), (1, .006), (1, -.006))] for t in (0, .25, .5, .75, .97)], 'matte.ff3fa4')
    g.box((4.36, 0, .72), (.07, .72, .32), CH, .02)
    for i in range(9): g.box((4.40, -.30 + .075 * i, .72), (.02, .02, .27), 'matte.2a2034', .004)
    g.turn((4.36, 0, .90), (0, 0, 1), [(.03, 0), (.012, .04), (.028, .09), (0, .13)], G, 8); bumper(g, 4.40, 1.90, .45, .15); bumper(g, -4.42, 1.90, .47, .15); g.box((-4.40, 0, .74), (.03, .36, .15), 'matte.f4e8c8', .01)
    cozy_seat(g, 1.50, 0, 1.4, .94, 'matte.a86a48', .40); g.prism([(2.68, 1.0), (1.45, 1.0), (1.45, 1.015), (2.68, 1.015)], -.88, .88, 'cozy.5a3040')
    W = steering(g, 2.08, .38, 1.08, .14); v.person((1.56, .38, .86), 'matte.f2ecff', SKIN[0], 'matte.1c1018', hands=W, cab=True, k=.66)
    v.pair(3.30, .87, .36, w=.21, rim=CH, hub=G, style='spoke', n=8, wall='matte.fff6e8'); v.pair(-3.05, .87, .36, w=.21, rim=CH, hub=G, style='spoke', n=8, wall='matte.fff6e8')
    return v

def partybus():
    v = Vehicle('partybus'); P, N, U = 'paint.33208a', 'lamp.ff48d0.m', 'matte.8a3fd8'; s = v.shell()
    keys = [(-4.72, .52, 1.36, 1.18), (-4.64, .44, 1.40, 1.23), (0, .40, 1.40, 1.25), (2.63, .40, 1.40, 1.25)]; s.hull(keys, BOX, P, .0); sk = skin(keys, BOX)
    c = [(2.62, .40, 2.52, 1.24), (2.72, .40, 2.62, 1.25), (4.0, .42, 2.62, 1.25), (4.42, .44, 2.48, 1.22), (4.66, .48, 1.42, 1.18), (4.74, .55, 1.20, 1.10)]; s2 = v.shell('cab'); s2.hull(c, BOX, P, .03)
    s.cut += arch(3.05, .47, .30, 1.25) + arch(-2.75, .47, .30, 1.25); s2.cut += arch(3.05, .47, .30, 1.25)
    g = v.g
    # cab glass: windshield, side panes, driver behind them
    g.quad((4.69, -1.04, 1.44), (4.69, 1.04, 1.44), (4.455, 1.04, 2.40), (4.455, -1.04, 2.40), 'window.6a3a5a'); g.box((4.58, 0, 1.92), (.03, .035, 1.0), P, .008, Matrix.Rotation(-.24, 3, 'Y'))
    g.quad((4.70, -1.0, 1.46), (4.70, -.06, 1.46), (4.56, -.06, 2.02), (4.56, -1.0, 2.02), 'window.c06a4a'); g.quad((4.70, .06, 1.46), (4.70, 1.0, 1.46), (4.56, 1.0, 2.02), (4.56, .06, 2.02), 'window.c06a4a')
    for z, r, m in ((1.86, .15, 'window.f0b088'), (1.97, .12, 'window.3a2430')): g.turn((4.60 - (z - 1.8) * .22, .52, z), (1, 0, .24), [(r, 0), (r * .8, .012), (0, .02)], m, 12)
    g.box((4.665, .52, 1.60), (.02, .46, .26), 'window.efe6ff', .06, Matrix.Rotation(-.24, 3, 'Y')); g.tube([(4.70, .52 + .19 * cos(a), 1.56 + .16 * sin(a)) for a in (2 * pi * i / 12 for i in range(13))], .018, 'matte.120c1c', 5, False)
    for q in BOTH:
        g.panel(3.15, 4.28, 1.50, 2.36, q, lambda x, z: 1.245 - .06 * max(0, x - 4.0), 'window.8a4a4a', .008, 3, 3); g.panel(3.70, 3.75, 1.50, 2.36, q, lambda x, z: 1.25, P, .02, 1, 1)
        # neon stepped line, marker lamps, arches
        z = lambda x: .92 if x > 1.0 else 1.12
        strip(g, (4.45, q * 1.255, .92), (3.65, q * 1.27, .92), .024, N, 1); strip(g, (2.45, q * 1.265, .92), (1.1, q * 1.265, .92), .024, N, 2); g.tube([(1.1, q * 1.265, .92), (.85, q * 1.265, 1.14)], .024, 'lamp.ff48d0.m', 6); strip(g, (.85, q * 1.265, 1.14), (-4.6, q * 1.25, 1.14), .024, N, 6)
        for x in (2.2, .9, -.6, -1.8, -3.7): g.box((x, q * 1.262, .62), (.13, .02, .06), 'lamp.ffa030.m', .01)
        for x in (1.4, -.6, -3.6): g.tube([(x, q * 1.256, .46), (x, q * 1.256, .86)], .006, 'matte.1a1040', 4)
        for x in (3.05, -2.75): g.rings([[(x + r * cos(a), q * y, .45 + r * sin(a)) for r, y in ((.53, 1.22), (.53, 1.29), (.60, 1.29), (.60, 1.22))] for a in (radians(18 * i) for i in range(11))], 'paint.5a48c8')
        # mirrors, headlamps, tail lamps
        g.tube([(4.50, q * 1.18, 2.42), (4.78, q * 1.36, 2.46), (4.86, q * 1.40, 2.20)], .024, 'matte.241c48', 6); g.box((4.86, q * 1.40, 2.0), (.10, .20, .42), P, .03)
        g.box((4.76, q * .84, .92), (.05, .42, .20), 'lamp.fff0c0.h', .02); g.box((4.77, q * .84, .66), (.05, .26, .10), 'lamp.ffa030.m', .02); g.box((-4.73, q * 1.02, .95), (.05, .16, .46), 'lamp.ff2438.t', .02)
    for y in (-.5, 0, .5): g.box((4.36, y, 2.60), (.12, .16, .06), 'lamp.ffa030.m', .02)
    g.box((4.76, 0, .92), (.05, 1.0, .22), 'matte.1a1236', .015); g.box((4.76, 0, .58), (.16, 2.2, .16), 'paint.241868', .04); g.box((3.35, 0, 2.76), (.95, 1.1, .20), 'paint.5a48c8', .05); g.box((3.35, 0, 2.87), (.75, .85, .02), 'matte.1a1236', .005)
    # the open deck: light tiles, benches, rails, speakers
    nx, ny = 14, 4; X0, X1, Y = -4.0, 2.46, .90
    for i in range(nx):
        for j in range(ny):
            a, b = X0 + (X1 - X0) * i / nx, X0 + (X1 - X0) * (i + 1) / nx; c0, c1 = -Y + 2 * Y * j / ny, -Y + 2 * Y * (j + 1) / ny
            g.quad((a + .02, c0 + .02, 1.43), (b - .02, c0 + .02, 1.43), (b - .02, c1 - .02, 1.43), (a + .02, c1 - .02, 1.43), 'tile.18d8ff.m' if (i + j) % 2 else 'tile.ff48c8.t')
    g.box((-.95, 0, 1.40), (7.1, 2.36, .05), 'matte.1c1040', .01)
    for q in BOTH:
        for i in range(6):
            x = 1.85 - 1.06 * i; g.box((x, q * 1.03, 1.51), (1.02, .25, .15), U, .04); g.box((x, q * 1.14, 1.60), (1.02, .08, .26), U, .03)
        g.tube([(2.55, q * 1.19, 1.98), (-4.62, q * 1.19, 1.98)], .024, 'chrome.ff9ad8', 6); g.tube([(2.55, q * 1.19, 1.84), (-4.62, q * 1.19, 1.84)], .014, 'chrome.ff9ad8', 5)
        for i in range(7): x = 2.52 - 1.19 * i; g.tube([(x, q * 1.19, 1.38), (x, q * 1.19, 1.98)], .022, CH, 6); g.ball((x, q * 1.19, 2.05), .058, 'lamp.ffd890.m', 8)
        g.box((-4.28, q * .88, 1.94), (.50, .50, 1.05), 'paint.6a30b8', .04)
        for z, r in ((2.24, .13), (1.80, .19)): g.turn((-4.02, q * .88, z), (1, 0, 0), [(r, 0), (r, .02), (r * .8, .03), (r * .45, -.005), (0, .02)], 'matte.150c28', 14); g.turn((-4.02, q * .88, z), (1, 0, 0), [(r * 1.0, .02), (r * 1.0, .035), (r * .86, .035)], 'lamp.30d8ff.m', 14)
    g.tube([(-4.62, -1.19, 1.98), (-4.62, 1.19, 1.98)], .024, 'chrome.ff9ad8', 6); g.box((-4.70, 0, .58), (.14, 2.3, .16), 'paint.241868', .04)
    v.pair(3.05, 1.08, .47, w=.30, rim='chrome.c8bce8', style='holes', n=8); v.pair(-2.75, 1.08, .47, w=.30, rim='chrome.c8bce8', style='holes', n=8)
    return v

def scallops(g, x0, x1, y, z, q, d, h, cols, n):
    """a striped awning over a hatch on side q: slopes out by d and down by h, with a short hem"""
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; m = cols[i % 2]; Y = [(y, z), (y + d, z - h)]
        g.rings([[(x, q * yy, zz) for yy, zz in ((Y[0][0], Y[0][1]), (Y[1][0], Y[1][1]), (Y[1][0], Y[1][1] - .11), (Y[1][0] - .015, Y[1][1] - .11), (Y[1][0] - .015, Y[1][1] - .02), (Y[0][0], Y[0][1] - .025))] for x in (a, b)], m)
def stepvan(id, P, LOW, W, L, H, hatch, band=None):
    """a delivery truck with a serving hatch on the right (curb) side; L = (rear, bulkhead, front)"""
    v = Vehicle(id); s = v.shell(); r, b, f = L; zl = .42
    keys = [(r, zl + .04, H - .06, W - .05), (r + .07, zl, H, W), (b, zl, H, W), (b + .28, zl, H - .02, W), (b + .95, zl, 1.52, W - .03), (f - .10, zl + .02, 1.30, W - .07), (f, zl + .08, 1.18, W - .16)]
    zc = 1.02; s.hull(keys, BOX, P, .03); sk = skin(keys, BOX); g = v.g
    x0, x1, z0, z1 = hatch; s.cut.append(hole('box', ((x0 + x1) / 2, -W, (z0 + z1) / 2), (x1 - x0, 1.5, z1 - z0), 'cozy.e8a868', .005))
    low = v.shell('low'); low.hull([(x, zb - .004, zc, w + .008) for x, zb, zt, w in keys], [(0, 0), (.95, 0), (1, .03), (1, 1), (.95, 1)], LOW, 0); s.low = low
    for q in BOTH:
        if band: g.panel(r + .07, f - .10, zc, zc + .10, q, sk, band, .008, 16, 1)
        # cab door pane, windshield side
        g.panel(b + .16, b + .72, 1.36, H - .52, q, lambda x, z: W, 'window.a8623a', .012, 1, 1)
        g.tube([(b + .08, q * (W + .008), zl + .04), (b + .08, q * (W + .008), H - .34), (b + .52, q * (W + .004), H - .40)], .008, 'matte.4a3048', 4); g.box((b + .20, q * (W + .012), 1.22), (.15, .03, .035), CH, .01)
        g.box((f + .005, q * (W - .30), .92), (.06, .24, .20), 'lamp.fff0c0.h', .03); g.box((f - .02, q * (W - .14), .92), (.07, .09, .16), 'lamp.ffa030.m', .02); g.box((r - .01, q * (W - .16), .84), (.05, .15, .30), 'lamp.ff2438.t', .02)
        g.tube([(b + .92, q * W, 1.50), (b + 1.0, q * (W + .16), 1.62)], .016, CH, 5); g.box((b + 1.0, q * (W + .19), 1.72), (.08, .14, .30), CH, .03)
        for y in (.72, .45): g.box((b + .20, q * W * y, H + .01), (.09, .10, .05), 'lamp.ffa030.m', .015)
        g.box((r - .01, q * (W - .20), H - .16), (.03, .10, .06), 'lamp.ff2438.m', .01); g.quad((r - .008, q * .10, 1.45), (r - .008, q * .50, 1.45), (r - .008, q * .50, H - .42), (r - .008, q * .10, H - .42), 'window.ffcf80')
    # windshield with the driver seen through it
    at_window(g, b + .42, W + .012, 1.37, 'f6eef2', '6fd8c8', 1.0 if H > 2.5 else .80)
    glassed = windshield(g, nose(keys, BOX, .03), W * .80, 1.60, H - .16, 'window.8a4c4a')
    behind_glass(g, *glassed(.42), .42, 'f6eef2', '6fd8c8')
    g.box((f + .02, 0, .86), (.05, W * .9, .24), 'matte.2a2034', .015)
    for i in range(3): g.box((f + .045, 0, .79 + .07 * i), (.02, W * .86, .02), CH, .005)
    bumper(g, f + .05, W * 2, .52, .16, t=.16); bumper(g, r - .06, W * 2, .52, .16, t=.16); g.tube([(r - .005, 0, .62), (r - .005, 0, H - .14)], .008, 'matte.4a3048', 4)
    return v, s, g, sk

def cafecito():
    v, s, g, sk = stepvan('cafecito', 'paint.fff0d8', 'paint.18a5a8', 1.15, (-3.35, 1.55, 3.30), 2.78, (-1.75, .85, 1.30, 2.06), band='paint.ff5a4a'); W = 1.15
    s.cut += arch(2.28, .40, .28, W) + arch(-2.05, .40, .28, W); s.low.cut += arch(2.28, .40, .28, W) + arch(-2.05, .40, .28, W)
    for q in BOTH: g.text('CAFECITO', -.45, 2.43, .33, q, sk, 'matte.e01030', .95, off=.024)
    # curb side: counter, awning, lamps, the espresso bar inside
    g.box((-.45, -W - .13, 1.27), (2.75, .34, .06), 'matte.c98a4a', .015); scallops(g, -1.85, .95, W, 2.20, -1, .46, .18, ('matte.ff3f5a', 'matte.fff4e4'), 14)
    for x in (-1.5, .6): g.tube([(x, -W - .10, 1.24), (x, -W - .01, 1.02)], .02, 'matte.8a5a30', 5)
    for x in (-2.15, 1.18): g.tube([(x, -W, 2.62), (x, -W - .22, 2.64), (x, -W - .24, 2.54)], .014, 'matte.3a3048', 5); g.turn((x, -W - .24, 2.54), (0, 0, -1), [(.03, 0), (.11, .10), (.10, .10)], 'matte.4a4068', 10); g.ball((x, -W - .24, 2.45), .055, 'lamp.ffdc90.m', 8)
    y = -W + .20; g.box((-1.25, y, 1.53), (.70, .34, .44), 'chrome.e8e4f4', .03); g.box((-1.25, y - .17, 1.56), (.60, .03, .14), 'matte.2a2034', .01)
    for x in (-1.42, -1.10): g.tube([(x, y - .18, 1.50), (x, y - .27, 1.48)], .022, 'matte.1c1422', 6); g.turn((x, y - .20, 1.32), (0, 0, 1), [(.04, 0), (.05, .08), (.04, .08)], 'matte.fff6ec', 8)
    for i in range(4): g.turn((-1.47 + .14 * i, y, 1.76), (0, 0, 1), [(.05, 0), (.06, .16), (0, .16)], 'matte.fff6ec', 8)
    g.box((-.62, y, 1.46), (.22, .22, .30), 'matte.3a3048', .03); g.turn((-.62, y, 1.61), (0, 0, 1), [(.07, 0), (.12, .20), (0, .20)], 'matte.7a4a2a', 10)
    g.box((.20, y, 1.36), (.72, .32, .10), 'chrome.8a80a0', .02); g.box((.20, y + .20, 1.60), (.72, .06, .34), 'chrome.8a80a0', .02, Matrix.Rotation(.35, 3, 'X'))
    for x in (.02, .36): g.box((x, y - .02, 1.45), (.28, .20, .09), 'cozy.f0a040', .03); g.box((x, y - .02, 1.45), (.29, .21, .02), 'cozy.fff0b0', .005)
    for i in range(5): g.box((-1.5 + .5 * i, -.42, 1.95), (.30, .03, .22), ('cozy.c04848', 'cozy.f0c060', 'cozy.48a0a0')[i % 3], .01)
    # street side: a painted cup of coffee
    f = lambda x, z: (x, W + .014, z)
    g.quad(f(-.95, 1.35), f(.05, 1.35), f(.15, 1.95), f(-1.05, 1.95), 'matte.d8182c'); g.quad(f(-.98, 1.85), f(.08, 1.85), f(.10, 1.95), f(-1.0, 1.95), 'matte.5a2a1c'); g.tube([(.10 + .16 * sin(a), W + .02, 1.66 + .17 * cos(a)) for a in (pi * i / 8 for i in range(9))], .035, 'matte.d8182c', 5)
    for x in (-.72, -.45, -.18): g.tube([(x + .05 * sin(k * 1.2), W + .02, 2.02 + .045 * k) for k in range(6)], .026, 'matte.ff9a80.f', 5)
    g.box((-1.0, .15, 2.94), (.95, .95, .30), 'chrome.a89cc8', .05); g.box((-1.0, -.335, 2.95), (.70, .02, .16), 'matte.3a3050', .005); g.turn((-2.6, .4, 2.78), (0, 0, 1), [(.12, 0), (.12, .22), (.20, .24), (0, .34)], 'chrome.a89cc8', 10)
    v.pair(2.28, .97, .40, w=.26, rim='chrome.c8bce8', style='holes', n=7); v.pair(-2.05, .97, .40, w=.26, rim='chrome.c8bce8', style='holes', n=7)
    return v

def icecream():
    v, s, g, sk = stepvan('icecream', 'paint.ffe9a8', 'paint.ff8ac0', .98, (-2.45, .85, 2.42), 2.30, (-1.60, .22, 1.18, 1.82)); W = .98
    s.cut += arch(1.56, .34, .24, W) + arch(-1.45, .34, .24, W); s.low.cut += arch(1.56, .34, .24, W) + arch(-1.45, .34, .24, W)
    C = ('matte.ffffff', 'matte.5fd8e8', 'matte.ffe45a', 'matte.ff4a7a', 'matte.b07cff')
    for q in BOTH:
        for i in range(26):   # sprinkles on the lower panels
            x = -2.2 + .165 * i + .05 * sin(i * 5.1); z = .56 + .38 * abs(sin(i * 2.7)); a = i * 1.3
            if min(abs(x - 1.56), abs(x + 1.45)) < .48 and z < .84: continue
            d = Vector((cos(a), 0, sin(a))) * .05; p = Vector((x, q * (sk(x, z) + .018), z)); g.tube([p - d, p + d], .018, C[i % 5], 5)
    scallops(g, -1.70, .32, W, 1.98, -1, .36, .15, ('matte.ff6aae', 'matte.fff4dc'), 10); scallops(g, -1.70, .32, W, 1.98, 1, .12, .10, ('matte.ff6aae', 'matte.fff4dc'), 10)
    g.panel(-1.55, .18, 1.20, 1.78, 1, sk, 'matte.fff4dc', .010, 1, 1)
    for i, c in enumerate(('ff8ac0', '8fe0c8', 'fff0c0', 'a86a48')):   # the street side's picture menu: four cones
        x = -1.32 + .42 * i; g.add([(x - .09, W + .016, 1.50), (x + .09, W + .016, 1.50), (x, W + .016, 1.24)], [(0, 1, 2)], 'matte.d8964a'); g.turn((x, W + .012, 1.57), (0, 1, 0), [(.12, 0), (.10, .02), (0, .03)], 'matte.' + c, 12)
    g.box((-.70, -W - .10, 1.15), (1.95, .28, .05), 'chrome.e8e4f4', .015); y = -W + .18
    g.box((-1.0, y, 1.26), (1.0, .34, .14), 'matte.fff4f8', .03)
    for i, c in enumerate(('ff9ac8', 'fff0b8', '9a5a3a', '8fe0c8')): g.box((-1.36 + .24 * i, y, 1.33), (.20, .26, .05), 'cozy.' + c, .02)
    for x in (-.20, -.02): g.turn((x, y, 1.20), (0, 0, 1), [(.03, 0), (.07, .22), (0, .22)], 'cozy.e8a050', 8); g.ball((x, y, 1.47), .08, 'cozy.ff9ac8' if x < -.1 else 'cozy.fff0d0', 8)
    # the big cone on its plate
    c = (-.55, 0); g.turn((*c, 2.31), (0, 0, 1), [(.58, 0), (.58, .07), (.50, .10), (0, .10)], 'paint.ff8ac0', 20); g.turn((*c, 2.38), (0, 0, 1), [(.20, 0), (.41, .60), (.43, .62), (.43, .70), (.36, .70), (0, .70)], 'matte.e8a050', 18)
    for k in range(5):
        for d in (1, -1): g.tube([(c[0] + (.215 + .20 * t) * cos(a), (.215 + .20 * t) * sin(a), 2.40 + .57 * t) for t, a in ((i / 6, 2 * pi * k / 5 + d * 1.1 * i / 6) for i in range(7))], .014, 'matte.b06a28', 4)
    for ph, m in ((0, 'matte.fff0dc'), (pi, 'matte.ff86c4')):   # two soft-serve ribbons round each other
        T = [i / 54 for i in range(55)]; g.tube([(c[0] + .25 * (1 - t) ** .85 * cos(ph + 2 * pi * 2.6 * t), .25 * (1 - t) ** .85 * sin(ph + 2 * pi * 2.6 * t), 3.17 + .90 * t) for t in T], [.155 * (1 - t) ** .7 + .012 for t in T], m, 9)
    g.turn((*c, 3.0), (0, 0, 1), [(.34, 0), (.36, .10), (.25, .26), (0, .40)], 'matte.fff4e0', 16); g.box((-1.75, .1, 2.42), (.62, .80, .24), 'chrome.a89cc8', .04); g.box((-1.75, -.305, 2.43), (.46, .02, .12), 'matte.3a3050', .005)
    strip(g, (-1.1, 0, 2.30), (-.0, 0, 2.30), .01, 'lamp.ff9ad0.m', 1)
    v.pair(1.56, .83, .34, w=.22, rim='chrome.fff0f8', style='disc'); v.pair(-1.45, .83, .34, w=.22, rim='chrome.fff0f8', style='disc')
    return v
ALL = [wedge, lowrider, limo, partybus, cafecito, icecream]
