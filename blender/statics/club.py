# The club's Art Deco pieces (drafts ST1: 2b, 3a, 3c, 4a, 5-9), built in the room's own coordinates onto the old walls and furniture.
# w(x, up, z) = a point of the page's world (x right, up, z toward the camera). measures.json: outlines sampled from club.glb (measure.py).
import json, os, random
from kit import *
M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'measures.json')))
w = lambda x, up, z: Vector((x, -z, up))
GOLD, GOLD2, CHR = 'gold.ffcf62', 'gold.e79a3a', 'chrome.dcd6f4'; BULB = 'lamp.ffd27a.c'; WARM = 'lamp.ffd08a.m'
class Fr:
    """a wall's own frame: u along it, up, out toward the room"""
    def __init__(s, c, d): s.c, s.d = c, radians(d); s.u = (cos(s.d), sin(s.d)); s.n = (-s.u[1], s.u[0])
    def __call__(s, u, up, o=0.): return w(s.c[0] + s.u[0] * u + s.n[0] * o, up, s.c[1] + s.u[1] * u + s.n[1] * o)
    def normal(s): return w(s.n[0], 0, s.n[1])
def ribbon(g, F, path, wd, o0, o1, mat, close=False):
    """a flat moulding along a path in the wall's plane, mitred, from o0 to o1 out of the wall"""
    P = [Vector(p) for p in path]; n = len(P); R = []
    for i, p in enumerate(P):
        a = P[i - 1] if i or close else None; b = P[(i + 1) % n] if i < n - 1 or close else None; d = [(q - r).normalized() for q, r in ((p, a), (b, p)) if q is not None and r is not None and (q - r).length > 1e-6]
        t = (d[0] + d[-1]); t = t.normalized() if t.length > .05 else d[0]; m = Vector((-t.y, t.x)); k = wd / 2 / max(.45, abs(m.dot(Vector((-d[0].y, d[0].x))))); A, B = p + m * k, p - m * k
        R.append([F(A.x, A.y, o0), F(A.x, A.y, o1), F(B.x, B.y, o1), F(B.x, B.y, o0)])
    if close: R.append(R[0])
    g.rings(R, mat, not close)
def along(path, step, start=0.):
    out, s = [], start
    for a, b in zip(path, path[1:]):
        a, b = Vector(a), Vector(b); L = (b - a).length
        while s <= L: out.append(a.lerp(b, s / L if L else 0)); s += step
        s -= L
    return out
def bulbs(g, pts, r=.055, mat=BULB):
    for p in pts: g.ball(p, r, mat, 6)

