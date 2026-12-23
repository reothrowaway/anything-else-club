# The bonfire's bowl and its eight barrel seats (draft ST1 11): drawn like the room, so the people sitting on them stay in front
from kit import *
from club import w, GOLD, GOLD2
def fire():
    v = Vehicle('fire'); g = v.g; X, Z = 2.48, 102.53; ST = ('matte.d8b8a0', 'matte.b8948c', 'matte.8fb0a8', 'matte.e8c8a8')
    for i in range(15): a = 2 * pi * i / 15; g.box(w(X + 1.02 * cos(a), .13, Z + 1.02 * sin(a)), (.36, .30, .30), ST[i * 7 % 4], .07, Matrix.Rotation(-a + pi / 2, 3, 'Z'))
    g.turn(w(X, 0, Z), (0, 0, 1), [(.52, .10), (.74, .26), (.86, .44), (.92, .47), (.92, .52), (.80, .52), (.70, .36), (0, .30)], 'paint.a8482e', 22)
    for i in range(16): a = 2 * pi * i / 16; g.ball(w(X + .90 * cos(a), .42, Z + .90 * sin(a)), .035, GOLD, 6)
    for a, t in ((.3, .1), (1.4, .16), (2.5, .1), (3.6, .18)): g.tube([w(X - .5 * cos(a), .42, Z - .5 * sin(a)), w(X + .42 * cos(a), .62 + t, Z + .42 * sin(a))], .085, 'matte.4a2a22', 7)
    for x, z in ((4.90, 102.64), (4.12, 104.32), (2.37, 104.96), (.68, 104.18), (.05, 102.43), (.83, 100.74), (2.58, 100.10), (4.26, 100.89)):
        n = 14
        for i in range(n):   # painted staves
            a0, a1 = 2 * pi * i / n, 2 * pi * (i + .94) / n; P = lambda r, a, y: w(x + r * cos(a), y, z + r * sin(a))
            g.rings([[P(r, a, y) for r, y in ((.385, .0), (.435, .22), (.395, .44))] for a in (a0, a1)], ('matte.9a6a48', 'matte.8fae98', 'matte.a87850', 'matte.7a5238')[(i * 5 + int(x * 10)) % 4] + '.f', False, False)
        for y, r in ((.07, .418), (.38, .425)): g.tube([P(r, 2 * pi * k / 16, y) for k in range(17)], .026, GOLD2, 5, False)
        g.turn(w(x, .43, z), (0, 0, 1), [(.40, -.03), (.40, .02), (0, .02)], 'matte.e0a884', 16); [g.tube([P(r, 2 * pi * k / 12, .455) for k in range(13)], .010, 'matte.b8785a', 4, False) for r in (.14, .26, .35)]
    return v
ALL = [fire]
