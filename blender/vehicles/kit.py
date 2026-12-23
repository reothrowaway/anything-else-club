# The club vehicles' building kit (Blender 5.2, headless). x = forward, y = left, z = up, metres, wheels on z = 0.
# Material names carry the look for the page (club/3d-vehicles.js): <kind>.<hex>[.<tag>]
#   matte, paint, chrome, glass (see-through), window (lit pane), lamp (glows; tag h head, t tail, m marker, r / b police, u underglow, a amber)
import bpy, bmesh, math
from mathutils import Vector, Matrix
from math import sin, cos, pi, radians

def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def material(name):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); kind, hx = name.split('.')[:2]
    rgb = [lin(int(hx[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    m.diffuse_color = (*rgb, .35 if kind == 'glass' else 1); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Metallic'].default_value = 1 if kind in ('chrome', 'gold') else 0
    b.inputs['Roughness'].default_value = {'chrome': .12, 'gold': .2, 'paint': .22, 'glass': .05}.get(kind, .7)
    if kind in ('lamp', 'window', 'tile'): b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = 3 if kind == 'lamp' else .8
    if kind == 'glass': b.inputs['Alpha'].default_value = .3
    return m

FONT = {k: v.split() for k, v in {
 'A': '01110 10001 10001 11111 10001 10001 10001', 'B': '11110 10001 10001 11110 10001 10001 11110', 'C': '01111 10000 10000 10000 10000 10000 01111',
 'D': '11110 10001 10001 10001 10001 10001 11110', 'E': '11111 10000 10000 11110 10000 10000 11111', 'F': '11111 10000 10000 11110 10000 10000 10000',
 'I': '111 010 010 010 010 010 111', 'L': '10000 10000 10000 10000 10000 10000 11111', 'O': '01110 10001 10001 10001 10001 10001 01110',
 'P': '11110 10001 10001 11110 10000 10000 10000', 'R': '11110 10001 10001 11110 10100 10010 10001', 'S': '01111 10000 10000 01110 00001 00001 11110',
 'T': '11111 00100 00100 00100 00100 00100 00100', 'V': '10001 10001 10001 10001 10001 01010 00100', 'X': '10001 10001 01010 00100 01010 10001 10001', ' ': '000 ' * 7}.items()}

class Geo:
    """faces with a material name each; everything a vehicle is made of ends up in one of these per moving part"""
    def __init__(s, name): s.name, s.v, s.f, s.m, s.at, s.props, s.smooth, s.lamps = name, [], [], [], Vector((0, 0, 0)), {}, 35, []
    def add(s, vs, fs, mat):
        n = len(s.v); s.v += [Vector(p) for p in vs]
        if isinstance(mat, str) and mat.startswith('lamp.') and vs:   # the page puts a glow and a streak on the wet road at each
            q = s.v[n:]; lo, hi = [min(p[i] for p in q) for i in range(3)], [max(p[i] for p in q) for i in range(3)]
            s.lamps.append([round((a + b) / 2, 3) for a, b in zip(lo, hi)] + [round(max(b - a for a, b in zip(lo, hi)), 3), mat.split('.')[1], mat.split('.')[2]])
        for i, f in enumerate(fs): s.f.append([n + k for k in f]); s.m.append(mat(i) if callable(mat) else mat)
        return s
    # flat pieces lying on a body carry the tag f: they get no outline of their own
    def quad(s, a, b, c, d, mat): return s.add([a, b, c, d], [(0, 1, 2, 3)], mat + '.f' if mat.count('.') == 1 and mat[:5] != 'glass' else mat)
    # closed skin through sections (each a ring of points, same count); mat may be a function of (section, ring index)
    def rings(s, R, mat, caps=True, close=True):
        n, vs, fs, ms = len(R[0]), [p for r in R for p in r], [], []
        for i in range(len(R) - 1):
            for j in range(n if close else n - 1):
                k = (j + 1) % n; fs.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j)); ms.append(mat(i, j) if callable(mat) else mat)
        if caps:
            e = (len(R) - 1) * n
            fs += [tuple(range(n))[::-1], tuple(range(e, e + n))]; ms += [mat(0, -1) if callable(mat) else mat, mat(len(R) - 2, -1) if callable(mat) else mat]
        return s.add(vs, fs, mat if isinstance(mat, str) else lambda i: ms[i])
    # a car body: keys (x, z bottom, z top, half width); sec = half section (share of width, share of height), bottom to top
    def hull(s, keys, sec, mat, crown=.03):
        R = []
        for x, zb, zt, w in keys:
            h = zt - zb; half = [(w * a, zb + h * b) for a, b in sec]
            R.append([(x, y, z) for y, z in half] + [(x, 0, zt + crown)] + [(x, -y, z) for y, z in half[::-1]] + [(x, 0, zb)])
        return s.rings(R, mat)
    def box(s, c, d, mat, b=.02, rot=None, taper=1.):
        x, y, z = (k / 2 for k in d); b = min(b, x * .9, y * .9, z * .9); R = []
        for px, k in ((-x, b), (-x + b, 0), (x - b, 0), (x, b)):
            t = taper if px > 0 else 1.; Y, Z = (y - k) * t, (z - k) * t
            R.append([(px, -Y + b * (k == 0), -Z), (px, Y - b * (k == 0), -Z), (px, Y, -Z + b * (k == 0)), (px, Y, Z - b * (k == 0)), (px, Y - b * (k == 0), Z), (px, -Y + b * (k == 0), Z), (px, -Y, Z - b * (k == 0)), (px, -Y, -Z + b * (k == 0))])
        M = (rot or Matrix()).to_4x4(); C = Vector(c)
        return s.rings([[M @ Vector(p) + C for p in r] for r in R], mat)
    # side outline in x, z pulled across y0..y1
    def prism(s, pts, y0, y1, mat): return s.rings([[(x, y, z) for x, z in pts] for y in (y0, y1)], mat)
    def tube(s, path, r, mat, n=8, caps=True):
        P = [Vector(p) for p in path]; R = []; rs = r if isinstance(r, (list, tuple)) else [r] * len(P)
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.cross(Vector((0, 0, 1)));
            if u.length < .1: u = t.cross(Vector((0, 1, 0)))
            u.normalize(); w = t.cross(u); R.append([p + (u * cos(a) + w * sin(a)) * rs[i] for a in (2 * pi * k / n for k in range(n))])
        return s.rings(R, mat, caps)
    # turned about an axis: prof (radius, along)
    def turn(s, c, axis, prof, mat, n=16, caps=True):
        A = Vector(axis).normalized(); u = A.orthogonal().normalized(); w = A.cross(u); C = Vector(c)
        return s.rings([[C + A * h + (u * cos(a) + w * sin(a)) * max(r, .0005) for a in (2 * pi * k / n for k in range(n))] for r, h in prof], mat, caps)
    def ball(s, c, r, mat, n=10, sq=(1, 1, 1)):
        g = Geo(''); g.turn((0, 0, 0), (0, 0, 1), [(sin(pi * i / 6), -cos(pi * i / 6)) for i in range(7)], mat, n)
        g.lamps = []
        return s.add([(c[0] + p.x * r * sq[0], c[1] + p.y * r * sq[1], c[2] + p.z * r * sq[2]) for p in g.v], g.f, mat)
    # a painted panel that follows a hull's side: y(x, z) from skin()
    def panel(s, x0, x1, z0, z1, q, y, mat, off=.010, nx=6, nz=6):
        P = lambda i, j: (x0 + (x1 - x0) * i / nx, q * (y(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz) + off), z0 + (z1 - z0) * j / nz)
        for i in range(nx):
            for j in range(nz): s.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), mat)
        return s
    # block capitals on the side (side 1 = left, -1 = right), centred at x, z; y(x) = the panel's distance from the middle
    def text(s, t, x, z, h, side, y, mat, bold=.45, off=.022):
        px = h / 7; w = sum(len(FONT[c][0]) + 1 for c in t) - 1; cx = -w / 2
        for c in t:
            rows = FONT[c]
            for r, row in enumerate(rows):
                k = 0
                while k < len(row):
                    if row[k] == '0': k += 1; continue
                    e = k
                    while e < len(row) and row[e] == '1': e += 1
                    a, b = (cx + k - bold / 2) * px, (cx + e + bold / 2) * px; z1, z0 = z + (3.5 - r) * px, z + (2.5 - r) * px; q = -side; Y = lambda u, w: side * ((y(u, w) if callable(y) else y) + off)
                    p = [(x + q * u, Y(x + q * u, w), w) for u, w in ((a, z0), (b, z0), (b, z1), (a, z1))]; s.quad(*(p), mat); k = e
            cx += len(rows[0]) + 1
        return s
    def object(s, col):
        me = bpy.data.meshes.new(s.name); me.from_pydata([p - s.at for p in s.v], [], s.f); names = list(dict.fromkeys(s.m))
        for n in names: me.materials.append(material(n))
        for p, m in zip(me.polygons, s.m): p.material_index = names.index(m)
        b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0002)
        # outward faces per closed piece; open pieces (letters, panes) are drawn two-sided by the page
        bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
        me.shade_smooth(); me.set_sharp_from_angle(angle=radians(s.smooth))
        o = bpy.data.objects.new(s.name, me); o.location = s.at; col.objects.link(o)
        for k, v in s.props.items(): o[k] = v
        return o