def signwall():
    v = Vehicle('signwall'); g = v.g; W = Fr((-10.70, -1.05), -23)
    # gold screen frame, two lines, with corner blocks
    for wd, k, o in ((.13, 0, .42), (.05, .14, .38)): ribbon(g, W, [(-4.72 - k, 2.10 - k), (4.92 + k, 2.0 - k), (4.92 + k, 5.50 + k * .4), (-4.72 - k, 5.54 + k * .4)], wd, .02, o, GOLD, True)
    for u, y in ((-4.80, 2.02), (5.0, 1.92), (5.0, 5.55), (-4.80, 5.59)): g.box(W(u, y, .26), (.30, .34, .30), GOLD2, .04, Matrix.Rotation(-W.d, 3, 'Z'))
    # marquee: a gold cornice with chasing bulbs under the roof neon
    for path in M['marquee']:
        ribbon(g, W, [(u, y - .31) for u, y in path], .27, 1.30, 1.92, 'paint.3a1030'); ribbon(g, W, [(u, y - .17) for u, y in path], .06, 1.3, 2.06, GOLD); ribbon(g, W, [(u, y - .46) for u, y in path], .06, 1.3, 2.06, GOLD)
        bulbs(g, [W(p.x, p.y - .31, 1.97) for p in along(path, .36, .18)], .068)
    # the crown over the sign: gold edges round the fins
    for a, b, lo, hi in M['fins']:
        m = (a + b) / 2; ribbon(g, W, [(a + .03, lo), (a + .03, hi - .22), (m, hi + .05), (b - .03, hi - .22), (b - .03, lo)], .07, 2.6, 3.06, GOLD); g.box(W(m, (lo + hi) / 2 - .1, 3.04), (.07, .05, (hi - lo) * .62), 'lamp.ff5ac8.z', .02)
    # columns: four flutes, cap and base
    for c, d, y0, y1, wd in (((-22.58, 3.71), -16, .85, 6.6, .54), ((-19.66, 2.41), -20, .60, 7.7, .52), ((-5.53, -3.56), -20, .85, 7.6, .52), ((-2.39, -5.02), -20, .60, 7.9, .56)):
        F = Fr(c, d)
        for i in range(4): u = (i - 1.5) * wd / 3.6; g.tube([F(u, y0 + .25, .16), F(u, y1 - .3, .16)], wd / 7.0, GOLD, 8)
        for y, h, k in ((y0 + .12, .26, 1.25), (y1 - .16, .22, 1.2), (y1 + .04, .14, 1.45)): g.box(F(0, y, .14), (wd * k, .34 * k ** .5, h), GOLD2, .03, Matrix.Rotation(-F.d, 3, 'Z'))
    # the two shell doors: stepped gold surround, door arch, the shell in gold ribs
    for c, d, top, shy in (((-17.68, 2.13), -23, 8.42, 2.62), ((-3.83, -3.71), -25, 7.55, 2.48)):
        F = Fr(c, d); u0 = .16
        for k, wd, o in ((0, .15, -.12), (.20, .05, -.16)):
            S = [(1.72, .02), (1.72, top - 2.55), (1.32, top - 2.55), (1.32, top - 1.65), (.94, top - 1.65), (.94, top - .8), (.54, top - .8), (.54, top)]
            ribbon(g, F, [(u0 - a - k, y + (k if y > 1 else 0)) for a, y in S] + [(u0 + a + k, y + (k if y > 1 else 0)) for a, y in S[::-1]], wd, -.46, o, GOLD)
        arch_ = [(u0 - 1.16, .02), (u0 - 1.16, 1.45)] + [(u0 - 1.16 * cos(t), 1.45 + 1.22 * sin(t)) for t in (pi * i / 14 for i in range(1, 14))] + [(u0 + 1.16, 1.45), (u0 + 1.16, .02)]
        ribbon(g, F, arch_, .17, -.50, -.22, GOLD); ribbon(g, F, [(u0 + (a - u0) * 1.13, y * 1.045) for a, y in arch_], .05, -.5, -.20, GOLD2)
        n = 7; b = (u0 - .05, shy)
        rim = []
        for i in range(n):
            a0, a1 = radians(168 - 156 * i / n), radians(168 - 156 * (i + 1) / n); L = 2.62 + .34 * sin(pi * (i + .5) / n); cols = ('window.ff8ab4', 'window.ffb8b0', 'window.ffe8c0', 'window.ffb8b0', 'window.ff8ab4')
            for j in range(5):
                q = []
                for t in (j / 5, (j + 1) / 5):
                    a = a0 + (a1 - a0) * t; k = L * (.90 + .10 * sin(pi * t)); q.append((b[0] + k * .52 * cos(a), b[1] + k * sin(a) * .98, .30 + .10 * sin(pi * t)))
                g.add([F(b[0], b[1] + .02, .36), F(*q[0]), F(*q[1])], [(0, 1, 2)], cols[j] + '.f'); rim.append(q[0]); last = q[1]
            g.tube([F(b[0], b[1], .38), F(b[0] + L * .47 * cos(a0), b[1] + L * .89 * sin(a0), .36)], .030, GOLD, 5)
        rim.append(last); g.tube([F(*p) for p in rim], .045, GOLD, 6); g.ball(F(b[0], b[1] - .02, .40), .16, GOLD, 10)
    return v

