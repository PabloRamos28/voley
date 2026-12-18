"""Escena de entrada: pelota en un haz de luz sobre la red, pabellón a oscuras con niebla.
Uso: python scene.py <orient: v|h> <frame_start> <frame_end> <res_scale> <samples> <outdir>
Coordenadas Blender (Z arriba). Nuestro campo en y<0, red en y=0.
"""
import bpy, math, sys, random
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ORI, F0, F1, RS, SMP, OUT = args[0], int(args[1]), int(args[2]), float(args[3]), int(args[4]), args[5]
TEX = '/tmp/claude-0/s/526862606030/scratchpad/bl/tex/'
NF = 72  # duración total de la secuencia

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.frame_start, S.frame_end = 1, NF

# ---------- render ----------
S.render.engine = 'CYCLES'
cy = S.cycles
cy.device = 'CPU'
cy.samples = SMP
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.03
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 4
cy.diffuse_bounces = 2
cy.glossy_bounces = 2
cy.transmission_bounces = 2
cy.volume_bounces = 0
cy.caustics_reflective = False
cy.caustics_refractive = False
cy.volume_step_rate = 2.0
cy.volume_max_steps = 256
cy.use_light_tree = True
if ORI == 'v':
    S.render.resolution_x, S.render.resolution_y = int(720 * RS), int(1280 * RS)
else:
    S.render.resolution_x, S.render.resolution_y = int(1280 * RS), int(720 * RS)
S.render.resolution_percentage = 100
S.render.image_settings.file_format = 'PNG'
S.render.image_settings.color_mode = 'RGB'
S.view_settings.view_transform = 'AgX'
try:
    S.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    pass
S.view_settings.exposure = 0.45

# ---------- mundo ----------
W = bpy.data.worlds.new('W'); S.world = W; W.use_nodes = True
bg = W.node_tree.nodes['Background']
bg.inputs[0].default_value = (0.0025, 0.0035, 0.008, 1)
bg.inputs[1].default_value = 1.0

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

def img(nodes, path, colorspace='sRGB'):
    n = nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(path)
    n.image.colorspace_settings.name = colorspace
    return n

# ---------- pelota ----------
bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=0.105, location=(0, 0, 2.95))
ball = bpy.context.object; ball.name = 'Ball'
bpy.ops.object.shade_smooth()
m, N, L = mat('Ball')
bsdf = N['Principled BSDF']
tc = img(N, TEX + 'ball_col.png'); bm = img(N, TEX + 'ball_bump.png', 'Non-Color')
coord = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
# las coordenadas UV de la esfera de Blender coinciden con la equirectangular
L.new(coord.outputs['UV'], tc.inputs['Vector']); L.new(coord.outputs['UV'], bm.inputs['Vector'])
L.new(tc.outputs['Color'], bsdf.inputs['Base Color'])
bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.55; bump.inputs['Distance'].default_value = 0.004
noise = N.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 900; noise.inputs['Detail'].default_value = 2
mix = N.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'
mix.inputs[1].default_value = 1.0
L.new(bm.outputs['Color'], mix.inputs[0])
nm = N.new('ShaderNodeMath'); nm.operation = 'MULTIPLY'; nm.inputs[1].default_value = 0.04
L.new(noise.outputs['Fac'], nm.inputs[0]); L.new(nm.outputs[0], mix.inputs[2])
L.new(mix.outputs[0], bump.inputs['Height'])
L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
bsdf.inputs['Roughness'].default_value = 0.42
bsdf.inputs['Coat Weight'].default_value = 0.25
bsdf.inputs['Coat Roughness'].default_value = 0.2
bsdf.inputs['Sheen Weight'].default_value = 0.15
ball.data.materials.append(m)
# giro lento a lo largo de la secuencia
ball.rotation_euler = (math.radians(18), math.radians(-12), 0)
ball.keyframe_insert('rotation_euler', frame=1)
ball.rotation_euler = (math.radians(58), math.radians(10), math.radians(150))
ball.keyframe_insert('rotation_euler', frame=NF)
for fc in ball.animation_data.action.fcurves:
    for k in fc.keyframe_points: k.interpolation = 'LINEAR'