class Vehicle:
    def __init__(s, id): s.id = id; s.g = Geo(id + '.body'); s.parts = [s.g]; s.cuts = []; s.hulls = []
    def part(s, name): g = Geo(f'{s.id}.{name}'); s.parts.append(g); return g
    # a painted shell that gets holes: cut with boxes / cylinders (a Geo each; its material lines the hole)
    def shell(s, name='shell'): g = Geo(f'{s.id}.{name}'); g.cut = []; s.hulls.append(g); return g
    def wheel(s, x, y, r, w=.2, rim='chrome.d8d8f0', hub='chrome.ffffff', tire='matte.17131f', wall=None, style='disc', n=5, spin=1, z=None):
        g = s.part(f'wheel{len(s.parts)}'); g.at = Vector((x, y, r if z is None else z)); g.props = {'r': r}; c = g.at; q = 1 if y >= 0 else -1; k = .66 * r; A = (0, q, 0)
        g.turn(c, A, [(k, -w / 2), (r * .95, -w / 2), (r, -w * .32), (r, w * .32), (r * .95, w / 2), (k, w / 2)], tire, 22, False)
        if wall: g.turn(c, A, [(k, w / 2 + .004), (r * .88, w / 2 + .006), (r * .88, w / 2), (k, w / 2)], wall, 22, False)
        if style == 'wire':
            g.turn(c, A, [(k, w * .3), (k, w / 2 + .012), (k * .86, w / 2 + .012), (k * .86, w * .3)], rim, 22, False); g.turn(c, A, [(k * 1.02, w * .1), (0, w * .1)], 'matte.1d1626', 22)
            for i in range(n):
                a = 2 * pi * i / n; d = Vector((cos(a), 0, sin(a))); g.tube([c + d * .07 * r / .33 + Vector((0, q * w * .52, 0)), c + d * k * .9 + Vector((0, q * w * .36, 0))], .011, rim, 4)
        else:
            g.turn(c, A, [(k, w * .2), (k, w / 2 + .01), (k * .88, w / 2 + .01), (k * .80, w * .34), (0, w * .34)], rim, 22)
            if style == 'disc': g.turn(c, A, [(k * .72, w * .3), (k * .66, w * .5), (k * .3, w * .62), (0, w * .64)], rim, 18)
            for i in range(n if style != 'disc' else 0):   # holes or spokes, so the wheel is seen turning
                a = 2 * pi * i / n; d = Vector((cos(a), 0, sin(a)))
                if style == 'holes': g.turn(c + d * k * .56 + Vector((0, q * w * .34, 0)), A, [(k * .19, 0), (k * .19, .012), (0, .012)], 'matte.1d1626', 8)
                else: g.box(c + d * k * .5 + Vector((0, q * w * .42, 0)), (k * .82, .035, k * .26), rim, .01, Matrix.Rotation(-a, 3, 'Y'))
        g.turn(c, A, [(k * .24, w * .3), (k * .24, w * .56), (k * .14, w * .66), (0, w * .67)], hub, 12)
        return g
    def pair(s, x, y, r, **k): s.wheel(x, y, r, **k); s.wheel(x, -y, r, **k)
    # simple generic people: seat = hip point; hands = where they hold; feet = where they stand
    def person(s, seat, shirt, skin='matte.c98a62', hair='matte.2b1a24', legs='matte.3a3560', hands=None, feet=None, hat=None, helmet=None, k=1., yaw=0, cab=False, sleeve=None, shoe='matte.efe6f2', shades=False):
        g = Geo('p'); O = Vector((0, 0, 0)); f = lambda x, y, z: Vector((x, y, z)) * k
        g.rings([[f(x + a * cos(t), b * sin(t), z) for t in (2 * pi * i / 10 for i in range(10))] for x, a, b, z in ((0, .11, .15, 0), (0, .12, .16, .12), (.01, .13, .19, .36), (.01, .11, .20, .47), (.01, .06, .10, .53))], shirt)
        g.tube([f(.01, 0, .50), f(.02, 0, .60)], .05 * k, skin); g.ball(f(.035, 0, .70), .115 * k, skin, 10, (1, .88, 1.12))
        if helmet: g.ball(f(.02, 0, .735), .155 * k, helmet, 12, (1.08, .95, 1)); g.box(f(.135, 0, .70), (.06 * k, .20 * k, .10 * k), 'chrome.5a4a80', .02 * k)
        else:
            g.ball(f(.005, 0, .74), .122 * k, hair, 10, (1, .95, 1))
            if hat: g.turn(f(.01, 0, .775), (0, 0, 1), [(.20 * k, 0), (.20 * k, .02 * k), (.115 * k, .025 * k), (.10 * k, .12 * k), (0, .13 * k)], hat, 14)
            if shades: g.box(f(.13, 0, .72), (.05 * k, .19 * k, .045 * k), 'matte.120d1a', .01 * k)
        M = Matrix.Rotation(yaw, 3, 'Z'); P = Vector(seat); inv = M.transposed()
        for i, y in enumerate((.19, -.19)):
            h = inv @ (Vector(hands[i]) - P) if hands else f(.30, y * 1.0, .12); a = f(.01, y, .44); e = (a + h) / 2 + f(-.03, y * .5, -.10)
            g.tube([a, e], .05 * k, sleeve or shirt, 7); g.tube([e, h], .038 * k, skin, 7); g.ball(h, .045 * k, skin, 7)
            t = inv @ (Vector(feet[i]) - P) if feet else f(.42, y * .6, -.42); n = (f(0, y * .5, .02) + t) / 2 + f(.16, 0, .14)
            g.tube([f(0, y * .5, .03), n], .075 * k, legs, 7); g.tube([n, t], .055 * k, legs, 7); g.box(t + f(.05, 0, -.01), (.22 * k, .09 * k, .08 * k), shoe, .02)
        s.g.add([M @ p + P for p in g.v], g.f, lambda i: g.m[i].replace('matte.', 'cozy.') if cab else g.m[i]); return s
    def build(s):
        col = bpy.data.collections.new(s.id); bpy.context.scene.collection.children.link(col); root = bpy.data.objects.new(s.id, None); col.objects.link(root)
        for h in s.hulls:
            o = h.object(col)
            for i, c in enumerate(h.cut):
                k = c.object(col)
                for m in k.data.materials:
                    if m.name not in o.data.materials: o.data.materials.append(m)
                b = o.modifiers.new('cut', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.object = k
                if hasattr(b, 'material_mode'): b.material_mode = 'TRANSFER'
                bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(k)
            q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.remove_doubles(q, verts=q.verts, dist=.003); bmesh.ops.dissolve_degenerate(q, edges=q.edges, dist=.003); bmesh.ops.dissolve_limit(q, angle_limit=.012, use_dissolve_boundaries=False, verts=q.verts, edges=q.edges, delimit={'MATERIAL'}); bmesh.ops.triangulate(q, faces=q.faces, ngon_method='BEAUTY'); q.to_mesh(o.data); q.free()
            o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=radians(h.smooth)); o.parent = root
        for g in s.parts:
            if g.f: g.object(col).parent = root
        import json; root['lamps'] = json.dumps([l for g in s.parts + s.hulls for l in g.lamps]); bpy.context.view_layer.update()
        return root