def windows():
    v = Vehicle('windows'); g = v.g
    for W_ in M['arches']:
        F = Fr(W_['c'], W_['d']); top, bl, br = W_['top'], W_['bottom'][0], W_['bottom'][1]; u0, u1 = top[0][0], top[-1][0]; o = W_['out'] + .10; mid = (u0 + u1) / 2; pk = max(y for _, y in top)
        out = [(u0 - .10, bl), (u0 - .10, top[0][1])] + [(u + .10 * (2 * (u - u0) / (u1 - u0) - 1), y + .10) for u, y in top[1:-1]] + [(u1 + .10, top[-1][1]), (u1 + .10, br)]
        ribbon(g, F, out, .24, o - .16, o + .20, GOLD); ribbon(g, F, [(mid + (u - mid) * .94, y - .19 if y > bl + 1 else y) for u, y in out], .06, o - .1, o + .12, GOLD2)
        # fan light: a transom and rays from the middle of it, two rings
        sp = lambda u: (bl + (br - bl) * (u - u0) / (u1 - u0)) + .56 * (pk - (bl + br) / 2)
        g.tube([F(u0, sp(u0), o), F(u1, sp(u1), o)], .055, GOLD, 6); env = lambda u: max(sp(u) + .02, next((a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]) for a, b in zip(top, top[1:]) if a[0] <= u <= b[0]), top[-1][1]))
        base = (mid, sp(mid))
        for i in range(1, 12):
            a = pi * i / 12; k = 0.
            while k < 5 and u0 < base[0] - cos(a) * k < u1 and base[1] + sin(a) * k < env(base[0] - cos(a) * k) - .1: k += .05
            g.tube([F(base[0] - cos(a) * .36, base[1] + sin(a) * .36, o), F(base[0] - cos(a) * k, base[1] + sin(a) * k, o)], .026, GOLD, 5)
        g.tube([F(base[0] - .38 * cos(pi * i / 10), base[1] + .38 * sin(pi * i / 10), o + .02) for i in range(11)], .045, GOLD, 6)
        # keystone, feet
        k = W_['peak']; g.rings([[F(k + a, pk + y, oo) for a, y in ((-.13, -.20), (.13, -.20), (.24, .46), (-.24, .46))] for oo in (o - .1, o + .32)], GOLD2); g.box(F(k, pk + .52, o + .1), (.62, .40, .12), GOLD, .03, Matrix.Rotation(-F.d, 3, 'Z'))
        for u, y in ((u0 - .10, bl), (u1 + .10, br)): g.box(F(u, y - .02, o + .05), (.42, .42, .20), GOLD2, .03, Matrix.Rotation(-F.d, 3, 'Z'))
    # lit tubes on the piers become lantern sconces: gold clamps, cage lines, caps
    for c, d, y0, y1, r in M['tubes']:
        F = Fr(c, d)
        for y, h, k in ((y0, .22, 1.35), (y0 + (y1 - y0) * .33, .10, 1.2), (y0 + (y1 - y0) * .67, .10, 1.2), (y1, .22, 1.35), (y1 + .20, .10, .8), (y0 - .20, .10, .8)): g.box(F(0, y, .06), (r * 2 * k, .34, h), GOLD, .03, Matrix.Rotation(-F.d, 3, 'Z'))
        for q in BOTH: g.tube([F(q * r * 1.05, y0, .16), F(q * r * 1.05, y1, .16)], .026, GOLD, 5)
    for c, d, y, r in M['portholes']:
        F = Fr(c, d); g.rings([[F(k * cos(a), y + k * sin(a), o) for a in (2 * pi * i / 20 for i in range(20))] for k, o in ((r, .10), (r + .05, .20), (r + .16, .18), (r + .18, .06))], GOLD, False)
        for i in range(8): a = pi * i / 4; g.ball(F((r + .11) * cos(a), y + (r + .11) * sin(a), .20), .035, GOLD2, 6)
    return v