# ---------- suelo ----------
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
fl = bpy.context.object; fl.scale = (20, 34, 1)
m, N, L = mat('Floor'); b = N['Principled BSDF']
ct = img(N, TEX + 'court.png')
coord = N.new('ShaderNodeTexCoord'); L.new(coord.outputs['UV'], ct.inputs['Vector'])
# vetas de madera: ondas en bandas + ruido
wav = N.new('ShaderNodeTexWave'); wav.wave_type = 'BANDS'; wav.bands_direction = 'Y'
wav.inputs['Scale'].default_value = 90; wav.inputs['Distortion'].default_value = 1.5; wav.inputs['Detail'].default_value = 1
L.new(coord.outputs['Object'], wav.inputs['Vector'])
plank = N.new('ShaderNodeTexVoronoi'); plank.inputs['Scale'].default_value = 1.0
mpk = N.new('ShaderNodeMapping'); mpk.inputs['Scale'].default_value = (14, 2.2, 1)
L.new(coord.outputs['Object'], mpk.inputs['Vector']); L.new(mpk.outputs['Vector'], plank.inputs['Vector'])
grain = N.new('ShaderNodeMapRange'); grain.inputs['To Min'].default_value = 0.9; grain.inputs['To Max'].default_value = 1.0
L.new(wav.outputs['Fac'], grain.inputs['Value'])
pv = N.new('ShaderNodeMapRange'); pv.inputs['To Min'].default_value = 0.85; pv.inputs['To Max'].default_value = 1.08
L.new(plank.outputs['Distance'], pv.inputs['Value'])
m1 = N.new('ShaderNodeMix'); m1.data_type = 'RGBA'; m1.blend_type = 'MULTIPLY'; m1.inputs['Factor'].default_value = 1
L.new(ct.outputs['Color'], m1.inputs[6])
gm = N.new('ShaderNodeMath'); gm.operation = 'MULTIPLY'
L.new(grain.outputs['Result'], gm.inputs[0]); L.new(pv.outputs['Result'], gm.inputs[1])
L.new(gm.outputs[0], m1.inputs[7])
L.new(m1.outputs[2], b.inputs['Base Color'])
rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.1; rr.inputs['To Max'].default_value = 0.22
L.new(wav.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], b.inputs['Roughness'])
b.inputs['Coat Weight'].default_value = 0.35; b.inputs['Coat Roughness'].default_value = 0.08
fl.data.materials.append(m)

# ---------- red ----------
def box(name, loc, dim, color, rough=0.5, metal=0.0, emit=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = dim
    m, N, L = mat(name); b = N['Principled BSDF']; b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    o.data.materials.append(m); return o
def cyl(name, loc, r, h, color, rough=0.35, metal=0.7):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=h, location=loc); o = bpy.context.object; o.name = name
    bpy.ops.object.shade_smooth()
    m, N, L = mat(name); b = N['Principled BSDF']; b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    o.data.materials.append(m); return o
for sx in (-1, 1):
    cyl('Post', (sx * 5.3, 0, 1.28), 0.045, 2.56, (0.06, 0.065, 0.08, 1))
    a = cyl('Antenna', (sx * 4.5, 0, 2.35), 0.006, 1.8, (0.95, 0.35, 0.1, 1), 0.4, 0.0)
box('Tape', (0, 0, 2.415), (9.9, 0.012, 0.07), (0.93, 0.92, 0.9, 1), 0.6)
box('Cable', (0, 0, 1.43), (10.6, 0.008, 0.008), (0.05, 0.05, 0.05, 1), 0.5)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 1.93), rotation=(math.radians(90), 0, 0))
net = bpy.context.object; net.scale = (9.9, 0.94, 1)
m, N, L = mat('Net'); b = N['Principled BSDF']; t = img(N, TEX + 'net.png')
b.inputs['Base Color'].default_value = (0.02, 0.02, 0.025, 1); b.inputs['Roughness'].default_value = 0.8
L.new(t.outputs['Alpha'], b.inputs['Alpha'])
net.data.materials.append(m)