def skin(keys, sec):
    """half width of a hull's side at (x, z)"""
    K = sorted(keys)
    def y(x, z):
        x = min(max(x, K[0][0]), K[-1][0])
        for a, b in zip(K, K[1:]):
            if a[0] <= x <= b[0]: break
        t = (x - a[0]) / ((b[0] - a[0]) or 1); zb, zt, w = (a[i] + (b[i] - a[i]) * t for i in (1, 2, 3)); h = (z - zb) / (zt - zb); S = [q for q in sec if q[0] > .5]
        if h <= S[0][1]: return w * S[0][0]
        for (u, p), (v, q) in zip(S, S[1:]):
            if p <= h <= q: return w * (u + (v - u) * (h - p) / ((q - p) or 1))
        return w * S[-1][0]
    return y

def behind_glass(g, a, c, y, shirt, hat, skin='f0b088'):
    """a driver painted on a windshield that runs from a (x, z) up to c: shirt, face, cap and the wheel's rim, all in the glass's plane"""
    t = Vector((c[0] - a[0], 0, c[1] - a[1])).normalized(); n = Vector((t.z, 0, -t.x)); P = lambda u, w, o: Vector((a[0], y + w, a[1])) + t * u + n * o
    g.quad(P(.03, -.22, .012), P(.03, .22, .012), P(.27, .13, .012), P(.27, -.13, .012), 'window.' + shirt)
    for (ce, r, m, o) in ((.36, .095, skin, .016),): g.add([P(ce + r * 1.1 * sin(k * pi / 5), r * cos(k * pi / 5), o) for k in range(10)], [tuple(range(10))], f'window.{m}.f')
    g.quad(P(.40, -.105, .02), P(.40, .105, .02), P(.49, .085, .02), P(.49, -.085, .02), 'window.' + hat)
    g.tube([P(.10 + .12 * sin(k * pi / 6), .16 * cos(k * pi / 6), .02) for k in range(7)], .012, 'matte.1c1424', 4)