def bar():
    v = Vehicle('bar'); g = v.g; X, Z, R = 5.6, -5.2, 3.0; UP = .42; P = lambda r, a, y: w(X + r * cos(a), y + UP, Z + r * sin(a))   # (UP: the cat's plaque and the bottles stay in sight)
    ring = lambda r, y, t, m, n: [g.tube([P(r, 2 * pi * (i + j / 3) / n, y) for j in range(4)], t, m, 6) for i in range(n)]
    g.rings([[P(r, 2 * pi * i / 48, y) for i in range(48)] for r, y in ((2.4, 4.72), (2.86, 4.76), (2.91, 4.86), (2.91, 5.48), (2.7, 5.62))], 'paint.2c1a6a', False)
    ring(2.96, 4.96, .055, 'lamp.30e4ff.z', 24); ring(3.0, 5.26, .070, 'lamp.ff4ad0.z', 24); ring(2.94, 4.80, .035, GOLD, 24); ring(3.0, 5.11, .028, GOLD, 24); ring(3.02, 5.42, .035, GOLD, 24)
    # the shell roof: sixteen ribs, each a soft lit bulge
    N = 16; prof = [(1.0, 5.56), (.98, 5.74), (.86, 6.08), (.66, 6.44), (.44, 6.70), (.22, 6.86), (.06, 6.92)]; cols = ('paint.f0408c', 'paint.ff78a8', 'paint.ffcfc4', 'paint.ff78a8', 'paint.f0408c')
    for i in range(N):
        for j in range(5):
            R_ = []
            for t in (j / 5, (j + 1) / 5):
                a = 2 * pi * (i + t) / N; q = sin(pi * t); R_.append([P(R * k * (1 + .075 * q) + .10 * q, a, y + .14 * q * k) for k, y in prof])
            g.rings(R_, cols[j], False, False)
        a = 2 * pi * i / N; g.tube([P(R * k + .015, a, y + .02) for k, y in prof], .042, GOLD, 6); g.tube([P(R * (1 + .075 * sin(pi * t)) + .10 * sin(pi * t), 2 * pi * (i + t) / N, 5.54 + .02 * sin(pi * t)) for t in (j / 6 for j in range(7))], .055, GOLD, 6)
        g.ball(P(R * 1.09, 2 * pi * (i + .5) / N, 5.42), .062, BULB, 6)
    # crest: an upright scallop at the front
    b = (X, 6.25 + UP, Z + 1.24); n = 9; rim = []; C = lambda a, k, o: w(b[0] + k * cos(a), b[1] + k * sin(a), b[2] + o - .10 * k)
    for i in range(n):
        a0, a1 = radians(172 - 164 * i / n), radians(172 - 164 * (i + 1) / n); L = 1.34 + .38 * sin(pi * (i + .5) / n)
        for j in range(5):
            q = [C(a0 + (a1 - a0) * t, L * (.91 + .09 * sin(pi * t)), .10 + .12 * sin(pi * t)) for t in (j / 5, (j + 1) / 5)]; g.add([C(0, 0, .16), *q], [(0, 1, 2)], cols[j] + '.f'); rim.append(q[0]); last = q[1]
        g.tube([C(0, 0, .18), C(a0, L * .90, .13)], .035, GOLD, 5)
    rim.append(last); g.tube(rim, .06, GOLD, 6); g.ball(C(0, 0, .16), .22, GOLD, 10); g.add([C(a, k, -.02) for a, k in [(radians(172 - 164 * i / 18), 1.27 + .38 * sin(pi * i / 18)) for i in range(19)]] + [C(0, 0, .0)], [tuple(range(20))], 'paint.a03a78')
    # twisted gold columns from the counter to the canopy
    for x in (3.92, 7.80):
        for ph in (0, pi): g.tube([w(x + .10 * cos(ph + 9.0 * t), 1.95 + 3.3 * t, -4.72 + .10 * sin(ph + 9.0 * t)) for t in (i / 26 for i in range(27))], .058, GOLD, 6)
        for y, r in ((1.97, .20), (5.15, .22)): g.turn(w(x, y, -4.72), (0, 0, 1), [(0, -.05), (r, -.05), (r, .06), (r * .7, .10), (0, .10)], GOLD2, 12)
    # counter: gold rim, fluted front, amber mosaic top
    f = [(-3.35, -.52), (-3.0, -.10), (-2.6, .18), (-2.2, .36), (-1.8, .46), (-1.4, .575), (-1.0, .64), (-.5, .685), (0, .70), (.5, .685), (1.0, .64), (1.4, .565), (1.8, .46), (2.2, .36), (2.6, .18), (3.0, -.10), (3.35, -.53)]
    E = lambda q, y, o=0.: w(5.87 + q[0], y, -4.89 + q[1] + o); g.tube([E(q, 1.93, .02) for q in f], .055, GOLD, 6); g.tube([E(q, 1.72, .015) for q in f], .028, GOLD, 5); g.tube([E(q, 1.0, .03) for q in f], .040, GOLD, 5)
    for p in along([(a, b) for a, b in f], .155, .1): g.tube([w(5.87 + p.x, 1.02, -4.89 + p.y + .03), w(5.87 + p.x, 1.70, -4.89 + p.y + .03)], .022, GOLD2, 4)
    T = along([(a, b) for a, b in f], .17); rnd = random.Random(3)
    for a, c in zip(T, T[1:]):
        for r in range(2): z0, z1 = -.03 - .17 * r, -.18 - .17 * r; g.quad(w(5.87 + a.x + .01, 1.945, -4.89 + a.y + z0), w(5.87 + c.x - .01, 1.945, -4.89 + c.y + z0), w(5.87 + c.x - .01, 1.945, -4.89 + c.y + z1), w(5.87 + a.x + .01, 1.945, -4.89 + a.y + z1), 'window.' + rnd.choice(('ffd9a0', 'ffb870', 'f29a58', 'ffe8c4')))
    # bottles in every color on the three shelves
    for s, y in enumerate((1.90, 2.55, 3.19)):
        for i in range(15):
            c = ('ff5ac0', '38dcff', 'ffb040', '8f6bff', '58e890', 'ff6a50')[(i * 5 + s * 2) % 6]; h = .34 + .10 * rnd.random(); g.turn(w(4.46 + i * .158, y, -4.66), (0, 0, 1), [(0, 0), (.050, 0), (.050, h * .55), (.020, h * .72), (.020, h), (0, h)], 'window.' + c, 7)
    return v

