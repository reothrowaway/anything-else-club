# blender.exe -b --factory-startup -P build.py -- <module> <out.glb> [out.blend]     module: club, beach, ... ; everything under one root
import sys, os, json, bpy, importlib
sys.dont_write_bytecode = True; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.join(H, '..', 'vehicles')]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
A = sys.argv[sys.argv.index('--') + 1:]; root = bpy.data.objects.new(A[0], None); bpy.context.scene.collection.objects.link(root); lamps, tris = [], 0
for f in importlib.import_module(A[0]).ALL:
    r = f().build(); r.parent = root; lamps += json.loads(r['lamps']); del r['lamps']; n = sum(len(p.vertices) - 2 for o in r.children for p in o.data.polygons); tris += n; print('VEH', r.name, 'tris', n)
root['lamps'] = json.dumps(lamps); bpy.context.view_layer.update(); print('VEH all', tris, 'lamps', len(lamps))
bpy.ops.export_scene.gltf(filepath=A[1], export_format='GLB', export_extras=True, export_yup=True, export_apply=True, export_texcoords=False, export_animations=False)
if len(A) > 2: bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(A[2]), compress=True)