def nose(keys, sec, crown):
    """x of a hull's front face at (y, z): where its sloping top comes down to that height"""
    K = sorted(keys); S = [q for q in sec if q[1] > .4][::-1]
    def top(x, y):
        for a, b in zip(K, K[1:]):
            if a[0] <= x <= b[0]: break
        t = (x - a[0]) / ((b[0] - a[0]) or 1); zb, zt, w = (a[i] + (b[i] - a[i]) * t for i in (1, 2, 3)); u = abs(y) / w
        if u <= S[0][0]: return zt + crown * (1 - u / S[0][0])
        for (p, h), (q, k) in zip(S, S[1:]):
            if p <= u <= q: return zb + (zt - zb) * (h + (k - h) * (u - p) / ((q - p) or 1))
        return -9
    def x(y, z):
        hi = K[-1][0]
        while hi > 0 and top(hi, y) < z: hi -= .004
        return hi
    return x
def windshield(g, fx, w, z0, z1, mat, k=.96, off=.014, ny=8, nz=5):
    P = lambda i, j: (lambda z: (lambda y: (fx(y, z) + off, y, z + off * .6))(w * (1 - (1 - k) * j / nz) * (2 * i / ny - 1)))(z0 + (z1 - z0) * j / nz)
    for i in range(ny):
        for j in range(nz): g.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), mat)
    return lambda y: ((fx(y, z0) + off + .006, z0), (fx(y, z1) + off + .006, z1))