def lights():
    v = Vehicle('lights'); g = v.g
    for (cx, cz, h), heads in (((-16.68, 9.62, 3.24), ((-17.24, 10.11, 2.84), (-16.64, 9.87, 2.84), (-16.03, 9.75, 2.84))), ((-1.42, 2.28, 3.09), ((-2.02, 2.54, 2.70), (-1.45, 2.60, 2.70), (-.82, 2.60, 2.70)))):
        A = Matrix.Rotation(radians(12), 3, 'Z'); g.box(w(cx, .06, cz), (1.05, .72, .12), 'paint.4a3a78', .03, A); g.box(w(cx, .15, cz), (.72, .50, .06), CHR, .02, A); c4 = [(-.19, -.17), (.19, -.17), (.19, .17), (-.19, .17)]
        P = lambda k, y: w(cx + c4[k][0], y, cz + c4[k][1])
        for k in range(4):
            g.tube([P(k, .14), P(k, h - .12)], .036, CHR, 7)
            for i in range(6): y0, y1 = .2 + i * (h - .4) / 6, .2 + (i + 1) * (h - .4) / 6; a, b = (k, (k + 1) % 4) if i % 2 else ((k + 1) % 4, k); g.tube([P(a, y0), P(b, y1)], .020, CHR, 5)
        g.tube([w(heads[0][0] - .32, h - .02, heads[0][1] - .16), w(heads[2][0] + .32, h - .02, heads[2][1] - .16)], .048, CHR, 8)
        for q in (0, 2): g.ball(w(heads[q][0] + (.34 if q else -.34), h - .02, heads[q][1] - .16), .075, GOLD, 8)
        for i, (x, z, y) in enumerate(heads):
            ax = w(0.06 * (i - 1), -.62, .78).normalized(); c = w(x, y, z); col = '30e4ff' if i == 0 else 'ff5ad8'
            g.turn(c, ax, [(0, -.30), (.13, -.28), (.20, -.10), (.215, .16), (.25, .17), (.25, .24), (.215, .24)], 'paint.2a2040', 14, False); g.turn(c, ax, [(.255, .15), (.27, .15), (.27, .26), (.21, .26)], GOLD, 14, False); g.turn(c, ax, [(.215, .20), (.12, .25), (0, .26)], f'lamp.{col}.m', 14)
            for q in BOTH: g.tube([c + Vector((q * .24, 0, 0)), c + Vector((q * .24, .02, .24)), w(x, h - .02, z - .16)], .024, GOLD, 5)
    # globes: gold collars; pillars: tube sconces in gold cages
    S = Fr((0, 0), -23)
    for x, z, y in M['globes']:
        g.turn(w(x, y - .02, z), (0, 0, 1), [(0, -.12), (.20, -.12), (.17, -.04), (.24, .0), (.20, .07), (.10, .07)], GOLD, 12)
    for x, z, y in M['sconces']:
        F = Fr((x, z), -23)
        for u in (-.295, -.22, -.145): g.tube([F(u, y - .30, 0), F(u, y + .30, 0)], .034, 'lamp.ffd694.z', 6)
        for yy in (-.34, 0, .34): g.box(F(-.22, y + yy, .0), (.30, .13, .06), GOLD, .015, Matrix.Rotation(-F.d, 3, 'Z'))
    return v

