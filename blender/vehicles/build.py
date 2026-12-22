# blender.exe -b --factory-startup -P build.py -- <out.glb> [out.blend]
import sys, os, bpy, json, importlib
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
for c in list(bpy.data.collections): bpy.data.collections.remove(c)
A = sys.argv[sys.argv.index('--') + 1:]; roots = []
for name in ('remakes', 'night', 'beach'):
    if not os.path.exists(os.path.join(sys.path[0], name + '.py')): continue
    for f in importlib.import_module(name).ALL:
        v = f(); r = v.build(); roots.append(r)
        pts = [o.matrix_world.translation + p.co for o in r.children for p in o.data.vertices]
        d = [(min(p[i] for p in pts), max(p[i] for p in pts)) for i in range(3)]
        print('VEH', v.id, 'tris', sum(len(p.vertices) - 2 for o in r.children for p in o.data.polygons), 'size %.2f x %.2f x %.2f' % tuple(b - a for a, b in d), 'lowest %.3f' % d[2][0])
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=A[0], export_format='GLB', export_extras=True, export_yup=True, export_apply=True, export_texcoords=False, export_materials='EXPORT', export_animations=False)
if len(A) > 1:
    for i, r in enumerate(roots): r.location = ((i % 5) * 8, -(i // 5) * 6, 0)
    bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(A[1]), compress=True)