def at_window(g, x, y, z, shirt, hat, k=1., skin='f0b088'):
    """the driver seen through both side windows (z = the sill): lit shoulders, face and cap, looking ahead"""
    for q in BOTH:
        P = lambda a, b, o=0.: (x + a * k, q * (y + .008 + o), z + b * k)
        g.quad(P(-.17, .01), P(.15, .01), P(.09, .17), P(-.10, .17), 'window.' + shirt)
        g.quad(P(.08, .03, .003), P(.27, .10, .003), P(.27, .15, .003), P(.05, .12, .003), 'window.' + shirt)
        g.add([P(.015 + .085 * cos(i * pi / 5), .26 + .095 * sin(i * pi / 5), .003) for i in range(10)], [tuple(range(10))], f'window.{skin}.f')
        g.quad(P(-.085, .28, .006), P(.11, .28, .006), P(.07, .365, .006), P(-.07, .365, .006), 'window.' + hat); g.quad(P(.08, .28, .006), P(.17, .27, .006), P(.17, .295, .006), P(.08, .31, .006), 'window.' + hat)

def hole(kind, *a, **k): g = Geo('cutter'); getattr(g, kind)(*a, **k); return g
def arch(x, r, w, y, mat='matte.140f1c'):   # both wheel wells of an axle
    return [hole('turn', (x, q * (y + .1), r * .96), (0, -q, 0), [(r * 1.12, -.1), (r * 1.12, w + .16)], mat, 24) for q in (1, -1)]
BOTH = (1, -1)