def stage():
    v = Vehicle('stage'); g = v.g; B = Fr((-10.21, .25), -19)
    # gold noses on the four steps, footlights
    for i, (L, R, u, o, y) in enumerate(((4.95, 1.89, 0, 0, .15), (4.81, 1.745, .02, -.055, .27), (4.67, 1.605, .035, -.10, .39), (4.53, 1.465, .055, -.155, .515))):
        a = L - R; p = [(-a + R * cos(t), R * sin(t)) for t in (radians(200 - 110 * k / 12) for k in range(13))] + [(a + R * cos(t), R * sin(t)) for t in (radians(90 - 110 * k / 12) for k in range(13))]; p = [(u + x, o + z) for x, z in p]
        g.tube([B(x, y, z + .01) for x, z in p], .026 if i % 2 else .034, GOLD, 5)
        if i == 0:
            for q in along(p, .92, .5): g.box(B(q.x, .075, q.y + .02), (.15, .07, .075), 'lamp.ffc060.m', .015, Matrix.Rotation(-B.d, 3, 'Z'))
    # console: rounded gold edges, speaker rings, the equalizer
    D = Fr((-11.09, .36), -20); a, b0, b1, y0, y1 = 2.33, -.86, .885, .52, 1.665
    for y in (y0, y1): g.tube([D(-a, y, b1), D(a, y, b1)], .042, GOLD, 7); [g.tube([D(q * a, y, b0), D(q * a, y, b1)], .042, GOLD, 7) for q in BOTH]
    for q in BOTH:
        for o in (b0, b1): g.tube([D(q * a, y0, o), D(q * a, y1, o)], .042, GOLD, 7)
        for y in (y0, y1): g.ball(D(q * a, y, b1), .07, GOLD2, 8)
        for r in (.27, .20): g.tube([D(q * 1.84 + r * cos(t), 1.08 + r * sin(t), b1 + .03) for t in (2 * pi * k / 16 for k in range(17))], .022, GOLD, 5, False)
    ribbon(g, D, [(-1.46, .68), (1.46, .68), (1.46, 1.50), (-1.46, 1.50)], .07, b1 - .02, b1 + .07, GOLD, True); g.quad(D(-1.43, .70, b1 + .02), D(1.43, .70, b1 + .02), D(1.43, 1.48, b1 + .02), D(-1.43, 1.48, b1 + .02), 'matte.0c0a1c')
    E_ = ('2ce8ff', '2ce8ff', '5ab8ff', 'a88cff', 'ff6ad8', 'ff4a9a', 'ff8a50', 'ffc860')
    for c in range(18):
        for r in range(8): x = -1.38 + .1535 * c; y = .735 + .091 * r; g.quad(D(x, y, b1 + .03), D(x + .118, y, b1 + .03), D(x + .118, y + .068, b1 + .03), D(x, y + .068, b1 + .03), f'eq.{E_[r]}.e{r}')
    # jukebox: a ruby hoop with chrome bands and a sunburst over the old cabinet
    for part in M['jukebox']: J = Fr(part['c'], part['d']); u0, r, ys, y0_, o = part['u'], part['r'], part['spring'], part['y0'], part['out']
    hoop = [(u0 - r, y0_), (u0 - r, ys)] + [(u0 - r * cos(t), ys + r * 1.02 * sin(t)) for t in (pi * i / 14 for i in range(1, 14))] + [(u0 + r, ys), (u0 + r, y0_)]
    ribbon(g, J, hoop, .17, o - .20, o + .06, 'paint.c01848'); ribbon(g, J, [(u0 + (x - u0) * 1.10, ys + (y - ys) * 1.09 if y > ys else y) for x, y in hoop], .045, o - .2, o + .08, GOLD); ribbon(g, J, [(u0 + (x - u0) * .88, ys + (y - ys) * .88 if y > ys else y) for x, y in hoop], .035, o - .1, o + .08, GOLD)
    g.quad(J(u0 - .50, y0_ + .10, o - .12), J(u0 + .50, y0_ + .10, o - .12), J(u0 + .50, y0_ + .86, o - .12), J(u0 - .50, y0_ + .86, o - .12), 'paint.0d6a68'); ribbon(g, J, [(u0 - .50, y0_ + .10), (u0 + .50, y0_ + .10), (u0 + .50, y0_ + .86), (u0 - .50, y0_ + .86)], .05, o - .13, o - .06, GOLD, True)   # the sunrise grille
    for i in range(9): t = pi * i / 8; k = min(.47 / max(.05, abs(cos(t))), .70 / max(.05, sin(t)), .66); g.tube([J(u0 + .12 * cos(t), y0_ + .13 + .12 * sin(t), o - .09), J(u0 + k * cos(t), y0_ + .13 + k * sin(t), o - .09)], .018, GOLD, 4)
    g.tube([J(u0 + .15 * cos(pi * i / 8), y0_ + .13 + .15 * sin(pi * i / 8), o - .08) for i in range(9)], .032, GOLD, 5)
    for q in BOTH:
        for y in (y0_ + .06, (y0_ + ys) / 2, ys): g.box(J(u0 + q * r, y, o - .04), (.25, .30, .075), CHR, .02, Matrix.Rotation(-J.d, 3, 'Z'))
    return v