# ---------- pabellón al fondo: luces lejanas para el bokeh ----------
m, N, L = mat('Lamp'); N.remove(N['Principled BSDF'])
em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, 0.66, 0.38, 1); em.inputs['Strength'].default_value = 30
L.new(em.outputs[0], N['Material Output'].inputs['Surface'])
m2, N2, L2 = mat('LampCool'); N2.remove(N2['Principled BSDF'])
em2 = N2.new('ShaderNodeEmission'); em2.inputs['Color'].default_value = (0.55, 0.68, 1.0, 1); em2.inputs['Strength'].default_value = 25
L2.new(em2.outputs[0], N2['Material Output'].inputs['Surface'])
random.seed(7)
for row, (y, z) in enumerate([(26, 11), (30, 13), (-30, 13)]):
    for k in range(14):
        x = -26 + k * 4 + random.uniform(-.6, .6)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.16, location=(x, y, z + random.uniform(-.4, .4)))
        bpy.context.object.data.materials.append(m if (k + row) % 3 else m2)
# muro de fondo muy oscuro para que la niebla tenga contra qué recortarse
box('BackWall', (0, 34, 8), (80, 0.5, 20), (0.012, 0.014, 0.02, 1), 0.9)
box('FrontWall', (0, -34, 8), (80, 0.5, 20), (0.012, 0.014, 0.02, 1), 0.9)

# ---------- polvo en el haz ----------
m, N, L = mat('Dust'); N.remove(N['Principled BSDF'])
em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, 0.85, 0.65, 1); em.inputs['Strength'].default_value = 0.9
L.new(em.outputs[0], N['Material Output'].inputs['Surface'])
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0016, location=(0, 0, -5))
proto = bpy.context.object; proto.data.materials.append(m)
random.seed(11)
for k in range(140):
    r = 1.6 * math.sqrt(random.random()); a = random.uniform(0, 2 * math.pi)
    o = proto.copy(); o.data = proto.data
    z = random.uniform(0.4, 7.5)
    o.location = (r * math.cos(a) * (0.35 + z / 9), r * math.sin(a) * (0.35 + z / 9), z)
    o.scale = [random.uniform(.5, 1.6)] * 3
    S.collection.objects.link(o)
    # deriva lenta
    o.keyframe_insert('location', frame=1)
    o.location.z += random.uniform(-.25, .25); o.location.x += random.uniform(-.15, .15)
    o.keyframe_insert('location', frame=NF)

# ---------- niebla volumétrica ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 7))
vol = bpy.context.object; vol.name = 'Fog'; vol.scale = (60, 66, 14)
m, N, L = mat('Fog'); N.remove(N['Principled BSDF'])
pv = N.new('ShaderNodeVolumePrincipled')
pv.inputs['Density'].default_value = 0.024
pv.inputs['Anisotropy'].default_value = 0.15
pv.inputs['Color'].default_value = (0.9, 0.88, 0.85, 1)
L.new(pv.outputs[0], N['Material Output'].inputs['Volume'])
vol.data.materials.append(m)
vol.visible_shadow = False

# ---------- luces ----------
def spot(name, loc, target, energy, color, size_deg, blend, radius=0.05):
    ld = bpy.data.lights.new(name, 'SPOT'); ld.energy = energy; ld.color = color
    ld.spot_size = math.radians(size_deg); ld.spot_blend = blend; ld.shadow_soft_size = radius
    o = bpy.data.objects.new(name, ld); S.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ld
