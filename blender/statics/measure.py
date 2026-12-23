# outlines of the old room that the new pieces follow -> measures.json (needs logs/veh/V.pkl: the world vertices of club.glb by name)
import pickle, math, json, os, numpy as np
V = pickle.load(open('C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/logs/veh/V.pkl', 'rb')); R = lambda x: round(float(x), 3)
def fr(P, c, d): t = math.radians(d); u = np.array([math.cos(t), math.sin(t)]); n = np.array([-u[1], u[0]]); q = P[:, [0, 2]] - np.array(c); return q @ u, P[:, 1], q @ n
get = lambda s: V[[k for k in V if k.startswith(s)][0]]; out = {}
arches = []
for i, (c, d) in enumerate((((1.02, -6.54), -22), ((9.19, -8.17), 19), ((14.33, -5.39), 33), ((19.20, -1.65), 42)), 1):
    u, y, o = fr(get(f'Steel arch {i} • sash and mullions'), c, d); a, b = u.min(), u.max(); S = np.linspace(a, b, 23); top = []
    for s in S: m = abs(u - s) < .16; top.append((R(s), R(y[m].max())))
    el = u < a + .3; er = u > b - .3; arches.append(dict(c=c, d=d, top=top, bottom=(R(y[el].min()), R(y[er].min())), out=R(np.percentile(o, 95)), peak=R(max(top, key=lambda p: p[1])[0])))
out['arches'] = arches
# roof neon: the tube's centre along the sign wall, as runs between steps
W = ((-10.70, -1.05), -23); runs = []
for name in ('Parapet.Neon.2', 'Parapet.Neon.3'):
    u, y, o = fr(V[name], *W); print(name, sorted({(R(a), R(b)) for a, b in zip(np.round(u, 1), np.round(y, 1))}))
out['marquee'] = [[(-11.05, 9.0), (-10.0, 8.88), (-10.0, 9.72), (-7.8, 9.45), (-7.8, 10.2), (-4.35, 10.1)], [(1.35, 10.35), (5.35, 10.15), (5.35, 9.75), (5.95, 9.7)]]
u, y, o = fr(get('Parapet • stepped'), *W); m = (o > 2.0) & (u > -5) & (u < 2); E = sorted({(R(a), R(b)) for a, b in zip(np.round(u[m], 2), np.round(y[m], 2))}); print('fins', E)
g = lambda n: get(n); tubes = []
for n, d in (('05', -11), ('06', -12), ('07', 35), ('08', 41), ('09', 47)): P = get(f'Facade pier {n} • stepped fluting • luminous'); x = P[:, [0, 2]]; c = (x.min(0) + x.max(0)) / 2; tubes.append(((R(c[0]), R(c[1])), d, R(P[:, 1].min()), R(P[:, 1].max()), .17))
out['tubes'] = tubes
out['portholes'] = [((6.33, -8.32), -21, 7.45, .40), ((11.61, -6.84), 26, 7.24, .42), ((16.83, -3.50), 36, 6.935, .45), ((21.02, .20), 42, 5.355, .48)]
gl = [V[f'Lantern.{i:02d}.Glass'] for i in range(1, 21)]
ctr = lambda P: ((P[:, 0].min() + P[:, 0].max()) / 2, (P[:, 2].min() + P[:, 2].max()) / 2, P[:, 1].min())
out['globes'] = [[R(a) for a in ctr(gl[i])] for i in (12, 13, 14, 15, 16, 17, 18)]
for i in range(5, 12):   # these globes share a mesh with the lit panel below
    P = gl[i]; h = P[P[:, 1] > P[:, 1].max() - .55]; a, b, _ = ctr(h); out['globes'].append([R(a), R(b), R(P[:, 1].max() - .55)])
S = []
for i in (13, 15, 16, 17, 18, 19):
    P = V[f'Lantern {i} • globe and standard']; u, y, o = fr(P, (0, 0), -23); mid = (y > y.max() * .35) & (y < y.max() * .75) if ((y > y.max() * .35) & (y < y.max() * .75)).any() else y > -1; a, f = (u.min() + u.max()) / 2, o[mid].max() + .05; t = math.radians(-23); S.append([R(a * math.cos(t) - f * math.sin(t)), R(a * math.sin(t) + f * math.cos(t)), R(y.max() * .56)])
out['sconces'] = S
out['rails'] = [((-10.22, 23.03), -25, 9.93), ((.18, 18.55), -24, 4.38), ((9.67, 14.56), -23.5, 6.35), ((17.89, 10.96), -26, 4.09), ((22.12, 8.95), -24, 5.51)]
out['street_lamps'] = [[R(a) for a in ctr(gl[i])] for i in range(5)]
out['lamps'] = [(13.40, .52, .88, 1.0), (14.03, 8.62, .88, 1.0), (21.04, 4.74, 1.17, 1.0), (11.05, -5.02, 1.48, .8)] + [(x + .22, z + .16, 1.25, 1.0) for x, z in ((-12.71, 18.57), (.39, 14.48), (8.53, 11.12), (21.18, 7.82))]
P = get('Jukebox • arched'); 
for d in (-20,):
    u, y, o = fr(P, (-7.17, -.44), d); fo = o > .62; print('juke front', R(u[fo].min()), R(u[fo].max()), R(y[fo].min()), R(y[fo].max()), 'all', R(u.min()), R(u.max()))
out['jukebox'] = [dict(c=(-7.25, .62), d=-18, u=0, r=.84, spring=2.12, y0=.56, out=.22)]   # (the front between its two bubble tubes)
out['fins'] = [[round(-4.02 + .66 * i, 2), round(-3.48 + .66 * i, 2), 10.5, t] for i, t in enumerate((12.2, 12.62, 13.03, 13.45, 13.35, 12.95, 12.55))]   # (read off the printed list)
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'measures.json'), 'w'), indent=0)