def floors():
    v = Vehicle('floors'); g = v.g; C = [Vector(p) for p in ((-15.56, 3.91), (-11.53, 13.41), (-.10, 9.31), (-5.27, .56))]; mid = sum(C, Vector((0, 0))) / 4
    off = lambda k: [c + (c - mid).normalized() * k * 1.35 for c in C]; at = lambda p, y: w(p.x, y, p.y)
    for k, m, r in ((.10, GOLD, .050), (.36, GOLD, .038)): O = off(k); [g.tube([at(O[i], .035), at(O[(i + 1) % 4], .035)], r, m, 6) for i in range(4)]
    O, I = off(.36), off(.10); L = off(.0)
    for i in range(4):
        g.quad(at(O[i], .022), at(O[(i + 1) % 4], .022), at(I[(i + 1) % 4], .022), at(I[i], .022), 'paint.1c1040'); m = off(.23); bulbs(g, [at(q, .055) for q in along([m[i], m[(i + 1) % 4]], .56, .34)], .050)
        a, b = off(.03)[i], off(.03)[(i + 1) % 4]; n = 10; [g.tube([at(a.lerp(b, j / n), .03), at(a.lerp(b, (j + 1) / n), .03)], .022, 'lamp.30e4ff.z', 5) for j in range(n)]
        c = off(.40)[i]; d0, d1 = (C[i - 1] - C[i]).normalized(), (C[(i + 1) % 4] - C[i]).normalized()   # a fan in each corner
        fan = [c + (d0.lerp(d1, t)).normalized() * .82 for t in (j / 6 for j in range(7))]; g.add([at(c, .062)] + [at(p, .062) for p in fan], [tuple(range(8))], GOLD2 + '.f'); [g.tube([at(c, .075), at(p, .075)], .020, GOLD, 4) for p in fan]; g.tube([at(p, .075) for p in fan], .030, GOLD, 5)
    return v