key = spot('Key', (0, 0.4, 10.5), (0, 0, 2.95), 16000, (1.0, 0.8, 0.58), 8.5, 0.18, 0.08)
rimL = spot('RimL', (-7, 12, 6.5), (0, 0, 2.95), 1800, (0.55, 0.66, 1.0), 9, 0.3)
bpy.data.objects['RimL'].visible_volume_scatter = False
rimR = spot('RimR', (8, 13, 7), (0, 0, 2.95), 1300, (0.62, 0.72, 1.0), 9, 0.3)
bpy.data.objects['RimR'].visible_volume_scatter = False
wd = bpy.data.lights.new('Wash', 'AREA'); wd.shape = 'RECTANGLE'; wd.size = 12; wd.size_y = 24; wd.color = (1.0, 0.82, 0.66)
wo = bpy.data.objects.new('Wash', wd); S.collection.objects.link(wo); wo.location = (0, -1, 12); wo.visible_volume_scatter = False; wo.visible_glossy = False
wash = wd
# fill muy suave desde la cámara para que la cara visible no quede negra
fd = bpy.data.lights.new('Fill', 'AREA'); fd.energy = 18; fd.size = 2; fd.color = (0.7, 0.78, 1.0)
fo = bpy.data.objects.new('Fill', fd); S.collection.objects.link(fo); fo.location = (1.5, -3, 2.6)
fo.rotation_euler = (Vector((0, 0, 2.95)) - fo.location).to_track_quat('-Z', 'Y').to_euler(); fo.visible_volume_scatter = False

def kf(datablock, path, pairs):
    for fr, v in pairs:
        setattr(datablock, path, v); datablock.keyframe_insert(path, frame=fr)
    for fc in datablock.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'
kf(key, 'energy', [(1, 2500), (8, 3500), (20, 16000), (NF, 16000)])
kf(rimL, 'energy', [(1, 0), (12, 0), (26, 1800)])
kf(rimR, 'energy', [(1, 0), (16, 0), (30, 1300)])
kf(wash, 'energy', [(1, 0), (38, 0), (NF, 4200)])
kf(fd, 'energy', [(1, 6), (20, 18)])

# ---------- cámara ----------
cd = bpy.data.cameras.new('Cam'); cam = bpy.data.objects.new('Cam', cd); S.collection.objects.link(cam); S.camera = cam
cd.sensor_fit = 'AUTO'; cd.sensor_width = 36; cd.clip_start = 0.02; cd.clip_end = 300
aim = bpy.data.objects.new('Aim', None); S.collection.objects.link(aim)
tr = cam.constraints.new('TRACK_TO'); tr.target = aim; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
cd.dof.use_dof = True; cd.dof.focus_object = ball; cd.dof.aperture_blades = 7
v = ORI == 'v'
# (frame, posición, punto al que mira, focal, f-stop)
path = [
    (1,  (0.22, -0.95, 2.86), (0, 0, 2.95), 85 if not v else 60, 2.2),
    (14, (0.45, -1.35, 2.80), (0, 0, 2.95), 70 if not v else 50, 2.4),
    (30, (0.85, -2.10, 2.62), (0, 0, 2.80), 50 if not v else 36, 3.2),
    (48, (2.00, -6.20, 3.40), (0, 0, 2.20), 38 if not v else 26, 5.0),
    (NF, (0.00, -15.5, 12.5), (0, -1.6, 0), 32 if not v else 21, 11),
]
for fr, p, a, lens, fs in path:
    cam.location = p; cam.keyframe_insert('location', frame=fr)
    aim.location = a; aim.keyframe_insert('location', frame=fr)
    cd.lens = lens; cd.keyframe_insert('lens', frame=fr)
    cd.dof.aperture_fstop = fs; cd.dof.keyframe_insert('aperture_fstop', frame=fr)
for ob in (cam, aim, cd):
    ad = ob.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = 'BEZIER'; k.handle_left_type = k.handle_right_type = 'AUTO_CLAMPED'

# ---------- render de los fotogramas pedidos ----------
import time
for fr in range(F0, F1 + 1):
    S.frame_set(fr)
    S.render.filepath = f'{OUT}/{ORI}_{fr:03d}.png'
    t = time.time(); bpy.ops.render.render(write_still=True)
    print(f'FRAME {ORI} {fr} {time.time() - t:.1f}s', flush=True)