def mushroom(g, x, y, z, s=1.):   # the small battery lamps restaurants put on tables, dim and warm
    g.turn(w(x, y, z), (0, 0, 1), [(0, 0), (.085 * s, 0), (.085 * s, .02), (.018, .035), (.018, .20 * s), (0, .20 * s)], GOLD, 10); g.turn(w(x, y + .19 * s, z), (0, 0, 1), [(.105 * s, 0), (.10 * s, .05 * s), (.065 * s, .10 * s), (0, .12 * s)], 'lamp.ffc880.l', 12)
def lounge():
    v = Vehicle('lounge'); g = v.g
    for x, z, r, y0, y1, a0, a1 in ((13.66, .30, 1.95, .06, .955, 157, 383), (21.29, 4.50, 1.92, .35, 1.25, 157, 383), (11.18, -5.27, .87, .97, 1.865, 157, 383)):
        for y, k, t in ((y0, 1.0, .055), (y0 + .10, .995, .025), (y1, 1.0, .030)): g.tube([w(x + r * k * cos(radians(a0 + (a1 - a0) * i / 30)), y, z + r * k * sin(radians(a0 + (a1 - a0) * i / 30))) for i in range(31)], t, GOLD, 6)
        n = max(9, int(r * 11))   # channel seams with a small button on each
        for i in range(1, n): a = radians(a0 + (a1 - a0) * i / n); g.tube([w(x + r * 1.006 * cos(a), y0 + .1, z + r * 1.006 * sin(a)), w(x + r * 1.006 * cos(a), y1 - .02, z + r * 1.006 * sin(a))], .012, 'matte.5a0c30', 4)
    for x, z, y, s in M['lamps']: mushroom(g, x, y, z, s)
    return v

def streetfront():
    v = Vehicle('streetfront'); g = v.g
    for c, d, L in M['rails']:
        F = Fr(c, d); n = max(3, round((L - .75) / .66)); a = L / 2 - .37; s = 2 * a / n; o = .10
        g.quad(F(-a, .94, o - .02), F(a, .94, o - .02), F(a, 1.52, o - .02), F(-a, 1.52, o - .02), 'paint.24104a')
        for y, r in ((.92, .035), (1.54, .045)): g.tube([F(-a, y, o), F(a, y, o)], r, GOLD, 6)
        for i in range(n + 1): g.tube([F(-a + s * i, .92, o), F(-a + s * i, 1.54, o)], .026, GOLD, 5)
        for i in range(n):
            u = -a + s * (i + .5)
            for k in range(9): t = pi * (k + .0) / 8; e = min(s * .46 / max(.05, abs(cos(t))), .55 / max(.05, sin(t)), .54); g.tube([F(u + .07 * cos(t), .955 + .07 * sin(t), o + .01), F(u + e * cos(t), .955 + e * sin(t), o + .01)], .014, GOLD, 4)
            g.tube([F(u + .10 * cos(pi * k / 8), .955 + .10 * sin(pi * k / 8), o + .015) for k in range(9)], .024, GOLD, 5)
    for x, z, y in M['street_lamps']:
        for yy, r in ((y - .04, .17), (y * .55, .085), (.10, .16)): g.turn(w(x, yy, z), (0, 0, 1), [(0, -.05), (r, -.05), (r * 1.15, 0), (r, .05), (0, .05)], GOLD, 10)
    return v
ALL = [signwall, windows, bar, lights, stage, floors, lounge, streetfront]
